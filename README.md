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
