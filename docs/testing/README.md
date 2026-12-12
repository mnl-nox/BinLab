# Estratégia de testes

## Camadas

### Motor C
- Testes unitários para cada porta e função de resolução.
- Tabelas verdade completas.
- Testes de limites: contagens máximas, índices, IDs duplicados, ponteiros nulos e buffers.
- Testes de integração para somadores, multiplexadores, registradores e ALU.
- Propriedades: determinismo, equivalência de expressões e invariantes do grafo.
- Fuzzing de funções públicas e parser de projetos.
- AddressSanitizer e UndefinedBehaviorSanitizer em CI; Valgrind como validação complementar.

### Adaptador
- Testar contrato C ABI, ownership, códigos de erro e versionamento.
- Testar conversões de tipos e limites antes de chamar o motor.
- Nunca passar ponteiros arbitrários vindos da UI.

### Interface
- Testes de componentes e interações.
- Testes de teclado, foco, contraste e leitores de tela.
- Testes de sincronização: animações refletem snapshots do motor.
- Testes de undo/redo, importação e exportação.

### Empacotamento
- Build em runner limpo.
- Instalação e remoção em ambientes Debian/Ubuntu, Fedora e distribuição Flatpak escolhida.
- Smoke test de abertura, criação, simulação e encerramento.
- Verificação de dependências, checksums e SBOM.

## Critério

Build bem-sucedido não equivale a produto validado. Cada formato de pacote anunciado precisa de teste de instalação e execução em ambiente representativo. Falhas conhecidas devem constar nas notas de release.
