/* Abertura PROTEGER na frente de uma direção. É o script do index.html, com duas diferenças:
   1. No fim ela não some sobre a página: entrega. O último quadro (a logo no centro) já está desenhado por baixo, no mesmo lugar, e é dele que a marca se forma.
      A troca é no instante em que a própria peça corta para a logo: o corte é o mesmo, e o filme, que é pesado, para de ser redesenhado.
   2. Aqui ela toca a cada carregamento, para o teste. No site volta a regra de uma vez por visita.
   Como no site: não toca com movimento reduzido, e rolar, tabular, clicar ou Esc adiantam para o último quadro. */
(function () {
  var d = document, espera = [], partiu = false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  window.ABERTURA = { quando: function (f) { if (partiu) f(); else espera.push(f); } };

  var camada = d.createElement("div"), filme = new Image(), pular = d.createElement("button"), fim, limite;
  camada.className = "abertura";
  filme.alt = ""; filme.width = 1280; filme.height = 480;
  pular.type = "button"; pular.textContent = "Pular"; pular.setAttribute("aria-label", "Pular a abertura");
  camada.append(filme, pular);
  d.body.prepend(camada);

  function sair() {
    if (partiu) return;
    partiu = true;
    clearTimeout(fim); clearTimeout(limite);
    d.removeEventListener("keydown", tecla);
    d.removeEventListener("focusin", foco);
    removeEventListener("scroll", sair);
    camada.remove(); /* quem pula vai para o mesmo lugar: o último quadro */
    espera.forEach(function (f) { f(); });
  }
  function tecla(e) { if (e.key === "Escape") sair(); }
  function foco(e) { if (!camada.contains(e.target)) sair(); }
  function tocar() {
    filme.onload = function () { clearTimeout(limite); fim = setTimeout(sair, 1500); }; /* a logo entra a 1,5 s, como hoje; 0,2 s depois ela começa a se mexer */
    filme.onerror = function () { sair(); };
    filme.src = "../../assets/abertura/proteger.svg";
    limite = setTimeout(sair, 1500); /* conexão lenta: sem o filme, a página começa do último quadro */
  }
  camada.addEventListener("click", sair);
  d.addEventListener("keydown", tecla);
  d.addEventListener("focusin", foco);
  addEventListener("scroll", sair, { passive: true });
  if (d.hidden) d.addEventListener("visibilitychange", tocar, { once: true }); else tocar();
})();
