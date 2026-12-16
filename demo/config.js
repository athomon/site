// O único lugar com endereços e chaves públicas da página.
const LOCAL = {
  api: "http://localhost:8787/chat",
  turnstile: "1x00000000000000000000AA", // chave de teste da Cloudflare: sempre passa
};
const PRODUCAO = {
  api: "https://demo-api.athomon.com/chat", // custom domain do Worker
  turnstile: "0x4AAAAAAGy03tG5xN_KGNUp", // a sitekey é pública; a secret key fica só no Worker
};

export const CONFIG = {
  ...(location.hostname === "localhost" ? LOCAL : PRODUCAO),
  whatsapp: "5555996049928",
};
