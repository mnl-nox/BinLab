# Revisão técnica — BinLab Digital Logic Simulator — 2026-12-10

## Escopo e classificação

Revisão estática e de evidências CI da implementação disponível nesta branch. Foram considerados o motor C17, a ABI nativa, o host Tauri/Rust, o editor React/TypeScript, os workflows e o empacotamento Linux.

Isto não é auditoria independente, pentest, verificação formal, análise dinâmica de todos os caminhos nem certificação de segurança. A conclusão é de protótipo funcional combinacional; não de produto estável.

## Arquitetura observada

- UI: React + TypeScript + Vite.
- Desktop host: Tauri 2 + Rust.
- Núcleo lógico: biblioteca C17, compilada e ligada estaticamente ao host.
- Fronteira: DTOs tipados no comando Tauri e FFI C com versão ABI.
- Web: avaliador TypeScript separado para prévia; não substitui o motor nativo do desktop.
- Linux: configuração de bundle para DEB, RPM, AppImage e Pacman; manifesto Flatpak GNOME 51 separado.

## Controles implementados

- Valores LOW, HIGH e UNKNOWN.
- Validação de tipo, aridade, valores, IDs, referências, pinos e múltiplos drivers.
- Limites de 4.096 componentes, 16.384 fios e 8 entradas por componente.
- Índice de IDs e listas de adjacência para avaliação de grafos.
- Ordenação topológica; ciclos combinacionais são rejeitados.
- Caminhos de erro e alocação temporária tratados no núcleo.
- Warnings estritos, ASan/UBSan e testes C.
- Harness libFuzzer para tipos, aridades, valores, pinos e referências; smoke de 10 segundos no CI.
- Testes Rust que chamam a ABI real e verificam XOR, link do núcleo C17 e rejeição de múltiplos drivers.
- No desktop, o editor envia o grafo ao C17 e compara o resultado com a prévia TypeScript antes de exibir.
- Configuração Tauri desabilita o asset protocol não utilizado e define CSP restritiva.

## Evidência de CI disponível

No commit `0fdc4d73c28b9480c86234edc67a12109ede1376`:

- Job C17: sucesso.
- Job Web quality/tests: sucesso.
- Site institucional: sucesso na validação de PR.
- Testes Python arquivados em 3.8 e 3.13: sucesso.
- Smoke libFuzzer: sucesso.
- Testes Rust/ABI C17: 3 testes passaram.
- Build de produção Tauri sem bundle: sucesso.
- Geração de DEB, RPM, AppImage e pacote Pacman: concluída.
- Job de validação dos pacotes falhou no teste do Pacman: o workflow procurava `PKGBUILD` dentro do arquivo tar.gz, embora o bundler gere `PKGBUILD` e `.SRCINFO` como arquivos adjacentes ao tarball. A checagem foi corrigida na branch; a nova execução precisa confirmar o resultado.

Portanto, os pacotes foram gerados, mas a validação automatizada integral ainda não está aprovada. Nenhuma instalação limpa foi comprovada.

## Achados e bloqueadores

### BL-FUNC-001 — Lógica sequencial ausente
- **Severidade:** bloqueador funcional.
- **Estado:** aberto.
- **Impacto:** latches, flip-flops, registradores, clock, bordas, reset e atualização simultânea ainda não existem.
- **Ação:** implementar máquina de estados/eventos determinística e testes de sequência.

### BL-FUNC-002 — Temporização física/diagramas ainda ausentes
- **Severidade:** bloqueador funcional.
- **Estado:** aberto.
- **Impacto:** animação atual é uma indicação visual em ordem topológica; não representa atraso elétrico nem tempo de propagação físico.
- **Ação:** definir modelo de atraso, delta cycles, escalonamento e diagramas temporais; manter animação desacoplada da semântica.

### BL-FUNC-003 — Editor e fluxo de projetos incompletos
- **Severidade:** alto.
- **Estado:** aberto.
- **Impacto:** faltam drag-and-drop refinado, snap, seleção múltipla, undo/redo, debugger e persistência/import/export versionado.
- **Ação:** concluir UX e formato de projeto com parser limitado antes de ativar importação.

### BL-SEC-001 — Fuzzing e revisão independentes
- **Severidade:** alto.
- **Estado:** parcialmente mitigado.
- **Impacto:** smoke de 10 s não substitui fuzzing prolongado, corpus mantido, análise de crashes e auditoria independente.
- **Ação:** executar fuzzing contínuo/prolongado, guardar corpus e reproduções, revisar ABI e lifecycle.

### BL-PKG-001 — Instalação limpa e matriz de distribuição
- **Severidade:** bloqueador de release estável.
- **Estado:** aberto.
- **Impacto:** CI gera quatro formatos em Ubuntu 22.04 x86_64, mas isso não prova instalação/execução em Debian, Ubuntu, Fedora, Arch ou openSUSE. Flatpak tem manifesto, ainda sem instalação e smoke comprovados.
- **Ação:** validar em VMs limpas, checar dependências, launch, ícone, desktop entry, atualização e desinstalação.

### BL-SUPPLY-001 — Governança de release
- **Severidade:** bloqueador de release estável.
- **Estado:** aberto.
- **Impacto:** SBOM, proveniência, assinatura, checksums finais e política de publicação ainda precisam de validação.
- **Ação:** gerar SBOM/proveniência, assinar artefatos e tag, publicar notas e hashes após aprovação dos gates.

## Conclusão

O núcleo combinacional e a integração desktop já ultrapassaram o estágio de scaffold: existe execução de grafos pelo C17, editor visual e testes reais através da ABI. O build Tauri e a geração de pacotes Linux também funcionam em CI.

O BinLab ainda não atende ao primeiro entregável completo porque não possui lógica sequencial, clock, temporização real, diagramas de timing, persistência e validação de instalação limpa. O release estável não deve ser publicado até esses gates serem concluídos. O erro de validação Pacman foi corrigido no workflow, mas precisa de uma execução verde posterior para ser considerado encerrado.
