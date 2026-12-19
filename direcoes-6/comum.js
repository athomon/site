/* Rodada 6: a geometria real da marca (copiada de assets/brand/logo-horizontal-branco.svg, sem mexer), o traço feito à mão e o grão. */
window.ATH = (() => {
  "use strict";
  document.documentElement.classList.add("js");
  const TAU = Math.PI * 2, INCL = -20 * Math.PI / 180;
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

  /* a chapa: um grão parado, quase invisível, que tira o fundo do liso */
  function grao(forca = 7) {
    const L = 360, t = document.createElement("canvas"); t.width = t.height = L;
    const c = t.getContext("2d"), im = c.createImageData(L, L), r = semente(97);
    for (let i = 0; i < im.data.length; i += 4) { im.data[i] = 200; im.data[i + 1] = 204; im.data[i + 2] = 210; const v = r(); im.data[i + 3] = v * v * forca * 1.6; }
    c.putImageData(im, 0, 0);
    const d = document.createElement("div"); d.className = "grao"; d.setAttribute("aria-hidden", "true"); d.style.backgroundImage = `url(${t.toDataURL()})`; d.style.backgroundSize = L + "px";
    document.body.prepend(d);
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

  function glsl(cv, vs, fs) {
    const gl = cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" });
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
  /* a tela 2D do tamanho da janela, na densidade certa */
  function tela(cv, teto = 1.5) { const d = Math.min(devicePixelRatio || 1, teto), W = innerWidth, H = innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); return { W, H, d }; }

  const topo = document.querySelector(".topo");
  const viraTopo = () => topo && topo.classList.toggle("cheio", scrollY > innerHeight * .55);
  addEventListener("scroll", viraTopo, { passive: true }); viraTopo();

  return { TAU, INCL, LETRAS, MEIOS, semente, lim, suave, sai, ruido, traco, reta, estrelas, grao, simbolo, glsl, tela, reduz: matchMedia("(prefers-reduced-motion: reduce)").matches };
})();
