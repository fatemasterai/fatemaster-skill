# FateMaster skill：给 AI 助手用的八字与紫微排盘

[English](README.md) | **简体中文** | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md)

一个 [Agent Skill](https://agentskills.io)，让 Claude Code、Codex、Cursor、Gemini CLI、Copilot、OpenClaw 等 AI 助手接入 [fatemaster.ai](https://fatemaster.ai) 的排盘：

- **八字（四柱）**：四柱、十神、藏干、五行统计、刑冲合会、大运，以及今年和明年的流年
- **紫微斗数**：十二宫、十四主星及亮度、六吉六煞、四化、大限
- **合盘**：两张盘之间的干支关系

排盘和 fatemaster.ai 网站用的是同一套计算：按出生地经度换算真太阳时，年柱月柱按节气交接，区分早晚子时，并处理历史上的夏令时。AI 助手只负责读盘和讲解，不会自己编四柱。

**隐私：** 排盘时，脚本会通过 HTTPS 把出生日期、时间、性别和城市坐标发给 fatemaster.ai。FateMaster 只用它们来排盘，不做存储。IP 地址只以单向哈希的形式留存用于限流，两天后删除。不需要账号，也不需要 API key。

## 安装

**任意 Agent（Claude Code、Codex、Cursor、Gemini CLI、Copilot、OpenClaw……）**，通过 [skills.sh](https://skills.sh)：

```bash
npx skills add fatemasterai/fatemaster-skill
```

**Claude Code 插件：**

```
/plugin marketplace add fatemasterai/fatemaster-skill
/plugin install fatemaster@fatemaster
```

**手动安装：** 把 `skills/fatemaster-bazi/` 复制到你的 Agent 的 skills 目录（`~/.claude/skills/`、`~/.agents/skills/`、`.cursor/skills/`……）。

需要 Node.js 18 或更高版本，并能访问 fatemaster.ai。屏蔽外网的托管沙箱（比如一些网页聊天里的代码运行环境）连不上。

## 使用

直接问你的 AI 助手：

> 帮我排个八字：1990 年 5 月 15 日 下午 2:30，北京出生，男
>
> 我的紫微命盘是什么样？1992 年 8 月 1 日 9:10 台北出生，女
>
> 我和他合不合？我 1990-05-15 14:30 北京 男，她 1992-08-01 09:10 上海 女

也可以自己跑命令行：

```bash
node skills/fatemaster-bazi/scripts/fatemaster.mjs bazi --date 1990-05-15 --time 14:30 --gender male \
  --lat 39.90 --lng 116.40 --country CN --tz Asia/Shanghai
node skills/fatemaster-bazi/scripts/fatemaster.mjs --help
```

输出是 Markdown 格式的命盘（加 `--json` 输出 JSON），语言用 `--lang zh|zh-Hant|en|ja|ko` 指定。紫微的星曜和宫位名称目前只有中文。

## 这里免费，更多在 fatemaster.ai

| 这个 skill 提供（免费，不用账号） | fatemaster.ai 上提供 |
|---|---|
| 八字四柱、十神、藏干、五行、刑冲合会、全部大运、今年和明年流年 | 神煞，逐月、逐年的细节 |
| 紫微十二宫、主星、六吉六煞、四化、大限 | 杂曜、流年盘 |
| 两张盘之间的合盘事实 | AI 长篇解读、合婚报告、追问、保存命盘 |

免费使用每个 IP 地址每小时 30 次、每天 100 次。

命盘结尾，AI 助手可能会给**一个**继续去 fatemaster.ai 的链接。链接把出生日期放在 `#` 之后，这一部分浏览器从不发给服务器；网站只用它预填表单，你点之前什么都不会提交。`--no-prefill` 去掉预填，`--no-link` 去掉整个链接。链接带有 `utm_*` 参数（功能名和 AI 应用名，不含个人信息），用来统计从这个 skill 来的访问。

## 免责声明

中国命理是文化传统。命盘和解读仅供参考和娱乐，不能作为医疗、法律、财务或其他重大决定的依据。

## 许可证

[Apache-2.0](LICENSE)。Apache-2.0 不授予 FateMaster 名称和 logo 的使用权（第 6 条）。

## 开发

```bash
npm test     # 对本地 mock 服务器跑 CLI 测试，不联网
FATEMASTER_BASE_URL=https://<preview-host> node skills/fatemaster-bazi/scripts/fatemaster.mjs bazi ...   # 指向其他部署
```
