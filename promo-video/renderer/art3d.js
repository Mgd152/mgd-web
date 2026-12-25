// The cover in depth, lit by a moving lamp: the head stands out from the picture (parallax from the card's angle, a step
// forward on the drop: pop 0..1); the lettering stays where the artist put it and only catches the light.
export async function makeArt(cv, build, { hot, cool, center = [.33, .38] }) {
  const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: true, antialias: false });
  const VS = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes, uV, uL, uC; uniform float uText, uHit, uPop, uKick, uDim, uBurst, uT; uniform vec3 uHot, uCool;
  uniform sampler2D tBg, tDp, tA, tB, tNa, tNb;
  const float M = 130. / 608.;                                                       // margin around the art, in art widths
  float box(vec2 u, float r){ vec2 q = abs(u - .5) - .5 + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  vec4 tex(sampler2D s, vec2 u){ vec2 e = step(vec2(0.), u) * step(u, vec2(1.)); return texture(s, u) * vec4(1., 1., 1., e.x * e.y); }
  vec2 lift(vec2 u, vec2 c, float d, float s){ return (u - c) / s + c - uV * d; }     // place a layer: scale about its own centre, shift with the view
  vec4 chrome(sampler2D s, sampler2D n, vec2 u){
    vec4 k = tex(s, u); if (k.a < .004) return vec4(0.);
    vec3 N = normalize(texture(n, u).xyz * 2. - 1.); N.y = -N.y;
    vec3 P = vec3((u - .5) * vec2(2., -2.), 0.), L = normalize(vec3(uL.x, -uL.y, .75) - P), V = normalize(vec3(-uV.x * .8, uV.y * .8, 1.6)), H = normalize(L + V);
    float lum = dot(k.rgb, vec3(.3, .59, .11));
    float sp = pow(max(dot(N, H), 0.), 26.), band = exp(-pow((P.x * .86 + P.y * .34 - uL.x) / .26, 2.));   // relief highlight + the strip light passing over
    float fr = pow(1. - max(N.z, 0.), 2.);
    vec3 c = k.rgb * (.84 + .2 * max(dot(N, L), 0.) + .1 * uHit);
    c = mix(c, c * c * (3. - 2. * c), .45);                                            // deeper chrome contrast
    c += (vec3(1.) * sp * .5 + mix(uCool, vec3(1.), .72) * band * (.16 + .62 * lum) * .42) * (1. - .25 * uDim);
    c += uHot * fr * (.15 + .45 * uHit + .6 * uBurst);
    return vec4(c, k.a);
  }
  void main(){
    vec2 u = gl_FragCoord.xy / uRes; u.y = 1. - u.y; u = u * (1. + 2. * M) - M;
    float px = 1.4 / 608., frame = smoothstep(px, -px, box(u, 28. / 608.));
    float k = uKick;
    // one picture, bent by its depth map: the head follows the viewer and steps forward on the drop; no cut edges, no repainting
    vec2 ub = lift(u, vec2(.5), 0., 1.014); float dp = texture(tDp, clamp(ub, 0., 1.)).r;
    vec2 uc = ub - uV * dp * .030 - (ub - uC) * dp * (.012 + .030 * uPop + .016 * k); dp = max(dp, texture(tDp, clamp(uc, 0., 1.)).r);
    vec3 c = texture(tBg, clamp(uc, 0., 1.)).rgb;
    float key = exp(-pow((u.x - .5) * 2. - uL.x * .9, 2.) * 1.1);                      // the lamp also reaches the picture, a little more where it stands out
    c *= .88 + (.14 + .10 * dp) * key;
    if (uText > .5) {
    float aT = max(tex(tA, ub).a, tex(tB, ub).a);                        // chrome lettering, still part of the picture
    vec3 cT = chrome(tA, tNa, ub).rgb * tex(tA, ub).a + chrome(tB, tNb, ub).rgb * tex(tB, ub).a;
    c = mix(c, cT, min(aT, 1.) * .8); }
    c *= 1. - .55 * uDim * smoothstep(.12, .75, length((u - vec2(.34, .40)) * vec2(1., .95)));   // before the drop only the face stays lit
    c *= .94 + .05 * uHit + .26 * uBurst;
    vec4 col = vec4(c * frame, frame);
    col.rgb = mix(col.rgb, .78 + .22 * (1. - exp(-(col.rgb - .78) / .3)), step(.78, col.rgb));   // soft shoulder: highlights roll off instead of clipping
    o = vec4(min(col.rgb, vec3(1.)) * mix(1., col.a, step(col.a, .999)), col.a); 
  }`;
  const mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; };
  const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n); let i = 0, text = 0;
  for (const [n, f] of [['tBg', 'L_cover.jpg'], ['tDp', 'L_depth.png'], ['tA', 'L_a.png'], ['tB', 'L_b.png'], ['tNa', 'L_na.jpg'], ['tNb', 'L_nb.jpg']]) {
    const bm = await createImageBitmap(await (await fetch(build + '/' + f)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bm); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(U(n), i++); if ((n === 'tA' || n === 'tB') && bm.width > 64) text = 1;      // cut_layers.py writes 64 px blanks when no lettering was traced
  }
  gl.uniform3f(U('uHot'), ...hot.map(x => x / 255)); gl.uniform3f(U('uCool'), ...cool.map(x => x / 255)); gl.uniform2f(U('uC'), ...center); gl.uniform1f(U('uText'), text); { const m = 130 / 868, a = Math.floor(cv.width * m) - 3, w = Math.ceil(cv.width * (1 - 2 * m)) + 6; gl.enable(gl.SCISSOR_TEST); gl.scissor(a, a, w, w); }   // nothing is drawn outside the picture itself
   gl.uniform2f(U('uRes'), cv.width, cv.height); gl.viewport(0, 0, cv.width, cv.height);
  return s => { gl.uniform2f(U('uV'), s.vx, s.vy); gl.uniform2f(U('uL'), s.lx, s.ly); gl.uniform1f(U('uHit'), s.hit); gl.uniform1f(U('uPop'), s.pop); gl.uniform1f(U('uKick'), s.kick); gl.uniform1f(U('uDim'), s.dim); gl.uniform1f(U('uBurst'), s.burst); gl.uniform1f(U('uT'), s.t);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); };
}
