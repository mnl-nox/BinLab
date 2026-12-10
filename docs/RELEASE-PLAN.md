# Plano de releases — BinLab Digital Logic Simulator

## Política

O simulador começa uma linha de versões própria. A versão legada 0.3.2 não será reutilizada nem promovida como versão do novo produto. Seguir Semantic Versioning:

- **MAJOR:** incompatibilidade de schema, ABI pública ou comportamento lógico.
- **MINOR:** novos componentes, recursos ou formatos compatíveis.
- **PATCH:** correções sem alteração incompatível de contrato.

## Marcos planejados

| Versão | Marco | Critérios |
|---|---|---|
| 0.1.0-alpha | Circuitos combinacionais | Motor C17 integrado, editor de circuitos, portas, fios, validação, persistência inicial e testes de referência |
| 0.2.0-beta | Circuitos sequenciais | Latches, flip-flops, registradores, clock, stepping, timing diagrams e animações sincronizadas |
| 0.3.0-beta | Bancada didática completa | Somadores, mux/demux, decodificadores, ALU introdutória, tutoriais e import/export versionado |
| 1.0.0 | Release estável desktop Linux | Auditoria concluída, fuzzing, benchmarks, acessibilidade, Tauri host, Flatpak/DEB/RPM validados, documentação e SBOM |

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
- DEB e RPM para sistemas compatíveis.
- AppImage apenas se a dependência WebKitGTK puder ser validada de ponta a ponta.
- Checksums SHA-256, SBOM e metadados de proveniência.
- Notas de release e instruções de atualização/desinstalação.

## Estado atual

Nenhuma versão do simulador está pronta para publicação. O pipeline de release da geração Python/Tkinter foi removido para impedir publicação incorreta. Um novo workflow de release será criado depois que o build desktop e os critérios da versão 0.1.0-alpha estiverem implementados e testados.
