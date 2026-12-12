# BinLab Desktop Host

Shell desktop inicial em Tauri 2, mantendo a interface React e ligando o motor C17 por meio de uma ABI C chamada pelo processo Rust.

## Estado

Este é um scaffold de integração, não um instalador pronto para usuário final. Os comandos `engine_abi_version` e `simulate_combinational` validam o link do host com a biblioteca C e permitem que a bancada de uma porta lógica execute o caso selecionado no motor nativo. O editor visual de grafos combinacionais já envia circuitos completos ao motor nativo. Persistência, comandos de arquivo, lógica sequencial, temporização, permissões de arquivo e instaladores ainda precisam ser implementados.

## Requisitos de desenvolvimento Linux

Tauri 2 utiliza WebKitGTK 4.1 no Linux. A documentação oficial lista pacotes diferentes por distribuição. Para Debian/Ubuntu:

```bash
sudo apt update
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \
  libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
```

Instale Rust stable e Node.js 22. Em seguida:

```bash
cd apps/web
npm ci
npm run build
cd ../desktop/src-tauri
cargo test
```

Instale o Tauri CLI 2 uma vez (`cargo install tauri-cli --version '^2'`). Para executar em desenvolvimento, rode `cargo tauri dev` a partir de `apps/desktop/src-tauri`. Para build desktop, use `cargo tauri build` após ativar e validar o bundler.

## Integração C

O `build.rs` compila `engine/src/logic.c` como biblioteca estática. A camada Rust expõe DTOs tipados, valida limites e converte os dados para estruturas `repr(C)`. A ABI valida os tamanhos das estruturas em tempo de compilação. Não são expostos ponteiros à UI, buffers arbitrários, shell ou acesso irrestrito ao filesystem.

## Empacotamento

O bundler está deliberadamente desativado (`bundle.active=false`) até que o build do binário, lifecycle, permissões, ícones e smoke tests estejam validados. A direção registrada no ADR é Flatpak primário e DEB/RPM secundários; AppImage só será considerado após validação de dependências WebKitGTK.
