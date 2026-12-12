# 06 — Latches e flip-flops

## Objetivos
- Distinguir armazenamento sensível a nível e a borda.
- Entender estado, enable, clock e realimentação.
- Reconhecer condições inválidas e estados desconhecidos.

## Latch D

O latch D é sensível ao nível do enable. Quando EN=1, Q acompanha D; quando EN=0, Q mantém o estado anterior. Ele armazena um bit.

## Flip-flop D

O flip-flop D sensível à borda captura D somente na transição ativa do clock. Para um flip-flop de borda de subida, a captura ocorre em 0→1. Entre bordas, Q mantém o estado.

A inicialização deve ser explícita: sem reset ou estado inicial definido, Q pode ser UNKNOWN no simulador.

## Laboratório

1. Monte um latch D usando portas e realimentação.
2. Mude D com EN=1 e EN=0.
3. Observe a retenção do estado.
4. Compare com um flip-flop D acionado por borda de subida.
5. Teste estado inicial UNKNOWN e reset, quando implementado.

## Verificação

Por que um latch pode mudar durante todo o intervalo de enable ativo, enquanto um flip-flop edge-triggered só captura na borda?

## Referências e aulas
- [All About Circuits — The D Latch](https://www.allaboutcircuits.com/textbook/digital/chpt-10/d-latch/)
- [All About Circuits — Edge-triggered Latches: Flip-Flops](https://www.allaboutcircuits.com/textbook/digital/chpt-10/edge-triggered-latches-flip-flops/)
- [All About Circuits — The S-R Latch](https://www.allaboutcircuits.com/textbook/digital/chpt-10/s-r-latch/)
- [Neso Academy — capítulo 8: Flip Flops](https://www.nesoacademy.org/ec/05-digital-electronics)
- [Nand2Tetris — Project 3: Memory e DFF](https://www.nand2tetris.org/project03)
- [Neso Academy — Introduction to D Flip-Flop](https://www.youtube.com/watch?v=dnfXXpW7tIw)
- Livro: Mano & Ciletti, *Digital Design*, capítulo de lógica sequencial; Wakerly, *Digital Design: Principles and Practices*, seção de storage elements.
