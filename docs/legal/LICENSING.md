# Licenciamento e propriedade intelectual

## Código-fonte

O código do BinLab Digital Logic Simulator é distribuído sob a licença **MIT**. O texto aplicável está em [LICENSE](../../LICENSE) e deve acompanhar cópias e redistribuições.

## Identidade visual

Os ativos de marca em `branding/` e `website/assets/` são disponibilizados sob **Creative Commons Attribution 4.0 International (CC BY 4.0)**, conforme [branding/LICENSE](../../branding/LICENSE). Atribuição recomendada: “BinLab logo — mnl-nox, CC BY 4.0”. A licença não concede direitos de marca ou endosso.

## Dependências

O projeto utiliza ferramentas e bibliotecas de terceiros na interface Web, shell desktop e motor nativo. O CI gera um inventário CycloneDX 1.5 a partir de Cargo metadata e dos package.json instalados em node_modules, além de SHA-256 dos artefatos de validação. Antes de release, a SBOM deve ser revisada contra os lockfiles, metadados upstream e conteúdo efetivamente empacotado; entradas sem licença declarada exigem triagem manual. Cada licença deve ser verificada a partir do repositório oficial e do pacote efetivamente distribuído.

Nenhuma licença de dependência deve ser inferida apenas pelo nome do projeto. Avisos de terceiros devem acompanhar os pacotes quando exigidos.

## Conteúdo didático

Livros, vídeos e materiais externos citados nos tutoriais não são incorporados ao repositório. Os links são referências; direitos autorais e termos de uso permanecem com seus autores e provedores. Diagramas, exercícios e textos originais do BinLab seguem a licença aplicável ao repositório, salvo indicação específica.

## Contribuições

Contribuidores devem ter direito de licenciar suas alterações sob MIT e preservar avisos de terceiros. O projeto não adota CLA neste momento. Conteúdo copiado de livros, vídeos, cursos ou outros projetos não deve ser incluído sem permissão ou licença compatível.

## Estado

O código-fonte e o pacote Web declaram MIT; o Cargo manifest também declara MIT. A identidade visual mantém CC BY 4.0 separada. A SBOM gerada no CI é inventário automatizado preliminar, não parecer jurídico nem aprovação automática de compatibilidade. O simulador ainda não tem release estável. A geração Python/Tkinter anterior está preservada em `archive/legacy-python/` e não é a linha de produto ativa.
