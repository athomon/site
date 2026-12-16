// Conversa com o Worker. Nunca lança: a tela recebe sempre { ok } e, na recusa, um código e um texto pronto.
import { CONFIG } from "./config.js";

const PRAZO_MS = 60_000; // o Worker pode fazer várias consultas antes de responder

/** Textos do lado do navegador, para quando não há resposta legível do Worker. */
const TEXTOS = {
  rede: "Sem conexão com a internet. A mensagem não foi enviada.",
  turnstile: "Não consegui confirmar que você é uma pessoa. Tente de novo e, se continuar, recarregue a página.",
  erro: "Tive um problema aqui e não consegui responder. Pode tentar de novo daqui a pouco?",
};
export const falha = (codigo) => ({ ok: false, codigo, resposta: TEXTOS[codigo], botao: false });

export async function perguntar({ conversaId, empresa, mensagem, token }) {
  let res, corpo;
  try {
    res = await fetch(CONFIG.api, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ empresa, mensagem, ...(conversaId ? { conversa_id: conversaId } : { turnstile_token: token }) }),
      signal: AbortSignal.timeout(PRAZO_MS),
    });
    corpo = await res.json();
  } catch {
    // Sem rede, o navegador sabe; fora isso, o problema é do lado de cá.
    return falha(navigator.onLine ? "erro" : "rede");
  }
  if (!res.ok) {
    const codigo = typeof corpo?.codigo === "string" ? corpo.codigo : "erro";
    if (codigo === "turnstile" || typeof corpo?.resposta !== "string") return falha(codigo === "turnstile" ? codigo : "erro");
    return { ok: false, codigo, resposta: corpo.resposta, botao: corpo.botao_quero === true };
  }
  if (typeof corpo?.resposta !== "string" || typeof corpo.conversa_id !== "string") return falha("erro");
  return {
    ok: true, conversaId: corpo.conversa_id, resposta: corpo.resposta,
    botao: corpo.botao_quero === true, pedeConfirmacao: corpo.pede_confirmacao === true,
  };
}
