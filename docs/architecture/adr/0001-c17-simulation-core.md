# ADR 0001 — C17 como núcleo de simulação

- **Status:** aceito para o MVP; sujeito a revisão após protótipo de integração.
- **Data:** 2026-12-10.

## Contexto

O simulador precisa de semântica determinística, execução rápida em circuitos maiores e reutilização entre desktop e eventual WebAssembly. A lógica não deve ficar distribuída entre componentes React ou depender do framework de interface.

## Decisão

Implementar o motor de simulação em C17, com API pública C pequena e versionada. A interface será responsável por edição e apresentação; o motor será a autoridade para validação e resultados lógicos.

## Consequências

- CMake é a ferramenta inicial de build.
- O motor usa tipos e estruturas explicitamente definidos e códigos de status.
- A API não transfere ownership implícito de memória para o consumidor.
- Sanitizers, warnings estritos e testes C são obrigatórios no CI.
- A integração com desktop/WebAssembly será avaliada por adaptadores separados.
- Não usar C para UI, conteúdo didático ou glue sem justificativa técnica.

## Alternativas consideradas

- **TypeScript puro:** integração simples com React, mas duplicaria a lógica no desktop ou exigiria manter dois motores.
- **Python:** fácil prototipagem, mas não atende tão bem a um núcleo nativo compartilhado com ABI estável.
- **C++:** oferece abstrações úteis, mas C17 mantém a ABI simples e reduz dependências de runtime.
- **Rust:** boa segurança de memória, porém o requisito do projeto é utilizar C nos pontos críticos e a ABI C permite interoperabilidade futura.

## Riscos

C exige disciplina explícita de ownership, limites e validação. Esses riscos são tratados com API limitada, testes adversariais, sanitizers, fuzzing e revisão de código. A decisão deve ser revista se a complexidade de integração ou segurança superar os benefícios.
