# Política de segurança — BinLab Digital Logic Simulator

## Reporte responsável

Não publique detalhes de uma vulnerabilidade explorável em issue pública. Use GitHub Security Advisories quando habilitado ou o canal privado de contato definido nas configurações do repositório. Inclua versão/commit afetado, impacto, pré-condições e passos mínimos para reproduzir sem dados de terceiros.

## Superfícies em escopo

- Motor de simulação C17 e sua API pública.
- Adaptadores entre C e a interface.
- Parser e serialização de projetos de circuito.
- UI Web/Desktop, armazenamento local e diálogos de arquivo.
- Pipeline de build, dependências, artefatos e publicação.

## Requisitos obrigatórios

1. Validar todos os ponteiros, enumerações, contagens, IDs e índices recebidos pela API C.
2. Impor limites de componentes, fios, pinos, eventos, memória e tamanho de projeto.
3. Não confiar em valores, grafos ou metadados fornecidos por arquivos importados.
4. Não executar scripts, macros, binários ou conteúdo arbitrário carregado por um projeto.
5. Não desserializar estruturas C diretamente de bytes externos.
6. Compilar o núcleo com warnings estritos; executar ASan/UBSan e fuzzing nas fronteiras.
7. Manter ownership de memória explícito na ABI.
8. Restringir permissões do desktop host e dos workflows CI ao mínimo necessário.
9. Não publicar pacotes até validar instalação, inicialização e encerramento em ambientes limpos.
10. Documentar limitações, ameaças residuais e versões suportadas.

## Estado

O motor C17 combinacional inicial possui testes de portas, grafo, ciclos, múltiplos drivers e fuzz smoke. O desktop Tauri já integra a simulação combinacional por ABI C; a API ainda não deve ser tratada como estabilizada. Uma API isolada de D flip-flop e um laboratório C17 estão implementados e testados; templates combinacionais de half/full adder, MUX e decoder também possuem testes. Latches, registradores, integração sequencial ao grafo e clock/event scheduling completos permanecem pendentes. Projetos JSON v1 já possuem validação defensiva, armazenamento local e import/export; fuzzing do parser e migrações de schema ainda estão pendentes. Empacotamento Linux e auditoria independente permanecem pendentes.

Consulte [docs/security/threat-model.md](docs/security/threat-model.md) para o modelo de ameaças atualizado.
