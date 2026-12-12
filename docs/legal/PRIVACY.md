# Política de privacidade — BinLab Digital Logic Simulator

**Vigência:** 10 de dezembro de 2026  
**Escopo:** bancada Web em desenvolvimento, scaffold desktop Tauri 2 e site institucional estático.

## 1. Resumo

O BinLab é projetado como aplicativo local-first. A versão em desenvolvimento não exige conta, backend remoto, sincronização em nuvem ou telemetria. A bancada atual processa entradas lógicas localmente no navegador; no desktop Tauri, o caso de uma porta selecionada é enviado pelo IPC local ao motor C17 dentro do próprio processo do aplicativo.

Esta política descreve o comportamento do código atual, não garante que futuras versões mantenham o mesmo comportamento. Qualquer recurso de rede, analytics, sincronização ou conta exige revisão desta política antes de ser ativado.

## 2. Dados processados

Na versão atual, o simulador processa tipo de porta, valores binários de entrada, estrutura mínima de componentes/conexões usada no teste de uma porta e resultado lógico retornado pelo motor.

O scaffold ainda não implementa abertura/salvamento de projetos, histórico, contas ou armazenamento remoto. Quando persistência local for adicionada, os arquivos serão processados no dispositivo e a UI deverá explicar claramente os caminhos e permissões utilizados.

## 3. Transmissão e compartilhamento

O aplicativo Web/Desktop não envia entradas lógicas ou projetos para um servidor do BinLab. A chamada da UI para o motor C17 no desktop usa IPC local do Tauri; não é uma chamada HTTP remota.

O site institucional contém links externos para GitHub, Pearson, YouTube, All About Circuits e Nand2Tetris. O navegador só acessa esses destinos quando o visitante seleciona um link. Esses provedores podem tratar dados técnicos conforme suas próprias políticas.

## 4. Armazenamento e retenção

A bancada atual mantém o estado da interação em memória durante a sessão. Não há banco de dados do BinLab, sincronização ou histórico persistente implementado. O sistema operacional e o navegador podem manter caches e logs fora do controle do aplicativo.

Quando projetos locais forem implementados, o usuário deverá controlar a localização e a exclusão dos arquivos. Nenhum arquivo será carregado para serviço remoto sem consentimento explícito e documentação prévia.

## 5. Site institucional

O site estático é publicado pelo GitHub Pages. Não foram adicionados formulários, contas, analytics, pixels de rastreamento ou chamadas a uma API do BinLab. O provedor de hospedagem pode processar IP, user-agent, horários de acesso e outros dados técnicos segundo seus termos e política de privacidade.

## 6. Segurança e conteúdo

Não importe arquivos ou projetos que você não tenha autorização para usar. O simulador não deve executar código arbitrário embutido em projetos. Vulnerabilidades devem ser reportadas de forma privada conforme [SECURITY.md](../../SECURITY.md), sem publicar dados sensíveis em issues.

## 7. Serviços de terceiros

O repositório e o site são hospedados pelo GitHub. Links didáticos apontam para sites de terceiros. O BinLab não controla as práticas de privacidade desses provedores; consulte as políticas oficiais de cada serviço.

## 8. Alterações futuras

Esta política deve ser atualizada antes da introdução de abertura/salvamento de projetos, telemetria, analytics, sincronização, backend, contas, serviços de IA, atualização automática ou qualquer comunicação de rede do aplicativo.

Mudanças materiais devem constar no changelog e ser associadas à versão do software.

## 9. Contato

Para questões não sensíveis de privacidade, abra uma issue no repositório. Para vulnerabilidades, use o processo privado indicado em [SECURITY.md](../../SECURITY.md). Não publique senhas, tokens, arquivos privados ou dados pessoais.
