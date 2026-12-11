# FateMaster skill — BaZi & Zi Wei charts for AI assistants

**English** | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md)

An [Agent Skill](https://agentskills.io) that connects Claude Code, Codex, Cursor, Gemini CLI, Copilot, OpenClaw and other AI assistants to [fatemaster.ai](https://fatemaster.ai)'s Chinese astrology charts:

- **BaZi / Four Pillars of Destiny (八字 · 四柱)**: pillars, ten gods, hidden stems, five-element count, clashes and combinations, luck pillars (大运), this year's and next year's annual pillars (流年)
- **Zi Wei Dou Shu (紫微斗数)**: 12 palaces, 14 major stars with brightness, six lucky and six unlucky stars, four transformations, decades (大限)
- **Compatibility (合盘)**: stem and branch relations between two charts

Charts come from the same calculation the fatemaster.ai website uses: true solar time from birth longitude, year and month pillars that change at solar terms, early/late Zi hour, and historic DST. Your assistant reads the chart and explains it; it never makes up pillars.

**Privacy:** to calculate a chart, the script sends the birth date, time, gender and city coordinates to fatemaster.ai over HTTPS. FateMaster uses them only for that calculation and does not store them. The IP address is kept only as a one-way hash for rate limiting and deleted after two days. No account or API key is needed.

## Install

**Any agent (Claude Code, Codex, Cursor, Gemini CLI, Copilot, OpenClaw, …)** via [skills.sh](https://skills.sh):

```bash
npx skills add fatemasterai/fatemaster-skill
```

**Claude Code plugin:**

```
/plugin marketplace add fatemasterai/fatemaster-skill
/plugin install fatemaster@fatemaster
```

**Manual:** copy `skills/fatemaster-bazi/` into your agent's skills folder (`~/.claude/skills/`, `~/.agents/skills/`, `.cursor/skills/` …).

Requires Node.js 18 or newer and network access to fatemaster.ai. Hosted sandboxes that block outbound network (for example some web chat code runners) can't reach it.

## Use

Just ask your assistant:

> 帮我排个八字：1990 年 5 月 15 日 下午 2:30，北京出生，男
>
> What's my Zi Wei chart? Born 1992-08-01 09:10 in Taipei, female.
>
> 我和他合不合？我 1990-05-15 14:30 北京 男，她 1992-08-01 09:10 上海 女

Or run the CLI yourself:

```bash
node skills/fatemaster-bazi/scripts/fatemaster.mjs bazi --date 1990-05-15 --time 14:30 --gender male \
  --lat 39.90 --lng 116.40 --country CN --tz Asia/Shanghai
node skills/fatemaster-bazi/scripts/fatemaster.mjs --help
```

The output is a Markdown chart (or `--json`) in `--lang zh|zh-Hant|en|ja|ko`. Zi Wei star and palace names are in Chinese for now.

## Free here, more on fatemaster.ai

| From this skill (free, no account) | On fatemaster.ai |
|---|---|
| BaZi pillars, ten gods, hidden stems, elements, clashes and combinations, all luck pillars, this year and next | Symbolic stars (神煞), month-by-month and year-by-year detail |
| Zi Wei palaces, major stars, six lucky/unlucky stars, four transformations, decades | Minor stars, yearly charts |
| Compatibility facts between two charts | Long-form AI readings, compatibility reports, follow-up Q&A, saved charts |

Free use is limited to 30 charts per hour and 100 per day per IP address.

At the end of a chart, the assistant may offer **one** link to continue on fatemaster.ai. The link carries the birth date after `#`, a part browsers never send to servers; the site only uses it to pre-fill the form, and nothing is submitted until you click. `--no-prefill` drops it, and `--no-link` removes the link. Links carry `utm_*` tags (feature and AI-app name, no personal data) so FateMaster can count visits from this skill.

## Disclaimer

Chinese metaphysics is cultural tradition. Charts and readings are for reflection and entertainment. They are not a basis for medical, legal, financial or other major decisions.

## License

[Apache-2.0](LICENSE). Apache-2.0 does not grant rights to the FateMaster name or logo (section 6).

## Development

```bash
npm test     # CLI tests against a local mock server; no network
FATEMASTER_BASE_URL=https://<preview-host> node skills/fatemaster-bazi/scripts/fatemaster.mjs bazi ...   # point at another deployment
```
