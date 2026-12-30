import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

test('o hook permite uma branch de trabalho e bloqueia qualquer envio para main', () => {
  const send = input => spawnSync('.githooks/pre-push', { input }).status
  const branch = 'refs/heads/feat/teste abc refs/heads/feat/teste def\n'
  assert.equal(send(branch), 0)
  assert.equal(send(branch + 'HEAD abc refs/heads/main def\n'), 1)
  assert.equal(send('(delete) 0 refs/heads/main def\n'), 1)
})

test('credenciais locais e pacotes de referência ficam fora do Git e do deploy', () => {
  const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0')
  const privatePath = /(^|\/)(\.env(\..+)?|\.vercel|[^/]+\.(key|pem))($|\/)|^[^/]+\.zip$|^(Design-System[^/]*|Em-operacao|Motion|Portal)\/|^Kinexia-.*\.html$/i
  assert.deepEqual(files.filter(file => /^Kinexia-[^/]+\//i.test(file) ||
    (privatePath.test(file) && !file.endsWith('.env.example'))), [])
  const ignore = readFileSync('.vercelignore', 'utf8').split(/\r?\n/)
  for (const rule of ['.env', '.env.*', '*.key', '*.pem', '/*.zip', '/Design-System*/',
    '/Em-operacao/', '/Motion/', '/Portal/', '/Kinexia-*.html', '/Kinexia-*/', '/qa/']) {
    assert.ok(ignore.includes(rule), 'Regra ausente em .vercelignore: ' + rule)
  }
  for (const path of ['.env.local', '.vercel/project.json', 'private.key', 'marca.zip', 'Kinexia-Marca/test.svg', 'qa/results/report.json']) {
    execFileSync('git', ['check-ignore', '--no-index', '--quiet', path])
  }
})

test('o fluxo da Vercel só libera o destino validado', t => {
  // Substitui apenas os identificadores em uma cópia isolada. A CLI real fica fora do PATH.
  const dir = mkdtempSync(join(tmpdir(), 'knexia-qa-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  mkdirSync(join(dir, 'scripts'))
  mkdirSync(join(dir, '.vercel'))
  const hash = key => createHash('sha256').update(key).digest('hex')
  const script = readFileSync('scripts/vercel.mjs', 'utf8')
    .replace(/const identity = '[a-f0-9]{64}'/, "const identity = '" + hash('qa@example.org:team_test') + "'")
    .replace(/const projectHash = '[a-f0-9]{64}'/, "const projectHash = '" + hash('prj_test') + "'")
  writeFileSync(join(dir, 'scripts/vercel.mjs'), script)
  writeFileSync(join(dir, 'vercel'), `#!/bin/sh
case "$1 $2" in
  "whoami "*) echo "$ACCOUNT" ;;
  "project inspect") exit 0 ;;
  "project ls") echo "$PROJECTS" ;;
  "deploy "*) echo "SIMULADO $*" ;;
  *) exit 1 ;;
esac
`, { mode: 0o755 })
  function simulate({ email = 'qa@example.org', id = 'team_test', projectId = 'prj_test',
    remoteId = 'prj_test', args = ['production'], env = {} } = {}) {
    writeFileSync(join(dir, '.vercel/project.json'), JSON.stringify({
      orgId: 'team_test', projectId, projectName: 'knexia-site',
    }))
    return spawnSync(process.execPath, ['scripts/vercel.mjs', ...args], {
      cwd: dir, encoding: 'utf8', env: {
        PATH: dir, ACCOUNT: JSON.stringify({ email, team: { id, slug: 'qa' } }),
        PROJECTS: JSON.stringify({ projects: [{ name: 'knexia-site', id: remoteId }] }), ...env,
      },
    })
  }
  for (const scenario of [
    { email: 'outro@example.org' }, { id: 'team_wrong' }, { remoteId: 'prj_wrong' },
    { projectId: 'prj_new', remoteId: 'prj_new' }, { env: { VERCEL_PROJECT_ID: 'prj_wrong' } },
    { args: ['preview', '--prod'] },
  ]) {
    const result = simulate(scenario)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Vercel bloqueada/)
    assert.doesNotMatch(result.stdout, /SIMULADO/)
  }
  for (const mode of ['preview', 'production', 'dry']) {
    const result = simulate({ args: [mode] })
    assert.equal(result.status, 0, result.stderr)
    const flag = mode === 'dry' ? '--dry' : '--target ' + mode
    assert.ok(result.stdout.includes('SIMULADO deploy --scope qa --project prj_test ' + flag))
  }
})
