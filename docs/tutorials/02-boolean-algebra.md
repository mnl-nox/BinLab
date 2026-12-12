# 02 — Álgebra booleana e tabelas verdade

## Objetivos
- Traduzir uma expressão booleana em circuito.
- Usar identidade, complemento, comutatividade, associatividade e distributividade.
- Aplicar os teoremas de De Morgan.

## Conceitos essenciais

Na álgebra booleana, AND costuma ser escrito como produto (`A·B`), OR como soma (`A+B`) e NOT como complemento (`¬A`). Os símbolos parecem aritmética comum, mas as operações são definidas sobre {0,1}.

Identidades úteis:
- A·1 = A; A+0 = A.
- A·0 = 0; A+1 = 1.
- A·A = A; A+A = A.
- A·¬A = 0; A+¬A = 1.
- ¬(A·B) = ¬A + ¬B.
- ¬(A+B) = ¬A · ¬B.

## Procedimento de projeto

1. Defina entradas e saídas.
2. Construa a tabela verdade.
3. Extraia mintermos para as linhas em que a saída é 1.
4. Simplifique a expressão.
5. Mapeie cada operador para uma porta.
6. Verifique a equivalência comparando todas as linhas.

## Exercício

Projete uma função de maioria para três entradas: a saída vale 1 quando pelo menos duas entradas forem 1. Construa a tabela de oito linhas e derive a expressão. Uma forma equivalente é `Y = A·B + A·C + B·C`.

## Verificação

Demonstre por tabela verdade que `¬(A·B)` equivale a `¬A + ¬B`.

## Referências e aulas
- [All About Circuits — Introduction to Boolean Algebra](https://www.allaboutcircuits.com/textbook/digital/chpt-7/introduction-boolean-algebra/)
- [All About Circuits — De Morgan's Theorems](https://www.allaboutcircuits.com/textbook/digital/chpt-7/demorgans-theorems/)
- [Neso Academy — Boolean Algebra, Part 1](https://www.youtube.com/watch?v=WW-NPtIzHwk)
- [Neso Academy — Boolean Algebra, Part 2](https://www.youtube.com/watch?v=OjWmVCG8PLA)
- Livro: Mano & Ciletti, *Digital Design*, capítulos de álgebra booleana e simplificação.
