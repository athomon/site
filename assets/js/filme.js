/* ATHOMON — o filme: a cena que toca sozinha, no tempo dela, quando a rolagem para em cima da seção (ou passa devagar por ela).
   A rolagem nunca é travada: aqui só se ouve (tudo passivo). Rolou forte, clicou ou apertou uma tecla, a cena alcança o fim em menos de 0,3 s.
   Quem passa direto encontra o fim já pronto, e a cena não toca mais nessa visita. Na volta, e com movimento reduzido, já começa pronta.
   Filme(nome, { dura, onde, aoMudar }): dura em segundos; onde() devolve [quanto já se rolou dentro do trecho preso, o tamanho dele], em pixels;
   antes: de quantas telas antes do trecho o alcance já pode correr. aoMudar(t) é chamado a cada quadro do filme e quando ele termina.
   Só começa depois de arma(), com a cena pronta para desenhar. Precisa de rolagem.js. */
(() => {
  "use strict";
  const quieta = document.documentElement.classList.contains("quieta"), chave = (n) => "athomon-visto-" + n, R = window.Rolagem, CURTO = 280;
  const visto = (n) => { try { return sessionStorage.getItem(chave(n)) === "1"; } catch (e) { return false; } };
  const guarda = (n) => { try { sessionStorage.setItem(chave(n), "1"); } catch (e) { /* sem armazenamento, só não lembra */ } };
  const TECLA = /^(Shift|Control|Alt|AltGraph|Meta|CapsLock)$/, PARADO = 0, TOCA = 1, ALCANCA = 2, PRONTO = 3;

  window.Filme = (nome, { dura, onde, comeca = .25, antes = 1, aoMudar = () => {} }) => {
    let estado = quieta || visto(nome) ? PRONTO : PARADO, t = estado ? dura : 0, armado = false, ant = 0, inicio = 0, de = 0, rastro = [], onde0 = 0, calma = 0;
    const ouve = { passive: true, capture: true };

    function termina() {
      if (estado === PRONTO) return; estado = PRONTO; t = dura; guarda(nome); larga(); aoMudar(t);
    }
    function larga() { removeEventListener("scroll", olha, ouve); removeEventListener("click", alcanca, ouve); removeEventListener("keydown", tecla, ouve); }
    /* do ponto em que está até o fim, correndo: nunca para no meio nem troca de uma vez */
    function alcanca() {
      if (estado >= ALCANCA) return; const [d, curso] = onde(); if (d > curso + innerHeight || d < -innerHeight * 1.2) return termina(); /* ninguém está vendo */
      const parado = estado === PARADO; estado = ALCANCA; de = t; inicio = performance.now(); guarda(nome); larga(); if (parado) requestAnimationFrame(passo);
    }
    /* a tecla que começou a rolagem não conta: só a que vem com o filme já andando */
    function tecla(e) { if (!e.repeat && !TECLA.test(e.key)) alcanca(); }
    function olha() {
      if (estado >= ALCANCA || !armado) return; const [d, curso] = onde(), H = innerHeight, agora = performance.now(), y0 = onde0; onde0 = scrollY;
      if (d > curso || (d > -antes * H && d + R.alvo() - scrollY > curso)) return alcanca(); /* já passou, ou o giro da roda vai passar */
      if (!estado) { if (!R.lenta()) { calma = 0; return; } calma = calma || agora; if (d >= -comeca * H && (!R.v || agora - calma > 60)) toca(agora); return; } /* devagar já há um instante: não é só o arranque de um giro forte */
      if (d < -(comeca + .25) * H) return alcanca(); /* voltou para cima no meio: não fica tocando por cima do que vem antes */
      /* rolou forte: mais de 55% da tela em pouco mais de meio segundo, sem contar o embalo da chegada */
      if (agora - inicio < 300) return; rastro.push([agora, y0]); while (agora - rastro[0][0] > 600) rastro.shift();
      if (Math.abs(onde0 - rastro[0][1]) > H * .55) alcanca();
    }
    function toca(agora) {
      estado = TOCA; inicio = ant = agora; guarda(nome);
      addEventListener("click", alcanca, ouve); addEventListener("keydown", tecla, ouve); requestAnimationFrame(passo);
    }
    function passo(agora) {
      if (estado === TOCA) { t += Math.min(.1, Math.max(0, agora - ant) / 1000); ant = agora; } /* com a aba escondida, o filme espera */
      else if (estado === ALCANCA) { const x = Math.min(1, Math.max(0, agora - inicio) / CURTO); t = x < 1 ? de + (dura - de) * x * (2 - x) : dura; }
      else return;
      if (t >= dura) return termina(); aoMudar(t); requestAnimationFrame(passo);
    }

    if (!estado) { addEventListener("scroll", olha, ouve); R.aoParar(olha); }
    return { get t() { return t; }, get tocando() { return estado === TOCA || estado === ALCANCA; }, get correndo() { return estado === ALCANCA; }, get pronto() { return estado === PRONTO; }, arma() { if (!armado) onde0 = scrollY; armado = true; olha(); } };
  };
})();
