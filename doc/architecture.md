# Arquitetura legada — referência histórica

Este documento descreve a arquitetura da primeira geração do BinLab, anterior à decisão de concentrar o produto em um simulador de lógica digital.

A geração anterior era um pacote Python com CLI, GUI Tkinter, domínio numérico e leitor estático de artefatos. A aplicação Web inicial usava React, TypeScript e Vite para conversão de bases e operações bitwise.

Esses componentes permanecem no histórico do repositório e não integram a arquitetura-alvo do simulador.

## Estrutura histórica

```text
archive/legacy-python/src/binlab/
├── domain/              parsing e operações numéricas
├── cli.py               interface de terminal
├── gui.py               interface Tkinter
├── artifact_reader.py   inspeção estática de arquivos
└── __main__.py          entrypoint Python
apps/web/
└── React + TypeScript   fundação Web inicial
```

## Arquitetura ativa

A arquitetura atual do produto está documentada em [docs/architecture/digital-logic-simulator.md](../docs/architecture/digital-logic-simulator.md). Não use este documento histórico como especificação para novos módulos.
