# Site institucional — BinLab

Site estático oficial do BinLab Digital Logic Simulator, publicado via GitHub Pages a partir de `website/`. O site é parte do produto: apresenta capacidades reais, status de release, documentação, tutoriais, instalação, segurança e privacidade.

## Páginas

- `index.html`: página principal, arquitetura, recursos verificados e demonstração interativa de portas.
- `docs.html`: índice de documentação, tutoriais, arquitetura, segurança e contribuição.
- `download.html`: status de distribuição e instruções de build. Não anuncia pacotes experimentais como release.
- `privacy.html`: comportamento local-first e limites da política.
- `404.html`: página de erro.

## Arquivos

- `styles.css`: design system responsivo e acessível.
- `main.js`: menu móvel, tema persistente e demo lógica.
- `assets/`: marca vetorial.
- `validate.py`: verificação de páginas, âncoras, imagens e referências locais.

## Validação local

```bash
python website/validate.py
node --check website/main.js
```

## Publicação

O workflow `.github/workflows/pages.yml` valida e publica a pasta `website/` após push/merge em `main`. URL: https://mnl-nox.github.io/BinLab/.

O site não hospeda API nem executa a aplicação desktop. A demonstração de portas é uma pequena calculadora didática no navegador; não é o motor C17.
