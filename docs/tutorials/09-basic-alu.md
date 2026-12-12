# 09 — ALU introdutória

## Objetivos
- Entender uma ALU como bloco combinacional selecionado por sinais de controle.
- Integrar operações lógicas e aritméticas.
- Separar resultado, carry e flags.

## Arquitetura conceitual

Uma ALU básica recebe operandos A e B e um código de operação. Um multiplexador seleciona entre resultados como AND, OR, XOR, NOT, soma e subtração. O resultado é encaminhado à saída; flags podem incluir carry, zero, sinal e overflow, conforme a arquitetura definida.

Carry e overflow não são sinônimos: carry descreve transporte para fora da largura em operações sem sinal; overflow descreve resultado fora da faixa representável em complemento de dois.

## Laboratório disponível no BinLab

O template **ALU 1-bit** é uma slice didática, não uma ALU vetorial de CPU. Carregue o circuito de referência e configure as entradas:

| Entrada | Sinal |
|---|---|
| 1 | A |
| 2 | B |
| 3 | Carry-in |
| 4 | S1 |
| 5 | S0 |

A saída Y (componente 25) seleciona a operação: `00` AND, `01` OR, `10` SUM e `11` passa B. A saída CARRY (componente 26) é calculada em paralelo. Teste as 32 combinações de A, B, Carry-in, S1 e S0.

Para uma ALU de largura maior, conecte slices em cascata e defina explicitamente a propagação do carry.

## Verificação

Explique por que `1111 + 0001` em 4 bits produz carry, e por que a interpretação de overflow depende de os operandos serem assinados.

## Referências
- [Nand2Tetris — Project 2: Boolean Arithmetic e ALU](https://www.nand2tetris.org/project02)
- [Nand2Tetris — Build a Modern Computer from First Principles](https://www.nand2tetris.org/)
- [All About Circuits — Digital Circuits textbook](https://www.allaboutcircuits.com/textbook/digital/)
- Livro: Harris & Harris, *Digital Design and Computer Architecture*.
- Livro: Mano & Ciletti, *Digital Design*.

**Limitação:** esta é uma rede de portas de referência para ensino. Ainda não existe componente ALU nativo, barramentos vetoriais, flags zero/sinal/overflow nem suporte a operações de largura arbitrária.
