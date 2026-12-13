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
  <a href="LICENSE"><img alt="License: Apache-2.0" src="https://img.shields.io/badge/Code-Apache--2.0-blue.svg"></a>
  <a href="https://github.com/mnl-nox/BinLab/issues"><img alt="Issues" src="https://img.shields.io/github/issues/mnl-nox/BinLab"></a>
</p>

> **Estado (12/12/2026):** desenvolvimento ativo; primeiro release público permanece **NO-GO**. O PR #40 prepara a migração de licença, exportação de projetos e build desktop; o PR #41 reorganiza CI/CD e adiciona validação de instalação limpa em Ubuntu/Fedora. No CI anterior, Web, testes Rust/ABI, motor C17, fuzzing e site passaram; o binário Tauri e os quatro formatos Linux foram gerados, mas o gate de validação de pacotes falhou e está sendo substituído. Os testes de instalação do novo pipeline ainda aguardam execução. A relicença Apache-2.0 está condicionada à confirmação de proveniência e revisão de ativos/dependências de terceiros. Latches, registradores, integração sequencial ao grafo, clock/event scheduling, temporização física, migração de schema e testes de distribuição em mais arquiteturas continuam pendentes. Não anunciar estabilidade ou suporte de distro antes de evidência de instalação e execução.

BinLab está sendo concentrado em um único produto: um simulador visual de lógica digital. O objetivo é permitir que estudantes, pesquisadores e engenheiros construam circuitos, apliquem sinais, observem a propagação lógica e investiguem o comportamento temporal de sistemas combinacionais e sequenciais.

## Escopo do produto

- Portas lógicas: AND, OR, NOT, NAND, NOR, XOR e XNOR.
- Editor visual de circuitos com componentes, pinos, fios e conexões verificáveis.
- Simulação determinística de circuitos combinacionais.
- Laboratório isolado de D flip-flop já disponível; latches, registradores e integração sequencial ao grafo fazem parte do escopo pendente.
- Circuitos de referência executáveis: half adder, full adder, MUX 2:1, decoder 2:4, demux 1:2 e ALU didática de 1 bit.
- Clock, estados temporais e diagramas de timing.
- Animações de propagação de sinais e inspeção de estados.
- Tutoriais integrados, exemplos reproduzíveis e exportação/importação de projetos editáveis `.binlab.json`, com diagramas de análise em SVG e PNG.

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

O motor C17 é independente de React, filesystem, rede e toolkit gráfico. A interface não implementa regras lógicas críticas no desktop. A fronteira nativa é pequena, versionada, validada e coberta por testes. A decisão de desktop Tauri 2 está registrada em ADRs.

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

### Build desktop Linux

Para compilar localmente, instale as dependências nativas com `bash scripts/install-debian-build-deps.sh` em Debian/Ubuntu/Parrot, instale Node.js 22 e Rust stable e execute `bash scripts/build-linux.sh check`. Depois use `bash scripts/build-linux.sh deb` ou `bash scripts/build-linux.sh all`.

O resultado fica em `apps/desktop/src-tauri/target/release/bundle/`. Instruções de instalação por distribuição, formatos, dependências e limitações estão em [docs/packaging/linux.md](docs/packaging/linux.md).

### Motor C17 — protótipo combinacional implementado

```bash
cmake -S engine -B build/engine -DCMAKE_BUILD_TYPE=Debug -DBINLAB_ENABLE_SANITIZERS=ON
cmake --build build/engine --parallel
ctest --test-dir build/engine --output-on-failure
```

O motor C17 implementa o grafo combinacional, uma API isolada de transição para D flip-flop (borda positiva, reset assíncrono ativo em HIGH) e templates testados de half adder, full adder, MUX 2:1 e decoder 2:4 na interface. Latches, registradores, integração sequencial ao grafo, clock contínuo, atrasos e event scheduling ainda não fazem parte do código entregue. Consulte [a API do motor](docs/architecture/engine-api.md), [a ADR C17](docs/architecture/adr/0001-c17-simulation-core.md) e [o relatório de auditoria](docs/audit/2026-12-10-simulator-core-review.md).

## Instalação e downloads Linux

**A versão pública ainda não foi publicada.** O link abaixo abre a página oficial de releases; os links de download direto passam a funcionar quando os assets da primeira release forem publicados.

- [Downloads oficiais — GitHub Releases](https://github.com/mnl-nox/BinLab/releases)
- [AppImage x86_64](https://github.com/mnl-nox/BinLab/releases/latest/download/BinLab-linux-x86_64.AppImage)
- [Pacote Debian/Ubuntu/Parrot (.deb)](https://github.com/mnl-nox/BinLab/releases/latest/download/BinLab-linux-amd64.deb)
- [Pacote Fedora/RHEL (.rpm)](https://github.com/mnl-nox/BinLab/releases/latest/download/BinLab-linux-x86_64.rpm)

| Distribuição / família | Formato | Instalação local |
|---|---|---|
| Debian, Ubuntu, Linux Mint, Pop!_OS, Parrot | DEB | `sudo apt install ./BinLab-linux-amd64.deb` |
| Fedora | RPM | `sudo dnf install ./BinLab-linux-x86_64.rpm` |
| RHEL, Rocky, AlmaLinux, openSUSE | RPM | Formato gerado; compatibilidade ainda não certificada |
| Arch Linux / derivados | PKGBUILD AUR | Extrair o pacote-fonte e executar `makepkg -si` |
| Outras distros x86_64 | AppImage | `chmod +x BinLab-linux-x86_64.AppImage && ./BinLab-linux-x86_64.AppImage` |

**Instalação por URL (Debian/Ubuntu/Parrot):**

```bash
wget -O BinLab-linux-amd64.deb \
  https://github.com/mnl-nox/BinLab/releases/latest/download/BinLab-linux-amd64.deb
sudo apt-get install ./BinLab-linux-amd64.deb
```

O pacote DEB pode ser instalado por arquivo local com `apt` ou `apt-get`; ainda não existe repositório APT próprio, portanto `sudo apt install binlab` sem baixar o arquivo não é suportado.

**Flatpak:** o manifesto e o script de build local estão no repositório. Não há publicação no Flathub ainda. Consulte o guia Linux para compilar e instalar o bundle local.

**Snap:** não há pacote Snap nem publicação na Snap Store. Não execute comandos `snap install` para BinLab até existir um pacote oficial.

**Limites atuais de compatibilidade:** os artefatos são construídos para Linux x86_64. AppImage não elimina a dependência de WebKitGTK 4.1 do host. A geração de um DEB/RPM não certifica automaticamente cada derivada. Até concluir os testes de instalação e inicialização em VMs limpas, os formatos são alvos de distribuição em validação, não uma matriz de suporte estável.

## Segurança e qualidade

- Validação estrutural do grafo antes da simulação.
- Limites explícitos para quantidade de componentes, conexões e pinos; limites de eventos serão definidos com o motor temporal.
- Rejeição de referências inválidas, ciclos combinacionais não permitidos e estados inconsistentes.
- Sem execução de scripts ou código arbitrário dentro de projetos de circuito.
- Parser JSON v1 de projetos implementado com limites de tamanho, contagem, IDs, pinos e múltiplos drivers; migrações de schema e fuzzing específico continuam pendentes.
- Testes unitários C/Rust, ASan/UBSan e smoke de fuzzing libFuzzer de 10 segundos no CI; fuzzing prolongado e testes de propriedades continuam pendentes.
- Host desktop Tauri com capability mínima, allowlist de comandos IPC, CSP restritiva e sem plugins de filesystem/shell/dialog.
- Desserialização IPC limitada antes da alocação de sequências e enum fechado para tipos de componente.
- Builds e dependências auditáveis; permissões mínimas em CI.
- CI gera inventário CycloneDX 1.5 preliminar e SHA-256 dos artefatos de validação; revisão manual das licenças e proveniência final ainda são gates de release.

Consulte [SECURITY.md](SECURITY.md) para reporte responsável, [o modelo de ameaças](docs/security/threat-model.md) para controles e riscos residuais e [docs/audit/2026-12-10-simulator-core-review.md](docs/audit/2026-12-10-simulator-core-review.md) para a revisão técnica inicial e seus riscos remanescentes.

## Site institucional

- [Página do produto](https://mnl-nox.github.io/BinLab/)
- [Simulador Web — prévia TypeScript](https://mnl-nox.github.io/BinLab/app/)
- [Documentação](https://mnl-nox.github.io/BinLab/docs.html)
- [Downloads e instalação](https://mnl-nox.github.io/BinLab/download.html)
- [Privacidade](https://mnl-nox.github.io/BinLab/privacy.html)

O site inclui uma demonstração de portas executada no navegador; ela é didática e não substitui o motor C17 do desktop.

## Documentação

- [Escopo e critérios de aceite](docs/PRODUCT-SCOPE.md)
- [Arquitetura do simulador](docs/architecture/digital-logic-simulator.md)
- [Formato de projetos JSON v1](docs/architecture/project-format-v1.md)
- [ADR — estado de D flip-flop](docs/architecture/adr/0003-dff-state-transition.md)
- [Roadmap](docs/ROADMAP.md)
- [Build e instalação Linux](docs/packaging/linux.md)
- [Modelo de ameaças](docs/security/threat-model.md)
- [Plano de releases](docs/RELEASE-PLAN.md)
- [Versionamento, tags e canais de atualização](docs/VERSIONING-AND-TAGS.md)
- [Checklist de release](docs/RELEASE-CHECKLIST.md)
- [Arquitetura CI/CD e gates de produção](docs/CI-CD.md)
- [Auditoria de proveniência e relicenciamento](docs/legal/RELICENSING-AUDIT.md)
- [Template de notas de release](docs/RELEASE-TEMPLATE.md)
- [Tutoriais e referências](docs/tutorials/README.md)
- [Testes e validação](docs/testing/README.md)
- [Checklist de exportação Web/Tauri](docs/testing/export-smoke.md)
- [Auditoria do motor C17 — 10/12/2026](docs/audit/2026-12-10-simulator-core-review.md)
- [Auditorias](docs/audit/)
- [Relatório de entrega — 12/12/2026](docs/reports/2026-12-12-delivery-status.md)
- [Relatório de licenciamento, exportação e build desktop](docs/reports/2026-12-12-license-export-desktop-report.md)
- [Relatório anterior — 10/12/2026](docs/reports/2026-12-10-delivery-status.md)
- [Como contribuir](CONTRIBUTING.md)
- [Histórico de alterações](CHANGELOG.md)

## Código legado preservado

A primeira versão do BinLab continha ferramentas de conversão numérica, CLI/GUI Python, leitor estático de artefatos e uma fundação Web. Esses componentes não definem mais o produto ativo. Foram movidos para [archive/legacy-python](archive/legacy-python/) e os ativos visuais antigos para `archive/legacy-assets/`; não são dependências do simulador. O histórico Git original também permanece disponível.

## Licença e autoria

Código sob licença Apache-2.0 — consulte [LICENSE](LICENSE) e [docs/legal/LICENSING.md](docs/legal/LICENSING.md). Ativos de marca têm licença própria descrita em [branding/README.md](branding/README.md).
