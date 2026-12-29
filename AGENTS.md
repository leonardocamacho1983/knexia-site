# Fluxo de trabalho do site da Knexia

- Siga o [fluxo do README](README.md). Antes de editar, confira a branch, o remoto e o estado dos arquivos. Preserve alterações do usuário.
- Para uma tarefa nova, parta da `main` atualizada e crie uma branch por assunto. Continue na branch atual quando a tarefa já estiver em andamento.
- Este repositório é público. Adicione arquivos por caminho explícito. Revise o diff preparado e exclua segredos, referências internas e artefatos de build.
- Execute as verificações disponíveis e informe o que foi testado e o que ficou pendente.
- Rode `node --test qa/setup.test.mjs` na raiz e confira as etapas de [QA](README.md#qa-automatizado). Não informe como aprovados os testes que não foram executados.
- Use commits pequenos em português no formato `tipo: descrição`. Envie a branch de trabalho e abra PR para `main` quando a publicação estiver autorizada. Não faça push direto para `main`, force push ou merge sem autorização.

## Vercel

- Use exclusivamente a conta corporativa e a equipe validadas por `node scripts/vercel.mjs account`. Nunca use outra conta como alternativa.
- Antes de agir sobre o projeto, rode `node scripts/vercel.mjs check`. Se falhar, interrompa a operação. Criação ou novo vínculo exigem autorização e verificação prévia com `account`.
- Para deploy, use somente `node scripts/vercel.mjs preview` ou `node scripts/vercel.mjs production` com autorização para o ambiente. Não use deploy direto, outro conector ou integração automática que ignore a validação.
