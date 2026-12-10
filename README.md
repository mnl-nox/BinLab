# BinLab — Digital Logic Simulator

<p align="center">
  <img src="branding/logo.svg" alt="BinLab" width="220">
</p>

<p align="center">
  <strong>Um laboratório visual para projetar, simular e compreender circuitos digitais.</strong><br>
  Open source · Local-first · Linux desktop
</p>

<p align="center">
  <a href="https://github.com/mnl-nox/BinLab/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/mnl-nox/BinLab/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/Code-MIT-black.svg"></a>
  <a href="https://github.com/mnl-nox/BinLab/issues"><img alt="Issues" src="https://img.shields.io/github/issues/mnl-nox/BinLab"></a>
</p>

> **Estado:** desenvolvimento ativo. O motor combinacional C17, a bancada de portas e o editor visual de grafos combinacionais já existem. O desktop envia o circuito completo ao motor C17 por Tauri; o navegador usa um avaliador TypeScript de prévia. Lógica sequencial, timing diagrams, debugger, persistência e instaladores Linux ainda não estão concluídos. Não confunda o escopo planejado com recursos já disponíveis.

BinLab está sendo concentrado em um único produto: um simulador visual de lógica digital. O objetivo é permitir que estudantes, pesquisadores e engenheiros construam circuitos, apliquem sinais, observem a propagação lógica e investiguem o comportamento temporal de sistemas combinacionais e sequenciais.

## Escopo do produto

- Portas lógicas: AND, OR, NOT, NAND, NOR, XOR e XNOR.
- Editor visual de circuitos com componentes, pinos, fios e conexões verificáveis.
- Simulação determinística de circuitos combinacionais.
- Elementos sequenciais: latches, flip-flops e registradores.
- Circuitos de referência: half adder, full adder, multiplexadores, decodificadores e ALU introdutória.
- Clock, estados temporais e diagramas de timing.
- Animações de propagação de sinais e inspeção de estados.
- Tutoriais integrados, exemplos reproduzíveis e exportação/importação de projetos.

O escopo detalhado e os critérios de aceite estão em [docs/PRODUCT-SCOPE.md](docs/PRODUCT-SCOPE.md).

## O que não faz parte desta entrega

CLI de conversão numérica, GUI Tkinter, leitor de artefatos binários, análise de Assembly/C, laboratórios de arquitetura, sistemas operacionais, redes, segurança, IA e backend genérico deixam de ser funcionalidades ativas do produto. O código dessas experiências foi movido para `archive/` e permanece no histórico Git; não é importado pelo simulador.

## Arquitetura-alvo

A arquitetura separa interface, domínio de circuitos, motor de simulação e integração de plataforma:

```text
React / TypeScript UI
  ├── Circuit editor, inspector, timeline and tutorials
  └── Typed Tauri commands
        │ IPC
        ▼
Tauri 2 / Rust host
  ├── lifecycle and platform integration
  └── narrow C FFI adapter
        │ stable C ABI
        ▼
C17 simulation core
  ├── circuit graph and validation
  ├── combinational evaluation
  ├── sequential state and clock
  └── deterministic event scheduling
```

O motor C será independente de React, filesystem, rede e toolkit gráfico. A interface não implementará regras elétricas/lógicas críticas. A fronteira nativa será pequena, versionada, validada e coberta por testes. A decisão de desktop Tauri 2 está registrada em ADRs; a matriz final de distribuição Linux depende de builds e instalações limpas.

## Desenvolvimento

### Aplicação Web atual

```bash
cd apps/web
npm ci
npm run dev
```

### Testes e build Web

```bash
cd apps/web
npm test
npm run build
```

### Desktop Tauri 2

```bash
cd apps/web
npm ci
npm run tauri:dev
# Binário desktop sem gerar instalador:
npm run tauri:build -- --no-bundle
npm run tauri:bundle:linux
```

Build completo e dependências por distro: [docs/packaging/linux.md](docs/packaging/linux.md). Script único: `bash scripts/build-linux.sh all`.

O Tauri CLI 2.13.0 está fixado como dependência de desenvolvimento e o lockfile é versionado.

### Motor C17 — protótipo combinacional implementado

```bash
cmake -S engine -B build/engine -DCMAKE_BUILD_TYPE=Debug -DBINLAB_ENABLE_SANITIZERS=ON
cmake --build build/engine --parallel
ctest --test-dir build/engine --output-on-failure
```

O motor atual implementa portas fundamentais, UNKNOWN, validação do grafo e avaliação topológica. Latches, flip-flops, clock, atrasos e event scheduling ainda não fazem parte do código entregue. Consulte [a API do motor](docs/architecture/engine-api.md), [a ADR C17](docs/architecture/adr/0001-c17-simulation-core.md) e [o relatório de auditoria](docs/audit/2026-12-10-simulator-core-review.md).

## Desktop Linux

O shell desktop Tauri 2 está em scaffold e liga o motor C17 por uma pequena ABI C chamada pelo processo Rust. A direção de distribuição é Flatpak primário e DEB/RPM secundários; AppImage só será considerado após validação de dependências WebKitGTK. Nenhum formato será anunciado como suportado antes de passar por instalação e smoke tests reais.

## Segurança e qualidade

- Validação estrutural do grafo antes da simulação.
- Limites explícitos para quantidade de componentes, conexões e pinos; limites de eventos serão definidos com o motor temporal.
- Rejeição de referências inválidas, ciclos combinacionais não permitidos e estados inconsistentes.
- Sem execução de scripts ou código arbitrário dentro de projetos de circuito.
- Parser de projetos com limites de tamanho, profundidade e campos será obrigatório antes de habilitar importação.
- Testes unitários, propriedades, fuzzing libFuzzer do motor C17 e sanitizers C.
- Builds e dependências auditáveis; permissões mínimas em CI.

Consulte [SECURITY.md](SECURITY.md) para reporte responsável e [docs/audit/2026-12-10-simulator-core-review.md](docs/audit/2026-12-10-simulator-core-review.md) para a revisão técnica inicial e seus riscos remanescentes.

## Documentação

- [Escopo e critérios de aceite](docs/PRODUCT-SCOPE.md)
- [Arquitetura do simulador](docs/architecture/digital-logic-simulator.md)
- [Roadmap](docs/ROADMAP.md)
- [Plano de releases](docs/RELEASE-PLAN.md)
- [Tutoriais e referências](docs/tutorials/README.md)
- [Testes e validação](docs/testing/README.md)
- [Auditoria do motor C17 — 10/12/2026](docs/audit/2026-12-10-simulator-core-review.md)
- [Auditorias](docs/audit/)
- [Como contribuir](CONTRIBUTING.md)
- [Histórico de alterações](CHANGELOG.md)

## Código legado preservado

A primeira versão do BinLab continha ferramentas de conversão numérica, CLI/GUI Python, leitor estático de artefatos e uma fundação Web. Esses componentes não definem mais o produto ativo. Foram movidos para [archive/legacy-python](archive/legacy-python/) e os ativos visuais antigos para `archive/legacy-assets/`; não são dependências do simulador. O histórico Git original também permanece disponível.

## Licença e autoria

Código sob licença MIT — consulte [LICENSE](LICENSE). Ativos de marca têm licença própria descrita em [branding/README.md](branding/README.md).
