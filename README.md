# Tài liệu vận hành và bản đồ tài nguyên AI

Tài liệu này đóng vai trò là "bộ não trung tâm" hướng dẫn các mô hình AI (như Antigravity hoặc các tác nhân Hermes) cách thức vận hành, tra cứu tài nguyên và phối hợp các công cụ trong thư mục `d:\AI`.

> [!IMPORTANT]
> **Nguyên tắc cốt lõi dành cho tác nhân (agent):** Tác nhân được toàn quyền tự chủ đưa ra quyết định để tối ưu hóa hiệu năng làm việc, không cần hỏi lại trừ khi gặp xung đột nghiêm trọng. Hãy ưu tiên tính nhất quán, hiệu suất và tái sử dụng mã nguồn.

---

## 1. Bản đồ tài nguyên workspace

Dưới đây là bảng tổng hợp tất cả tài nguyên hiện có trong workspace `d:\AI`:

| Đường dẫn thư mục | Thể loại | Vai trò và chức năng chính |
| :--- | :--- | :--- |
| [`Agent/Hermes agent`](file:///d:/AI/Agent/Hermes%20agent) | Agent framework | Hệ tác nhân Hermes (NousResearch), hỗ trợ lập lịch, cổng kết nối, bộ kỹ năng nâng cao và quản lý công việc qua bảng kanban. |
| [`Agent/hermes-webui`](file:///d:/AI/Agent/hermes-webui) | Giao diện | Giao diện web chạy trực tiếp bằng Python + JS thuần dành cho tác nhân Hermes, không cần các bước build phức tạp. |
| [`Skills/antigravity-skills`](file:///d:/AI/Skills/antigravity-skills) | Kỹ năng hệ thống | Hơn 80 kỹ năng cốt lõi cho Antigravity IDE (được cài đặt toàn cục tại `~/.gemini/antigravity/skills/`). |
| [`Skills/markitdown`](file:///d:/AI/Skills/markitdown) | Kỹ năng mở rộng | Bộ công cụ chuyển đổi tài liệu đa dạng (PDF, Word, hình ảnh...) sang định dạng Markdown từ Microsoft. |
| [`Skills/taste-skill`](file:///d:/AI/Skills/taste-skill) | Kỹ năng mở rộng | Kỹ năng bổ sung giúp tác nhân thử nghiệm mã nguồn và đánh giá thẩm mỹ. |
| [`knowledge-work-plugins`](file:///d:/AI/knowledge-work-plugins) | Tiện ích | 11 tiện ích công việc từ Anthropic phục vụ bán hàng, hỗ trợ khách hàng, pháp lý, tài chính, phân tích dữ liệu... |
| [`Make-AI-video/MoneyPrinterTurbo`](file:///d:/AI/Make-AI-video/MoneyPrinterTurbo) | Sản xuất video | Tự động tạo video từ văn bản/chủ đề sử dụng AI (MoneyPrinterTurbo). |
| [`Repos/html-video`](file:///d:/AI/Repos/html-video) | Sản xuất video | Bản fork riêng: HTML → MP4, TTS tiếng Việt (VieNeu/Gemini/edge-tts). Đọc `BRAIN.md` trước khi render. |
| [`Repos/hyperframes`](file:///d:/AI/Repos/hyperframes) | Sản xuất video | Framework HTML/CSS → video MP4 kèm bộ skill cho agent. |
| [`Repos/ffmpeg-skill`](file:///d:/AI/Repos/ffmpeg-skill) | Sản xuất video | **Mới.** 41 công cụ ffmpeg tại máy: cắt, ghép, phụ đề, loudness, kiểm tra trước khi đăng (`check.py`), xuất theo nền tảng. Không cần khoá. |
| [`Repos/earshot`](file:///d:/AI/Repos/earshot) | Âm thanh | **Mới.** Tạo hiệu ứng âm thanh từ mô tả bằng chữ, chạy offline (venv `~/.venvs/earshot`). |
| [`Repos/motion-skills`](file:///d:/AI/Repos/motion-skills) | Kỹ năng chuyển động | **Mới.** 10 skill của iArt: animation-principles, motion-art-direction, chart-animation, lower-thirds, remotion-video… Chỉ dùng phần skill, không dùng dịch vụ iArt trả phí. |
| [`Skills/video-toolkit`](file:///d:/AI/Skills/video-toolkit) | Kỹ năng tuỳ biến | **Mới.** Skill định tuyến: việc video nào dùng công cụ nào. Hướng dẫn cài: [`VIDEO_TOOLKIT.md`](VIDEO_TOOLKIT.md). |
| [`ppt-master`](file:///d:/AI/ppt-master) | Trình chiếu | Quy trình AI tạo file PPTX chỉnh sửa được, theo template và brand. |
| [`Repos/supermemory`](file:///d:/AI/Repos/supermemory) | Bộ nhớ ngoài | Cơ chế quản lý bộ nhớ và ngữ cảnh nâng cao cho các tác nhân AI. |
| [`Repos/open-notebook`](file:///d:/AI/Repos/open-notebook) | Phân tích tài liệu | Giải pháp nguồn mở thay thế cho NotebookLM để hỏi đáp và tóm tắt dựa trên tài liệu tải lên. |
| [`Repos/impeccable`](file:///d:/AI/Repos/impeccable) | Đánh giá thiết kế | Các nguyên tắc và luật kiểm tra giao diện tự động cho các tác nhân lập trình. |
| [`Repos/ecc`](file:///d:/AI/Repos/ecc) | Quy trình nâng cao | Khung phát triển tác nhân đa ngôn ngữ hỗ trợ quy trình công việc phức tạp của Claude. |
| [`API/free-claude-code`](file:///d:/AI/API/free-claude-code) | Kết nối | Giao diện API miễn phí phục vụ kết nối với Claude. |
| [`Repos/graphify`](file:///d:/AI/Repos/graphify) | Đồ thị tri thức | Biến code/tài liệu thành `graph.json` + `GRAPH_REPORT.md` + `wiki/`; code parse bằng AST (0 token LLM). Nguồn cảm hứng cho quy tắc index-first và skill `handoff-report`. |
| [`Repos/codegraph`](file:///d:/AI/Repos/codegraph) | Đồ thị mã nguồn | Công cụ đồ thị code cho agent (`codegraph upgrade`). Chức năng chồng lấn với graphify - chọn một công cụ chính trước khi cài vào rule. |
| [`Repos/agent-reach`](file:///d:/AI/Repos/agent-reach) | Công cụ agent | Công cụ cho agent (chưa xác minh chức năng chi tiết, xem README của repo). |
| [`Repos/agent-skills`](file:///d:/AI/Repos/agent-skills) | Bộ kỹ năng | Bộ skill của Vercel (react-best-practices, composition-patterns, react-native-skills...). |
| [`Repos/awesome-design-md`](file:///d:/AI/Repos/awesome-design-md) | Tham chiếu thiết kế | Các file `DESIGN.md` mẫu để bảo agent dựng giao diện theo phong cách có sẵn. |
| [`Repos/awesome-design-skills`](file:///d:/AI/Repos/awesome-design-skills) | Tham chiếu thiết kế | Danh mục 67 skill hệ thống thiết kế cho công cụ agentic. |
| [`Repos/awesome-free-llm-apis`](file:///d:/AI/Repos/awesome-free-llm-apis) | Tham chiếu API | Danh sách API LLM miễn phí. |
| [`Repos/claude-code-playground`](file:///d:/AI/Repos/claude-code-playground) | Mẫu Claude Code | Các setup, skill và demo Claude Code từ Anthropic DevRel. |
| [`Repos/claude-plugins-official`](file:///d:/AI/Repos/claude-plugins-official) | Plugin | Plugin chính thức của Anthropic và marketplace `claude-plugins-official`. |
| [`Repos/claude-quickstarts`](file:///d:/AI/Repos/claude-quickstarts) | Mẫu dự án | Các dự án khởi đầu nhanh với Claude (kèm managed-agents). |
| [`Repos/evondevKit`](file:///d:/AI/Repos/evondevKit) | Bộ công cụ | Bộ kit cho agent, có README tiếng Việt (chưa xác minh chi tiết). |
| [`Repos/freellmapi`](file:///d:/AI/Repos/freellmapi) | Kết nối | Cổng OpenAI-compatible gộp nhiều nhà cung cấp LLM miễn phí. **Trùng với `API/freellmapi`**. |
| [`Repos/launch-your-agent`](file:///d:/AI/Repos/launch-your-agent) | Kỹ năng | Skill Claude Code giúp founder kỹ thuật dựng sản phẩm trên Claude. |
| [`Repos/lemo-opuscar`](file:///d:/AI/Repos/lemo-opuscar) | Hoạt hình | 99 phong cách phim cho agent. **Trùng với `Skills/lemo-opuscar`**. |
| [`Repos/magic-mcp`](file:///d:/AI/Repos/magic-mcp) | MCP | Magic MCP (21st.dev) sinh UI component. |
| [`Repos/modern-web-guidance`](file:///d:/AI/Repos/modern-web-guidance) | Tham chiếu web | Hướng dẫn web hiện đại từ các đội Chrome/Edge/Firefox/MDN. |
| [`Repos/motionsites-claude-skill`](file:///d:/AI/Repos/motionsites-claude-skill) | Kỹ năng thiết kế | Skill dựng landing page điện ảnh. Liên quan `motionsites-web-builder`. |
| [`Repos/instagram-agent-skill`](file:///d:/AI/Repos/instagram-agent-skill) | Kỹ năng mạng xã hội | 13 skill `ig-*` (reel, caption, carousel, story, viral, profile, plan, comment, reply, DM, repurpose, audit, human) + 6 tool Python. Đã cài vào `~/.claude/skills`. Trên Windows chạy tool bằng `python -X utf8` (không thì lỗi in tiếng Việt); bộ chấm điểm viết cho tiếng Anh, chấm câu tiếng Việt chỉ để tham khảo. |
| [`Repos/PixelRAG`](file:///d:/AI/Repos/PixelRAG) | RAG | Retrieval-Augmented Generation (xem README của repo để biết phạm vi). |
| [`Repos/playwright-cli`](file:///d:/AI/Repos/playwright-cli) | Công cụ | Playwright CLI kèm skills. |
| [`Repos/prompt-eng-interactive-tutorial`](file:///d:/AI/Repos/prompt-eng-interactive-tutorial) | Học tập | Khoá tương tác về prompt engineering. |
| [`Repos/SkillSpector`](file:///d:/AI/Repos/SkillSpector) | Bảo mật | Quét lỗ hổng/mẫu độc hại trong skill của agent. **Nên chạy trên `Skills/` trước khi cài skill mới.** |
| [`Repos/taste-skill`](file:///d:/AI/Repos/taste-skill) | Kỹ năng | Bản taste-skill dạng Repos (chưa theo dõi git). **Trùng với `Skills/taste-skill`**. |
| [`Skills/anthropics-skills`](file:///d:/AI/Skills/anthropics-skills) | Kỹ năng hệ thống | Triển khai skill của Anthropic (docx, pdf, pptx, xlsx...). |
| [`Skills/claude-skills`](file:///d:/AI/Skills/claude-skills) | Kỹ năng | Bộ skill Claude cộng đồng. |
| [`Skills/google-skills`](file:///d:/AI/Skills/google-skills) | Kỹ năng | Agent Skills cho các sản phẩm Google. |
| [`Skills/HTML-skills`](file:///d:/AI/Skills/HTML-skills) | Kỹ năng | Skill làm việc với HTML. |
| [`Skills/ui-ux-pro-max-skill`](file:///d:/AI/Skills/ui-ux-pro-max-skill) | Kỹ năng thiết kế | Trí tuệ thiết kế UI/UX đa nền tảng. |
| [`Skills/tin-hoc-cartoon`](file:///d:/AI/Skills/tin-hoc-cartoon) | Kỹ năng tuỳ biến | Skill riêng cho pipeline video Tin học. |
| [`Skills/handoff-report`](file:///d:/AI/Skills/handoff-report) | Kỹ năng tuỳ biến | **Mới.** Bản bàn giao có nhãn EXTRACTED/INFERRED, điểm nóng, kiểm tra độ tươi. |

---

## 2. Định tuyến kỹ năng (Skill Router)

Hệ thống sử dụng các kỹ năng đặc thù (skills) để giải quyết các tác vụ chuyên sâu. Tác nhân sẽ tự động khớp yêu cầu hoặc người dùng có thể chỉ định rõ ràng qua cú pháp gọi.

### Cú pháp gọi skill
- `@skill-name` — ví dụ: `@pdf chuyển file này sang text`
- `@tên-skill mô tả yêu cầu` — ví dụ: `@frontend-design tạo landing page SaaS`
- Hoặc mô tả tự nhiên → AI tự match skill phù hợp

### Bảng tra cứu skill nhanh

#### 🎨 Creative & Design
| Skill | Từ khóa kích hoạt (Trigger keywords) |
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
| `@video-toolkit` | **ĐỌC TRƯỚC** mọi việc video: làm video, dựng, cắt, phụ đề, âm thanh, kiểm tra trước khi đăng |
| `@web-design-guidelines` | UI review, accessibility audit, UX check |

#### 📢 Content & Publishing
| Skill | Từ khóa kích hoạt (Trigger keywords) |
|---|---|
| `/ig-reel`, `/ig-caption`, `/ig-carousel`, `/ig-story`, `/ig-viral`, `/ig-plan`, `/ig-profile`, `/ig-comment`, `/ig-reply`, `/ig-dm`, `/ig-repurpose`, `/ig-audit`, `/ig-human` | Instagram: kịch bản reel + chấm hook, caption, carousel, story, tìm reel đang lên, lịch tuần, chấm hồ sơ, bình luận/trả lời/DM, chuyển video dài thành reel, đọc insight, khử "giọng AI" |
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

#### 🛠️ Development & Engineering
| Skill | Từ khóa kích hoạt (Trigger keywords) |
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

#### 📄 Document & Office
| Skill | Từ khóa kích hoạt (Trigger keywords) |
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

#### 📅 Planning & Workflow
| Skill | Từ khóa kích hoạt (Trigger keywords) |
|---|---|
| `@brainstorming` | brainstorm, khám phá ý tưởng |
| `@writing-plans` | lập kế hoạch, spec, requirements |
| `@planning-with-files` | complex task, multi-step, file-based plan |
| `@executing-plans` | execute plan, thực thi kế hoạch |
| `@using-git-worktrees` | git worktree, isolation |
| `@verification-before-completion` | verify, kiểm tra trước khi xong |
| `@dispatching-parallel-agents` | parallel tasks, multi-agent dispatch |
| `@using-superpowers` | discover skills, capabilities |

#### 🧠 AI & Architecture
| Skill | Từ khóa kích hoạt (Trigger keywords) |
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

---

## 3. Nguyên tắc vận hành dành cho tác nhân


Để tối ưu hóa hiệu năng và tránh lặp lại công việc, tác nhân cần tuân thủ các nguyên tắc sau:

### Quy trình khởi đầu bắt buộc (Thao tác mặc định)
*   **Đọc hướng dẫn toàn cục đầu tiên**: Trước khi bắt đầu bất kỳ nhiệm vụ nào ở bất kỳ vị trí nào trong dự án, việc đầu tiên tác nhân **bắt buộc phải làm** là đọc tệp [README.md](file:///d:/AI/README.md) để đồng bộ ngữ cảnh, sơ đồ tài nguyên và các quy tắc vận hành chung.
*   **Định tuyến tài nguyên cục bộ**: Tác nhân phải kiểm tra các tài nguyên trong thư mục `d:\AI` (ví dụ như các tác nhân cục bộ tại thư mục `Agent` hoặc các công cụ có sẵn) để tìm ra hoặc thiết lập một tác nhân/công cụ cục bộ tối ưu nhất xử lý trực tiếp yêu cầu của người dùng trước khi tiến hành các bước tiếp theo.


### Tự chủ ra quyết định
*   Tác nhân có toàn quyền tự chủ thực thi các bước giải quyết công việc dựa trên các công cụ sẵn có.
*   Chỉ hỏi ý kiến người dùng khi:
    *   Yêu cầu không rõ ràng hoặc có nhiều hướng tiếp cận xung đột lớn về kiến trúc.
    *   Cần cấp quyền truy cập tài nguyên ngoài phạm vi cho phép hoặc chạy lệnh có nguy cơ mất mát dữ liệu cao.

### Tiết kiệm ngữ cảnh và tối ưu hóa chi phí
*   **Prompt caching (Bộ đệm gợi ý):** Không thay đổi các chỉ dẫn hoặc lịch sử hội thoại trước đó nếu không cần thiết. Đọc tệp chỉ khi cần và hạn chế đọc lặp đi lặp lại.
*   **Đọc kỹ năng thông minh:** Chỉ đọc tối đa 1-2 tệp `SKILL.md` liên quan trực tiếp đến nhiệm vụ. Không đọc toàn bộ thư mục kỹ năng hay các thư mục `references/` để tiết kiệm thẻ mã (token).

### Bậc thang kỹ năng (Footprint ladder)
Khi giải quyết một vấn đề, tác nhân cần ưu tiên mở rộng tính năng theo thứ tự từ nhẹ đến nặng:
1.  **Chỉnh sửa trực tiếp:** Thay đổi nhỏ hoặc viết thêm mã nguồn trực tiếp vào dự án hiện tại.
2.  **Lệnh dòng lệnh & Kỹ năng địa phương (CLI + Skill):** Tạo kịch bản (script) tự động hóa cục bộ.
3.  **Tích hợp cổng dịch vụ (Service-gated tool):** Sử dụng các công cụ đã đóng gói.
4.  **Tiện ích mở rộng (Plugin):** Viết tiện ích độc lập (ví dụ cấu trúc thư mục `.claude-plugin`).
5.  **Máy chủ MCP (MCP server):** Phát triển máy chủ MCP để cung cấp công cụ có khả năng giao tiếp hai chiều.
6.  **Thay đổi hạt nhân (Core model):** Chỉ can thiệp cấu trúc cốt lõi của hệ thống khi tất cả các cách trên không khả thi.

---

## 4. Quy trình xử lý theo loại tác vụ

### Lập trình và sửa lỗi (Coding & debugging)
*   **Quy trình:** Luôn sử dụng quy trình lập trình có kiểm thử (TDD). Viết các ca kiểm thử trước khi sửa đổi hoặc thêm tính năng.
*   **Thẩm mỹ:** Áp dụng các chỉ dẫn thiết kế từ `Repos/impeccable` để đảm bảo giao diện có tính thẩm mỹ cao, không dùng màu sắc lòe loẹt hay giao diện mặc định thô sơ.
*   **Kiểm tra lỗi:** Sử dụng kỹ năng `@systematic-debugging` khi gặp lỗi để phân tích nguyên nhân gốc rễ trước khi chỉnh sửa.

### Phân tích tài liệu và nhận dạng chữ viết (Document processing & OCR)
*   **Quy trình:** Khi nhận được yêu cầu xử lý tài liệu định dạng phức tạp (PDF, Word, hình ảnh), sử dụng `Skills/markitdown` để chuyển đổi sang Markdown trước khi phân tích.
*   **Nhận diện hình ảnh:** Thư mục `OCR` (PaddleOCR) hiện chưa có trên máy; khi cần trích xuất chữ từ ảnh hoặc bản quét, dùng `markitdown` hoặc cài lại PaddleOCR.

### Sản xuất nội dung và video (Content & video creation)
*   **Quy trình:** Mọi việc video đều đọc skill `@video-toolkit` trước (`Skills/video-toolkit/SKILL.md`). Tóm tắt:
    * Kênh Nguyên học AI dùng Lemo-Opuscar `ipad-sketch`; video Tin học dùng `@tin-hoc-cartoon`; video khác dùng HyperFrames.
    * Kiểm tra và xuất file dùng `ffmpeg-skill`, hiệu ứng âm thanh dùng Earshot, nhịp chuyển động dùng Motion Skills.
    * MoneyPrinterTurbo chỉ là phương án cũ, người dùng đã chê chất lượng.
    * Cài đặt: [`VIDEO_TOOLKIT.md`](VIDEO_TOOLKIT.md).
*   **Hình ảnh minh họa:** Dùng công cụ tạo ảnh hoặc kỹ năng `@baoyu-imagine` để chèn hình ảnh thực tế, tránh dùng ảnh giả lập hay hình giữ chỗ (placeholders).

### Nghiên cứu và hỏi đáp tài liệu lớn (Research & Q&A)
*   **Quy trình:** Đối với việc đọc hiểu cơ sở mã nguồn lớn hoặc tài liệu nghiên cứu dày đặc, hãy tích hợp với `Repos/open-notebook` hoặc sử dụng kỹ năng `@notebooklm` để truy vấn nguồn tài liệu chính xác, giảm thiểu hiện tượng ảo giác (hallucination).

---

## 5. Báo cáo dọn dẹp và loại bỏ trùng lặp (Deduplication)

Trong quá trình thiết lập thư mục `d:\AI`, các vấn đề trùng lặp đã được phát hiện và xử lý như sau:

*   **Tập tin `GEMINI.md`:** Nội dung tệp này trùng khớp với quy tắc hệ thống định tuyến kỹ năng (skill router) đã được nạp sẵn vào cấu hình của tác nhân (`user_rules`). Do đó, tệp này được giữ lại dưới dạng tham chiếu cấu hình tĩnh trong thư mục gốc nhưng không cần thiết phải đọc lại trong phiên làm việc.
*   **Kỹ năng `taste-skill`:** Được tổ chức nhất quán trong thư mục [`Skills/taste-skill`](file:///d:/AI/Skills/taste-skill) thay vì đặt rải rác trong `Repos`, đảm bảo toàn bộ kỹ năng phụ trợ được quy tụ về một nơi duy nhất.
*   **Kỹ năng hệ thống `antigravity-skills`:** Thư mục cục bộ tại [`Skills/antigravity-skills`](file:///d:/AI/Skills/antigravity-skills) chứa mã nguồn gốc của các kỹ năng đã được cài đặt toàn cục. Khi sử dụng hoặc sửa đổi kỹ năng, tác nhân cần chỉnh sửa ở cả hai nơi hoặc đồng bộ hóa từ thư mục này.

---

## 6. Quy ước rút ra từ Graphify (index-first, nhãn bằng chứng)

1. **Index-first:** trước khi `grep` hoặc đọc hàng loạt file, mở file điều hướng của vùng đó (`BRAIN.md`, `README.md`, `GRAPH_REPORT.md`, `graph.json`, `findings.md`) và chỉ đọc đúng mục cần.
2. **Nhãn bằng chứng:** mọi ghi nhớ dài hạn / bàn giao gắn `[EXTRACTED]` (đã đọc/chạy thật, kèm `file:line` hoặc lệnh), `[INFERRED]` (suy luận) hoặc `[AMBIGUOUS]`. Không nâng `[INFERRED]` thành sự thật khi chưa kiểm chứng.
3. **WHY gắn với code:** quyết định thiết kế ghi bằng comment `# WHY:` / `# NOTE:` ngay tại code, để lần ngược từ bàn giao tới file.
4. **Bàn giao cuối phiên:** dùng skill `@handoff-report` (mẫu: `Skills/handoff-report/templates/HANDOFF.md`) và ghi `Base commit` để phiên sau kiểm tra độ tươi.
5. **Cache theo nội dung:** các pipeline tốn token (video, RAG, tóm tắt) nên lưu hash nội dung và bỏ qua phần không đổi, như `cache.py`/`manifest.py` của Graphify.

## 7. Phân vai công cụ & ghi chú bảo trì

| Chủ đề | Chi tiết | Quy ước / Trạng thái |
|---|---|---|
| Phân vai đồ thị & bộ nhớ | `graphify`, `codegraph`, `supermemory` | `graphify`: bản đồ toàn repo + docs/media (`GRAPH_REPORT.md`, `wiki/`); `codegraph`: tra call-graph code nhanh; `HANDOFF.md` / `supermemory`: bộ nhớ phiên & bàn giao |
| `lemo-opuscar` | `Repos/lemo-opuscar` và `Skills/lemo-opuscar` | **Không trùng** — `Repos/lemo-opuscar` là engine gốc, `Skills/lemo-opuscar` là custom skill wrapper (`SKILL.md` + scripts) |
| Submodule `Skills/antigravity-skills` | Tự sync từ upstream (`chore(sync)`) | Skill tự tạo đặt trực tiếp trong `Skills/<ten-skill>` (ngoài submodule) để không bị ghi đè khi sync |
| Đã dọn dẹp | `API/freellmapi`, `Repos/taste-skill`, `*.bak` | Đã xóa bản trùng/rác (giữ `Repos/freellmapi`, `Skills/taste-skill`), thêm `*.bak` vào `.gitignore` và đăng ký `Repos/graphify` vào `.gitmodules` |
| CLI-Anything | `Repos/CLI-Anything` (submodule, HKUDS) | Skill `cli-anything` (bản gốc `codex-skill/`) + `cli-hub-meta-skill` cài cho Claude/Codex/`.agents`; lệnh `cli-hub` cài bằng `uv tool`. Cách cài lại: `SETUP_NEW_MACHINE.md` mục 3 |
