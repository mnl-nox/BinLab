# Relatório de entrega — BinLab Digital Logic Simulator

**Data da atualização:** 2026-12-10  
**Branch:** project/digital-logic-simulator  
**Pull request:** [#26 — foco no simulador de lógica digital](https://github.com/mnl-nox/BinLab/pull/26)  
**Último commit de produto:** 06a7a9a67d32ace6123040838e5fad5aeacd7a7c

## Entregas implementadas

- Motor combinacional C17 com LOW/HIGH/UNKNOWN, validação estrutural, limites, avaliação topológica e rejeição de ciclos/múltiplos drivers.
- API C17 isolada de D flip-flop por borda positiva, reset assíncrono ativo em HIGH, retenção de estado e propagação UNKNOWN; integrada ao host Tauri/Rust e laboratório visual.
- Templates de half adder, full adder, MUX 2:1 e decoder 2:4, com testes para todas as combinações de entrada.
- Testes C, warnings estritos, ASan/UBSan e smoke de fuzzing libFuzzer.
- Host desktop Tauri 2/Rust com FFI C e DTOs tipados.
- Editor visual React/TypeScript com componentes, pinos, fios, entradas alternáveis e simulação desktop via C17.
- Reposicionamento de componentes por arraste, snap de 10 px, histórico undo/redo e atalhos Ctrl+Z/Ctrl+Y.
- Formato JSON v1 de projeto com limite de 1 MiB, 128 componentes e 1.024 fios, validação de schema, IDs, tipos, posições, referências, pinos e múltiplos drivers.
- Salvamento local, importação e exportação JSON; testes de round-trip e entradas inválidas.
- Site multi-página com produto, demo didática, documentação, downloads, privacidade, 404, SEO/Open Graph, sitemap e robots.txt; prévia React do simulador também é publicada em /app/ no artefato Pages.
- Tutoriais de lógica digital, arquitetura, threat model, auditoria, release plan e checklist de release.
- Licença MIT para código e CC BY 4.0 para ativos visuais identificados.
- CI para C17, Rust/ABI, Web, site, Python legado e fuzz smoke; geração preliminar de SBOM CycloneDX e checksums adicionada ao pipeline.
- Workflow de release manual e bloqueado por aprovação explícita, com GPG signing, version checks, fuzz smoke, validação de pacotes, SBOM e SHA-256.
- Workflow Pages agora empacota site institucional e aplicação Web em /app/; o preview browser usa TypeScript e não é apresentado como motor C17 nativo.

## Limitações funcionais remanescentes

- Latches, registradores e integração sequencial ao grafo; o laboratório DFF isolado não é ainda um sistema sequencial completo.
- Clock, event scheduling, atrasos configuráveis, timing diagrams e debugger temporal.
- Demultiplexador e ALU introdutória como circuitos de referência executáveis.
- Seleção múltipla e debugger visual.
- Migrações entre versões de schema e fuzzing específico do parser JSON.

## Distribuição e supply chain

O CI gera DEB, RPM, AppImage e tarball de payload Pacman com PKGBUILD/.SRCINFO. A validação de pacote foi corrigida para não exigir .PKGINFO antes de makepkg e para aceitar variações de whitespace nos campos PKGBUILD/.SRCINFO; uma execução anterior ainda falhou na checagem estrita de pkgbase, e a nova execução está em andamento. A execução atual ainda precisa confirmar geração, metadados, SBOM e checksums. Instalação limpa, inicialização e remoção em distros-alvo não foram demonstradas. Flatpak tem manifesto e script, mas precisa de execução em runtime limpo.

A versão dos artefatos está alinhada a 0.1.0-alpha.1. Isso identifica uma linha de pré-release; não representa publicação pública.

## Avaliação

**NO-GO para publicar 0.1.0-alpha.1 como primeiro entregável completo.** O site e os recursos de edição/projeto foram ampliados, mas o simulador ainda não cumpre os critérios sequenciais/temporais e de distribuição definidos no plano de release. Não tratar builds de CI como releases suportadas.

## Próximos gates

1. Confirmar CI verde, incluindo validação Pacman, SBOM e checksums.
2. Implementar sequencial, clock e semântica temporal determinística no motor e UI.
3. Implementar circuitos de referência e debugger temporal.
4. Fuzzing prolongado do motor/parser, benchmarks, revisão de segurança e acessibilidade.
5. Instalação/execução/desinstalação em VMs limpas por distro/formato.
6. Proveniência, assinatura e verificação dos artefatos.
7. Criar tag e release apenas após aprovação de todos os gates.
