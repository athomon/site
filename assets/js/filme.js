/* ATHOMON — o filme: a cena que toca sozinha, no tempo dela, quando a seção chega à tela.
   A rolagem nunca é travada: aqui só se ouve (tudo passivo). Rolou forte, clicou ou apertou uma tecla, a cena vai direto para o fim.
   Toca uma vez por visita; na volta, e com movimento reduzido, já começa pronta.
   Filme(nome, { dura, onde, aoMudar }): dura em segundos; onde() devolve [quanto já se rolou dentro do trecho preso, o tamanho dele], em pixels;
   aoMudar(t) é chamado a cada quadro do filme e quando ele termina. Só começa depois de arma(), com a cena pronta para desenhar. */
(() => {
  "use strict";
  const quieta = document.documentElement.classList.contains("quieta"), chave = (n) => "athomon-visto-" + n;
  const visto = (n) => { try { return sessionStorage.getItem(chave(n)) === "1"; } catch (e) { return false; } };
  const guarda = (n) => { try { sessionStorage.setItem(chave(n), "1"); } catch (e) { /* sem armazenamento, só não lembra */ } };
  const TECLA = /^(Shift|Control|Alt|AltGraph|Meta|CapsLock)$/;

  window.Filme = (nome, { dura, onde, comeca = .25, aoMudar = () => {} }) => {
    let estado = quieta || visto(nome) ? 2 : 0, t = estado ? dura : 0, armado = false, ant = 0, inicio = 0, rastro = [], onde0 = 0;
    const ouve = { passive: true, capture: true };

    function termina() {
      if (estado === 2) return; estado = 2; t = dura; guarda(nome);
      removeEventListener("scroll", olha, ouve); removeEventListener("click", termina, ouve); removeEventListener("keydown", tecla, ouve);
      aoMudar(t);
    }
    /* a tecla que começou a rolagem não conta: só a que vem com o filme já andando */
    function tecla(e) { if (!e.repeat && !TECLA.test(e.key)) termina(); }
    function olha() {
      if (estado === 2 || !armado) return; const [d, curso] = onde(), H = innerHeight, agora = performance.now(), y0 = onde0; onde0 = scrollY;
      if (d > curso) return termina(); /* já passou */
      if (!estado) { if (d >= -comeca * H) toca(agora); return; }
      if (d < -(comeca + .25) * H) return termina(); /* voltou para cima no meio: não fica tocando por cima do que vem antes */
      /* rolou forte: mais de 55% da tela em pouco mais de meio segundo, sem contar o embalo da chegada */
      if (agora - inicio < 300) return; rastro.push([agora, y0]); while (agora - rastro[0][0] > 600) rastro.shift();
      if (Math.abs(onde0 - rastro[0][1]) > H * .55) termina();
    }
    function toca(agora) {
      estado = 1; inicio = ant = agora; guarda(nome);
      addEventListener("click", termina, ouve); addEventListener("keydown", tecla, ouve); requestAnimationFrame(passo);
    }
    function passo(agora) {
      if (estado !== 1) return; t += Math.min(.1, Math.max(0, agora - ant) / 1000); ant = agora; /* com a aba escondida, o filme espera */
      if (t >= dura) return termina(); aoMudar(t); requestAnimationFrame(passo);
    }

    if (!estado) addEventListener("scroll", olha, ouve);
    return { get t() { return t; }, get tocando() { return estado === 1; }, get pronto() { return estado === 2; }, arma() { if (!armado) onde0 = scrollY; armado = true; olha(); } };
  };
})();
