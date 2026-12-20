/* ATHOMON — os desenhos de Segurança, O nome, Contato e 404. Cada página só roda o bloco dela. Precisa de gravura.js; O nome, também de filme.js. */
(() => {
  "use strict";
  const raiz = document.documentElement, G = window.Gravura; if (!G || !raiz.classList.contains("cena")) return;
  const { TAU, CX, SX, lim, suave, vai, mistura, semente, ruido, malha, palco, chapa, perto, avivar, fundo } = G, quieta = raiz.classList.contains("quieta"), R = window.Rolagem;
  const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)], desiste = (e) => { if (e) console.error(e); raiz.classList.remove("cena"); };
  const letra = document.fonts ? document.fonts.load('500 100px "Jost"', "ATHOMN@40").catch(() => {}) : Promise.resolve();
  /* o símbolo da marca, com as medidas do arquivo: núcleo 22, vão 27, anel 46 x 14 com traço 8, 20 graus */
  const simbolo = (c, x, y, u, parte) => {
    c.save(); c.translate(x, y); c.scale(u, u);
    if (parte !== "anel") { c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill(); }
    if (parte !== "nucleo") { const f = new Path2D(); f.rect(-200, -200, 400, 400); f.arc(0, 0, 27, 0, TAU); c.clip(f, "evenodd"); c.rotate(-20 * Math.PI / 180); c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, 46, 14, 0, 0, TAU); c.stroke(); }
    c.restore();
  };
  const pares = (v) => { const L = []; for (let i = 0; i < v.length; i += 2) L.push([v[i], v[i + 1]]); return L; };

  /* ========== Segurança ========== */
  const se = $(".se-topo");
  if (se) {
    /* a fila: muitos pontos chegam pelos trilhos e param no limite; só uma passagem está aberta */
    let W, H, B, L, passo, pe;
    palco($("canvas", se), {
      grande: true,
      medir(w, h) {
        W = w; H = h; pe = W <= 760; B = pe ? [W * .64, H * .49] : [W * .61, H * .57]; const rnd = semente(40), n = pe ? 9 : 13, larg = pe ? 21 : Math.min(27, H * .031); passo = pe ? 15 : 21; L = [];
        for (let i = 0; i < n; i++) {
          const o = (i - (n - 1) / 2) * larg, x = B[0] - SX * o, y = B[1] + CX * o, aberta = i === Math.round(n * .38), fila = [], q = Math.ceil((x + 60) / CX / passo);
          for (let k = 0; k < q; k++) { const s = k * passo + 11; if (k > 5 && rnd() < (k / q) * .62) continue; fila.push([s, rnd(), rnd()]); }
          L.push({ x, y, aberta, fila, o });
        }
      },
      quadro(P, t) {
        for (const { x, y, aberta, fila, o } of L) {
          if (aberta) { const v = 74, gap = passo * 3, d = (t * v) % gap, ate = (W - x) / CX + 40, chega = vai(lim((t + .25) / .9)) * (ate + x / CX) - x / CX; for (let s = -x / CX - gap + d; s < ate; s += gap) if (s < chega) P.ponto(x + CX * s, y + SX * s, pe ? 7.5 : 11.5, 1, 0); continue; }
          for (const [s, r, r2] of fila) {
            const w = lim((t + .3 - r * .16 - s / W * .12) / .62); if (w <= 0) continue; const bate = w < 1 ? Math.pow(1 - w, 2) * 520 : 0, volta = Math.sin(lim((t - .32 - s / W * .5) / .5) * Math.PI) * 5 * (1 - lim(s / 400)), z = s + bate + volta;
            P.ponto(x - CX * z, y - SX * z, (pe ? 4.6 : 6.8) * (1 - .62 * lim(s / W)) * (.82 + r2 * .3) * (1 + .08 * Math.sin(s * .02 + o * .05 - t * 1.4)), mistura(.95, .34, lim(s / W)), 0);
          }
        }
        const v = lim((t + .2) / .35), n = L.length, larg = L[1].o - L[0].o, a = L[0].o - larg * 1.6, b = L[n - 1].o + larg * 1.6, porta = L.find((l) => l.aberta).o;
        for (let o = a; o <= mistura(a, b, v); o += 3.6) if (Math.abs(o - porta) > larg * .5) P.ponto(B[0] - SX * o, B[1] + CX * o, pe ? 2.6 : 3.4, 1, 0);
        return true;
      }
    }).catch(desiste);

    const sec = $(".se-controles"), itens = $$("article", sec), m = (W, H) => Math.min(W, H) * .5, cv = $(".se-chapa canvas", sec);
    perto(sec, () => {
      const formas = [
        /* o que o modelo recebe: a ficha inteira existe, só poucas partes vão */
        (add, W, H) => { const R = m(W, H) * .78, cols = 24, lin = 13, p = R * 2 / cols, vai_ = { 2: [0, 9], 5: [0, 6], 6: [14, 20], 9: [0, 12] }; for (let j = 0; j < lin; j++) for (let i = 0; i < cols; i++) { const s = vai_[j], on = s && i >= s[0] && i < s[1]; add(W / 2 - R + (i + .5) * p, H / 2 + (j - (lin - 1) / 2) * p * 1.28, on ? p * .74 : p * .2, on ? 1 : .55); } },
        /* o prazo: um mostrador que se apaga */
        (add, W, H) => { const R = m(W, H) * .86; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU - TAU / 4; for (let k = 0; k < 7; k++) { const r = R * (.62 + k * .055); add(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, R * .011, .6); } } for (let i = 0; i < 130; i++) { const a = i * 2.39996, r = Math.sqrt(i / 130) * R * .2; add(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, R * .026, 1); } },
        /* a liberação por etapas, com o teto do dia em cima */
        (add, W, H) => { const R = m(W, H) * .84, p = R / 15; for (let c = 0; c < 5; c++) { const alt = [2, 5, 9, 14, 20][c], x0 = W / 2 - R + c * R * .405; for (let i = 0; i < 5; i++) for (let j = 0; j < alt; j++) add(x0 + i * p, H / 2 + R * .74 - j * p, c ? p * (.36 + c * .1) : p * .26, c ? 1 : .7); } for (let i = 0; i < 64; i++) add(W / 2 - R + i / 63 * R * 1.9, H / 2 - R * .72, p * .24, .85); },
        /* o registro: linha depois de linha, nada se apaga */
        (add, W, H) => { const R = m(W, H) * .84, p = R / 17; for (let j = 0; j < 14; j++) { const y = H / 2 - R * .8 + j * R * .115, n = 11 + Math.round(ruido(j * 1.9, 3) * 22); add(W / 2 - R, y, p * .95, 1); for (let i = 0; i < n; i++) if (i % 9 !== 7) add(W / 2 - R + p * 2.4 + i * p * .92, y, p * .4, .92); } },
        /* as chaves num lugar fechado: uma parede inteira entre elas e o resto */
        (add, W, H, rnd) => { const R = m(W, H) * .9; for (let i = 0; i < 260; i++) { const a = i * 2.39996, r = Math.sqrt(i / 260) * R * .26; add(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, R * .024, 1); } for (let k = 0; k < 5; k++) { const r = R * (.54 + k * .036), n = Math.round(TAU * r / (R * .034)); for (let i = 0; i < n; i++) { const a = (i + k % 2 / 2) / n * TAU; add(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, R * .025, 1); } } for (let i = 0; i < 90; i++) { const a = rnd() * TAU, r = R * (.78 + rnd() * .22); add(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, R * .014, .6); } },
        /* a falha: um ponto some da malha, e o aviso sai dali */
        (add, W, H) => { const R = m(W, H) * .86, p = R / 8; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i - 2, j + 1); add(W / 2 + i * p, H / 2 + j * p, d < .5 ? 0 : p * .17, .7); } for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; add(W / 2 + 2 * p + Math.cos(a) * p * .44, H / 2 - p + Math.sin(a) * p * .44, p * .12, 1); } }
      ];
      const vivas = [];
      vivas[1] = (P, t, u, W, H) => { const R = m(W, H) * .86, resta = quieta ? 38 : 60 - (t * 6) % 66; for (let i = 0; i < 60; i++) { if (59 - i >= resta) continue; const a = -(i + 1) / 60 * TAU - TAU / 4; for (let k = 0; k < 7; k++) { const r = R * (.62 + k * .055); P.ponto(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, R * .034, u, 0); } } };
      vivas[3] = (P, t, u, W, H) => { const R = m(W, H) * .84, p = R / 17, y = H / 2 - R * .8 + 14 * R * .115, n = quieta ? 20 : Math.min(27, (t * 9) % 40); P.ponto(W / 2 - R, y, p * .95, u, 0); for (let i = 0; i < n; i++) if (i % 9 !== 7) P.ponto(W / 2 - R + p * 2.4 + i * p * .92, y, p * .5, u, 0); };
      vivas[5] = (P, t, u, W, H) => { const R = m(W, H) * .86, p = R / 8, f = quieta ? .45 : (t * .5) % 1; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i - 2, j + 1); if (d < .5) continue; const k = Math.max(0, 1 - Math.abs(d - f * 13) / 1.5) * (1 - f * .6); if (k > .02) P.ponto(W / 2 + i * p, H / 2 + j * p, p * mistura(.17, .62, k), u * k, 0); } };
      const C = chapa(cv, { formas, vivas }); C.pronto.catch(() => sec.classList.add("sem-chapa"));
      let qual = -1; const ve = () => {
        if (qual >= 0 && R.rapida()) return; /* passando depressa, o desenho fica inteiro como está; assim que a página acalma, vira o do texto da vez */
        const pe = innerWidth <= 760 && !quieta, r = sec.getBoundingClientRect(); let n = 0;
        if (pe) n = lim(Math.floor(-r.top / (r.height - innerHeight + 1) * itens.length), 0, itens.length - 1); else { let d = 1e9; itens.forEach((a, i) => { const q = a.getBoundingClientRect(), z = Math.abs(q.top + q.height * .4 - innerHeight * .5); if (z < d) { d = z; n = i; } }); }
        if (n === qual) return; qual = n; itens.forEach((a, i) => a.classList.toggle("on", i === n)); C.vira(n, .3);
      };
      addEventListener("scroll", ve, { passive: true }); R.aoParar(ve); addEventListener("resize", ve); ve();
    }, "60% 0px");
  }

  /* ========== O nome ========== */
  const no = $(".no-topo");
  if (no) letra.then(() => {
    /* ATOM deitado, HOMO em pé, e o O é um só: ele vira o núcleo */
    let D, O, c0, s, pe; /* a cruz ocupa a tela: ela é o título */
    palco($("canvas", no), {
      grande: true,
      medir(W, H) {
        pe = W <= 760; const h0 = 76; s = pe ? Math.min((W - 36) / 4, (H - 300) / 4.1) : Math.min((H - h0 - 34) / 4, W * .135); const sx = pe ? s : W * .2, sy = pe ? Math.max(s, (H - h0 - 210) / 4) : s, ox = pe ? W / 2 + s * .5 : W * .62, oy = h0 + sy * 1.5, p = pe ? 4.4 : 6.6, rnd = semente(9); c0 = [ox, oy]; D = []; O = [];
        const poe = (ch, x, y, lado) => { const a = s * 1.02; for (const [px, py] of pares(malha(a, a, p, (c) => { c.font = `500 ${s * 1.06}px "Jost"`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(ch, a / 2, a / 2 + s * .373); }))) (ch === "O" && !lado ? O : D).push([x - a / 2 + px, y - a / 2 + py, lado, rnd(), 100 + rnd() * 340]); };
        poe("A", ox - 2 * sx, oy, 1); poe("T", ox - sx, oy, 1); poe("M", ox + sx, oy, 1); poe("H", ox, oy - sy, 2); poe("M", ox, oy + sy, 2); poe("O", ox, oy + 2 * sy, 2); poe("O", ox, oy, 0); D.p = p;
      },
      quadro(P, t) {
        const z = D.p * .72;
        for (const [x, y, l, r, d] of D) { const w = lim((t + .3 - r * .22 - (l === 1 ? 0 : .07)) / .62); if (w <= 0) continue; const f = (1 - vai(w)) * d; P.ponto(l === 1 ? x - CX * f : x + SX * f * .5, l === 1 ? y - SX * f : y - CX * f, z * (1 + .1 * Math.sin(x * .012 + y * .009 - t * 1.3)), (w < .1 ? w * 10 : 1) * .86, 0); }
        O.forEach(([x, y, , r, d], i) => { const w = lim((t + .3 - r * .2) / .6); if (w <= 0) return; const f = (1 - vai(w)) * d, deitado = i % 2; P.ponto(deitado ? x - CX * f : x + SX * f * .5, deitado ? y - SX * f : y - CX * f, z * 1.28, w < .1 ? w * 10 : 1, 0); });
        /* o miolo do O se enche: é o núcleo */
        const k = suave((t - .55) / .7), n = Math.round(Math.pow(s * .27 / D.p, 2) * 3.3); for (let i = 0; i < n * k; i++) { const a = i * 2.39996, q = Math.sqrt(i / n) * s * .245; P.ponto(c0[0] + Math.cos(a) * q, c0[1] + Math.sin(a) * q, z * 1.1, 1, 0); }
        return true;
      }
    }).catch(desiste);

    const hist = $(".no-historia"), leg = $$(".no-legendas > div", hist);
    perto(hist, () => {
      const PAL = "ATHOMON", acesa = ["ATHOMON", "0134", "2345", "3"]; /* a posição das letras: A T O M; H O M O; o O das duas */
      let guarda; const monta = (W, H, qual) => { /* as letras são montadas uma vez só para as quatro formas */
        const pe = W <= 760, p = pe ? 4 : 6.4, c = document.createElement("canvas").getContext("2d"); c.font = '500 100px "Jost"'; const tr = pe ? 0 : 6, larg = [...PAL].map((l) => c.measureText(l).width + tr), tot = larg.reduce((a, b) => a + b, 0), f = W * (pe ? .92 : .9) / tot * 100, z = (pe ? Math.max(2.6, f / 22) : p) * .72, x0 = W * (pe ? .04 : .05), base = H * (pe ? .42 : .5) + f * .36, LL = guarda && guarda.W === W && guarda.H === H ? guarda.LL : []; let x = x0;
        if (!LL.length) [...PAL].forEach((l, i) => { const lw = larg[i] * f / 100, pts = pares(malha(lw + 2, f, pe ? Math.max(2.6, f / 22) : p, (q) => { q.font = `500 ${f}px "Jost"`; q.textBaseline = "alphabetic"; q.fillText(l, 0, f * .86); })); LL.push(pts.map(([a, b]) => [x + a, base - f * .86 + b])); x += lw; });
        guarda = { W, H, LL };
        if (qual === 3) { const u = pe ? W * .86 / 92 : Math.min(W * .5 / 92, H * .62 / 48), cx = W / 2, cy = H * (pe ? .4 : .47), enche = (parte, quer) => { let q = 5, L = []; const bw = u * 94, bh = u * 56; for (let k = 0; k < 3; k++) { L = pares(malha(bw, bh, q, (o) => simbolo(o, bw / 2, bh / 2, u, parte))).map(([a, b]) => [a + cx - bw / 2, b + cy - bh / 2]); if (k < 2) q = Math.max(2, q * Math.sqrt(L.length / quer)); } L.q = q; return L; }; const no_ = LL[3].length, fora = LL.reduce((a, b) => a + b.length, 0) - no_, dobro = Math.max(no_, Math.round(fora * .42)), N = enche("nucleo", dobro), A = enche("anel", fora - (dobro - no_)); return { LL, z, N, A, falta: dobro - no_ }; }
        return { LL, z };
      };
      const forma = (k) => (add, W, H) => {
        const { LL, z, N, A, falta } = monta(W, H, k); if (k < 3) return LL.forEach((L, i) => { const on = !k || acesa[k].includes(String(i)); L.forEach(([x, y]) => add(x, y, on ? z : z * .42, on ? 1 : .5)); });
        /* os pontos do O vão para o núcleo; os das outras letras, quase todos para a órbita */
        let iN = 0, iA = 0, v = 0; LL.forEach((L, i) => L.forEach(() => { const dentro = i === 3 || (v++ % 9 < 5 && iN - LL[3].length < falta && i !== 3); const q = dentro ? N[iN++ % N.length] : A[iA++ % A.length]; add(q[0], q[1], (dentro ? N.q : A.q) * .72, 1); }));
        for (; iN < N.length; iN++) add(N[iN][0], N[iN][1], N.q * .72, 1); for (; iA < A.length; iA++) add(A[iA][0], A[iA][1], A.q * .72, 1);
      };
      const C = chapa($("canvas", hist), { grande: true, formas: [0, 1, 2, 3].map(forma), dura: 1.1 }); /* o filme: o nome inteiro, ATOM, HOMO, e o O que vira o núcleo; em que segundo cada um entra */
      const VEZ = [0, 1, 2.8, 4.6], DURA = 6, preso = $(".preso", hist); let qual = -1;
      const mostra = (n, direto) => { if (n === qual) return; qual = n; leg.forEach((l, i) => l.classList.toggle("on", i === n)); if (direto) C.salta(n); else if (n) C.vira(n, filme.correndo ? .28 : 1.1); };
      const filme = window.Filme("o-nome", { dura: DURA, onde: () => [-hist.getBoundingClientRect().top, hist.offsetHeight - preso.offsetHeight], aoMudar: (t) => mostra(filme.pronto || filme.correndo ? 3 : VEZ.filter((v) => t >= v).length - 1, filme.pronto) });
      if (filme.pronto) mostra(3, true); else mostra(0);
      C.pronto.then(() => filme.arma()).catch(desiste);
    }, "60% 0px");

    /* a prancha: um meio céu graduado, como nas cartas antigas, com três astros andando nele */
    perto($(".no-prancha"), (f) => {
      const [a, b] = $$("canvas", f); let W, H, R, P0, AN, G0, pe, sol;
      palco(b, {
        medir(w, h) {
          W = w; H = h; pe = W <= 760; fundo(a, W, H, pe ? 6 : 12, 31); R = pe ? Math.min(W * .92, H * .94) : Math.min(H * .95, W * .47); P0 = [W / 2, H + 2]; AN = [.36, .5, .64, .8, .96]; G0 = []; const rnd = semente(5);
          AN.forEach((k, i) => { const r = R * k, n = Math.round(Math.PI * r / (i % 2 ? 5 : 7.5)); for (let j = 0; j <= n; j++) { const g = Math.PI + j / n * Math.PI; G0.push([P0[0] + Math.cos(g) * r, P0[1] + Math.sin(g) * r, i % 2 ? 2 : 2.5, i % 2 ? .6 : .9, j / n * .5 + i * .05]); } });
          for (let j = 0; j <= 180; j++) { const g = Math.PI + j / 180 * Math.PI, n = j % 10 ? (j % 5 ? 2 : 4) : 7; for (let q = 0; q < n; q++) { const r = R * .96 - 6 - q * 5; if (!pe || j % 5 === 0) G0.push([P0[0] + Math.cos(g) * r, P0[1] + Math.sin(g) * r, 1.9, .85, j / 180 * .5 + .25]); } }
          for (let j = 1; j < 12; j++) { const g = Math.PI + j / 12 * Math.PI; for (let r = R * .24; r < R * .78; r += 9) G0.push([P0[0] + Math.cos(g) * r, P0[1] + Math.sin(g) * r, 1.5, .5, .3 + j * .03]); }
          sol = []; const rs = R * .2, fim = pe ? 3.4 : 5; for (const [x, y] of G.pontilho(-rs, -rs, rs * 2, rs, fim, (x, y) => x * x + y * y < rs * rs, rnd)) { const l = suave((-x * .5 - y * .62) / rs * .8 + .42); sol.push([P0[0] + x, P0[1] + y, fim * mistura(.32, .86, l)]); }
        },
        quadro(P, t) {
          const T = t + .25; for (const [x, y, s, al, d] of G0) { const k = lim((T - d) / .3); if (k > 0) P.ponto(x, y, s, al * k, 0); } for (const [x, y, s] of sol) P.ponto(x, y, s, lim(T / .3), 0);
          [[.5, .9, .035, 15], [.64, 2.2, -.022, 10], [.8, 1.7, .016, 21]].forEach(([k, g0, v, tam]) => { let g = ((g0 + (quieta ? 0 : t * v)) % Math.PI + Math.PI) % Math.PI; const x = P0[0] + Math.cos(Math.PI + g) * R * k, y = P0[1] + Math.sin(Math.PI + g) * R * k, e = suave((T - .5) / .4) * Math.min(1, Math.sin(g) * 8); P.ponto(x, y, (pe ? .7 : 1) * tam * e, 1, 0); for (let j = 0; j < 22; j++) { const q = j / 22 * TAU; P.ponto(x + Math.cos(q) * tam * (pe ? .85 : 1.1), y + Math.sin(q) * tam * (pe ? .85 : 1.1), 1.6, .8 * e, 0); } });
          return true;
        }
      });
    });
  });

  /* ========== Contato: o @ é um núcleo com uma volta em torno, e vira o símbolo ========== */
  const ct = $(".ct-topo");
  if (ct) letra.then(() => {
    const p = () => innerWidth <= 760 ? 4.6 : 7.4, lista = (add, v, z) => pares(v).forEach(([x, y]) => add(x, y, z, 1));
    const arroba = (add, W, H) => { const f = Math.min(W * 1.02, H * .96); lista(add, malha(W, H, p(), (c) => { c.font = `500 ${f}px "Jost"`; c.textAlign = "center"; c.textBaseline = "alphabetic"; const m = c.measureText("@"); c.fillText("@", W / 2, H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }), p() * .72); };
    const marca = (add, W, H) => lista(add, malha(W, H, p(), (c) => simbolo(c, W / 2, H / 2, Math.min(W / 94, H / 52))), p() * .72);
    const C = chapa($("canvas", ct), { formas: [arroba, marca], dura: 1.15 }); C.pronto.catch(desiste); if (quieta) return;
    let vira = setTimeout(() => C.vira(1), 2200); const volta = (n) => (e) => { if (e.type === "pointerenter" && R.v) return; clearTimeout(vira); C.vira(n); if (!n) vira = setTimeout(() => C.vira(1), 2600); };
    for (const e of $$("a, button", ct)) { e.addEventListener("pointerenter", volta(0)); e.addEventListener("focus", volta(0)); }
  });

  /* ========== 404: o zero não está mais no lugar dele ========== */
  const er = $(".er-topo");
  if (er) letra.then(() => {
    const forma = (foi) => (add, W, H) => {
      const pe = W <= 760, p = pe ? 5 : 8.6, f = Math.min(W * (pe ? .55 : .47), H * 1.22), c = document.createElement("canvas").getContext("2d"); c.font = `500 ${f}px "Jost"`; const l4 = c.measureText("4").width, l0 = c.measureText("0").width, x0 = (W - l4 * 2 - l0) / 2, base = H / 2 + f * .355, um = (ch, x, lw) => pares(malha(lw, f, p, (q) => { q.font = `500 ${f}px "Jost"`; q.textBaseline = "alphabetic"; q.fillText(ch, 0, f * .85); })).map(([a, b]) => [x + a, base - f * .85 + b]);
      for (const [x, y] of um("4", x0, l4)) add(x, y, p * .72); for (const [x, y] of um("4", x0 + l4 + l0, l4)) add(x, y, p * .72);
      const g = (pe ? .5 : .94) * l0, ux = foi ? CX * g * 2.05 : 0, uy = foi ? SX * g * 2.05 - (pe ? f * .74 : f * .2) : 0; for (const [x, y] of um("0", x0 + l4, l0)) add(x + ux, y + uy, p * .72);
      /* no lugar, fica a marca de onde ele estava */
      for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; add(x0 + l4 + l0 / 2 + Math.cos(a) * l0 * .41, base - f * .35 + Math.sin(a) * f * .362, foi ? 2.6 : 0, .8); }
    };
    const C = chapa($("canvas", er), { grande: true, formas: [forma(false), forma(true)], dura: 1.3 }); C.pronto.catch(desiste); if (quieta) return C.vira(1);
    setTimeout(() => C.vira(1), 1300); const a = $("a", er); for (const [e, n] of [["pointerenter", 0], ["focus", 0], ["pointerleave", 1], ["blur", 1]]) a.addEventListener(e, () => { if (!R.v || e[0] !== "p") C.vira(n); });
  });
  avivar(".linhas > div");
})();
