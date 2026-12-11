# Calculation conventions

Charts are calculated by fatemaster.ai with the same code and settings as its website charts.

- **True solar time (真太阳时)**: on by default for BaZi when coordinates are given. Local clock time is corrected by longitude against the standard meridian of the country/time zone, plus the equation of time. The output shows the corrected time and the offset in minutes. Zi Wei uses clock time unless `--true-solar` is passed (same default as the website).
- **Standard meridian**: taken from the country code (e.g. CN = 120°E) or else from the IANA time zone. Historic rules, such as regional time zones in China before 1949, are applied. When a rule is ambiguous, a ⚠ warning appears in the output.
- **Year and month pillars** change at solar terms (立春 for the year, 节 for months), not at lunar New Year or the 1st of the month.
- **Hour pillar / Zi hour**: by default 23:00 belongs to the next day (子时换日). With `--zi-split` (早晚子时), 23:00–24:00 keeps the current day's day pillar.
- **Daylight saving time**: where the time zone's history settles it, it is applied automatically. Mainland China's 1986–1991 summer time is the exception: as on the website, one hour is removed from the clock time by default, and the output adds a ⚠ line saying so. Pass `--dst no` if the recorded time was not summer time, `--dst yes` to confirm it was.
- **Luck pillar start age**: computed from the exact distance to the previous or next solar term (3 days = 1 year), direction by gender and year-stem polarity. Ages are Chinese nominal ages (虚岁, 1 at birth).
- **Zi Wei leap months**: months are split at the 15th day (文墨天机 default).
- **No birth time**: BaZi gives three pillars and the output says so. Zi Wei needs the time.

Schools differ on several of these points. When a user's chart from another tool differs, check these settings first before assuming an error.
