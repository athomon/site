/* ATHOMON — a primeira tela da página inicial. Uma sequência só, com os mesmos pontos do começo ao fim:
   1. os pontos descem pelos trilhos e formam a logo;
   2. na primeira rolada, a cena toca sozinha (filme.js): as letras se recolhem no símbolo;
   3. o símbolo cresce e vira gravura em pontilhado: cada ponto novo nasce de um que já estava lá;
   4. a luz dá a volta, a noite chega, e o texto aparece dentro dela.
   Depois de tocar, a gravura fica pronta; no alto da página volta a logo formada, sem repetir a cena.
   Dois modos de desenho: WebGL com placa de vídeo, pixels sem ela. A geometria é a de assets/brand/logo-horizontal-branco.svg, sem mexer. */
(() => {
  "use strict";
  const raiz = document.documentElement, sec = document.querySelector(".entrada");
  if (!sec || !raiz.classList.contains("cena")) return;
  const $ = (s) => sec.querySelector(s), TAU = Math.PI * 2, INCL = -20 * Math.PI / 180, quieta = raiz.classList.contains("quieta");
  const palco = $(".palco"), abre = $(".abre"), fala = $(".fala"), fTr = $(".trilhos"), fCh = $(".chapa");

  let cv = $(".pontos");

  const A = "M474 180 554 0H688L345 739L3 0H136L216 180ZM345 502 441 280H250Z", O = "M163 350Q163 422 194.0 478.5Q225 535 278.5 567.0Q332 599 401 599Q472 599 525.5 567.0Q579 535 609.0 478.5Q639 422 639 350Q639 278 608.5 222.0Q578 166 524.5 133.5Q471 101 401 101Q332 101 278.5 133.5Q225 166 194.0 222.0Q163 278 163 350ZM38 350Q38 272 65.0 205.0Q92 138 141.0 89.0Q190 40 256.5 12.5Q323 -15 401 -15Q481 -15 547.0 12.5Q613 40 662.0 89.0Q711 138 738.0 205.0Q765 272 765 350Q765 429 738.0 495.0Q711 561 661.5 609.5Q612 658 546.0 685.5Q480 713 401 713Q324 713 257.5 685.5Q191 658 141.5 609.5Q92 561 65.0 495.0Q38 429 38 350Z";
  const LETRAS = [[0, A], [850, "M8 591H193V0H311V591H496V700H8Z"], [1514, "M548 700V430H196V700H78V0H196V321H548V0H666V700Z"], [2418, O], [3381, "M208 426 421 65 635 426 683 0H805L709 735L421 260L134 735L38 0H160Z"], [4384, O], [5347, "M589 700V230L78 735V0H194V470L705 -35V700Z"]];
  const MEIOS = [148.8, 450, 601.4, 758.2, 944.9, 1141.5, 1338.1, 1528.7]; /* o meio de cada peça: símbolo, A, T, H, O, M, O, N */

  const semente = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = (v) => { v = lim(v); return v * v * (3 - 2 * v); };
  const tab = new Float32Array(4096); { const r = semente(41); for (let i = 0; i < 4096; i++) tab[i] = r(); }
  const h2 = (x, y) => tab[((x * 73) ^ (y * 1187 + (y >> 3) * 31)) & 4095];
  function ruido(x, y = 0) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = suave(x - xi), fy = suave(y - yi), a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
  }

  /* um traço à mão: treme, engrossa, e a tinta falha aqui e ali; de..ate é o trecho desenhado */
  function traco(c, x0, y0, x1, y1, { de, ate, larg, alfa, falha, id }) {
    const comp = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(comp / 7)), niv = [new Path2D(), new Path2D(), new Path2D()]; let ant = null;
    for (let i = Math.floor(de * n); i <= Math.ceil(ate * n); i++) {
      const u = lim(i / n, de, ate), s = u * comp, x = x0 + (x1 - x0) * u + (ruido(s * .03, id * 7.3) - .5) * 2.6, y = y0 + (y1 - y0) * u + (ruido(s * .03 + 90, id * 3.1) - .5) * 2.6;
      if (ant) {
        const k = ruido(s * .016 + id * 13, id * 5.7) * .75 + ruido(s * .09, id * 2.2) * .25, q = k < falha ? -1 : k < falha + .08 ? 0 : k < falha + .2 ? 1 : 2;
        if (q >= 0) { niv[q].moveTo(ant[0], ant[1]); niv[q].lineTo(x, y); }
      }
      ant = [x, y];
    }
    c.strokeStyle = "#9AA0A8"; c.lineCap = "round";
    [[.35, .7], [.66, .85], [1, 1]].forEach(([a, l], q) => { c.globalAlpha = alfa * a; c.lineWidth = larg * l; c.stroke(niv[q]); });
    c.globalAlpha = 1;
  }
  /* o símbolo do arquivo: núcleo de raio 22, anel 46 x 14 com traço 8, vão de raio 27, inclinado a -20 graus */
  function simbolo(c, u) {
    c.save(); c.scale(u, u);
    c.save(); c.beginPath(); c.rect(-200, -200, 400, 400); c.arc(0, 0, 27, 0, TAU, true); c.clip("evenodd");
    c.beginPath(); c.ellipse(0, 0, 46, 14, INCL, 0, TAU); c.lineWidth = 8; c.strokeStyle = c.fillStyle; c.stroke(); c.restore();
    c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill(); c.restore();
  }

  /* ---------- Os dois modos de desenho ---------- */
  /* há placa de vídeo de verdade? Sem ela, o navegador recusa o pedido ou imita o WebGL no processador, e o nome do motor conta */
  const ATRIB = { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true }; let placa = false;
  function deVerdade(gl) {
    if (!gl) return false; const i = gl.getExtension("WEBGL_debug_renderer_info");
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
  }
  /* a primeira conversa com a placa pode prender a página enquanto ela acorda: quem pergunta é um Worker. Demorou, segue sem ela, para a marca não esperar */
  const sondar = () => new Promise((r) => {
    if (!window.OffscreenCanvas || !window.Worker) return r("talvez");
    const url = URL.createObjectURL(new Blob([`${deVerdade} let v = "talvez"; try { v = deVerdade(new OffscreenCanvas(1, 1).getContext("webgl", ${JSON.stringify(ATRIB)})); } catch (e) {} postMessage(v);`], { type: "text/javascript" })), w = new Worker(url);
    const fim = (v) => { clearTimeout(x); w.terminate(); URL.revokeObjectURL(url); r(v); }, x = setTimeout(fim, 600, false); w.onmessage = (e) => fim(e.data); w.onerror = () => fim("talvez");
  });
  const VS = `
  attribute vec2 casa, vem, trilho; attribute vec4 d; /* d: atraso, fase, tamanho, vez na rolagem */
  attribute vec2 pos, nr, mae; attribute vec4 g;      /* pos: o lugar no símbolo; g: limiar do tom, tamanho, peça (0 núcleo, 1 anel, 2 e 3 contornos), ordem de nascer (-1: veio da logo) */
  uniform vec2 tela, centro; uniform float t, p, dpr, grao, grao0, graoS, raio, u, grava, cheio, noite, passo; uniform vec3 luz; varying float a;
  vec2 cub(vec2 p0, vec2 p1, vec2 p2, vec2 p3, float u) { float v = 1. - u; return v*v*v*p0 + 3.*v*v*u*p1 + 3.*v*u*u*p2 + u*u*u*p3; }
  void main() {
    float tom, k, sB, s; vec2 q;
    if (g.z < .5 || (g.z > 1.5 && g.z < 2.5)) {
      vec2 m = pos / 22.; float r2 = min(dot(m, m), 1.);
      tom = pow(smoothstep(-.16, .96, dot(vec3(m, sqrt(1. - r2)), luz)), 1.15) * 1.02 + (.02 + .05 * r2 * r2) * (1. - noite);
      if (g.z > 1.5) tom = max(tom * 1.4, .34);
    } else {
      tom = .2 * (1. - noite * .4) + .8 * smoothstep(-.35, .95, dot(vec3(nr * .85, sqrt(max(0., 1. - dot(nr, nr) * .72))), luz));
      if (g.z > 2.5) tom = max(tom * 1.3, .4);
    }
    k = mix(1., smoothstep(0., .07, tom - g.x / cheio), grava); sB = passo * g.y * (.74 + .34 * tom);
    if (g.w < 0.) {
      float w = clamp((t - d.x) / .62, 0., 1.), e = w * (2. - w); a = smoothstep(0., .06, w);
      q = cub(vem, mix(vem, trilho, .62), trilho, casa, e);
      /* o filme: a letra se solta, entra na órbita do símbolo e assenta nele */
      float v = clamp(p * 1.75 - d.w * .75, 0., 1.); v = v * v * (3. - 2. * v);
      vec2 f = pos * u, dir = normalize(f + vec2(.01)), el = vec2(dir.x, dir.y * .304) * raio * 1.35, orb = centro + vec2(el.x * .94 + el.y * .342, -el.x * .342 + el.y * .94);
      q = cub(q, mix(q, vec2(centro.x + raio * 1.5, q.y + 250.), .8), orb, centro + f, v);
      s = mix(mix(grao0, grao, e), graoS, v) * (1. + .17 * e * sin(casa.x * .0105 + casa.y * .006 - t * 1.35 + d.y * .16)) * mix(d.z, max(d.z, .88), v); /* o ponto miúdo do nome cresce ao chegar no símbolo */
      s = mix(s, sB, grava) * k;
    } else {
      float w = smoothstep(0., .14, cheio * 1.14 - g.w); q = centro + mix(mae, pos, w) * u; s = sB * k * w; a = 1.;
    }
    a *= min(1., s * dpr);
    gl_Position = s * dpr < .25 ? vec4(2., 2., 0., 1.) : vec4(q.x / tela.x * 2. - 1., 1. - q.y / tela.y * 2., 0., 1.);
    gl_PointSize = s * dpr + 1.;
  }`;
  const FS = `precision mediump float; varying float a; void main() { float r = length(gl_PointCoord - .5); gl_FragColor = vec4(.957, .957, .945, 1.) * a * (1. - smoothstep(.34, .5, r)); }`;
  async function webgl(resposta) {
    const gl = resposta && cv.getContext("webgl", ATRIB); if (!gl) return null;
    if (resposta === "talvez" && !deVerdade(gl)) { const novo = cv.cloneNode(); cv.replaceWith(novo); cv = novo; return null; } /* a tela que já foi WebGL não desenha de outro jeito: troca por uma nova */
    placa = true;
    const pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(pr, sh); }
    gl.linkProgram(pr);
    /* a compilação corre por fora; perguntar antes de ela acabar prenderia a página */
    const ex = gl.getExtension("KHR_parallel_shader_compile"); for (let i = 0; ex && i < 150 && !gl.getProgramParameter(pr, ex.COMPLETION_STATUS_KHR); i++) await new Promise((r) => setTimeout(r, 4));
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || "shader");
    gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const us = {}, bs = {}, u = (n) => us[n] || (us[n] = gl.getUniformLocation(pr, n));
    return {
      gl, f: (n, ...v) => gl["uniform" + v.length + "f"](u(n), ...v),
      atrib(n, dados, k) {
        const l = gl.getAttribLocation(pr, n); if (!bs[n]) bs[n] = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, bs[n]); gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0);
      },
      /* enquanto a gravura não chega, todo ponto é "da logo" */
      solta(n) { const l = gl.getAttribLocation(pr, n), g = n === "g"; gl.disableVertexAttribArray(l); gl.vertexAttrib4f(l, 0, g ? 1 : 0, 0, g ? -1 : 0); }
    };
  }
  /* os mesmos pontos, postos direto nos pixels: sem placa de vídeo, é bem mais leve que o WebGL imitado. Cada tamanho vira um selo pronto. */
  function pixels() {
    const c = cv.getContext("2d"); let im, px, w = 0, h = 0, y0 = 0, y1 = 0, a0 = 0, a1 = 0, selos = [];
    function selo(n) { /* n: tamanho em quintos de pixel, vezes 16, mais a posição em quartos de pixel */
      const tam = (n >> 4) / 5 + 1, sx = ((n & 3) + .5) / 4, sy = ((n >> 2 & 3) + .5) / 4, R = Math.ceil(tam / 2) + 1, o = [];
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const v = 1 - suave((Math.hypot(x + .5 - sx, y + .5 - sy) / tam - .34) / .16), al = Math.round(v * 255); if (al > 3) o.push(y * w + x, al); }
      return selos[n] = { R, o: Int32Array.from(o) };
    }
    return {
      mede() { w = cv.width; h = cv.height; im = c.createImageData(w, h); px = new Int32Array(im.data.buffer); selos = []; y0 = a0 = h; y1 = a1 = 0; },
      limpa() { if (y1 > y0) px.fill(0, y0 * w, y1 * w); a0 = y0; a1 = y1; y0 = h; y1 = 0; },
      ponto(x, y, s, a) {
        const xi = x | 0, yi = y | 0, n = (Math.min(40, s) * 5 + .5 | 0) << 4 | (y - yi) * 4 << 2 | (x - xi) * 4, S = selos[n] || selo(n), R = S.R;
        if (xi < R || yi < R || xi >= w - R || yi >= h - R) return;
        if (yi - R < y0) y0 = yi - R; if (yi + R + 1 > y1) y1 = yi + R + 1;
        const o = S.o, k = yi * w + xi;
        for (let j = 0; j < o.length; j += 2) { const u = k + o[j], v = a < 1 ? o[j + 1] * a | 0 : o[j + 1]; if (v > (px[u] >>> 24)) px[u] = v << 24 | 0xF1F4F4; }
      },
      mostra() { const de = Math.min(y0, a0), ate = Math.max(y1, a1); if (ate > de) c.putImageData(im, 0, 0, 0, de, w, ate - de); }
    };
  }

  /* ---------- A gravura: o lugar de cada ponto no símbolo. Roda num Worker, por isso não usa nada de fora da função ---------- */
  function gravar({ alvo, N, beira }) {
    const TAU = Math.PI * 2, I = -20 * Math.PI / 180, ci = Math.cos(I), si = Math.sin(I), lim = (v, a, b) => Math.min(b, Math.max(a, v));
    const semente = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    /* distância com sinal ao traço do anel (elipse 46 x 14 inclinada), e a normal dele ali */
    function anel(x, y) {
      const px = x * ci + y * si, py = -x * si + y * ci; let t = Math.atan2(py / 14, px / 46);
      for (let i = 0; i < 5; i++) { const c = Math.cos(t), s = Math.sin(t), ex = 46 * c - px, ey = 14 * s - py, f = ex * -46 * s + ey * 14 * c, g = 46 * 46 * s * s + 14 * 14 * c * c - ex * 46 * c - ey * 14 * s; t -= lim(f / (Math.abs(g) + 1e-6), -.3, .3); }
      const c = Math.cos(t), s = Math.sin(t), ex = 46 * c, ey = 14 * s; let nx = c / 46, ny = s / 14; const m = Math.hypot(nx, ny); nx /= m; ny /= m;
      return [(px - ex) * nx + (py - ey) * ny, nx * ci - ny * si, nx * si + ny * ci];
    }
    /* pontilhado: pontos que nunca se encostam, postos do mais espaçado ao mais junto; a ordem é o limiar do tom e a vez de nascer */
    const rnd = semente(20261219), P = [], cel = .5, gw = 208, gh = 116, topo = new Int32Array(gw * gh).fill(-1), prox = new Int32Array(60000), xs = new Float64Array(60000), ys = new Float64Array(60000);
    const perto = (x, y, r) => {
      const i = Math.floor((x + 52) / cel), j = Math.floor((y + 29) / cel), q = Math.ceil(r / cel), r2 = r * r;
      for (let b = Math.max(0, j - q); b <= j + q && b < gh; b++) for (let a = Math.max(0, i - q); a <= i + q && a < gw; a++) for (let k = topo[b * gw + a]; k >= 0; k = prox[k]) { const dx = xs[k] - x, dy = ys[k] - y; if (dx * dx + dy * dy < r2) return true; }
      return false;
    };
    const fim = Math.sqrt(2500 / alvo * .74);
    for (let r = Math.max(1.25, fim); ; r = Math.max(fim, r * .8)) {
      const n = Math.min(60000, Math.round(5200 / (r * r) * 2.2));
      for (let i = 0; i < n; i++) {
        const x = (rnd() - .5) * 96, y = (rnd() - .5) * 50, c2 = x * x + y * y; let peca = -1, nx = 0, ny = 0;
        if (c2 < 21.8 * 21.8) peca = 0;
        else if (c2 > 27.15 * 27.15) {
          const px = x * ci + y * si, py = -x * si + y * ci; if (px * px / 2530 + py * py / 331 > 1 || px * px / 1730 + py * py / 96 < 1) continue; /* longe do anel: nem faz a conta fina */
          if (perto(x, y, r)) continue;
          const [f, ax, ay] = anel(x, y); if (Math.abs(f) < 3.85) { peca = 1; nx = ax * f / 4; ny = ay * f / 4; }
        }
        if (peca < 0 || (peca === 0 && perto(x, y, r))) continue;
        const q = P.length, k = Math.floor((y + 29) / cel) * gw + Math.floor((x + 52) / cel); xs[q] = x; ys[q] = y; prox[q] = topo[k]; topo[k] = q; P.push([x, y, peca, nx, ny]);
      }
      if (r <= fim) break;
    }
    /* os contornos: uma fileira miúda que segura a forma exata do arquivo */
    const M = P.length, r2 = semente(7), B = [];
    for (let s = 0; s < TAU * 21.85; s += beira) B.push([Math.cos(s / 21.85) * 21.85, Math.sin(s / 21.85) * 21.85, 2, 0, 0]);
    for (const f of [-3.88, 3.88]) for (let t = 0; t < TAU;) {
      const c = Math.cos(t), s = Math.sin(t), m = Math.hypot(46 * s, 14 * c), nx = 14 * c / m, ny = 46 * s / m, x = 46 * c + nx * f, y = 14 * s + ny * f, X = x * ci - y * si, Y = x * si + y * ci;
      if (Math.hypot(X, Y) > 27.1) B.push([X, Y, 3, (nx * ci - ny * si) * f / 4, (nx * si + ny * ci) * f / 4]);
      t += beira / Math.max(6, m);
    }
    for (let s = 0; s < TAU * 27.12; s += beira) { const x = Math.cos(s / 27.12) * 27.12, y = Math.sin(s / 27.12) * 27.12, [f, nx, ny] = anel(x, y); if (Math.abs(f) < 3.9) B.push([x, y, 3, nx * f / 4, ny * f / 4]); }
    const base = Math.max(N, M), T = base + B.length, pos = new Float32Array(T * 2), nr = new Float32Array(T * 2), mae = new Float32Array(T * 2), g = new Float32Array(T * 4);
    for (let i = 0; i < T; i++) {
      const c = i >= base, p = c ? B[i - base] : P[i % M];
      pos[i * 2] = p[0]; pos[i * 2 + 1] = p[1]; nr[i * 2] = p[3]; nr[i * 2 + 1] = p[4];
      g[i * 4] = c ? r2() * .9 : (i % M) / M; g[i * 4 + 1] = c ? .5 + r2() * .16 : .84 + r2() * .32; g[i * 4 + 2] = p[2]; g[i * 4 + 3] = i < N ? -1 : c ? Math.min(.75, N / M) + r2() * .25 : i / M;
      if (i < N) continue;
      /* a mãe: o ponto da logo mais perto, na mesma peça; é de dentro dele que este nasce */
      let m = -1, q = 1e9; const a0 = Math.floor((p[0] + 52) / cel), b0 = Math.floor((p[1] + 29) / cel);
      for (let z = 1; z < 14 && m < 0; z += 3) for (let b = Math.max(0, b0 - z); b <= b0 + z && b < gh; b++) for (let a = Math.max(0, a0 - z); a <= a0 + z && a < gw; a++) for (let k = topo[b * gw + a]; k >= 0; k = prox[k]) if (k < N && P[k][2] === p[2] % 2) { const v = (xs[k] - p[0]) ** 2 + (ys[k] - p[1]) ** 2; if (v < q) { q = v; m = k; } }
      mae[i * 2] = m < 0 ? p[0] : xs[m]; mae[i * 2 + 1] = m < 0 ? p[1] : ys[m];
    }
    return { pos, nr, mae, g, T, n0: Math.min(1, N / M) };
  }
  let pedido = 0;
  function pedirGravura(dados, pronto, agora) {
    const meu = ++pedido, so = (r) => { if (meu === pedido) pronto(r); };
    if (!agora) try {
      const url = URL.createObjectURL(new Blob([`onmessage = (e) => { const r = (${gravar})(e.data); postMessage(r, [r.pos.buffer, r.nr.buffer, r.mae.buffer, r.g.buffer]); }`], { type: "text/javascript" })), w = new Worker(url);
      w.onmessage = (e) => { w.terminate(); URL.revokeObjectURL(url); so(e.data); };
      w.onerror = () => { w.terminate(); so(gravar(dados)); };
      return w.postMessage(dados);
    } catch (e) { /* sem Worker: faz aqui mesmo */ }
    so(gravar(dados));
  }

  /* ---------- As medidas ---------- */
  let W, H, Hc, D, pe, alto, N, k, caixa, trilhos, vao, Ha, ug, uf, u0, uc, grao, graoS, casa, vem, tri, d, B = null, liga = 0, G, X, parou = false;
  const topo = document.querySelector(".site-header"); let mostra = null; /* nunca duas marcas ao mesmo tempo: a do menu só entra quando a grande já se desfez */
  let feitos = [], assentou = false, chapaPronta = false, t0 = 0, ant = -1, ped = 0, vez = 0, syAnt = -1, vista = true;
  const palavras = [], texto = $(".fala-texto");
  /* o filme: as letras se recolhem (p) e a gravura se faz (q). "capa" é a logo formada, no alto da página; a passagem entre ela e a gravura pronta é um apagar e acender curto */
  const P1 = 1.25, Q0 = 1, DURA = 3.7; let capa = true, troca = 1;
  const filme = window.Filme("inicio", { dura: DURA, comeca: -.005, onde: () => [scrollY - sec.offsetTop, sec.offsetHeight - Hc], aoMudar: () => { if (filme.pronto) capa = false; pedir(); } });
  const naCapa = () => !filme.tocando && (!filme.pronto || capa);
  /* da unidade do arquivo para a janela. No celular em pé (alto), o símbolo vai em cima e o nome embaixo, como em logo-vertical-branco.svg */
  const EMPE = matchMedia("(max-width: 760px) and (orientation: portrait)"), VEZES = 12.744 / 3.1;
  const ponto = (x, y) => alto ? (x < 340 ? [caixa.left + (605.2 + (x - 148.8) * VEZES) * k, caixa.top + (312.4 + (y - 77.5) * VEZES) * k] : [caixa.left + (x - 381) * k, caixa.top + (y + 747.3) * k])
    : pe ? [caixa.left + y * k, caixa.bottom - x * k] : [caixa.left + x * k, caixa.top + y * k];
  const acha = (el) => { const r = el.getBoundingClientRect(), s = sec.getBoundingClientRect(); return { left: r.left - s.left, top: r.top - s.top, bottom: r.bottom - s.top, width: r.width, height: r.height }; };
  const tamanho = (q) => { const x = lim(q / .92); return ug * Math.pow(uf / ug, x * (.55 + .45 * suave(x))); };

  function medir() {
    pe = innerWidth <= 760; alto = EMPE.matches; W = palco.clientWidth; Hc = palco.clientHeight; Ha = abre.offsetHeight; H = quieta ? fala.offsetHeight : Hc;
    caixa = acha($(".nome")); k = alto ? caixa.width / 1210.4 : (pe ? caixa.height : caixa.width) / 1591.4;
    const al = W * .62 + 260, ac = acha($(".acao")); vao = [ac.left - 18, ac.top - 6, ac.width + 36, ac.height + 18];
    /* um trilho por peça (símbolo e sete letras), todos na inclinação da órbita da marca */
    trilhos = MEIOS.map((m, i) => { const [x, y] = ponto(m, 77.5), lado = i % 2 ? 1 : -1; return { x, y, lado, al: Math.max(al, (lado > 0 ? W - x : x) * 1.1 + 120) }; });
    if (alto) [.14, .23, .7, .79, .9].forEach((y, i) => trilhos.push({ x: W * (i % 2 ? .3 : .72), y: Ha * y, lado: i % 2 ? 1 : -1, al, meia: 0 })); /* só de fundo: sem eles, o alto e o pé da tela ficam vazios */
    ug = (alto ? W - 16 : pe ? W * .74 : Math.min(W * .415, H * .9)) / 96; u0 = pe ? (W - 22) / 95 : Math.min((W - 56) / 95, H * .0158);
  }
  /* os pontos: uma grade dentro do desenho real da logo */
  function semear() {
    const cx = Math.cos(INCL), cy = Math.sin(INCL);
    const passo = alto ? 3.4 : pe ? 2.9 : lim(W / 360, 3.1, 4.4), miudo = alto ? lim(W / 280, 1.25, 2.9) : passo, rnd = semente(20261219), P = [];
    /* um pedaço do arquivo, de x0 em diante, na escala em que ele aparece na tela */
    const grade = (x0, larg, k, passo) => {
      const ow = Math.ceil(larg * k), oh = Math.ceil(155 * k), of = document.createElement("canvas"); of.width = ow; of.height = oh;
      const o = of.getContext("2d", { willReadFrequently: true }); o.scale(k, k); o.translate(-x0, 0); o.save(); o.translate(148.8, 77.5); simbolo(o, 3.1); o.restore();
      o.translate(381, 147.5); o.scale(.2, -.2); for (const [x, t] of LETRAS) { o.save(); o.translate(x, 0); o.fill(new Path2D(t)); o.restore(); }
      const im = o.getImageData(0, 0, ow, oh).data; let lin = 0;
      for (let y = passo / 2; y < oh; y += passo * .866, lin++) for (let x = (lin % 2 ? passo : passo / 2); x < ow; x += passo) if (im[((y | 0) * ow + (x | 0)) * 4 + 3] > 130) P.push([x0 + x / k, y / k]);
    };
    if (alto) { grade(0, 300, k * VEZES, passo); grade(381, 1210.4, k, miudo); } /* o nome é menor que o símbolo: pede ponto mais miúdo */
    else grade(0, 1591.4, k, passo);
    for (let i = P.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; }
    N = P.length; casa = new Float32Array(N * 2); vem = new Float32Array(N * 2); tri = new Float32Array(N * 2); d = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      const [lx, ly] = P[i]; let q = 0; for (let j = 1; j < 8; j++) if (Math.abs(MEIOS[j] - lx) < Math.abs(MEIOS[q] - lx)) q = j;
      const T = trilhos[q], f = (rnd() - .5) * 5, longe = T.lado * T.al * (.55 + rnd() * .45), perto = T.lado * ((alto && !q ? W * .42 : pe ? 60 : 110) + rnd() * 60), s = rnd();
      casa.set(ponto(lx, ly), i * 2); vem.set([T.x + cx * longe - cy * f, T.y + cy * longe + cx * f], i * 2); tri.set([T.x + cx * perto - cy * f, T.y + cy * perto + cx * f], i * 2);
      /* o símbolo já está chegando no primeiro quadro; depois as letras, do A ao N */
      d.set([q ? (q - 1) * .055 + s * s * .34 : s * s * .26 - .52, rnd() * TAU, (.88 + rnd() * .24) * (q ? miudo / passo : 1), lim(1 - (lx - 20) / 1571 + (rnd() - .5) * .16)], i * 4);
    }
    grao = passo * .68; graoS = ug * Math.sqrt(2690 / N / .866) * .7;
  }
  function ligar(agora) {
    D = Math.min(devicePixelRatio || 1, placa || alto ? 1.5 : 1); for (const c of [cv, fTr, fCh]) { c.width = Math.round(W * D); c.height = Math.round(Hc * D); }
    feitos = []; assentou = chapaPronta = parou = false; B = null; liga = 0;
    if (G) {
      for (const n of ["pos", "nr", "mae", "g"]) G.solta(n);
      G.gl.viewport(0, 0, cv.width, cv.height); enviar(N);
      for (const [n, ...v] of [["tela", W, Hc], ["dpr", D], ["raio", ug * 48], ["grao", grao], ["grao0", grao * 1.4], ["graoS", graoS]]) G.f(n, ...v);
    } else X.mede();
    pedirGravura({ alvo: Math.max(pe ? 9000 : 21000, Math.round(N * 1.6)), N, beira: pe ? .42 : .27 }, (r) => {
      B = r; if (G) { enviar(r.T); G.atrib("pos", r.pos, 2); G.atrib("nr", r.nr, 2); G.atrib("mae", r.mae, 2); G.atrib("g", r.g, 4); }
      if (agora || t0 > 50) liga = 1;
      syAnt = -1; pedir(); filme.arma();
    }, agora);
  }
  function enviar(T) { for (const [n, v, q] of [["casa", casa, 2], ["vem", vem, 2], ["trilho", tri, 2], ["d", d, 4]]) { let w = v; if (T > N) { w = new Float32Array(T * q); w.set(v); } G.atrib(n, w, q); } }
  const montar = (agora) => { medir(); semear(); ligar(agora); medirTexto(); };
  /* o texto só é montado depois da formação, ou no primeiro movimento da rolagem. O símbolo cresce até a noite caber em volta dele */
  let textoPronto = false;
  function medirTexto() {
    textoPronto = true; raiz.classList.add("com-frase", "com-texto");
    const precisa = Math.hypot(texto.offsetWidth, texto.offsetHeight) / 2 * 1.08;
    uf = (pe ? H * .385 : Math.max(Math.min(H * .455, W * .36), Math.min(precisa, W * .45))) / 22; uc = tamanho(.1); medirPalavras();
  }
  /* a posição de cada palavra no sentido em que a noite anda: -1 no canto de cima à esquerda, 1 no de baixo à direita */
  function medirPalavras() {
    const z = texto.getBoundingClientRect(), m = z.width / 2 * .85 + z.height / 2 * .53;
    for (const w of palavras) { const r = w.el.getBoundingClientRect(); w.s = ((r.left + r.width / 2 - z.left - z.width / 2) * .85 + (r.top + r.height / 2 - z.top - z.height / 2) * .53) / m; w.o = -1;
      w.r = Math.hypot(Math.abs(r.left + r.width / 2 - z.left - z.width / 2) + r.width / 2, Math.abs(r.top + r.height / 2 - z.top - z.height / 2) + r.height / 2); }
    syAnt = -1;
  }

  /* ---------- O fundo ---------- */
  const CEU = [[.09, .2, 1.6, .7], [.31, .13, 1.1, .5], [.57, .24, 1.9, .85], [.86, .17, 1.2, .5], [.93, .71, 1.7, .7], [.12, .78, 1.2, .5], [.44, .87, 1.5, .65], [.7, .92, 1, .45], [.04, .55, 1, .45]];
  /* os trilhos: desenham-se de fora para dentro, param antes da logo, e ficam como o fundo da tela. A cada quadro entra só o pedaço novo */
  function desenhaTrilhos(t) {
    const b = fTr.getContext("2d"), cx = Math.cos(INCL), cy = Math.sin(INCL);
    if (!feitos.length) {
      b.setTransform(D, 0, 0, D, 0, 0); b.clearRect(0, 0, W, Hc); b.fillStyle = "#F4F4F1";
      for (const [x, y, r, o] of CEU) { b.globalAlpha = o; b.beginPath(); b.arc(x * W, y * H, r, 0, TAU); b.fill(); }
      b.globalAlpha = 1;
      if (alto) { /* a marca toma a largura toda: os trilhos passam por trás dela, do nome e do menu */
        const [sx, sy] = ponto(148.8, 77.5), u = 12.744 * k, tira = (f) => { const c = new Path2D(); c.rect(0, 0, W, Hc); f(c); b.clip(c, "evenodd"); };
        tira((c) => c.arc(sx, sy, 27 * u, 0, TAU)); tira((c) => c.ellipse(sx, sy, 54 * u, 22 * u, INCL, 0, TAU)); tira((c) => c.rect(caixa.left - 12, caixa.top + 735 * k, caixa.width + 24, 180 * k)); tira((c) => c.rect(0, 0, W, topo.offsetHeight - 8));
      }
    }
    trilhos.forEach((T, i) => {
      const meia = T.meia ?? (pe ? 48 : 112), de = feitos[i] || 0, ate = suave((t + .06 - i * .03) / .5); feitos[i] = Math.max(de, ate); if (ate <= de) return;
      for (const l of [T.lado, -T.lado]) {
        const c = l === T.lado, fora = l * T.al * (c ? 1 : 1.1), dentro = l * (meia + (c ? 0 : 30 + ruido(i * 3.7) * 190));
        traco(b, T.x + cx * fora, T.y + cy * fora, T.x + cx * dentro, T.y + cy * dentro, { de, ate, larg: c ? 1.5 : 1.1, alfa: c ? .62 : .34, id: i * 2 + (l > 0 ? 1 : 2), falha: c ? .3 : .4 });
      }
    });
    b.clearRect(...vao);
  }
  /* a chapa da gravura: hachura fina na inclinação do anel, com falhas de tinta; nada passa por cima do símbolo. Feita aos poucos, nas folgas do navegador */
  function* fazChapa() {
    const b = fCh.getContext("2d", { willReadFrequently: true }), ci = Math.cos(INCL), si = Math.sin(INCL), L = Math.hypot(W, H) / 2 + 20, esp = pe ? 8 : 9, mx = W / 2, my = H / 2, novos = () => [new Path2D(), new Path2D(), new Path2D()]; let niv = novos();
    b.setTransform(D, 0, 0, D, 0, 0); b.clearRect(0, 0, W, Hc); b.strokeStyle = "#9AA0A8"; b.lineWidth = 1;
    const risca = () => { [.11, .2, .31].forEach((a, i) => { b.globalAlpha = a; b.stroke(niv[i]); }); niv = novos(); };
    for (let q = -L, i = 0; q < L; q += esp, i++) {
      let ant = null;
      for (let s = -L; s < L; s += 9) {
        const tr = (ruido(s * .03, i * 5.3) - .5) * 2.2, x = mx + s * ci - (q + tr) * si, y = my + s * si + (q + tr) * ci;
        if (ant && x > -10 && x < W + 10 && y > -10 && y < H + 10) {
          const man = ruido(x * .0042 + 3, y * .0075 + 8) * .7 + ruido(x * .015, y * .02 + 40) * .3, dia = 1 - lim(Math.abs((x / W - .5) + (y / H - .5)) * 1.25);
          const v = man * .62 + ruido(s * .02, i * 9.1) * .3 + dia * .2, n = v < .52 ? -1 : v < .6 ? 0 : v < .69 ? 1 : 2;
          if (n >= 0) { niv[n].moveTo(ant[0], ant[1]); niv[n].lineTo(x, y); }
        }
        ant = [x, y];
      }
      if (i % 4 === 3) { risca(); yield; }
    }
    risca(); b.globalAlpha = 1; b.globalCompositeOperation = "destination-out"; b.translate(mx, my); b.scale(uc, uc);
    b.beginPath(); b.arc(0, 0, 25, 0, TAU); b.fill(); b.lineWidth = 12; b.beginPath(); b.ellipse(0, 0, 46, 14, INCL, 0, TAU); b.stroke(); b.globalCompositeOperation = "source-over";
  }
  const folga = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 30);
  function chapa() { chapaPronta = true; const c = fazChapa(), meu = pedido, anda = (f) => { do { if (meu !== pedido || c.next().done) return; } while (f && f.timeRemaining() > 6); folga(anda); }; folga(anda); }

  /* ---------- Um quadro ---------- */
  /* o estado inteiro sai de dois números: p, as letras se recolhendo no símbolo; q, a gravura se fazendo */
  function estado(p, q, cy = H / 2) {
    const u = tamanho(q), n0 = B ? B.n0 : 1, cheio = n0 + (1 - n0) * suave(q / .42);
    /* a luz: começa no alto à esquerda; a rolagem a leva para a frente e depois para trás da marca */
    const f = (quieta ? 0 : Math.sin(t0 * .45) * .05) - .78 + q + suave((q - .16) / .72) * 2.34, lx = Math.sin(f) * Math.cos(.28), ly = Math.sin(f) * Math.sin(.63), lz = Math.cos(f), m = Math.hypot(lx, ly, lz);
    return { q, u, f, cheio, p, cx: W / 2, cy, grava: suave(q / .3), noite: suave((q - .45) / .4), lx: lx / m, ly: ly / m, lz: lz / m,
      passo: (pe ? 2.15 : 3.15 * u0 / 14.2) * Math.pow(u / u0, .72) / Math.sqrt(cheio) };
  }
  function comPlaca(t, e, limpa) {
    const gl = G.gl; for (const n of ["p", "u", "grava", "cheio", "noite", "passo"]) G.f(n, e[n]);
    G.f("t", t); G.f("centro", e.cx, e.cy); G.f("luz", e.lx, e.ly, e.lz);
    if (limpa) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    gl.drawArrays(gl.POINTS, 0, B && e.q > 0 ? B.T : N);
  }
  /* a mesma conta do shader, ponto a ponto, para quem não tem placa de vídeo */
  const LUZ = Float32Array.from({ length: 513 }, (_, i) => { const q = i / 512; return (q * q * (3 - 2 * q)) ** 1.15 * 1.02; });
  function semPlaca(t, e, limpa) {
    const { u, p, cx, cy, grava, cheio, noite, lx, ly, lz, passo } = e, raio = ug * 48, sombra = 1 - noite, T = B && e.q > 0 ? B.T : N, solto = p < 1, bx = W / 2 / u + 1, by = Hc / u + 1, g0 = grao * 1.4;
    const pos = B && B.pos, nr = B && B.nr, g = B && B.g, mae = B && B.mae;
    if (limpa) X.limpa();
    for (let i = 0, j = 0, m = 0; i < T; i++, j += 2, m += 4) {
      let x, y, s, al = 1, k = 1, sB = 0;
      if (grava > 0) {
        const px = pos[j], py = pos[j + 1], w = g[m + 2]; let tom;
        if (!solto && (px > bx || px < -bx || py > by || py < -by)) continue; /* já saiu da tela */
        if (w === 0 || w === 2) {
          const a = px / 22, b = py / 22, r2 = Math.min(a * a + b * b, 1), q = (a * lx + b * ly + Math.sqrt(1 - r2) * lz + .16) / 1.12;
          tom = LUZ[q <= 0 ? 0 : q >= 1 ? 512 : q * 512 | 0] + (.02 + .05 * r2 * r2) * sombra; if (w === 2) tom = Math.max(tom * 1.4, .34);
        } else {
          const a = nr[j], b = nr[j + 1], q = Math.min(1, Math.max(0, (a * .85 * lx + b * .85 * ly + Math.sqrt(Math.max(0, 1 - (a * a + b * b) * .72)) * lz + .35) / 1.3));
          tom = .2 * (1 - noite * .4) + .8 * q * q * (3 - 2 * q); if (w === 3) tom = Math.max(tom * 1.3, .4);
        }
        let z = (tom - g[m] / cheio) / .07; z = z <= 0 ? 0 : z >= 1 ? 1 : z * z * (3 - 2 * z); k = 1 + (z - 1) * grava; if (k <= .01) continue;
        sB = passo * g[m + 1] * (.74 + .34 * tom);
      }
      if (i < N) {
        if (solto) {
          const w = lim((t - d[m]) / .62); if (w <= 0) continue; if (w < .06) al = w / .06;
          const hx = casa[j], hy = casa[j + 1]; let e = 1, v = 0; x = hx; y = hy;
          if (w < 1) {
            e = w * (2 - w); const n = 1 - e, a = n * n * n, b = 3 * n * n * e, c = 3 * n * e * e, f = e * e * e, x0 = vem[j], y0 = vem[j + 1], x2 = tri[j], y2 = tri[j + 1];
            x = a * x0 + b * (x0 + (x2 - x0) * .62) + c * x2 + f * hx; y = a * y0 + b * (y0 + (y2 - y0) * .62) + c * y2 + f * hy;
          }
          if (p > 0) v = lim(p * 1.75 - d[m + 3] * .75);
          if (v > 0) {
            v = v * v * (3 - 2 * v); const ax = pos[j] * u, ay = pos[j + 1] * u, h = Math.sqrt((ax + .01) * (ax + .01) + (ay + .01) * (ay + .01)) || 1, ex = (ax + .01) / h * raio * 1.35, ey = (ay + .01) / h * .304 * raio * 1.35;
            const n = 1 - v, a = n * n * n, b = 3 * n * n * v, c = 3 * n * v * v, f = v * v * v;
            x = a * x + b * (x + (cx + raio * 1.5 - x) * .8) + c * (cx + ex * .94 + ey * .342) + f * (cx + ax); y = a * y + b * (y + 200) + c * (cy - ex * .342 + ey * .94) + f * (cy + ay);
          }
          const z = g0 + (grao - g0) * e; s = (z + (graoS - z) * v) * (1 + .17 * e * Math.sin(hx * .0105 + hy * .006 - t * 1.35 + d[m + 1] * .16)) * (d[m + 2] + (Math.max(.88, d[m + 2]) - d[m + 2]) * v);
        } else { x = cx + pos[j] * u; y = cy + pos[j + 1] * u; s = grava >= 1 ? 0 : graoS * Math.max(.88, d[m + 2]) * (1 + .17 * Math.sin(casa[j] * .0105 + casa[j + 1] * .006 - t * 1.35 + d[m + 1] * .16)); }
        s = (s + (sB - s) * grava) * k;
      } else {
        let w = (cheio * 1.14 - g[m + 3]) / .14; if (w <= 0) continue; w = w >= 1 ? 1 : w * w * (3 - 2 * w);
        x = cx + (mae[j] + (pos[j] - mae[j]) * w) * u; y = cy + (mae[j + 1] + (pos[j + 1] - mae[j + 1]) * w) * u; s = sB * k * w;
      }
      s *= D; if (s >= .25) X.ponto(x * D, y * D, s, al * Math.min(1, s));
    }
  }
  const opaca = (el, o) => { if (o < .004) o = 0; if (el.o === o) return; el.o = o; el.style.visibility = o ? "visible" : "hidden"; el.style.opacity = o; };

  /* ---------- O relógio: parte na hora e só desenha à vista; com a primeira rolada, o que falta formar corre, para ninguém esperar ---------- */
  function pedir() { if (!ped && vista && !document.hidden) ped = requestAnimationFrame(quadro); }
  function quadro(agora) {
    ped = 0; if (quieta) return parada();
    const sy = Math.max(0, scrollY); if (!textoPronto && (sy > 2 || t0 > 1.6)) { if (raiz.classList.contains("com-frase")) medirTexto(); else raiz.classList.add("com-frase"); } /* em dois quadros, para nenhum pesar */
    const dt = Math.min(.1, Math.max(0, agora - ant) / 1000); ant = agora; t0 += dt * (sy > 2 && t0 < 2 ? 3 : 1);
    if (B && liga < 1) liga = Math.min(1, liga + (sy > 2 ? dt / .35 : 1));
    pedir();
    if (assentou && sy === syAnt && liga === 1 && !filme.tocando && troca === 1 && (vez ^= 1)) return; /* formada e sem nada tocando, a tinta só respira: basta um quadro sim, um não */
    syAnt = sy; if (!assentou) { desenhaTrilhos(t0); assentou = t0 > 1.9; } else if (!chapaPronta) chapa();
    /* qual das duas se vê: a logo ou a gravura. Trocou fora do filme, apaga e acende */
    const falta = !B && !naCapa() && mostra !== true, logo = falta || (!B && mostra) || naCapa(); /* a gravura ainda está sendo feita no Worker: espera sem mostrar nada */
    if (falta) mostra = null; else if (logo !== mostra) { if (filme.tocando || mostra === null) { troca = filme.tocando || logo ? 1 : .5; mostra = logo; } else if (troca === 1) troca = 0; }
    if (troca < 1) { troca = Math.min(1, troca + dt / .28); if (troca >= .5) mostra = logo; }
    const brilho = falta ? 0 : Math.abs(troca * 2 - 1); if (cv.o !== brilho) cv.style.opacity = cv.o = brilho;
    const tf = logo && mostra !== false ? 0 : filme.t, p = lim(tf / P1), q = lim((tf - Q0) / (DURA - Q0)), e = estado(p, q); abre.classList.toggle("saiu", mostra === false || falta); topo.classList.toggle("com-marca", falta || (mostra === false && p > .8));
    opaca(fTr, suave((t0 + .2) / .3) * (1 - .4 * suave((t0 - 1) / .7)) * (1 - .6 * p) * (1 - suave(q / .3)) * brilho);
    opaca(fCh, suave((q - .06) / .16) * (1 - suave((q - .3) / .26)) * brilho); if (placa && fCh.o) fCh.style.transform = `scale(${Math.max(1, e.u / uc)})`;
    if (G) comPlaca(t0, e, true); else { semPlaca(t0, e, true); X.mostra(); }
    /* o texto: cada palavra aparece quando o núcleo já a alcança e a noite passou por ela */
    const S = -Math.cos(e.f); for (const w of palavras) { const o = q < .5 ? 0 : Math.round(suave((S - .2 - .46 * w.s) / .14) * Math.max(suave((e.u * 22 - w.r) / 24), suave((q - .86) / .1)) * brilho * 50) / 50; if (o !== w.o) w.el.style.opacity = w.o = o; }
  }
  /* movimento reduzido: os dois quadros finais, a marca formada e a gravura com a noite, parados e na ordem da página */
  function parada() {
    if (!B || parou) return; if (!textoPronto) medirTexto(); parou = true; t0 = 99; desenhaTrilhos(99); fTr.style.opacity = .6;
    const faz = G ? comPlaca : semPlaca; faz(99, estado(0, 0), true); faz(99, estado(1, 1, Ha + H / 2), false); if (X) X.mostra();
  }

  /* ---------- Começa ---------- */
  const respira = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  (async () => { /* em passos curtos: entre um e outro, o navegador responde ao toque e à rolagem */
    const resposta = sondar(); await respira();
    if (!quieta) for (const p of texto.children) { const ps = p.textContent.trim().split(/\s+/); p.textContent = ""; ps.forEach((s, i) => { const el = document.createElement("span"); el.textContent = s; if (i) p.append(" "); p.append(el); palavras.push({ el }); }); }
    t0 = scrollY > innerHeight * .5 ? 99 : lim(performance.now() / 1000 - .2, 0, .3); /* a página demorou a abrir: a formação já parte adiantada */
    medir(); await respira(); semear(); await respira(); G = await webgl(await resposta); if (!G) X = pixels(); ligar(); ant = performance.now(); raiz.classList.add("partiu"); pedir();
    const rola = () => { if (filme.pronto) capa = scrollY <= 4; pedir(); }; capa = scrollY <= 4; addEventListener("scroll", rola, { passive: true }); document.addEventListener("visibilitychange", () => { ant = performance.now(); pedir(); });
    new IntersectionObserver((es) => { vista = es[es.length - 1].isIntersecting; ant = performance.now(); pedir(); }).observe(sec);
    if (G) cv.addEventListener("webglcontextlost", desiste);
    if (document.fonts) document.fonts.ready.then(() => { if (textoPronto) medirTexto(); pedir(); });
    /* refaz a medida quando a janela muda (a barra do navegador do celular não conta) */
    let w = innerWidth, h = innerHeight; addEventListener("resize", () => { if (innerWidth === w && Math.abs(innerHeight - h) < 120) return; w = innerWidth; h = innerHeight; t0 = 99; montar(true); pedir(); });
  })().catch((e) => { console.error(e); desiste(); });
  /* deu errado: fica a página sem a cena, com a logo do arquivo e o texto inteiro */
  function desiste() { vista = false; parou = true; raiz.classList.remove("cena", "quieta"); for (const w of palavras) w.el.style.opacity = ""; }

  /* com movimento reduzido, a marca do menu entra quando a grande já saiu da tela; na cena, quem decide é o quadro */
  if (quieta) { const vira = () => topo.classList.toggle("com-marca", scrollY > innerHeight * .55); addEventListener("scroll", vira, { passive: true }); requestAnimationFrame(vira); }
})();
