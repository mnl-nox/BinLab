# BinLab Legacy Python — arquivo histórico

Esta pasta contém a geração anterior do BinLab: CLI Python, GUI Tkinter, operações numéricas, leitor estático de artefatos e testes associados.

**Status:** arquivado. Não faz parte do produto ativo Digital Logic Simulator. Não é incluído no app desktop e não é publicado como release atual.

## Reprodução opcional do legado

Use um ambiente virtual isolado. O código é preservado para referência, não recebe novas funcionalidades e não deve ser usado como dependência do simulador.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -e ".[test]"
python -m unittest discover -s tests -v
```

O entrypoint do pacote arquivado usa os nomes `binlab-legacy` e `binlab-legacy-gui`, para evitar colisão com a identidade do produto atual.
