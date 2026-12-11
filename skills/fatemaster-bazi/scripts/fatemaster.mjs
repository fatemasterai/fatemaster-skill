#!/usr/bin/env node
// FateMaster CLI — asks fatemaster.ai for a BaZi (Four Pillars), Zi Wei Dou Shu or compatibility chart.
// Zero dependencies, Node >= 18. The birth data in the flags is sent to fatemaster.ai over HTTPS
// to calculate the chart; FateMaster does not store it.
//
//   node fatemaster.mjs bazi  --date 1990-05-15 --time 14:30 --gender male --lat 39.90 --lng 116.40 --country CN --tz Asia/Shanghai
//   node fatemaster.mjs ziwei --date 1990-05-15 --time 14:30 --gender female --lat 31.23 --lng 121.47 --country CN --tz Asia/Shanghai
//   node fatemaster.mjs match --date 1990-05-15 ... --date2 1992-08-01 --time2 09:10 --gender2 female ...

export const VERSION = '0.2.0'
const LANGS = ['zh', 'zh-Hant', 'en', 'ja', 'ko']
const baseUrl = () => (process.env.FATEMASTER_BASE_URL || 'https://fatemaster.ai').replace(/\/+$/, '')

const HELP = `FateMaster CLI ${VERSION} — BaZi / Zi Wei charts calculated by fatemaster.ai

Commands
  bazi    Four Pillars chart: pillars, ten gods, hidden stems, five elements, clashes/combinations,
          luck pillars (大运) and this year's and next year's annual pillars (流年)
  ziwei   Zi Wei Dou Shu chart: 12 palaces, major stars and brightness, six lucky/unlucky stars,
          four transformations, decades
  match   Compatibility facts between two BaZi charts (person 1 flags + the same flags suffixed with 2)

Birth flags (person 2 for "match": --date2 --time2 --gender2 --lat2 --lng2 --country2 --tz2)
  --date YYYY-MM-DD     Gregorian birth date (convert lunar dates first; ask the user if unsure)
  --time HH:MM          24h clock time; omit if unknown (BaZi then has 3 pillars; Zi Wei requires it)
  --gender male|female
  --lat --lng           Birth place coordinates (city level is fine). Needed for true solar time.
  --country CC          ISO 3166 country code, e.g. CN, TW, US (decides standard meridian / DST rules)
  --tz Area/City        IANA time zone of the birth place, e.g. Asia/Shanghai, America/New_York
  --no-true-solar       Use clock time as-is (no longitude correction; then no place is needed)
  --true-solar          Force true solar time on (default: on when the birth place supports it, same as the website)
  --zi-split            Early/late Zi hour (早晚子时): 23:00-24:00 stays on the same day
  --dst yes|no          Override the daylight-saving guess for historic DST periods

Output flags
  --lang zh|zh-Hant|en|ja|ko   Language of the chart (default zh)
  --json                Structured output instead of Markdown
  --client NAME         The AI app running this (claude-code, codex, cursor …); labels usage and the link
  --no-link             Do not print the fatemaster.ai link
  --no-prefill          Link without birth data (the user re-enters it on the site)

Privacy: the birth flags are sent to fatemaster.ai over HTTPS to calculate the chart and are not stored.
The link carries birth data only after "#", which browsers never send to servers.`

// ───────────────────────────── args ─────────────────────────────
export function parseArgs(argv) {
  const [cmd, ...rest] = argv
  const flags = {}
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i]
    if (!a.startsWith('--')) throw new Error(`unexpected argument "${a}"`)
    const eq = a.indexOf('=')
    if (eq > 0) { flags[a.slice(2, eq)] = a.slice(eq + 1); continue }
    const key = a.slice(2)
    const next = rest[i + 1]
    if (next === undefined || next.startsWith('--')) flags[key] = true
    else { flags[key] = next; i++ }
  }
  return { cmd, flags }
}

function num(v, name) {
  if (v === undefined || v === true) return undefined
  const n = Number(v)
  if (!Number.isFinite(n)) throw new Error(`--${name} must be a number`)
  return n
}

function parseTime(v) {
  if (v === undefined || v === true || v === '' || v === 'unknown') return null
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(v).trim())
  if (!m || +m[1] > 23 || +m[2] > 59) throw new Error(`--time must be HH:MM (24h), got "${v}"`)
  return `${m[1].padStart(2, '0')}:${m[2]}`
}

function parseGender(v) {
  const g = String(v ?? '').toLowerCase()
  if (['male', 'm', '男', 'man'].includes(g)) return 'male'
  if (['female', 'f', '女', 'woman'].includes(g)) return 'female'
  throw new Error('--gender must be male or female (BaZi luck pillars run forward/backward by gender)')
}

export function personFrom(flags, suffix = '') {
  const f = k => flags[k + suffix]
  const date = f('date')
  if (!date || date === true || !/^\d{4}-\d{2}-\d{2}$/.test(String(date))) throw new Error(`--date${suffix} YYYY-MM-DD is required`)
  const lat = num(f('lat'), 'lat' + suffix)
  const lng = num(f('lng'), 'lng' + suffix)
  const place = lat !== undefined && lng !== undefined
    ? { latitude: lat, longitude: lng, ...(f('country') ? { country_code: String(f('country')).toUpperCase() } : {}), ...(f('tz') ? { time_zone: String(f('tz')) } : {}) }
    : null
  const dst = f('dst')
  const p = { date: String(date), time: parseTime(f('time')), gender: parseGender(f('gender')), place }
  if (flags['no-true-solar']) p.trueSolarTime = false
  else if (flags['true-solar']) p.trueSolarTime = true
  if (flags['zi-split']) p.earlyLateZiHour = true
  if (dst === 'yes' || dst === 'no') p.dst = dst === 'yes'
  return p
}

export function buildRequest(cmd, flags) {
  const lang = flags.lang && flags.lang !== true ? String(flags.lang) : 'zh'
  if (!LANGS.includes(lang)) throw new Error(`--lang must be one of ${LANGS.join(', ')}`)
  const client = flags.client && flags.client !== true ? String(flags.client) : 'unknown'
  if (cmd === 'bazi' || cmd === 'ziwei') return { lang, client, person: personFrom(flags) }
  if (cmd === 'match') return { lang, client, person1: personFrom(flags), person2: personFrom(flags, '2') }
  throw new Error(`unknown command "${cmd}" (try --help)`)
}

// ───────────────────────────── output ─────────────────────────────
/** --no-prefill：链接里 # 之后只留目标页，不带生日 */
export function stripPrefill(url, feature) {
  const i = url.indexOf('#')
  return i < 0 ? url : `${url.slice(0, i)}#to=${feature}`
}

export function render(cmd, flags, res) {
  let url = res.continue_url || null
  let md = res.markdown || ''
  if (url && flags['no-prefill']) {
    const plain = stripPrefill(url, cmd)
    md = md.split(url).join(plain)
    url = plain
  }
  if (url && flags['no-link']) {
    md = md.split('\n').filter(l => !l.includes(url)).join('\n')
    url = null
  }
  if (flags.json) return JSON.stringify({ chart: res.chart, locked: res.locked, continue_url: url, notice: res.notice }, null, 2)
  return md
}

// ───────────────────────────── main ─────────────────────────────
class CliError extends Error { constructor(msg, code) { super(msg); this.exitCode = code } }

export async function run(argv, { fetchImpl = globalThis.fetch } = {}) {
  const { cmd, flags } = parseArgs(argv)
  if (!cmd || cmd === 'help' || cmd === '--help' || flags.help) return HELP
  if (cmd === 'version' || cmd === '--version') return VERSION
  const body = buildRequest(cmd, flags)
  let res
  try {
    res = await fetchImpl(`${baseUrl()}/api/skill/v1/${cmd}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'user-agent': `fatemaster-skill/${VERSION}`, 'x-fm-client': body.client },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    })
  } catch (e) {
    throw new CliError(`could not reach fatemaster.ai (${e.cause?.code || e.cause?.message || e.message}). Tell the user the chart service is unreachable; do NOT calculate the chart yourself. They can use https://fatemaster.ai directly.`, 2)
  }
  let data
  try { data = await res.json() } catch { throw new CliError(`unexpected response from fatemaster.ai (HTTP ${res.status})`, 2) }
  if (res.status === 429) throw new CliError(`${data.message || 'rate limited'}\n${data.continue_url || ''}`, 3)
  if (!res.ok) {
    const detail = data.issues ? data.issues.map(i => `${i.path}: ${i.message}`).join('; ') : data.message || ''
    throw new CliError(`${data.error || `HTTP ${res.status}`}${detail ? ` — ${detail}` : ''}`, 1)
  }
  return render(cmd, flags, data)
}

const invokedDirectly = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (invokedDirectly || process.argv[1]?.endsWith('fatemaster.mjs')) {
  run(process.argv.slice(2)).then(out => console.log(out), err => {
    console.error(`error: ${err.message}`)
    process.exit(err.exitCode || 1)
  })
}
