# Plano de releases — BinLab Digital Logic Simulator

## Política

O simulador começa uma linha de versões própria. A versão legada 0.3.2 não será reutilizada nem promovida como versão do novo produto. Seguir Semantic Versioning:

- **MAJOR:** incompatibilidade de schema, ABI pública ou comportamento lógico.
- **MINOR:** novos componentes, recursos ou formatos compatíveis.
- **PATCH:** correções sem alteração incompatível de contrato.

## Marcos planejados

| Versão | Marco | Critérios |
|---|---|---|
| 0.1.0-alpha.1 | Primeiro entregável funcional completo | Portas, editor de grafos, combinacional e sequencial, somadores, mux/demux, decodificadores, ALU introdutória, clock, timing diagrams, animações, tutoriais e persistência/import/export |
| 0.2.0-beta | Feature freeze e validação de distribuição | Testes de referência, acessibilidade, benchmarks, fuzzing prolongado, Tauri host, Flatpak/DEB/RPM/AppImage/Pacman validados em ambientes limpos |
| 1.0.0 | Release estável desktop Linux | Auditoria independente, SBOM/proveniência, assinatura, checksums, documentação de instalação/atualização/rollback e matriz de compatibilidade |

Esses marcos não são tags nem releases publicadas. Escopo pode mudar por ADR e evidência de testes.

## Tags e canais de atualização

A convenção completa está em [VERSIONING-AND-TAGS.md](VERSIONING-AND-TAGS.md). Cada release cria uma tag de versão imutável `sim-vVERSION`. Ao concluir a publicação, o workflow move somente um alias de canal: `sim-alpha`, `sim-beta`, `sim-rc` ou `sim-latest` (este último apenas para versões estáveis). Os aliases são ponteiros móveis; nunca devem ser usados como evidência histórica de uma versão específica. Tags antigas da geração anterior permanecem preservadas e não são reapontadas.

## Pipeline de publicação

O workflow `.github/workflows/release.yml` foi preparado, mas permanece bloqueado por padrão. Ele só executa se o operador disparar manualmente em `main`, marcar `publish=true` e a variável de repositório `BINLAB_RELEASE_APPROVED` estiver definida como `true`. A etapa de assinatura exige os secrets `BINLAB_GPG_PRIVATE_KEY` (chave privada ASCII-armored) e `BINLAB_GPG_PASSPHRASE`. O workflow valida versão consistente, CI funcional, engine, fuzz smoke, bundles e metadados, gera SBOM/checksums, assina os artefatos e publica tags `sim-vVERSION`. Também exige notas revisadas em `docs/releases/sim-vVERSION.md`. Não configure a variável de aprovação até que o checklist esteja concluído.


1. Congelar escopo e atualizar CHANGELOG.
2. Executar CI em branch protegida.
3. Validar CMake Release e Debug + ASan/UBSan.
4. Executar fuzz smoke e benchmarks de regressão.
5. Build Tauri em ambiente limpo.
6. Instalar e executar pacotes em cada distribuição declarada.
7. Gerar SBOM SPDX ou CycloneDX e proveniência de build.
8. Gerar SHA-256 para todos os artefatos.
9. Assinar artefatos quando a infraestrutura de assinatura estiver configurada.
10. Criar tag anotada e release com notas, limitações e matriz de compatibilidade.
11. Manter rollback e correção de segurança documentados.

## Artefatos previstos

- Código-fonte versionado e arquivo source.
- Flatpak como formato principal.
- DEB, RPM e Pacman para sistemas compatíveis.
- AppImage apenas se a dependência WebKitGTK puder ser validada de ponta a ponta.
- Checksums SHA-256, SBOM e metadados de proveniência.
- Notas de release e instruções de atualização/desinstalação.

## Estado atual — 2026-12-12

- A linha de versões do simulador está separada da versão legada 0.3.2.
- O PR #26 foi integrado à `main`; PRs #27, #28 e #31 também foram integrados para manutenção de dependências.
- A execução mais recente do CI em `main` passou nos jobs C17, fuzz smoke, validação do site e testes Python arquivados, mas falhou na instalação de dependências Web (`npm ci`). O job Tauri falhou na etapa de build Web e não executou testes Rust nem geração de pacotes. Oito PRs Dependabot permanecem abertos com falhas/cancelamentos de CI; não mesclar até a causa ser corrigida e as verificações relevantes passarem.
- O host desktop Tauri/Rust executa o motor C17 pela ABI e os testes de XOR/múltiplos drivers passam.
- CI gerou DEB, RPM, AppImage e pacote-fonte Pacman em Ubuntu 22.04 x86_64. A primeira validação falhou por uma checagem incorreta do conteúdo Pacman. A checagem atual valida a integridade/listagem do tarball de payload e os campos essenciais de PKGBUILD/.SRCINFO como arquivos adjacentes; `.PKGINFO` só é produzido após makepkg. A execução CI mais recente ainda precisa confirmar o ajuste.
- Flatpak tem manifesto GNOME 51 e script de build, mas ainda não foi instalado/testado em ambiente limpo.
- O site institucional foi expandido para páginas de produto, documentação, downloads, privacidade e 404, com demo didática, SEO e sitemap.
- A versão dos artefatos foi alinhada a 0.1.0-alpha.1 para não produzir builds com aparência de release estável.
- O editor agora possui reposicionamento por arraste com snap de 10 px, undo/redo, salvamento local e import/export JSON v1 com validação defensiva. Migrações de schema e fuzzing do parser ainda faltam.
- Uma API isolada de D flip-flop por borda positiva, reset assíncrono ativo em HIGH e laboratório visual C17 já existem; não há ainda integração de estado sequencial ao grafo.
- Templates executáveis e testados de half adder, full adder, MUX 2:1 e decoder 2:4 estão disponíveis. Demux e ALU introdutória ainda faltam.
- O primeiro entregável funcional ainda está incompleto: latches, registradores, integração sequencial ao grafo, clock, temporização real e timing diagrams.
- Fuzzing prolongado, auditoria independente, SBOM/proveniência, assinatura e instalação em matriz de distribuições permanecem pendentes.

**Status de publicação: NO-GO para release público 0.1.0-alpha.1 e 1.0.0.** Builds de CI são artefatos de validação, não pacotes suportados. O workflow de publicação deve ser habilitado apenas após todos os critérios do primeiro entregável e gates de segurança/distribuição serem aprovados. A versão legada 0.3.2 não deve ser reutilizada.
