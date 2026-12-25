// Faster renderer: same arguments as render.js. It drives Chrome's own frame clock (BeginFrame), so every picture is composited exactly once
// instead of several times per screenshot. Falls back to render.js when the headless shell is missing.
// Usage: node render_fast.js <outDir> [--page template3d.html] [--query build=/work/<slug>/build] [--frames 0,120] [--workers 3] [--q 95]
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn, spawnSync } = require('child_process');
const ROOT = __dirname, args = process.argv.slice(2), outDir = path.resolve(args[0] || 'out/frames');
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const pick = opt('frames', null), workers = +opt('workers', 3), quality = +opt('q', 95);
fs.mkdirSync(outDir, { recursive: true });
const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers';
const shell = (() => { try { for (const d of fs.readdirSync(base).filter(x => x.startsWith('chromium_headless_shell')).sort().reverse()) for (const s of fs.readdirSync(path.join(base, d))) for (const n of ['chrome-headless-shell', 'headless_shell']) { const p = path.join(base, d, s, n); if (fs.existsSync(p)) return p; } } catch (e) {} return null; })();
if (!shell) { console.log('no headless shell, using render.js'); process.exit(spawnSync('node', [path.join(ROOT, 'render.js'), ...args], { stdio: 'inherit' }).status); }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function openPage(url) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-'));
  const pr = spawn(shell, ['--headless', '--no-sandbox', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--enable-begin-frame-control', '--run-all-compositor-stages-before-draw', '--disable-threaded-animation', '--disable-threaded-scrolling', '--disable-checker-imaging', '--force-color-profile=srgb', '--font-render-hinting=none', '--hide-scrollbars', '--window-size=1080,1920', ...(opt('flags', '') ? opt('flags', '').split(',') : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((ok, no) => { let b = ''; pr.stderr.on('data', d => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); pr.on('exit', () => no(new Error('browser did not start: ' + b.slice(0, 400)))); });
  const s = new WebSocket(ws); await new Promise((ok, no) => { s.onopen = ok; s.onerror = no; }); let id = 0; const wait = new Map();
  s.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = wait.get(d.id); wait.delete(d.id); d.error ? w[1](new Error(d.error.message)) : w[0](d.result); } else if (d.method === 'Runtime.exceptionThrown') console.error('PAGE ERROR', JSON.stringify(d.params.exceptionDetails).slice(0, 400)); };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { wait.set(++id, [ok, no]); s.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', width: 1080, height: 1920, enableBeginFrameControl: true }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => send(m, p, sessionId); await S('Runtime.enable'); await S('Page.enable'); await S('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false }); await S('Page.navigate', { url });
  const ev = async e => { const r = await S('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; };
  for (let k = 0; k < 600; k++) { try { if (await ev('window.READY === true')) break; } catch (e) {} await S('HeadlessExperimental.beginFrame', {}).catch(() => {}); await sleep(50); if (k === 599) throw new Error('page never became ready'); }
  return { ev, shot: async () => (await S('HeadlessExperimental.beginFrame', { screenshot: { format: 'jpeg', quality, optimizeForSpeed: true } })).screenshotData, close: async () => { const gone = new Promise(r => pr.on('exit', r)); send('Browser.close').catch(() => {}); await Promise.race([gone, sleep(3000)]); pr.kill('SIGKILL'); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} } };
}
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const q = opt('query', ''), url = `http://127.0.0.1:${server.address().port}/renderer/${opt('page', 'template.html')}${q ? '?' + q : ''}`;
  const first = await openPage(url), N = await first.ev('window.NFRAMES'), list = pick ? pick.split(',').map(Number) : [...Array(N).keys()], pages = [first];
  if (opt('css', '')) await first.ev(`(()=>{const e=document.createElement('style');e.textContent=${JSON.stringify(opt('css', ''))};document.head.append(e)})()`);
  for (let w = 1; w < Math.min(workers, list.length); w++) pages.push(await openPage(url));
  const t0 = Date.now(); let done = 0, tD = 0, tS = 0;
  await Promise.all(pages.map(async (pg, w) => { for (let j = w; j < list.length; j += pages.length) { const i = list[j]; let t = Date.now(); await pg.ev(`window.renderFrame(${i})`); tD += Date.now() - t; t = Date.now(); let d = await pg.shot(); if (!d) d = await pg.shot(); tS += Date.now() - t;
    if (!d) throw new Error('no picture for frame ' + i); fs.writeFileSync(path.join(outDir, String(i).padStart(5, '0') + '.jpg'), Buffer.from(d, 'base64')); if (++done % 120 === 0) console.log(`${done}/${list.length} frames, ${((Date.now() - t0) / done).toFixed(0)} ms/frame`); } }));
  console.log(`done ${list.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s (per frame: draw ${(tD / list.length).toFixed(0)} ms, shot ${(tS / list.length).toFixed(0)} ms)`);
  await Promise.all(pages.map(p => p.close())); server.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
