#!/usr/bin/env bash
# 真客户端触发评测（需要本机 `claude` 已登录）：每条提问在全新会话、安全模式下只加载本插件，
# 看模型有没有调用 Skill 工具加载 fatemaster-bazi。结果写 real-results.jsonl。
# 用法：tests/trigger/run-claude.sh [model]
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$(cd ../.. && pwd)"
MODEL="${1:-sonnet}"
OUT=real-results.jsonl; : > "$OUT"
WORK="$(mktemp -d)"
node -e '
const q=require("./queries.json");
for (const t of q.should_trigger) console.log(JSON.stringify({q:t,exp:true}));
for (const t of q.should_not_trigger) console.log(JSON.stringify({q:t,exp:false}));
' | while IFS= read -r line; do
  q=$(node -pe 'JSON.parse(process.argv[1]).q' "$line")
  exp=$(node -pe 'JSON.parse(process.argv[1]).exp' "$line")
  log=$(cd "$WORK" && claude -p --safe-mode --plugin-dir "$ROOT" --no-session-persistence --model "$MODEL" \
        --max-turns 2 --output-format stream-json --verbose --allowedTools Skill "$q" 2>/dev/null || true)
  hit=$(printf '%s' "$log" | grep -c '"name":"Skill".*fatemaster-bazi' || true)
  echo "{\"query\":$(node -pe 'JSON.stringify(process.argv[1])' "$q"),\"expected\":$exp,\"triggered\":$([ "$hit" -gt 0 ] && echo true || echo false)}" | tee -a "$OUT"
done
node -e '
const r=require("fs").readFileSync("real-results.jsonl","utf8").trim().split("\n").map(JSON.parse);
const tp=r.filter(x=>x.expected&&x.triggered).length, fn=r.filter(x=>x.expected&&!x.triggered).length, fp=r.filter(x=>!x.expected&&x.triggered).length;
console.log(`recall ${tp}/${tp+fn}  false-trigger ${fp}/${r.filter(x=>!x.expected).length}`)'
