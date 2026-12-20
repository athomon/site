/* ATHOMON — a rolagem. Duas coisas:
   1. A roda do mouse desliza em vez de andar aos pulos (Lenis, MIT, arquivo local, pedida só quando há mouse). A página anda o mesmo tanto,
      na mesma direção, e obedece na hora: o deslize só arredonda o degrau de cada dente da roda. Teclado, barra, âncoras, busca e toque
      seguem do navegador; se um deles mexe na página no meio de um deslize, o deslize acaba ali. Com movimento reduzido, nada disso liga.
   2. Mede a velocidade, para as cenas saberem se a pessoa está parando ou só passando.
   window.Rolagem = { v, rapida(), lenta(), alvo(), aoParar(f) }; velocidade em pixels por segundo. */
(() => {
  "use strict";
  let y0 = scrollY, t0 = performance.now(), v = 0, espera = 0, lenis = null, ped = 0, posto = 0; const ouvem = [];

  /* ---------- A velocidade ---------- */
  function mede() {
    const t = performance.now(), dt = t - t0; if (dt < 3) return; const y = scrollY, u = Math.abs(y - y0) / Math.min(80, Math.max(8, dt)) * 1000;
    v += (u - v) * (u > v ? .7 : .5); y0 = y; t0 = t; clearTimeout(espera); espera = setTimeout(para, 110);
  }
  function para() { if (deslizando() && Math.abs(lenis.targetScroll - scrollY) > 2) { espera = setTimeout(para, 60); return; } v = 0; for (const f of ouvem) f(); }
  addEventListener("scroll", mede, { passive: true, capture: true });

  /* ---------- O deslize ---------- */
  const deslizando = () => !!lenis && lenis.isScrolling === "smooth", alvo = () => deslizando() ? lenis.targetScroll : scrollY; /* alvo: onde a página vai parar */
  function anda(agora) {
    ped = 0; if (!deslizando()) return;
    if (posto === null) lenis.time = agora - 1000 / 60; else if (Math.abs(scrollY - posto) > 2) return lenis.reset(); /* outro mexeu na página: quem manda é ele */
    lenis.raf(agora); posto = scrollY; if (deslizando()) ped = requestAnimationFrame(anda);
  }
  const calmo = matchMedia("(prefers-reduced-motion: reduce)"), mouse = matchMedia("(hover: hover) and (pointer: fine)"), pasta = document.currentScript.src.replace(/[^/]*$/, ""); let pedida = false;
  function liga() {
    const quer = mouse.matches && !calmo.matches;
    if (!quer) { if (lenis) { lenis.destroy(); lenis = null; } return; }
    if (lenis) return; if (!window.Lenis) { if (!pedida) { pedida = true; const s = document.createElement("script"); s.src = pasta + "lenis-1.3.32.min.js"; s.onload = liga; document.head.append(s); } return; }
    lenis = new window.Lenis({ autoRaf: false, lerp: .15, smoothWheel: true, syncTouch: false, wheelMultiplier: 1 });
    lenis.on("virtual-scroll", () => { if (!ped) { posto = null; ped = requestAnimationFrame(anda); } });
  }
  liga(); calmo.addEventListener("change", liga); mouse.addEventListener("change", liga);
  addEventListener("keydown", (e) => { if (deslizando() && /^(Arrow|Page|Home|End| |Tab)/.test(e.key)) lenis.reset(); }, { passive: true, capture: true });

  window.Rolagem = {
    get v() { return v; },
    rapida: () => v > innerHeight * 2.2, lenta: () => v < innerHeight * .7 && Math.abs(alvo() - scrollY) < innerHeight * .12, alvo,
    aoParar(f) { ouvem.push(f); }
  };
})();
