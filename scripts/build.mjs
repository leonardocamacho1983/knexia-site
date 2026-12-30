import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { Script } from 'node:vm'

const src = file => readFileSync('src/' + file, 'utf8')
const emitir = (file, body) => writeFileSync('dist/' + file, body)
const base = 'https://kinexia.com.br/'
const scripts = {
  menu: src('menu.js'),
  inicio: src('inicio.js'),
  consultor: ['canal.js', 'leituras.js', 'escuta.js', 'consultor.js'].map(src).join('\n'),
}
const js = src('kinexia.js').replace(/@(menu|inicio|consultor)@/g, (_, name) => scripts[name])
new Script(js, { filename: 'site.js' })
const css = ['estilo.css', 'areas.css', 'vale.css', 'consultor.css']
  .map(src).join('\n').replaceAll('@font-face{', '@font-face{font-display:swap;')
const html = src('index.tpl').replaceAll('@base@', base)
mkdirSync('dist', { recursive: true })
cpSync('src/assets', 'dist/assets', { recursive: true })
emitir('index.html', html)
emitir('site.js', js)
emitir('estilo.css', css)
emitir('robots.txt', 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ' + base + 'sitemap.xml\n')
emitir('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + base + '</loc></url></urlset>\n')
