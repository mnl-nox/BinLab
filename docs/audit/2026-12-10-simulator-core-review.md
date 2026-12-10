# Revisão técnica — motor de lógica C17 — 2026-12-10

## Escopo

Revisão estática do primeiro protótipo do motor C17 em `engine/include/binlab/logic.h`, `engine/src/logic.c`, `engine/tests/test_logic.c` e `engine/CMakeLists.txt`. O escopo inclui avaliação de portas, validação do grafo combinacional, ciclo de build e limites atuais.

Esta revisão não é auditoria independente, análise formal, fuzzing de longo prazo nem certificação de segurança.

## Controles implementados

- API C com versão ABI e códigos de status explícitos.
- Valores LOW, HIGH e UNKNOWN.
- Validação de tipos, aridade, valores, IDs, referências, pinos e múltiplos drivers.
- Limites de 4.096 componentes, 16.384 fios e 8 entradas por componente.
- Índice de IDs ordenado e busca binária para referências.
- Listas de adjacência para percorrer apenas conexões relacionadas ao componente.
- Ordenação topológica antes da avaliação; ciclos são rejeitados.
- Falhas de validação estrutural não devem alterar os valores de saída existentes.
- Alocações temporárias verificadas e liberadas em caminho comum de saída.
- Build C17 com warnings estritos e opção ASan/UBSan.
- Testes para tabelas verdade, UNKNOWN, aridade, grafo, ciclo, múltiplos drivers, IDs duplicados e validação transacional.

## Achados e riscos remanescentes

### BL-CORE-001 — Ausência de modelo sequencial e temporal

- **Severidade:** bloqueador funcional para release completa.
- **Estado:** aberto por escopo.
- **Impacto:** o motor atual é combinacional; não simula latch, flip-flop, registrador, clock, atraso ou setup/hold.
- **Ação:** implementar estado sequencial e semântica de borda em fase isolada, com atualização simultânea e testes temporais.

### BL-CORE-002 — Integração C/UI parcial

- **Severidade:** bloqueador funcional para release completa.
- **Estado:** parcialmente mitigado.
- **Impacto:** a bancada desktop chama o motor C17 por um comando Tauri tipado para simular uma porta isolada. O navegador continua em prévia local e o editor de grafos ainda não envia circuitos completos ao motor.
- **Ação:** concluir o editor, DTOs versionados, lifecycle de sessão e snapshots; remover a lógica duplicada da UI quando a integração Web/Desktop estiver validada.

### BL-CORE-003 — Fuzzing prolongado e benchmark ainda pendentes

- **Severidade:** médio.
- **Estado:** parcialmente mitigado.
- **Impacto:** o harness libFuzzer e o smoke de 10 s exercitam entradas inválidas, mas não cobrem sessões longas, corpus persistente ou medição de limites máximos.
- **Ação:** ampliar corpus, agendar fuzzing prolongado, manter crashes minimizados como regressões e executar benchmarks com grafos esparsos/densos.

### BL-CORE-004 — Formato de projeto e parser ainda não definidos

- **Severidade:** médio.
- **Estado:** aberto por escopo.
- **Impacto:** não há persistência nem superfície de importação no protótipo; portanto, não existe ainda schema de projeto para endurecer.
- **Ação:** definir schema versionado, parser limitado, validação de IDs e migrações antes de habilitar import/export.

## Resultado de CI

- O motor C17 com índice de IDs, listas de adjacência e testes transacionais compilou e passou no job C17 com ASan/UBSan.
- Execução GitHub Actions `48573912278` (commit `ea75687cd21554dfe7df39bc7a0a58551c214c9f`): C17, testes/build Web, validação HTML/referências locais do site e regressão Python 3.8/3.13 concluídos com sucesso.
- Execução `48578503450` (commit `945c0070cbed992208333a8c12c1fc920844dea2`): host Tauri, testes Rust e simulação XOR/múltiplos drivers através da ABI C passaram; lockfiles npm/Cargo foram gerados e versionados.
- Execução `48579510965` (commit `a43abe26554db1773d76040b3e5363760ef2344f`): job C17 libFuzzer smoke (10 s) compilou e passou; C17, Web, site e regressão Python também passaram. O job desktop ainda estava em andamento no momento desta revisão.
- A UI tem bancada de uma porta e animação básica de fluxo de sinal; ainda não há editor de grafos completo, sequencial ou debugger visual.

## Conclusão

O núcleo combinacional inicial apresenta separação adequada entre API e implementação, validação estrutural, limites explícitos e cobertura de testes básica. Ainda não está pronto para produção ou release estável. Os bloqueadores funcionais e de segurança acima devem ser encerrados com evidência verificável, não apenas documentação.
