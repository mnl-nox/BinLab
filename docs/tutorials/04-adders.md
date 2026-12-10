# 04 — Half adder, full adder e somadores

## Objetivos
- Entender soma binária em nível de circuito.
- Projetar half adder e full adder.
- Encadear estágios para somar palavras maiores.

## Half adder

Entradas A e B; saídas Sum e Carry:
- `Sum = A XOR B`
- `Carry = A AND B`

| A | B | Sum | Carry |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |

## Full adder

Recebe A, B e Carry-in. Produz Sum e Carry-out:
- `Sum = A XOR B XOR Cin`
- `Cout = (A AND B) OR (Cin AND (A XOR B))`

Dois half adders e uma OR podem compor um full adder. Encadear full adders forma um ripple-carry adder; o carry atravessa os estágios, criando atraso proporcional à largura da palavra.

## Laboratório

1. Monte um half adder.
2. Verifique as quatro combinações.
3. Monte um full adder com dois half adders e uma OR.
4. Teste as oito combinações.
5. Encadeie quatro full adders e some duas palavras de 4 bits.

## Referências e aulas
- [All About Circuits — Half-Adder](https://www.allaboutcircuits.com/textbook/digital/chpt-9/half-adder/)
- [All About Circuits — Full-Adder](https://www.allaboutcircuits.com/textbook/digital/chpt-9/full-adder/)
- [Nand2Tetris — Project 2: Boolean Arithmetic, Half Adder e Full Adder](https://www.nand2tetris.org/project02)
- [Neso Academy — Half Adder](https://www.youtube.com/watch?v=aLUY-s7LSns)
- [Neso Academy — Full Adder using Half Adder](https://www.youtube.com/watch?v=Z_DYRgtAXfw)
- Livro: Mano & Ciletti, *Digital Design*, circuitos aritméticos.
