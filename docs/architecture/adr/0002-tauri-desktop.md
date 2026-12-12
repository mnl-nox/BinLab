# ADR 0002 — Shell desktop Linux com Tauri 2

- **Status:** aceito como direção de implementação; protótipo de integração pendente.
- **Data:** 2026-12-10.

## Contexto

A interface ativa já usa React/TypeScript. O produto exige instalação desktop em distribuições Linux comuns e o motor de simulação precisa continuar sendo uma biblioteca C17 independente. Reescrever a interface em outro toolkit agora duplicaria esforço sem benefício demonstrado.

## Decisão

Adotar Tauri 2 como shell desktop para reutilizar a UI React. O processo Rust será um adaptador pequeno e restrito, responsável pelo lifecycle do app, integração com sistema operacional e chamada da API C. O motor C será compilado como biblioteca estática dentro do aplicativo; a UI não terá acesso direto a ponteiros nem à memória do motor.

A decisão é condicional ao protótipo de build e integração. Se os requisitos de WebKitGTK, segurança ou distribuição impedirem a experiência de instalação desejada, o ADR deverá ser reaberto antes do release.

## Distribuição Linux

1. **Flatpak:** formato primário a validar para reduzir dependência das bibliotecas do host e cobrir diferentes distribuições com runtime controlado.
2. **DEB:** formato secundário para Debian/Ubuntu que forneçam WebKitGTK 4.1.
3. **RPM:** formato secundário para Fedora e sistemas compatíveis com WebKitGTK 4.1.
4. **AppImage:** não é compromisso inicial; só será publicado após comprovar o comportamento das dependências WebKitGTK no host.

Tauri 2 exige dependências Linux, incluindo WebKitGTK 4.1 e bibliotecas GTK; a documentação oficial lista pacotes distintos para Debian, Arch e Fedora. A documentação do bundler alerta que o build precisa usar uma base antiga o suficiente para o público-alvo, mas que ainda forneça WebKitGTK 4.1. Debian 12 e Ubuntu 22.04 são exemplos de baselines adequadas.

Flatpak é escolhido como formato primário porque runtime estável pode fornecer dependências compartilhadas entre distribuições. O manifesto deve declarar permissões mínimas, acesso a arquivos por portal e nenhuma rede se o simulador não precisar dela.

## Fronteira Rust/C

- O adaptador Rust chama apenas funções documentadas do header público.
- IDs e valores são copiados para tipos Rust; ponteiros não escapam da chamada.
- A UI usa comandos Tauri tipados e recebe DTOs/snapshots.
- Não expor comandos genéricos de shell ou filesystem.
- CMake permanece o caminho de build/teste independente do motor; a compilação integrada ao Cargo deve usar flags equivalentes e ser testada no CI.

## Requisitos de aceitação do protótipo

- Build Tauri 2 em Ubuntu 22.04 e Fedora atual.
- Link do motor C com testes de contrato e sanitizers no CI.
- Execução local sem servidor remoto.
- Abertura, criação, edição e salvamento de um projeto de circuito.
- Permissões Tauri revisadas; filesystem via diálogo/portal, não acesso irrestrito.
- Pacote Flatpak instalável em pelo menos duas distribuições com Flatpak.
- Pacotes DEB/RPM instalados em ambientes limpos representativos.
- Inventário de dependências, checksums e SBOM no release.

## Referências oficiais

- Tauri 2 — [Linux prerequisites](https://v2.tauri.app/start/prerequisites/).
- Tauri 2 — [Debian packaging and compatibility notes](https://v2.tauri.app/distribute/debian/).
- GNOME Developer Documentation — [Flatpak](https://developer.gnome.org/documentation/introduction/flatpak.html).
- Flatpak — [Available runtimes](https://docs.flatpak.org/en/latest/available-runtimes.html).

## Consequências e riscos

Tauri mantém a UI existente e permite integração nativa, mas introduz Rust, WebKitGTK e toolchain desktop. Flatpak reduz a variação do runtime do host, porém exige manifesto, permissões e revisão de sandbox. Nenhum formato será declarado suportado antes de instalação e smoke test em ambiente limpo.
