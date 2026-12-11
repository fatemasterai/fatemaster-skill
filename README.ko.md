# FateMaster skill: AI 어시스턴트를 위한 사주팔자·자미두수 명식

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | **한국어**

Claude Code, Codex, Cursor, Gemini CLI, Copilot, OpenClaw 등 AI 어시스턴트를 [fatemaster.ai](https://fatemaster.ai)의 명식 계산에 연결하는 [Agent Skill](https://agentskills.io)입니다.

- **사주팔자**: 사주, 십신, 지장간, 오행 집계, 형충회합, 대운, 올해와 내년의 세운
- **자미두수**: 12궁, 14주성과 밝기, 육길성·육살성, 사화, 대한
- **궁합**: 두 명식 사이의 간지 관계

명식은 fatemaster.ai 웹사이트와 같은 계산으로 나옵니다. 출생지 경도로 진태양시를 구하고, 연주와 월주는 절기가 바뀌는 시점에 바뀌며, 조자시·야자시를 구분하고, 과거의 서머타임도 반영합니다. AI 어시스턴트는 명식을 읽고 설명할 뿐, 사주를 스스로 지어내지 않습니다.

**개인정보:** 명식을 계산할 때 스크립트는 생년월일, 출생 시각, 성별, 도시 좌표를 HTTPS로 fatemaster.ai에 보냅니다. FateMaster는 이 정보를 계산에만 쓰고 저장하지 않습니다. IP 주소는 요청 제한을 위해 단방향 해시로만 남기며 2일 뒤 삭제합니다. 계정도 API 키도 필요 없습니다.

## 설치

**모든 Agent(Claude Code, Codex, Cursor, Gemini CLI, Copilot, OpenClaw 등)**, [skills.sh](https://skills.sh)로:

```bash
npx skills add fatemasterai/fatemaster-skill
```

**Claude Code 플러그인:**

```
/plugin marketplace add fatemasterai/fatemaster-skill
/plugin install fatemaster@fatemaster
```

**수동 설치:** `skills/fatemaster-bazi/`를 Agent의 skills 폴더(`~/.claude/skills/`, `~/.agents/skills/`, `.cursor/skills/` 등)에 복사합니다.

Node.js 18 이상과 fatemaster.ai에 접속할 수 있는 네트워크가 필요합니다. 외부 네트워크를 막아 둔 호스팅 샌드박스(일부 웹 채팅의 코드 실행 환경 등)에서는 접속할 수 없습니다.

## 사용법

AI 어시스턴트에게 그냥 물어보세요:

> 내 사주 봐줘. 1990년 5월 15일 오후 2시 30분, 서울 출생, 남자
>
> 내 자미두수 명반은? 1992년 8월 1일 9시 10분 부산 출생, 여자
>
> 우리 궁합은? 나는 1990-05-15 14:30 서울 남자, 그녀는 1992-08-01 09:10 부산 여자

명령줄에서 직접 실행할 수도 있습니다:

```bash
node skills/fatemaster-bazi/scripts/fatemaster.mjs bazi --date 1990-05-15 --time 14:30 --gender male \
  --lat 37.57 --lng 126.98 --country KR --tz Asia/Seoul --lang ko
node skills/fatemaster-bazi/scripts/fatemaster.mjs --help
```

출력은 Markdown 명식(`--json`이면 JSON)이며, 언어는 `--lang zh|zh-Hant|en|ja|ko`로 지정합니다. 자미두수의 별과 궁 이름은 아직 중국어로만 나옵니다.

## 여기서는 무료, 더 자세한 내용은 fatemaster.ai에서

| 이 skill에서 (무료, 계정 불필요) | fatemaster.ai에서 |
|---|---|
| 사주, 십신, 지장간, 오행, 형충회합, 모든 대운, 올해와 내년 | 신살, 월별·연도별 상세 |
| 자미두수 12궁, 주성, 육길성·육살성, 사화, 대한 | 잡성, 유년반 |
| 두 명식 사이의 궁합 사실 | AI 장문 해석, 궁합 리포트, 추가 질문, 명식 저장 |

무료 이용은 IP 주소당 시간당 30회, 하루 100회까지입니다.

명식 끝에 AI 어시스턴트가 fatemaster.ai에서 이어 볼 수 있는 링크를 **하나** 줄 수 있습니다. 링크는 생년월일을 `#` 뒤에 넣는데, 이 부분은 브라우저가 서버로 보내지 않습니다. 사이트는 이를 양식을 미리 채우는 데만 쓰며, 클릭하기 전에는 아무것도 제출되지 않습니다. `--no-prefill`로 미리 채우기를 빼고, `--no-link`로 링크 자체를 뺄 수 있습니다. 링크에는 `utm_*` 매개변수(기능 이름과 AI 앱 이름만, 개인정보 없음)가 붙어 있어 이 skill에서 온 방문 수를 집계하는 데 쓰입니다.

## 면책 조항

중국 명리는 문화적 전통입니다. 명식과 해석은 성찰과 재미를 위한 것이며, 의료·법률·재정 등 중요한 결정의 근거가 될 수 없습니다.

## 라이선스

[Apache-2.0](LICENSE). Apache-2.0은 FateMaster 이름과 로고의 사용권을 부여하지 않습니다(제6조).

## 개발

```bash
npm test     # 로컬 mock 서버로 CLI 테스트 실행, 네트워크 불필요
FATEMASTER_BASE_URL=https://<preview-host> node skills/fatemaster-bazi/scripts/fatemaster.mjs bazi ...   # 다른 배포를 가리킴
```
