---
layout: post
title: "Google Antigravity 공개 — 에이전트를 관리하는 개발 환경"
categories: ai-history
tags: [Antigravity, Google, IDE]
date: 2026-12-21 00:00:00 +0900
excerpt: "Google Antigravity가 제시한 작업 중심 개발 환경을 정리합니다."
---

> **발표 시점:** 2025년 11월 18일 · 이 글은 2026년 12월에 작성한 기록입니다.

## 무엇이 나왔나

Google은 Gemini 3 발표와 함께 Antigravity를 에이전트 중심 개발 플랫폼으로 소개했습니다. 익숙한 AI IDE 경험을 유지하면서 여러 작업 공간의 에이전트를 관리하는 형태입니다.

---

## 다른 선택지와 비교

Cursor처럼 편집기와 AI를 결합하지만 발표의 초점은 개별 코드 완성보다 작업 단위의 에이전트 관리에 있습니다. 실제 제품 간 우열은 저장소 규모, 검토 편의성, 권한 통제와 비용을 같은 조건에서 시험해야 판단할 수 있습니다.

---

## 실무 적용

작은 이슈로 시작해 에이전트가 변경한 파일과 실행한 명령을 확인하세요. 브라우저나 외부 서비스 연동 시에는 데이터 접근과 사용자 승인 범위를 함께 정해야 합니다.

---

## 출처

- [Google, Gemini 3 개발자 발표](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-3-developers/)

**관련 글**

- [Cursor Fast Apply — 대화 결과를 코드에 반영하다]({% post_url 2026-12-21-cursor-fast-apply %})
