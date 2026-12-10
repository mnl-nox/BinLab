# Contribuindo com o BinLab

O escopo ativo é o BinLab Digital Logic Simulator. Novas contribuições devem estar relacionadas a lógica digital, circuitos, motor de simulação, editor, animações, tutoriais, acessibilidade, segurança ou distribuição do aplicativo.

## Fluxo

1. Abra uma issue com problema, proposta e critério de aceite.
2. Crie uma branch focada em uma única entrega.
3. Atualize documentação, testes e changelog no mesmo pull request.
4. Não misture refatorações do legado com mudanças do simulador.
5. Não mova código legado para dependências ativas sem ADR e justificativa.
6. Envie PR para `main`; etapas incompletas devem explicitar bloqueios e riscos.

## Ambiente de desenvolvimento

### Motor C17

```bash
cmake -S engine -B build/engine -DCMAKE_BUILD_TYPE=Debug -DBINLAB_ENABLE_SANITIZERS=ON
cmake --build build/engine --parallel
ctest --test-dir build/engine --output-on-failure
```

### Interface Web

```bash
cd apps/web
npm install
npm test
npm run build
```

### Site

```bash
python website/validate.py
node --check website/main.js
```

Os testes do legado podem ser executados em `archive/legacy-python/` para verificar compatibilidade do código preservado; eles não são o pipeline de produto do simulador.

## Regras de engenharia

- O motor C não depende de React, toolkit gráfico, filesystem ou rede.
- Toda API pública valida argumentos e retorna status explícito.
- Evite alocações não limitadas e recursão em grafos.
- Não use ponteiros como identificadores persistidos.
- Mudanças de semântica exigem atualização dos documentos e tabelas verdade.
- Animações não podem recalcular ou substituir o resultado do motor.
- Arquivos de projeto são dados declarativos; não executar conteúdo importado.
- Novas dependências precisam de justificativa, licença e análise de manutenção.

## Commits

Use Conventional Commits, por exemplo:

```text
feat(engine): add sequential state support
fix(engine): reject duplicate input drivers
feat(ui): add circuit wire editing
test(engine): add mux property tests
docs(tutorials): explain edge-triggered flip-flops
```

## Versionamento

O projeto usa Semantic Versioning. A primeira versão do simulador será criada somente após todos os critérios de [docs/ROADMAP.md](docs/ROADMAP.md). O pipeline antigo de publicação Python/Tkinter foi bloqueado para impedir que o pacote legado seja publicado como release do novo produto.
