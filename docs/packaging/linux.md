# Linux — compilação, instalação e distribuição

## Estado de suporte

O BinLab está em pré-release. Os formatos abaixo são alvos de empacotamento; nenhum deles deve ser anunciado como distribuição estável antes de os testes de instalação, inicialização, atualização e remoção passarem em ambientes limpos.

| Distribuição / família | Formato planejado | Arquitetura | Estado |
|---|---|---:|---|
| Debian 12+, Ubuntu 22.04+, Linux Mint, Pop!_OS, Parrot OS | DEB | x86_64 | Geração implementada; instalação limpa em CI em validação |
| Fedora 44 | RPM | x86_64 | Geração implementada; instalação limpa em CI em validação |
| RHEL, Rocky, AlmaLinux, openSUSE | RPM | x86_64 | Formato compatível em princípio; sem certificação por distro |
| Arch Linux e derivados | PKGBUILD/AUR | x86_64 | Bundle-fonte gerado; não é um pacote Pacman binário |
| Distribuições Linux variadas | AppImage | x86_64 | Geração implementada; depende de bibliotecas WebKitGTK do host |
| Distribuições com Flatpak | Flatpak local | x86_64 | Manifesto e build local; sem publicação no Flathub |
| Snap | — | — | Não implementado; sem publicação na Snap Store |
| ARM64/aarch64 | — | — | Não há build oficial |

O BinLab usa Tauri 2 e WebKitGTK 4.1 no Linux. AppImage não significa que todas as dependências gráficas estejam incluídas; o host ainda precisa fornecer a pilha WebKitGTK compatível.

## Downloads oficiais

A página canônica de distribuição será [GitHub Releases](https://github.com/mnl-nox/BinLab/releases). Ainda não há release estável publicada. Quando os assets estiverem publicados, estes nomes serão usados:

- [AppImage x86_64](https://github.com/mnl-nox/BinLab/releases/latest/download/BinLab-linux-x86_64.AppImage)
- [DEB amd64](https://github.com/mnl-nox/BinLab/releases/latest/download/BinLab-linux-amd64.deb)
- [RPM x86_64](https://github.com/mnl-nox/BinLab/releases/latest/download/BinLab-linux-x86_64.rpm)

Não use links de release antes da publicação do respectivo asset.

## Instalação de pacote pré-compilado

### Debian, Ubuntu, Mint, Pop!_OS e Parrot

Baixe o DEB pela página de releases ou use o link direto após a publicação:

```bash
wget -O BinLab-linux-amd64.deb \
  https://github.com/mnl-nox/BinLab/releases/latest/download/BinLab-linux-amd64.deb
sudo apt-get install ./BinLab-linux-amd64.deb
```

Também é possível usar `sudo apt install ./BinLab-linux-amd64.deb`. O caminho `./` informa ao APT que o alvo é um arquivo local.

**Não existe repositório APT próprio neste momento.** Portanto, `sudo apt install binlab` sem fornecer um DEB local não funcionará. Não adicione fontes APT não oficiais.

Para remover, quando instalado pelo pacote DEB:

```bash
sudo apt remove bin-lab
```

O identificador do pacote é verificado pelo artefato DEB gerado; confirme com `dpkg-deb -f BinLab-linux-amd64.deb Package` se o nome mudar em uma versão futura.

### Fedora

```bash
wget -O BinLab-linux-x86_64.rpm \
  https://github.com/mnl-nox/BinLab/releases/latest/download/BinLab-linux-x86_64.rpm
sudo dnf install ./BinLab-linux-x86_64.rpm
```

Para remover, consulte o nome real do pacote com `rpm -qp --queryformat '%{NAME}\\n' BinLab-linux-x86_64.rpm` e passe-o a `sudo dnf remove`.

### RHEL, Rocky Linux, AlmaLinux e openSUSE

O formato RPM é gerado, mas a instalação ainda não foi certificada em todas essas distribuições. Dependências WebKitGTK, GTK e AppIndicator variam entre versões e repositórios. Não interprete a existência de um RPM como suporte oficial. Consulte os pré-requisitos da sua versão e valide em VM antes de instalar em uma estação de trabalho.

### Arch Linux e derivados

O alvo Tauri gera um bundle-fonte AUR contendo `PKGBUILD` e `.SRCINFO`, não um `.pkg.tar.zst` pronto. Extraia o bundle, inspecione o PKGBUILD e compile:

```bash
tar -xzf BinLab-*-x86_64.tar.gz
cd <diretorio-extraido>
less PKGBUILD
makepkg -si
```

Só instale depois de revisar as fontes, checksums, dependências e comandos do PKGBUILD.

### AppImage

```bash
chmod +x BinLab-linux-x86_64.AppImage
./BinLab-linux-x86_64.AppImage
```

O AppImage atual não elimina a dependência de WebKitGTK 4.1. Se a aplicação não iniciar, valide a disponibilidade das bibliotecas de runtime exigidas pelo Tauri e consulte os logs do sistema. Não execute o AppImage como root.

### Flatpak — instalação local

O projeto contém manifesto Flatpak e script de build, mas não está publicado no Flathub. Em um host Debian/Ubuntu compatível:

```bash
sudo apt install flatpak flatpak-builder
flatpak remote-add --user --if-not-exists flathub \
  https://flathub.org/repo/flathub.flatpakrepo
flatpak install --user flathub org.gnome.Platform//51 org.gnome.Sdk//51

# Primeiro compile o binário desktop.
bash scripts/build-linux.sh deb

# Gere e instale o bundle local.
bash scripts/build-flatpak.sh
flatpak install --user build/flatpak/BinLab.flatpak
```

Para executar:

```bash
flatpak run org.binlab.simulator
```

Para remover:

```bash
flatpak uninstall --user org.binlab.simulator
```

A disponibilidade do runtime GNOME 51 depende do remote configurado. O manifesto usa permissões de display/IPC e GPU; revise o manifesto antes de redistribuir.

### Snap

Não existe `snapcraft.yaml`, pacote Snap ou publicação na Snap Store. Portanto, não há comando de instalação válido para BinLab via `snap install`. A implementação Snap exige definir confinamento, plugs, bibliotecas GTK/WebKit, canais e uma pipeline de build/teste; será adicionada somente após testes em ambiente Snapcraft.

## Compilação a partir do código-fonte

### Debian, Ubuntu e Parrot

No diretório raiz do repositório:

```bash
bash scripts/install-debian-build-deps.sh
```

O script instala dependências de sistema via APT. Ele não instala Node.js nem Rust. Instale Node.js 22 e Rust stable pelas instruções oficiais:

- [Node.js — downloads](https://nodejs.org/en/download)
- [Rust — rustup](https://www.rust-lang.org/tools/install)
- [Tauri — pré-requisitos Linux](https://v2.tauri.app/start/prerequisites/)

Valide o ambiente:

```bash
bash scripts/build-linux.sh check
```

Compile um formato:

```bash
bash scripts/build-linux.sh deb
bash scripts/build-linux.sh rpm
bash scripts/build-linux.sh appimage
bash scripts/build-linux.sh pacman
```

Ou compile todos os alvos configurados:

```bash
bash scripts/build-linux.sh all
```

Os artefatos ficam em `apps/desktop/src-tauri/target/release/bundle/`, organizados em `deb/`, `rpm/`, `appimage/` e `pacman/`.

### Fedora, Arch e openSUSE

Instale os pré-requisitos nativos equivalentes à sua distribuição, incluindo compilador C/C++, CMake, pkg-config, bibliotecas GTK/WebKitGTK 4.1, OpenSSL e ferramentas de empacotamento. Use a documentação oficial do Tauri para os nomes exatos dos pacotes da versão da distro:

- [Tauri — Linux prerequisites](https://v2.tauri.app/start/prerequisites/)

O helper `install-debian-build-deps.sh` é exclusivo para APT e não deve ser executado em Fedora, Arch ou openSUSE.

## Validação de pacotes antes de distribuir

1. Inspecione metadados e dependências: `dpkg-deb -I arquivo.deb`, `rpm -qip arquivo.rpm`.
2. Instale em VM/container limpo da versão exata da distro.
3. Inicie em sessão gráfica de usuário normal.
4. Verifique menu de aplicativos, ícone, permissões, IPC e simulação C17.
5. Verifique atualização sobre a versão anterior e remoção limpa.
6. Gere SHA-256, SBOM CycloneDX e proveniência do mesmo commit.
7. Registre distro, versão, arquitetura, desktop environment e resultado.

O CI atual cobre x86_64 e pretende testar instalação limpa de DEB em Ubuntu 22.04 e RPM em Fedora 44. Isso não certifica outras versões, desktops gráficos, ARM64 ou hardware específico.

## Referências oficiais

- [Tauri — Linux prerequisites](https://v2.tauri.app/start/prerequisites/)
- [Tauri — distribution and bundle workflow](https://v2.tauri.app/distribute/)
- [Tauri — AppImage](https://v2.tauri.app/distribute/appimage/)
- [Tauri — Flatpak](https://v2.tauri.app/distribute/flatpak/)
- [Flatpak — available runtimes](https://docs.flatpak.org/en/latest/available-runtimes.html)
- [Debian — apt-get](https://manpages.debian.org/apt/apt-get.8.en.html)
- [Fedora — DNF](https://docs.fedoraproject.org/en-US/quick-docs/dnf/)
- [Arch Linux — makepkg](https://wiki.archlinux.org/title/Makepkg)

## Gate de release

A release permanece bloqueada até: CI verde no commit candidato, instalação/execução verificadas, revisão de direitos e licenças de terceiros, SBOM revisada, checksums/proveniência e assinatura validados. Gerar um pacote não é o mesmo que publicar uma versão estável.
