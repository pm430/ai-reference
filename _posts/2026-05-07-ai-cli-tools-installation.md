---
layout: post
title: "AI 코딩 에이전트 CLI 설치 가이드 (Claude Code, Gemini, Codex, Ollama)"
categories: onboarding
tags: [Claude Code, Gemini CLI, OpenAI Codex, Ollama, 설치]
date: 2026-05-07 13:06:00 +0900
excerpt: "주요 AI 코딩 에이전트 CLI 도구들의 Mac/Windows 설치 방법을 한곳에 정리합니다."
---

---

## 한눈에 보기

| 도구 | 공식/저장소 | 주력 환경 | 빠른 설치(Mac 예시) |
| --- | --- | --- | --- |
| Claude Code | Anthropic | 로컬 터미널 | `brew install claude-code` |
| Gemini CLI | Google | 로컬 터미널 | `brew install gemini-cli` |
| OpenAI Codex CLI | OpenAI | 로컬 터미널 | `brew install --cask codex` |
| Ollama CLI | Ollama | 로컬 LLM 실행 | `brew install ollama` |
| Copilot CLI | GitHub | 터미널 보조 | `npm install -g @github/copilot` |

---

## Claude Code (Anthropic)

- **공식 문서:** [code.claude.com/docs](https://code.claude.com/docs/en/overview)
- **GitHub:** [anthropics/claude-code](https://github.com/anthropics/claude-code)

| OS | 설치 방법 |
| --- | --- |
| Mac | `curl -fsSL https://claude.ai/install.sh \| bash` |
| Mac (Homebrew) | `brew install claude-code` |
| Windows (PowerShell) | `iwr https://claude.ai/install.ps1 -useb \| iex` |
| Windows (WinGet) | `winget install Anthropic.ClaudeCode` |

> npm을 통한 설치(`npm install -g @anthropic-ai/claude-code`)는 더 이상 권장되지 않습니다.

---

## Gemini CLI (Google)

| OS | 설치 방법 |
| --- | --- |
| Mac (Homebrew) | `brew install gemini-cli` |
| Mac (MacPorts) | `port install gemini-cli` |
| Mac/Windows (npm) | `npm install -g @google/gemini-cli` |

---

## OpenAI Codex CLI

- **GitHub:** [openai/codex](https://github.com/openai/codex)

| OS | 설치 방법 |
| --- | --- |
| Mac (Homebrew) | `brew install --cask codex` |
| Mac/Windows (npm) | `npm i -g @openai/codex` |
| Windows | WSL(Ubuntu) 환경에서 Node.js 설치 후 `npm i -g @openai/codex` 권장 |

---

## Ollama CLI

| OS | 설치 방법 |
| --- | --- |
| Mac/Linux | `brew install ollama` |
| Windows | [ollama.com](https://ollama.com) 에서 설치 파일 다운로드 |

---

## Copilot CLI (GitHub)

| OS | 설치 방법 |
| --- | --- |
| Mac/Windows (npm) | `npm install -g @github/copilot` |

---

## 기타 커뮤니티 CLI 도구

Node.js 환경에서 Mac/Windows 공통 설치 가능합니다.

| 도구 | 설치 명령어 |
| --- | --- |
| Amp CLI | `npm install -g amp-cli` |
| AI CLI | `npm install -g @justinhandley/ai-cli` |

---

## 설치 후 점검 체크리스트

- [ ] 설치 직후 `--version` 명령으로 PATH 등록 여부를 확인했는가
- [ ] 계정 로그인·API 키를 코드 저장소가 아닌 환경 변수·OS 키체인에 보관했는가
- [ ] 작업 디렉터리와 파일 수정·명령 실행 권한을 필요한 범위로 제한했는가
- [ ] 설치한 도구의 공통 지침 파일(`AGENTS.md` / `CLAUDE.md`)을 프로젝트 루트에 준비했는가

> 설치는 시작일 뿐입니다. CLI 도구를 연결한 직후에는 **권한 경계와 검증 명령(테스트·빌드)**을 먼저 고정하세요.

---

**관련 글**

- [Claude Code 필수 지식 정리 — 13분 영상으로 입문하고, 핵심만 다시 짚기]({{ site.baseurl }}{% post_url 2026-06-09-claude-code-essentials-20 %}) — 설치 후 Claude Code 입문 핵심 정리
- [클로드 스킬, 서브에이전트, 커맨드 개념 한번에 이해하기]({{ site.baseurl }}{% post_url 2026-05-07-claude-skill-subagent-command %}) — 설치 후 알아야 할 핵심 개념
- [Ollama: 왜 로컬 LLM을 써야 하고, 어떻게 시작할까?]({{ site.baseurl }}{% post_url 2026-05-11-ollama-local-llm %}) — Ollama로 로컬 LLM 시작하기
- [AGENTS.md — Claude Code·Codex·Gemini CLI를 관통하는 공통 설정 표준]({{ site.baseurl }}{% post_url 2026-06-10-agents-md-cross-tool-standard %}) — 설치 후 도구 공통 설정 파일 표준

**주요 발표 기록**

- [Claude Code 공개]({{ site.baseurl }}{% post_url 2026-12-21-claude-code-2025 %})
- [Gemini CLI 공개]({{ site.baseurl }}{% post_url 2026-12-21-gemini-cli-2025 %})
- [클라우드 Codex 공개]({{ site.baseurl }}{% post_url 2026-12-21-codex-cloud-agent-2025 %})
