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
- 내부 교차 링크는 `[링크 제목]({{ site.baseurl }}{% post_url YYYY-MM-DD-slug %})`를 사용합니다. GitHub Pages의 프로젝트 하위 경로가 포함되어야 합니다.
- GitHub Pages는 `future: false`로 빌드되므로 발행 글의 `date`는 빌드 시점(UTC)보다 과거여야 합니다.
- `main` 브랜치에 푸시하면 [.github/workflows/pages.yml](.github/workflows/pages.yml)을 통해 자동 배포됩니다.

## 변경 검증

배포 전에 PR 검증 워크플로가 Jekyll 빌드, 내부 링크·앵커, 글과 용어
검색 색인의 누락 및 중복, 클라이언트 JavaScript 문법을 검사합니다.
외부 링크는 자동으로 조회하지 않으므로 공식 출처의 최신성은 글을 갱신할 때 별도로 확인합니다.

```bash
python3 scripts/check_site.py _site
node --check assets/js/app.js
node --check assets/js/theme-init.js
```

사이트 검색은 글 제목·태그·카테고리·요약과 용어 사전을 대상으로 합니다.
정확한 제목 일치를 우선 노출하며, 서로 다른 필드에 있는 검색어도 함께 검색됩니다.

브라우저 상호작용 검증은 빌드 이후 별도로 실행합니다(사이트 의존성은 아닙니다).

```bash
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node scripts/test_search.cjs _site
```

실제 검색, 한국어 입력 조합, 키보드·모바일 접근, 검색 색인 조회 오류와 재시도를
로컬 HTTP 서버에서 확인합니다. 외부 네트워크 요청은 테스트에서 차단합니다.
`main` 배포 워크플로도 내부 링크 및 색인 검사를 통과한 결과만 업로드합니다.
