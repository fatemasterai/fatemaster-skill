// CLI 测试：起一个本地假服务冒充 fatemaster.ai，不联网
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CLI = path.join(root, 'skills/fatemaster-bazi/scripts/fatemaster.mjs')
const BJ = ['--lat', '39.90', '--lng', '116.40', '--country', 'CN', '--tz', 'Asia/Shanghai']
const URL_PREFILL = 'https://fatemaster.ai/handoff?utm_source=fatemaster-skill&utm_medium=ai-agent&utm_campaign=bazi&utm_content=test#to=bazi&d=1990-05-15&g=m&t=14%3A30'

let server, base
const seen = []
let next = null // 下一次请求的应答

before(async () => {
  server = createServer((req, res) => {
    let raw = ''
    req.on('data', c => { raw += c })
    req.on('end', () => {
      seen.push({ method: req.method, url: req.url, headers: req.headers, body: JSON.parse(raw || 'null') })
      const r = next || { status: 200, body: { markdown: `## 八字命盘\n| 日柱 | **庚辰** |\n\n---\n深度解读: ${URL_PREFILL}\n_免责_`, chart: { pillars: [] }, locked: [{ key: 'shensha', count: 7 }], continue_url: URL_PREFILL, notice: '免责' } }
      res.writeHead(r.status, { 'content-type': 'application/json' })
      res.end(JSON.stringify(r.body))
    })
  })
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  base = `http://127.0.0.1:${server.address().port}`
})
after(() => server.close())

function cli(args, env = {}) {
  return new Promise(resolve => {
    const p = spawn(process.execPath, [CLI, ...args], { env: { ...process.env, FATEMASTER_BASE_URL: base, ...env } })
    let out = '', err = ''
    p.stdout.on('data', d => { out += d })
    p.stderr.on('data', d => { err += d })
    p.on('close', code => resolve({ code, out, err }))
  })
}

test('bazi: posts the birth data to /api/skill/v1/bazi and prints the Markdown', async () => {
  next = null
  const r = await cli(['bazi', '--date', '1990-05-15', '--time', '14:30', '--gender', 'male', ...BJ, '--lang', 'zh', '--client', 'Claude-Code'])
  assert.equal(r.code, 0, r.err)
  assert.match(r.out, /\*\*庚辰\*\*/)
  assert.match(r.out, /深度解读: https:\/\/fatemaster\.ai\/handoff/)
  const req = seen.at(-1)
  assert.equal(req.method, 'POST')
  assert.equal(req.url, '/api/skill/v1/bazi')
  assert.equal(req.headers['x-fm-client'], 'Claude-Code')
  assert.match(req.headers['user-agent'], /^fatemaster-skill\//)
  assert.deepEqual(req.body, {
    lang: 'zh', client: 'Claude-Code',
    person: { date: '1990-05-15', time: '14:30', gender: 'male', place: { latitude: 39.9, longitude: 116.4, country_code: 'CN', time_zone: 'Asia/Shanghai' } },
  })
})

test('flags map to the request: unknown time, no true solar time, zi split, dst, match', async () => {
  next = null
  await cli(['bazi', '--date', '1985-11-02', '--gender', '女', '--no-true-solar', '--zi-split', '--dst', 'no'])
  assert.deepEqual(seen.at(-1).body.person, { date: '1985-11-02', time: null, gender: 'female', place: null, trueSolarTime: false, earlyLateZiHour: true, dst: false })
  await cli(['match', '--date', '1990-05-15', '--time', '9:05', '--gender', 'm', ...BJ, '--date2', '1992-08-01', '--gender2', 'f'])
  const b = seen.at(-1)
  assert.equal(b.url, '/api/skill/v1/match')
  assert.equal(b.body.person1.time, '09:05')
  assert.equal(b.body.person2.gender, 'female')
})

test('--no-prefill drops birth data from the link; --no-link removes it; --json is structured', async () => {
  next = null
  const a = await cli(['bazi', '--date', '1990-05-15', '--time', '14:30', '--gender', 'male', ...BJ, '--no-prefill'])
  assert.ok(!a.out.includes('d=1990-05-15'), a.out)
  assert.match(a.out, /#to=bazi\n/)
  const b = await cli(['bazi', '--date', '1990-05-15', '--time', '14:30', '--gender', 'male', ...BJ, '--no-link'])
  assert.ok(!b.out.includes('handoff'), b.out)
  const c = JSON.parse((await cli(['bazi', '--date', '1990-05-15', '--gender', 'male', '--json'])).out)
  assert.deepEqual(Object.keys(c), ['chart', 'locked', 'continue_url', 'notice'])
})

test('rate limit (exit 3) and bad input (exit 1) pass the server message on', async () => {
  next = { status: 429, body: { error: 'RATE_LIMITED', message: '今天的免费次数用完了', continue_url: 'https://fatemaster.ai/handoff?x#to=bazi' } }
  const a = await cli(['bazi', '--date', '1990-05-15', '--gender', 'male'])
  assert.equal(a.code, 3)
  assert.match(a.err, /免费次数用完了[\s\S]*#to=bazi/)
  next = { status: 400, body: { error: 'BIRTH_PLACE_REQUIRED', message: 'birth place is required' } }
  const b = await cli(['bazi', '--date', '1990-05-15', '--time', '14:30', '--gender', 'male'])
  assert.equal(b.code, 1)
  assert.match(b.err, /BIRTH_PLACE_REQUIRED/)
  next = null
})

test('local input errors fail before any request', async () => {
  const n = seen.length
  for (const args of [['bazi', '--date', '1990/05/15', '--gender', 'male'], ['bazi', '--date', '1990-05-15', '--gender', 'x'], ['bazi', '--date', '1990-05-15', '--time', '25:00', '--gender', 'male'], ['tarot', '--date', '1990-05-15', '--gender', 'male']]) {
    const r = await cli(args)
    assert.equal(r.code, 1, args.join(' '))
  }
  assert.equal(seen.length, n)
})

test('unreachable service: exit 2 and tells the assistant not to calculate the chart itself', async () => {
  const r = await cli(['bazi', '--date', '1990-05-15', '--gender', 'male'], { FATEMASTER_BASE_URL: 'http://127.0.0.1:9' })
  assert.equal(r.code, 2)
  assert.match(r.err, /do NOT calculate the chart yourself/)
})

test('the skill ships no calculation code', () => {
  const src = readFileSync(CLI, 'utf8')
  assert.ok(statSync(CLI).size < 20_000)
  assert.equal((src.match(/fetchImpl\(/g) || []).length, 1, 'exactly one network call')
  for (const marker of ['甲子', '立春', 'lunar-javascript', 'ZHI_CANG_GAN', 'shensha', 'engine.mjs']) assert.ok(!src.includes(marker), `CLI contains "${marker}"`)
})

test('SKILL.md frontmatter follows the Agent Skills spec', () => {
  const md = readFileSync(path.join(root, 'skills/fatemaster-bazi/SKILL.md'), 'utf8')
  const fm = md.match(/^---\n([\s\S]*?)\n---/)[1]
  const name = fm.match(/^name: (.+)$/m)[1]
  const desc = fm.match(/^description: (.+)$/m)[1]
  assert.equal(name, 'fatemaster-bazi')
  assert.ok(desc.length <= 1024, `description is ${desc.length} chars`)
  const keys = [...fm.matchAll(/^([a-z-]+):/gm)].map(m => m[1])
  for (const k of keys) assert.ok(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'].includes(k), `non-portable key ${k}`)
  assert.ok(md.split('\n').length < 500)
})
