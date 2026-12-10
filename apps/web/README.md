# BinLab — Digital Logic Simulator / Web UI

Esta é a interface de desenvolvimento do simulador de lógica digital. A aplicação está em transição: a bancada atual permite selecionar portas lógicas, alternar entradas binárias e consultar tabelas verdade. Ela ainda não edita circuitos conectados nem chama o motor C17.

## Requisitos

- Node.js 22 (versão usada no CI).
- npm compatível com Node.js 22.
- CMake e compilador C17 para desenvolver o motor em `../../engine`.

## Desenvolvimento

```bash
cd apps/web
npm ci
npm run dev
```

## Verificação

```bash
npm test
npm run build
```

## Organização ativa

- `src/components/`: shell visual e navegação.
- `src/labs/logic/`: bancada inicial de portas lógicas.
- `src/data/labs.ts`: definição do único laboratório ativo.
- `src/styles.css`: tokens, responsividade e estilos do simulador.

## Integração com o motor

O motor C17 está em `engine/`. No desktop Tauri, a bancada e o editor visual combinacional chamam `simulate_combinational` pela ABI C e usam o resultado nativo. No navegador, a bancada e o editor usam o avaliador local TypeScript como prévia. A integração de lógica sequencial e temporização ainda não está concluída.

## Fora do escopo ativo

O conversor numérico e os laboratórios genéricos da fundação Web anterior não fazem parte da navegação do produto atual. Seu código permanece no histórico e não deve ser importado por módulos novos.
