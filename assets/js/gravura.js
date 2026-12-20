/* ATHOMON — a oficina da gravura: o que as páginas de dentro usam para desenhar em pontos e traços.
   A primeira tela da página inicial não depende deste arquivo (ela tem o seu: entrada.js).
   Dois modos de desenho: WebGL com placa de vídeo, pixels sem ela. A cena é a mesma nos dois. */
(() => {
  "use strict";
  const TAU = Math.PI * 2, INCL = -20 * Math.PI / 180, raiz = document.documentElement, R = window.Rolagem;
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = (v) => { v = lim(v); return v * v * (3 - 2 * v); };
  const mistura = (a, b, t) => a + (b - a) * t;
  const trecho = (v, a, b) => lim((v - a) / (b - a));
  const semente = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const tab = new Float32Array(4096); { const r = semente(41); for (let i = 0; i < 4096; i++) tab[i] = r(); }
  const h2 = (x, y) => tab[((x * 73) ^ (y * 1187 + (y >> 3) * 31)) & 4095];
  function ruido(x, y = 0) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = suave(x - xi), fy = suave(y - yi), a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
  }

  /* um traço à mão: treme, engrossa, e a tinta falha aqui e ali */
  function traco(c, x0, y0, x1, y1, { larg = 1.3, alfa = .5, falha = .34, id = 1, cor = "#9AA0A8" } = {}) {
    const comp = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(comp / 7)), niv = [new Path2D(), new Path2D(), new Path2D()]; let ant = null;
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = u * comp, x = x0 + (x1 - x0) * u + (ruido(s * .03, id * 7.3) - .5) * 2.6, y = y0 + (y1 - y0) * u + (ruido(s * .03 + 90, id * 3.1) - .5) * 2.6;
      if (ant) {
        const k = ruido(s * .016 + id * 13, id * 5.7) * .75 + ruido(s * .09, id * 2.2) * .25, q = k < falha ? -1 : k < falha + .08 ? 0 : k < falha + .2 ? 1 : 2;
        if (q >= 0) { niv[q].moveTo(ant[0], ant[1]); niv[q].lineTo(x, y); }
      }
      ant = [x, y];
    }
    c.strokeStyle = cor; c.lineCap = "round";
    [[.35, .7], [.66, .85], [1, 1]].forEach(([a, l], q) => { c.globalAlpha = alfa * a; c.lineWidth = larg * l; c.stroke(niv[q]); });
    c.globalAlpha = 1;
  }

  /* os pontos de um desenho: uma grade de favo dentro da forma. Devolve [x, y, x, y...] na unidade da tela, a partir do canto da caixa */
  function malha(w, h, passo, pinta) {
    const of = document.createElement("canvas"); of.width = Math.max(1, Math.ceil(w)); of.height = Math.max(1, Math.ceil(h));
    const o = of.getContext("2d", { willReadFrequently: true }); pinta(o);
    const im = o.getImageData(0, 0, of.width, of.height).data, P = []; let lin = 0;
    for (let y = passo / 2; y < h; y += passo * .866, lin++) for (let x = (lin % 2 ? passo : passo / 2); x < w; x += passo) if (im[((y | 0) * of.width + (x | 0)) * 4 + 3] > 130) P.push(x, y);
    return P;
  }

  /* ---------- O desenho dos pontos ---------- */
  const ATRIB = { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true };
  function deVerdade(gl) {
    if (!gl) return false; const i = gl.getExtension("WEBGL_debug_renderer_info");
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
  }
  const CORES = [[244, 244, 241], [228, 99, 31]]; /* 0: o branco gelo; 1: o laranja, que só a marca da FOX usa */
  const VS = `attribute vec2 p; attribute vec3 d; uniform vec2 tela; uniform float dpr; varying float a; varying float c;
  void main() { float s = d.x * dpr; a = d.y * min(1., s); c = d.z; gl_Position = vec4(p.x / tela.x * 2. - 1., 1. - p.y / tela.y * 2., 0., 1.); gl_PointSize = s + 1.; }`;
  const FS = `precision mediump float; varying float a; varying float c;
  void main() { float r = length(gl_PointCoord - .5); gl_FragColor = vec4(mix(vec3(.957, .957, .945), vec3(.894, .388, .122), c), 1.) * a * (1. - smoothstep(.34, .5, r)); }`;
  /* monta o programa dos pontos. Serve à página e ao Worker */
  function programa(gl, VS, FS) {
    const pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(pr, sh); }
    gl.linkProgram(pr); return gl.getProgramParameter(pr, gl.LINK_STATUS) ? pr : null;
  }
  /* o que roda no Worker: diz se há placa e, havendo, já faz nela um primeiro desenho igual aos da página */
  function ensaio(ATRIB, VS, FS) {
    let v = "talvez", gl; try { gl = new OffscreenCanvas(8, 8).getContext("webgl", ATRIB); v = deVerdade(gl); } catch (e) {}
    postMessage(v); if (v !== true) return;
    try {
      const pr = programa(gl, VS, FS); gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      const p = gl.getAttribLocation(pr, "p"), d = gl.getAttribLocation(pr, "d"); gl.enableVertexAttribArray(p); gl.enableVertexAttribArray(d);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(d, 3, gl.FLOAT, false, 20, 8);
      gl.uniform2f(gl.getUniformLocation(pr, "tela"), 8, 8); gl.uniform1f(gl.getUniformLocation(pr, "dpr"), 1);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([4, 4, 3, 1, 0]), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, 1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    } catch (e) {}
    postMessage("pronta");
  }
  /* quem fala primeiro com a placa é um Worker: o primeiro desenho pode levar um quarto de segundo, e na página isso prenderia a rolagem.
     Se a placa não responde em 450 ms, segue sem ela; se responde, o ensaio tem mais 600 ms, e depois disso a página a usa de qualquer jeito */
  let sonda; const sondar = () => sonda || (sonda = new Promise((r) => {
    if (!window.OffscreenCanvas || !window.Worker) return r("talvez");
    let w, url, x; const fim = (v) => { clearTimeout(x); if (w) w.terminate(); URL.revokeObjectURL(url); r(v); };
    try {
      url = URL.createObjectURL(new Blob([`${deVerdade} ${programa} (${ensaio})(${JSON.stringify(ATRIB)}, ${JSON.stringify(VS)}, ${JSON.stringify(FS)});`], { type: "text/javascript" }));
      w = new Worker(url); x = setTimeout(fim, 450, false); w.onerror = () => fim("talvez");
      w.onmessage = (e) => { if (e.data !== true) return fim(e.data); clearTimeout(x); x = setTimeout(fim, 600, true); };
    } catch (e) { fim("talvez"); }
  }));
  function comPlaca(cv) {
    const gl = cv.getContext("webgl", ATRIB); if (!gl || !deVerdade(gl)) return null;
    const pr = programa(gl, VS, FS); if (!pr) return null;
    gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    const p = gl.getAttribLocation(pr, "p"), d = gl.getAttribLocation(pr, "d"); gl.enableVertexAttribArray(p); gl.enableVertexAttribArray(d);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(d, 3, gl.FLOAT, false, 20, 8);
    const tela = gl.getUniformLocation(pr, "tela"), dpr = gl.getUniformLocation(pr, "dpr"); let v = new Float32Array(5 * 20000), n = 0;
    return {
      placa: true,
      mede(w, h, D) { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(tela, w, h); gl.uniform1f(dpr, D); },
      limpa() { n = 0; },
      ponto(x, y, s, a, c) { if (s < .2 || a < .01) return; if (n + 5 > v.length) { const m = new Float32Array(v.length * 2); m.set(v); v = m; } v[n] = x; v[n + 1] = y; v[n + 2] = s; v[n + 3] = a; v[n + 4] = c; n += 5; },
      mostra() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bufferData(gl.ARRAY_BUFFER, v.subarray(0, n), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, n / 5); }
    };
  }
  /* sem placa, os pontos vão direto nos pixels: bem mais leve que o WebGL imitado. Cada tamanho vira um selo pronto */
  function semPlaca(cv) {
    const c = cv.getContext("2d"), TINTA = CORES.map(([r, g, b]) => b << 16 | g << 8 | r); let im, px, w = 0, h = 0, D = 1, y0 = 0, y1 = 0, a0 = 0, a1 = 0, selos = [];
    function selo(n) { /* n: tamanho em quintos de pixel, vezes 16, mais a posição em quartos de pixel */
      const tam = (n >> 4) / 5 + 1, sx = ((n & 3) + .5) / 4, sy = ((n >> 2 & 3) + .5) / 4, R = Math.ceil(tam / 2) + 1, o = [];
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const v = 1 - suave((Math.hypot(x + .5 - sx, y + .5 - sy) / tam - .34) / .16), al = Math.round(v * 255); if (al > 3) o.push(y * w + x, al); }
      return selos[n] = { R, o: Int32Array.from(o) };
    }
    return {
      placa: false,
      mede(_w, _h, d) { w = cv.width; h = cv.height; D = d; im = c.createImageData(w, h); px = new Int32Array(im.data.buffer); selos = []; y0 = a0 = h; y1 = a1 = 0; },
      limpa() { if (y1 > y0) px.fill(0, y0 * w, y1 * w); a0 = y0; a1 = y1; y0 = h; y1 = 0; },
      ponto(x, y, s, a, cor) {
        s *= D; if (s < .25 || a < .01) return; x *= D; y *= D; if (s < 1) a *= s;
        const xi = x | 0, yi = y | 0, n = (Math.min(60, s) * 5 + .5 | 0) << 4 | (y - yi) * 4 << 2 | (x - xi) * 4, S = selos[n] || selo(n), R = S.R;
        if (xi < R || yi < R || xi >= w - R || yi >= h - R) return;
        if (yi - R < y0) y0 = yi - R; if (yi + R + 1 > y1) y1 = yi + R + 1;
        const o = S.o, k = yi * w + xi, t = TINTA[cor];
        for (let j = 0; j < o.length; j += 2) { const u = k + o[j], v = a < 1 ? o[j + 1] * a | 0 : o[j + 1]; if (v > (px[u] >>> 24)) px[u] = v << 24 | t; }
      },
      mostra() { const de = Math.min(y0, a0), ate = Math.max(y1, a1); if (ate > de) c.putImageData(im, 0, 0, 0, de, w, ate - de); }
    };
  }

  /* o palco: um canvas que se mede, desenha só à vista e para quando nada muda.
     medir(w, h) prepara; quadro(P, t, dt) desenha e devolve true se ainda há o que mover; parado(t) diz que só resta a respiração.
     Cada desenho é montado antes de ser visto e espera já pronto. Chegou-se devagar, ele se forma à vista, a partir de t = 0 (entra: a margem em
     que isso começa); passou-se depressa, ele entra na tela pronto, e o que estiver pela metade se completa em menos de 0,3 s */
  const FEITO = 2.8;
  async function palco(cv, { medir, quadro, parado, grande = false, entra = "0px", aoSair }) {
    let estreou = false, parte = false, corre = false, P = null, W = 0, H = 0, D = 1, ped = 0, t = 0, ant = 0, vez = 0, vista = false, quieta = raiz.classList.contains("quieta");
    if (grande && await sondar()) { P = comPlaca(cv); if (!P && !cv.getContext("2d")) { const novo = cv.cloneNode(); cv.replaceWith(novo); cv = novo; } }
    if (!P) P = semPlaca(cv);
    function mede() {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false;
      W = w; H = h; D = Math.min(devicePixelRatio || 1, P.placa || !grande ? 1.5 : 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); P.mede(W, H, D); medir(W, H, P.placa); return true;
    }
    const pedir = () => { if (!ped && vista && !document.hidden) { if (!ant) ant = performance.now(); ped = requestAnimationFrame(passo); } };
    function passo(agora) {
      ped = 0; let dt = lim((agora - ant) / 1000, 0, .1); ant = agora;
      if (t < FEITO && R.rapida()) parte = corre = true; if (t >= FEITO) corre = false; if (corre) dt *= 10; if (parte) t += dt; if (quieta) t = 99;
      if (parado && parado(t) && (vez ^= 1)) return pedir(); /* nada andou: a tinta só respira, e um quadro sim, um não, basta */
      P.limpa(); const segue = quadro(P, t, dt); P.mostra(); if (segue && !quieta) pedir(); else ant = 0;
    }
    const pinta = () => { P.limpa(); quadro(P, t, 0); P.mostra(); };
    if (!mede()) return null;
    if (!quieta) { const r = cv.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0 && !R.rapida()) estreou = true; else { t = FEITO; pinta(); } }
    /* a estreia: perto de aparecer, devagar, o desenho volta ao começo; depressa, fica como está */
    const estreia = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; estreia.disconnect(); if (estreou || quieta) return; estreou = true; if (R.rapida()) parte = true; else { t = 0; pinta(); } }, { rootMargin: "14% 0px" }); estreia.observe(cv);
    const largada = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { largada.disconnect(); parte = true; } }, { rootMargin: entra }); largada.observe(cv);
    addEventListener("scroll", pedir, { passive: true });
    document.addEventListener("visibilitychange", () => { ant = 0; pedir(); });
    new IntersectionObserver((es) => { vista = es[es.length - 1].isIntersecting; ant = 0; pedir(); }).observe(cv);
    cv.addEventListener("webglcontextlost", () => { vista = false; if (aoSair) aoSair(); });
    let w0 = innerWidth, h0 = innerHeight; addEventListener("resize", () => { if (innerWidth === w0 && Math.abs(innerHeight - h0) < 120) return; w0 = innerWidth; h0 = innerHeight; if (mede()) { ant = 0; pedir(); } });
    return { pedir, adianta(s) { t += s; }, refaz() { if (mede()) { ant = 0; pedir(); } } };
  }

  /* ---------- Peças prontas que as páginas usam ---------- */
  const vai = (v) => 1 - Math.pow(1 - lim(v), 3), CX = Math.cos(INCL), SX = Math.sin(INCL);
  /* pontilhado: pontos que nunca se encostam, do mais espaçado ao mais junto; a ordem serve de limiar do tom. dentro(x, y) diz se cabe ali */
  function pontilho(x0, y0, w, h, fim, dentro, rnd) {
    const cel = fim, gw = Math.ceil(w / cel) + 1, gh = Math.ceil(h / cel) + 1, g = new Int32Array(gw * gh).fill(-1), prox = [], P = [];
    for (let r = fim * 4; ; r = Math.max(fim, r * .78)) {
      const n = Math.min(70000, Math.round(w * h / (r * r) * 2.2)), q = Math.ceil(r / cel), r2 = r * r;
      for (let i = 0; i < n; i++) {
        const x = x0 + rnd() * w, y = y0 + rnd() * h; if (!dentro(x, y)) continue;
        const a = (x - x0) / cel | 0, b = (y - y0) / cel | 0; let livre = true;
        for (let j = Math.max(0, b - q); livre && j <= b + q && j < gh; j++) for (let k = Math.max(0, a - q); livre && k <= a + q && k < gw; k++) for (let m = g[j * gw + k]; m >= 0; m = prox[m]) { const dx = P[m][0] - x, dy = P[m][1] - y; if (dx * dx + dy * dy < r2) { livre = false; break; } }
        if (livre) { prox.push(g[b * gw + a]); g[b * gw + a] = P.length; P.push([x, y]); }
      }
      if (r <= fim) return P;
    }
  }
  /* uma forma que chega varrendo no sentido do trilho: pts = [x, y, x, y...] */
  function varredura(pts, passo, rnd, cor = 0, dura = .42) {
    const n = pts.length / 2, d = new Float32Array(n * 6); let a = 1e9, b = -1e9; for (let i = 0; i < n; i++) { const v = pts[i * 2] * CX + pts[i * 2 + 1] * SX; a = Math.min(a, v); b = Math.max(b, v); }
    for (let i = 0; i < n; i++) { const x = pts[i * 2], y = pts[i * 2 + 1]; d.set([x, y, (x * CX + y * SX - a) / (b - a || 1) * dura + rnd() * .13 - .28, 80 + rnd() * 320, .9 + rnd() * .2, rnd() * TAU], i * 6); }
    return (P, t, { dx = 0, dy = 0, alfa = 1, tam = passo * .7 } = {}) => {
      for (let j = 0; j < d.length; j += 6) { const w = lim((t - d[j + 2]) / .55); if (w <= 0) continue; const f = 1 - vai(w); P.ponto(d[j] + dx - CX * d[j + 3] * f, d[j + 1] + dy - SX * d[j + 3] * f, tam * d[j + 4] * (1 + .13 * Math.sin(d[j] * .011 + d[j + 1] * .006 - t * 1.3 + d[j + 5] * .16)), (w < .1 ? w * 10 : 1) * alfa, cor); }
    };
  }
  /* uma chapa só, que se redesenha: os mesmos pontos passam de uma forma para outra.
     formas[k](add, W, H, rnd) põe pontos com add(x, y, tamanho, opacidade, cor); vivas[k](P, t, u, W, H), se houver, desenha por cima o que se mexe */
  function chapa(cv, { formas, vivas = [], grande = false, dura = .85 }) {
    let F, N = 0, at, de, atraso, k = 0, u = 1, tk = 0, api, WW, HH, nasceu = false, nasce = false, passa = dura;
    const vale = (i, j, w) => { const e = suave((w - atraso[i] * .38) / .62), b = F[k], c = 4 * e * (1 - e); at[j] = de[j] + (b[j] - de[j]) * e + c * 22 * CX; at[j + 1] = de[j + 1] + (b[j + 1] - de[j + 1]) * e + c * 70 * (atraso[i] - .5); at[j + 2] = de[j + 2] + (b[j + 2] - de[j + 2]) * e; at[j + 3] = de[j + 3] + (b[j + 3] - de[j + 3]) * e; };
    const pronto = palco(cv, {
      grande,
      medir(W, H) {
        WW = W; HH = H; const rnd = semente(20261219), L = formas.map((f) => { const l = [], mix = semente(5); f((x, y, s, a = 1, c = 0) => l.push([x, y, s, a, c]), W, H, semente(77)); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(mix() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; });
        N = Math.max(...L.map((l) => l.length)); F = L.map((l) => { const v = new Float32Array(N * 5); for (let i = 0; i < N; i++) { const o = l[i % l.length]; v.set(i < l.length ? o : [o[0], o[1], 0, o[3], o[4]], i * 5); } return v; });
        atraso = Float32Array.from({ length: N }, rnd); at = F[k].slice(); de = F[k].slice(); u = 1;
        if (!nasceu) { nasceu = true; for (let i = 0; i < N; i++) { const d = 120 + rnd() * 300; de[i * 5] -= CX * d; de[i * 5 + 1] -= SX * d; de[i * 5 + 2] *= .6; de[i * 5 + 3] = 0; } nasce = true; u = .12; } else nasce = false;
      },
      quadro(P, t, dt) {
        u = raiz.classList.contains("quieta") ? 1 : nasce ? Math.min(1, .12 + t / dura) : Math.min(1, u + dt / passa); tk += dt; const cor = F[k];
        for (let i = 0, j = 0; i < N; i++, j += 5) { if (u < 1 || at[j + 2] !== cor[j + 2]) vale(i, j, u); if (at[j + 2] > .2) P.ponto(at[j], at[j + 1], at[j + 2] * (1 + .12 * Math.sin(at[j] * .012 + at[j + 1] * .007 - t * 1.3)), at[j + 3], u > .5 ? cor[j + 4] : 0); }
        if (vivas[k]) vivas[k](P, tk, lim((u - .55) / .45), WW, HH);
        return true;
      },
      parado: () => u >= 1 && !vivas[k]
    }).then((r) => (api = r));
    return { pronto, vira(n, em = dura) { if (n === k || !F) return k = n; de.set(at); nasce = false; k = n; u = 0; tk = 0; passa = em; if (api) api.pedir(); },
      /* vai direto, sem a passagem; antes de a chapa existir, ela já nasce nessa forma */
      salta(n) { k = n; u = 1; nasceu = true; nasce = false; if (F) { at.set(F[n]); de.set(F[n]); if (api) api.pedir(); } } };
  }
  /* as cenas abaixo da primeira tela são preparadas nas folgas, uma por vez, assim que a pessoa mexe na página; ou antes, se já estiverem perto */
  const fila = [], folgar = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 250 }) : (f) => setTimeout(f, 40); let acordou = false;
  const proxima = () => { const f = fila.shift(); if (f) { f(); folgar(proxima); } };
  const acorda = () => { if (acordou) return; acordou = true; for (const e of GESTOS) removeEventListener(e, acorda, true); folgar(proxima); }, GESTOS = ["pointermove", "pointerdown", "wheel", "touchstart", "keydown", "scroll"];
  for (const e of GESTOS) addEventListener(e, acorda, { passive: true, capture: true });
  function perto(el, f, folga = "60% 0px") {
    if (!el) return; let feito = false; const faz = () => { if (feito) return; feito = true; o.disconnect(); f(el); };
    const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) faz(); }, { rootMargin: folga }); o.observe(el); fila.push(faz); if (acordou) folgar(proxima);
  }
  /* dá a classe "viva" a cada linha quando ela chega à tela; com a página passando depressa, a linha já chega pronta ("pressa") */
  function avivar(sel, baixo = "0px 0px -12% 0px") { const o = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { if (R.rapida()) e.target.classList.add("pressa"); e.target.classList.add("viva"); o.unobserve(e.target); } }, { rootMargin: baixo }); document.querySelectorAll(sel).forEach((el) => o.observe(el)); }
  function fundo(cv, W, H, n, s = 88) { /* os traços à mão e as poucas estrelas */
    const D = Math.min(devicePixelRatio || 1, 1.5), b = cv.getContext("2d"), r = semente(s); cv.width = Math.round(W * D); cv.height = Math.round(H * D); b.setTransform(D, 0, 0, D, 0, 0); b.fillStyle = "#F4F4F1";
    for (let i = 0; i < 9; i++) { b.globalAlpha = .4 + r() * .35; b.beginPath(); b.arc(r() * W, r() * H, .9 + r() * .8, 0, TAU); b.fill(); }
    for (let i = 0; i < n; i++) { const y = (i + .2 + r() * .6) / n * (H + W * .37), x0 = r() * W * .5 - 40, x1 = x0 + W * (.35 + r() * .6); traco(b, x0, y + x0 * SX / CX, x1, y + x1 * SX / CX, { larg: .9 + r() * .6, alfa: .16 + r() * .24, falha: .36 + r() * .1, id: i + s }); }
  }

  window.Gravura = { TAU, INCL, CX, SX, lim, suave, vai, mistura, trecho, semente, ruido, traco, malha, pontilho, varredura, chapa, perto, avivar, fundo, palco };
})();
