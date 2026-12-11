# Relatório de entrega — BinLab Digital Logic Simulator

**Data da atualização:** 2026-12-10  
**Branch:** project/digital-logic-simulator  
**Pull request:** [#26 — foco no simulador de lógica digital](https://github.com/mnl-nox/BinLab/pull/26)  
**Commit desta atualização:** c3f4aa3915377311f8465316df71741ef62b2ede

## Produto e escopo

O produto ativo está concentrado exclusivamente no BinLab Digital Logic Simulator. A geração antiga foi preservada em archive/ e no histórico Git, sem ser carregada como dependência do simulador.

## Entregas implementadas

- Motor combinacional C17 com LOW/HIGH/UNKNOWN, validação estrutural, limites, avaliação topológica e rejeição de ciclos/múltiplos drivers.
- Testes C com warnings estritos, ASan/UBSan e smoke de fuzzing libFuzzer.
- Host desktop Tauri 2/Rust com FFI C e DTOs tipados.
- Editor visual combinacional React/TypeScript com componentes, pinos, fios, entradas alternáveis e simulação.
- Execução do grafo no C17 no desktop e comparação diferencial com a prévia TypeScript.
- Animação topológica de sinais; não representa atraso físico.
- Site institucional multi-página: página do produto, demo interativa de portas, documentação, downloads, privacidade e 404.
- SEO/Open Graph, sitemap, robots.txt, tema claro/escuro, navegação móvel e layout responsivo.
- Documentação de arquitetura, escopo, ADRs, tutoriais, threat model, auditoria, roadmap, release e distribuição.
- Licença MIT para código e CC BY 4.0 para ativos visuais identificados em branding/LICENSE.
- CI para C17, Rust/ABI, Web, site, Python legado arquivado e fuzz smoke.

## Distribuição

O CI gera DEB, RPM, AppImage e um tarball de payload Pacman acompanhado por PKGBUILD/.SRCINFO. Isso ainda não prova instalação limpa nem suporte oficial. O manifesto Flatpak existe, mas precisa de build e execução em runtime limpo.

A versão dos artefatos foi alinhada a 0.1.0-alpha.1 para evitar que builds de validação pareçam uma release estável.

## Falhas conhecidas e correções

A validação Pacman anterior exigia .PKGINFO dentro do tarball. O Tauri gera o tarball de payload e os arquivos de receita AUR como itens separados; .PKGINFO é produzido por makepkg. O workflow foi ajustado para validar a listagem do tarball e os campos de PKGBUILD/.SRCINFO. A CI do commit atual precisa confirmar esse ajuste.

A validação do site passou no workflow de preview associado ao PR. O deploy público do GitHub Pages só ocorre após integração em main.

## Itens funcionais ainda não entregues

- Latches, flip-flops, registradores e semântica sequencial.
- Clock, atrasos, event scheduling, timing diagrams e debugger temporal.
- Somadores, multiplexadores, demultiplexadores, decodificadores e ALU implementados como circuitos de referência executáveis.
- Editor com drag-and-drop refinado, snap, seleção múltipla e undo/redo.
- Persistência e import/export com schema versionado, migração e limites.
- Fuzzing prolongado, benchmarks e auditoria independente.
- Instalação limpa e launch smoke tests em distros declaradas.
- Validação Flatpak em ambiente limpo.
- SBOM completa, proveniência, assinatura e checksums de release.

## Avaliação

**NO-GO para publicar 0.1.0-alpha.1 como primeiro entregável completo.** A página e o site estão entregues na branch, mas o aplicativo ainda não cumpre todos os critérios funcionais definidos no plano de release. Não anunciar recursos planejados como implementados e não tratar artefatos de CI como releases suportadas.

## Próximos gates

1. Confirmar CI verde, incluindo validação dos pacotes.
2. Implementar sequencial, clock e semântica temporal determinística no motor e UI.
3. Implementar projetos versionados, undo/redo e interação essencial do editor.
4. Completar circuitos de referência e tutoriais executáveis.
5. Fazer fuzzing prolongado, benchmarks, revisão de segurança e acessibilidade.
6. Testar instalação/execução/desinstalação em VMs limpas por distro/formato.
7. Gerar SBOM, proveniência, SHA-256 e assinatura.
8. Criar tag e release apenas depois da aprovação dos gates.
