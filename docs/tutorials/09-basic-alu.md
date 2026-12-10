# 09 — ALU introdutória

## Objetivos
- Entender uma ALU como bloco combinacional selecionado por sinais de controle.
- Integrar operações lógicas e aritméticas.
- Separar resultado, carry e flags.

## Arquitetura conceitual

Uma ALU básica recebe operandos A e B e um código de operação. Um multiplexador seleciona entre resultados como AND, OR, XOR, NOT, soma e subtração. O resultado é encaminhado à saída; flags podem incluir carry, zero, sinal e overflow, conforme a arquitetura definida.

Carry e overflow não são sinônimos: carry descreve transporte para fora da largura em operações sem sinal; overflow descreve resultado fora da faixa representável em complemento de dois.

## Laboratório

1. Construa blocos AND, OR, XOR e full adder.
2. Encaminhe os resultados para um MUX.
3. Use linhas de seleção para escolher a operação.
4. Acrescente flag zero e carry.
5. Teste casos de borda para largura fixa de 4 bits.

## Verificação

Explique por que `1111 + 0001` em 4 bits produz carry, e por que a interpretação de overflow depende de os operandos serem assinados.

## Referências
- [Nand2Tetris — Project 2: Boolean Arithmetic e ALU](https://www.nand2tetris.org/project02)
- [Nand2Tetris — Build a Modern Computer from First Principles](https://www.nand2tetris.org/)
- [All About Circuits — Digital Circuits textbook](https://www.allaboutcircuits.com/textbook/digital/)
- Livro: Harris & Harris, *Digital Design and Computer Architecture*.
- Livro: Mano & Ciletti, *Digital Design*.

**Limitação atual do BinLab:** ALU é circuito de referência planejado, não componente já disponível no motor.
