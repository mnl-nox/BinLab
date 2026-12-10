# 08 — Clock, propagação e diagramas temporais

## Objetivos
- Ler clock periódico e bordas ativas.
- Distinguir atraso de propagação, setup time e hold time.
- Interpretar diagramas temporais.

## Conceitos

O clock é um sinal de referência temporal. Período T é o intervalo entre bordas equivalentes; frequência f = 1/T. Duty cycle é a fração do período em nível HIGH.

Setup time é o tempo mínimo em que D deve permanecer estável antes da borda ativa. Hold time é o tempo mínimo em que D deve continuar estável depois dela. Atraso de propagação é o tempo entre uma mudança na entrada e a resposta observável na saída.

Esses parâmetros pertencem ao comportamento temporal físico. Um simulador lógico ideal não deve inventar precisão analógica; deve documentar o modelo de atraso que implementa.

## Laboratório

1. Gere um clock de período conhecido.
2. Coloque um flip-flop D de borda de subida.
3. Mude D antes, durante e depois da borda.
4. Registre CLK, D e Q em um diagrama temporal.
5. Compare captura por borda com comportamento de latch.

## Verificação

Se T=10 ms, qual é a frequência? Em que intervalo o dado deve estar estável para respeitar setup e hold?

## Referências
- [All About Circuits — Serial-in, Serial-out Shift Register (timing, setup and hold)](https://www.allaboutcircuits.com/textbook/digital/chpt-12/serial-in-serial-out-shift-register/)
- [All About Circuits — Edge-triggered Flip-Flops](https://www.allaboutcircuits.com/textbook/digital/chpt-10/edge-triggered-latches-flip-flops/)
- [Nand2Tetris — Demos: Clock Demo e Register Demo](https://www.nand2tetris.org/demos)
- [Neso Academy — capítulo 8: Flip Flops](https://www.nesoacademy.org/ec/05-digital-electronics)
- [Neso Academy — Digital Electronics playlist](https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm)
- Livro: Mano & Ciletti, *Digital Design*, análise de circuitos síncronos; Wakerly, *Digital Design: Principles and Practices*, temporização e parâmetros de flip-flops.

**Limitação atual do BinLab:** o motor inicial é combinacional. Clock, setup/hold, atrasos e diagramas temporais ainda não estão implementados.
