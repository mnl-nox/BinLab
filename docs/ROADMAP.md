# BinLab — Roadmap do simulador de lógica digital

## Objetivo

Entregar um aplicativo desktop open source para construção, simulação e estudo de circuitos digitais. O produto deve ser útil como ferramenta de aprendizagem e como bancada técnica reproduzível, com motor de simulação determinístico e arquitetura modular.

## Regras de governança

1. O escopo ativo é exclusivamente lógica digital e circuitos digitais.
2. Código legado é preservado em `archive/` e no histórico; não entra como dependência no produto novo.
3. Cada etapa exige código, testes, documentação e critérios de aceite.
4. A interface visual não implementa semântica do motor.
5. O núcleo C não depende de UI, sistema operacional ou bibliotecas gráficas.
6. Não anunciar compatibilidade de distro ou formato de pacote sem validação de instalação.
7. Releases são versionados por SemVer; versões futuras são planejadas, não publicadas antecipadamente.

## Fases

| Fase | Entrega | Critério de saída |
|---|---|---|
| 0 | Auditoria e definição de produto | Escopo, ADRs, threat model, arquitetura e baseline documentados |
| 1 | Motor lógico C17 | Portas, grafo, avaliação combinacional, validação e API C versionada e testada |
| 2 | Componentes sequenciais | API isolada de D flip-flop por borda positiva e laboratório visual implementados; latches, registradores, clock integrado e grafo sequencial pendentes |
| 3 | Editor de circuitos | Canvas, arraste de nós, snap de 10 px, undo/redo e import/export JSON v1 implementados; seleção múltipla e debugger pendentes |
| 4 | Integração motor/UI | Adaptador Tauri/Rust tipado, simulação de grafos C17 e verificação cruzada com prévia TS; estados sequenciais pendentes |
| 5 | Animações e timing | Pulso visual topológico implementado; timeline, atrasos e diagramas temporais pendentes |
| 6 | Circuitos de referência | Half adder, full adder, MUX 2:1, decoder 2:4, demux 1:2 e ALU combinacional de 1 bit implementados e cobertos por testes de tabela verdade |
| 7 | Projetos e tutoriais | JSON v1, salvamento local, import/export, parser defensivo e quatro templates de referência testados; migração de schema e tutoriais executáveis completos pendentes |
| 8 | Hardening e auditoria | Fuzzing, sanitizers, limites, acessibilidade, revisão e threat model atualizado |
| 9 | Desktop Linux | Pacotes e instalação testados em distribuições-alvo |
| 10 | Release estável | CI verde, notas, checksums, SBOM/proveniência e documentação final |

## Estado da transição — atualização 2026-12-12

- [x] PR #26 integrado à `main` (`0b1b03d`), consolidando o foco do produto no simulador de lógica digital.
- [x] PRs #27, #28 e #31 integrados para manutenção de dependências GitHub Actions e React.
- [ ] Oito PRs Dependabot restantes aguardam CI verde; não integrar atualizações com verificações de qualidade falhando.
- [ ] Corrigir e revalidar a instalação de dependências Web no CI (`npm ci`); o job Tauri depende do build Web e não chega às etapas Rust enquanto essa etapa falha.

A execução observada em `main` confirma sucesso nos jobs C17, fuzz smoke, validação do site e testes do código legado arquivado (Python 3.8/3.13). Os jobs Web e Tauri falham na instalação/build inicial de dependências; por isso, testes Rust, builds desktop e validação de pacotes não podem ser considerados aprovados nesta execução.


- [x] Decisão de concentrar o produto no simulador lógico.
- [x] Decisão de preservar o código legado e seu histórico.
- [x] Branch de trabalho dedicada criada.
- [x] Atualizar a navegação para expor somente o simulador.
- [x] Atualizar site, marca e documentação pública.
- [x] Criar site multi-página com produto, demo didática, documentação, downloads, privacidade, SEO, sitemap e validação de referências locais.
- [x] Registrar ADR do motor C e fronteira de integração (protótipo C ABI).
- [x] Registrar ADR Tauri 2 e estratégia de distribuição Linux.
- [x] Criar scaffold Tauri 2, link estático C17, host Rust e comando de simulação combinacional de grafos.
- [x] Integrar o editor de grafos desktop ao motor C17 por DTOs tipados e ABI C; teste XOR, múltiplos drivers e verificação cruzada com prévia aprovados no CI.
- [x] Versionar lockfiles npm e Cargo; CI usa `npm ci` e `cargo test --locked`.
- [x] Adicionar harness libFuzzer e smoke test de 10 s para o motor C17.
- [x] Implementar protótipo inicial do motor combinacional C17; build e testes ASan/UBSan aprovados no CI do commit ea75687cd21554dfe7df39bc7a0a58551c214c9f.
- [x] Implementar transição isolada de D flip-flop em C17, comando Tauri e laboratório visual com testes de borda/reset.
- [ ] Integrar elementos sequenciais ao grafo e implementar latches, registradores, clock e escalonamento de eventos.
- [x] Entregar editor visual de grafos combinacionais, conexão por pinos, remoção de componentes/fios e simulação desktop via C17.
- [x] Adicionar animação de fios ativos na bancada/editor com respeito a `prefers-reduced-motion`.
- [x] Adicionar arraste de nós, snap de 10 px, undo/redo e operações básicas de projeto JSON v1.
- [ ] Adicionar seleção múltipla e debugger visual.
- [x] Configurar Tauri CLI 2.13.0, build sem bundle, alvos DEB/RPM/AppImage/Pacman e manifest/script Flatpak.
- [ ] Validar geração e instalação limpa dos pacotes em distribuições-alvo; builds e artefatos de CI ainda precisam passar.
- [ ] Implementar latches, registradores, integração sequencial ao grafo, clock/event scheduler e timing diagrams.
- [x] Adicionar demux 1:2 e ALU combinacional de 1 bit com seleção AND/OR/SUM/B e saída CARRY; testes exaustivos de entradas e seletores adicionados.\n- [ ] Concluir migração de schema e fuzzing do parser.
- [ ] Publicar release estável após aprovação de todos os critérios.

## Critérios de release

A release estável exige, no mínimo:

- Semântica documentada para valores lógicos, estado desconhecido e conflito de drivers.
- Testes de tabela verdade para todas as portas.
- Testes de circuitos combinacionais e sequenciais de referência.
- Simulação determinística e tratamento explícito de ciclos combinacionais.
- Clock e atualização sequencial com ordem de eventos definida.
- Animações sincronizadas com o estado do motor, sem lógica paralela divergente.
- Persistência versionada com validação de entrada e limites.
- Testes de acessibilidade e interação por teclado.
- Testes C com warnings estritos, ASan e UBSan; fuzzing do motor e dos parsers quando forem implementados.
- Build limpo e instalação real nos formatos e distribuições declarados.
- Documentação de usuário, desenvolvedor, segurança, arquitetura e release atualizada.
- Artefatos de release com SHA-256 e SBOM.

## Versionamento e releases seguintes

- A versão atual do código legado não será rebatizada como release do simulador.
- A primeira release pública do simulador será criada somente após a fase 10.
- Cada versão posterior terá changelog, compatibilidade de schema, migrações quando necessárias e regressão completa.
- Não criar tags ou releases futuras antecipadamente.
