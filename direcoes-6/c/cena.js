(() => {
  "use strict";
  const { TAU, INCL, LETRAS, lim, suave, sai, ruido, traco, reta, estrelas, simbolo, abre, reduz } = ATH;
  const $ = (s) => document.querySelector(s), bg = $(".materia"), b = bg.getContext("2d"), cv = $(".cena"), c = cv.getContext("2d");
  const GELO = "#F4F4F1", TINTA = "#0D0F12", ci = Math.cos(INCL), si = Math.sin(INCL);
  const formas = LETRAS.map(([x, d]) => [x, new Path2D(d)]);
  const CONTATO = 236 * Math.PI / 180; /* onde o anel da esquerda encontra o vão do núcleo, por cima */
  let W, H, D, sx, sy0, u, nx, ny, k, via = [], viaComp = 0, pe, L, vao = [0, 0, 0, 0];

  const doAnel = (a, f = 1) => { const x = 46 * Math.cos(a) * f, y = 14 * Math.sin(a) * f; return [x * ci - y * si, x * si + y * ci]; };
  const bate = (() => { const [x, y] = doAnel(CONTATO), m = Math.hypot(x, y); return { x: x / m, y: y / m, a: Math.atan2(y, x) }; })();

  function montar() {
    ({ W, H, d: D } = ATH.tela(bg)); cv.width = bg.width; cv.height = bg.height; pe = innerWidth <= 760; L = ATH.ultimoQuadro(W, H);
    const r = $(".marca-toda").getBoundingClientRect(), e = r.width / 1210.4, top = r.top + scrollY;
    k = e; u = 6.8 * e; sx = r.left + (986.2 - 381) * e; sy0 = top + 170 * e; nx = r.left; ny = top + 420 * e;
    const l = $(".pe .acao"), q = l.offsetParent.getBoundingClientRect(); vao = [q.left + l.offsetLeft - 14, q.top + scrollY + l.offsetTop - 10, l.offsetWidth + 28, l.offsetHeight + 20];
    caminho(); contorno(); pintou = false; feitos = {};
  }
  /* o traço da rolagem: uma curva só, do anel até a FOX, medida no texto que está na página */
  function caminho() {
    const f = $(".quem .frase").getBoundingClientRect(), s = $(".fox .sinal").getBoundingClientRect(), q = scrollY;
    const fx = s.left + s.width / 2, fy = s.top + q + s.height / 2, R = s.width * 1.2, fim = f.bottom + q, dir = W - (pe ? 7 : Math.max(26, W * .03));
    const [ax, ay] = doAnel(0, 1.17), P = [[sx + ax * u, sy0 + ay * u]];
    if (pe) P.push([dir - 3, sy0 + 10], [dir, sy0 + H * .3], [dir - 1, f.top + q - 60], [dir, fim - 60], [W * .72, fim + 26], [f.left + 44, fim + 24], [f.left - 9, fim + (fy - fim) * .52], [fx - R * .78, fy + R * .46]);
    else P.push([dir - 40, sy0 + ay * u + 40], [dir, sy0 + H * .34], [dir - 14, f.top + q - 40], [dir - 60, fim - 30], [W * .62, fim + 30], [f.left + W * .06, fim + 28], [f.left - 22, fim + (fy - fim) * .34], [f.left + W * .03, fim + (fy - fim) * .78], [f.left + W * .15, fy + R * .95], [fx - R * 2.2, fy + R * 1.02]);
    const volta = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * .56 - i / 14 * TAU * .9, x = Math.cos(a) * R, y = Math.sin(a) * R * .66; volta.push([fx + x * ci - y * si, fy + x * si + y * ci]); }
    const T = P.concat(volta); via = []; viaComp = 0;
    for (let i = 0; i < T.length - 1; i++) {
      const p0 = T[Math.max(0, i - 1)], p1 = T[i], p2 = T[i + 1], p3 = T[Math.min(T.length - 1, i + 2)], n = Math.max(6, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 6));
      for (let j = 0; j < n; j++) { const v = j / n, w = v * v, z = w * v, g = (m) => .5 * (2 * p1[m] + (p2[m] - p0[m]) * v + (2 * p0[m] - 5 * p1[m] + 4 * p2[m] - p3[m]) * w + (3 * p1[m] - p0[m] - 3 * p2[m] + p3[m]) * z); via.push([Math.min(W - 5, Math.max(5, g(0))), g(1), 0]); }
    }
    via.push([...T[T.length - 1], 0]);
    for (let i = 1; i < via.length; i++) { viaComp += Math.hypot(via[i][0] - via[i - 1][0], via[i][1] - via[i - 1][1]); via[i][2] = viaComp; }
  }
  const naVia = (v) => { const a = v * viaComp; let l = 0, h = via.length - 1; while (h - l > 1) { const m = (l + h) >> 1; via[m][2] < a ? l = m : h = m; } const p = via[l], q = via[h], f = (a - p[2]) / (q[2] - p[2] || 1); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };

  const CEU = [[.08, .3, 1.6, .7], [.2, .12, 1.1, .5], [.96, .64, 1.7, .75], [.83, .86, 1.2, .5], [.12, .74, 1.3, .55], [.7, .13, 1.1, .5], [.95, .24, 1, .45]];
  let pintou = false, feitos = {}, risco = null;
  /* as linhas de construção da própria logo, de ponta a ponta da tela. A cada quadro entra só o pedaço novo; por dentro da marca a tela fica limpa */
  function planta(t) {
    if (!feitos.ceu) { feitos.ceu = 1; b.setTransform(D, 0, 0, D, 0, 0); b.clearRect(0, 0, W, H); estrelas(b, CEU, W, H); }
    const L0 = Math.hypot(W, H);
    const passo = (id, a, f) => { const de = feitos[id] || 0, ate = suave((t + .08 - a * .5) / .5); if (ate > de) { f(de, ate); feitos[id] = ate; } };
    const linha = (ox, oy, dx, dy, a, o, id, la = 1.1) => passo(id, a, (de, ate) => { const [pt, n] = reta(ox - dx * L0 * .75, oy - dy * L0 * .75, ox + dx * L0 * .75, oy + dy * L0 * .75); traco(b, pt, n, { de, ate, alfa: o, larg: la, id, falha: .3, tremor: .9 }); });
    linha(sx, sy0, ci, si, 0, .62, 1, 1.4);
    linha(sx, sy0, si, -ci, .12, .34, 2);
    for (const l of [-1, 1]) { linha(sx - si * 18 * u * l, sy0 + ci * 18 * u * l, ci, si, .2, .36, 4 + l); linha(sx + ci * 50 * u * l, sy0 + si * 50 * u * l, si, -ci, .34, .22, 8 + l); }
    linha(sx, ny + 7.5 * k, 1, 0, .42, .34, 11); linha(sx, ny + 147.5 * k, 1, 0, .5, .34, 12);
    const roda = (r, a, o, id) => passo(id, a, (de, ate) => traco(b, (v) => [sx + Math.cos(INCL - v * TAU) * r * u, sy0 + Math.sin(INCL - v * TAU) * r * u], TAU * r * u, { de, ate, alfa: o, larg: 1, id, falha: .26, tremor: .8 }));
    roda(27, .3, .5, 21); roda(50, .4, .3, 22);
    /* a graduação da roda de fora */
    passo(30, .5, (de, ate) => { b.strokeStyle = "#9AA0A8"; b.lineWidth = 1; b.globalAlpha = .4; b.beginPath(); for (let i = Math.ceil(72 * de); i < 72 * ate; i++) { const a = INCL - i / 72 * TAU, g = i % 6 ? 1 : 2.2; b.moveTo(sx + Math.cos(a) * 50 * u, sy0 + Math.sin(a) * 50 * u); b.lineTo(sx + Math.cos(a) * (50 + g) * u, sy0 + Math.sin(a) * (50 + g) * u); } b.stroke(); b.globalAlpha = 1; });
    b.clearRect(...vao);
    b.save(); b.globalCompositeOperation = "destination-out"; b.save(); b.translate(sx, sy0); simbolo(b, u); b.restore();
    b.translate(nx, ny + 147.5 * k); b.scale(.2 * k, -.2 * k); for (const [lx, f] of formas) { b.save(); b.translate(lx, 0); b.fill(f); b.restore(); } b.restore();
  }
  /* o contorno da marca em tracejado: desenhado uma vez, à parte, e revelado */
  function contorno() {
    const x = Math.floor(nx - 6), y = Math.floor(sy0 - 28 * u), w = Math.ceil(1210.4 * k + 12), h = Math.ceil(ny + 155 * k - y + 8), cv2 = document.createElement("canvas"); cv2.width = Math.round(w * D); cv2.height = Math.round(h * D);
    const b = cv2.getContext("2d"); b.scale(D, D); b.translate(-x, -y); b.strokeStyle = GELO;
    b.save(); b.translate(sx, sy0); b.scale(u, u); b.lineWidth = 1.25 / u; b.setLineDash([6 / u, 4.5 / u]);
    b.beginPath(); b.arc(0, 0, 22, 0, TAU); b.stroke();
    const fora = (g) => { b.save(); b.beginPath(); b.rect(-200, -200, 400, 400); b.arc(0, 0, 27, 0, TAU, true); b.clip("evenodd"); b.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU, C = Math.cos(a), S = Math.sin(a), m = Math.hypot(14 * C, 46 * S), X = 46 * C + 14 * C / m * g, Y = 14 * S + 46 * S / m * g; b.lineTo(X * ci - Y * si, X * si + Y * ci); } b.stroke(); b.restore(); };
    fora(4); fora(-4);
    b.save(); b.beginPath(); b.ellipse(0, 0, 50, 18, INCL, 0, TAU); b.ellipse(0, 0, 42, 10, INCL, 0, TAU, true); b.clip("evenodd"); b.beginPath(); b.arc(0, 0, 27, 0, TAU); b.stroke(); b.restore(); b.restore();
    const z = .2 * k; b.translate(nx, ny + 147.5 * k); b.scale(z, -z); b.lineWidth = 1.2 / z; b.setLineDash([5 / z, 4 / z]); for (const [lx, f] of formas) { b.save(); b.translate(lx, 0); b.stroke(f); b.restore(); }
    risco = { cv2, x, y, w, h };
  }

  /* um pedaço do anel em tinta, de a0 a a1 */
  function tintaAnel(a0, a1, esc = u) { if (a1 <= a0) return; c.save(); c.scale(esc, esc); c.beginPath(); c.rect(-200, -200, 400, 400); c.arc(0, 0, 27, 0, TAU, true); c.clip("evenodd"); c.beginPath(); c.ellipse(0, 0, 46, 14, INCL, a0, a1); c.lineWidth = 8; c.strokeStyle = GELO; c.stroke(); c.restore(); }
  function ponto(x, y, r) { c.fillStyle = TINTA; c.beginPath(); c.arc(x, y, r + 3.5, 0, TAU); c.fill(); c.fillStyle = GELO; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }

  /* a porta se abre aqui, e a tinta corre a partir disto */
  const PORTA = abre ? .74 : .54;
  let perto = 0, alvoPerto = 0, ponta = 0, meia = 0;
  const mix = (a, z, v) => a + (z - a) * v;
  const R = ATH.relogio((agora) => {
    const t = R.le(agora), sy = scrollY, a = t - PORTA, raio = pe ? 4.2 : 6;
    if (!pintou && (!feitos.ceu || t > 1.1 || (meia ^= 1))) { planta(t); pintou = t > 1.1; } /* o fundo se traça um quadro sim, um não */
    bg.style.opacity = suave((t + .2) / .3) * (1 - .5 * suave((a - .3) / .5));
    bg.style.transform = `translate3d(0, ${-sy}px, 0)`;
    perto += (alvoPerto - perto) * .12;
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);

    /* o símbolo: no lugar dele, ou a caminho, vindo do último quadro da abertura */
    const vai = abre ? suave((t - .1) / .5) : 1, X = mix(L.x + 148.8 * L.k, sx, vai), Y = mix(H / 2, sy0, abre ? suave(t / .38) : 1), U = mix(3.1 * L.k, u, vai); /* sobe antes de crescer: o nome desce livre */
    if (sy < H) {
      const some = suave((a - .2) / .4), abriu = abre ? Math.hypot(W, H) * suave((t - .08) / .55) : nx - 40 + (W + 90) * suave((t + .22) / .4);
      if (some < 1 && abriu > 0) { c.save(); c.beginPath(); if (abre) c.arc(W / 2, H / 2 - sy, abriu, 0, TAU); else c.rect(0, -sy, abriu, H); c.clip(); c.globalAlpha = .9 * (1 - some); c.drawImage(risco.cv2, risco.x, risco.y - sy, risco.w, risco.h); c.restore(); }
      c.save(); c.translate(X, Y - sy);
      if (abre) tintaAnel(0, TAU, U);
      else {
        /* o átomo entra pelo eixo e pinta meio anel */
        const v = suave((t - .06) / .4), meio = (v * 56 + lim((v - .8) / .2) * 26) * Math.PI / 180;
        tintaAnel(Math.PI - meio, Math.PI + meio);
        const g0 = 82 * Math.PI / 180, w = suave((a - .12) / .42) * (g0 + .03); tintaAnel(-g0, -g0 + w); tintaAnel(g0 - w, g0);
      }
      /* a porta aberta: o núcleo se enche a partir de onde o átomo bateu */
      const n = a > 0 ? sai(a / .5) : 0;
      if (n > .985) { c.fillStyle = GELO; c.beginPath(); c.arc(0, 0, 22 * U, 0, TAU); c.fill(); }
      else if (n > 0) {
        const q = suave(a / .28), ox = bate.x * 22 * u * (1 - q), oy = bate.y * 22 * u * (1 - q);
        c.save(); c.beginPath(); c.arc(0, 0, 22 * u, 0, TAU); c.clip(); c.fillStyle = GELO; c.beginPath();
        for (let i = 0; i <= 90; i++) { const g = i / 90 * TAU, rr = n * 45 * u * (.8 + .34 * ruido(Math.cos(g) * 2.2 + 9, Math.sin(g) * 2.2 + 9) + .1 * ruido(Math.cos(g) * 9 + 30, Math.sin(g) * 9 + 30)); c.lineTo(ox + Math.cos(g) * rr, oy + Math.sin(g) * rr); } c.fill(); c.restore();
      }
      c.restore();
      /* as letras: enchem por hachura, na inclinação do anel; ou crescem, já em tinta, do último quadro para o lugar delas */
      c.fillStyle = c.strokeStyle = GELO;
      formas.forEach(([lx, f], i) => {
        const m = abre ? suave((t - .08 - i * .02) / .56) : 1, desce = abre ? suave((t - i * .02) / .4) : 1, q = abre ? 1 : suave((t - .46 - i * .055) / .5); if (q <= 0) return;
        const K = .2 * mix(L.k, k, m);
        c.save(); c.translate(mix(L.x + 381 * L.k, nx, m), mix(H / 2 + 70 * L.k, ny + 147.5 * k, desce) - sy); c.scale(K, -K); c.translate(lx, 0);
        if (q >= 1) c.fill(f); else { c.clip(f); const pas = 78; c.lineWidth = pas * lim(q * 1.35 - .12, .08, 1.06); c.beginPath(); for (let h = -420; h < 1180; h += pas) { const d = lim(q * 2.2 - (h + 420) / 1600 * .9); if (d > 0) { c.moveTo(-30, h); c.lineTo(-30 + 880 * d, h + 880 * d * .364); } } c.stroke(); }
        c.restore();
      });
    }

    /* o átomo: corre à frente da tinta, bate na porta e entra */
    if (a < .16 && sy < H) {
      const v = suave((t - (abre ? .3 : .06)) / (abre ? .34 : .4)), [qx, qy] = doAnel(Math.PI + v * 56 * Math.PI / 180); let x = qx * U, y = qy * U;
      if (abre) { const s = suave((t - .14) / .24); x *= s; y *= s; } /* do meio do anel até a ponta dele */
      const ch = suave((t - PORTA + .12) / .1), rr = 25.2 * (1 - suave(a / .22)); x = mix(x, bate.x * rr * U, ch); y = mix(y, bate.y * rr * U, ch);
      /* com a abertura, o átomo é o núcleo pequeno do último quadro, que se recolhe */
      if (abre && t < .26) { c.fillStyle = GELO; c.beginPath(); c.arc(X + x, Y + y - sy, mix(22 * U, raio, suave(t / .26)), 0, TAU); c.fill(); }
      else ponto(X + x, Y + y - sy, raio);
    }
    /* a marca está pronta: ele sai na outra ponta do anel, e espera. Duas batidas, um silêncio. Com a rolagem, desce. */
    if (a > .45) {
      const fim = Math.max(1, document.documentElement.scrollHeight - H), alvo = reduz ? 1 : Math.max(lim(sy / fim / .97), .012 * perto);
      ponta += (alvo - ponta) * (reduz ? 1 : .4); if (Math.abs(alvo - ponta) < .0004) ponta = alvo;
      const s = sai((a - .45) / .3), [px, py] = naVia(ponta);
      c.save(); c.translate(0, -sy);
      if (ponta > 0) traco(c, naVia, viaComp, { ate: ponta, larg: 1.7, alfa: .95, cor: GELO, falha: .12, tremor: 1.1, id: 33, passo: 6 });
      let bat = 0;
      if (a > 1 && sy < 4) {
        const ciclo = ((a - 1) % 2.4) / 2.4; bat = Math.max(0, Math.sin(lim(ciclo / .1) * Math.PI)) + Math.max(0, Math.sin(lim((ciclo - .13) / .1) * Math.PI));
        c.strokeStyle = GELO; c.lineWidth = 1.4;
        for (const z of [.04, .17]) { const o = (ciclo - z) / .42; if (o > 0 && o < 1) { c.globalAlpha = (1 - o) * .9; c.beginPath(); c.arc(px, py, raio + 4 + sai(o) * (pe ? 20 : 30), 0, TAU); c.stroke(); } } c.globalAlpha = 1;
      }
      ponto(px, py, raio * s * (1 + .28 * bat)); c.restore();
      $(".fox").classList.toggle("chegou", ponta > .93);
    }
  });
  const porta = $(".porta"); porta.addEventListener("click", () => $(".quem").scrollIntoView({ behavior: reduz ? "auto" : "smooth" }));
  porta.addEventListener("pointerenter", () => { alvoPerto = 1; }); porta.addEventListener("pointerleave", () => { alvoPerto = 0; });
  ATH.aoMudar(() => { montar(); R.pedir(); });
  montar(); ATH.comeca(R);
  document.fonts && document.fonts.ready.then(() => { montar(); R.pedir(); });
})();
