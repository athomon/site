(() => {
  "use strict";
  const { TAU, INCL, semente, lim, suave, ruido, estrelas, abre, reduz } = ATH;
  const $ = (s) => document.querySelector(s), bg = $(".materia"), b = bg.getContext("2d"), cv = $(".cena");
  const VS = `
  attribute vec2 pos; attribute vec4 d; /* d: limiar do tom, vez de chegar, tamanho, peça (0 núcleo, 1 anel, 2 contorno do núcleo, 3 contorno do anel) */
  attribute vec2 nr; /* a normal do anel, no plano */
  uniform vec2 tela, centro, c0; uniform float u, u00, t, n, abre, chegou, passo, passo0, dpr, noite; uniform vec3 luz; varying float a;
  void main() {
    float tom;
    if (d.w < .5 || (d.w > 1.5 && d.w < 2.5)) {
      vec2 n = pos / 22.; float r2 = min(dot(n, n), 1.); float z = sqrt(1. - r2);
      float l = dot(vec3(n, z), luz);
      tom = pow(smoothstep(-.16, .96, l), 1.15) * 1.02 + (.02 + .05 * r2 * r2) * (1. - noite);
      if (d.w > 1.5) tom = max(tom * 1.4, .34);
    } else {
      float l = dot(vec3(nr * .85, sqrt(max(0., 1. - dot(nr, nr) * .72))), luz);
      tom = .2 * (1. - noite * .4) + .8 * smoothstep(-.35, .95, l);
      if (d.w > 2.5) tom = max(tom * 1.3, .4);
    }
    float k = smoothstep(0., .07, tom - d.x), s; vec2 q = centro + pos * u;
    if (abre > .5) { /* do símbolo pequeno para o grande, numa volta curta na órbita */
      float v = clamp((t - .03 - d.y / n * .42) / .8, 0., 1.); v = v * v * (3. - 2. * v);
      float g = sin(v * 3.1416) * -.5; vec2 w = vec2(pos.x * cos(g) - pos.y * sin(g), pos.x * sin(g) + pos.y * cos(g));
      q = mix(c0 + w * u00, centro + w * u, v);
      s = mix(passo0, passo * d.z * k * (.74 + .34 * tom), v) * dpr;
    } else {
      float nasce = clamp((chegou - d.y) / (1.5 + chegou * .09), 0., 1.); nasce = nasce * (2. - nasce);
      s = passo * d.z * k * nasce * (.74 + .34 * tom) * dpr;
    }
    gl_Position = s < .25 ? vec4(2., 2., 0., 1.) : vec4(q.x / tela.x * 2. - 1., 1. - q.y / tela.y * 2., 0., 1.);
    gl_PointSize = s + 1.; a = min(1., s * .8);
  }`;
  const G = ATH.glsl(cv, VS), X = G ? null : ATH.pixels(cv);

  let W, H, D, pe, N = 0, u0, L, feito = "", buffers = [], pos, d, nr;
  const ci = Math.cos(INCL), si = Math.sin(INCL);
  /* distância com sinal ao traço do anel (elipse 46 x 14 inclinada), e a normal dele ali */
  function anel(x, y) {
    const px = x * ci + y * si, py = -x * si + y * ci; let t = Math.atan2(py / 14, px / 46);
    for (let i = 0; i < 5; i++) { const c = Math.cos(t), s = Math.sin(t), ex = 46 * c - px, ey = 14 * s - py, f = ex * -46 * s + ey * 14 * c, g = 46 * 46 * s * s + 14 * 14 * c * c - ex * 46 * c - ey * 14 * s; t -= lim(f / (Math.abs(g) + 1e-6), -.3, .3); }
    const c = Math.cos(t), s = Math.sin(t), ex = 46 * c, ey = 14 * s; let nx = c / 46, ny = s / 14; const m = Math.hypot(nx, ny); nx /= m; ny /= m;
    return [(px - ex) * nx + (py - ey) * ny, nx * ci - ny * si, nx * si + ny * ci];
  }
  /* pontilhado: pontos que nunca se encostam, postos do mais espaçado ao mais junto; a ordem é o limiar do tom */
  function pontilhar(alvo) {
    const rnd = semente(20261219), P = [], cel = .5, gw = 208, gh = 116, topo = new Int32Array(gw * gh).fill(-1), prox = new Int32Array(40000), xs = new Float64Array(40000), ys = new Float64Array(40000);
    const perto = (x, y, r) => { const i = Math.floor((x + 52) / cel), j = Math.floor((y + 29) / cel), q = Math.ceil(r / cel), r2 = r * r; for (let b = Math.max(0, j - q); b <= j + q && b < gh; b++) for (let a = Math.max(0, i - q); a <= i + q && a < gw; a++) for (let k = topo[b * gw + a]; k >= 0; k = prox[k]) { const dx = xs[k] - x, dy = ys[k] - y; if (dx * dx + dy * dy < r2) return true; } return false; };
    const raioFim = Math.sqrt(2500 / alvo * .74);
    for (let r = Math.max(1.25, raioFim); ; r = Math.max(raioFim, r * .8)) {
      const n = Math.min(60000, Math.round(5200 / (r * r) * 2.2));
      for (let i = 0; i < n; i++) {
        const x = (rnd() - .5) * 96, y = (rnd() - .5) * 50, c2 = x * x + y * y; let peca = -1, nx = 0, ny = 0;
        if (c2 < 21.8 * 21.8) peca = 0;
        else if (c2 > 27.15 * 27.15) {
          const px = x * ci + y * si, py = -x * si + y * ci; /* longe do anel: nem faz a conta fina */
          if (px * px / 2530 + py * py / 331 > 1 || px * px / 1730 + py * py / 96 < 1) continue;
          if (perto(x, y, r)) continue;
          const [f, ax, ay] = anel(x, y); if (Math.abs(f) < 3.85) { peca = 1; nx = ax * f / 4; ny = ay * f / 4; }
        }
        if (peca < 0 || (peca === 0 && perto(x, y, r))) continue;
        const q = P.length, k = Math.floor((y + 29) / cel) * gw + Math.floor((x + 52) / cel); xs[q] = x; ys[q] = y; prox[q] = topo[k]; topo[k] = q; P.push([x, y, peca, nx, ny]);
      }
      if (r <= raioFim) break;
    }
    return P;
  }
  function montar() {
    ({ W, H, d: D } = ATH.tela(bg)); pe = innerWidth <= 760; L = ATH.ultimoQuadro(W, H);
    u0 = pe ? (W - 22) / 95 : Math.min((W - 56) / 95, H * .0158);
    chapa();
    const alvo = pe ? 9000 : 21000, gl = G && G.gl;
    if (feito !== alvo) {
      feito = alvo; const P = pontilhar(alvo), rnd = semente(7), M = P.length; pos = []; d = []; nr = [];
      P.forEach((p, i) => { pos.push(p[0], p[1]); d.push(i / M, 0, .84 + rnd() * .32, p[2]); nr.push(p[3], p[4]); });
      /* os contornos: uma fileira miúda que segura a forma exata do arquivo */
      const e = pe ? .42 : .27, beira = (x, y, t, nx = 0, ny = 0) => { pos.push(x, y); d.push(rnd() * .9, 0, .5 + rnd() * .16, t); nr.push(nx, ny); };
      for (let s = 0; s < TAU * 21.85; s += e) beira(Math.cos(s / 21.85) * 21.85, Math.sin(s / 21.85) * 21.85, 2);
      for (const f of [-3.88, 3.88]) for (let t = 0; t < TAU;) {
        const c = Math.cos(t), s = Math.sin(t), m = Math.hypot(46 * s, 14 * c), nx = 14 * c / m, ny = 46 * s / m, x = 46 * c + nx * f, y = 14 * s + ny * f;
        const X = x * ci - y * si, Y = x * si + y * ci; if (Math.hypot(X, Y) > 27.1) beira(X, Y, 3, (nx * ci - ny * si) * f / 4, (nx * si + ny * ci) * f / 4);
        t += e / Math.max(6, m);
      }
      for (let s = 0; s < TAU * 27.12; s += e) { const x = Math.cos(s / 27.12) * 27.12, y = Math.sin(s / 27.12) * 27.12, [f, nx, ny] = anel(x, y); if (Math.abs(f) < 3.9) beira(x, y, 3, nx * f / 4, ny * f / 4); }
      N = d.length / 4;
      /* a vez de cada um: sorteada, com o contorno na frente, para a forma se ler desde cedo */
      const vez = new Float64Array(N), fila = new Uint32Array(N), o = new Array(N); for (let i = 0; i < N; i++) { vez[i] = rnd() * (i < M ? 1 : .6); fila[i] = i; }
      fila.sort((a, b) => vez[a] - vez[b]); fila.forEach((i, v) => { o[i] = v; });
      /* os seis primeiros, à vista e longe um do outro, na luz */
      const ini = [[-9, -10], [34, -15], [-38, 13], [3, -15], [-14, 3], [41, -10]].map(([x, y]) => { let m = 0, q = 1e9; for (let i = 0; i < M; i++) { const v = Math.hypot(pos[i * 2] - x, pos[i * 2 + 1] - y) + d[i * 4] * 30; if (v < q) { q = v; m = i; } } return m; });
      ini.forEach((i, v) => { const j = o.indexOf(v); [o[i], o[j]] = [o[j], o[i]]; });
      for (let i = 0; i < N; i++) d[i * 4 + 1] = o[i];
      pos = new Float32Array(pos); d = new Float32Array(d); nr = new Float32Array(nr);
      if (G) { buffers.forEach((x) => gl.deleteBuffer(x)); buffers = [G.atrib("pos", pos, 2), G.atrib("d", d, 4), G.atrib("nr", nr, 2)].filter(Boolean); }
    }
    cv.width = Math.round(W * D); cv.height = Math.round(H * D); syAnt = -1;
    if (!G) { X.mede(); return; }
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform1f(G.u("n"), N); gl.uniform1f(G.u("abre"), abre ? 1 : 0); gl.uniform1f(G.u("u00"), 3.1 * L.k); gl.uniform2f(G.u("c0"), L.x + 148.8 * L.k, H / 2); gl.uniform1f(G.u("passo0"), 1);
    gl.uniform2f(G.u("tela"), W, H); gl.uniform1f(G.u("dpr"), D); gl.uniform2f(G.u("centro"), W / 2, H * .5);
  }

  /* a chapa: hachura fina na inclinação do anel, com falhas de tinta em manchas; nada passa por cima do símbolo */
  const CEU = [[.36, .1, 1.5, .7], [.62, .16, 1.1, .5], [.94, .46, 1.7, .75], [.05, .47, 1.1, .5], [.24, .9, 1.7, .7], [.55, .94, 1.1, .5], [.71, .83, 1.4, .6]];
  function chapa() {
    b.setTransform(D, 0, 0, D, 0, 0); b.clearRect(0, 0, W, H);
    const niv = [new Path2D(), new Path2D(), new Path2D()], L = Math.hypot(W, H) / 2 + 20, esp = pe ? 8 : 9, mx = W / 2, my = H / 2;
    for (let q = -L, i = 0; q < L; q += esp, i++) {
      let ant = null;
      for (let s = -L; s < L; s += 9) {
        const tr = (ruido(s * .03, i * 5.3) - .5) * 2.2, x = mx + s * ci - (q + tr) * si, y = my + s * si + (q + tr) * ci;
        const dentro = x > -10 && x < W + 10 && y > -10 && y < H + 10;
        if (dentro && ant) {
          const man = ruido(x * .0042 + 3, y * .0075 + 8) * .7 + ruido(x * .015, y * .02 + 40) * .3, fio = ruido(s * .02, i * 9.1);
          /* mais forte longe dos dois cantos de texto: sobre a diagonal que sobe */
          const dia = 1 - lim(Math.abs((x / W - .5) + (y / H - .5)) * 1.25), k = man * .62 + fio * .3 + dia * .2;
          const lv = k < .52 ? -1 : k < .6 ? 0 : k < .69 ? 1 : 2;
          if (lv >= 0) { niv[lv].moveTo(ant[0], ant[1]); niv[lv].lineTo(x, y); }
        }
        ant = [x, y];
      }
    }
    b.strokeStyle = "#9AA0A8"; b.lineWidth = 1; [.11, .2, .31].forEach((a, i) => { b.globalAlpha = a; b.stroke(niv[i]); }); b.globalAlpha = 1;
    estrelas(b, CEU, W, H);
    /* o vão em volta da marca */
    b.save(); b.globalCompositeOperation = "destination-out"; b.translate(mx, my); b.scale(u0, u0);
    b.beginPath(); b.arc(0, 0, 25, 0, TAU); b.fill(); b.lineWidth = 12; b.beginPath(); b.ellipse(0, 0, 46, 14, INCL, 0, TAU); b.stroke(); b.restore();
  }

  /* a mesma conta do shader, ponto a ponto, para quem não tem placa de vídeo */
  const LUZ = Float32Array.from({ length: 513 }, (_, i) => { const q = i / 512; return (q * q * (3 - 2 * q)) ** 1.15 * 1.02; });
  function pontos(t, u, chegou, passo, noite, lx, ly, lz) {
    const cx = W / 2, cy = H / 2, x0 = L.x + 148.8 * L.k, u00 = 3.1 * L.k, voa = abre && t < 1.3, bx = W / 2 / u + 1, by = H / 2 / u + 1, sombra = 1 - noite, pd = passo * D;
    X.limpa();
    for (let i = 0, j = 0, m = 0; i < N; i++, j += 2, m += 4) {
      if (!abre && d[m + 1] >= chegou) continue;
      const x = pos[j], y = pos[j + 1], w = d[m + 3]; let tom;
      if (x > bx || x < -bx || y > by || y < -by) continue; /* já saiu da tela */
      if (w === 0 || w === 2) {
        const a = x / 22, b = y / 22, r2 = Math.min(a * a + b * b, 1), l = a * lx + b * ly + Math.sqrt(1 - r2) * lz, q = (l + .16) / 1.12;
        tom = LUZ[q <= 0 ? 0 : q >= 1 ? 512 : q * 512 | 0] + (.02 + .05 * r2 * r2) * sombra; if (w === 2) tom = Math.max(tom * 1.4, .34);
      } else {
        const a = nr[j], b = nr[j + 1], l = a * .85 * lx + b * .85 * ly + Math.sqrt(Math.max(0, 1 - (a * a + b * b) * .72)) * lz, q = Math.min(1, Math.max(0, (l + .35) / 1.3));
        tom = .2 * (1 - noite * .4) + .8 * q * q * (3 - 2 * q); if (w === 3) tom = Math.max(tom * 1.3, .4);
      }
      let k = (tom - d[m]) / .07; if (k <= 0) { if (!voa) continue; k = 0; } else k = k >= 1 ? 1 : k * k * (3 - 2 * k);
      let s = passo * d[m + 2] * k * (.74 + .34 * tom), px = cx + x * u, py = cy + y * u;
      if (voa) {
        let v = lim((t - .03 - d[m + 1] / N * .42) / .8);
        if (v < 1) { v = v * v * (3 - 2 * v); const g = Math.sin(v * 3.1416) * -.5, c = Math.cos(g), z = Math.sin(g), ax = x * c - y * z, ay = x * z + y * c; px = x0 + ax * u00 + (cx + ax * u - x0 - ax * u00) * v; py = cy + ay * (u00 + (u - u00) * v); s = 1 + (s - 1) * v; }
      } else if (!abre) { const v = Math.min(1, (chegou - d[m + 1]) / (1.5 + chegou * .09)); s *= v * (2 - v); }
      s *= D; if (s >= .25) X.ponto(px * D, py * D, s, Math.min(1, s * .8));
    }
    X.mostra();
  }

  /* quantos já chegaram: um punhado no primeiro instante, e cada vez mais depressa; a marca fecha em 1,25 s */
  const chegaram = (t) => t > 1.25 ? 1e7 : 6 + N * 1.12 * Math.pow((t + .03) / 1.28, 1.4);
  let vez = 0, syAnt = -1;
  /* com a abertura: o nome do canto começa exatamente em cima da logo do último quadro, e vai para o lugar dele */
  const nome = abre && $(innerWidth <= 760 ? ".abre .nome-cel" : ".topo .marca img"); let nomeR = null;
  function levaNome(t) {
    if (!nome || nomeR === "chegou") return;
    if (!nomeR) { const r = nome.getBoundingClientRect(); nomeR = { x: L.x - r.left, y: H / 2 - 77.5 * L.k - r.top, k: 1591.4 * L.k / r.width }; nome.style.transformOrigin = "0 0"; nome.style.willChange = "transform"; }
    const v = suave(t / .9), w = 1 - v * (2 - v) * .5 - v * .5;
    if (v >= 1) { nome.style.transform = nome.style.willChange = ""; nomeR = "chegou"; } else nome.style.transform = `translate(${nomeR.x * w}px, ${nomeR.y * w}px) scale(${1 + (nomeR.k - 1) * w})`;
  }
  const R = ATH.relogio((agora) => {
    if (!feito) return;
    const t = R.le(agora), sy = scrollY, fim = Math.max(1, document.documentElement.scrollHeight - H);
    /* pronta e sem rolagem, a luz anda tão devagar que basta redesenhar um quadro sim, um não */
    if (!reduz && t > 1.4 && sy === syAnt && (vez ^= 1)) return;
    syAnt = sy; levaNome(t);
    let p = lim(sy / fim); if (reduz) p = p > .5 ? 1 : 0;
    const x = lim(p / .92), cresce = x * (.55 + .45 * suave(x)), Rf = pe ? H * .385 : Math.min(H * .455, W * .36), u = u0 * Math.pow(Rf / 22 / u0, cresce);
    /* a chapa cresce junto e some cedo; sem placa de vídeo ela só some, porque ampliar a tela toda a cada quadro pesa */
    const op = suave((t + .05) / .6) * (1 - suave(p / .36)); bg.style.visibility = op > .004 ? "visible" : "hidden"; bg.style.opacity = op; if (ATH.placa) bg.style.transform = `scale(${u / u0})`;
    /* a luz: começa de frente, no alto à esquerda; a rolagem a leva para cheia e depois para trás da marca */
    const f = (reduz ? 0 : Math.sin(t * .45) * .05) - .78 + p * 1.0 + suave((p - .16) / .72) * 2.34, eixo = -.62;
    const lx = Math.sin(f) * Math.cos(eixo + .9), ly = Math.sin(f) * Math.sin(eixo + 1.25), lz = Math.cos(f), m = Math.hypot(lx, ly, lz);
    const noite = suave((p - .45) / .4), passo = (pe ? 2.15 : 3.15) * Math.pow(u / u0, .72) * (pe ? 1 : u0 / 14.2);
    if (!G) return pontos(t, u, chegaram(t), passo, noite, lx / m, ly / m, lz / m);
    const gl = G.gl;
    gl.uniform3f(G.u("luz"), lx / m, ly / m, lz / m); gl.uniform1f(G.u("noite"), noite); gl.uniform1f(G.u("t"), t);
    gl.uniform1f(G.u("u"), u); gl.uniform1f(G.u("chegou"), chegaram(t)); gl.uniform1f(G.u("passo"), passo);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
  });
  ATH.aoMudar(() => { montar(); R.pedir(); });
  /* sem a abertura, o nome aparece primeiro, e a conta dos pontos vem logo depois dele */
  const liga = () => { montar(); ATH.comeca(R); };
  if (abre || reduz) liga(); else requestAnimationFrame(() => setTimeout(liga));
})();
