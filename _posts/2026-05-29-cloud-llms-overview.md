---
layout: post
title: "클라우드 LLM 선택 가이드 — 모델 비교와 실무 평가 기준"
categories: cloud-llm
tags: [Claude, GPT, Gemini, 클라우드 LLM, AI Evals]
date: 2026-05-29 15:00:00 +0900
excerpt: "클라우드 모델을 고를 때 품질, 지연 시간, 비용과 데이터 처리 조건을 비교하는 방법을 정리합니다."
---

> **확인 기준: 2026년 12월 21일.** 모델 제공 범위, 가격과 제한은 변경될 수 있으므로 도입 전 공급사 문서를 확인하세요.

클라우드 LLM을 선택할 때는 특정 벤치마크의 순위보다 실제 작업의 성공률과 운영 조건을 함께 살펴야 합니다. 발표사의 성능 평가는 모델 버전, 도구와 시도 횟수가 다를 수 있습니다.

## 한눈에 보기

| 항목 | 요약 |
| --- | --- |
| 글의 역할 | 주요 클라우드 LLM의 **모델별 발표 기록 허브** 및 **공정 비교 5대 기준** |
| 핵심 원칙 | 벤치마크 순위가 아니라 자사 과제·도구·비용·데이터 조건으로 동일 비교 |
| 갱신 주의 | 가격·제공 범위·종료 일정은 변경되므로 도입 전 공식 문서 필수 확인 |

---

## 모델별 발표 기록

| 모델 | 확인할 특징 | 상세 기록 |
| --- | --- | --- |
| OpenAI GPT-6.3 Astra | 코딩·분석, 오디오와 영상 이해 기능 | [GPT-6.3 Astra]({{ site.baseurl }}{% post_url 2026-12-21-gpt-6-3-astra %}) |
| Anthropic Claude Fable 5.2 | 복잡한 기술 작업용 모델 | [Claude Fable 5.2]({{ site.baseurl }}{% post_url 2026-12-21-claude-fable-5-2 %}) |
| Anthropic Claude Mythos 5.2 | Fable과 같은 기반 모델, 별도의 접근 조건 | [Claude Mythos 5.2]({{ site.baseurl }}{% post_url 2026-12-21-claude-mythos-5-2 %}) |
| Google Gemini 3.8 Flash | 빠른 응답을 지향하는 Flash 계열 | [Gemini 3.8 Flash]({{ site.baseurl }}{% post_url 2026-12-21-gemini-3-8-flash %}) |

위 표는 각 제품 계열 전체나 현재 제공되는 모든 모델의 목록은 아닙니다. 제품의 최신 버전과 지역별 접근 조건은 공식 모델 문서에서 확인하세요.

---

## 같은 조건으로 비교하기

1. **품질:** 대표 요청과 실패 사례를 포함한 평가셋을 만들고, 정답률과 오류의 영향을 확인합니다.
2. **속도와 비용:** 실제 입력·출력 길이와 재시도를 반영해 지연 시간과 요청당 비용을 측정합니다.
3. **기능과 운영:** 필요한 문서·이미지·음성 입력과 도구 호출을 지원하는지, 서비스 수준과 사용 한도가 맞는지 확인합니다.
4. **데이터와 권한:** 저장·학습 이용 여부, 보존 기간, 지역 및 외부 도구 접근을 확인합니다.
5. **변경 대응:** 모델 종료나 변경에 대비해 버전을 기록하고 회귀 평가와 전환 절차를 준비합니다.

큰 모델을 모든 요청에 사용하는 것이 항상 최선은 아닙니다. 쉬운 작업은 빠른 모델을 사용하고 어려운 작업을 별도로 처리하는 방식을 시험할 수 있지만, 분류 실패와 재시도 비용도 함께 평가해야 합니다.

## 모델 도입·교체 체크리스트

- [ ] 대표 사례와 어려운 경계 사례를 포함한 자체 평가셋이 있는가
- [ ] 단가뿐 아니라 실패 재시도까지 더한 작업당 총 비용을 계산했는가
- [ ] 데이터 보존·학습 미사용·지역 조건이 조직 기준과 맞는가
- [ ] 모델 버전 고정, 종료 일정 확인, 롤백 경로를 준비했는가

> 모델 선택의 정답은 "가장 유명한 모델"이 아니라, **우리 팀의 품질 기준을 가장 낮은 총 비용으로 통과시키는 조합**입니다.

---

## 공식 문서

- [OpenAI 모델 릴리스 노트](https://help.openai.com/en/articles/9624314-model-release-notes)
- [Anthropic 모델 발표](https://www.anthropic.com/news/models)
- [Google Gemini 모델 발표](https://blog.google/innovation-and-ai/models-and-research/gemini-models/)

**관련 글**

- [모델 벤치마크 읽기]({{ site.baseurl }}{% post_url 2026-12-21-llm-benchmark-evaluation %})
- [AI 모델 종료 대응]({{ site.baseurl }}{% post_url 2026-12-21-model-retirement-migration %})
- [2026년 7월 모델 선택 가이드]({{ site.baseurl }}{% post_url 2026-07-17-cloud-llm-agent-model-selector-july-2026 %}) — 당시 기준의 기록
- [OpenRouter를 이용한 모델 접근]({{ site.baseurl }}{% post_url 2026-05-11-openrouter-unified-api %})
- [Jev 빠른 결정 모델과 프롬프트 캐싱]({{ site.baseurl }}{% post_url 2026-09-21-jev-fast-decision-model-and-prompt-caching %}) — 비용·지연 최적화를 위한 캐싱과 라우팅 전략
