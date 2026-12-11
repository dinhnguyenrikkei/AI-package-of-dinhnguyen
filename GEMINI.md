# AI Workspace — Skill Router

## Quy trình khi nhận yêu cầu

1. **Phân loại yêu cầu** → match với skill phù hợp từ bảng tra bên dưới
2. **Đọc SKILL.md** của skill được chọn (chỉ đọc 1-2 skill, KHÔNG đọc tất cả)
3. **Thực thi** theo hướng dẫn chuyên sâu trong SKILL.md
4. Nếu không match skill nào → thực hiện bình thường không cần skill

## Cú pháp gọi skill

Người dùng có thể gọi skill bằng cách:
- `@skill-name` — ví dụ: `@pdf chuyển file này sang text`
- `@tên-skill mô tả yêu cầu` — ví dụ: `@frontend-design tạo landing page SaaS`
- Hoặc mô tả tự nhiên → AI tự match skill phù hợp

## Bảng tra skill (compact)

### 🎨 Creative & Design
> **Thiết kế web (ưu tiên cao nhất):** mọi yêu cầu website, landing page, hero, portfolio, redesign hoặc viết prompt cho Lovable/Bolt/v0 → dùng skill `motionsites-web-builder` TRƯỚC (chọn 1 thiết kế mẫu MotionSites, làm thành của người dùng, chụp màn hình và sửa). Các skill `impeccable`, `taste-skill`, `ui-ux-pro-max`, `frontend-design` chỉ bổ trợ sau đó.

| Skill | Trigger keywords |
|---|---|
| `@algorithmic-art` | generative art, p5.js, flow fields |
| `@canvas-design` | poster, artwork, visual design, PNG/PDF |
| `@motionsites-web-builder` | **ƯU TIÊN CAO NHẤT** — website, landing page, hero, portfolio, redesign, prompt Lovable/Bolt/v0 |
| `@frontend-design` | web UI, landing page, component, website |
| `@ui-ux-pro-max` | design system, color palette, typography, UI/UX |
| `@web-artifacts-builder` | React artifact, multi-component web app |
| `@theme-factory` | theme, styling, color scheme |
| `@brand-guidelines` | Anthropic brand, logo, brand colors |
| `@slack-gif-creator` | GIF, Slack animation |
| `@remotion` | video in React, Remotion |
| `@web-design-guidelines` | UI review, accessibility audit, UX check |

### 📢 Content & Publishing
| Skill | Trigger keywords |
|---|---|
| `@baoyu-infographic` | infographic, visual summary, 信息图 |
| `@baoyu-diagram` | diagram, flowchart, architecture, SVG |
| `@baoyu-imagine` | generate image, AI image, draw |
| `@baoyu-image-cards` | social media cards, 小红书, image series |
| `@baoyu-cover-image` | cover image, article cover |
| `@baoyu-slide-deck` | slides, presentation, PPT, deck |
| `@baoyu-comic` | comic, 漫画, educational comic |
| `@baoyu-article-illustrator` | illustrate article, add images |
| `@baoyu-post-to-x` | post to X, tweet, Twitter |
| `@baoyu-post-to-wechat` | WeChat, 公众号 |
| `@baoyu-post-to-weibo` | Weibo, 微博 |
| `@baoyu-xhs-images` | Xiaohongshu, 小红书 |

### 🛠️ Development & Engineering
| Skill | Trigger keywords |
|---|---|
| `@systematic-debugging` | debug, bug, lỗi, error, fix |
| `@test-driven-development` | TDD, write tests, unit test |
| `@webapp-testing` | Playwright, browser test, UI test |
| `@composition-patterns` | React patterns, component refactor |
| `@react-best-practices` | React/Next.js optimization |
| `@react-native-skills` | React Native, Expo, mobile |
| `@supabase-postgres-best-practices` | Postgres, SQL optimization |
| `@receiving-code-review` | code review feedback |
| `@requesting-code-review` | review my code, verify quality |
| `@finishing-a-development-branch` | merge, PR, branch done |
| `@subagent-driven-development` | parallel tasks, sub-agents |
| `@claude-api` | Anthropic SDK, Claude API |
| `@mcp-builder` | MCP server, Model Context Protocol |

### 📄 Document & Office
| Skill | Trigger keywords |
|---|---|
| `@docx` | Word, .docx, tạo báo cáo |
| `@xlsx` | Excel, spreadsheet, .xlsx, .csv |
| `@pptx` | PowerPoint, .pptx, presentation |
| `@pdf` | PDF, extract text, merge PDF |
| `@doc-coauthoring` | co-write, draft spec, proposal |
| `@obsidian-markdown` | Obsidian, wikilinks, callouts |
| `@obsidian-bases` | Obsidian Bases, .base files |
| `@obsidian-cli` | Obsidian vault, CLI |
| `@json-canvas` | .canvas, mind map, Obsidian canvas |
| `@internal-comms` | status report, weekly update, memo |
| `@defuddle` | extract webpage content, URL to text |
| `@baoyu-url-to-markdown` | save webpage as markdown |
| `@baoyu-youtube-transcript` | YouTube transcript, subtitles |
| `@baoyu-translate` | translate, dịch, 翻译 |
| `@baoyu-format-markdown` | format markdown, beautify |
| `@baoyu-markdown-to-html` | MD to HTML, 微信 |
| `@baoyu-compress-image` | compress image, optimize, WebP |
| `@notebooklm` | NotebookLM, document Q&A |

### 📅 Planning & Workflow
| Skill | Trigger keywords |
|---|---|
| `@brainstorming` | brainstorm, khám phá ý tưởng |
| `@writing-plans` | lập kế hoạch, spec, requirements |
| `@planning-with-files` | complex task, multi-step, file-based plan |
| `@handoff-report` | bàn giao, handoff, kết thúc phiên, chuyển việc cho agent khác |
| `@executing-plans` | execute plan, thực thi kế hoạch |
| `@using-git-worktrees` | git worktree, isolation |
| `@verification-before-completion` | verify, kiểm tra trước khi xong |
| `@dispatching-parallel-agents` | parallel tasks, multi-agent dispatch |
| `@using-superpowers` | discover skills, capabilities |

### 🧠 AI & Architecture
| Skill | Trigger keywords |
|---|---|
| `@context-fundamentals` | context window, attention |
| `@context-optimization` | reduce tokens, KV-cache |
| `@context-compression` | compress context, summarize |
| `@context-degradation` | lost-in-middle, context issues |
| `@filesystem-context` | file-based memory, offload context |
| `@bdi-mental-states` | BDI, agent beliefs, cognitive |
| `@memory-systems` | knowledge graph, long-term memory |
| `@project-development` | LLM project design, pipeline |
| `@tool-design` | design agent tools, MCP tools |
| `@evaluation` | evaluate agent, test framework |
| `@advanced-evaluation` | LLM-as-judge, pairwise comparison |
| `@multi-agent-patterns` | multi-agent, swarm, supervisor |
| `@hosted-agents` | background agent, sandboxed |
| `@skill-creator` | create new skill, edit skill |
| `@writing-skills` | write skill files, verify skill |

## Đường dẫn skill

Skills được cài global tại: `~/.gemini/antigravity/skills/`
Source gốc: `D:\AI\Skills\antigravity-skills\skills\`

## Quy tắc bộ nhớ và điều hướng (always-on)

1. **Index-first:** trước khi `grep` hoặc đọc nhiều file, đọc file điều hướng của vùng làm việc (`BRAIN.md`, `README.md`, `graphify-out/GRAPH_REPORT.md` nếu có, `findings.md`) và chỉ đọc đúng mục cần. Áp dụng cho cả subagent.
2. **Nhãn bằng chứng:** khi ghi vào `findings.md`, memory dài hạn hoặc bàn giao, gắn `[EXTRACTED]` (đã đọc/chạy thật, kèm `file:line` hoặc lệnh), `[INFERRED]` (suy luận) hoặc `[AMBIGUOUS]`. Không coi `[INFERRED]` của phiên trước là sự thật.
3. **Bàn giao:** cuối phiên dài hoặc khi giao việc, dùng `@handoff-report` và ghi `Base commit`. Nhận bàn giao cũ thì chạy `Skills/handoff-report/scripts/freshness.ps1` trước.
4. **WHY gắn code:** quyết định thiết kế ghi bằng `# WHY:` / `# NOTE:` tại code.

## Quy tắc tiết kiệm token

1. **KHÔNG** đọc tất cả SKILL.md cùng lúc
2. **CHỈ** đọc SKILL.md khi đã xác định skill cần dùng
3. **KHÔNG** đọc thư mục `references/` trừ khi cần thông tin chuyên sâu
4. Ưu tiên skill đơn → chỉ dùng 2+ skills khi yêu cầu thực sự phức tạp
5. Nếu yêu cầu đơn giản → thực hiện trực tiếp, không cần tải skill
