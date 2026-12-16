// Formatação do WhatsApp usada nas respostas: *negrito*, lista com "-" e a marca de simulação.
// Devolve dados, nunca HTML: quem desenha usa textContent.

const PEDACO = /\*([^*\n]+)\*|(\(simulação[^)\n]*\))/g;

/** "a *b* (simulação)" -> [{ t: "a " }, { t: "b", tipo: "negrito" }, …] */
export function pedacos(linha) {
  const partes = [];
  let fim = 0;
  for (const m of linha.matchAll(PEDACO)) {
    if (m.index > fim) partes.push({ t: linha.slice(fim, m.index) });
    partes.push(m[1] ? { t: m[1], tipo: "negrito" } : { t: m[2].slice(1, -1), tipo: "simulacao" });
    fim = m.index + m[0].length;
  }
  if (fim < linha.length) partes.push({ t: linha.slice(fim) });
  return partes;
}

/** Agrupa as linhas em parágrafos e listas. */
export function blocos(texto) {
  const saida = [];
  for (const linha of texto.trim().split("\n")) {
    const item = linha.match(/^\s*[-•]\s+(.+)/)?.[1];
    const ultimo = saida.at(-1);
    if (item) {
      if (ultimo?.tipo === "lista") ultimo.linhas.push(pedacos(item));
      else saida.push({ tipo: "lista", linhas: [pedacos(item)] });
    } else if (!linha.trim()) {
      saida.push({ tipo: "espaco" });
    } else if (ultimo?.tipo === "paragrafo") ultimo.linhas.push(pedacos(linha));
    else saida.push({ tipo: "paragrafo", linhas: [pedacos(linha)] });
  }
  return saida.filter((b) => b.tipo !== "espaco");
}
