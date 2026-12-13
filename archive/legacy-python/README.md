# BinLab Legacy Python — arquivo histórico

Esta pasta contém a geração anterior do BinLab: CLI Python, GUI Tkinter, operações numéricas, leitor estático de artefatos e testes associados.

**Licença:** MIT, conforme [LICENSE](LICENSE).\n\n**Status:** arquivado. Não faz parte do produto ativo Digital Logic Simulator. Não é incluído no app desktop e não é publicado como release atual.

## Reprodução opcional do legado

Use um ambiente virtual isolado. O código é preservado para referência, não recebe novas funcionalidades e não deve ser usado como dependência do simulador.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -e ".[test]"
python -m unittest discover -s tests -v
```

Os scripts históricos de empacotamento também foram preservados em `packaging/`. Eles não fazem parte do pipeline atual e não devem ser usados para publicar releases. O entrypoint do pacote arquivado usa os nomes `binlab-legacy` e `binlab-legacy-gui`, para evitar colisão com a identidade do produto atual.
