# Licenciamento e propriedade intelectual

## Código-fonte

A partir da migração de licença, o código do BinLab Digital Logic Simulator é distribuído sob **Apache License 2.0**. O texto integral está em [LICENSE](../../LICENSE), e o aviso de distribuição está em [NOTICE](../../NOTICE).

A alteração de licença aplica-se aos direitos que o projeto tem autorização para relicenciar. A existência deste arquivo não substitui a verificação de direitos autorais de contribuidores, código importado ou conteúdo de terceiros.

## Identidade visual

Os ativos de marca em `branding/` são disponibilizados sob **Creative Commons Attribution 4.0 International (CC BY 4.0)**, conforme [branding/LICENSE](../../branding/LICENSE). Atribuição recomendada: “BinLab logo — mnl-nox, CC BY 4.0”. A licença não concede direitos de marca ou endosso.

## Dependências

O projeto utiliza ferramentas e bibliotecas de terceiros na interface Web, shell desktop e motor nativo. O CI gera um inventário CycloneDX a partir dos manifests e lockfiles. Antes de release, a SBOM deve ser revisada contra os lockfiles, metadados upstream e conteúdo efetivamente empacotado; entradas sem licença declarada exigem triagem manual. Cada licença deve ser verificada a partir do repositório oficial e do pacote efetivamente distribuído.

Nenhuma licença de dependência deve ser inferida apenas pelo nome do projeto. Avisos de terceiros devem acompanhar os pacotes quando exigidos. A licença Apache-2.0 do BinLab não substitui nem altera as licenças das dependências.

## Conteúdo didático

Livros, vídeos e materiais externos citados nos tutoriais não são incorporados ao repositório. Os links são referências; direitos autorais e termos de uso permanecem com seus autores e provedores. Diagramas, exercícios e textos originais do BinLab seguem a licença aplicável ao repositório, salvo indicação específica.

## Contribuições

Contribuições submetidas para inclusão no projeto serão oferecidas sob Apache-2.0, salvo acordo escrito separado. Contribuidores devem ter direito de submeter o conteúdo e preservar avisos de terceiros. Conteúdo copiado de livros, vídeos, cursos ou outros projetos não deve ser incluído sem permissão ou licença compatível.

A relicença de contribuições preexistentes depende dos direitos concedidos por seus autores. Antes de mesclar esta migração na branch principal, deve ser verificado se o projeto detém direitos suficientes sobre todas as contribuições cobertas ou se avisos/licenças originais precisam ser preservados.

## Estado

Os metadados do código, pacote Web, Cargo e Tauri declaram Apache-2.0. A identidade visual mantém CC BY 4.0 separada; o pacote Python arquivado mantém MIT em escopo próprio. A SBOM gerada no CI é inventário automatizado preliminar, não parecer jurídico nem aprovação automática de compatibilidade. O simulador ainda não tem release estável. A geração Python/Tkinter anterior está preservada em `archive/legacy-python/` e deve ser avaliada separadamente se for redistribuída.

Este documento é informativo e não constitui aconselhamento jurídico.
