(() => {
  "use strict";
  const { TAU, INCL, LETRAS, MEIOS, semente, lim, suave, traco, reta, estrelas, abre, reduz } = ATH;
  const $ = (s) => document.querySelector(s), bg = $(".materia"), b = bg.getContext("2d"), cv = $(".cena");
  const VS = `
  attribute vec2 casa, vem, trilho, alvo; attribute vec4 d; /* d: atraso, fase, tamanho, vez na rolagem */
  uniform vec2 tela, centro; uniform float t, sy, p, dpr, grao, grao0, graoS, raio, dura, abre; varying float a;
  vec2 cub(vec2 p0, vec2 p1, vec2 p2, vec2 p3, float u) { float v = 1. - u; return v*v*v*p0 + 3.*v*v*u*p1 + 3.*v*u*u*p2 + u*u*u*p3; }
  void main() {
    float u = clamp((t - d.x) / dura, 0., 1.), e = mix(1. - (1. - u) * (1. - u), u * u * (3. - 2. * u), abre);
    vec2 pos = cub(vem, mix(vem, trilho, .62), trilho, casa, e); pos.y -= sy;
    /* a rolagem: a letra se solta, entra na órbita do símbolo e assenta nele */
    float v = clamp(p * 1.75 - d.w * .75, 0., 1.); v = v * v * (3. - 2. * v);
    vec2 q = centro + alvo, dir = normalize(alvo + vec2(.01));
    vec2 el = vec2(dir.x, dir.y * .304) * raio * 1.35;
    vec2 orb = centro + vec2(el.x * .94 + el.y * .342, -el.x * .342 + el.y * .94);
    pos = cub(pos, mix(pos, vec2(centro.x + raio * 1.5, pos.y + 250.), .8), orb, q, v);
    float ond = 1. + .17 * e * sin(casa.x * .0105 + casa.y * .006 - t * 1.35 + d.y * .16);
    float s = mix(mix(grao0, grao, e), graoS, v) * ond * d.z;
    a = max(abre, smoothstep(0., .06, u)) * min(1., s * dpr);
    gl_Position = vec4(pos.x / tela.x * 2. - 1., 1. - pos.y / tela.y * 2., 0., 1.);
    gl_PointSize = s * dpr + 1.;
  }`;
  const G = ATH.glsl(cv, VS), X = G ? null : ATH.pixels(cv);

  const DURA = abre ? .9 : .62, AB = abre ? 1 : 0;
  let W, H, D, N = 0, pe, caixa, k, trilhos = [], quem, buffers = [], vaos = [], grao, grao0, graoS, casa, vem, tri, alvo, d;
  /* da unidade do arquivo da logo para a janela; em pé no celular */
  const ponto = (x, y) => pe ? [caixa.left + y * k, caixa.bottom - x * k] : [caixa.left + x * k, caixa.top + y * k];

  function montar() {
    ({ W, H, d: D } = ATH.tela(bg)); pe = innerWidth <= 760;
    const r = $(".nome").getBoundingClientRect(); caixa = { left: r.left, top: r.top + scrollY, bottom: r.bottom + scrollY };
    k = pe ? r.height / 1591.4 : r.width / 1591.4;
    const s = $(".quem .lugar").getBoundingClientRect(); quem = { x: s.left + s.width / 2, y: s.top + scrollY + s.height / 2, w: s.width };
    /* um trilho por peça (símbolo e sete letras), todos na inclinação da órbita da marca */
    const al = W * .62 + 260, ac = $(".pe .acao"), ap = ac.offsetParent.getBoundingClientRect();
    vaos = [[ap.left + ac.offsetLeft - 18, ap.top + scrollY + ac.offsetTop - 6, ac.offsetWidth + 36, ac.offsetHeight + 18]];
    trilhos = MEIOS.map((m, i) => { const [x, y] = ponto(m, 77.5); const lado = i % 2 ? 1 : -1; return { x, y, lado, cx: Math.cos(INCL), cy: Math.sin(INCL), al: Math.max(al, lado > 0 ? (W - x) * 1.1 + 120 : x * 1.1 + 120) }; });
    /* os pontos: uma grade dentro do desenho real da logo */
    const passo = pe ? 2.9 : Math.max(3.1, Math.min(4.4, W / 360));
    const rnd = semente(20261219), ow = Math.ceil(1591.4 * k), oh = Math.ceil(155 * k), of = document.createElement("canvas"); of.width = ow; of.height = oh;
    const o = of.getContext("2d", { willReadFrequently: true }); o.scale(k, k);
    o.save(); o.translate(148.8, 77.5); ATH.simbolo(o, 3.1); o.restore();
    o.translate(381, 147.5); o.scale(.2, -.2); for (const [x, t] of LETRAS) { o.save(); o.translate(x, 0); o.fill(new Path2D(t)); o.restore(); }
    const im = o.getImageData(0, 0, ow, oh).data, P = [];
    let lin = 0;
    for (let y = passo / 2; y < oh; y += passo * .866, lin++) for (let x = (lin % 2 ? passo : passo / 2); x < ow; x += passo) if (im[((y | 0) * ow + (x | 0)) * 4 + 3] > 130) P.push([x / k, y / k]);
    N = P.length;
    /* o símbolo da tela seguinte, com a mesma quantidade de pontos */
    const u = quem.w / 96; let g = 3, S = [];
    const c2 = document.createElement("canvas"), sw = Math.ceil(96 * u), sh = Math.ceil(52 * u); c2.width = sw; c2.height = sh;
    const s2 = c2.getContext("2d", { willReadFrequently: true }); s2.translate(sw / 2, sh / 2); ATH.simbolo(s2, u);
    const i2 = s2.getImageData(0, 0, sw, sh).data; let area = 0; for (let i = 3; i < i2.length; i += 4) if (i2[i] > 130) area++;
    g = Math.sqrt(area / N / .866) * 1.004; lin = 0;
    for (let y = g / 2; y < sh; y += g * .866, lin++) for (let x = (lin % 2 ? g : g / 2); x < sw; x += g) if (i2[((y | 0) * sw + (x | 0)) * 4 + 3] > 130) S.push([x - sw / 2, y - sh / 2]);
    for (let i = S.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [S[i], S[j]] = [S[j], S[i]]; }

    const L = ATH.ultimoQuadro(W, H);
    casa = new Float32Array(N * 2); vem = new Float32Array(N * 2); tri = new Float32Array(N * 2); alvo = new Float32Array(N * 2); d = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      const [lx, ly] = P[i], [x, y] = ponto(lx, ly);
      let q = 0; for (let j = 1; j < 8; j++) if (Math.abs(MEIOS[j] - lx) < Math.abs(MEIOS[q] - lx)) q = j;
      const T = trilhos[q], f = (rnd() - .5) * 5, longe = T.al * (.55 + rnd() * .45), perto = (pe ? 60 : 110) + rnd() * 60, sorte = rnd();
      casa.set([x, y], i * 2);
      /* com a abertura, o ponto sai da letra pequena do último quadro; sem ela, vem de fora pelo trilho. Nos dois casos cai na letra pelo mesmo trilho */
      vem.set(abre ? [L.x + lx * L.k, L.y + ly * L.k] : [T.x + T.cx * T.lado * longe - T.cy * f, T.y + T.cy * T.lado * longe + T.cx * f], i * 2);
      /* saindo da logo pequena, cada letra desliza inteira pelo trilho, para o lado dela, e continua legível; vindo de fora, os pontos chegam em fila */
      const l = (pe || q > 3 ? 1 : -1) * perto * .8;
      tri.set(abre ? [x + T.cx * l, y + T.cy * l] : [T.x + T.cx * T.lado * perto - T.cy * f, T.y + T.cy * T.lado * perto + T.cx * f], i * 2);
      alvo.set(S[i % S.length], i * 2);
      /* as peças das pontas saem antes, e as do meio ficam com o lugar livre */
      const atraso = abre ? .02 + (1 - Math.abs(q - 3.5) / 3.5) * .16 + sorte * .08 : q ? (q - 1) * .055 + sorte * sorte * .34 : sorte * sorte * .26 - .52; /* o símbolo já está chegando no primeiro quadro */
      d.set([atraso, rnd() * TAU, .88 + rnd() * .24, lim(1 - (lx - 20) / 1571 + (rnd() - .5) * .16)], i * 4);
    }
    grao = passo * .68; graoS = g * .7; grao0 = abre ? Math.max(1.1, passo * L.k / k * .8) : grao * 1.4;
    cv.width = Math.round(W * D); cv.height = Math.round(H * D); assentou = false; feitos = [];
    if (!G) { X.mede(); return; }
    const gl = G.gl; buffers.forEach((x) => gl.deleteBuffer(x));
    buffers = [G.atrib("casa", casa, 2), G.atrib("vem", vem, 2), G.atrib("trilho", tri, 2), G.atrib("alvo", alvo, 2), G.atrib("d", d, 4)].filter(Boolean);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(G.u("tela"), W, H);
    for (const [n, v] of [["dpr", D], ["raio", quem.w / 2], ["grao", grao], ["grao0", grao0], ["graoS", graoS], ["dura", DURA], ["abre", AB]]) gl.uniform1f(G.u(n), v);
  }

  /* a mesma conta do shader, ponto a ponto, para quem não tem placa de vídeo */
  function pontos(t, sy, p) {
    const raio = quem.w / 2, cx = quem.x, cy = quem.y - sy;
    X.limpa();
    for (let i = 0, j = 0, m = 0; i < N; i++, j += 2, m += 4) {
      const u = lim((t - d[m]) / DURA); if (u <= 0 && !abre) continue;
      const X3 = casa[j], Y3 = casa[j + 1]; let x = X3, y = Y3, e = 1;
      if (u < 1) {
        e = abre ? u * u * (3 - 2 * u) : u * (2 - u);
        const n = 1 - e, a = n * n * n, b1 = 3 * n * n * e, c = 3 * n * e * e, f = e * e * e, x0 = vem[j], y0 = vem[j + 1], x2 = tri[j], y2 = tri[j + 1];
        x = a * x0 + b1 * (x0 + (x2 - x0) * .62) + c * x2 + f * X3; y = a * y0 + b1 * (y0 + (y2 - y0) * .62) + c * y2 + f * Y3;
      }
      y -= sy;
      let v = lim(p * 1.75 - d[m + 3] * .75);
      if (v > 0) {
        v = v * v * (3 - 2 * v); const ax = alvo[j], ay = alvo[j + 1], h = Math.sqrt((ax + .01) * (ax + .01) + (ay + .01) * (ay + .01)) || 1, ex = (ax + .01) / h * raio * 1.35, ey = (ay + .01) / h * .304 * raio * 1.35;
        const n = 1 - v, a = n * n * n, b1 = 3 * n * n * v, c = 3 * n * v * v, f = v * v * v;
        x = a * x + b1 * (x + (cx + raio * 1.5 - x) * .8) + c * (cx + ex * .94 + ey * .342) + f * (cx + ax); y = a * y + b1 * (y + 200) + c * (cy - ex * .342 + ey * .94) + f * (cy + ay);
      }
      const g = grao0 + (grao - grao0) * e, s = (g + (graoS - g) * v) * (1 + .17 * e * Math.sin(X3 * .0105 + Y3 * .006 - t * 1.35 + d[m + 1] * .16)) * d[m + 2];
      X.ponto(x * D, y * D, s * D, abre || u > .06 ? 1 : u / .06);
    }
    X.mostra();
  }

  const CEU = [[.09, .2, 1.6, .7], [.31, .13, 1.1, .5], [.57, .24, 1.9, .85], [.86, .17, 1.2, .5], [.93, .71, 1.7, .7], [.12, .78, 1.2, .5], [.44, .87, 1.5, .65], [.7, .92, 1, .45], [.04, .55, 1, .45]];
  let assentou = false, feitos = [];
  /* os trilhos: desenham-se de fora para dentro, param antes da logo, e ficam como o fundo da tela. A cada quadro entra só o pedaço novo */
  function materia(t) {
    if (!feitos.length) { b.setTransform(D, 0, 0, D, 0, 0); b.clearRect(0, 0, W, H); estrelas(b, CEU, W, H); }
    trilhos.forEach((T, i) => {
      const meia = pe ? 48 : 112, de = feitos[i] || 0, ate = suave((t + .06 - i * .03) / .5); if (ate <= de && feitos.length > 7) return;
      for (const l of [T.lado, -T.lado]) {
        const dentro = meia + (l === T.lado ? 0 : 30 + ATH.ruido(i * 3.7) * 190), fora = l === T.lado ? T.al : T.al * 1.1;
        const [pt, c] = reta(T.x + T.cx * l * fora, T.y + T.cy * l * fora, T.x + T.cx * l * dentro, T.y + T.cy * l * dentro);
        traco(b, pt, c, { de, ate, larg: l === T.lado ? 1.5 : 1.1, alfa: l === T.lado ? .62 : .34, id: i * 2 + (l > 0 ? 1 : 2), falha: l === T.lado ? .3 : .4 });
      }
      feitos[i] = ate;
    });
    for (const v of vaos) b.clearRect(...v);
  }

  let vez = 0, syAnt = -1, ultimo = abre && ATH.logoDoUltimo();
  const R = ATH.relogio((agora) => {
    const t = R.le(agora), sy = scrollY;
    /* pronta e sem rolagem, a tinta só respira: basta redesenhar um quadro sim, um não */
    if (assentou && !reduz && sy === syAnt && (vez ^= 1)) return;
    syAnt = sy;
    if (ultimo && t > 0) { ultimo.style.opacity = 1 - t / .1; if (t > .1) { ultimo.remove(); ultimo = null; } }
    if (!assentou) { materia(t); assentou = t > 1.9; }
    bg.style.transform = `translate3d(0, ${-Math.round(sy * .5)}px, 0)`; bg.style.opacity = suave((t + .2) / .3) * (1 - .4 * suave((t - 1) / .7)) * (1 - .75 * suave(sy / H));
    const fim = Math.max(1, Math.min(quem.y - H * .5, document.documentElement.scrollHeight - H) * .96), p = reduz ? (sy > H * .5 ? 1 : 0) : lim(sy / fim);
    if (!G) return pontos(t, sy, p);
    const gl = G.gl;
    gl.uniform1f(G.u("t"), t); gl.uniform1f(G.u("sy"), sy); gl.uniform1f(G.u("p"), p); gl.uniform2f(G.u("centro"), quem.x, quem.y - sy);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
  });
  ATH.aoMudar(() => { montar(); R.pedir(); });
  montar(); ATH.comeca(R);
})();
