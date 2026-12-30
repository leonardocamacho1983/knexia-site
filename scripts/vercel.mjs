import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const identity = '3e00ea3cec82a243f9d0d5cf1729623c0d1cb36bd5da7e7fa9953022be1b13d1'
const projectName = 'knexia-site'
const projectHash = '8758606d396a4bef8f4311ff88469bcc582b98500332d095ab5b42221cda28a2'

function cli(args, stream = false) {
  try {
    return execFileSync('vercel', [...args, '--non-interactive'], {
      cwd: root, encoding: 'utf8', stdio: stream ? 'inherit' : ['ignore', 'pipe', 'pipe'],
    })
  } catch {
    throw new Error('Falha em vercel ' + args[0] + '. Confira a instalação, a rede e o login corporativo.')
  }
}

function account() {
  const { email, team } = JSON.parse(cli(['whoami', '--format', 'json']))
  const key = email.trim().toLowerCase() + ':' + team.id
  if (createHash('sha256').update(key).digest('hex') !== identity || !team.slug) {
    throw new Error('Conta ou equipe incorreta. Entre na conta corporativa da Knexia.')
  }
  console.log('Conta corporativa e equipe verificadas.')
  return team
}

function run([mode = 'check', ...extra]) {
  if (extra.length || !['account', 'check', 'dry', 'preview', 'production'].includes(mode)) {
    throw new Error('Uso: node scripts/vercel.mjs [account|check|dry|preview|production]')
  }
  const team = account()
  if (mode === 'account') return
  const link = JSON.parse(readFileSync(new URL('../.vercel/project.json', import.meta.url), 'utf8'))
  if (link.orgId !== team.id || link.projectName !== projectName ||
      createHash('sha256').update(link.projectId || '').digest('hex') !== projectHash) {
    throw new Error('O vínculo local não corresponde ao projeto corporativo.')
  }
  for (const [name, value] of Object.entries({
    VERCEL_PROJECT_ID: link.projectId, VERCEL_ORG_ID: team.id, VERCEL_TEAM_ID: team.id,
  })) {
    if (process.env[name] && process.env[name] !== value) {
      throw new Error(name + ' diverge do destino corporativo.')
    }
  }
  const scope = ['--scope', team.slug]
  cli(['project', 'inspect', ...scope])
  const { projects } = JSON.parse(cli(['project', 'ls', '--filter', projectName, '--format', 'json', ...scope]))
  const project = projects.find(p => p.name === projectName && p.id === link.projectId)
  if (!project) {
    throw new Error('O projeto remoto diverge do vínculo local.')
  }
  console.log('Destino verificado: ' + team.slug + '/' + projectName)
  if (mode === 'check') return
  const flags = mode === 'dry' ? ['--dry'] : ['--target', mode]
  cli(['deploy', ...scope, '--project', project.id, ...flags], true)
}

try {
  run(process.argv.slice(2))
} catch (error) {
  console.error('Vercel bloqueada:', error.code === 'ENOENT' ? 'Vínculo local ausente.' : error.message)
  process.exitCode = 1
}
