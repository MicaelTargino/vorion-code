# Manutenção e revisão

## Aplicação

Na raiz:

```sh
npm ci
npm run dev
```

Para validar e inspecionar a exportação estática:

```sh
npm run lint
npm run build
python -m http.server 4173 --directory out
```

Abra `http://127.0.0.1:4173/`. O projeto usa `output: "export"`; a prévia de produção é servida de `out/`.

## Revisões de navegador

As ferramentas têm pacote próprio para não adicionar dependências de revisão ao build da aplicação. Requerem Node.js 22.19 ou superior por causa do Lighthouse; o workflow da aplicação continua independente, usando Node 20. Instale a partir da raiz:

```sh
npm ci --prefix scripts/review
```

Com a prévia já em execução, rode os comandos sequencialmente:

```sh
npm run accessibility --prefix scripts/review
npm run production --prefix scripts/review
npm run scene --prefix scripts/review
npm run lighthouse --prefix scripts/review
```

É necessário ter Chrome instalado; `production` também verifica Edge. As ferramentas usam os canais do Playwright. Para instalações fora dos locais padrão, configure `CHROME_PATH` e `EDGE_PATH` com os executáveis.

| Variável opcional | Padrão |
| --- | --- |
| `REVIEW_URL` | `http://127.0.0.1:4173/` |
| `REVIEW_DIR` | `_local/review-results/current`, relativo à raiz do projeto |
| `CHROME_PATH` | Canal `chrome` do Playwright |
| `EDGE_PATH` | Canal `msedge` do Playwright |

`accessibility` coleta capturas em várias larguras, navegação do menu e resultados do axe-core; examine o JSON e as imagens para avaliar os achados. `production` valida cena, formulário vazio, âncoras e erros de página em cenários de Chrome e Edge. `scene` verifica animação e alternativa sem WebGL. `lighthouse` produz HTML e JSON para mobile e desktop, medindo desempenho e acessibilidade, e utiliza a porta local 9222 para depuração do Chrome.

Os scripts não enviam mensagens reais pelo formulário. Os resultados não substituem revisão manual de contraste, leitor de tela, Safari/iPhone ou entrega de e-mail. Evite executar várias revisões ao mesmo tempo: a disputa por CPU/GPU afeta tempos de espera e métricas.

## Histórico de qualidade

As revisões locais de 29/10/2026, preservadas em `_local/review-results/`, registraram desempenho Lighthouse de 88 mobile / 99 desktop e acessibilidade 100/100. A rodada final passou lint, build e verificações de navegador após o ajuste de PostCSS, sem repetir Lighthouse. Esses resultados pertencem à versão e ao ambiente daquela revisão.

## Preparar a identidade visual

```sh
python -m pip install -r scripts/requirements.txt
python scripts/prepare-brand.py
```

Requer os originais em `_local/brand/VorionCode/`, incluindo `Poppins.zip`. O script atualiza assets em `public/` e fontes e ícone em `src/app/`. Um clone usa os assets já versionados e não precisa executar essa preparação. Confira os arquivos gerados antes de incluí-los em um commit.

## Publicação

O workflow em `.github/workflows/deploy.yml` executa instalação limpa, lint, auditoria de dependências de produção e build. Push em `main` aciona publicação no GitHub Pages. Configure `CONTACT_EMAIL` e `FORM_ENDPOINT` nas variáveis do repositório conforme o README.
