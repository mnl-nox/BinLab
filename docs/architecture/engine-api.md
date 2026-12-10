# C17 engine — API inicial

## ABI

Header público: `engine/include/binlab/logic.h`.

- `bl_logic_abi_version()` retorna a versão do contrato.
- `bl_gate_evaluate()` avalia uma porta isolada.
- `bl_circuit_evaluate()` valida e avalia um grafo combinacional.
- Funções retornam `bl_status`; não usam exceções.
- A memória das estruturas pertence ao chamador; o motor não retém ponteiros após o retorno.

## Valores lógicos

| Valor | Significado |
|---|---|
| `BL_LOW` | nível lógico 0 |
| `BL_HIGH` | nível lógico 1 |
| `BL_UNKNOWN` | valor não determinado |

A versão inicial não implementa alta impedância, resolução de barramento, atraso físico ou temporização.

## Semântica

- AND retorna LOW se algum input for LOW; HIGH se todos forem HIGH; caso contrário UNKNOWN.
- OR retorna HIGH se algum input for HIGH; LOW se todos forem LOW; caso contrário UNKNOWN.
- NAND e NOR são as negações lógicas de AND e OR.
- XOR/XNOR retornam UNKNOWN se algum input for UNKNOWN.
- NOT exige exatamente um input.
- OUTPUT encaminha o único input para sua saída.
- AND/OR/NAND/NOR/XOR/XNOR exigem no mínimo dois inputs.

## Circuitos

A entrada é composta por arrays de componentes e fios. IDs são referências estáveis dentro do grafo, não índices de array. O motor verifica referências, IDs duplicados, tipos, aridade, pinos, múltiplos drivers e ciclos.

A avaliação combinacional cria um índice ordenado de IDs e listas de adjacência limitadas, valida todas as entradas e constrói a ordem topológica antes de alterar os valores de simulação. Circuitos com ciclos são rejeitados no MVP; feedback sequencial será suportado por uma etapa própria com estado e clock, não por exceção no algoritmo combinacional. Falhas de validação estrutural preservam os valores de saída anteriores.

## Limites iniciais

- Até 4.096 componentes.
- Até 16.384 fios.
- Até 8 entradas por componente.
- Sem alocação de memória proporcional a valores fornecidos sem validação de limites.

Esses limites são parâmetros iniciais conservadores e podem ser ajustados com benchmarks e análise de uso. Qualquer mudança deve atualizar testes e documentação.

## Build e testes

```bash
cmake -S engine -B build/engine -DCMAKE_BUILD_TYPE=Debug -DBINLAB_ENABLE_SANITIZERS=ON
cmake --build build/engine --parallel
ctest --test-dir build/engine --output-on-failure
```
