// Página sintética apenas para testar o robô. Nenhuma chamada externa.
export function fixture(req, res) {
  const { pathname } = new URL(req.url, 'http://localhost')
  if (pathname === '/robots.txt') return res.end('User-agent: *\nAllow: /')
  if (pathname === '/sitemap.xml') return res.end('<urlset><url><loc>https://example.org/</loc></url></urlset>')
  if (pathname === '/favicon.ico') { res.writeHead(204); return res.end() }
  if (!['/', '/falha'].includes(pathname)) { res.writeHead(404); return res.end() }
  const broken = pathname === '/falha'
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end(`<!doctype html><html lang="pt-BR"><head>
    <meta charset="utf-8"><title>Página de teste do robô</title>
    <meta name="description" content="Demonstração interna das verificações de qualidade do site.">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="canonical" href="https://example.org/">
    <meta property="og:title" content="Teste"><meta property="og:image" content="https://example.org/teste.png">
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Exemplo"}</script>
    <style>body{font:18px sans-serif;color:#182b34;background:white;margin:6%}button{font:inherit;padding:12px}</style>
    </head><body><main>
    ${broken ? '<div style="width:900px">Erro de largura</div><a href="/ausente">Destino ausente</a><button></button>' :
      '<h1>Teste automatizado</h1><a href="#ajuda">Ir para a ajuda</a>'}
    <h2 id="ajuda">Como funciona o teste?</h2><p>O navegador verifica se consegue abrir um conteúdo na página.</p>
    <details><summary>Mostrar resposta</summary><p>Resposta visível.</p></details>
    </main></body></html>`)
}
