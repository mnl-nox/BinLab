# Fuzzing do motor C17

## Objetivo

Explorar entradas estruturais malformadas na API C sem depender de casos de teste escritos manualmente. O harness chama `bl_circuit_evaluate` com grafos pequenos e valores, tipos, aridades, pinos e conexões variáveis.

## Harness

- Fonte: `engine/fuzz/fuzz_logic.c`.
- Engine: `engine/src/logic.c`.
- API pública: `engine/include/binlab/logic.h`.
- Runtime: LLVM libFuzzer com AddressSanitizer e UndefinedBehaviorSanitizer.
- CI: job `C17 libFuzzer smoke test`, limitado a 10 segundos por execução.

## Execução local

Em Linux com Clang e pacote libFuzzer instalado (no Ubuntu 22.04, `clang-14` e `libfuzzer-14-dev`):

```bash
clang -std=c17 -g -O1 -fno-omit-frame-pointer \
  -fsanitize=fuzzer,address,undefined \
  -I engine/include engine/src/logic.c engine/fuzz/fuzz_logic.c \
  -o build/binlab-fuzz

mkdir -p build/fuzz-corpus
build/binlab-fuzz -max_total_time=60 -max_len=256 build/fuzz-corpus
```

## Estratégia de evolução

- Manter corpus de regressão com cada crash minimizado.
- Adicionar seeds para cada porta, circuitos válidos, ciclos, referências inválidas, pinos inválidos, múltiplos drivers e limites máximos.
- Rodar smoke em cada PR e sessões mais longas em agenda/nightly.
- Reexecutar cada crash como teste determinístico em `engine/tests/`.
- Registrar commit, versão do Clang, flags e corpus usado.

## Limites

O smoke de 10 segundos é uma barreira inicial, não prova ausência de bugs. Não substitui análise estática, revisão manual, sanitizers, testes de propriedades ou auditoria independente.
