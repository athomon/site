/* ATHOMON — a página inicial, abaixo da primeira tela (a primeira tela é de entrada.js). Precisa de gravura.js. */
(() => {
  "use strict";
  const raiz = document.documentElement, G = window.Gravura; if (!G || !raiz.classList.contains("cena")) return;
  const { TAU, CX, SX, lim, suave, vai, mistura, semente, malha, palco, chapa, perto, avivar } = G, quieta = raiz.classList.contains("quieta"), R = window.Rolagem;
  const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
  /* a marca da FOX, do arquivo dela (200 x 200): o único laranja da página */
  const FOX = "M96,5.07A8,8 0 0 1 104,5.07L180.21,49.07A8,8 0 0 1 184.21,56L184.21,144A8,8 0 0 1 180.21,150.93L104,194.93A8,8 0 0 1 96,194.93L19.79,150.93A8,8 0 0 1 15.79,144L15.79,56A8,8 0 0 1 19.79,49.07Z M104,194.93L103.25,195.31L102.47,195.61L101.66,195.83L100.84,195.96L100,196L99.16,195.96L98.34,195.83L97.53,195.61L96.75,195.31L96,194.93L56.32,172.02L58.48,98.48L70.72,49.52L82.96,71.28L93.84,44.08L114.24,76.72L145.52,94.4L167.28,110.72L142.8,122.96L114.24,129.76L117.86,186.93Z M114.24,95.76L123.76,89.64L136,93.04L125.12,98.48Z";
  const raposa = (c, x, y, l) => { c.save(); c.translate(x - l / 2, y - l / 2); c.scale(l / 200, l / 200); c.fill(new Path2D(FOX), "evenodd"); c.restore(); };
  const simbolo = (c, x, y, u) => { c.save(); c.translate(x, y); c.scale(u, u); c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill(); const f = new Path2D(); f.rect(-200, -200, 400, 400); f.arc(0, 0, 27, 0, TAU); c.clip(f, "evenodd"); c.rotate(-20 * Math.PI / 180); c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, 46, 14, 0, 0, TAU); c.stroke(); c.restore(); };
  const perde = (e) => console.error(e);

  /* ---------- FOX: a marca chega varrendo o trilho e fica respirando ---------- */
  perto($(".ca-fox"), (sec) => {
    let pinta, W, H; palco($("canvas", sec), {
      entra: "0px 0px -18% 0px",
      medir(w, h) { W = w; H = h; const pe = innerWidth <= 760, p = pe ? 5 : 8.4, l = Math.min(W, H) * .98, pts = malha(W, H, p, (c) => raposa(c, W / 2, H / 2, l)); pinta = G.varredura(pts, p, semente(3), 1, .42); },
      quadro(P, t) { pinta(P, quieta ? 99 : t); return true; }
    }).catch(perde);
  });

  /* ---------- Info Missões: um cabo de fibra que se abre, com a luz correndo dentro ---------- */
  perto($(".ca-fibra"), (f) => {
    let W, H, F, pe; palco($("canvas", f), {
      medir(w, h) {
        W = w; H = h; pe = innerWidth <= 760; const n = pe ? 9 : 15, rnd = semente(12); F = [];
        for (let i = 0; i < n; i++) {
          const q = (i / (n - 1) - .5) * 2, y0 = H * .74 + q * n * (pe ? 1.5 : 2.1), y1 = H * (.40 + q * .38), P = []; let x = -10, u = 0;
          const pos = (u) => { const a = W * mistura(.18, .34, .5 + q * .2), xx = u * (W + 40) - 20, k = suave((xx - a) / (W * 1.02 - a)); return [xx, mistura(y0 + (xx < a ? -xx * .02 : -a * .02), y1, k)]; };
          const m = Math.round(W / (pe ? 5 : 7)); for (let j = 0; j <= m; j++) P.push(pos(j / m)); F.push({ P, fase: rnd(), vel: .11 + rnd() * .09, larg: .05 + rnd() * .05 });
        }
      },
      quadro(P, t) {
        F.forEach(({ P: L, fase, vel, larg }, i) => {
          const m = L.length - 1, abre = vai(lim((t + .25 - i * .02) / .9)), f1 = quieta ? fase : (fase + t * vel) % 1.2, f2 = f1 - .6;
          for (let j = 0; j <= m * abre; j++) { const u = j / m; let b = 0; for (const c of [f1, f2, f2 + 1.2]) { const d = c - u; if (d > 0 && d < larg * 2.4) b = Math.max(b, Math.pow(1 - d / (larg * 2.4), 1.6)); } P.ponto(L[j][0], L[j][1], (pe ? 1.5 : 1.9) + b * (pe ? 3 : 4.6), .42 + b * .58, 0); }
        });
        return true;
      }
    }).catch(perde);
  });

  /* ---------- Mais sobre a Athomon: uma chapa só, que vira o desenho do assunto ---------- */
  perto($(".ca-mais"), (sec) => {
    const cv = $("canvas", sec), elos = $$("a", sec), lado = (W, H) => Math.min(W, H), p = (W, H) => lado(W, H) / (innerWidth <= 760 ? 52 : 66);
    const lista = (add, v, z, cor) => { for (let i = 0; i < v.length; i += 2) add(v[i], v[i + 1], z, 1, cor); };
    const C = chapa(cv, { dura: .75, formas: [
      /* o caminho de um pedido: só passa depois da confirmação */
      (add, W, H) => { const l = lado(W, H) * .5, r = l * .5; for (let k = 0; k < 5; k++) { const q = r * (.84 + k * .085), n = Math.round(TAU * q / (l * .042)); for (let i = 0; i < n; i++) { const a = (i + k % 2 / 2) / n * TAU; add(W / 2 + Math.cos(a) * q, H / 2 + Math.sin(a) * q, l * .03, 1); } } for (let i = 0; i < 230; i++) { const a = i * 2.39996, q = Math.sqrt(i / 230) * l * .23; add(W / 2 + Math.cos(a) * q, H / 2 + Math.sin(a) * q, l * .027, 1); } for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const q = r * 1.36 + i * l * .085; add(W / 2 + d * CX * q, H / 2 + d * SX * q, l * (d < 0 ? .026 : .058), d < 0 ? .8 : 1); } },
      /* a fila que para no limite */
      (add, W, H) => { const l = lado(W, H) * .46, e = l / 8.5, bx = W / 2 + l * .34, by = H / 2 + l * .02; for (let i = -6; i <= 6; i++) for (let k = 0; k < 17; k++) { if (i === -1) continue; const s = k * e * .86 + e * .55; add(bx - SX * i * e - CX * s, by + CX * i * e - SX * s, e * .42 * (1 - k * .034), 1 - k * .035); } for (let k = -17; k < 9; k++) add(bx + SX * e + CX * k * e * .95, by - CX * e + SX * k * e * .95, e * .7, 1); for (let o = -7; o <= 7; o += .13) if (Math.abs(o + 1) > .5) add(bx - SX * o * e, by + CX * o * e, e * .17, 1); },
      /* o O das duas palavras */
      (add, W, H) => lista(add, malha(W, H, p(W, H), (c) => simbolo(c, W / 2, H / 2, lado(W, H) / 98)), p(W, H) * .72, 0),
      /* os níveis: o núcleo e as órbitas em volta */
      (add, W, H, rnd) => { const u = lado(W, H) / 200, f = 2.9; for (const [x, y] of G.pontilho(-24, -24, 48, 48, f, (x, y) => x * x + y * y < 23 * 23, rnd)) add(W / 2 + x * u, H / 2 + y * u, f * u * .74, 1); [[48, 15, 3.6], [68, 22.5, 2.6], [89, 30, 2.6]].forEach(([a, b, e]) => { for (const [x, y] of G.pontilho(-a - 5, -b - 5, a * 2 + 10, b * 2 + 10, f, (x, y) => (x / (a + e)) ** 2 + (y / (b + e)) ** 2 < 1 && (x / (a - e)) ** 2 + (y / (b - e)) ** 2 > 1, rnd)) { const X = x * CX - y * SX, Y = x * SX + y * CX; if (X * X + Y * Y > 30 * 30) add(W / 2 + X * u, H / 2 + Y * u, f * u * .7, .95); } }); }
    ] });
    C.pronto.catch(perde);
    const acende = (n, em) => { C.vira(n, em); elos.forEach((a, i) => a.classList.toggle("on", i === n)); };
    let sob = -1; R.aoParar(() => { if (sob >= 0) acende(sob, .3); sob = -1; }); /* foi a página que correu por baixo do mouse: espera ela parar */
    elos.forEach((a, i) => { a.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; if (R.v) sob = i; else acende(i); }); a.addEventListener("pointerleave", () => { if (sob === i) sob = -1; }); a.addEventListener("focus", () => acende(i)); });
    /* sem mouse, quem escolhe é a rolagem */
    if (!matchMedia("(hover: hover)").matches || innerWidth <= 760) { let q = -1; const ve = () => { if (q >= 0 && R.rapida()) return; const n = lim(Math.floor((innerHeight * .78 - cv.getBoundingClientRect().top) / (innerHeight * .78) * 4), 0, 3); if (n !== q) acende(q = n, .3); }; addEventListener("scroll", ve, { passive: true }); R.aoParar(ve); ve(); } else acende(0);
  });
  avivar(".ca-registro a");
})();
