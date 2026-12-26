---
layout: post
title: "MCP·A2A·AAIF — 에이전트 상호운용성의 구조"
categories: skills-mcp
tags: [MCP, A2A, AAIF, AI 에이전트, AGENTS.md]
date: 2026-12-22 00:00:00 +0900
excerpt: "에이전트 간 통신, 도구 연결, 실행 지침, 게이트웨이의 역할을 구분하고 어떤 표준이 필요한지 설명합니다."
---

## 한눈에 보기

| 기술 | 연결 대상 | 해결하는 문제 |
| --- | --- | --- |
| MCP | 에이전트 ↔ 도구·데이터 | 도구 인터페이스, 리소스 제공 |
| A2A | 에이전트 ↔ 에이전트 | 업무 요청, 진행 상태, 결과 전달 |
| AGENTS.md | 저장소 ↔ 코딩 에이전트 | 작업 환경·규칙 전달 |
| goose | 모델·도구를 활용하는 에이전트 실행 환경 | 실제 업무 실행 |
| agentgateway | 모델·도구·프로토콜 트래픽 | 접근·라우팅·정책 집행 지원 |

![에이전트 간 A2A 통신과 에이전트 내부 MCP 연결을 구분한 아키텍처]({{ '/assets/img/mcp-a2a-architecture.svg' | relative_url }})

## Agentic AI Foundation (AAIF)

AAIF는 Linux Foundation 아래의 중립적인 오픈소스 재단입니다. 2025년 12월 9일 출범 당시의 주요 기여 프로젝트는 MCP, goose, AGENTS.md입니다. 2026년 12월 현재 공식 사이트에는 A2A·agentgateway 등도 소개되어 있습니다. 이들은 한 제품을 구성하는 강제 묶음이 아니며, 개별 프로젝트의 명세와 릴리스 상태는 공식 저장소에서 따로 확인해야 합니다.

### MCP와 A2A의 관계

MCP는 에이전트가 외부 기능에 접속하는 방식이고, A2A는 독립적인 에이전트끼리 업무를 주고받는 방식입니다. A2A의 Agent Card는 상대의 지원 기능과 접속 정보를 탐색하는 데 쓰이며, Task와 Artifact는 작업 상태와 결과를 다루는 개념입니다. 실제 도구 접근은 상대 에이전트가 자신의 MCP 연결을 통해 수행할 수 있습니다.

하지만 표준 통신에 성공했다고 업무 실행이 승인된 것은 아닙니다. 서비스는 발신자 신원·업무 위임 범위·실행 권한을 별도로 검증해야 합니다. 권한 검증은 에이전트의 자연어 자기 설명이 아니라 정책 엔진과 서비스 자체에서 실시합니다.

---

## 실무 적용: 업무 흐름을 분리한다

가상의 내부 보고서 에이전트는 검색 에이전트에게 자료 조사를 위임하고, 검색 에이전트는 허용된 문서 도구를 MCP로 호출할 수 있습니다. 결과는 출처와 함께 반환합니다.

| 상황 | 필요한 통제 |
| --- | --- |
| 상대 에이전트를 발견 | 신뢰된 디렉터리·검증된 신원 |
| 작업 위임 | 요청 범위·기한·데이터 접근 범위를 명시 |
| 도구 호출 | 최소권한·입력 및 대상 검증 |
| 결과 반환 | 출처와 상태 검증; 출력은 신뢰되지 않은 데이터로 간주 |
| 외부 변경 | 서비스 실행 정책 및 필요한 승인 |

### 영상으로 보는 Google ADK 구현 예

Google for Developers의 공식 교육 영상입니다. ADK 기반 예제여서 플랫폼 구현 세부사항은 최신 SDK와 교차 확인해야 하지만, A2A와 MCP의 역할을 구분하는 데 유용합니다.

{% include youtube.html id="W3h_-eCcmqc" title="A2A and MCP explained: with ADK" %}

- 2:19 A2A 개념 / 3:02 MCP 개념 / 4:06 구조 / 11:06 Agent Card
- [영상 원본 (Google for Developers, 2025-12-09)](https://www.youtube.com/watch?v=W3h_-eCcmqc)

## 출처

- [AAIF, About](https://aaif.io/about)
- [AAIF, Projects](https://aaif.io/projects)
- [AAIF, One-year anniversary](https://aaif.io/blog/aaif-turns-one-the-people-building-the-internet-of-agents)
- [A2A, Protocol specification](https://a2a-protocol.org/latest/specification/)
- [A2A and MCP comparison](https://a2a-protocol.org/latest/topics/a2a-and-mcp/)

**관련 글**

- [MCP란 무엇인가]({{ site.baseurl }}{% post_url 2026-05-18-mcp-the-future-of-ai-tooling %})
- [AGENTS.md 교차 도구 표준]({{ site.baseurl }}{% post_url 2026-06-10-agents-md-cross-tool-standard %})
- [MCP 2026-07-28 명세 전환]({{ site.baseurl }}{% post_url 2026-12-22-mcp-stateless-migration %})
- [에이전트 권한과 승인]({{ site.baseurl }}{% post_url 2026-12-21-agent-permissions-approval %})
