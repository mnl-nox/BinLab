# Versionamento, tags e canais de atualização

## Objetivo

Manter a identidade de versão do BinLab alinhada ao produto Digital Logic Simulator e separar versões publicadas de ponteiros móveis usados por canais de atualização.

## Tags imutáveis de versão

Toda versão publicada do simulador usa:

`sim-vMAJOR.MINOR.PATCH[-PRERELEASE]`

Exemplos:
- `sim-v0.1.0-alpha.1`
- `sim-v0.1.0-beta.1`
- `sim-v1.0.0`

Uma tag de versão identifica um commit específico e não deve ser movida, apagada ou reutilizada. Correções posteriores exigem nova versão e nova tag.

## Aliases móveis de canal

O workflow `.github/workflows/release.yml` atualiza o alias correspondente somente depois de criar uma release autorizada com sucesso:

| Alias | Destino |
|---|---|
| `sim-alpha` | Release mais recente do canal alpha |
| `sim-beta` | Release mais recente do canal beta |
| `sim-rc` | Release mais recente do canal release candidate |
| `sim-latest` | Release estável mais recente |

Esses aliases são referências móveis. Podem avançar para um novo commit quando uma nova release do mesmo canal for publicada. Não são substitutos das tags imutáveis de versão.

O workflow exige execução manual, `publish=true`, `BINLAB_RELEASE_APPROVED=true`, CI/build/testes aprovados, versão consistente nos manifests, notas de release específicas e assinatura GPG configurada. Se o build ou a publicação falhar, os aliases não devem avançar.

## Regras de promoção

1. Alpha avança somente `sim-alpha`.
2. Beta avança somente `sim-beta`.
3. Release candidate avança somente `sim-rc`.
4. Versão sem sufixo prerelease avança somente `sim-latest`.
5. Promover um canal não move os aliases de outros canais.
6. Nunca mover uma tag `sim-vX.Y.Z` já publicada.
7. Nunca mover tags da geração anterior para commits do simulador novo.

## Histórico legado

Tags antigas, como `v0.3.1` e tags automatizadas com nomes de branches/commits da geração anterior, permanecem históricas. Não devem ser apagadas ou reapontadas: são parte da proveniência do repositório e não representam versões do Digital Logic Simulator.

A versão legada `0.3.2` não deve ser reutilizada para o simulador. A linha nova começa em `0.1.0-alpha.1`, conforme o plano de releases.

## Situação operacional em 2026-12-12

A política e a automação dos aliases foram adicionadas ao workflow. O CI e o verificador de licenças também são acionados para tags imutáveis `sim-v*`; isso valida o commit marcado, mas não publica automaticamente uma release. A publicação continua sujeita à execução manual e aos gates de aprovação. Nenhuma tag nova de release ou alias foi criada/movida nesta atualização: a versão `0.1.0-alpha.1` continua NO-GO e os gates de CI, funcionalidade e distribuição ainda não foram aprovados. Os aliases só serão materializados/atualizados na primeira publicação autorizada.

## Verificação local

Listar tags do simulador:

```bash
git tag --list 'sim-*' --sort=-version:refname
```

Inspecionar a referência e o commit apontado:

```bash
git show-ref --tags | grep 'refs/tags/sim-'
git show --no-patch --decorate <tag>
```

Comparar o alias móvel com a versão imutável:

```bash
git rev-parse sim-alpha
git rev-parse sim-v0.1.0-alpha.1
```

Não usar `git push --force` manualmente para tags de versão. A movimentação de aliases deve ocorrer somente pelo workflow de release auditado.


## Licenciamento

A linha Digital Logic Simulator é distribuída sob Apache License 2.0. A licença aplicada à versão é a que consta no commit identificado pela tag imutável. A migração de licença não altera nem reaponta tags históricas da geração anterior. Consulte [docs/legal/LICENSING.md](legal/LICENSING.md) para o escopo, os avisos e a política de dependências.
