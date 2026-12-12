# 10 — Depuração e análise de circuitos

## Objetivos
- Diagnosticar resultados lógicos incorretos.
- Usar tabela verdade, inspeção de pinos e rastreamento de sinal.
- Diferenciar erro de conexão, ciclo e estado desconhecido.

## Método de diagnóstico

1. Reproduza o resultado com um conjunto mínimo de entradas.
2. Compare a saída observada com a tabela verdade esperada.
3. Inspecione cada pino: direção, índice e driver.
4. Siga o sinal da entrada até a saída, etapa por etapa.
5. Verifique se algum pino está desconectado ou tem múltiplos drivers.
6. Procure ciclos combinacionais acidentais.
7. Em circuitos sequenciais, inspecione estado inicial, reset e bordas de clock.
8. Registre um caso de teste que falhava e que passe após a correção.

## Diagnósticos no editor BinLab

- **Unconnected input pin:** algum pino obrigatório não possui fio.
- **Multiple drivers:** dois fios tentam dirigir o mesmo pino.
- **Unknown component reference:** um fio aponta para um componente removido/inexistente.
- **Combinational cycle:** a topologia contém um ciclo sem semântica sequencial.
- **Invalid pin:** o fio aponta para um índice de pino fora da faixa.

Remova ou refaça a conexão no painel **Conexões**, corrija a topologia e execute novamente.

## Falhas comuns

- Pinos A/B invertidos em componente com ordem significativa.
- Inversor omitido ou aplicado em lugar errado.
- Linha de seleção de MUX interpretada ao contrário.
- Carry-in desconectado em full adder.
- Clock na borda errada.
- Entrada UNKNOWN interpretada como 0 sem justificativa.
- Realimentação combinacional confundida com armazenamento sequencial.

## Exercício

Implemente `Y = (A AND B) OR C`, introduza um erro de conexão de propósito, identifique o primeiro nó com valor inesperado e corrija a topologia. Registre tabela verdade e evidência.

## Referências
- [All About Circuits — Digital Circuits textbook](https://www.allaboutcircuits.com/textbook/digital/)
- [Neso Academy — Digital Electronics, exercícios de circuitos combinacionais](https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm)
- [Nand2Tetris — Project 1: test scripts for Boolean Logic](https://www.nand2tetris.org/project01)
- [Nand2Tetris — Hardware projects](https://www.nand2tetris.org/)
- Livro: Wakerly, *Digital Design: Principles and Practices*; Mano & Ciletti, *Digital Design*, análise e projeto de circuitos combinacionais/sequenciais.
- Livro: Mano & Ciletti, *Digital Design*.

**Limitação atual do BinLab:** rastreamento visual e breakpoints de simulação ainda estão no roadmap.
