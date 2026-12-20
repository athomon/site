# Site da Athomon (athomon.com)

HTML, CSS e JS puros. Sem build. Uma biblioteca só, guardada no repositório: Lenis 1.3.32 (MIT, `assets/js/lenis-LICENSE.txt`). Publicável no GitHub Pages como está.

## Páginas
- index.html: Início (a marca se formando, a FOX, a Info Missões, o registro das entregas)
- fox.html: FOX (o caminho de um pedido, funções, arquitetura)
- politica-de-agentes.html: Política de agentes responsáveis. O texto é o do PDF em `assets/docs/politica-de-agentes-athomon.pdf`: mudou um, mude o outro, com a versão e a data
- seguranca.html: Controles de segurança
- o-nome.html: O nome (ATOM + HOMO)
- contato.html: Contato
- 404.html: página de erro

## Como as páginas são feitas
- `assets/css/gravura.css`: a linguagem comum (noite com grão, pontos, menu, rodapé), em `<body class="noite">`.
- `assets/css/fox.css` (FOX) e `assets/css/paginas.css` (as outras, e a home abaixo da primeira tela).
- `assets/js/gravura.js`: a oficina dos desenhos em pontos. Desenha em WebGL com placa de vídeo e direto nos pixels sem ela, só à vista.
- `assets/js/rolagem.js`: a rolagem. Com mouse, a roda desliza em vez de pular (Lenis); no toque e com movimento reduzido a Lenis nem é carregada. Teclado, barra, âncoras e busca continuam do navegador. Também mede a velocidade, para as cenas saberem se a pessoa está parando ou só passando. Vem antes dos outros scripts.
- `assets/js/filme.js`: as cenas que tocam sozinhas, no tempo delas, quando a rolagem para em cima da seção: a primeira tela da home, o caminho do pedido (FOX), os níveis (Política) e as letras (O nome). Nunca trava a rolagem; rolar forte, clicar ou apertar uma tecla faz a cena alcançar o fim em 0,28 s; quem passa direto encontra o fim pronto; toca uma vez por visita (`sessionStorage`).
- As cenas: `fox-cena.js`, `politica-cena.js`, `paginas-cena.js` (Segurança, O nome, Contato, 404) e `casa-cena.js` (home).
- Com movimento reduzido, os desenhos ficam parados. Sem JavaScript, fica todo o texto.
- O laranja só aparece na marca da FOX.
- Ao mudar um css ou js, troque o `?v=` dele nas páginas.

## Mídia
Nenhuma página usa mais os vídeos e imagens do Higgsfield (`assets/media`, `baixar-midia.bat`) nem `motion.js`, `fox.js`, `nome.js` e `home.js`. Os arquivos continuam no repositório.

## Primeira tela
A página inicial abre com a marca se formando. Na primeira rolada, uma sequência só toca sozinha, com os mesmos pontos: as letras se recolhem no símbolo, o símbolo cresce e vira gravura em pontilhado, a luz dá a volta, e o texto sobre a Athomon aparece na noite dela. Vem das direções A e B de `direcoes-6/`.
O código está em `assets/js/entrada.js`; o estilo, no `index.html`. Com placa de vídeo desenha em WebGL; sem ela, direto nos pixels. Com movimento reduzido, a marca formada e a gravura ficam paradas. Sem JavaScript, ficam a logo do arquivo, o menu e o texto.
No celular em pé, a marca aparece em duas linhas, símbolo em cima e nome embaixo, sem girar nada: `assets/brand/logo-vertical-branco.svg`, com os mesmos traços do horizontal. As medidas dele estão também no `entrada.js`; mudou um, mude o outro.
Ao mudar o `entrada.js`, troque o `?v=` dele no `index.html`.
A abertura PROTEGER saiu da página em 19/12/2026; o arquivo continua em `assets/abertura/proteger.svg`.

## Ver no PC
Abrir o index.html direto funciona, mas as transições entre páginas só aparecem servido por http
(GitHub Pages, ou `npx serve` / `python -m http.server` dentro da pasta).

## Marca
Cores e logo seguem `../athomon-site-kit/marca`. Fontes incluídas em assets/fonts (licença OFL): Newsreader (títulos e texto) e Jost (interface e marca).
