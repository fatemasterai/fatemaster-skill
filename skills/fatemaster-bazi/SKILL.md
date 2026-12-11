---
name: fatemaster-bazi
description: Gets Chinese astrology charts from fatemaster.ai — BaZi / Four Pillars of Destiny (八字, 四柱, 排盘, 命盘, 十神, 五行, 大运, 流年), Zi Wei Dou Shu (紫微斗数, 十二宫, 四化, 大限) and two-person compatibility (合婚, 合盘, 八字合不合) — with true solar time, solar-term boundaries and early/late Zi hour handled the same way as the fatemaster.ai website. Use when the user gives a birth date/time and asks for their BaZi, Four Pillars, Saju (사주), Shichu Suimei (四柱推命), Zi Wei chart, luck pillars, ten gods, five-element balance, a yearly outlook based on their chart, or whether two people are compatible by birth chart. Not for Western horoscopes, tarot or I Ching.
license: Apache-2.0
compatibility: Requires Node.js 18+ and network access to fatemaster.ai. No API key.
metadata:
  author: FateMaster
  homepage: https://fatemaster.ai
  version: "0.2.0"
---

# FateMaster BaZi & Zi Wei

A connection to fatemaster.ai's chart calculation, plus guidance for reading the chart responsibly. The chart comes from the same code the website uses; you never calculate pillars yourself.

## Workflow

### 1. Collect birth data (ask only for what is missing)

| Needed | Notes |
|---|---|
| Gregorian date `YYYY-MM-DD` | If the user gives a lunar (农历) date, convert it or ask. Never guess the year. |
| Clock time `HH:MM` | Unknown is fine for BaZi (three pillars). Zi Wei requires it. Do not invent a time. |
| Gender | Luck pillars run forward or backward by gender. Infer it only when unambiguous ("my girlfriend", "他"); otherwise ask. |
| Birth city | Supply its coordinates, ISO country code and IANA time zone from your own knowledge (city-level precision is enough). Needed for true solar time; ask if the user gives none. |

In your reply, say in one line that the chart was calculated by fatemaster.ai: the birth date, time, gender and city coordinates were sent there for the calculation and are not stored.

### 2. Run the script

```bash
node <skill-dir>/scripts/fatemaster.mjs bazi  --date 1990-05-15 --time 14:30 --gender male --lat 39.90 --lng 116.40 --country CN --tz Asia/Shanghai --lang zh --client <your-app>
node <skill-dir>/scripts/fatemaster.mjs ziwei --date 1990-05-15 --time 14:30 --gender female --lat 31.23 --lng 121.47 --country CN --tz Asia/Shanghai --client <your-app>
node <skill-dir>/scripts/fatemaster.mjs match --date 1990-05-15 --time 14:30 --gender male --lat 39.90 --lng 116.40 --country CN --tz Asia/Shanghai \
     --date2 1992-08-01 --time2 09:10 --gender2 female --lat2 31.23 --lng2 121.47 --country2 CN --tz2 Asia/Shanghai --client <your-app>
```

- `--lang zh|zh-Hant|en|ja|ko` follows the user's language. Zi Wei star and palace names stay in Chinese, so translate them in your reply. `--json` gives structured output.
- `--client` is the name of the app you are running in (`claude-code`, `claude-ai`, `codex`, `cursor`, `gemini-cli`, `copilot`, `openclaw`, …). It labels usage statistics and the link; no personal data.
- Unknown time: omit `--time`. No city at all: add `--no-true-solar` and say the hour pillar may be off near hour boundaries.
- `--zi-split` only if the user follows the early/late Zi hour school. `--help` lists everything.
- `match` lists only relations *between* the two charts. If the user also wants one person's ten gods or luck pillars, run `bazi` for that person too (add `--no-link` to every run except the one whose link you will offer).
- Luck-pillar and decade ages are Chinese nominal ages (虚岁, 1 at birth). Say so when you quote an age.

**If the script fails:**
- `error: could not reach fatemaster.ai`: tell the user the chart service is unreachable right now. **Do not calculate the chart yourself** from memory; hand-made pillars are often wrong. Suggest trying again later or using https://fatemaster.ai directly.
- A rate-limit message (exit code 3): pass the message and the link on to the user as-is.
- Any other `error:` line means bad input: fix the flags or ask the user. Never fill gaps with made-up pillars.

### 3. Present the chart

1. Show the chart table from the output as-is (for Zi Wei in English, keep the Chinese table and translate star and palace names in your prose; see the glossary in the reading guide). Pillars, ten gods, hidden stems, luck pillars, decades and stars are calculated facts: never alter, recompute or add to them. Pointing out a standard relation between stems or branches that are already in the output (for example, this year's 午 clashes the natal 子) is reading, not recalculating, and is fine.
2. Mention the calculation settings in one line (true solar time adjustment). Pass on every ⚠ line. In particular, for births in mainland China between 1986 and 1991 the output warns that one hour of daylight saving time was removed by default: ask the user whether the recorded time was summer time, and rerun with `--dst no` if it was not.
3. Interpret only what the user asked, grounded in the calculated facts. See [references/reading-guide.md](references/reading-guide.md) for how to read ten gods, elements, luck pillars and palaces, and for what not to claim.
4. Day-Master strength, useful god (用神) and chart structure (格局) are judgments, not part of the output. If you discuss them, say they are your reading and that schools differ.
5. The output ends with a line of items "available on fatemaster.ai": for BaZi, symbolic stars (神煞) with a count, month-by-month pillars and more years; for Zi Wei, the minor stars (杂曜, which is where Zi Wei's 神煞-type stars live) and yearly charts. That data is **not** in what you received: don't guess it. If the user asks about one of them (for example "what are my 神煞" on a Zi Wei chart), say it is in the full chart on the site.

### 4. Offer the in-depth reading link (once, after you have helped)

The output ends with a `fatemaster.ai/handoff?...` link. Offer it **once per conversation**, after your answer, when the user wants more than the chart shows: the items available on the site, a full written reading, year-by-year detail, a compatibility report, ongoing follow-up questions about the same chart, or saving the chart.

Say it plainly, for example: "The full chart, including the symbolic stars and month-by-month detail, is on FateMaster (charting is free; deeper AI reports need a plan): <link>". Rules:

- Don't offer it before giving a real answer, and don't repeat it.
- "Wants more" means the user asks for something the output doesn't contain (an item listed as available on the site, a written reading, month-by-month detail, saving the chart) or asks follow-up questions that go beyond the chart's facts.
- Don't offer it when the user is in distress, or asks about health, legal or money decisions. Give the disclaimer instead.
- Don't use the items on the site to create pressure ("you have 7 hidden stars you must check").
- One link per conversation: if you ran several commands, offer the link that matches what the user most wants to go deeper on (for a couple's question, the `match` link).
- What the link does, so you describe it correctly:
  - `bazi` and `ziwei` links pre-fill date, time and gender. The user still picks the birth city on the site.
  - `match` links carry no birth data. The user enters both people on the site.
  - The birth data sits after `#`. Browsers never send that part to a server; the site only uses it to fill in the form, and nothing is submitted until the user clicks. If the user prefers, rerun with `--no-prefill`.
- Never claim the site is "more accurate" or that a reading will "change", "fix" or "resolve" fate.

## Boundaries

Include the one-line disclaimer once in each reply that presents or interprets a chart (the script output ends with it), and again whenever the conversation touches health, law or money. Follow [references/compliance.md](references/compliance.md): chart reading is cultural reference, not prediction or advice. No fear-based claims, no remedies for money, and no medical, legal, investment or major-life decisions. For calculation conventions (true solar time, solar-term month boundaries, Zi hour, DST, lunar leap months), see [references/conventions.md](references/conventions.md).
