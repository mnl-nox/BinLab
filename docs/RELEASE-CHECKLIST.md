# Checklist de release — BinLab Digital Logic Simulator

Este checklist é um bloqueio operacional. Um item só pode ser marcado após evidência reproduzível anexada ao PR/release.

## 1. Produto e semântica

- [ ] Portas AND, OR, NOT, NAND, NOR, XOR e XNOR com tabela verdade testada.
- [ ] Semântica LOW/HIGH/UNKNOWN documentada e testada.
- [ ] Latches SR/D e flip-flops D/JK/T com comportamento e entradas assíncronas especificados.
- [ ] Registradores e contadores construídos a partir de componentes testados.
- [ ] Clock configurável; bordas e reset definidos.
- [ ] Event scheduler determinístico, com limite de eventos e prevenção de loops de delta.
- [ ] Atrasos de propagação claramente separados de animação visual.
- [ ] Timing diagrams reproduzíveis.
- [ ] Half adder, full adder, mux, demux, decoder e ALU de referência.
- [ ] Editor com seleção, movimento, snap, conexão, desfazer/refazer e teclado.
- [ ] Projetos versionados com schema, validação, import/export e migração.
- [ ] Tutoriais e exemplos executam com os resultados documentados.

## 2. Segurança e robustez

- [ ] Validação integral na ABI e nos limites de UI/importação.
- [ ] Fuzzing prolongado para engine, parser e migrações.
- [ ] ASan/UBSan e warnings estritos em build Debug.
- [ ] Testes de propriedade e regressão dos circuitos de referência.
- [ ] Testes de limite, memória, arquivo truncado e arquivo malicioso.
- [ ] Revisão de permissões Tauri/CSP e ausência de execução arbitrária.
- [ ] Revisão independente e triagem de findings.

## 3. Distribuição

- [ ] Build Release reproduzível em runner limpo.
- [ ] DEB instalado, iniciado, atualizado e removido em Debian/Ubuntu suportados.
- [ ] RPM instalado, iniciado, atualizado e removido em Fedora suportado.
- [ ] AppImage iniciado em ambiente compatível, incluindo WebKitGTK.
- [ ] Pacman produzido por makepkg em ambiente Arch e instalado/removido.
- [ ] Flatpak construído, instalado, iniciado e removido com permissões mínimas.
- [ ] Desktop entry, ícone, MIME, diretórios e atualização verificados.
- [ ] Matriz de compatibilidade publicada; formatos não testados não são anunciados como suportados.

## 4. Open source e supply chain

- [ ] Apache-2.0 acompanha o código e avisos de terceiros.
- [ ] Arquivos NOTICE e inventário de licenças de terceiros revisados.
- [ ] Licenças de dependências npm e Cargo inventariadas.
- [ ] Ativos de marca mantêm aviso CC BY 4.0 separado.
- [ ] SBOM CycloneDX ou SPDX completa e revisada.
- [ ] Proveniência dos builds anexada.
- [ ] SHA-256 de todos os artefatos.
- [ ] Assinatura e procedimento de verificação documentados.
- [ ] CHANGELOG, notas, versão e schema compatíveis.
- [ ] Variável BINLAB_RELEASE_APPROVED e secrets GPG configurados somente após aprovação formal.
- [ ] Notas de release específicas em docs/releases/sim-vVERSION.md, sem placeholders.
- [ ] Release tag anotada e criada a partir de commit aprovado.
- [ ] Instruções de instalação, atualização, remoção e rollback publicadas.

## 5. Site e documentação

- [ ] Páginas do produto, documentação, download e privacidade validadas.
- [ ] Links locais, anchors, assets e sitemap verificados.
- [ ] Layout mobile, teclado, contraste e reduced motion verificados.
- [ ] Recursos disponíveis e planejados rotulados corretamente.
- [ ] Links de release apontam para a versão publicada, não para artefatos temporários de CI.

## Critério final

A primeira versão 0.1.0-alpha.1 só pode ser publicada quando todos os itens aplicáveis ao escopo alpha forem aprovados e os limites conhecidos estiverem declarados. A versão 1.0.0 exige todos os gates de estabilidade, distribuição e supply chain acima. Nenhum checkbox é aprovado apenas por existir configuração ou documentação.
