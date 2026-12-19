/* Rodada 6: a geometria real da marca (copiada de assets/brand/logo-horizontal-branco.svg, sem mexer), o traço feito à mão e o grão. */
window.ATH = (() => {
  "use strict";
  const TAU = Math.PI * 2, INCL = -20 * Math.PI / 180;
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const raiz = document.documentElement;
  const A = "M474 180 554 0H688L345 739L3 0H136L216 180ZM345 502 441 280H250Z", O = "M163 350Q163 422 194.0 478.5Q225 535 278.5 567.0Q332 599 401 599Q472 599 525.5 567.0Q579 535 609.0 478.5Q639 422 639 350Q639 278 608.5 222.0Q578 166 524.5 133.5Q471 101 401 101Q332 101 278.5 133.5Q225 166 194.0 222.0Q163 278 163 350ZM38 350Q38 272 65.0 205.0Q92 138 141.0 89.0Q190 40 256.5 12.5Q323 -15 401 -15Q481 -15 547.0 12.5Q613 40 662.0 89.0Q711 138 738.0 205.0Q765 272 765 350Q765 429 738.0 495.0Q711 561 661.5 609.5Q612 658 546.0 685.5Q480 713 401 713Q324 713 257.5 685.5Q191 658 141.5 609.5Q92 561 65.0 495.0Q38 429 38 350Z";
  const LETRAS = [[0, A], [850, "M8 591H193V0H311V591H496V700H8Z"], [1514, "M548 700V430H196V700H78V0H196V321H548V0H666V700Z"], [2418, O], [3381, "M208 426 421 65 635 426 683 0H805L709 735L421 260L134 735L38 0H160Z"], [4384, O], [5347, "M589 700V230L78 735V0H194V470L705 -35V700Z"]];
  /* o meio de cada peça, na unidade do arquivo (1591,4 x 155): símbolo, A, T, H, O, M, O, N */
  const MEIOS = [148.8, 450, 601.4, 758.2, 944.9, 1141.5, 1338.1, 1528.7];

  function semente(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = (v) => { v = lim(v); return v * v * (3 - 2 * v); };
  const sai = (v) => 1 - Math.pow(1 - lim(v), 3);

  /* ruído de valor em uma e duas dimensões, com semente fixa */
  const tab = new Float32Array(4096); { const r = semente(41); for (let i = 0; i < 4096; i++) tab[i] = r(); }
  const h2 = (x, y) => tab[((x * 73) ^ (y * 1187 + (y >> 3) * 31)) & 4095];
  function ruido(x, y = 0) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = suave(x - xi), fy = suave(y - yi);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
  }

  /* um traço à mão sobre uma curva qualquer: treme, engrossa, e a tinta falha aqui e ali.
     pt(u) devolve [x, y] para u de 0 a 1; de..ate é o trecho desenhado. */
  function traco(c, pt, comp, { de = 0, ate = 1, larg = 1.2, alfa = .6, tremor = 1.3, falha = .34, id = 1, cor = "#9AA0A8", passo = 7 } = {}) {
    if (ate <= de) return;
    const n = Math.max(2, Math.ceil(comp / passo)), i0 = Math.floor(de * n), i1 = Math.ceil(ate * n);
    const niveis = [new Path2D(), new Path2D(), new Path2D()];
    let ant = null;
    for (let i = i0; i <= i1; i++) {
      const u = lim(i / n, de, ate), p = pt(u), s = u * comp;
      const x = p[0] + (ruido(s * .03, id * 7.3) - .5) * 2 * tremor, y = p[1] + (ruido(s * .03 + 90, id * 3.1) - .5) * 2 * tremor;
      if (ant) {
        const k = ruido(s * .016 + id * 13, id * 5.7) * .75 + ruido(s * .09, id * 2.2) * .25;
        const q = k < falha ? -1 : k < falha + .08 ? 0 : k < falha + .2 ? 1 : 2;
        if (q >= 0) { niveis[q].moveTo(ant[0], ant[1]); niveis[q].lineTo(x, y); }
      }
      ant = [x, y];
    }
    c.strokeStyle = cor; c.lineCap = "round";
    [[.35, .7], [.66, .85], [1, 1]].forEach(([a, l], q) => { c.globalAlpha = alfa * a; c.lineWidth = larg * l; c.stroke(niveis[q]); });
    c.globalAlpha = 1;
  }
  const reta = (x0, y0, x1, y1) => [(u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u], Math.hypot(x1 - x0, y1 - y0)];

  function estrelas(c, lista, W, H, a = 1) {
    c.fillStyle = "#F4F4F1";
    for (const [x, y, r, o] of lista) { c.globalAlpha = o * a; c.beginPath(); c.arc(x * W, y * H, r, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }

  /* o símbolo do arquivo: núcleo de raio 22, anel 46 x 14 com traço 8, vão de raio 27, inclinado a -20 graus; centro na origem */
  function simbolo(c, u, parte = "tudo") {
    c.save(); c.scale(u, u);
    if (parte !== "nucleo") {
      c.save(); c.beginPath(); c.rect(-200, -200, 400, 400); c.arc(0, 0, 27, 0, TAU, true); c.clip("evenodd");
      c.beginPath(); c.ellipse(0, 0, 46, 14, INCL, 0, TAU); c.lineWidth = 8; c.strokeStyle = c.fillStyle; c.stroke(); c.restore();
    }
    if (parte !== "anel") { c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill(); }
    c.restore();
  }

  const pedeGL = (cv) => cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  /* há placa de vídeo de verdade? Sem ela, o navegador recusa o pedido ou imita o WebGL no processador (e o nome do motor conta); aí os pontos são desenhados por "pixels", abaixo */
  const placa = (() => {
    const gl = pedeGL(document.createElement("canvas")); if (!gl) return false;
    const i = gl.getExtension("WEBGL_debug_renderer_info"), nome = String(gl.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    const z = gl.getExtension("WEBGL_lose_context"); if (z) z.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(nome);
  })();
  const FS = `precision mediump float; varying float a; void main() { float r = length(gl_PointCoord - .5); gl_FragColor = vec4(.957, .957, .945, 1.) * a * (1. - smoothstep(.34, .5, r)); }`;
  function glsl(cv, vs, fs = FS) {
    const gl = placa && pedeGL(cv);
    if (!gl) return null;
    const pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(sh)); return null; }
      gl.attachShader(pr, sh);
    }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return null; }
    gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const us = {};
    return {
      gl, u: (n) => us[n] || (us[n] = gl.getUniformLocation(pr, n)),
      atrib(nome, dados, k) { const l = gl.getAttribLocation(pr, nome); if (l < 0) return; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0); return b; }
    };
  }
  /* os mesmos pontos, postos direto nos pixels: sem placa de vídeo, é bem mais leve que o WebGL imitado. Cada tamanho vira um selo pronto. */
  function pixels(cv) {
    const g = cv.getContext("2d"); let im, px, w = 0, h = 0, y0 = 0, y1 = 0, a0 = 0, a1 = 0, selos = [];
    function selo(n) { /* n: tamanho em quintos de pixel, vezes 16, mais a posição em quartos de pixel */
      const tam = (n >> 4) / 5 + 1, sx = ((n & 3) + .5) / 4, sy = ((n >> 2 & 3) + .5) / 4, R = Math.ceil(tam / 2) + 1, o = [];
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const v = 1 - suave((Math.hypot(x + .5 - sx, y + .5 - sy) / tam - .34) / .16), al = Math.round(v * 255); if (al > 3) o.push(y * w + x, al); }
      const s = { R, o: Int32Array.from(o) }; return selos[n] = s;
    }
    return {
      mede() { w = cv.width; h = cv.height; im = g.createImageData(w, h); px = new Int32Array(im.data.buffer); selos = []; y0 = a0 = h; y1 = a1 = 0; },
      limpa() { if (y1 > y0) px.fill(0, y0 * w, y1 * w); a0 = y0; a1 = y1; y0 = h; y1 = 0; },
      guarda() { a0 = h; a1 = 0; }, /* não limpa: só acrescenta */
      ponto(x, y, s, a) {
        const xi = x | 0, yi = y | 0, n = (Math.min(40, s) * 5 + .5 | 0) << 4 | (y - yi) * 4 << 2 | (x - xi) * 4, S = selos[n] || selo(n), R = S.R;
        if (xi < R || yi < R || xi >= w - R || yi >= h - R) return;
        if (yi - R < y0) y0 = yi - R; if (yi + R + 1 > y1) y1 = yi + R + 1;
        const o = S.o, k = yi * w + xi;
        for (let j = 0; j < o.length; j += 2) { const u = k + o[j], v = a < 1 ? o[j + 1] * a | 0 : o[j + 1]; if (v > (px[u] >>> 24)) px[u] = v << 24 | 0xF1F4F4; }
      },
      mostra() { const de = Math.min(y0, a0), ate = Math.max(y1, a1); if (ate > de) g.putImageData(im, 0, 0, 0, de, w, ate - de); }
    };
  }
  /* a tela do tamanho da janela (sem contar a barra de rolagem), na densidade certa */
  function tela(cv, teto = placa ? 1.5 : 1) { const d = Math.min(devicePixelRatio || 1, teto), W = document.documentElement.clientWidth, H = innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); return { W, H, d }; }

  /* a emenda com a abertura PROTEGER: onde está a logo no último quadro dela (a peça tem 1280 x 480, e a logo, 600 de largura no centro) */
  const abre = !!window.ABERTURA;
  function ultimoQuadro(W, H) { const s = Math.min(W * (innerWidth <= innerHeight ? 1.3 : 1) / 1280, H / 480), k = s * 600 / 1591.4; return { k, x: (W - 600 * s) / 2, y: H / 2 - 77.5 * k }; }

  /* o relógio da formação: parte na hora, ou no fim da abertura; com a rolagem, o que falta formar corre, para ninguém esperar */
  function relogio(quadro) {
    /* com a abertura, a logo do último quadro fica parada 0,2 s, para ser lida. Sem ela, se a página demorou a abrir, a formação já parte adiantada */
    let t = abre ? -.2 : 0, ant = -1, ped = 0;
    const r = {
      le(agora) { if (reduz) return 99; if (ant < 0) return t; const dt = Math.max(0, agora - ant) / 1000; ant = agora;
        /* a espera conta quadros, e não só tempo: se o filme ainda prende o navegador, a logo continua parada em vez de pular */
        if (t < 0) { t = Math.min(0, t + Math.min(dt, .034)); if (t === 0) raiz.classList.add("partiu"); return t; }
        return t += dt * (scrollY > 2 && t < 2 ? 3 : 1); },
      pedir() { if (!ped) ped = requestAnimationFrame((a) => { ped = 0; if (document.hidden) return; quadro(a); if (!reduz && ant >= 0) r.pedir(); }); },
      parte() { ant = performance.now(); if (!abre) t = lim(ant / 1000 - .2, 0, .3); if (scrollY > innerHeight * .5) t = 99; if (t >= 0) raiz.classList.add("partiu"); r.pedir(); }
    };
    addEventListener("scroll", r.pedir, { passive: true }); document.addEventListener("visibilitychange", r.pedir);
    return r;
  }
  /* a logo real, exatamente sobre a do último quadro */
  function logoDoUltimo() { const { k, x, y } = ultimoQuadro(document.documentElement.clientWidth, innerHeight), i = new Image(); i.src = "../../assets/brand/logo-horizontal-branco.svg"; i.alt = ""; i.style.cssText = `position:fixed;z-index:3;left:${x}px;top:${y}px;width:${1591.4 * k}px;height:${155 * k}px`; document.body.append(i); return i; }
  const comeca = (r) => { r.pedir(); abre ? ABERTURA.quando(r.parte) : r.parte(); };
  /* refaz a medida quando a janela muda (a barra do navegador do celular não conta) */
  function aoMudar(f) { let w = innerWidth, h = innerHeight; addEventListener("resize", () => { if (innerWidth === w && Math.abs(innerHeight - h) < 120) return; w = innerWidth; h = innerHeight; f(); }); }

  const topo = document.querySelector(".topo");
  const viraTopo = () => { if (!topo) return; topo.classList.toggle("rolou", scrollY > 2); topo.classList.toggle("fundo", scrollY > innerHeight * .08); topo.classList.toggle("cheio", scrollY > innerHeight * .55); };
  addEventListener("scroll", viraTopo, { passive: true }); viraTopo();

  return { TAU, INCL, LETRAS, MEIOS, semente, lim, suave, sai, ruido, traco, reta, estrelas, simbolo, glsl, pixels, placa, tela, abre, ultimoQuadro, logoDoUltimo, relogio, comeca, aoMudar, reduz };
})();
