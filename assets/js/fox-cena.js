/* ATHOMON — página da FOX.
   1. O caminho de um pedido: as mesmas marcas do começo ao fim. Os pontos formam a raposa e o nome; com a rolagem, as letras viram o
      sistema da empresa (uma esfera feita de fileiras de registros). Daí em diante a cena toca sozinha (filme.js): um ponto só, o pedido, percorre o trilho, entra na FOX, para na trava,
      passa depois da confirmação e chega ao sistema; e as fileiras se desenrolam em linhas de registro.
   2. Em desenvolvimento: quatro esferas, cada uma formada até onde a entrega está.
   3. Arquitetura: as cinco órbitas em volta da FOX.
   Precisa de gravura.js e filme.js. Os textos moram no HTML; aqui só se decide quando cada um aparece. */
(() => {
  "use strict";
  const raiz = document.documentElement, G = window.Gravura; if (!G || !raiz.classList.contains("cena")) return;
  const { TAU, INCL, lim, suave, mistura, trecho, semente, ruido, traco, malha, palco, perto, avivar } = G, R_ = window.Rolagem, quieta = raiz.classList.contains("quieta");
  const FOX = "M96,5.07A8,8 0 0 1 104,5.07L180.21,49.07A8,8 0 0 1 184.21,56L184.21,144A8,8 0 0 1 180.21,150.93L104,194.93A8,8 0 0 1 96,194.93L19.79,150.93A8,8 0 0 1 15.79,144L15.79,56A8,8 0 0 1 19.79,49.07Z M104,194.93L103.25,195.31L102.47,195.61L101.66,195.83L100.84,195.96L100,196L99.16,195.96L98.34,195.83L97.53,195.61L96.75,195.31L96,194.93L56.32,172.02L58.48,98.48L70.72,49.52L82.96,71.28L93.84,44.08L114.24,76.72L145.52,94.4L167.28,110.72L142.8,122.96L114.24,129.76L117.86,186.93Z M114.24,95.76L123.76,89.64L136,93.04L125.12,98.48Z"; /* o arquivo assets/brand/fox-simbolo-laranja.svg, sem mexer */
  const cx = Math.cos(INCL), sx = Math.sin(INCL);
  const vai = (v) => 1 - Math.pow(1 - lim(v), 3);

  /* ================= 1. O caminho de um pedido ================= */
  const sec = document.querySelector(".fx");
  function pedido() {
    const $ = (s) => sec.querySelector(s), img = $(".fx-nome img"), let_ = $(".fx-nome svg"), fTr = $(".trilhos"), roteiro = $(".fx-roteiro");
    const pe_ = $(".fx-pe"), oque = $(".fx-oque"), caso = $(".fx-pedido"), partes = [...sec.querySelectorAll(".fx-frase span")], falas = [...sec.querySelectorAll(".fx-falas li")], ttl = $(".ttl"), sim = $(".fx-sim");
    const letras = let_.querySelector("path").getAttribute("d");
    /* onde cada etapa começa, em alturas de tela */
    const INI = 1.4, DUR = .66, PASSOS = 5, PEDE = 45, SOBRA = 28;
    /* o filme: quanto dura cada etapa, em segundos. O tempo vira a posição que a rolagem daria, e o resto da cena não sabe a diferença */
    const TEMPOS = [1.5, 2.6, 2.1, 1.2, 1.5], DURA = TEMPOS.reduce((a, b) => a + b, 0);
    const etapaEm = (t) => { let k = 0; while (k < PASSOS && t >= TEMPOS[k]) t -= TEMPOS[k++]; return k + (k < PASSOS ? t / TEMPOS[k] : 0); };
    const rolou = () => Math.max(0, scrollY - sec.offsetTop), inicio = () => INI * H;
    let W, H, pe, M, S, T, R, hM, esc, rail, marca, sis, nm, ns, passo, geo, slots, L0, nLin, alvo, syAnt = -1, etapa = -9, sv = -1, ancora = null, desce = true;

    /* a esfera: deitada na inclinação da marca e virada um pouco para quem olha */
    const PIT = .42, cp = Math.cos(PIT), sp = Math.sin(PIT), luz = [-.62, .34, .7];
    function giro(lat, lon) { const X = Math.cos(lat) * Math.sin(lon), Y = -Math.sin(lat), Z = Math.cos(lat) * Math.cos(lon), y = Y * cp + Z * sp, z = Z * cp - Y * sp; return [X * cx - y * sx, X * sx + y * cx, z]; }

    function medir(w, h, placa) {
      W = w; H = h; pe = W <= 760; const r0 = sec.getBoundingClientRect(), acha = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - r0.left, y: r.top - r0.top, w: r.width, h: r.height }; };
      const a = acha(img), b = acha(let_), rnd = semente(20261219); passo = pe ? 3.1 : lim(W / (placa ? 340 : 310), 3.3, 5);
      M = pe ? [W * .37, H * .52] : [W * (H < 520 ? .52 : .44), H * .555]; hM = pe ? Math.min(H * .18, W * .385) : H * .3; esc = hM / a.h;
      R = pe ? W * .185 : Math.min(H * .255, W * .165); const dx = pe ? W * .49 : W * (H < 520 ? .34 : .405); S = [M[0] + dx, M[1] + dx * sx / cx];
      if (!pe) S[1] = Math.max(S[1], R * .78);
      const meio = hM * .47, at = .42 * R, fim = Math.hypot(S[0] - M[0], S[1] - M[1]) - at; rail = { de: -(M[0] + 40) / cx, s0: -(M[0] - W * (pe ? .07 : .075)) / cx, meio, fim, T: mistura(meio, fim - R * .55, pe ? .52 : .55), r: pe ? 17 : 32 };
      T = [M[0] + cx * rail.T, M[1] + sx * rail.T];
      /* a raposa: do arquivo real para uma malha de pontos */
      const k = a.w / 200, pm = malha(a.w, a.h, passo, (c) => { c.scale(k, k); c.fill(new Path2D(FOX), "evenodd"); }); nm = pm.length / 2; marca = new Float32Array(nm * 8);
      for (let i = 0; i < nm; i++) {
        const x = pm[i * 2], y = pm[i * 2 + 1], px = x - a.w / 2, py = y - a.h / 2, v = (px * cx - py * sx) / a.h; /* entra varrendo no sentido do trilho */
        marca.set([px, py, lim((v + .62) / 1.24) * .42 + rnd() * .12 - .3, 90 + rnd() * 320, .9 + rnd() * .2, rnd() * TAU, Math.hypot(px, py), 0], i * 8);
      }
      marca.ox = a.x + a.w / 2; marca.oy = a.y + a.h / 2;
      /* as letras: cada ponto vira um ou mais registros do sistema */
      const vb = let_.viewBox.baseVal, q = b.w / vb.width, pl = malha(b.w, b.h, passo, (c) => { c.scale(q, q); c.translate(-vb.x, -vb.y); c.fill(new Path2D(letras)); }), nl = pl.length / 2;
      const ordem = [...Array(nl).keys()]; for (let i = nl - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
      ns = Math.max(nl, pe ? 3400 : placa ? 8200 : 6000); sis = new Float32Array(ns * 14); geo = new Float32Array(ns * 4);
      /* as fileiras da esfera: juntas na linha, afastadas entre elas */
      const d = Math.sqrt(4 * Math.PI / ns), nf = Math.round(Math.PI / (d * 1.75)), pts = [];
      let soma = 0; const lat = [...Array(nf)].map((_, j) => ((j + .5) / nf - .5) * Math.PI); for (const f of lat) soma += Math.cos(f);
      lat.forEach((f, j) => { const n = j === nf - 1 ? ns - pts.length : Math.round(ns * Math.cos(f) / soma); for (let i = 0; i < n; i++) pts.push([f, (i + .5) / n * TAU]); }); while (pts.length < ns) pts.push([0, rnd() * TAU]); pts.length = ns;
      /* as linhas do registro: quatro colunas, como um histórico */
      const fr = $(".fx-frase"); /* as linhas começam sempre abaixo do fim da frase, em qualquer altura de janela */
      slots = []; L0 = { x: pe ? 20 : W * .05, y: Math.max(H * (pe ? .65 : .625), quieta ? 0 : fr.offsetTop + fr.offsetHeight + (pe ? 120 : 34)), w: pe ? W - 40 : W * .9, g: pe ? 17 : 25 }; const pp = pe ? 3.3 : 4.3; nLin = 0;
      for (; L0.y + nLin * L0.g < H + 10; nLin++) for (const [c0, c1] of [[0, .07], [.11, .25], [.29, .46 + rnd() * .24], [.8, .86 + rnd() * .14]]) for (let x = c0 * L0.w; x < c1 * L0.w; x += pp) slots.push(L0.x + x, L0.y + nLin * L0.g, nLin);
      const nsl = slots.length / 3;
      for (let i = 0; i < ns; i++) {
        const l = ordem[i % nl], x = b.x + pl[l * 2], y = b.y + pl[l * 2 + 1], v = ((x - b.x) / b.w), [f, lo] = pts[i], sl = i < nsl ? Math.floor(i * nsl / Math.min(ns, nsl)) : -1;
        sis.set([x, y, .16 + v * .4 + rnd() * .14 - .3, 90 + rnd() * 320, .9 + rnd() * .2, rnd() * TAU, f, lo, i < nl ? 1 : 0, (1 - v) * .7 + rnd() * .3, sl < 0 ? x : slots[sl * 3], sl < 0 ? H * 1.2 : slots[sl * 3 + 1], sl < 0 ? -1 : slots[sl * 3 + 2], rnd()], i * 14);
        geo.set([Math.cos(f), -Math.sin(f), Math.sin(lo), Math.cos(lo)], i * 4); /* seno e cosseno prontos: a cada quadro só se gira */
      }
      /* o registro procurado: onde o trilho toca a esfera */
      const X = -.42 * cx, Y = -.42 * sx, z = Math.sqrt(1 - X * X - Y * Y), x1 = X * cx + Y * sx, y1 = -X * sx + Y * cx, Y0 = y1 * cp - z * sp, Z0 = z * cp + y1 * sp; alvo = { lat: -Math.asin(lim(Y0, -1, 1)), lon: Math.atan2(x1, Z0) };
      sec.style.setProperty("--linha", L0.y + "px"); fundo(); syAnt = -1; if (sv > 0) sv = -1;
    }

    /* os traços à mão e as poucas estrelas, atrás de tudo; desenhados uma vez */
    function fundo() {
      const D = Math.min(devicePixelRatio || 1, 1.5), b = fTr.getContext("2d"), h = H * 1.25; fTr.width = Math.round(W * D); fTr.height = Math.round(h * D); b.setTransform(D, 0, 0, D, 0, 0); b.fillStyle = "#F4F4F1";
      for (const [x, y, r, o] of [[.07, .24, 1.5, .6], [.26, .1, 1.1, .5], [.52, .18, 1.2, .5], [.93, .52, 1.7, .7], [.15, .84, 1.3, .55], [.48, .93, 1.6, .6], [.78, .88, 1.1, .45], [.33, .7, 1, .4]]) { b.globalAlpha = o; b.beginPath(); b.arc(x * W, y * h, r, 0, TAU); b.fill(); }
      const n = pe ? 7 : 13, r = semente(88); for (let i = 0; i < n; i++) { const y = (i + .2 + r() * .6) / n * (h + W * .37), x0 = r() * W * .5 - 40, x1 = x0 + W * (.35 + r() * .6); traco(b, x0, y + x0 * sx / cx, x1, y + x1 * sx / cx, { larg: .9 + r() * .6, alfa: .16 + r() * .26, falha: .36 + r() * .1, id: i + 3 }); }
    }

    const passoDe = (k) => (INI + (k - 1) * DUR) * H;
    function textos(e, u3, u5, sy_) {
      if (e !== etapa) {
        etapa = e; sec.dataset.passo = e; oque.classList.toggle("on", e === 0); caso.classList.toggle("on", e > 0);
        partes.forEach((s, i) => { s.classList.toggle("on", i === e - 1); s.classList.toggle("foi", i < e - 1); }); falas.forEach((f, i) => f.classList.toggle("on", i === e - 1 && i < 4));
      }
      falas[4].classList.toggle("on", e === 5 && u5 > .52); pe_.style.opacity = quieta ? 1 : 1 - suave(sy_ / H / .07); pe_.style.visibility = !quieta && sy_ > H * .08 ? "hidden" : "visible";
      if (e === 3) { const r = Math.round(mistura(PEDE, SOBRA, lim(u3 / .8))), s = "0:" + r; if (ttl.textContent !== s) ttl.textContent = s; sim.classList.toggle("feito", u3 > .8); }
    }

    let dentro = null, troca = 1, assente = true, filme, telaPontos = null;
    function quadro(P, t, dt) {
      /* antes do caminho, quem manda é a rolagem; no caminho, o filme. Voltar para cima depois de ver apaga e acende, sem repetir */
      const real = quieta ? 0 : rolou(), quer = !quieta && (filme.tocando || (filme.pronto && real > inicio() - H * (dentro ? .12 : .02)));
      if (quer !== dentro) { if (dentro === null || filme.tocando) { dentro = quer; troca = 1; } else if (troca === 1) troca = 0; }
      if (troca < 1) { troca = Math.min(1, troca + (dt || .016) / .28); if (troca >= .5 && dentro !== quer) { dentro = quer; sv = -1; } }
      const cv = telaPontos || (telaPontos = $(".pontos")), brilho = Math.abs(troca * 2 - 1); if (cv.o !== brilho) cv.style.opacity = cv.o = brilho;
      /* as letras viram a esfera com a rolagem. A cena segue a página de perto, sem trocar de uma vez; e, se a página para com as letras
         pela metade, ela completa o que falta: "ancora" é o lado para onde foi, até a rolagem passar dele */
      const cheia = H * .85; if (real !== syAnt && syAnt >= 0) desce = real > syAnt; syAnt = real;
      if (real <= 1 || real >= cheia) ancora = null; else if (!R_.v && !dentro && (ancora === null || (ancora ? !desce : desce))) ancora = desce ? cheia : real < H * .5 ? 0 : cheia;
      const livre = ancora === null ? real : ancora ? (desce || real > cheia * .97 || !R_.v ? Math.max(ancora, real) : real) : (!desce || !R_.v ? 0 : real);
      const meta = dentro ? inicio() + etapaEm(filme.t) * DUR * H : Math.min(livre, inicio() - 1);
      if (sv < 0 || quieta) sv = meta; else { sv += (meta - sv) * (1 - Math.exp(-(dt || 0) / (filme.correndo ? .03 : .075))); if (Math.abs(meta - sv) < .4) sv = meta; } assente = sv === meta;
      const sy = sv;
      const e = (k) => lim((sy - passoDe(k)) / (DUR * H)), e1 = e(1), e2 = e(2), e3 = e(3), e4 = e(4), e5 = e(5);
      const p = suave(sy / (H * .85)), et = sy < H * .5 ? -1 : sy < passoDe(1) ? 0 : Math.min(PASSOS, 1 + Math.floor((sy - passoDe(1)) / (DUR * H)));
      if (filme.correndo) textos(PASSOS, 1, e5, sy); else textos(et, e3, e5, Math.max(sy, real)); if (real > 2 && t < 1.2) api && api.adianta(.04);
      fTr.style.transform = `translate3d(0, ${-Math.round(Math.min(H * .25, sy * .06))}px, 0)`;
      const fimP = suave(e5 / .5), m = [mistura(mistura(marca.ox, M[0], p), pe ? W - 20 - hM * .44 : S[0], fimP), mistura(mistura(marca.oy, M[1], p), pe ? M[1] - hM * .2 : S[1], fimP)], k = mistura(1, esc, p);

      /* a raposa. Com o pedido dentro dela, uma onda corre do meio para a borda */
      const pensa = suave((e1 - .9) / .1) * (1 - suave((e3 - .02) / .15)), g0 = passo * .7;
      for (let i = 0, j = 0; i < nm; i++, j += 8) {
        const w = lim((t - marca[j + 2]) / .55); if (w <= 0) continue; const f = 1 - vai(w), x = m[0] + marca[j] * k - cx * marca[j + 3] * f, y = m[1] + marca[j + 1] * k - sx * marca[j + 3] * f;
        const s = g0 * k * marca[j + 4] * (1 + .12 * Math.sin(marca[j] * .011 + marca[j + 1] * .006 - t * 1.3 + marca[j + 5] * .16) + pensa * .34 * Math.sin(marca[j + 6] * .05 - t * 5.5)) * (1 + .06 * p);
        P.ponto(x, y, s, w < .1 ? w * 10 : 1, 1);
      }

      /* o sistema: letras, esfera, linhas */
      const rot = -(1 - vai(e2 / .72)) * 1.7 - (1 - lim(sy / passoDe(2))) * 1.1, busca = suave(e2 / .12) * (1 - suave((e2 - .62) / .16)), acende = suave((e2 - .6) / .14), onda = e4 > .58 ? (e4 - .58) / .34 * 3.4 : -9, base = (pe ? 1.9 : 2.75) * (R / (pe ? 72 : 229));
      const cosA = cx, sinA = sx, cr = Math.cos(rot), sr = Math.sin(rot), desfila = e5 > 0, av = giro(alvo.lat, alvo.lon);
      for (let i = 0, j = 0; i < ns; i++, j += 14) {
        const o = sis[j + 8], w = lim((t - sis[j + 2]) / .55); if (p <= 0 && (!o || w <= 0)) continue;
        let x = sis[j], y = sis[j + 1], s = p >= 1 ? 0 : o * g0 * sis[j + 4] * (1 + .12 * Math.sin(x * .0105 + y * .006 - t * 1.3 + sis[j + 5] * .16)), a = w < .1 ? w * 10 : 1;
        if (w < 1) { const f = 1 - vai(w); x += cx * sis[j + 3] * f; y += sx * sis[j + 3] * f; }
        if (p > 0) {
          const v = suave(p * 1.7 - sis[j + 9] * .7), h = i * 4, cl = geo[h], sl = geo[h + 2], co = geo[h + 3], X = cl * (sl * cr + co * sr), Y = geo[h + 1], Z = cl * (co * cr - sl * sr), yy = Y * cp + Z * sp, z = Z * cp - Y * sp, nx = X * cosA - yy * sinA, ny = X * sinA + yy * cosA; if (v >= 1 && z <= 0 && !desfila) continue; /* atrás da esfera */
          let tom = 0; if (z > 0) { tom = (.1 + suave((nx * luz[0] + ny * luz[1] + z * luz[2] - .12) / .9) * 1.06) * (1 - acende * .42);
            if (busca > 0) { const dl = sis[j + 7] + rot - alvo.lon, q = Math.atan2(Math.sin(dl), Math.cos(dl)) / .2; tom += busca * 1.1 * Math.exp(-q * q); }
            if (onda > -1) { const q = (Math.acos(lim(nx * av[0] + ny * av[1] + z * av[2], -1, 1)) - onda) / .3; tom += 1.1 * Math.exp(-q * q); }
            tom *= suave(z / .16); }
          const ex = S[0] + nx * R, ey = S[1] + ny * R, se = base * tom * sis[j + 4], n = 1 - v;
          if (v < 1) { const mx = (x + ex) / 2 + 60 * n, my = (y + ey) / 2 + (pe ? 60 : 150) * sis[j + 13]; x = n * n * x + 2 * n * v * mx + v * v * ex; y = n * n * y + 2 * n * v * my + v * v * ey; s = mistura(s, se, v); } else { x = ex; y = ey; s = se; }
          if (e5 > 0) { /* as fileiras se desenrolam, da primeira linha para a última */
            const li = sis[j + 12], q = li < 0 ? suave(e5 / .4) : suave((e5 / .72 - (li / nLin) * .34 - sis[j + 13] * .12) / .54);
            if (li < 0) s *= 1 - q; else { const c = q * (1 - q) * 4; x = mistura(x, sis[j + 10], q) - c * 40; y = mistura(y, sis[j + 11], q) + c * 34; s = mistura(s, pe ? 1.5 : 1.9, q); a = mistura(1, .95 - .62 * li / nLin, q); }
          }
        }
        P.ponto(x, y, s, a, 0);
      }

      if (p <= .5) return true;
      /* o trilho: pontos soltos à frente, linha fechada atrás do pedido */
      const some = 1 - suave(e5 / .3), nasce = trecho(p, .55, 1), { de, s0, meio, fim, r } = rail, sT = rail.T;
      let pos = de; pos = mistura(de, s0, vai(e1 / .22)); pos = mistura(pos, 0, suave((e1 - .5) / .5)); pos = mistura(pos, sT, suave(e3 / .26)); pos = mistura(pos, fim, suave((e4 - .2) / .38));
      const fecha = suave(e4 / .2), gr = pe ? 1.5 : 1.8; let n = 0;
      if (some > 0) for (let s = de; s < fim; s += 2.4, n++) {
        if (Math.abs(s) < meio * 1.08 || Math.abs(s - sT) < r + 2) continue;
        const solto = n % 3 === 0, lon = Math.abs(s) / Math.max(-de, fim); if (lon > nasce * 1.05) continue;
        const atras = suave((pos - s) / 30) * (e1 > 0 ? 1 : 0); if (!solto && atras <= 0) continue;
        P.ponto(M[0] + cx * s, M[1] + sx * s, gr * (solto ? 1 : atras), (solto ? mistura(.5, .95, atras) : .95) * some, 0);
      }
      /* a trava: 45 pontos, um por segundo do prazo. Confirmado, o anel se fecha no trilho */
      const abre = suave((e2 - .8) / .2), restam = mistura(PEDE, SOBRA, lim(e3 / .8)), previa = suave(trecho(p, .8, 1)) * .5;
      if (some > 0) for (let i = 0; i < PEDE; i++) {
        const an = -Math.PI / 2 - (i / PEDE) * TAU, vivo = i < restam ? 1 : 0, xr = T[0] + Math.cos(an) * r, yr = T[1] + Math.sin(an) * r, q = (i / (PEDE - 1) - .5) * 2 * (r + 2), x = mistura(xr, T[0] + cx * q, fecha), y = mistura(yr, T[1] + sx * q, fecha);
        const forte = mistura(previa, vivo ? 1 : .34, abre); P.ponto(x, y, mistura((pe ? 1.5 : 2.5) * (vivo ? 1 : .7), gr, fecha), mistura(forte, .95, fecha) * some, 0);
      }
      /* o registro achado: um ponto com a sua órbita */
      if (acende > 0) {
        const [nx, ny, z] = giro(alvo.lat, alvo.lon + rot + 0), x = S[0] + nx * R, y = S[1] + ny * R, u = acende * some; if (z > 0) {
          P.ponto(x, y, (pe ? 6 : 11) * u, u, 0); for (let i = 0; i < 18; i++) { const an = i / 18 * TAU + t * .5, rr = (pe ? 10 : 20) * (1 + suave((e4 - .56) / .1) * .5 * (1 - suave((e4 - .66) / .3))); P.ponto(x + Math.cos(an) * rr, y + Math.sin(an) * rr, (pe ? 1.6 : 2.6) * u, u, 0); }
        }
      }
      /* o pedido */
      if (e1 > 0) {
        const q = suave(e5 / .5), x = mistura(M[0] + cx * pos, L0.x + (pe ? 2 : 3), q), y = mistura(M[1] + sx * pos, L0.y, q) + Math.sin(q * Math.PI) * 60, viv = 1 + .08 * Math.sin(t * 3.2);
        P.ponto(x, y, (pe ? 10 : 15) * viv * mistura(1, .8, q), 1, 0);
      }
      return true;
    }

    let api = null;
    filme = window.Filme("pedido", { dura: DURA, comeca: 0, antes: .4, onde: () => [rolou() - inicio(), sec.offsetHeight - roteiro.offsetHeight - inicio()], aoMudar: () => api && api.pedir() });
    return palco($(".pontos"), { medir, quadro, grande: true, parado: (t) => t > 1.4 && !filme.tocando && troca === 1 && assente && Math.abs(scrollY - sec.offsetTop - syAnt) < .5, aoSair: desiste }).then((r) => { api = r; if (!r) return desiste(); raiz.classList.add("partiu"); filme.arma(); if (document.fonts) document.fonts.ready.then(r.refaz); });
  }

  /* ================= 2. Em desenvolvimento ================= */
  function entregas() {
    const cv = document.querySelector(".fx-fila canvas"); if (!cv) return; const itens = [...document.querySelectorAll(".fx-fila li")]; let W, H, bolas, fios;
    const FEITO = { projeto: 0, construcao: .5, testes: 1 };
    palco(cv, {
      medir(w, h) {
        W = w; H = h; const r0 = cv.getBoundingClientRect(), rnd = semente(5);
        bolas = itens.map((li, q) => {
          const r = li.querySelector("i").getBoundingClientRect(), R = r.width / 2, x = r.left - r0.left + R, y = r.top - r0.top + R, ate = FEITO[li.dataset.fase], P = [];
          /* pontilhado: do mais espaçado ao mais junto, sem se encostar; a ordem é o limiar do tom */
          for (let e = R * .13; e > R * .042; e *= .84) for (let i = 0; i < 900; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * .975, px = Math.cos(a) * d * R, py = Math.sin(a) * d * R; if (P.every((o) => (o[0] - px) ** 2 + (o[1] - py) ** 2 > e * e)) P.push([px, py]); }
          const n = P.length; P.forEach((o, i) => { const a = o[0] / R, b = o[1] / R, z = Math.sqrt(Math.max(0, 1 - a * a - b * b)), tom = Math.pow(suave((a * -.5 + b * -.42 + z * .75 + .12) / 1.05), 1.2); o[2] = tom * 1.05 > i / n ? R * .03 * (.8 + tom * .5) : 0; o[3] = (a * -sx + b * cx) ; o[4] = rnd(); });
          const B = []; const nb = Math.round(TAU * R / (ate ? 3.4 : 7)); for (let i = 0; i < nb; i++) { const a = i / nb * TAU; B.push([Math.cos(a) * R, Math.sin(a) * R]); }
          return { x, y, R, P, B, ate, q };
        });
        fios = []; for (let q = 0; q < bolas.length - 1; q++) { const a = bolas[q], b = bolas[q + 1], d = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d; for (let s = a.R + 14; s < d - b.R - 12; s += 8) fios.push([a.x + ux * s, a.y + uy * s, q + s / d]); }
      },
      quadro(P, t) {
        const u = quieta ? 9 : t;
        for (const [x, y, q] of fios) P.ponto(x, y, 1.8, .5 * suave((u - q * .16) / .2), 0);
        for (const b of bolas) {
          const v = u - b.q * .14; for (let i = 0; i < b.B.length; i++) { const w = suave((v - i / b.B.length * .45) / .12); if (w) P.ponto(b.x + b.B[i][0], b.y + b.B[i][1], b.ate ? 1.7 : 1.9, w * (b.ate ? .9 : .7), 0); }
          if (b.ate) for (const o of b.P) { if (!o[2]) continue; if (b.ate < 1 && o[3] < .02) continue; /* metade de baixo pronta, a de cima por fazer */ const w = vai((v - .2 - (1 - o[3]) * .22 - o[4] * .16) / .45); if (w > 0) P.ponto(b.x + o[0], b.y + o[1] - (1 - w) * b.R * .7, o[2] * w, 1, 0); }
        }
        return u < 2.2;
      }
    });
  }

  /* ================= 3. Arquitetura ================= */
  function orbitas() {
    const caixa = document.querySelector(".fx-arq"), cv = caixa && caixa.querySelector("canvas"); if (!cv) return; const itens = [...caixa.querySelectorAll("dl > div")], nucleo = caixa.querySelector(".fx-nucleo"); let W, H, C, orb, foco = -1, forca = [0, 0, 0, 0, 0], api;
    const em = (o, a) => { const x = Math.cos(a) * o.rx, y = Math.sin(a) * o.ry; return [C[0] + x * cx - y * sx, C[1] + x * sx + y * cx]; };
    palco(cv, {
      medir(w, h) {
        W = w; H = h; const r0 = cv.getBoundingClientRect(), n = nucleo.getBoundingClientRect(), largo = innerWidth > 900; C = [n.left - r0.left + n.width / 2, n.top - r0.top + n.height / 2];
        const max = largo ? Math.min(C[0] * 1.02, (itens[0].getBoundingClientRect().left - r0.left - 84 - C[0]) / .955) : W * .47;
        orb = itens.map((li, i) => {
          const rx = max * (1 - i * .155), ry = rx * .36, r = li.getBoundingClientRect(), y = r.top - r0.top + Math.min(26, r.height / 2), x = r.left - r0.left - 22, n = Math.round(TAU * rx * .75 / (i % 2 ? 6.5 : 5.5)), o = { rx, ry, n, v: (.16 + i * .035) * (i % 2 ? -1 : 1), f: i * 1.9 + .6, fio: null };
          if (largo) { let m = 1e9, a0 = 0; for (let a = -1.5; a < 1.5; a += .02) { const p = em(o, a), c = Math.abs(p[1] - y) + Math.max(0, 40 - (p[0] - C[0])) * .5 - p[0] * .05; if (c < m) { m = c; a0 = a; } } const p = em(o, a0); o.fio = { x0: p[0], y0: p[1], x1: x, y1: y }; }
          return o;
        });
      },
      quadro(P, t, dt) {
        const u = quieta ? 9 : t;
        orb.forEach((o, i) => {
          forca[i] += ((foco === i ? 1 : 0) - forca[i]) * Math.min(1, (dt || .016) * 9); const f = forca[i], outro = foco >= 0 && foco !== i ? .55 : 1;
          for (let j = 0; j < o.n; j++) { const a = j / o.n * TAU, w = suave((u - i * .07 - j / o.n * .7) / .12); if (!w) continue; const p = em(o, a), fr = .5 + .5 * Math.sin(a); P.ponto(p[0], p[1], (1.5 + fr * .7) * (1 + f * .5), w * (.34 + .4 * fr + f * .5) * outro, 0); }
          const p = em(o, o.f + (quieta ? 0 : t * o.v)); P.ponto(p[0], p[1], (9 - i * .6) * vai((u - .5 - i * .07) / .4) * (1 + f * .35), outro < 1 ? .7 : 1, 0);
          if (o.fio) { const { x0, y0, x1, y1 } = o.fio, d = Math.hypot(x1 - x0, y1 - y0), g = suave((u - .6 - i * .07) / .5); for (let s = 8; s < d * g; s += f > .5 ? 4 : 8) P.ponto(x0 + (x1 - x0) * s / d, y0 + (y1 - y0) * s / d, 1.7, (.42 + f * .5) * outro, 0); P.ponto(x1, y1, 5 * g * (1 + f * .5), .9 * outro, 0); }
        });
        return true;
      }
    }).then((r) => { api = r; });
    itens.forEach((li, i) => { li.addEventListener("pointerenter", () => { foco = i; }); li.addEventListener("pointerleave", () => { if (foco === i) foco = -1; }); li.addEventListener("focusin", () => { foco = i; }); });
  }

  /* ---------- As linhas "em produção": o ponto corre quando a linha chega à tela ---------- */
  avivar(".fx-uso > div", "0px 0px -14% 0px");

  function desiste() { raiz.classList.remove("cena", "partiu"); }
  pedido().catch((e) => { console.error(e); desiste(); });
  /* o resto da página só é preparado quando se aproxima */
  perto(document.querySelector(".fx-fila"), entregas); perto(document.querySelector(".fx-arq"), orbitas);
})();
