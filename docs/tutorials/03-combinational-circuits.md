# 03 — Circuitos combinacionais e propagação

## Objetivos
- Entender a diferença entre uma porta isolada e uma rede.
- Ler um circuito como um grafo direcionado.
- Identificar fan-in, fan-out, dependências e ciclos.

## Modelo mental

Um circuito combinacional é uma rede acíclica de componentes cuja saída depende somente das entradas atuais. Cada componente é um nó; cada fio é uma aresta direcionada da saída de um componente para um pino de entrada de outro.

O motor BinLab valida IDs, referências e pinos, rejeita múltiplos drivers em um pino e encontra uma ordem topológica para avaliar o grafo. Um ciclo combinacional não suportado é reportado, não executado em loop indefinido.

## Laboratório no editor BinLab

1. Abra a aba **Editor de circuitos**.
2. O exemplo inicial contém duas entradas, uma AND e uma saída.
3. Clique no pino `OUT` de A; depois clique em `IN 0` da AND.
4. Repita para B em `IN 1`.
5. Clique em **Simular circuito**.
6. Clique na entrada para percorrer LOW, HIGH e UNKNOWN; execute novamente. No desktop, o grafo é enviado ao motor C17; no navegador, o avaliador TypeScript é uma prévia.

## Laboratório

Monte uma rede que calcule `Y = (A AND B) OR C`:
1. Adicione três entradas.
2. Conecte A e B a uma AND.
3. Conecte a saída da AND e C a uma OR.
4. Compare as oito combinações com a expressão.
5. Desconecte um pino e observe o diagnóstico de estrutura incompleta.

## Verificação

Explique por que a avaliação topológica funciona em DAGs e por que um ciclo exige uma semântica adicional.

## Referências e aulas
- [All About Circuits — Digital Circuits textbook](https://www.allaboutcircuits.com/textbook/digital/)
- [Nand2Tetris — Project 1: Boolean Logic](https://www.nand2tetris.org/project01)
- [Neso Academy — capítulo 7: Combinational Circuits](https://www.nesoacademy.org/ec/05-digital-electronics)
- [Nand2Tetris — Hardware construction](https://www.nand2tetris.org/)
- [Neso Academy — Digital Electronics playlist](https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm)
- Livro: Harris & Harris, *Digital Design and Computer Architecture*.
