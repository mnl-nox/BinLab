# Plano de releases — BinLab Digital Logic Simulator

## Política

O simulador começa uma linha de versões própria. A versão legada 0.3.2 não será reutilizada nem promovida como versão do novo produto. Seguir Semantic Versioning:

- **MAJOR:** incompatibilidade de schema, ABI pública ou comportamento lógico.
- **MINOR:** novos componentes, recursos ou formatos compatíveis.
- **PATCH:** correções sem alteração incompatível de contrato.

## Marcos planejados

| Versão | Marco | Critérios |
|---|---|---|
| 0.1.0-alpha | Primeiro entregável funcional completo | Portas, editor de grafos, combinacional e sequencial, somadores, mux/demux, decodificadores, ALU introdutória, clock, timing diagrams, animações, tutoriais e persistência/import/export |
| 0.2.0-beta | Feature freeze e validação de distribuição | Testes de referência, acessibilidade, benchmarks, fuzzing prolongado, Tauri host, Flatpak/DEB/RPM/AppImage/Pacman validados em ambientes limpos |
| 1.0.0 | Release estável desktop Linux | Auditoria independente, SBOM/proveniência, assinatura, checksums, documentação de instalação/atualização/rollback e matriz de compatibilidade |

Esses marcos não são tags nem releases publicadas. Escopo pode mudar por ADR e evidência de testes.

## Pipeline de publicação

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

## Estado atual

Nenhuma versão do simulador está pronta para publicação. O pipeline de release da geração Python/Tkinter foi removido para impedir publicação incorreta. O primeiro release público só será criado quando todo o primeiro entregável funcional estiver concluído; até lá, os builds são de validação interna. O workflow de release será criado após aprovação dos critérios de 0.1.0-alpha.
