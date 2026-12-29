# Site da Knexia

Repositório público do site da Knexia. A branch `main` reúne as mudanças revisadas. Cada tarefa passa por uma branch curta e um pull request (PR).

## Preparar um novo clone

Depois de revisar o [hook de pré-envio](.githooks/pre-push), execute na raiz do repositório uma vez por clone.

```sh
git config --local pull.ff only
git config --local fetch.prune true
git config --local push.default simple
git config --local push.autoSetupRemote true
git config --local core.hooksPath .githooks
```

O hook bloqueia envios diretos para `main` neste clone. A regra local não se aplica à interface do GitHub ou a outros clones.

## Trabalhar em uma tarefa

1. Confira `git status -sb`. Se houver trabalho pendente, preserve as mudanças antes de trocar de branch. Com a árvore limpa, atualize a base e crie uma branch.

   ```sh
   git switch main
   git pull --ff-only origin main
   git switch -c feat/menu-mobile
   ```

   Use `feat/` para funcionalidades, `fix/` para correções, `docs/` para documentação e `chore/` para manutenção. Se o pull indicar divergência, inspecione o histórico antes de prosseguir.

2. Valide a mudança. Para alterações visuais, confira o resultado no celular e no desktop. Rode os testes e o build disponíveis. Revise os arquivos por nome e adapte os caminhos do exemplo.

   ```sh
   git status -sb
   git add -- src/menu.js src/menu.css
   git diff --cached --check
   git diff --cached
   ```

3. Confirme que o diff contém apenas arquivos públicos da tarefa. Mantenha credenciais, materiais internos e pacotes de marca fora do histórico. Faça commits pequenos, com tipo e descrição em português.

   ```sh
   git commit -m "feat: adiciona navegação no celular"
   git push -u origin HEAD
   ```

4. Abra um PR para `main` pelo GitHub ou com `gh pr create --base main`. Descreva o que mudou e como testar. Revise o diff e as verificações do PR. Após aprovação, use **Squash and merge** com um título que resuma a tarefa.

5. Depois do merge, volte à base atualizada.

   ```sh
   git switch main
   git pull --ff-only origin main
   git status -sb
   ```

## QA automatizado

O [robô de QA](.github/workflows/qa.yml) separa os resultados de três ambientes. **Demo** testa o robô com páginas fictícias. **Build** verifica a página inicial compilada. **Public** verifica a página inicial pública. Uma demonstração aprovada não comprova a qualidade do site.

| Quando | O que roda |
| --- | --- |
| PR para a `main` e atualização da `main` | Proteções de Git e Vercel, dependências, autoteste, scripts do site e auditoria do build |
| Todos os dias às 11h23 UTC | HTTPS, resposta 200 e HTML da página pública |
| Segunda às 11h17 UTC | Rotina completa com auditoria da página pública |
| Dia 1 às 11h37 UTC | Rotina completa e [roteiro mensal](qa/review.md) |
| Actions → QA → Run workflow | Rotina completa sob demanda |

Os horários são aproximados. Os agendamentos entram em vigor após a inclusão do workflow na `main`. Defina a variável de repositório `QA_SITE_URL` com o endereço HTTPS da página pública, sem parâmetros ou credenciais. Enquanto não houver build ou URL, confira os avisos de etapas pendentes.

### Ler o resultado

Em **Actions → QA**, abra a execução e leia o resumo. Nos artefatos ficam os relatórios Markdown e JSON e as capturas do Chromium por até 60 dias. Use apenas páginas públicas sem dados de clientes. O workflow não recebe tokens da Vercel nem envia formulários.

- **Bloqueio** faz o teste falhar. Exemplos incluem erros de execução, links internos 404 ou 410, conteúdo fora da tela e violações graves do axe. A verificação só impede merge se o GitHub exigir **QA Knexia** na proteção da branch.
- **Alerta** pede revisão. Inclui notas abaixo das metas, metadados ausentes e alterações visuais superiores a 1%. A medição de laboratório varia entre execuções.
- **Pendente** indica que faltam dados ou revisão humana. Os sinais de SEO, AEO e GEO ajudam a investigar o conteúdo. As citações reais, o INP e as conversões exigem dados externos.

### Rodar na raiz do repositório

Use Node.js 24, npm e Python 3.

```sh
npm ci --prefix qa --ignore-scripts
qa/node_modules/.bin/playwright install chromium firefox webkit
node --test qa/*.test.mjs
node qa/run.mjs demo
node qa/site.mjs
node qa/run.mjs build
```

Em produção, defina `QA_SITE_URL` e rode `python3 qa/home.py` para uma checagem rápida ou `node qa/run.mjs public` para a completa. Os relatórios locais ficam em uma pasta temporária indicada ao final da execução. Para escolher outra pasta, defina `QA_OUTPUT`.

### Integrar a aplicação

- A rotina usa `npm ci` na raiz quando há `package.json` e `package-lock.json`. Executa os scripts definidos entre `lint`, `typecheck`, `test`, `build`, `test:seo`, `test:a11y` e `test:e2e`. Se nenhum estiver definido, falha. Adicione jornadas específicas nos testes da aplicação.
- O servidor local procura `index.html` em `dist/`, `out/`, `build/` ou `public/`. Para renderização por servidor, adapte o comando de inicialização ao framework antes de exigir o teste.
- O robô usa Chromium a 390 e 1440 px, Firefox e WebKit em desktop. Confere até 30 links internos sem parâmetros por HEAD. As metas de laboratório ficam em [lab.mjs](qa/lab.mjs). Os testes de acessibilidade automáticos não cobrem toda a WCAG.
- Para comparar capturas, revise as imagens do primeiro build no GitHub e salve as aprovadas em `qa/baseline/mobile.png` e `qa/baseline/desktop.png`. A referência nunca é atualizada automaticamente.

## Vercel

Use a CLI da Vercel com a conta corporativa. O script confere o e-mail da sessão e o ID da equipe antes de consultar o projeto. O endereço e as credenciais ficam fora do repositório.

| Comando | Verificação ou ação |
| --- | --- |
| `node scripts/vercel.mjs account` | Confere a conta e a equipe, mesmo antes do vínculo. |
| `node scripts/vercel.mjs check` | Confere também o vínculo local e o projeto remoto `knexia-site`. |
| `node scripts/vercel.mjs dry` | Lista o que seria enviado, sem publicar. |
| `node scripts/vercel.mjs preview` | Publica uma prévia após validar o destino. |
| `node scripts/vercel.mjs production` | Publica em produção após validar o destino. |

Se a conta estiver incorreta, entre com o login corporativo usando `vercel login` e repita a verificação. Em um clone sem vínculo, confirme a conta antes de vincular o projeto existente. Revise a lista de arquivos com `dry` antes de publicar. A proteção vale para os comandos acima. O painel, a CLI direta e integrações externas não passam pelo script.
