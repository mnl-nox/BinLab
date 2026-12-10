# 01 — Níveis lógicos e portas fundamentais

## Objetivos
- Distinguir bit abstrato de nível elétrico.
- Interpretar LOW, HIGH e UNKNOWN.
- Ler símbolos e tabelas verdade das sete portas do simulador.

## Fundamentos

Um bit é um valor lógico, não uma tensão universal. LOW e HIGH representam faixas de tensão definidas pela família lógica, alimentação e margens de ruído. UNKNOWN indica que o simulador não consegue determinar 0 ou 1; não é um nível físico único.

| A | B | AND | OR | XOR | NAND | NOR | XNOR |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | 1 |

NOT possui uma única entrada: 0→1 e 1→0. AND só produz 1 se todas as entradas forem 1. OR produz 1 se pelo menos uma entrada for 1. XOR produz 1 quando a quantidade de entradas 1 é ímpar.

## Laboratório

1. Selecione cada porta na bancada BinLab.
2. Percorra todas as combinações de A e B.
3. Compare a saída com a tabela.
4. Troque uma entrada por vez e observe quais saídas mudam.
5. No editor de circuitos, clique na entrada para percorrer LOW → HIGH → UNKNOWN → LOW. Observe como UNKNOWN afeta AND, OR e XOR.
6. Para cada porta, escreva a expressão booleana equivalente.

## Verificação

- NAND é a negação de qual operação?
- Qual é a diferença funcional entre OR e XOR?
- Por que UNKNOWN não deve ser tratado automaticamente como LOW?

## Referências
- [All About Circuits — Digital Signals and Gates](https://www.allaboutcircuits.com/textbook/digital/chpt-3/digital-signals-gates/)
- [Neso Academy — trilha oficial, capítulos 1 e 5](https://www.nesoacademy.org/ec/05-digital-electronics)
- [Nand2Tetris — Project 1: Boolean Logic](https://www.nand2tetris.org/project01)
- [Neso Academy — Digital Electronics playlist](https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm)
- Livro: Mano & Ciletti, *Digital Design*, capítulo sobre lógica digital.
