# Site institucional — BinLab

Site estático do BinLab Digital Logic Simulator, publicado via GitHub Pages a partir de `website/`. A página apresenta apenas o simulador de lógica digital, sua arquitetura, referências didáticas e roadmap.

## Arquivos

- `index.html`: apresentação do produto e referências de estudo.
- `styles.css`: sistema visual responsivo, minimalista e monocromático.
- `main.js`: navegação móvel e alternância de tema.
- `assets/binlab-logo.svg`, `assets/binlab-logo-light.svg`: wordmark.
- `assets/binlab-mark.svg`: símbolo compacto/fav icon.
- `validate.py`: validação estrutural e referências locais.

## Validação local

Na raiz do repositório:

```bash
python website/validate.py
node --check website/main.js
```

## Publicação

O workflow `.github/workflows/pages.yml` valida e publica a pasta `website/`. A publicação real ocorre somente após merge em `main` e conclusão bem-sucedida do workflow. A URL configurada é https://mnl-nox.github.io/BinLab/.

## Escopo

O site não hospeda API nem aplicação executável. Não promove CLI, leitor de artefatos, laboratórios genéricos ou outros produtos fora do escopo atual.
