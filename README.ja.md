# FateMaster skill：AI アシスタントのための四柱推命・紫微斗数の命式

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | **日本語** | [한국어](README.ko.md)

Claude Code、Codex、Cursor、Gemini CLI、Copilot、OpenClaw などの AI アシスタントを [fatemaster.ai](https://fatemaster.ai) の命式計算につなぐ [Agent Skill](https://agentskills.io) です。

- **四柱推命（八字）**：四柱、十神、蔵干、五行の集計、刑沖会合、大運、今年と来年の流年
- **紫微斗数**：十二宮、十四主星と廟旺利陥、六吉星・六煞星、四化、大限
- **相性**：二つの命式のあいだの干支の関係

命式は fatemaster.ai のサイトと同じ計算で出します。出生地の経度から真太陽時を求め、年柱と月柱は節気の切り替わりで変わり、早子時・晩子時を区別し、過去のサマータイムも反映します。AI アシスタントは命式を読んで説明するだけで、四柱を自分で作ることはありません。

**プライバシー：** 命式を出すとき、スクリプトは生年月日、出生時刻、性別、都市の座標を HTTPS で fatemaster.ai に送ります。FateMaster はそれを計算にだけ使い、保存しません。IP アドレスはレート制限のために一方向ハッシュとしてのみ残し、2 日後に削除します。アカウントも API キーも不要です。

## インストール

**どの Agent でも（Claude Code、Codex、Cursor、Gemini CLI、Copilot、OpenClaw など）**、[skills.sh](https://skills.sh) から：

```bash
npx skills add fatemasterai/fatemaster-skill
```

**Claude Code プラグイン：**

```
/plugin marketplace add fatemasterai/fatemaster-skill
/plugin install fatemaster@fatemaster
```

**手動：** `skills/fatemaster-bazi/` を Agent の skills フォルダ（`~/.claude/skills/`、`~/.agents/skills/`、`.cursor/skills/` など）にコピーします。

Node.js 18 以上と、fatemaster.ai へのネットワーク接続が必要です。外部ネットワークを遮断したホスト型サンドボックス（一部の Web チャットのコード実行環境など）からは接続できません。

## 使い方

AI アシスタントにそのまま聞いてください：

> 私の命式を出して。1990 年 5 月 15 日 午後 2 時 30 分、東京生まれ、男性
>
> 紫微斗数の命盤を見たい。1992 年 8 月 1 日 9:10 大阪生まれ、女性
>
> 二人の相性は？ 私は 1990-05-15 14:30 東京 男性、彼女は 1992-08-01 09:10 大阪 女性

コマンドラインで直接実行することもできます：

```bash
node skills/fatemaster-bazi/scripts/fatemaster.mjs bazi --date 1990-05-15 --time 14:30 --gender male \
  --lat 35.68 --lng 139.69 --country JP --tz Asia/Tokyo --lang ja
node skills/fatemaster-bazi/scripts/fatemaster.mjs --help
```

出力は Markdown の命式（`--json` で JSON）で、言語は `--lang zh|zh-Hant|en|ja|ko` で指定します。紫微斗数の星と宮の名前は今のところ中国語のみです。

## ここでは無料、さらに詳しくは fatemaster.ai で

| この skill で（無料・アカウント不要） | fatemaster.ai で |
|---|---|
| 四柱、十神、蔵干、五行、刑沖会合、すべての大運、今年と来年 | 神殺、月ごと・年ごとの詳細 |
| 紫微斗数の十二宮、主星、六吉星・六煞星、四化、大限 | 雑曜、流年盤 |
| 二つの命式の相性に関する事実 | AI による長文の鑑定、相性レポート、追加の質問、命式の保存 |

無料での利用は、IP アドレスごとに 1 時間 30 回、1 日 100 回までです。

命式の最後に、AI アシスタントが fatemaster.ai で続きを見るためのリンクを**一つ**だけ示すことがあります。リンクは生年月日を `#` の後ろに入れており、この部分はブラウザからサーバーに送られません。サイトはフォームの事前入力にだけ使い、クリックするまで何も送信しません。`--no-prefill` で事前入力を外し、`--no-link` でリンクそのものを外せます。リンクには `utm_*` パラメータ（機能名と AI アプリ名のみ、個人情報なし）が付いており、この skill からの訪問数を数えるのに使います。

## 免責事項

中国の命理は文化的な伝統です。命式と鑑定は内省と娯楽のためのもので、医療・法律・財務などの重要な判断の根拠にはなりません。

## ライセンス

[Apache-2.0](LICENSE)。Apache-2.0 は FateMaster の名称とロゴの使用権を与えるものではありません（第 6 条）。

## 開発

```bash
npm test     # ローカルのモックサーバーに対して CLI テストを実行。ネットワーク不要
FATEMASTER_BASE_URL=https://<preview-host> node skills/fatemaster-bazi/scripts/fatemaster.mjs bazi ...   # 別のデプロイ先を指す
```
