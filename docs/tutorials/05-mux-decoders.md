# 05 — Multiplexadores, demultiplexadores e decodificadores

## Objetivos
- Selecionar uma entre várias entradas.
- Direcionar um sinal para uma entre várias saídas.
- Interpretar linhas de seleção e tabelas verdade.

## Conceitos

Um multiplexador (MUX) escolhe uma entrada entre várias e a encaminha para uma saída. Um MUX 2:1 usa uma linha de seleção S:
`Y = (¬S AND I0) OR (S AND I1)`.

Um demultiplexador (DEMUX) faz o caminho inverso: encaminha uma entrada para uma saída selecionada. Um decodificador transforma um código binário de n bits em até 2ⁿ linhas de saída.

## Laboratório

1. Construa um MUX 2:1 usando NOT, AND e OR.
2. Compare a saída para I0, I1 e S.
3. Construa um MUX 4:1 em cascata.
4. Monte um decodificador 2:4.
5. Verifique que apenas a linha selecionada fica ativa, considerando a convenção de saída adotada.

## Verificação

Explique por que um MUX 4:1 exige duas linhas de seleção e por que um decoder 2:4 possui quatro saídas.

## Referências e aulas
- [All About Circuits — Multiplexers](https://www.allaboutcircuits.com/textbook/digital/chpt-9/multiplexers/)
- [All About Circuits — Demultiplexers](https://www.allaboutcircuits.com/textbook/digital/chpt-9/demultiplexers/)
- [All About Circuits — Decoder](https://www.allaboutcircuits.com/textbook/digital/chpt-9/decoder/)
- [Neso Academy — Introduction to Multiplexers](https://www.youtube.com/watch?v=FKvnmxte98A)
- [Neso Academy — Demultiplexer as Decoder](https://www.youtube.com/watch?v=vMvvggyriCc)
- Livro: Mano & Ciletti, *Digital Design*, capítulo de lógica combinacional; Harris & Harris, *Digital Design and Computer Architecture*, capítulo de combinational logic.
