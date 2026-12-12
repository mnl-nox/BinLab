# 07 — Registradores e contadores

## Objetivos
- Compreender um registrador como conjunto de elementos de estado.
- Distinguir carga paralela, deslocamento serial e retenção.
- Entender contadores como máquinas de estado.

## Registrador

Um registrador de n bits armazena n valores lógicos. Em um registrador síncrono, os bits capturam seus dados na borda ativa do clock. Uma atualização simultânea evita que um estágio veja parte dos valores novos e parte dos valores antigos.

Registradores de deslocamento movem bits entre estágios a cada pulso. As variantes incluem SISO, SIPO, PISO e PIPO.

## Laboratório

1. Encadeie quatro flip-flops D com clock comum.
2. Carregue um padrão de quatro bits.
3. Observe a retenção entre pulsos.
4. Construa um shift register SISO.
5. Compare o padrão de saída após cada borda.

## Verificação

Explique por que todos os flip-flops de um registrador síncrono devem capturar o estado anterior no mesmo evento de clock.

## Referências
- [All About Circuits — Introduction to Shift Registers](https://www.allaboutcircuits.com/textbook/digital/chpt-12/introduction-to-shift-registers/)
- [All About Circuits — Serial-in, Serial-out Shift Register](https://www.allaboutcircuits.com/textbook/digital/chpt-12/serial-in-serial-out-shift-register/)
- [All About Circuits — SIPO Conversion](https://www.allaboutcircuits.com/textbook/digital/chpt-12/serial-in-parallel-out-shift-register/)
- [Neso Academy — capítulos 10 e 11: Counters e Registers](https://www.nesoacademy.org/ec/05-digital-electronics)
- [Nand2Tetris — Project 3: Memory e Register](https://www.nand2tetris.org/project03)
- [Neso Academy — Digital Electronics playlist](https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm)
- Livro: Mano & Ciletti, *Digital Design*, capítulo de registradores e contadores.
