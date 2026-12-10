# Histórico de alterações

Este projeto segue [Semantic Versioning](https://semver.org/).

## Não lançado — transição para Digital Logic Simulator

### Produto e arquitetura
- Redefinido o escopo ativo para simulador visual de lógica digital.
- Preservado o código legado no histórico; funcionalidades anteriores deixam de ser promovidas como produto ativo.
- Adicionado protótipo inicial do motor combinacional C17 com portas, estado UNKNOWN, validação de grafo e avaliação topológica.
- Adicionada API C inicial e limites de componentes, fios e entradas.
- Adicionados testes C para tabelas verdade, semântica UNKNOWN, ciclos e múltiplos drivers.
- Adicionada documentação de arquitetura, ADR, escopo, API e estratégia de testes.

### Interface e identidade
- Reduzida a navegação Web a um único simulador.
- Adicionada bancada interativa inicial para portas lógicas e tabelas verdade; ainda não integrada ao motor C.
- Atualizada a identidade visual para uma marca vetorial monocromática e minimalista.
- Reescrito o site institucional para apresentar somente o simulador e suas referências didáticas.

### CI e segurança
- Adicionado job C17 com CMake, warnings estritos, AddressSanitizer e UndefinedBehaviorSanitizer.
- Ajustado runner da matriz Python 3.8 para Ubuntu 22.04.
- Removido do CI o empacotamento Linux da aplicação Python/Tkinter legada.
- Bloqueado o pipeline antigo de release e removido o workflow de auto-publicação de feature releases para impedir publicar pacotes legados como versão do simulador.
- Arquivados os scripts e metadados de empacotamento Python/Tkinter fora da árvore ativa.

## 0.3.2 — 2026-11-04 (geração legada)

A versão 0.3.2 pertence à geração anterior do BinLab, composta por CLI/GUI Python, leitor estático de artefatos e fundação Web numérica. Ela não é uma release do Digital Logic Simulator.

