# BinLab Desktop Host

Shell desktop inicial em Tauri 2, mantendo a interface React e ligando o motor C17 por meio de uma ABI C chamada pelo processo Rust.

## Estado

Este é um scaffold de integração, não um instalador pronto para usuário final. O comando `engine_abi_version` valida o link do host com a biblioteca C. O editor visual, persistência, comandos de simulação, permissões de arquivo e packaging ainda precisam ser implementados.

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
npm install
npm run build
cd ../desktop/src-tauri
cargo test
```

Instale o Tauri CLI 2 uma vez (`cargo install tauri-cli --version '^2'`). Para executar em desenvolvimento, rode `cargo tauri dev` a partir de `apps/desktop/src-tauri`. Para build desktop, use `cargo tauri build` após ativar e validar o bundler.

## Integração C

O `build.rs` compila `engine/src/logic.c` como biblioteca estática. A camada Rust expõe apenas uma chamada de versão no scaffold inicial. Não são expostos ponteiros, buffers arbitrários, shell ou acesso irrestrito ao filesystem.

## Empacotamento

O bundler está deliberadamente desativado (`bundle.active=false`) até que o aplicativo tenha lifecycle, permissões, ícones e smoke tests concluídos. A direção registrada no ADR é Flatpak primário e DEB/RPM secundários; AppImage só será considerado após validação de dependências WebKitGTK.
