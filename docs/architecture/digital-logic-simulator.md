# Digital Logic Simulator — arquitetura

## Contexto

O BinLab está sendo reconstruído como simulador de circuitos digitais. A aplicação atual React/TypeScript é apenas uma fundação numérica; o motor de circuitos ainda precisa ser implementado. A arquitetura abaixo é alvo de implementação, não uma declaração de componentes já entregues.

## Componentes e dependências

```text
┌──────────────────────────────────────────────────────┐
│ UI / Presentation                                    │
│ Circuit canvas · palette · inspector · timeline      │
└──────────────────────┬───────────────────────────────┘
                       │ commands / immutable snapshots
┌──────────────────────▼───────────────────────────────┐
│ Application adapter                                  │
│ validation · project lifecycle · simulation session  │
└──────────────────────┬───────────────────────────────┘
                       │ stable versioned C ABI
┌──────────────────────▼───────────────────────────────┐
│ C17 simulation core                                  │
│ graph · components · evaluator · clock · event queue │
└──────────────────────┬───────────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────────┐
│ Platform adapter                                     │
│ desktop host · file dialog · packaging · WASM target │
└──────────────────────────────────────────────────────┘
```

### UI

React/TypeScript cuida de apresentação, edição visual, acessibilidade e animações. O estado visual não é fonte de verdade para resultados lógicos. A UI consome snapshots/eventos emitidos pelo adaptador.

### Domínio de circuito

Representa IDs estáveis, componentes, pinos, conexões, parâmetros e projetos. Valida invariantes estruturais antes de enviar o grafo ao motor.

### Motor C17

C é usado no núcleo determinístico por oferecer layout de dados explícito, ABI estável e integração nativa/WebAssembly. O motor não importa React, Tauri, filesystem, sockets ou bibliotecas gráficas.

Responsabilidades:
- representar circuitos e valores lógicos;
- validar IDs, pinos, fan-in/fan-out e conexões;
- avaliar redes combinacionais;
- manter estado sequencial;
- controlar clock e eventos;
- produzir snapshots e diagnósticos;
- impor limites de recursos.

C não será usado em código de interface, conteúdo didático ou glue sem justificativa de desempenho/integração.

### Adaptador de plataforma

A integração nativa deve expor funções C pequenas, versionadas e com ownership explícito. Nenhuma string ou buffer alocado no motor pode ser liberado pelo consumidor sem função correspondente do próprio ABI. Erros são códigos tipados; não atravessam a fronteira como exceções.

## Modelo de dados inicial

- `Circuit`: coleção limitada de componentes e conexões.
- `Component`: ID, tipo, propriedades e pinos.
- `Pin`: direção, índice, largura e valor lógico.
- `Wire`: origem e destino por IDs e índices, sem ponteiros persistidos.
- `LogicValue`: LOW, HIGH, UNKNOWN no MVP.
- `SimulationState`: valores atuais, estado sequencial, tick e fila de eventos.

IDs externos devem ser validados e nunca usados como índices sem checagem. O motor controla alocações e limites máximos.

## Determinismo e ciclo de simulação

1. Validar estrutura e limites.
2. Resolver entradas e valores iniciais.
3. Construir dependências combinacionais.
4. Rejeitar ciclos não suportados.
5. Avaliar em ordem topológica estável.
6. Aplicar bordas de clock e atualizar estado sequencial simultaneamente.
7. Reavaliar redes dependentes e gerar snapshot.
8. Retornar diagnósticos e métricas limitadas.

A ordem de iteração não pode depender da ordem de hash ou de endereços de memória. Mesmo circuito e sequência de estímulos devem produzir os mesmos resultados.

## Erros e segurança

- API C retorna status explícito.
- Todo parâmetro é validado, incluindo ponteiros nulos e contagens.
- Limites de componentes, fios, eventos e bytes são constantes documentadas.
- Sem recursão não limitada em grafos.
- Sem desserialização direta de structs C.
- Fuzzing de entradas públicas e formatos de projeto.
- Compilar com warnings estritos, ASan e UBSan em CI.
- Não carregar plugins nem executar código arbitrário em projetos.

## Desktop e distribuição

A escolha final do shell desktop depende de um protótipo que compare integração C, instalação, atualização e consumo de memória. Tauri é candidato, mas não deve ser adotado sem validar dependências de sistema e custo de toolchain. DEB, RPM e Flatpak/AppImage serão selecionados após testes de instalação em ambientes limpos.

## ADRs

Decisões pendentes devem ser registradas em `docs/architecture/adr/` antes de se tornarem contratos públicos.
