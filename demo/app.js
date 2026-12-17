// A tela: troca entre a entrada e o chat, e o caminho de cada mensagem.
import { falha, perguntar } from "./api.js";
import { CONFIG } from "./config.js";
import { EMPRESAS } from "./empresas.js";
import { blocos } from "./texto.js";
import { carregar as carregarTurnstile, obterToken } from "./turnstile.js";

// Segunda CSP, mais estreita que a do HTML: a página só fala com o Worker do config.js.
const csp = document.createElement("meta");
csp.httpEquiv = "Content-Security-Policy";
csp.content = `connect-src ${new URL(CONFIG.api).origin}`;
document.head.append(csp);

const $ = (id) => document.getElementById(id);
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
const comTeclado = matchMedia("(hover: hover) and (pointer: fine)");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const MIN_DIGITANDO = 600; // resposta instantânea pisca na tela
const PERTO_DO_LIMITE = 420;
const MAX_LETRAS = 500;
const PERTO_DO_FIM = 80; // em pixels: até aqui, a pessoa ainda acompanha a conversa
/** Depois destes, mandar de novo hoje não adianta. */
const ENCERRAM = new Set(["limite_mensagens", "limite_conversas", "teto"]);

/** criar("p", { class: "x" }, "texto", outroElemento) */
function criar(tag, atributos = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(atributos)) e.setAttribute(k, v);
  e.append(...filhos);
  return e;
}
function icone(classe, viewBox, ...caminhos) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", viewBox);
  svg.setAttribute("aria-hidden", "true");
  if (classe) svg.setAttribute("class", classe);
  for (const [c, d] of caminhos) {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    if (c) p.setAttribute("class", c);
    svg.append(p);
  }
  return svg;
}

const desenharLinha = (partes) => partes.map(({ t, tipo }) =>
  tipo === "negrito" ? criar("strong", {}, t) : tipo === "simulacao" ? criar("span", { class: "simulacao" }, t) : t);

function desenharTexto(texto) {
  return blocos(texto).map(({ tipo, linhas }) => {
    if (tipo === "lista") return criar("ul", {}, ...linhas.map((l) => criar("li", {}, ...desenharLinha(l))));
    return criar("p", {}, ...linhas.flatMap((l, i) => [...(i ? [criar("br")] : []), ...desenharLinha(l)]));
  });
}

const botaoQuero = (empresa) => criar("a", {
  class: "quero", target: "_blank", rel: "noopener",
  href: `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(EMPRESAS[empresa].whatsapp)}`,
}, "Quero um desses", icone("", "0 0 24 24", ["", "M7 17 17 7M9 7h8v8"]), criar("span", { class: "so-leitor" }, " (abre o WhatsApp)"));

// ---------- uma conversa ----------

/** Guarda o estado e o pedaço de tela de uma empresa. Trocar de empresa não perde a conversa. */
class Conversa {
  id = null;
  ocupada = false;
  encerrada = false;
  ultimoLado = null;
  /** A pessoa acompanha o fim da conversa? Só ela muda isso, rolando: se subiu para ler, nada a puxa de volta. */
  noFim = true;

  constructor(empresa) {
    const { nome, saudacao, sugestoes } = EMPRESAS[empresa];
    this.empresa = empresa;
    this.log = criar("div", { role: "log", "aria-label": `Mensagens com ${nome}` });
    this.digitando = criar("div", { class: "digitando", "aria-hidden": "true", hidden: "" }, criar("i"), criar("i"), criar("i"));
    this.sugestoes = criar("div", { class: "sugestoes", role: "group", "aria-label": "Sugestões de perguntas" },
      ...sugestoes.map((s) => {
        const b = criar("button", { type: "button" }, s);
        b.addEventListener("click", () => mandar(this, s));
        return b;
      }));
    this.el = criar("div", { class: "conversa", tabindex: "0", role: "region", "aria-label": `Conversa com ${nome}` },
      criar("p", { class: "dia" }, "Hoje"), this.log, this.digitando, this.sugestoes);
    this.vigiarRolagem();
    this.falar({ resposta: saudacao });
  }

  vigiarRolagem() {
    const { el } = this;
    let y = 0, topo = 0;
    el.addEventListener("scroll", () => {
      if (el.scrollHeight - el.clientHeight - el.scrollTop < PERTO_DO_FIM) this.noFim = true;
      else if (el.scrollTop < y) this.noFim = false;
      y = el.scrollTop;
    }, { passive: true });
    // A conversa muda de tamanho com o teclado, a barra do navegador e o que abre em volta dela.
    // Quem está no fim continua no fim; quem lê no meio continua vendo a mesma mensagem no mesmo lugar.
    new ResizeObserver(() => {
      if (!el.clientHeight) return; // fora da tela
      const agora = el.parentElement.offsetTop;
      if (this.noFim) el.scrollTop = el.scrollHeight;
      else if (agora !== topo) el.scrollTop += agora - topo;
      topo = agora;
    }).observe(el);
  }

  linha(lado, texto) {
    const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const marca = criar("span", { class: "hora" }, hora);
    if (lado === "minha") {
      marca.append(
        icone("ticks", "0 0 17 12", ["certo", "m1 6.5 3.2 3.2L11 2.5"], ["certo segundo", "m7.2 8.6 1.2 1.1L15.4 2.5"],
          ["falha", "M8.5 .9a5.1 5.1 0 1 0 .01 0zM8.5 3.4v3M8.5 8.5v.1"]),
        criar("span", { class: "so-leitor estado" }),
      );
    }
    const balao = criar("div", { class: "balao" }, ...desenharTexto(texto));
    // A hora entra no último parágrafo, para flutuar ao lado da última linha.
    (balao.lastElementChild?.tagName === "P" ? balao.lastElementChild : balao).append(marca);
    const el = criar("div", { class: `linha nova ${lado}${this.ultimoLado === lado ? "" : " primeira"}` }, balao);
    this.ultimoLado = lado;
    this.log.append(el);
    return el;
  }

  falar({ resposta, botao, pedeConfirmacao }) {
    const balao = this.linha("deles", resposta).firstElementChild;
    if (botao) balao.append(botaoQuero(this.empresa));
    if (pedeConfirmacao) {
      const opcao = (classe, rotulo, envia) => {
        const b = criar("button", { type: "button", class: classe }, rotulo);
        b.addEventListener("click", () => mandar(this, envia));
        return b;
      };
      this.confirmacao = criar("div", { class: "respostas", role: "group", "aria-label": "Confirmar a ação simulada" },
        opcao("cancelar", "Cancelar", "Não"), opcao("confirmar", "Confirmar", "Sim"));
      balao.append(this.confirmacao);
    }
    this.acompanhar();
  }

  minha(texto) {
    const el = this.linha("minha", texto);
    this.descer();
    return el;
  }

  /** Mensagem do sistema, no centro. `acao` é [rótulo, função]. */
  avisar({ resposta, botao }, acao) {
    this.aviso = criar("div", { class: "aviso nova" }, criar("p", {}, resposta));
    if (botao) this.aviso.append(botaoQuero(this.empresa));
    if (acao) {
      const b = criar("button", { type: "button", class: "de-novo" }, acao[0]);
      b.addEventListener("click", acao[1]);
      this.aviso.append(b);
    }
    this.ultimoLado = null;
    this.log.append(this.aviso);
    this.acompanhar();
  }

  /** Tira da tela o que só valia até a próxima mensagem. */
  limpar() {
    this.sugestoes.remove();
    this.confirmacao?.remove();
    this.aviso?.remove();
    this.confirmacao = this.aviso = null;
  }

  /** Chegou coisa nova: desce só se a pessoa já estava no fim. */
  acompanhar() {
    if (this.noFim) this.descer();
  }

  /** Desce sempre: só para o que a própria pessoa acabou de fazer. */
  descer() {
    this.noFim = true;
    this.el.scrollTo({ top: this.el.scrollHeight, behavior: semMovimento.matches ? "auto" : "smooth" });
  }
}

const ESTADOS = { enviada: "enviada", lida: "lida", falhou: "não enviada" };
function marcar(el, estado) {
  el.dataset.estado = estado;
  el.querySelector(".estado").textContent = `, ${ESTADOS[estado]}`;
}

// ---------- o caminho de uma mensagem ----------

// Um quadro do Turnstile por vez, e um token por conversa: cada token só vale uma vez.
let fila = Promise.resolve();
function pedirToken() {
  const caixa = $("verificacao");
  const p = fila.then(() => obterToken(caixa, () => caixa.classList.add("pede"))).finally(() => caixa.classList.remove("pede"));
  fila = p.catch(() => {});
  return p;
}

/** `aoSair` roda quando a mensagem parte de fato, depois da verificação. */
async function pedir(c, mensagem, aoSair) {
  const base = { conversaId: c.id, empresa: c.empresa, mensagem };
  if (!navigator.onLine) return falha("rede");
  if (!c.id) {
    try {
      base.token = await pedirToken();
    } catch {
      return falha(navigator.onLine ? "turnstile" : "rede");
    }
  }
  aoSair();
  let r = await perguntar(base);
  // A resposta anterior ainda está saindo (a rede caiu no meio e a pessoa tentou de novo).
  for (let i = 0; i < 4 && r.codigo === "conversa_ocupada"; i++) {
    await espera(2_500);
    r = await perguntar(base);
  }
  return r;
}

/** `el` vem preenchido quando é nova tentativa: a mensagem já está na tela. */
async function mandar(c, texto, el = null) {
  if (c.ocupada || c.encerrada) return;
  c.ocupada = true;
  const focoNoChat = c.el.contains(document.activeElement);
  c.limpar();
  el ??= c.minha(texto);
  marcar(el, "enviada");
  atualizar();
  if (focoNoChat) focar(); // o botão tocado saiu da tela

  let inicio = 0, digitar;
  const r = await pedir(c, texto, () => {
    inicio = performance.now();
    digitar = setTimeout(() => {
      marcar(el, "lida");
      c.digitando.hidden = false;
      c.acompanhar();
      atualizar();
    }, 450);
  });
  if (r.ok) await espera(450 + MIN_DIGITANDO - (performance.now() - inicio));
  clearTimeout(digitar);
  c.digitando.hidden = true;
  c.ocupada = false;

  if (r.ok) {
    c.id = r.conversaId;
    marcar(el, "lida");
    c.falar(r);
  } else {
    marcar(el, "falhou");
    c.encerrada = ENCERRAM.has(r.codigo) || r.codigo === "conversa_encerrada";
    c.avisar(r, r.codigo === "conversa_encerrada" ? ["Começar outra conversa", recomecar]
      : c.encerrada ? null : ["Tentar de novo", () => mandar(c, texto, el)]);
  }
  atualizar();
}

// ---------- telas ----------

const conversas = {};
let atual = null;

/** Cabeçalho e compositor conforme a conversa na tela. */
function atualizar() {
  if (!atual) return;
  const digitando = !atual.digitando.hidden;
  $("situacao").textContent = !navigator.onLine ? "sem conexão" : digitando ? "digitando…" : "online";
  $("anuncio").textContent = digitando ? `${EMPRESAS[atual.empresa].nome} está digitando` : "";
  const campo = $("mensagem");
  campo.disabled = atual.encerrada;
  campo.placeholder = atual.encerrada ? "Conversa encerrada" : "Mensagem";
  $("enviar").setAttribute("aria-disabled", String(atual.ocupada || atual.encerrada || !campo.value.trim()));
  $("contador").textContent = campo.value.length >= PERTO_DO_LIMITE ? `${campo.value.length}/${MAX_LETRAS}` : "";
  campo.style.height = "";
  if (campo.value) campo.style.height = `${campo.scrollHeight}px`;
}

/** No celular, focar o campo abriria o teclado por cima da conversa. */
const focar = () => (comTeclado.matches && !atual.encerrada ? $("mensagem") : $("nome")).focus({ preventScroll: true });

function mostrarConversa(empresa) {
  // Voltar a uma conversa não repete a entrada de cada balão.
  for (const el of conversas[empresa]?.el.querySelectorAll(".nova") ?? []) el.classList.remove("nova");
  atual = conversas[empresa] ??= new Conversa(empresa);
  $("conversas").replaceChildren(atual.el);
  atual.noFim = true;
  atual.el.scrollTop = atual.el.scrollHeight;
  atualizar();
}

function recomecar() {
  delete conversas[atual.empresa];
  $("mensagem").value = "";
  mostrarConversa(atual.empresa);
  focar();
}

function desenharTela() {
  const empresa = location.hash.slice(1);
  const dados = Object.hasOwn(EMPRESAS, empresa) ? EMPRESAS[empresa] : null;
  $("entrada").hidden = !!dados;
  $("chat").hidden = !dados;
  document.title = dados ? `${dados.nome} · Demonstração · ATHOMON` : "Demonstração · ATHOMON";
  if (!dados) {
    atual = null;
    document.documentElement.style.removeProperty("--altura");
    return;
  }
  $("nome").textContent = dados.nome;
  $("sobre").textContent = dados.sobre;
  $("faixa").textContent = dados.aviso;
  $("avatar").className = `avatar logo logo-${empresa}`;
  $("mensagem").value = "";
  mostrarConversa(empresa);
  carregarTurnstile().catch(() => {}); // adianta o script; se falhar, a primeira mensagem tenta de novo e avisa
}

async function trocarTela() {
  $("entrada").classList.remove("abre"); // os cartões surgem só na chegada; na volta, quem anima é a troca de tela
  const trocar = () => {
    desenharTela();
    if (atual) focar();
    else $("titulo-entrada").focus({ preventScroll: true });
    scrollTo(0, 0);
  };
  if (semMovimento.matches || !document.startViewTransition) return trocar();
  // O logo escolhido viaja da lista para o cabeçalho, e volta.
  const alvo = location.hash.slice(1) || "";
  const naLista = document.querySelector(`.escolha[href="#${atual?.empresa ?? (Object.hasOwn(EMPRESAS, alvo) ? alvo : "athomon")}"] .logo`);
  const marcas = [naLista, $("avatar")];
  for (const m of marcas) m.style.viewTransitionName = "avatar";
  const transicao = document.startViewTransition(trocar);
  transicao.ready.catch(() => {}); // pulada, por exemplo com a aba escondida: a tela troca do mesmo jeito
  try {
    await transicao.finished;
  } finally {
    for (const m of marcas) m.style.viewTransitionName = "";
  }
}

// ---------- eventos ----------

$("compositor").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const texto = $("mensagem").value.trim();
  if (!texto || atual.ocupada || atual.encerrada) return;
  $("mensagem").value = "";
  mandar(atual, texto);
});
$("mensagem").addEventListener("keydown", (ev) => {
  if (ev.key !== "Enter" || ev.shiftKey || ev.isComposing) return;
  ev.preventDefault();
  $("compositor").requestSubmit();
});
$("mensagem").addEventListener("input", atualizar);
$("recomecar").addEventListener("click", recomecar);
addEventListener("hashchange", trocarTela);
addEventListener("touchstart", () => {}, { passive: true }); // sem isto, o Safari do iPhone não aplica :active no toque
for (const e of ["online", "offline"]) addEventListener(e, atualizar);

// O iPhone não encolhe a página com o teclado aberto: a altura vem do visualViewport.
// Só no chat, que ocupa a tela e não rola a página. Na entrada, o mesmo evento vem da barra de endereço que some
// quando a pessoa rola: mexer na página ali a jogaria de volta ao topo.
window.visualViewport?.addEventListener("resize", () => {
  const { height, scale } = window.visualViewport;
  if (!atual || scale !== 1) return; // com outra escala, é zoom da pessoa, não teclado
  document.documentElement.style.setProperty("--altura", `${height}px`);
  scrollTo(0, 0); // o iPhone empurra a página para cima ao abrir o teclado
});

desenharTela();
