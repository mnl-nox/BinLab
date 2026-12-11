# C17 engine — API atual

## ABI

Header público: engine/include/binlab/logic.h.

- bl_logic_abi_version() retorna a versão do contrato.
- bl_gate_evaluate() avalia uma porta isolada.
- bl_circuit_evaluate() valida e avalia um grafo combinacional.
- bl_dff_step() avança o estado caller-owned de um D flip-flop por borda positiva.
- Funções retornam bl_status; não usam exceções.
- A memória das estruturas pertence ao chamador; o motor não retém ponteiros após o retorno.

## Valores lógicos

| Valor | Significado |
|---|---|
| BL_LOW | nível lógico 0 |
| BL_HIGH | nível lógico 1 |
| BL_UNKNOWN | valor não determinado |

A versão inicial não implementa alta impedância, resolução de barramento, atrasos físicos, metastabilidade ou setup/hold.

## Semântica combinacional

- AND retorna LOW se algum input for LOW; HIGH se todos forem HIGH; caso contrário UNKNOWN.
- OR retorna HIGH se algum input for HIGH; LOW se todos forem LOW; caso contrário UNKNOWN.
- NAND e NOR são as negações lógicas de AND e OR.
- XOR/XNOR retornam UNKNOWN se algum input for UNKNOWN.
- NOT exige exatamente um input.
- OUTPUT encaminha o único input para sua saída.
- AND/OR/NAND/NOR/XOR/XNOR exigem no mínimo dois inputs.

## D flip-flop isolado

Decisão registrada em [ADR 0003](adr/0003-dff-state-transition.md).

bl_dff_step() recebe estado caller-owned (Q e clock anterior), D, clock atual e reset. O reset é assíncrono ativo em HIGH e tem prioridade; a borda positiva LOW → HIGH captura D; sem borda, Q é mantido. Reset UNKNOWN, clock UNKNOWN ou clock anterior UNKNOWN propagam UNKNOWN de forma conservadora. A função não mantém estado global: o chamador precisa armazenar e devolver o estado entre os passos.

Essa API é um elemento sequencial isolado para o laboratório didático. Ainda não existe integração de flip-flops, latches ou registradores ao grafo combinacional; feedback sequencial e event scheduling exigem uma camada temporal própria.

## Circuitos combinacionais

A entrada é composta por arrays de componentes e fios. IDs são referências estáveis dentro do grafo, não índices de array. O motor verifica referências, IDs duplicados, tipos, aridade, pinos, múltiplos drivers e ciclos.

A avaliação combinacional cria um índice ordenado de IDs e listas de adjacência limitadas, valida todas as entradas e constrói a ordem topológica antes de alterar os valores de simulação. Circuitos com ciclos são rejeitados; feedback sequencial não deve ser modelado como exceção nesse algoritmo. Falhas de validação estrutural preservam os valores de saída anteriores.

## Limites iniciais

- Até 4.096 componentes.
- Até 16.384 fios.
- Até 8 entradas por componente.
- API de projetos JSON v1 do editor: 1 MiB, 128 componentes e 1.024 fios.
- Sem alocação de memória proporcional a valores fornecidos sem validação de limites.

## Build e testes

```bash
cmake -S engine -B build/engine -DCMAKE_BUILD_TYPE=Debug -DBINLAB_ENABLE_SANITIZERS=ON
cmake --build build/engine --parallel
ctest --test-dir build/engine --output-on-failure
```

## Integração desktop

O host Tauri expõe engine_abi_version, simulate_combinational e step_d_flip_flop. O comando recebe DTOs JSON camelCase, valida limites no lado Rust e converte dados para estruturas repr(C). O código C contém _Static_assert para tamanhos de enum e estruturas; o host Rust contém asserts equivalentes para os tipos FFI.

A UI não recebe nem manipula ponteiros. O host mantém os vetores temporários durante a chamada síncrona e retorna valores serializados. Os testes Rust exercitam XOR, rejeição de múltiplos drivers e transições DFF pela ABI real.

No navegador comum, a bancada usa uma prévia TypeScript local. Ela não deve ser confundida com o motor C nativo. Os templates de half/full adder, MUX e decoder são circuitos compostos no domínio TypeScript e enviados ao C17 no desktop pelo editor.
