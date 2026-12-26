---
layout: post
title: "MCP 2026-07-28 — Stateless 명세 전환과 운영 체크리스트"
categories: skills-mcp
tags: [MCP, 프로토콜, 보안, 마이그레이션]
date: 2026-12-22 00:00:00 +0900
excerpt: "새 MCP 명세의 핵심 변경과 기존 세션 기반 서버·클라이언트를 안전하게 전환하는 검증 기준을 정리합니다."
---

> **확인 기준:** 2026년 12월 22일. 명세 및 SDK 버전에 따라 제공되는 기능을 따로 확인합니다.

## 한눈에 보기

2026년 7월 28일 발표된 MCP 명세의 중심 변화는 상태 없는 프로토콜 코어입니다. 모든 MCP 서버에서 애플리케이션 상태가 사라진다는 의미는 아닙니다. 도구의 업무 상태는 기존처럼 지속 저장해야 합니다.

| 항목 | 변화 및 확인 사항 |
| --- | --- |
| 프로토콜 | 세션 의존도를 낮춘 코어, 요청 기반 상태 처리 |
| 여러 차례 상호작용 | Multi Round-Trip Requests로 여러 요청·응답이 필요한 기능 지원 |
| 배포 | 헤더 기반 라우팅, 목록 캐시 힌트 |
| 보안 | 인가 강화, 토큰 대상·스코프·발급자 등 검증 |
| 확장 | 공식 확장 프레임워크; Tasks와 Apps는 지원 여부 별도 확인 |

---

## 상태를 없앤다는 말의 정확한 의미

![MCP 전송 상태와 애플리케이션의 업무 상태 차이]({{ '/assets/img/mcp-stateless.svg' | relative_url }})

HTTP 요청을 같은 서버 프로세스에 보내야만 하는 설계에서 벗어나기 쉬워집니다. 그러나 결제 승인이나 작업 요청의 결과를 복구하기 위한 영속 상태는 여전히 필요합니다. 네트워크 단절을 이유로 변경 요청을 새로 보내면 부수 효과가 중복될 수 있습니다.

MCP의 명세 버전 확인과 애플리케이션 API의 멱등성은 다른 문제입니다. 요청 식별자와 별개의 업무 멱등 키를 사용하고, 실패 시 원격 결과 확인 또는 수동 검토로 분기합니다.

## 마이그레이션 순서

1. 각 클라이언트와 서버가 지원하는 프로토콜 버전 및 SDK 버전을 자산 목록으로 관리합니다.
2. 기존 세션 ID에 저장된 인증·업무 정보를 식별해 인증과 업무 상태를 분리합니다.
3. 읽기 전용 도구부터 전환하여 여러 인스턴스와 네트워크 재연결에서 일관성을 시험합니다.
4. 변경 요청은 멱등성과 상태 조회를 확보하고, 승인·중지 정책을 다시 검증합니다.
5. 서로 다른 버전 간 호환성과 Tasks·Apps 확장 협상 결과를 검토합니다.

| 검증 시나리오 | 합격 기준 |
| --- | --- |
| 동일 요청이 다른 인스턴스로 이동 | 처리 범위·권한이 변하지 않음 |
| 변경 후 응답 단절 | 신규 중복 요청을 만들지 않고 결과 확인 가능 |
| 인가 토큰 대상 불일치 | 서버가 접근 거부 |
| 권한 철회 이후 호출 | 폐기 효과가 반영되고 접근 거부 |
| 확장 미지원 클라이언트 | 지원되지 않는 동작에 대해 명확하게 실패 또는 허용된 대안 사용 |

HTTP 인가는 해당 MCP 서버용 토큰을 검증해야 합니다. 다른 서비스에 받은 토큰을 그대로 전달하지 말아야 하며, 클라이언트의 스코프 주장만 신뢰하는 대신 서버에서 실제 업무 정책을 검증합니다.

## 출처

- [MCP Blog, The 2026-07-28 Specification](https://blog.modelcontextprotocol.io/posts/2026-07-28/)
- [MCP 2026-07-28 Specification](https://modelcontextprotocol.io/specification/2026-07-28)
- [MCP security best practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices)
- [MCP Tasks extension specification](https://tasks.extensions.modelcontextprotocol.io/specification/2026-07-28/tasks)
- [MCP versioning](https://modelcontextprotocol.io/docs/2026-07-28/learn/versioning)

**관련 글**

- [MCP 보안 및 인가]({{ site.baseurl }}{% post_url 2026-07-17-mcp-security-authorization %})
- [MCP·A2A·AAIF 생태계]({{ site.baseurl }}{% post_url 2026-12-22-mcp-a2a-aaif-ecosystem %})
- [에이전트 장애 복구 및 멱등성]({{ site.baseurl }}{% post_url 2026-12-22-agent-durable-execution %})
