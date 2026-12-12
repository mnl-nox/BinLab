# Histórico de alterações

## Não lançado — licenciamento e supply chain (2026-12-12)

- Migrada a licença do código do BinLab de MIT para Apache License 2.0.
- Atualizados os metadados de licença em npm, Cargo e Tauri.
- Mantida a licença CC BY 4.0 dos ativos de marca e a MIT do pacote Python arquivado, em escopos separados.
- Adicionados inventário de licenciamento e verificação automatizada no CI.
- Adicionado workflow de validação de metadados de licença e execução do CI para tags `sim-v*`.\n- A migração não altera tags/releases históricas nem autoriza publicação de release.


Este projeto segue [Semantic Versioning](https://semver.org/).

## Não lançado — projetos e distribuição desktop (2026-12-12)\n\n- Exportação de projeto editável com extensão nativa `.binlab.json`, mantendo compatibilidade de importação `.json`.\n- Adicionada exportação de diagramas em SVG vetorial e PNG raster, com limite de resolução para evitar alocações excessivas.\n- Adicionado helper de dependências Debian/Ubuntu/Parrot e validação de toolchain para simplificar o build desktop.\n- Atualizado o helper de build Linux para oferecer `check`, `deb`, `rpm`, `appimage`, `pacman` e `all`.\n\n## Não lançado — tags e canais de atualização (2026-12-12)

- Padronizada a tag imutável de versão do simulador como `sim-vX.Y.Z`.
- Adicionados aliases móveis de canal `sim-alpha`, `sim-beta`, `sim-rc` e `sim-latest`, atualizados somente após uma publicação autorizada e bem-sucedida.
- Mantidas tags da geração legada sem reescrita ou reapontamento.

## Não lançado — integração e manutenção (2026-12-12)

- Integrado o PR #26 (`feat: focus BinLab on digital logic simulator`) à branch `main`; o escopo ativo passa a ser exclusivamente o simulador de lógica digital, com a geração anterior preservada em `archive/` e no histórico Git.
- Integrados os PRs #27 e #28 para atualização das GitHub Actions `actions/download-artifact` e `actions/setup-node`.
- Integrado o PR #31 para atualização conjunta de `react-dom` e `@types/react-dom`.
- Atualizado o estado operacional da documentação: CI de `main` mantém sucesso nos jobs C17, fuzz smoke, site e testes Python arquivados, mas falha nas etapas de instalação das dependências Web; o job Tauri é interrompido antes dos testes Rust/build desktop.
- Oito PRs de dependências permanecem abertos e não foram integrados porque as verificações de CI não estão verdes. A causa raiz das falhas de instalação ainda requer inspeção dos logs/ambiente de execução.

## Não lançado — transição para Digital Logic Simulator

### Produto e arquitetura
- Adicionados templates reproduzíveis de half adder, full adder, MUX 2:1 e decoder 2:4, com testes exaustivos das combinações de entrada.
- Documentadas as semânticas do DFF isolado e do formato de projetos JSON v1 em ADRs e arquitetura.
- Adicionada API C17 para transição de D flip-flop por borda positiva, com reset assíncrono ativo em HIGH e propagação conservadora de UNKNOWN.
- Integrado comando Tauri/Rust para chamar o DFF C17 e laboratório visual de estado/clock com prévia Web e histórico discreto de amostras.
- Adicionados testes C e Rust para borda de subida, retenção, reset e integração ABI.
- Redefinido o escopo ativo para o BinLab Digital Logic Simulator.
- Movidos CLI, GUI Tkinter, leitor de artefatos, testes, empacotamento e documentação antiga para archive/.
- Implementado motor combinacional C17 com portas fundamentais, semântica UNKNOWN, limites, validação de grafo, avaliação topológica e rejeição de ciclos/múltiplos drivers.
- Criada ABI C inicial, com asserts de layout C/Rust e comandos Tauri tipados.
- Implementado comando nativo simulate_combinational; testes Rust executam XOR e verificam rejeição de múltiplos drivers.
- Criado editor visual de grafos combinacionais com entradas tri-state, paleta, conexões por pinos, remoção de componentes/fios e resultados por nó.
- O desktop envia grafos ao motor C17; a Web usa avaliador TypeScript local como prévia.
- Adicionado pulso animado nos fios ativos, com respeito a prefers-reduced-motion.
- Adicionados testes TypeScript para tabelas XOR, propagação UNKNOWN, topologia, ciclos e múltiplos drivers.
- Adicionado formato de projeto JSON v1 com validação de schema, limites, IDs, pinos, referências e drivers.
- Adicionados salvamento local, importação/exportação JSON, histórico undo/redo e reposicionamento de nós por arraste com snap de 10 px.
- Adicionados testes do parser/serializador de projetos para round-trip e entradas inválidas.

### Interface, tutoriais e identidade
- Criado site institucional multi-página: produto, documentação, downloads, privacidade e 404.
- Adicionada demonstração interativa de portas lógicas no site, identificada como demo didática separada do motor C17.
- Incluídos metadados SEO/Open Graph, sitemap, robots.txt, navegação acessível, tema persistente e layout responsivo.
- Publicação Pages passou a incluir a prévia React em /app/, com avaliador TypeScript no navegador e distinção explícita do motor C17 desktop.
- Criado workflow manual de release, bloqueado por variável de aprovação e chave GPG; gera pacotes, SBOM, checksums e assinaturas.
- Reduzida a navegação Web ao simulador e a dois modos: editor de circuitos e laboratório de portas.
- Atualizada a marca para uma identidade vetorial monocromática minimalista/underground.
- Reescrito o site institucional com layout minimalista e índice de dez tutoriais.
- Criados dez módulos didáticos com exercícios, livros, autores e aulas de referência.
- Atualizadas as políticas de privacidade/licenciamento para o modelo local-first.

### CI, segurança e supply chain
- Corrigida validação Pacman: tarball do bundler validado como payload; PKGBUILD e .SRCINFO verificados como metadados adjacentes. .PKGINFO não é exigido antes de makepkg.
- Padronizada instalação reproduzível de dependências Node com npm ci no CI.
- Adicionada geração de inventário CycloneDX 1.5 a partir de Cargo metadata e pacotes npm instalados, além de SHA-256 para artefatos de validação.
- Alinhados metadados de licença MIT em package.json e Cargo.toml; CC BY 4.0 permanece restrita aos ativos visuais.
- Adicionado job C17 com CMake, warnings estritos, ASan e UBSan.
- Adicionado harness libFuzzer e smoke test de 10 s para entradas inválidas e grafos aleatórios.
- Adicionado job Tauri 2 em Ubuntu 22.04 com cargo test --locked e teste da ABI C.
- Versionados package-lock.json e Cargo.lock; CI usa npm ci e cargo test --locked.
- Configurado Dependabot para GitHub Actions, npm e Cargo.
- Fixadas Actions externas em SHAs completos e mantidas permissões de PR read-only.
- Removidos workflows de release e auto-publicação da geração Python/Tkinter; nenhum release do simulador foi publicado.
## 0.3.2 — 2026-11-04 (geração legada)

A versão 0.3.2 pertence à geração anterior do BinLab, composta por CLI/GUI Python, leitor estático de artefatos e fundação Web numérica. Ela não é uma release do Digital Logic Simulator.

