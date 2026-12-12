# Threat model — BinLab Digital Logic Simulator

## Escopo

Este modelo cobre o simulador de circuitos digitais local-first: motor C17, fronteira de integração, UI, projetos serializados, armazenamento local e pipeline de distribuição. Não descreve mais a arquitetura do antigo leitor de artefatos Python.

## Ativos

- Integridade do processo e do motor C.
- Projetos locais e dados de circuitos do usuário.
- Disponibilidade do simulador e integridade dos resultados.
- Integridade dos binários, dependências e metadados de release.

## Fronteiras de confiança

1. Arquivo de projeto importado → parser de projeto.
2. UI TypeScript → adaptador nativo/WASM.
3. Adaptador → ABI pública C.
4. Ferramentas de build e dependências → artefatos instaláveis.
5. Site e documentação → links externos de referência.

## Ameaças e controles

| Ameaça | Cenário | Controle requerido |
|---|---|---|
| Corrupção de memória | Ponteiro, contagem ou índice inválido chega à ABI | Validação integral, ownership explícito, ASan/UBSan |
| DoS por grafo | Projeto contém milhares de componentes, fios ou ciclos | Limites rígidos, algoritmo iterativo e orçamento de eventos |
| Grafo malformado | IDs duplicados, referências inexistentes ou pinos inválidos | Validação estrutural antes da avaliação |
| Resultado incorreto | Ordem não determinística ou estado sequencial aplicado parcialmente | Semântica formal, ordenação estável e atualização simultânea |
| Multiple-driver | Dois componentes dirigem a mesma entrada | Rejeição com diagnóstico explícito |
| Parser hostil | Projeto serializado contém payload excessivo, campos inválidos ou referências forjadas | JSON v1, limite de 1 MiB, limite de componentes/fios, validação de IDs, tipos, posições, pinos e drivers |
| Execução arbitrária | Projeto tenta embutir scripts ou macros | Formato declarativo; nenhum executor de conteúdo |
| Supply chain | Dependência ou ação CI comprometida | Dependências controladas, SHA fixo, permissões mínimas, SBOM |
| Pacote adulterado | Binário alterado em espelho ou transporte | SHA-256, proveniência e assinatura quando disponível |

## Controles já presentes no protótipo C

- API usa enumerações e status codes explícitos.
- Limites iniciais: 4.096 componentes, 16.384 fios e 8 entradas por componente.
- Validação de IDs duplicados, referências, pinos e múltiplos drivers.
- Avaliação combinacional topológica e rejeição de ciclos.
- CI compila com warnings estritos e ASan/UBSan.
- Harness libFuzzer cobre enums, valores, aridades, pinos e referências; smoke de 10 s é executado no CI.
- Host Tauri recebe DTOs tipados, aplica limites e chama a ABI C; layouts C/Rust são verificados em compilação.

O formato JSON v1 agora possui parser/serializador defensivo, limite de 1 MiB, até 128 componentes e 1.024 fios no editor, validação de referências e drivers, armazenamento local, import/export e testes de entradas inválidas. O parser ainda precisa de fuzzing dedicado e migrações de schema. Esses controles não constituem auditoria completa. A integração desktop já envia grafos combinacionais do editor para o C17; a prévia Web usa TypeScript. Uma API isolada de D flip-flop já implementa borda positiva, reset assíncrono ativo em HIGH e propagação conservadora de UNKNOWN; o host Tauri chama essa API. Templates de half adder, full adder, MUX 2:1 e decoder 2:4 são validados por testes. Isso ainda não integra estado sequencial ao grafo. Latches, registradores, clock integrado, atrasos ou resolução de barramentos permanecem ausentes.

## Requisitos antes do release

1. Fuzzing prolongado da ABI e do parser JSON v1; adicionar testes de migração quando novos schemas forem introduzidos.
2. Testes de limites e comportamento sob pressão de memória.
3. Testes de determinismo e regressão dos circuitos de referência.
4. Revisão de ownership e lifecycle na fronteira nativa.
5. Revisão de permissões do desktop host.
6. Validação de instalação e atualização em distribuições Linux declaradas.
7. SBOM, checksums e proveniência dos artefatos.
8. Revisão de segurança independente antes de declarar o motor estável.

## Limites residuais

A lógica de três estados do protótipo é uma abstração digital; não modela tensões analógicas, metastabilidade, atrasos físicos, setup/hold, tri-state ou comportamento elétrico de famílias lógicas. O simulador não substitui ferramentas de verificação formal, SPICE ou validação de hardware físico.
