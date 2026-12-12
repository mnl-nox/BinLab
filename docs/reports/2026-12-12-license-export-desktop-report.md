# Relatório de alteração — licenciamento, exportação e build desktop

**Data:** 2026-12-12  
**Repositório:** https://github.com/mnl-nox/BinLab  
**Branch de trabalho:** `chore/apache-2.0-release-pipeline`  
**Versão de produto:** `0.1.0-alpha.1` (metadados preservados; nenhuma release publicada)

## Resumo executivo

Foi preparada uma migração do código ativo do BinLab Digital Logic Simulator de MIT para Apache License 2.0, com atualização de metadados, avisos e documentação. A identidade visual continua sob CC BY 4.0 e o pacote Python arquivado mantém MIT em escopo separado. O CI passa a verificar consistência dos metadados de licença e é acionado também em tags imutáveis `sim-v*`.

A aplicação Web recebeu exportação de projetos editáveis em `.binlab.json` e exportação visual em SVG e PNG. O build desktop Linux recebeu um helper de dependências para Debian/Ubuntu/derivados e um modo de verificação de toolchain.

**Estado:** alterações em branch separada, aguardando CI e revisão. Não houve merge em `main`, criação/movimentação de tags ou publicação de release.

## Alterações implementadas

### 1. Licenciamento

- Substituído o texto raiz `LICENSE` pela Apache License 2.0.
- Atualizados os metadados de licença em:
  - `apps/web/package.json`;
  - `apps/web/package-lock.json`;
  - `apps/desktop/src-tauri/Cargo.toml`;
  - `apps/desktop/src-tauri/tauri.conf.json`.
- Atualizado o badge e a seção de licença do README.
- Criado `NOTICE`.
- Atualizado `docs/legal/LICENSING.md` para separar os escopos.
- Mantidos os ativos de marca sob CC BY 4.0.
- Adicionado `archive/legacy-python/LICENSE` MIT, preservando a licença declarada em `pyproject.toml` para o pacote histórico.

### 2. CI/CD e versionamento

- Criado `.github/workflows/license-compliance.yml`.
- Criado `scripts/check-licensing.py`, que valida os metadados de licença do software ativo, marca, NOTICE e legado.
- O workflow principal CI e o workflow de licenças são acionados por tags `sim-v*`.
- O workflow de release executa a verificação de licença antes de empacotar.
- A publicação continua manual e condicionada a `publish=true`, `BINLAB_RELEASE_APPROVED=true`, assinatura GPG e demais gates.
- A versão permanece `0.1.0-alpha.1`. Não foi criada tag porque o estado anterior do projeto era NO-GO e esta alteração ainda precisa passar por CI/revisão.

### 3. Projetos Web e exportação para análise

- Exportação editável agora usa `binlab-circuit.binlab.json`.
- Importação continua aceitando `.json` e passa a aceitar explicitamente `.binlab.json`.
- Adicionada exportação de diagrama vetorial `.svg`.
- Adicionada exportação raster `.png`, com escala limitada a 4096 px por dimensão para reduzir risco de alocação excessiva.
- JSON permanece como formato-fonte editável; SVG/PNG são derivados visuais e não são importáveis como circuito.

### 4. Build e instalação desktop Linux

- Criado `scripts/install-debian-build-deps.sh` para dependências nativas Tauri/WebKitGTK, CMake e empacotamento.
- `scripts/build-linux.sh` agora possui:
  - `check`: valida Node.js, npm, Cargo e CMake;
  - `deb`, `rpm`, `appimage`, `pacman`: pacote individual;
  - `all`: todos os formatos configurados.
- README e guia Linux atualizados com fluxo de instalação/build simplificado.
- O helper de dependências não instala Node.js nem Rust; esses toolchains permanecem instalados pelo usuário.

## Arquivos principais alterados/adicionados

- `LICENSE`, `NOTICE`
- `README.md`, `CHANGELOG.md`
- `apps/web/package.json`, `apps/web/package-lock.json`
- `apps/web/src/labs/logic/CircuitEditor.tsx`
- `apps/desktop/src-tauri/Cargo.toml`
- `apps/desktop/src-tauri/tauri.conf.json`
- `.github/workflows/ci.yml`
- `.github/workflows/release.yml`
- `.github/workflows/license-compliance.yml` (novo)
- `scripts/check-licensing.py` (novo)
- `scripts/install-debian-build-deps.sh` (novo)
- `scripts/build-linux.sh`
- `docs/legal/LICENSING.md`
- `docs/architecture/project-format-v1.md`
- `docs/packaging/linux.md`
- `docs/RELEASE-CHECKLIST.md`
- `docs/VERSIONING-AND-TAGS.md`
- `archive/legacy-python/LICENSE` (novo)
- `archive/legacy-python/README.md`
- `branding/LICENSE`

## Validação e bloqueadores

### Evidência CI observada nesta branch\n\n- Workflow License compliance #26: **sucesso**; verificador de metadados concluído.\n- CI #734: Web quality/tests **sucesso** (npm ci, testes Vitest e build Vite); C17 **sucesso** (build e testes com sanitizers); libFuzzer smoke **sucesso**; site validation **sucesso**; testes do pacote Python arquivado em Python 3.8 e 3.13 **sucesso**.\n- Job Tauri desktop host: dependências, build Web e formatação Rust concluídos; testes Rust/ABI ainda estavam em execução na última consulta. Build Tauri e geração/validação dos pacotes ainda não tinham começado.\n- Deploy institucional #249: **sucesso**.\n\nA execução CI #734 ainda não estava concluída no momento desta atualização. Portanto, não declarar build desktop ou instaladores como aprovados.

**Bloqueador jurídico importante:** a migração para Apache-2.0 pressupõe que o titular do projeto detenha direitos suficientes para relicenciar todas as contribuições cobertas. A documentação do repositório indica colaboradores, mas esta alteração não prova titularidade nem obtém consentimento de contribuidores anteriores. Antes de mesclar, revisar autores/histórico de contribuições e confirmar os direitos de relicenciamento. Se alguma contribuição não puder ser relicenciada, preservar sua licença original e os avisos aplicáveis ou obter autorização.

O verificador de licença é uma checagem de metadados; não substitui auditoria completa das licenças transitivas npm/Cargo, fontes vendorizadas, imagens, fontes e demais ativos.

O exportador PNG/SVG foi implementado, mas requer teste real no browser e no WebView Tauri. O exportador PNG usa data URI para respeitar a CSP atual e limita dimensões; validar especialmente projetos no limite de componentes e coordenadas.

## Decisão de release

**NO-GO para publicar ou criar `sim-v0.1.0-alpha.1` neste momento.** Primeiro executar e aprovar CI, revisão de direitos de contribuidores, inventário de licenças de terceiros e testes de exportação/build desktop em ambiente limpo. Tags históricas permanecem intactas.
