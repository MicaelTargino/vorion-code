# Organização do projeto

O projeto ativo é uma landing page estática em Next.js, React e TypeScript. Os comandos npm da aplicação são executados na raiz `vorion/`.

| Caminho | Responsabilidade |
| --- | --- |
| `src/app/` | Composição da página, layout global, estilos, fontes e metadados de SEO. |
| `src/components/sections/` | Seções da página e formulário de contato. |
| `src/components/layout/` | Navegação, rodapé e integração do scroll. |
| `src/components/ui/` | Componentes pequenos compartilhados pelas seções. |
| `src/components/brand/` | Componente da marca. |
| `src/components/three/` | Cena WebGL, controle de câmera, shaders e alternativa sem WebGL. |
| `src/components/visuals/` | Efeitos visuais em Canvas 2D. |
| `src/content/` | Conteúdo textual; atualmente português brasileiro. |
| `src/lib/` | Configuração do site, contato e integrações de animação e scroll. |
| `public/` | Assets publicados: marca, equipe, projetos, imagem social e domínio. |
| `scripts/` | Preparação da marca e ferramentas reutilizáveis de revisão. |
| `docs/` | Documentação técnica versionada. |
| `.github/workflows/` | Validação e publicação no GitHub Pages. |

`src/app/page.tsx` compõe as seções. Os textos vêm de `src/content/`; dados de contato e endereço do site ficam em `src/lib/site-config.ts`. O formulário usa endpoint público configurável ou abre o aplicativo de e-mail. Não há backend próprio.

O build gera `out/`. `.next/`, `out/` e `node_modules/` são gerados e ignorados pelo Git.

## Materiais locais

`_local/` guarda originais da marca, cópias antigas, históricos arquivados e resultados de revisão. Essa pasta é ignorada pelo Git e excluída de ESLint e TypeScript. Seus arquivos precisam de backup separado caso devam ser preservados fora desta máquina.

Os scripts antigos em `_local/review-tools/` e os registros em `_local/organization/` são históricos. Use `scripts/review/` para novas revisões. Não execute novamente os scripts da reorganização anterior.

## Critério para novos arquivos

Mantenha código de uma seção junto das seções até haver uso compartilhado real. Componentes genéricos vão em `ui/`; texto editorial em `content/`; integrações compartilhadas em `lib/`. Ferramentas necessárias em um novo clone devem ficar em `scripts/`, com suas dependências declaradas. Capturas e relatórios gerados ficam em `_local/`.
