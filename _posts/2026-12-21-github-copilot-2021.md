---
layout: post
title: "GitHub Copilot 공개 — 편집기 안의 코드 자동완성"
categories: ai-history
tags: [GitHub Copilot, IDE, 코딩 도구]
date: 2026-12-21 00:00:00 +0900
excerpt: "GitHub Copilot 기술 미리보기와 편집기 내 생성형 코드 제안의 시작을 정리합니다."
---

> **발표 시점:** 2021년 6월 29일 · 이 글은 2026년 12월에 작성한 기록입니다.

## 무엇이 나왔나

GitHub은 OpenAI와 협력해 개발한 Copilot의 기술 미리보기를 공개했습니다. 현재 작성 중인 코드의 맥락을 바탕으로 한 줄이나 함수를 제안하는 방식이었습니다. 2022년 6월에는 개인 개발자에게 일반 제공됐습니다.

---

## 다른 선택지와 비교

Copilot 초기 경험은 편집 중 제안을 수락하는 방식에 중심을 뒀습니다. 이후 Cursor의 코드 편집과 클라우드 Codex처럼 여러 단계의 작업을 위임하는 방식으로 선택지가 확대됐습니다. 이들은 같은 작업 단위가 아니므로 자동완성 속도와 작업 완료율을 따로 비교해야 합니다.

---

## 실무 적용

반복적인 코드나 테스트 초안 작성부터 사용하고, 제안된 코드의 정확성·라이선스 정책·민감 정보 전송 범위를 확인하세요. 통과하는 테스트가 있어도 보안과 유지보수 검토는 필요합니다.

---

## 출처

- [GitHub, Copilot 기술 미리보기](https://github.blog/news-insights/product-news/introducing-github-copilot-ai-pair-programmer/)

**관련 글**

- [Cursor Fast Apply — 대화 결과를 코드에 반영하다]({% post_url 2026-12-21-cursor-fast-apply %})
