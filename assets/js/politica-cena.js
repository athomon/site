/* ATHOMON — Política de agentes. O símbolo da marca lido como regra: o núcleo é o que o agente pode fazer, as órbitas são as proteções.
   Cada proteção escrita no texto fecha um arco da órbita do nível; só com a órbita inteira o núcleo cresce.
   Os quatro níveis tocam sozinhos (filme.js); o texto completo de cada um fica logo abaixo, sempre à vista. Precisa de gravura.js e filme.js. */
(() => {
  "use strict";
  const raiz = document.documentElement, G = window.Gravura; if (!G || !raiz.classList.contains("cena")) return;
  const { TAU, CX, SX, lim, suave, vai, mistura, semente, pontilho, palco, perto, avivar } = G, quieta = raiz.classList.contains("quieta");
  const desiste = (e) => { if (e) console.error(e); raiz.classList.remove("cena"); };

  /* os pontos do símbolo, na unidade do arquivo: núcleo de raio 22; anel 46 x 14 com traço 8; vão de raio 27 */
  function nucleo(fim, rnd) {
    const P = pontilho(-22, -22, 44, 44, fim, (x, y) => x * x + y * y < 21.6 * 21.6, rnd), n = P.length;
    return P.map(([x, y], i) => { const a = x / 22, b = y / 22; return [a, b, Math.sqrt(Math.max(0, 1 - a * a - b * b)), i / n, rnd()]; });
  }
  function anel(rx, ry, traco, fim, rnd) {
    const P = pontilho(-rx - 6, -ry - 6, rx * 2 + 12, ry * 2 + 12, fim, (x, y) => (x * x) / ((rx + traco) ** 2) + (y * y) / ((ry + traco) ** 2) < 1 && (x * x) / ((rx - traco) ** 2) + (y * y) / ((ry - traco) ** 2) > 1, rnd), n = P.length;
    return P.map(([x, y], i) => [x, y, (Math.atan2(y / ry, x / rx) + TAU * 1.25) % TAU / TAU, i / n, rnd()]);
  }
  const tomN = (a, b, z, l) => Math.pow(suave((a * l[0] + b * l[1] + z * l[2] + .14) / 1.08), 1.15) * 1.06;
  const luzDe = (f) => [Math.sin(f) * .86, Math.sin(f) * .5, Math.cos(f)];

  /* ---------- A primeira tela: o símbolo inteiro se forma, e a luz passa devagar por ele ---------- */
  const topo = document.querySelector(".po-topo");
  {
    let W, H, C, u, N, A, B, pe, fA;
    palco(topo.querySelector("canvas"), {
      grande: true,
      medir(w, h) {
        W = w; H = h; pe = W <= 760; const rnd = semente(20261219), p = topo.querySelector(".entrada-p").getBoundingClientRect(), t = topo.querySelector("h1").getBoundingClientRect(), r0 = topo.getBoundingClientRect(), y0 = t.bottom - r0.top, y1 = pe ? p.top - r0.top : H;
        u = pe ? Math.min(W * .9 / 92, (y1 - y0) * .84 / 48) : Math.min(W * .54 / 96, (y1 - y0) * .9 / 48); C = [pe ? W / 2 : Math.max(W * .55, p.right - r0.left + 49 * u + 18), (y0 + y1) / 2 - (pe ? 0 : H * .015)];
        const f = (pe ? 2.9 : 5) / u; if (f === fA) return; fA = f; N = nucleo(f, rnd); A = anel(46, 14, 4, f, rnd); B = []; for (let i = 0; i < 190; i++) { const a = i / 190 * TAU; B.push([Math.cos(a), Math.sin(a)]); }
      },
      quadro(P, t) {
        const l = luzDe(-.72 + (quieta ? 0 : Math.sin(t * .35) * .32)), s0 = pe ? 2.5 : 4.1;
        for (const [a, b, z, q, r] of N) {
          const w = lim((t + .28 - (a * CX + b * SX + 1) * .2 - r * .14) / .5); if (w <= 0) continue; const k = suave((tomN(a, b, z, l) - q) / .07); if (k <= 0) continue;
          const f = (1 - vai(w)) * (120 + r * 320); P.ponto(C[0] + a * 22 * u - CX * f, C[1] + b * 22 * u - SX * f, s0 * k, w < .1 ? w * 10 : 1, 0);
        }
        for (const [x, y, an, q, r] of A) {
          const X = x * CX - y * SX, Y = x * SX + y * CX; if (X * X + Y * Y < 27 * 27) continue; const w = lim((t + .28 - an * .34 - r * .14) / .5); if (w <= 0) continue;
          const tom = .3 + .72 * suave((X / 50 * l[0] + Y / 30 * l[1] + .55 + (y > 0 ? .2 : 0)) / 1.1), k = suave((tom - q) / .07); if (k <= 0) continue;
          const f = (1 - vai(w)) * (120 + r * 320); P.ponto(C[0] + X * u - CX * f, C[1] + Y * u - SX * f, s0 * k, w < .1 ? w * 10 : 1, 0);
        }
        const v = suave((t - .3) / .6); for (const [a, b] of B) P.ponto(C[0] + a * 22 * u, C[1] + b * 22 * u, 1.7, .6 * v, 0);
        return true;
      },
      parado: (t) => t > 1.4
    }).then((r) => { if (r && document.fonts) document.fonts.ready.then(r.refaz); }).catch(desiste);
  }

  /* ---------- Os níveis ---------- */
  const sec = document.querySelector(".po-niveis");
  perto(sec, () => {
    const itens = [...sec.querySelectorAll("li")], QT = itens.map((li) => li.querySelectorAll(".exige span").length), tela = sec.querySelector(".palco");
    /* os nomes dos níveis, que se acendem um a um ao lado do desenho; para quem ouve a página, só conta a lista de baixo */
    const indice = document.createElement("div"); indice.className = "po-indice"; itens.forEach((li) => { const p = document.createElement("div"); p.append(li.querySelector("h3").cloneNode(true), li.querySelector(".selo").cloneNode(true)); p.firstChild.replaceWith(Object.assign(document.createElement("b"), { textContent: p.firstChild.textContent })); indice.append(p); }); tela.append(indice);
    const nomes = [...indice.children], selos = nomes.map((p) => p.lastChild);
    /* quanto dura cada nível, em segundos */
    const TEMPOS = [1.5, 1.4, 1.7, 1.4], DURA = TEMPOS.reduce((a, b) => a + b, 0), nivelEm = (s) => { let k = 0; while (k < 3 && s >= TEMPOS[k]) s -= TEMPOS[k++]; return [k, lim(s / TEMPOS[k])]; };
    let api; const filme = window.Filme("niveis", { dura: DURA, onde: () => [-sec.getBoundingClientRect().top, sec.querySelector(".po-prende").offsetHeight - tela.offsetHeight], aoMudar: () => api && api.pedir() });
    const RX = [46, 63, 80, 99], ACH = [14, 21.5, 29, 37], NUC = [11, 15.5, 22, 30], DUR = 1.08; let W, H, C, u, N, A, pe, fA;
    palco(sec.querySelector("canvas"), {
      grande: true,
      medir(w, h) {
        W = w; H = h; pe = W <= 760; const rnd = semente(11); u = pe ? W * .47 / 84 : Math.min(W * .3 / 84, H * .46 / 54); C = pe ? [W * .5, H * .355] : [W * .675, H * .5];
        const f = (pe ? 2.7 : 4.6) / u; if (f === fA) return; fA = f; N = nucleo(f, rnd); A = RX.map((r, i) => i < 3 ? anel(r, ACH[i], i ? 2.6 : 4, f, rnd) : Array.from({ length: 120 }, (_, j) => { const a = j / 120 * TAU; return [Math.cos(a) * r, Math.sin(a) * ACH[3], (a / TAU + .25) % 1, 0, 0]; }));
      },
      quadro(P, t) {
        const [n, e] = nivelEm(filme.t), v = (n + e) * DUR, comecou = filme.t > 0, entra = 1;
        nomes.forEach((p, i) => p.classList.toggle("on", comecou && (i < n || (i === n && e > .03))));
        /* quanto de cada órbita já fechou, e o tamanho do núcleo */
        const fecha = (i) => i < n ? 1 : i > n ? 0 : i === 3 ? lim((e - .06) / .4) : lim((e - .08) / .54), pronto = suave((e - .64) / .16);
        for (let i = 0; i < 4; i++) { selos[i].classList.toggle("on", i < n || (i === n && (i === 3 ? e > .4 : e > .72))); }
        const r = n === 3 ? NUC[2] : mistura(n ? NUC[n - 1] : 0, NUC[n], pronto), l = luzDe(-.7 + Math.sin(t * .4) * .12 + v * .12), s0 = pe ? 2.3 : 3.7, pulso = n < 3 ? Math.sin(lim((e - .66) / .22) * Math.PI) : 0;
        if (r > .5) {
          for (const [a, b, z, q] of N) { const k = suave((tomN(a, b, z, l) + pulso * .35 - q) / .07); if (k > 0) P.ponto(C[0] + a * r * u, C[1] + b * r * u, s0 * k * mistura(.62, 1, lim(r / 22)), entra, 0); }
          for (let j = 0; j < 150; j++) { const a = j / 150 * TAU; P.ponto(C[0] + Math.cos(a) * r * u, C[1] + Math.sin(a) * r * u, 1.6, .65 * entra, 0); }
        }
        /* o tamanho que o núcleo vai ter: um contorno à espera; no nível 4, ele fica vazio */
        const esp = n === 3 ? suave(e / .12) : 1 - pronto; if (esp > 0) for (let j = 0; j < 64; j++) { const a = j / 64 * TAU; P.ponto(C[0] + Math.cos(a) * NUC[n] * u, C[1] + Math.sin(a) * NUC[n] * u, n === 3 ? 2 : 1.7, .55 * esp * entra, 0); }
        /* as órbitas que ainda vão se fechar ficam só no pontilhado: o palco nunca está vazio */
        for (let i = comecou ? n : 0; i < 4; i++) { const al = .6 * (comecou && i === n ? 1 - lim(e * 5) : 1), m = 70 + i * 26; if (al > 0) for (let j = 0; j < m; j++) { const a = j / m * TAU, x = Math.cos(a) * RX[i], y = Math.sin(a) * ACH[i], X = x * CX - y * SX, Y = x * SX + y * CX; if (X * X + Y * Y > 27 * 27) P.ponto(C[0] + X * u, C[1] + Y * u, pe ? 1.6 : 2, al, 0); } }
        if (comecou) for (let i = 0; i <= n; i++) {
          const q = fecha(i), vao = n === 3 ? 34 : 27, K = QT[i] || 1, forte = i < n ? .78 : 1;
          for (const [x, y, an, lm] of A[i]) {
            const X = x * CX - y * SX, Y = x * SX + y * CX; if (X * X + Y * Y < vao * vao) continue;
            if (i === 3) { if ((an * 120 | 0) % 2 || an > q) continue; P.ponto(C[0] + X * u, C[1] + Y * u, 2.2, .6, 0); continue; }
            /* um arco por proteção, com um respiro entre eles que some quando a órbita inteira fecha */
            const arco = Math.floor(an * K), den = an * K - arco, w = lim((q * K - arco - den * .55) / .45), limpo = i < n ? 1 : pronto;
            if (w <= 0) { if (lm < .05) P.ponto(C[0] + X * u, C[1] + Y * u, 1.5, .4 * entra, 0); continue; }
            if ((den < .035 || den > .965) && limpo < .5) continue;
            const tom = .34 + .7 * suave((X / (RX[i] + 4) * l[0] + Y / 34 * l[1] + .6 + (y > 0 ? .2 : 0)) / 1.15) + pulso * .3, k = suave((tom * forte - lm) / .07) * suave(w); if (k <= 0) continue;
            const abre = u * (1 + (1 - vai(w)) * .22); P.ponto(C[0] + X * abre, C[1] + Y * abre, s0 * k, entra, 0);
          }
        }
        return true;
      }
    }).then((r) => { api = r; filme.arma(); }).catch((e) => console.error(e));
  }, "60% 0px");

  /* ---------- Como uma ação nova entra em uso: o mesmo grupo de clientes, quatro vezes ---------- */
  perto(document.querySelector(".po-acao"), (s) => {
    const cv = s.querySelector("canvas"); let K;
    palco(cv, {
      medir(w, h) {
        const r0 = cv.getBoundingClientRect(), pe = innerWidth <= 760, R = pe ? 40 : Math.min(h * .44, w * .085), p = R / 4.6;
        K = [...s.querySelectorAll("li")].map((q) => { const r = q.getBoundingClientRect(), pts = []; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (Math.abs(a + b) <= 4) pts.push([(a + b / 2) * p, b * p * .866, Math.max(Math.abs(a), Math.abs(b), Math.abs(a + b))]); return { c: pe ? [w / 2, r.top - r0.top + 50] : [r.left - r0.left + R + 6, h / 2], pts, R, p }; });
      },
      quadro(P, t) {
        K.forEach(({ c, pts, R, p }, i) => {
          const e = suave((t - i * .16) / .5); if (!e) return; const ate = i === 3 ? Math.min(3.4, (quieta ? .8 : (t * .16) % 1) * 5.2) : 0;
          const roda = (n, r, s, a, g = 0) => { for (let j = 0; j < n; j++) { const an = j / n * TAU + g; P.ponto(c[0] + Math.cos(an) * r, c[1] + Math.sin(an) * r, s, a * e, 0); } };
          for (const [x, y, d] of pts) {
            let s0 = p * .2, a = .42; if (i === 1) { s0 = p * .3; a = .8; } if (i === 2 && !d) { s0 = p * .74; a = 1; } if (i === 3) { const k = suave(ate - d + .6); s0 = mistura(p * .2, p * .62, k); a = mistura(.42, 1, k); }
            P.ponto(c[0] + x, c[1] + y, s0 * e, a * e, 0);
          }
          if (i === 1) roda(110, R * 1.06, 2.4, 1); /* a trava em volta */
          if (i === 2) roda(22, p * .92, 1.7, 1, t * .4); /* só um, conferido */
          if (i === 3) roda(44, p * 3.55, 1.5, .7); /* o teto por dia */
        });
        return true;
      }
    });
  });
  avivar(".linhas > div, .po-nunca dl > div");
})();
