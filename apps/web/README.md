# BinLab — Digital Logic Simulator / Web UI

A interface Web é uma prévia funcional do editor de circuitos e dos laboratórios de lógica. Ela também é empacotada em /app/ no site institucional. No navegador, a avaliação de circuitos combinacionais e a transição didática de DFF usam TypeScript; o motor C17 nativo é chamado pelo host Tauri no desktop.

## Requisitos

- Node.js 22 e npm.
- CMake e compilador C17 para desenvolver o motor em ../../engine.

## Desenvolvimento

```bash
npm ci
npm run dev
```

## Verificação

```bash
npm test
npm run build
```

## Recursos Web atuais

- Editor de grafos combinacionais, conexão por pinos e arraste de nós com snap.
- Templates de half adder, full adder, MUX 2:1 e decoder 2:4.
- Salvar localmente, importar/exportar projetos JSON v1 e undo/redo.
- Laboratório de portas e laboratório didático de D flip-flop.

A prévia Web não representa a execução do motor C17 nativo. O desktop Tauri/Rust chama a engine pela ABI C.
