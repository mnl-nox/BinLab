# Threat model — BinLab Digital Logic Simulator

## Objetivo e postura de segurança

BinLab é local-first, mas **não deve tratar o processo local como uma zona confiável**. Projetos importados, estado persistido, mensagens IPC, dados recebidos pela UI e dependências são entradas não confiáveis. A aplicação deve operar com privilégio mínimo e sem executar conteúdo fornecido por projetos.

O objetivo é limitar o impacto de uma falha na interface ou de um projeto malformado: o frontend não deve obter acesso genérico ao sistema operacional, e o motor de simulação deve receber apenas estruturas declarativas validadas.

## Ativos

- Integridade do processo, do motor C17 e dos resultados de simulação.
- Projetos e dados locais do usuário.
- Confidencialidade de arquivos e dados fora do escopo do BinLab.
- Disponibilidade do aplicativo e do sistema hospedeiro.
- Integridade dos binários, dependências e metadados de release.

## Fronteiras de confiança

1. Projeto importado / localStorage → parser JSON e validação de schema.
2. WebView React → IPC Tauri: toda mensagem é entrada não confiável, mesmo se originada pela própria UI.
3. IPC → comandos Rust explicitamente autorizados.
4. DTO Rust → ABI C17: validar tipos, enumerações, contagens e ownership.
5. Ferramentas de build, dependências e ações CI → artefatos instaláveis.
6. Artefatos e atualizações → máquina do usuário.

## Superfície nativa atual

- Comandos Tauri publicados: `engine_abi_version`, `simulate_combinational` e `step_d_flip_flop`.
- O build declara uma allowlist explícita desses comandos via `tauri_build::AppManifest`; novos comandos não devem ser adicionados sem revisão.
- A capability da janela principal concede somente permissões individuais para os três comandos próprios necessários; não concede permissões `core:default` nem permissões de plugins de sistema.
- Não são incluídos plugins Tauri de filesystem, shell, diálogo, processo, updater ou acesso arbitrário à rede.
- O protocolo de assets está desabilitado.
- CSP de produção bloqueia scripts remotos, objetos incorporados e conexões fora dos endpoints IPC locais. A CSP de desenvolvimento acrescenta somente o endpoint HTTP/WebSocket local do Vite em 127.0.0.1:1420 para HMR. `unsafe-inline` permanece somente em `style-src` por compatibilidade de estilos; não é permitido em `script-src`.
- Não há execução de scripts, macros, expressões ou módulos fornecidos em projetos.

**Importante:** capability e CSP reduzem a superfície de ataque, mas não substituem validação em Rust/C. Comandos próprios registrados no handler precisam continuar sendo tratados como APIs expostas ao frontend.

## Ameaças e controles

| Ameaça | Cenário | Controle |
|---|---|---|
| Injeção de código via projeto | Arquivo tenta introduzir JavaScript, macros ou comandos | Formato declarativo; nenhuma avaliação de código ou carregamento de módulos do projeto |
| IPC excessivo / DoS | Frontend comprometido envia arrays enormes | `BoundedVec` rejeita elementos excedentes durante desserialização, antes de materializar vetores sem limite |
| Tipo de componente forjado | Cliente envia tipo arbitrário como `RUN_SHELL` | Enum Rust fechado com desserialização estrita; tipos desconhecidos são rejeitados |
| Acesso indevido ao SO | XSS tenta chamar APIs nativas de filesystem ou shell | Sem plugins FS/shell/dialog; capability mínima; allowlist de comandos próprios |
| XSS / script remoto | Conteúdo externo tenta executar código no WebView | CSP sem origem remota em `script-src`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'` |
| Corrupção de memória | Ponteiro, contagem ou índice inválido chega à ABI | DTOs tipados, validação, ownership explícito, ASan/UBSan e fuzzing |
| DoS por grafo | Projeto contém excesso de componentes, fios ou ciclos | Limites rígidos no parser, IPC e motor; algoritmo iterativo e rejeição de ciclos |
| Grafo malformado | IDs duplicados, referências inexistentes ou pinos inválidos | Validação estrutural antes da avaliação |
| Resultado incorreto | Ordem não determinística ou estado sequencial aplicado parcialmente | Semântica formal, ordenação estável e atualização simultânea |
| Supply chain | Dependência ou ação CI comprometida | Lockfiles, auditoria, permissões mínimas, SBOM e proveniência |
| Pacote adulterado | Binário alterado em espelho ou transporte | SHA-256 e assinatura/proveniência antes de release estável |

## Controles implementados nesta branch

- Rust IPC usa enumeração fechada para tipos de componente.
- Sequências de componentes e fios usam desserialização limitada: até 128 componentes e 1.024 fios; o excesso é rejeitado no próprio processo de desserialização.
- DTOs IPC rejeitam campos desconhecidos, impedindo que propriedades inesperadas sejam aceitas silenciosamente.
- Testes de regressão cobrem payload com sequência acima do limite e tipo de componente desconhecido.
- O manifesto Tauri gera permissões para os três handlers necessários; `build.removeUnusedCommands` remove handlers sem permissão ACL concedida pela capability.
- Capability explícita para a janela principal concede somente `core:default`; não concede permissões de plugins de sistema.
- CSP endurecida e protocolo de assets desativado.
- O host Rust valida valores lógicos, aridade máxima, tipos e limites antes de chamar C17.
- O motor C17 possui limites, validação de referências, rejeição de múltiplos drivers/ciclos e testes com ASan/UBSan.
- O parser de projetos JSON v1 tem limite de 1 MiB, 128 componentes e 1.024 fios no editor, com validação de IDs, tipos, posições, pinos e drivers.

## Requisitos para qualquer futura função de sistema

Uma necessidade futura de importar/exportar arquivos por APIs nativas **não autoriza** acesso irrestrito ao filesystem. A implementação deve:

1. Usar diálogo explícito de seleção pelo usuário, sem aceitar caminhos arbitrários enviados pela UI.
2. Operar somente no arquivo selecionado e validar tamanho, tipo, conteúdo e extensão; extensão nunca é prova de formato.
3. Canonicalizar e validar caminhos no backend, tratar symlinks e evitar traversal.
4. Preferir leitura/escrita atômica e nunca executar o arquivo.
5. Definir permissões Tauri individuais e escopos mínimos; não habilitar `fs:default`, `shell:default` ou permissões amplas por conveniência.
6. Adicionar testes negativos para caminhos fora do escopo, links simbólicos, arquivos grandes e conteúdo inválido.
7. Manter o aplicativo sem privilégios administrativos; nunca solicitar `sudo` para operações normais.

Se futuramente forem introduzidos plugins de terceiros, scripts ou extensões executáveis, será necessária uma arquitetura de isolamento separada. Não considerar WebView/CSP como sandbox suficiente para código arbitrário.

## Requisitos antes do release

1. Concluir CI do desktop após as alterações de desserialização, manifest e capability.
2. Testar em runtime que os três comandos permitidos funcionam e que comandos/plugin APIs não autorizados falham.
3. Fuzzing prolongado do parser JSON e da fronteira IPC; adicionar testes de migração quando novos schemas forem introduzidos.
4. Testes de limites e comportamento sob pressão de memória.
5. Revisão de ownership e lifecycle na fronteira nativa.
6. Teste manual de CSP no WebView Tauri e revisão de dependências.
7. Validação de instalação/atualização em distribuições Linux declaradas.
8. SBOM, checksums, proveniência e assinatura dos artefatos.
9. Revisão de segurança independente antes de declarar o motor estável.

## Limites residuais

- Uma vulnerabilidade no WebView, no runtime Rust/C, no sistema operacional ou em dependência ainda pode comprometer o processo.
- Uma falha de memória no motor nativo pode afetar o processo completo; os limites e sanitizers reduzem risco, mas não são isolamento de processo.
- A capability Tauri não impede comportamento malicioso implementado dentro de um comando Rust permitido.
- Os dados persistidos em localStorage permanecem sujeitos ao comprometimento da origem/perfil do navegador.
- O simulador não modela tensões analógicas, metastabilidade, atrasos físicos, setup/hold, tri-state ou comportamento elétrico real. Não substitui ferramentas de verificação formal, SPICE ou validação de hardware físico.
