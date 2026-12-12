# Plano de benchmark do motor

## Objetivo

Medir custo de validação e avaliação do motor C17 antes de elevar limites ou declarar capacidade de circuitos grandes.

## Casos

- Cadeia linear de NOT/BUFFER equivalente.
- Árvores balanceadas de AND/OR.
- Circuitos com fan-out alto.
- Somadores ripple-carry e árvores de somadores.
- Grafos esparsos próximos ao limite de componentes.
- Grafos densos próximos ao limite de fios.
- Entradas inválidas com falha no início e no fim do vetor.

## Métricas

- Tempo de validação do grafo.
- Tempo de avaliação combinacional.
- Memória temporária máxima.
- Throughput por componente e por fio.
- Latência de falha para grafos inválidos.
- Variância entre execuções.

## Regras

- Usar build Release sem sanitizers para medições de desempenho.
- Rodar sanitizers em job separado.
- Fixar hardware/runner e registrar CPU, compilador, flags e commit.
- Não transformar um benchmark isolado em garantia de desempenho.
- Manter datasets gerados deterministicamente e limites explícitos.
