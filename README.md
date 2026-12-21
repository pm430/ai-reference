# AI Reference

AI에서 꼭 필요한 핵심 개념을 공부·공유하고, 최신 트렌드와 실무 적용 방안을 정리하는 레퍼런스 사이트입니다.

- **라이브 사이트**: https://pm430.github.io/ai-reference/

## 카테고리 구성

| ID | 카테고리 | 다루는 내용 |
|---|---|---|
| `onboarding` | 온보딩 | AI 기초 개념, 개발 환경 설치, 입문 가이드 |
| `skills-mcp` | 스킬 & MCP | 에이전트 스킬, MCP 서버, 플러그인 활용 |
| `cloud-llm` | 클라우드 LLM | Claude, GPT, Gemini 등 최신 모델과 동향 |
| `local-llm` | 로컬 LLM | Ollama, LM Studio 등 로컬 실행 환경 |
| `prompt-engineering` | 프롬프트 엔지니어링 | 프롬프트 및 컨텍스트 설계 기법 |
| `ai-history` | AI 주요 사건 | AI 발전과 사고의 개별 사건 기록 |
| `use-cases` | 적용 사례 | 실제 개발·업무 적용 경험과 워크플로우 |

## 로컬 빌드 및 실행

Ruby `3.1.x`(`.ruby-version`: `3.1.7`)와 Jekyll(GitHub Pages)을 사용합니다.

```bash
# 의존성 설치 (vendor/bundle 대신 임시 경로 사용 권장)
PATH="/opt/homebrew/opt/ruby@3.1/bin:$PATH" BUNDLE_PATH=/tmp/ai-reference-bundle31 \
  /opt/homebrew/opt/ruby@3.1/bin/bundle install

# 정적 사이트 빌드
PATH="/opt/homebrew/opt/ruby@3.1/bin:$PATH" BUNDLE_PATH=/tmp/ai-reference-bundle31 \
  /opt/homebrew/opt/ruby@3.1/bin/bundle exec jekyll build

# 로컬 미리보기
PATH="/opt/homebrew/opt/ruby@3.1/bin:$PATH" BUNDLE_PATH=/tmp/ai-reference-bundle31 \
  /opt/homebrew/opt/ruby@3.1/bin/bundle exec jekyll serve
```

> `vendor/bundle` 경로에 gem을 설치하면 Jekyll 3.9가 해당 디렉터리를 사이트 콘텐츠로 읽어 빌드가 깨질 수 있으므로 별도 `BUNDLE_PATH`를 사용합니다.

## 글 작성 및 배포

- 포스트는 `_posts/YYYY-MM-DD-<slug>.md` 형식으로 작성합니다.
- 내부 교차 링크는 `{% post_url YYYY-MM-DD-slug %}`를 사용합니다.
- GitHub Pages는 `future: false`로 빌드되므로 발행 글의 `date`는 빌드 시점(UTC)보다 과거여야 합니다.
- `main` 브랜치에 푸시하면 [.github/workflows/pages.yml](.github/workflows/pages.yml)을 통해 자동 배포됩니다.
