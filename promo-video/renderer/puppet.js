// The figure of a cover, animated as a living illustration (WebGL): its own picture on a fine mesh that bends. Nothing is redrawn.
// Sheets (cut_puppet.py, cut_sheets.py) are drawn from back to front, each with its own mesh weights. Units: 0..1200 as on the cover.
// The numbers in P belong to one cover: which way the pointing fist grows, where cloth, chain and hair hang loose.
export async function makePuppet(build, P, W = 1080, H = 1920) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: true, antialias: false });
  const VS = `#version 300 es
  precision highp float; in vec2 p; in vec4 w; in vec2 h; out vec2 uv; out float yy;
  uniform vec4 uTf; uniform vec2 uRes, uC, uFo, uPar, uChain, uPiv; uniform float uT, uFist, uWind, uRot, uHead, uBr;
  void main(){ vec2 q = p;                                                                   // w: fist, cloth, chain, depth   h: hair, breathing
    q += h.x * uWind * vec2(3.4 * sin(uT * 9.1 + p.y * .055) + 2.2 * sin(uT * 14.7 - p.y * .09 + p.x * .05), 2.6 * sin(uT * 11.3 + p.x * .07) - 1.5);
    q += w.y * uWind * vec2(9. * sin(uT * 6.4 + p.y * .021) + 5. * sin(uT * 10.9 + p.y * .043 + 1.7), 5.5 * sin(uT * 7.7 + p.x * .03) - 4.);
    q += w.z * uChain; q.y -= h.y * uBr;
    q += (p - uC) * uFist * w.x + uFo * w.x;                                                 // the fist comes at the viewer: it grows away from the elbow
    if (uHead != 0.) { vec2 r = q - uPiv; float c = cos(uHead), s = sin(uHead); q = uPiv + vec2(c * r.x - s * r.y, s * r.x + c * r.y); }
    q += uPar * w.w; vec2 r = q - vec2(600.); float c = cos(uRot), s = sin(uRot); q = vec2(c * r.x - s * r.y, s * r.x + c * r.y) + vec2(600.);
    vec2 z = uTf.xy + (q - uTf.zw) * uC.x * 0. + (q - uTf.zw) * uRes.y; uv = p / 1200.; yy = z.y; gl_Position = vec4(z.x / ${(W / 2).toFixed(1)} - 1., 1. - z.y / ${(H / 2).toFixed(1)}, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 uv; in float yy; out vec4 o; uniform sampler2D tx; uniform float uB, uRim, uOnly, uUp; uniform vec2 uFade; uniform vec3 uRc, uUc;
  void main(){ vec4 k = texture(tx, uv); if (k.a < .003) discard;
    float a2 = 0.; for (int i = 0; i < 4; i++) a2 += textureLod(tx, uv + vec2(i < 2 ? -.004 : .004, (i % 2 == 0 ? -.004 : .004) + .004), 4.6).a; float rim = k.a * pow(clamp(1. - a2 * .25, 0., 1.) * 1.7, 1.5) * (1. - smoothstep(.72, .93, uv.y));
    float f = 1. - smoothstep(uFade.x, uFade.y, yy); if (uOnly > .5) { o = vec4(uRc * rim * uRim * f, 0.); return; }
    float l = dot(k.rgb, vec3(.3, .59, .11)); vec3 c = k.rgb * uB + vec3(.022, .008, .045) * k.a * max(0., 1. - uB) + uUc * uUp * l * smoothstep(500., 1500., yy) + uRc * rim * uRim;
    o = vec4(min(c, vec3(k.a)), k.a) * f; }`;
  const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr); const U = n => gl.getUniformLocation(pr, n), A = n => gl.getAttribLocation(pr, n);
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, N = 110;
  const sheet = async (file, weights) => { const im = new Image(); im.src = build + '/' + file; await im.decode(); const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const q = document.createElement('canvas'); q.width = q.height = N; const x = q.getContext('2d'); x.drawImage(im, 0, 0, N, N); const al = x.getImageData(0, 0, N, N).data, v = [], ix = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const X = 1200 * i / N, Y = 1200 * j / N; v.push(X, Y, ...weights(X, Y)); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let on = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const m = (Math.min(N - 1, Math.max(0, j + b)) * N + Math.min(N - 1, Math.max(0, i + a))) * 4 + 3; on |= al[m]; } if (!on) continue; const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }   // only where there is something to see
    const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    for (const [n, k, o] of [['p', 2, 0], ['w', 4, 8], ['h', 2, 24]]) if (A(n) >= 0) { gl.enableVertexAttribArray(A(n)); gl.vertexAttribPointer(A(n), k, gl.FLOAT, false, 32, o); } return { tx, va, n: ix.length }; };
  const sheets = []; for (const q of P.sheets) sheets.push(Object.assign({ q }, await sheet(q.file, q.weights(ss))));
  gl.uniform2f(U('uC'), ...P.elbow); gl.uniform2f(U('uPiv'), ...P.neck); gl.enable(gl.BLEND); gl.viewport(0, 0, W, H);
  // s: {x, y: where cover point cx, cy lands; k: px per unit; rot, head (rad); fist, fo: growth and shift of the fist; wind, chain, br, px, py; b, rim, up: light; fade: [y0, y1]; t}
  const eyes = s => P.eyes.map(([x, y, r]) => { let q = [x - P.neck[0], y - P.neck[1]], c = Math.cos(s.head), n = Math.sin(s.head); q = [P.neck[0] + c * q[0] - n * q[1] + s.px * .5 - 600, P.neck[1] + n * q[0] + c * q[1] + s.py * .5 - 600]; c = Math.cos(s.rot); n = Math.sin(s.rot); return [s.x + (c * q[0] - n * q[1] + 600 - s.cx) * s.k, s.y + (n * q[0] + c * q[1] + 600 - s.cy) * s.k, r * s.k]; });
  function draw(s, only = false) {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, only ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(U('uOnly'), only ? 1 : 0); gl.uniform3f(U('uRc'), ...P.rim); gl.uniform3f(U('uUc'), ...P.under);
    for (const w of sheets) { const z = w.q.move ? Object.assign({}, s, w.q.move(s)) : s; if (z.hide || (only && (w.q.light || w.q.move))) continue;      // move: a sheet with a place, a size or a light of its own
      gl.blendFunc(gl.ONE, only || w.q.light ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.uniform4f(U('uTf'), z.x, z.y, z.cx, z.cy); gl.uniform2f(U('uRes'), 0, z.k); gl.uniform2f(U('uFo'), ...(z.fo || [0, 0])); gl.uniform2f(U('uPar'), z.px, z.py); gl.uniform2f(U('uChain'), ...z.chain); gl.uniform1f(U('uT'), z.t); gl.uniform1f(U('uFist'), z.fist); gl.uniform1f(U('uWind'), z.wind); gl.uniform1f(U('uRot'), z.rot); gl.uniform1f(U('uBr'), z.br);
      gl.uniform2f(U('uFade'), ...z.fade); gl.uniform1f(U('uB'), z.b); gl.uniform1f(U('uRim'), w.q.light ? 0 : z.rim); gl.uniform1f(U('uUp'), w.q.light ? 0 : z.up); gl.uniform1f(U('uHead'), w.q.head ? s.head || 1e-6 : 0); gl.bindTexture(gl.TEXTURE_2D, w.tx); gl.bindVertexArray(w.va); gl.drawElements(gl.TRIANGLES, w.n, gl.UNSIGNED_SHORT, 0); }
    gl.finish(); return cv; }
  return { draw, eyes };
}
// one entry per cover
export const PUPPETS = {
  colar: { elbow: [446, 478], neck: [595, 432], eyes: [[603, 328, 15], [681, 303, 11]], rim: [.72, .42, 1.], under: [.42, .10, .85],
    //            fist: all of the hand and cuff, letting go along the sleeve    cloth: lapel, white strap, coat tails, cuff edge                                                                                   chain: the top of the loop swings most     depth
    sheets: [{ file: 'B_head.png', head: true, weights: ss => (x, y) => [0, 0, 0, .5, (1 - ss(470, 545, x)) * (1 - ss(390, 430, y)) * ss(165, 200, y) + ss(704, 728, x) * ss(272, 315, y) * 1.6, 0] },
      { file: 'B_body.png', weights: ss => (x, y) => [(1 - ss(425, 600, x)) * (1 - ss(690, 900, y)),
      ss(850, 930, x) * ss(490, 580, y) * (1 - ss(870, 890, y)) * .9 + ss(885, 985, x) * ss(870, 885, y) * (1 - ss(935, 960, y)) * 1.9 + (1 - ss(330, 520, x)) * ss(880, 1120, y) * 1.5 + ss(860, 960, x) * ss(960, 1150, y) * .7 + (1 - ss(180, 260, x)) * ss(520, 600, y) * (1 - ss(700, 800, y)) * .5,
      ss(705, 745, x) * (1 - ss(885, 900, x)) * (1 - ss(385, 492, y)), .30 + .70 * (1 - ss(380, 620, x)) * (1 - ss(700, 900, y)), 0, ss(430, 560, y) * (1 - ss(800, 1000, y)) * ss(560, 680, x)] }] },
  // helmet, the light behind its visor, body, and the hand, which has its own place at the left edge of the card
  cromatico: { elbow: [600, 800], neck: [850, 400], eyes: [], rim: [1., .30, .78], under: [.75, .06, .55],
    sheets: [
      { file: 'B_head.png', head: true, weights: ss => (x, y) => [0, 0, 0, .5, 0, 0] },
      { file: 'B_visor.png', head: true, light: true, weights: ss => (x, y) => [0, 0, 0, .5, 0, 0], move: s => ({ b: s.visor, hide: s.visor < .01 }) },
      { file: 'B_body.png', weights: ss => (x, y) => [0, (1 - ss(700, 940, x)) * (1 - ss(520, 560, y)) * .55 + ss(1090, 1170, x) * ss(420, 520, y) * .5, 0, .35, 0, 0] },
      { file: 'B_hand.png', move: s => Object.assign({ rot: 0 }, s.hand), weights: ss => (x, y) => { const f1 = (1 - ss(455, 545, x)) * (1 - ss(545, 800, y)), f2 = ss(485, 500, x) * (1 - ss(625, 680, x)) * (1 - ss(520, 775, y)); return [f2, 0, f1, .9, 0, 0]; } }],
    // sig: jab (a punch on every beat), big (the drop), st (the stamp), live, bi (beat number), bf (time in it), gather
    pose(o, sig, s, t) { const { jab, big, st, live, bi, bf, dt, bt } = sig, sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
      // the hand is at its place beside the body from the first frame, comes out of the dark and floats: no jerk, nothing on the beat (the owner refused the beckoning fingers, and a hand that first lay loose at the bottom of the frame)
      // no light of its own: b, rim, up and fade come from the figure, so hand, helmet and body go dark and light up together
      const ease = 5 * Math.sin(t * .9), hand = { hide: !live && t < .75, x: 106 - s.vx * 34, y: 806 + 9 * Math.sin(t * 1.1), k: .80, cx: 420, cy: 720, fo: [1.5 * ease, 2 * ease], chain: [6 * Math.sin(t * .9 - .8), 8 * Math.sin(t * .9 - .8)], fist: 0, wind: 0, rot: -.05 + .022 * Math.sin(t * .7) };
      const wake = s.drop - bt * 2.6;
      return Object.assign(o, { cx: 845, cy: 75, x: 556 - s.vx * 24 + 6 * Math.sin(t * .8), y: 84 + s.vy * 12 + 4 * Math.sin(t * .9) + 7 * jab + 24 * big, k: 1.0 * (1 + .014 * s.bn + .018 * jab + .11 * big + .05 * st), fist: 0, fo: [0, 0], chain: [0, 0], head: live ? .022 * Math.sin(t * 1.1) - .012 * jab : .018 * Math.sin(t * .7), rot: live ? .010 * Math.sin(dt * 1.2) : .005 * Math.sin(t * .8), hand,
        visor: live ? .55 + .75 * jab + 1.1 * big + .8 * st : .12 * sm((t - 2) / 4) * (.75 + .25 * Math.sin(t * 2.1)) + (t > wake ? .62 * sm((t - wake) / .12) / (1 - .75 * s.dim) : 0) }); } },
};
