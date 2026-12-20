# Pousada Recanto de Luz — site

Site estático (HTML, CSS e JavaScript puros), pronto para GitHub Pages. Sem build e sem dependências.

## Estrutura
- `index.html` — página única: abertura, manifesto, a casa, rituais, voo até o mar, galeria, consulta de disponibilidade.
- `404.html`, `robots.txt`, `favicon.svg`, `.nojekyll`
- `assets/css/tokens.css` — paleta, fontes e escalas (fonte única de verdade do visual).
- `assets/css/site.css` — componentes e seções.
- `assets/js/config.js` — **contatos da pousada (preencher)**.
- `assets/js/main.js` — menu, galeria/lightbox, vídeo, consulta pelo WhatsApp.
- `assets/fonts/` — Cormorant Garamond e Manrope em WOFF2 locais (SIL Open Font License).
- `assets/brand/` — símbolo oficial (Cristo sobre o morro em traço fino), favicons e ícones. Pacote completo da marca em `../recanto-de-luz-marca-v2/`.
- `assets/images/`, `assets/video/` — fotos tratadas em WebP; vídeo de abertura (17 s, sem áudio, versão desktop 960×540 e versão mobile vertical) e o voo casa→praia (acelerado 7×).
- O vídeo de 00.59.58 (drone descendo sobre a piscina) não foi usado: mostra hóspedes na piscina. As fotos com pessoas foram recortadas.

## Para colocar no ar
1. `assets/js/config.js` já traz endereço, WhatsApp e e-mail confirmados; falta só o Instagram. Com o número preenchido aparecem o botão "Enviar pelo WhatsApp" na consulta, o atalho flutuante e o link no rodapé.
2. Definido o domínio, acrescentar em `index.html`: `<link rel="canonical" href="https://DOMINIO/">`, trocar `og:image` e o `image` do JSON-LD por URL absoluta, incluir `url` no JSON-LD, criar `sitemap.xml` e descomentar a linha `Sitemap:` do `robots.txt`.
3. GitHub Pages: enviar o conteúdo desta pasta para a raiz do repositório (ou `/docs`) e ativar Pages em Settings → Pages. Se usar domínio próprio, criar o arquivo `CNAME`.

## Visualizar localmente
`python3 -m http.server 8000` nesta pasta e abrir http://localhost:8000

## Pendências de conteúdo
- Distância até a praia (o vídeo mostra o trajeto, sem medida).
- Instagram.
- Acomodações (nomes, capacidade, camas, fotos internas), café da manhã, regras, horários de entrada e saída.
- Confirmar autoria/direito de uso das fotos e do vídeo.
