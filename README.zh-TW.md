# FateMaster skill：給 AI 助手用的八字與紫微排盤

[English](README.md) | [简体中文](README.zh-CN.md) | **繁體中文** | [日本語](README.ja.md) | [한국어](README.ko.md)

一個 [Agent Skill](https://agentskills.io)，讓 Claude Code、Codex、Cursor、Gemini CLI、Copilot、OpenClaw 等 AI 助手接入 [fatemaster.ai](https://fatemaster.ai) 的排盤：

- **八字（四柱）**：四柱、十神、藏干、五行統計、刑沖合會、大運，以及今年和明年的流年
- **紫微斗數**：十二宮、十四主星及亮度、六吉六煞、四化、大限
- **合盤**：兩張盤之間的干支關係

排盤和 fatemaster.ai 網站用的是同一套計算：按出生地經度換算真太陽時，年柱月柱按節氣交接，區分早晚子時，並處理歷史上的夏令時。AI 助手只負責讀盤和講解，不會自己編四柱。

**隱私：** 排盤時，指令碼會通過 HTTPS 把出生日期、時間、性別和城市座標發給 fatemaster.ai。FateMaster 只用它們來排盤，不做儲存。IP 地址只以單向雜湊的形式留存用於限流，兩天後刪除。不需要帳號，也不需要 API key。

## 安裝

**任意 Agent（Claude Code、Codex、Cursor、Gemini CLI、Copilot、OpenClaw……）**，通過 [skills.sh](https://skills.sh)：

```bash
npx skills add fatemasterai/fatemaster-skill
```

**Claude Code 外掛：**

```
/plugin marketplace add fatemasterai/fatemaster-skill
/plugin install fatemaster@fatemaster
```

**手動安裝：** 把 `skills/fatemaster-bazi/` 複製到你的 Agent 的 skills 目錄（`~/.claude/skills/`、`~/.agents/skills/`、`.cursor/skills/`……）。

需要 Node.js 18 或更高版本，並能訪問 fatemaster.ai。遮蔽外網的託管沙箱（比如一些網頁聊天裡的程式碼執行環境）連不上。

## 使用

直接問你的 AI 助手：

> 幫我排個八字：1990 年 5 月 15 日 下午 2:30，北京出生，男
>
> 我的紫微命盤是什麼樣？1992 年 8 月 1 日 9:10 臺北出生，女
>
> 我和他合不合？我 1990-05-15 14:30 北京 男，她 1992-08-01 09:10 上海 女

也可以自己跑命令列：

```bash
node skills/fatemaster-bazi/scripts/fatemaster.mjs bazi --date 1990-05-15 --time 14:30 --gender male \
  --lat 39.90 --lng 116.40 --country CN --tz Asia/Shanghai
node skills/fatemaster-bazi/scripts/fatemaster.mjs --help
```

輸出是 Markdown 格式的命盤（加 `--json` 輸出 JSON），語言用 `--lang zh|zh-Hant|en|ja|ko` 指定。紫微的星曜和宮位名稱目前只有中文。

## 這裡免費，更多在 fatemaster.ai

| 這個 skill 提供（免費，不用帳號） | fatemaster.ai 上提供 |
|---|---|
| 八字四柱、十神、藏干、五行、刑沖合會、全部大運、今年和明年流年 | 神煞，逐月、逐年的細節 |
| 紫微十二宮、主星、六吉六煞、四化、大限 | 雜曜、流年盤 |
| 兩張盤之間的合盤事實 | AI 長篇解讀、合婚報告、追問、儲存命盤 |

免費使用每個 IP 地址每小時 30 次、每天 100 次。

命盤結尾，AI 助手可能會給**一個**繼續去 fatemaster.ai 的連結。連結把出生日期放在 `#` 之後，這一部分瀏覽器從不發給伺服器；網站只用它預填表單，你點之前什麼都不會提交。`--no-prefill` 去掉預填，`--no-link` 去掉整個連結。連結帶有 `utm_*` 引數（功能名和 AI 應用名，不含個人資訊），用來統計從這個 skill 來的訪問。

## 免責宣告

中國命理是文化傳統。命盤和解讀僅供參考和娛樂，不能作為醫療、法律、財務或其他重大決定的依據。

## 許可證

[Apache-2.0](LICENSE)。Apache-2.0 不授予 FateMaster 名稱和 logo 的使用權（第 6 條）。

## 開發

```bash
npm test     # 對本地 mock 伺服器跑 CLI 測試，不聯網
FATEMASTER_BASE_URL=https://<preview-host> node skills/fatemaster-bazi/scripts/fatemaster.mjs bazi ...   # 指向其他部署
```
