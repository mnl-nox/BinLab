# Relatório de entrega — BinLab Digital Logic Simulator

**Data da atualização:** 2026-12-12  
**Branch principal:** `main`  
**HEAD observado:** `5b7da23071a9ab76cd1099b4bd50687408cdd5f3`  
**Repositório:** https://github.com/mnl-nox/BinLab

## Resumo executivo

O PR [#26 — foco no simulador de lógica digital](https://github.com/mnl-nox/BinLab/pull/26) está integrado à branch `main`. O produto ativo está concentrado no BinLab Digital Logic Simulator. A geração anterior foi preservada em `archive/` e no histórico Git, sem compor dependências do novo simulador.

Também foram integrados os PRs #27, #28 e #31, relativos à atualização de GitHub Actions e dependências React.

**Situação de release: NO-GO.** O primeiro release público `0.1.0-alpha.1` continua bloqueado por lacunas funcionais, validação de distribuição/supply chain e falhas recentes de CI na instalação das dependências Web.

## Merges confirmados

| PR | Alteração | Estado |
|---|---|---|
| [#26](https://github.com/mnl-nox/BinLab/pull/26) | Foco no simulador de lógica digital e preservação do legado | Merged |
| [#27](https://github.com/mnl-nox/BinLab/pull/27) | Atualização de `actions/download-artifact` | Merged |
| [#28](https://github.com/mnl-nox/BinLab/pull/28) | Atualização de `actions/setup-node` | Merged |
| [#31](https://github.com/mnl-nox/BinLab/pull/31) | Atualização conjunta de `react-dom` e `@types/react-dom` | Merged |

O merge do PR #26 gerou o commit `0b1b03d`; a branch principal avançou posteriormente com os merges de manutenção até `5b7da23`.

## Entregas presentes na branch principal

- Motor combinacional C17 com valores LOW/HIGH/UNKNOWN, validação de grafo, avaliação topológica e rejeição de ciclos/múltiplos drivers.
- API C17 isolada para D flip-flop por borda positiva, reset assíncrono ativo em HIGH e propagação conservadora de UNKNOWN.
- Integração Tauri 2/Rust com ABI C e comandos tipados.
- Editor React/TypeScript com componentes, pinos, fios, simulação, arraste, snap de 10 px, undo/redo e atalhos.
- Projetos JSON v1 com salvamento local, import/export e parser defensivo (1 MiB, 128 componentes e 1.024 fios).
- Templates executáveis de half adder, full adder, MUX 2:1 e decoder 2:4.
- Site institucional multi-página, demonstração didática Web, documentação, downloads, privacidade, SEO, sitemap e robots.txt.
- Tutoriais, ADRs, threat model, auditorias, roadmap, plano e checklist de release.
- Preservação da implementação anterior em `archive/`.

## Estado observado do CI

Na execução do commit `5b7da23`:

| Job | Resultado | Observação |
|---|---|---|
| C17 logic engine | Sucesso | Build e testes com sanitizers |
| C17 libFuzzer smoke | Sucesso | Execução limitada de 10 s |
| Institutional site validation | Sucesso | HTML, referências locais e sintaxe JS |
| Legacy Python archive 3.8/3.13 | Sucesso | Testes da geração arquivada |
| Web quality and tests | Falha | Falha em `Install Web dependencies`; testes e build não executaram |
| Tauri desktop host and C ABI | Falha | `Build Web frontend` falhou; etapas Rust e empacotamento foram ignoradas |

A evidência disponível identifica o ponto de falha como instalação/build inicial das dependências Web. A causa raiz específica não foi confirmada nesta atualização; não se deve atribuir a falha a uma dependência individual sem examinar o log detalhado da etapa.

## Pull Requests de dependências ainda abertos

Permanecem abertos os PRs #29, #30, #32, #33, #34, #35, #36 e #37. As verificações observadas nesses PRs incluem falhas nos jobs Web/Tauri e execuções canceladas de publicação Pages. **Nenhum desses PRs foi mesclado nesta atualização.** A política aplicada é não contornar CI vermelho nem integrar atualizações major/minor sem validação compatível.

## Limitações funcionais que ainda impedem o primeiro release

- Latches SR/D, registradores e integração sequencial ao grafo.
- Clock contínuo, event scheduling, atrasos configuráveis, timing diagrams e debugger temporal.
- Demultiplexador e ALU introdutória como circuitos de referência.
- Seleção múltipla, migrações de schema e fuzzing dedicado do parser JSON.
- Fuzzing prolongado, benchmarks, auditoria independente e testes de acessibilidade.
- Instalação limpa, inicialização, atualização e remoção por distribuição; Flatpak ainda não validado.
- Revisão manual da SBOM, proveniência de build e verificação da cadeia de confiança da chave GPG.
- CI Web/Tauri verde em `main`, com testes Rust e geração de pacotes executados após a correção do pipeline de dependências.

## Próximas ações obrigatórias

1. Inspecionar o log completo da etapa `Install Web dependencies` e corrigir a causa raiz de `npm ci`.
2. Reexecutar CI em `main` e confirmar testes Web, build e testes Rust/ABI.
3. Revalidar individualmente os oito PRs Dependabot restantes; integrar somente os que passarem nas verificações.
4. Implementar integração sequencial ao grafo, latches, registradores e clock/event scheduler.
5. Completar os circuitos de referência e ferramentas de inspeção temporal.
6. Executar hardening, fuzzing prolongado, auditoria, testes de acessibilidade e validação de instalação em ambientes limpos.
7. Somente então reavaliar o checklist e a autorização de release.

## Decisão

**Não publicar `0.1.0-alpha.1` nesta condição.** A branch `main` contém o escopo de produto consolidado e merges confirmados, mas a execução de CI ainda não valida Web/Tauri e os critérios funcionais, de distribuição e supply chain permanecem incompletos. Builds de CI continuam sendo artefatos de validação, não releases suportadas.
