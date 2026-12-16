// Turnstile: um token por conversa nova. O quadro só aparece se a Cloudflare pedir um clique.
import { CONFIG } from "./config.js";

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const PRAZO_MS = 20_000;

let pronto = null;

/** Carrega o script uma vez. Se falhar, a próxima chamada tenta de novo. */
export function carregar() {
  pronto ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile")));
    s.onerror = () => reject(new Error("turnstile"));
    document.head.append(s);
  }).catch((e) => {
    pronto = null;
    throw e;
  });
  return pronto;
}

/** Resolve com o token ou rejeita. `caixa` é o elemento que recebe o quadro; `aoPedirClique` avisa a tela. */
export async function obterToken(caixa, aoPedirClique) {
  const alvo = document.createElement("div");
  let prazo, api, widget;
  try {
    return await new Promise((resolve, reject) => {
      const falhou = () => {
        reject(new Error("turnstile"));
        return true; // já tratado: o Turnstile não escreve no console
      };
      prazo = setTimeout(falhou, PRAZO_MS);
      carregar().then((t) => {
        api = t;
        caixa.append(alvo);
        widget = api.render(alvo, {
          sitekey: CONFIG.turnstile, language: "pt-br", theme: "light", size: "flexible", retry: "never",
          appearance: "interaction-only",
          callback: resolve,
          "error-callback": falhou, "expired-callback": falhou, "timeout-callback": falhou, "unsupported-callback": falhou,
          "before-interactive-callback": () => {
            clearTimeout(prazo); // agora quem decide o tempo é a pessoa
            aoPedirClique();
          },
        });
      }).catch(reject); // script bloqueado, ou render com a sitekey errada
    });
  } finally {
    clearTimeout(prazo);
    if (widget) api.remove(widget);
    alvo.remove();
  }
}
