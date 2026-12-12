# Formato de projeto BinLab — JSON v1

## Identificação

- Formato: `binlab-circuit`
- Versão: `schemaVersion: 1`
- Codificação: UTF-8 JSON.
- Limite de arquivo: 1 MiB.
- Limite no editor: 128 componentes e 1.024 fios.

## Estrutura

Um projeto contém `format`, `schemaVersion`, `name`, `components` e `wires`.

Cada componente possui ID inteiro positivo, tipo conhecido, aridade esperada, valor lógico 0/1/2 e coordenadas finitas não negativas. Cada fio referencia um componente existente e um pino de destino válido.

## Validação

O parser rejeita:
- JSON malformado, arquivo acima de 1 MiB ou versão desconhecida;
- quantidade de componentes/fios acima do limite;
- IDs duplicados, tipos desconhecidos e aridades inconsistentes;
- valores lógicos diferentes de 0, 1 ou 2;
- coordenadas fora dos limites;
- referências pendentes, destino INPUT, pinos inválidos e múltiplos drivers no mesmo pino.

O parser não executa scripts, macros, expressões ou código importado. A validação estrutural do arquivo é separada da validação completa do grafo durante a simulação; circuitos incompletos podem ser importados para edição, mas não necessariamente simulados.

## Persistência

- Salvar local usa localStorage do WebView, no dispositivo atual.
- Exportar projeto gera arquivo nativo `.binlab.json` (JSON UTF-8; compatibilidade com a extensão genérica `.json` é mantida).\n- Exportar SVG gera diagrama vetorial independente para inspeção e documentação.\n- Exportar PNG gera imagem raster em resolução otimizada, limitada para evitar alocação excessiva de memória em projetos grandes.\n- JSON é a fonte editável de verdade; SVG/PNG são representações visuais derivadas e não podem ser reimportadas como circuito.
- Importar valida o conteúdo antes de substituir o circuito atual.
- Histórico undo/redo é mantido em memória durante a sessão.
- A versão 1 ainda não tem migração automática entre schemas.

## Evolução

Mudanças incompatíveis exigem nova versão de schema e migração testada. O formato não deve serializar estruturas C diretamente nem confiar em layouts de memória da ABI.
