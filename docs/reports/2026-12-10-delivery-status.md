# Relatório de entrega — BinLab Digital Logic Simulator

**Data:** 2026-12-10  
**Branch de trabalho:** `project/digital-logic-simulator`  
**Pull request:** [#26 — feat: focus BinLab on digital logic simulator](https://github.com/mnl-nox/BinLab/pull/26)  
**Commit de documentação e auditoria:** `03942fb386588b8e8bd649d2b8b1ce9a25965ca6`

## Decisão de escopo

O produto ativo foi reorientado exclusivamente para o simulador de lógica digital. As funcionalidades antigas foram preservadas em `archive/` e no histórico Git, sem dependência no produto novo. Não houve remoção destrutiva do histórico.

## Entregas implementadas

- Motor de lógica combinacional em C17, com valores LOW/HIGH/UNKNOWN, validação de grafos, limites explícitos, ordenação topológica e rejeição de ciclos/múltiplos drivers.
- Testes C, warnings estritos, ASan/UBSan e harness libFuzzer com smoke de 10 segundos.
- Host desktop Tauri 2/Rust com FFI C e DTOs tipados.
- Editor visual combinacional React/TypeScript com componentes, pinos, fios, entradas alternáveis e simulação.
- Execução do grafo no motor C17 no desktop, com comparação diferencial contra a prévia TypeScript.
- Animação de sinal em ordem topológica. A animação não simula atraso físico.
- Logo SVG minimalista, site institucional reorientado e tutoriais/referências de lógica digital.
- Documentação de escopo, arquitetura, ADRs, threat model, auditoria, roadmap, releases e empacotamento Linux.
- CI com testes C, Rust/ABI, Web, site, regressão dos componentes Python arquivados e fuzz smoke.
- Configuração de build Tauri e geração de DEB, RPM, AppImage e pacote-fonte Pacman; manifesto Flatpak separado.

## Validação conhecida

Na execução de CI do commit `0fdc4d73c28b9480c86234edc67a12109ede1376`, os testes C17, fuzz smoke, Web, site, regressões Python 3.8/3.13 e três testes Rust/ABI passaram. O binário desktop e os quatro formatos Linux foram gerados.

A validação de pacote falhou exclusivamente na checagem do Pacman: o workflow procurava `PKGBUILD` dentro do tarball, mas o bundler produz `PKGBUILD` e `.SRCINFO` como arquivos adjacentes. A checagem foi corrigida no commit `dd0cd28c4d05136fe52c7db706e6b504be079364` para validar `.PKGINFO` dentro do tarball e os dois arquivos adjacentes.

No commit `03942fb386588b8e8bd649d2b8b1ce9a25965ca6`, os jobs não desktop já haviam passado; o job Tauri estava em execução no momento da redação deste relatório. Consultar a [CI atual](https://github.com/mnl-nox/BinLab/actions/workflows/ci.yml) antes de qualquer merge.

## Itens ainda não entregues

- Latches, flip-flops, registradores e semântica sequencial.
- Clock, atrasos, event scheduling, timing diagrams e debugger temporal.
- Editor refinado: drag-and-drop, snap, seleção múltipla e undo/redo.
- Persistência e import/export de projetos com schema versionado.
- Fuzzing prolongado, benchmarks completos e auditoria independente.
- Instalação limpa e smoke tests em Debian/Ubuntu, Fedora, Arch e openSUSE.
- Validação completa do Flatpak em runtime/ambiente limpo.
- SBOM, proveniência, assinatura, checksums finais e governança de publicação.

## Avaliação de release

**NO-GO para release público estável e para declarar o primeiro entregável completo.** A versão 0.1.0-alpha deve representar o primeiro entregável funcional completo conforme `docs/RELEASE-PLAN.md`; os recursos ausentes acima são bloqueadores funcionais e de distribuição.

Os pacotes produzidos pela CI são artefatos de validação, não instaladores oficialmente suportados. O histórico de versões legado (0.3.2) não deve ser reutilizado para o novo produto.

## Próximos gates

1. Fechar e validar a execução CI atual, incluindo os pacotes.
2. Implementar circuitos sequenciais e temporização determinística.
3. Concluir persistência e ferramentas essenciais do editor.
4. Executar fuzzing prolongado, benchmarks e auditoria independente.
5. Instalar e testar pacotes em VMs limpas por distribuição.
6. Gerar SBOM/proveniência, hashes e assinatura.
7. Criar tag anotada e release apenas depois da aprovação dos gates.
