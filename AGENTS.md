# AGENTS.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

For routine, reversible work, choose a reasonable interpretation and verify the result. Ask when the answer would change an important outcome or authorize an external action. Recover prior decisions only when the current task depends on them. Work directly unless the user requests delegation or separate source verification adds value.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

Use a brief plan when the work spans distinct steps with dependencies:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

## Project Notes

- Run the Jekyll build and `python3 scripts/check_site.py _site` when a change can affect rendered pages, layouts, or site configuration. Internal post links must use `[title]({{ site.baseurl }}{% post_url YYYY-MM-DD-slug %})` so they include the project base URL. For agent-instruction edits, check the changed guidance and its links.

- Local Jekyll build uses Ruby `3.1.x`. `.ruby-version` is pinned to `3.1.7`.
- On this machine, use Homebrew Ruby explicitly:
  - `PATH="/opt/homebrew/opt/ruby@3.1/bin:$PATH" BUNDLE_PATH=/tmp/ai-reference-bundle31 /opt/homebrew/opt/ruby@3.1/bin/bundle install`
  - `PATH="/opt/homebrew/opt/ruby@3.1/bin:$PATH" BUNDLE_PATH=/tmp/ai-reference-bundle31 /opt/homebrew/opt/ruby@3.1/bin/bundle exec jekyll build`
- Do not install gems into `vendor/bundle` for local verification here. Jekyll 3.9 can read files under that directory as site content and fail the build.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
