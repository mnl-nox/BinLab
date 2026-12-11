# ADR 0003 — API isolada de estado para D flip-flop

- Status: accepted
- Data: 2026-12-10
- Escopo: motor C17, host Tauri/Rust e laboratório didático

## Contexto

O avaliador combinacional usa um DAG e rejeita ciclos. Elementos sequenciais armazenam estado e quebram caminhos combinacionais; adicioná-los como portas comuns produziria semântica incorreta e avaliação não determinística.

## Decisão

Adicionar uma API isolada e sem estado global:

- `bl_dff_state` contém Q e o nível de clock anterior; o chamador mantém essa estrutura entre passos.
- `bl_dff_step` recebe D, clock atual e reset.
- O disparo ocorre na borda positiva LOW → HIGH.
- Reset é assíncrono, ativo em HIGH e tem prioridade sobre clock.
- Reset UNKNOWN, clock UNKNOWN ou clock anterior UNKNOWN propagam UNKNOWN conservadoramente para Q.
- Sem borda positiva e sem reset, Q mantém o valor anterior.
- Entradas são validadas antes de alterar estado; valores inválidos retornam BL_ERR_ARGUMENT.

O host Tauri recebe os valores como DTOs tipados, chama C17 e retorna o novo estado ao frontend. Não há estado global no processo.

## Consequências

Positivas:
- Semântica testável e determinística por transição.
- Estado persistente explícito no chamador.
- ABI pequena e adequada para laboratório unitário.
- Compatível com a arquitetura C17/Rust existente.

Limitações:
- Ainda não existe integração de DFF ao grafo combinacional.
- Não há clock contínuo, escalonador de eventos, latch, registrador ou timing diagram.
- Não modela metastabilidade, setup/hold, jitter ou atraso elétrico.

## Próxima decisão

A integração ao grafo deve definir fronteiras sequenciais, atualização simultânea de estado, ordenação de delta cycles, limite de eventos e comportamento de loops antes de adicionar feedback ao editor.
