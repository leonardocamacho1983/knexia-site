import { existsSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

if (!existsSync('package.json')) {
  console.log('::notice::Sem package.json. Verificações da aplicação ainda não executadas.')
  process.exit(0)
}

const { scripts = {} } = JSON.parse(readFileSync('package.json', 'utf8'))
const checks = ['lint', 'typecheck', 'test', 'build', 'test:seo', 'test:a11y', 'test:e2e']
const missing = checks.filter(name => !scripts[name])
if (missing.length) console.log('::notice::Scripts ainda ausentes: ' + missing.join(', '))
if (missing.length === checks.length) throw new Error('Nenhuma verificação do site configurada.')
if (!existsSync('package-lock.json')) {
  throw new Error('Inclua o lockfile do npm ou adapte a instalação ao gerenciador do site.')
}

const npm = (...args) => execFileSync('npm', args, { stdio: 'inherit' })
npm('ci')
for (const name of checks) {
  if (scripts[name]) npm('run', name)
}
