# omni-gem-sdlc 0.6.0 — factory: bảng kanban chạy không người, escalate GitHub, duyệt qua Telegram

Trạng thái: **DỰ THẢO r5** — 2027-01-02. Người quyết định: Leonard (TL); các quyết định ở §13 đã chốt.
Lịch sử: r1 khung launchd/tick/worker/bot · r2–r4 sửa theo ba lần review fresh-context (worker không tự duyệt được dễ
dàng, escalation lên GitHub ngay, reaper an toàn với session của người, cổng đủ, chữ ký HMAC) · **r5 tổng hợp lại theo mô
hình kanban** (cột là dữ liệu, card hai cấp, hai trục cột/trạng thái agent, ngân sách bằng WIP, bảng trên GitHub Projects,
`/status`) và ghi các quyết định của TL.
Phạm vi: mô hình đầy đủ cho cả vòng đời (idea → spec → design → plan → code → review → done); **Phase 1 chỉ bật các cột
code cho GitHub issue size small**. Merge vẫn là của người. Đã đọc với: plugin `origin/main@38381cb` (= tag `v0.5.0`) · hub
`origin/main@ed0632f` · web `origin/main@2258452` · api `origin/main@c5463fa` · Claude Code `2.1.282`. Nền: 0.1.0 (A1–A5),
0.4.0 (R1–R4), 0.5.0 (`2026-12-29-omni-gem-sdlc-0.5.0-design.md`: P1–P6, A6–A9, §12). Số liệu ở §3 là **đo trên máy TL
ngày 2027-01-02** (Phụ lục B), không phải trích tài liệu.

---

## 1. Ý định và lý do

TL muốn omni-web được phát triển đều đặn mà không phải ngồi trước máy. Hình dung: **SDLC là một bảng kanban**. Mỗi feature
hay issue là một card; mỗi cột là một bước (soạn spec, duyệt spec, thiết kế UI, plan, code, review, done). Theo lịch, agent
kéo card sang cột sau khi bước trước đã qua cổng, mở một worker làm đúng bước của cột đó, rồi dừng; nếu cổng cần người, card
đứng chờ người duyệt. Cứ mỗi lần scheduler chạy, bảng tiến thêm một nhịp.

0.5.0 đã chuẩn bị nền (nhật ký sự kiện, outbox, chế độ quan sát, `escalation.*`, và ý "view: task.json, board") nhưng vẫn giả
định **người ngồi trong session**. Bốn lỗ khi bỏ giả định đó:

| Lỗ | Hiện trạng (v0.5.0) | Hệ quả khi chạy không người |
|---|---|---|
| Cổng là câu hỏi trong chat | skill `task`: "Ask before anything that touches GitHub…", rồi chờ | Session ngồi chờ hàng giờ; không ai trả lời |
| `escalation.*` chưa có producer | `lib/events.mjs:39-62`: "reserved (accepted, nothing writes them yet)" | Không có cách ghi "đang chờ người" và "người đã quyết" |
| Không có bộ lập lịch, không có bảng | 0.5.0 §3: "không có hook theo giờ"; §11 hoãn Monitor, EM, dashboard | Không có gì kéo việc tiến lên; không ai nhìn được toàn cục |
| Session không được dọn | Không có cơ chế đóng session | Đo: ~4,2 GB RAM trong tiến trình `claude`, có cái chạy 24 ngày; một session đã xong vẫn giữ ~340 MB |

Factory cũng **làm khó hơn** lỗ "cổng của người do LLM chuyển lời" (0.5.0 §1): quyết định qua Telegram do một tiến trình
không phải LLM (bot) kiểm, ký và ghi. Mức bảo đảm là **chống nhầm lẫn và chống tự duyệt dễ dàng**, không phải chống giả mạo:
worker có shell trên cùng máy, cùng user; mọi chặn ở đây là heuristic như 0.5.0 §6.2 đã nói (§8.6).

## 2. Mục tiêu, không-mục-tiêu, phản-mục-tiêu

**Mục tiêu**
- F1. **Bảng kanban là mô hình điều phối duy nhất**: cột là dữ liệu (§5.1); bật thêm cột không phải viết lại bộ điều phối.
- F2. **Kéo theo WIP**: tick kéo card từ phải sang trái khi cột sau còn chỗ; cột "PR review" đầy thì không mở việc code mới —
  tốc độ của factory tự khớp tốc độ review của người.
- F3. **Cổng thành trạng thái, không thành câu hỏi**: ở mỗi cổng của người, worker ghi `escalation.raised` rồi **kết thúc
  lượt**; không session nào ngồi chờ người.
- F4. **Escalate ngay, hai nơi**: comment trạng thái trên issue (khối "Escalation mở") và tin Telegram có nút.
- F5. **Quyết định không qua LLM**: quyết định cho một escalation của factory chỉ được ghi khi kèm chữ ký HMAC do bot (hoặc
  lệnh tay của TL) tính bằng khoá worker bị cấm đọc; worker **không tự duyệt được một cách dễ dàng** (§8.6).
- F6. **Thấy được card đang được làm hay không**: mỗi card mang hai trục — cột và trạng thái agent (§5.3) — trên GitHub
  Projects, `omni-factory status` và Telegram `/status`.
- F7. **Vòng đời session**: mọi session Claude của factory là tạm thời — mở cho một bước, đóng khi bước dừng; dừng bất thường
  thì **luôn** có escalation; tiến trình con bị dọn theo process group.
- F8. **Chạy tiếp từ task memory**: sau khi người duyệt, một worker **mới** đọc `.omni/prp/<ID>/` và chạy tiếp (không
  `--resume` ở Phase 1 — S10); card chờ lâu được kiểm lại (`dor`, `specSha`, `drift`) trước khi chạy tiếp.

**Không phải mục tiêu (0.6.0)**: bật các cột trước "Ready" (spec, UI, plan) — định nghĩa sẵn, tắt; nhiều worker song song;
VPS/cloud; danh tính GitHub riêng; auto-merge; trả lời Telegram bằng chữ tự do; biên nhận seq giữa writer (§8.8).

**Phản-mục-tiêu** — giữ A1–A9. Thêm:
- A10. **Factory merge**: bất kỳ đường nào dẫn tới `gh pr merge` hay đẩy thẳng vào `main`.
- A11. **Factory làm lỏng gate**: một cổng mà session có người phải hỏi thì factory phải **escalate**, trừ khi một quyết
  định TL **có tên** ở §13 cho phép trước; khi đó ghi `gate.preapproved {gate, basis: "0.6.0 §13.<n>"}`.
- A12. **Session rảnh sống lâu**: một session Claude của factory tồn tại quá giới hạn reaper sau khi bước của nó dừng.
- A13. **Dữ liệu nhạy cảm rời máy qua Telegram**: token, secret, nội dung `.env`, dữ liệu cá nhân của khách (NĐ 13/2023),
  đoạn code, câu lệnh. Tin Telegram chỉ mang ID card, cột, `kind`, một dòng đã lọc bằng code và link GitHub.
- A14. **Factory chạy trên checkout TL đang làm tay**.
- A15. **Factory tính tiền theo API** khi TL trả gói subscription (S5).
- A16. **Worker tự duyệt dễ dàng**: ghi được `escalation.resolved` bằng một lệnh thường, đọc được nonce/khoá HMAC/token của
  bot qua tool, hoặc sửa được luật chặn của chính nó.
- A17. **Bảng thành nguồn sự thật**: cột của card được đọc từ GitHub Projects, hoặc người kéo card bằng tay trên bảng mà card
  đổi bước. Card chỉ sang cột khi qua cổng; kéo tay bị tick ghi đè ở lần chạy sau.

## 3. Ràng buộc và sự thật đã kiểm

**Claude Code `2.1.282`** (đo trên máy TL, 2027-01-02 — Phụ lục B):

| # | Sự thật | Hệ quả cho thiết kế |
|---|---|---|
| S1 | `claude --bg "<prompt>" --name <n>` trả ngay một id; `claude agents --json [--all]`, `claude logs/attach/stop/rm <id>`; `--bg` **từ chối thư mục chưa trust**; session nền nạp hook global (OMC) và plugin project | Thư mục factory được trust một lần bằng tay |
| S5 | `ANTHROPIC_API_KEY` có trong env session (đến từ một `export` ở terminal đã mở `claude` và từ env toàn cục của tmux; **không** có trong launchctl — `launchctl getenv` trả exit 0 cả với biến chưa đặt); có nó → `claude auth status`: `apiKeySource: ANTHROPIC_API_KEY`, `subscriptionType: null`; `env -u ANTHROPIC_API_KEY` → `max`. Đã gỡ khỏi tmux (§13.8) | Mọi lệnh `claude` của factory qua `env -u`; tick kiểm `auth status` trước mỗi lần spawn |
| S6 | Một session mở được session `--bg` khác qua Bash | Worker bị cấm (`deny Bash(claude *)`); chỉ tick spawn |
| S7 | `claude agents --json --all`: `id`, `pid`, `cwd`, `name`, `state`, `sessionId`; `~/.claude/jobs/<id>/state.json` có `state` (`done`·`working`·`blocked`), `detail` (một câu agent tự viết, đổi theo bước); `timeline.jsonl` từng mốc kèm giờ | Reaper và trạng thái agent (§5.3) đọc được máy |
| S8 | `claude stop` tắt session nhưng **không** tắt shell nền của nó: con chuyển sang PID 1, giữ PGID riêng | Reaper chụp PGID con trước, `stop`, rồi kill group (§8.2) — đã thử, dọn 4/4 |
| S9 | launchd → `env -u ANTHROPIC_API_KEY claude --bg --model sonnet --permission-mode auto` chạy tool không hỏi, gói Max; PATH tối giản | Worker dùng Sonnet ở auto; đường dẫn tuyệt đối |
| S9b | **Haiku không có auto mode** → tụt về manual → kẹt | Cấm Haiku cho worker |
| S9c | `launchctl submit` chạy lại job mỗi khi thoát (5 lần) | plist `StartCalendarInterval`/`StartInterval`, không `KeepAlive` cho job gọi `claude` |
| S10 | `--bg --resume <sessionId>` không cờ → đúng session; có cờ → bản sao; resume nhận thông báo muộn của tiến trình đã kill; không cờ thì không đặt lại `--name`/`--permission-mode` | Phase 1 **không** dùng resume |
| S11 | Có `--autocompact`, `--settings <file>`, `--allowedTools`, `--disallowedTools`, `claude setup-token` | Luật của worker ở file ngoài repo (§8.6) |
| S12 | Bấm nút khi **không** có poller vẫn được `getUpdates` trả ~80 s sau; `answerCallbackQuery` cho lần bấm cũ bị từ chối ("query is too old"); Telegram giữ update chưa lấy tối đa ~24 h (tài liệu Bot API) | Bot không cần chạy đúng lúc người bấm; trả lời callback best-effort |
| S13 | Env của người gọi **có** vào tới worker; `env -u` có hiệu lực | Dòng spawn đặt `OMNI_FACTORY=1`, `OMNI_OBSERVE=partial` |
| S14 | Session `claude bg-spare` có PGID riêng (chứa MCP server con, `caffeinate`); cha `claude bg-pty-host` ở PGID khác; shell nền của Bash có PGID riêng | Gốc cây reaper là `bg-spare`; không kill PGID session, không kill group do `claude` dẫn |
| S15 | Trước lần sửa file đầu, session chạy trong checkout chính; **khi cần sửa file, nó tự chuyển vào `.claude/worktrees/<tên>` trên nhánh `worktree-<tên>`, nơi không có `.omni/`**, rồi `state: blocked`; `claude rm` giữ worktree có commit chưa push trừ khi `--discard-unpushed` | Bắt buộc tắt cách ly cho worker, kiểm **trước `install`** (§10); plan B ở §8.6 |

Chưa đo (kiểm ở §10 bước 3 hoặc pilot): tên và hiệu lực của setting tắt cách ly (`worktree.bgIsolation: "none"` theo tài
liệu); auto mode có chặn `git push -u origin`/`gh pr create` khi đã allow tường minh; launchd chạy bù khi Mac ngủ; đọc được
% quota gói Max (statusline đang hiện `5h:0% wk:14%` nên có nguồn, chưa biết nguồn nào); đăng nhập subscription hết hạn giữa
đêm.

**Plugin** (`origin/main@38381cb`):
- `EVENT_TYPES` có `escalation.*`, chưa lệnh nào ghi (`lib/events.mjs:39-62`); `escalation.*` đã là milestone (`:83-85`);
  envelope có `session_id` đọc từ `.omni/session.json` (`:17-19`); ghi qua khoá file (`LOCK_*`).
- Outbox chỉ được gửi ở `start` (`scripts/task-cli/start.mjs:208`), `record-pr` (`pr.mjs:472`), `close`
  (`lifecycle.mjs:259`) và SessionStart (`scripts/session-start.mjs:543`); lỗi gửi không làm hỏng lệnh (A6); chế độ chọn
  **lúc append** (`observe.mjs:63`); `OMNI_OBSERVE` ghi đè cấu hình (`lib/outbox.mjs:65-83`).
- Dòng trạng thái là `<phase> · <milestone cuối>` (`lib/status-comment.mjs:58-78`); chưa có khối escalation; trạng thái gửi
  ở `sync.json`, không ở sự kiện.
- Bảng lệnh CLI `scripts/task-cli.mjs:44-76`; chưa có `escalate`/`resolve`. Guard file quan sát `OBSERVE_FILE_RE` chỉ khớp
  `.omni/(prp|tasks)/…` (`lib/protected.mjs:189`). Matcher `PreToolUse` là `Edit|Write|MultiEdit|NotebookEdit|Bash`.
- Auto push + mở PR (0.5.0 §12.5) và phát hiện CI đỏ lúc `done` **chưa ship** ở v0.5.0 — hoãn sang 0.5.1 (CHANGELOG).
- Skill đã có cho các cột phía trước: `spec` (start/check/review/status), `ui` (design/qa/sync), `research`, `plan`
  (`feat.yml`, `execution-plan.yml`, `approve-plan --feat`), agent `spec-reviewer`, `ui-reviewer`, `reviewer`, `hub-scribe`.

**GitHub**: không branch protection (0.5.0 §6.6, giữ); mọi hành động mang tên TL (quyết định 2, giữ); token `gh` của TL
**thiếu scope `project`** (đo: `gh pr edit` báo "missing required scopes [read:project]") — GitHub Projects cần
`gh auth refresh -s project`.

## 4. Các cách đã cân nhắc

| Cách | Bỏ vì |
|---|---|
| `claude -p` theo cron | TL bác: muốn session chạy nền quản lý được (`claude agents`) |
| Một session điều phối sống lâu + `/loop`/`CronCreate` | Cron trong session chỉ chạy khi session sống, không chạy bù, hết hạn 30 ngày; session rảnh ~340 MB (A12) |
| Mỗi phase một bộ điều phối riêng (issue, story, spec…) | Lặp logic chọn việc/khoá/dọn; kanban gom về một cơ chế, cột là dữ liệu |
| Bảng là nguồn sự thật (kéo card trên GitHub Projects để đổi bước) | Hai nơi cùng là sự thật (A8); người kéo card bỏ qua được cổng (A11, A17) |
| Plugin kênh Telegram chính thức (`--channels`) | Cần session sống để nhận tin; duyệt qua LLM; research preview |
| Elicitation / `ask_human_gate` (0.5.0 §11) | Cần người trong session; vẫn là đường nâng cấp cho session có người |
| Routine cloud / GitHub Actions / VPS | Không có DB/api local, plugin, `gh` của máy TL; VPS để sau (§12) |
| **Chọn**: kanban kéo theo WIP; launchd → `tick` (script, không LLM) → worker `claude --bg` tạm thời; bot Telegram (không LLM) là tiến trình thường trực duy nhất; bảng trên GitHub Projects là view | — |

## 5. Mô hình kanban

### 5.1 Cột

Mỗi cột có đúng bốn thuộc tính: **điều kiện vào**, **worker** (skill nào chạy, hoặc không có worker), **cổng ra** (tự động
hay cần người), **WIP** (số card tối đa đang ở cột đó). Cột là dữ liệu trong plugin (`lib/board.mjs`), bật/tắt theo phase.

| Cột | Điều kiện vào | Worker | Cổng ra | WIP | Phase |
|---|---|---|---|---|---|
| `idea` | issue có `factory:ready` do người allowlist gắn (§8.1), hoặc dòng story trong story map | — | phân loại: `size:small` → `ready`; story → `spec-draft` | — | 1 (chỉ issue) |
| `spec-draft` | story chưa có spec | `/omni-gem-sdlc:spec` (soạn trong hub worktree) | `spec-check` sạch → tự động | 1 | 3 |
| `spec-review` | spec nháp qua `spec-check` | agent `spec-reviewer` | ◆ PO duyệt = merge PR hub spec (kèm "đã duyệt (PR hub #N)") | 1 | 3 |
| `ui-design` | spec đã duyệt **và** có `ui.md` (không có → bỏ qua cột) | `/omni-gem-sdlc:ui design` + `ui-reviewer` | ◆ người duyệt artboard (Telegram có ký) | 1 | 2 |
| `plan` | story đã duyệt (và UI nếu có) | `research` → `plan` → `feat.yml` | ◆ `approve-plan --feat` (Telegram có ký); tách thành card task | 1 | 2 |
| `ready` | issue small, hoặc task `US-X.n` của feat đã duyệt có mọi `after` đã xong | — | có slot ở `in-progress` | — | 1 |
| `in-progress` | kéo từ `ready` | `task start` → `pr` → `implement` → `open` | `pr.opened` + quyết định hub → tự động | = số worker (1) | 1 |
| `pr-review` | PR mở | — (tick đọc CI) | ◆ người merge trên GitHub; CI đỏ → escalation | **2** | 1 |
| `done` | PR đã merge | `task done` (nghiệm thu, đóng issue, pin marks) | nghiệm thu đạt → tự động; mục cần người → escalation `dod` | 1 | 1 |
| `verified` | card đã `done` và đã deploy | kiểm sau deploy (kiểu GH-38) | ◆ người xác nhận | 1 | 3 |

◆ = cổng của người. Cột không áp dụng cho một card thì card đi thẳng qua (issue small: `idea` → `ready` → `in-progress` →
`pr-review` → `done`).

### 5.2 Card hai cấp

- Card **feat** (story `US-X`) đi qua `idea` … `plan`. Ở `plan`, `feat.yml` đã duyệt tách nó thành card **task**
  (`US-X.1`, `US-X.2`, có `repo`, `covers`, `after`) vào `ready`; card feat chờ tới khi mọi task `done` rồi mới `done`
  (đúng luật `close` của story tách nhiều task ở 0.5.0).
- Card **issue** (`GH-n`) là một cấp.
- Trên GitHub Projects, card task có trường "Feat" trỏ về card feat (swimlane).

### 5.3 Hai trục: cột và trạng thái agent

**Cột** nói card ở bước nào; **trạng thái agent** nói lúc này có ai đang làm card đó không. Hai trục tính riêng:

| Trạng thái agent | Nghĩa | Tính từ |
|---|---|---|
| 🟢 đang chạy | có worker sống và đang làm | dòng trong `sessions.jsonl` chưa reap **và** `state.json`: `working` |
| 🟡 chờ người | worker dừng ở cổng | `escalation.raised` chưa có `escalation.resolved` (kèm `E-<n>`, `kind`) |
| ⚪ chờ slot | sẵn sàng, chưa có worker | không session; cột sau đầy WIP hoặc chưa tới lần tick |
| 🔴 kẹt | worker không tiến | `state: blocked` hoặc quá `budgetMin` (reaper sẽ biến thành escalation) |
| ⚫ dừng | không ai làm, không lý do | không session, không escalation mở — không được xảy ra; reaper raise `stalled` |

Khi 🟢, card hiện thêm: `detail` của `state.json` (đã lọc, §8.7), số phút đã chạy / `budgetMin`, commit cuối trên nhánh.
Trạng thái agent là **view**, dựng lại mỗi lần tick hoặc mỗi lần gọi `status`; không ghi nhịp tim vào nhật ký.

### 5.4 Luật kéo

Mỗi lần tick đi **từ phải sang trái** (kéo, không đẩy):
1. Dọn session (§8.2).
2. Với mỗi card vừa xong bước ở một cột: kiểm cổng ra (đọc remote: PR merged, check-run, spec-check, `escalation.resolved`).
   Đạt → ghi `card.moved {from, to, gate}`; cần người → escalation, card đứng yên ở cột cũ với trạng thái 🟡.
3. Với mỗi cột còn chỗ WIP (từ cột phải nhất): lấy card đầu tiên đủ điều kiện ở cột trước, mở **một** worker nếu còn slot
   worker và còn quota (§8.9). Card được mở worker mà đã chờ > 1 ngày thì prompt yêu cầu chạy lại `dor`, so `specSha` và
   `drift` trước khi làm.

Thứ tự trong cột: số issue/story tăng dần; Phase 2 thêm nhãn ưu tiên.

### 5.5 Nguồn sự thật (bổ sung 0.5.0 §5.1)

| Câu hỏi | Nguồn sự thật |
|---|---|
| Card ở cột nào | `card.moved` cuối trong nhật ký PRP, mà tick chỉ ghi sau khi đọc remote ở cổng ra; lệch remote → remote thắng, tick ghi lại |
| Card đang chờ người không, chờ gì | `escalation.raised` không có `escalation.resolved` cùng `id` |
| Người đã quyết gì | `escalation.resolved` có chữ ký (§8.4) |
| Session nào là của factory | dòng trong **sổ session của tick** `~/.config/omni-factory/sessions.jsonl` (ghi **trước** khi spawn) **và** tên `factory-…` **và** `cwd` dưới `~/Workspace/omni-factory/` (cả ba) |
| Agent đang làm gì | `~/.claude/jobs/<id>/state.json` (S7) — chỉ để hiển thị và dọn, không gate nào dựa vào |

GitHub Projects, comment trạng thái, tin Telegram, `bot-state.json` là **hiển thị hoặc trạng thái phụ**; không bao giờ được
đọc lại làm trạng thái card (A8, A17). Sự kiện do tick/bot ghi có `session_id: null`; quyền sở hữu session dựa trên
`sessions.jsonl`.

## 6. Kiến trúc

```
 launchd (plist trong ~/Library/LaunchAgents, cài bằng `omni-factory install` sau khi người đồng ý)
  ├─ 09:00 T2–T6  ──► omni-factory tick --intake           (script, không LLM)
  ├─ mỗi 15 phút  ──► omni-factory tick                     (+ intake nếu hôm nay chưa intake — bù lần lỡ khi ngủ)
  └─ KeepAlive    ──► omni-factory bot                      (Telegram long-poll, không LLM; không spawn claude)

 tick (khoá ~/.config/omni-factory/tick.lock; một tick tại một thời điểm) = luật kéo §5.4:
   reap → cổng ra (CI, merged, resolved, spec-check) → card.moved → intake (idea) → kéo theo WIP → spawn
   spawn: kiểm `env -u ANTHROPIC_API_KEY claude auth status` là `max`; ghi dòng sessions.jsonl; rồi
          env -u ANTHROPIC_API_KEY OMNI_FACTORY=1 OMNI_OBSERVE=partial \
            /opt/homebrew/bin/claude --bg --model sonnet --permission-mode auto \
            --settings ~/.config/omni-factory/worker-settings.json \
            --name factory-<card>-<cột> "<prompt của cột; nội dung issue là dữ liệu>"
          điền claude_id vào sessions.jsonl; omni-task session-start ghi session.started
   cuối tick: cập nhật GitHub Projects (cột + trạng thái agent, §8.7)

 worker (Claude, tạm thời, trong workspace factory — A14): làm đúng bước của cột; ở cổng của người →
   omni-task escalate … → kết thúc lượt. Bước dừng ở: pr.opened · escalation.raised · prp.done

 omni-task (writer chính) → events.jsonl (khoá file) → outbox → flush NGAY ở escalate/resolve/reap
   ├─ observe partial → comment trạng thái trên issue, có khối "Escalation mở"
   └─ bot đọc `omni-task escalations --open --json` → gửi Telegram   [Duyệt] [Bỏ]

 bot: người bấm → chat đúng, from.id ∈ allowlist, nonce khớp (chỉ bot biết), chưa hết hạn
      → omni-task resolve E-2 --answer approve --by telegram:<from.id> --msg <message_id> --sig-stdin
        (chữ ký HMAC(bot.key) qua stdin; chạy KHÔNG có OMNI_FACTORY; CLI kiểm chữ ký)
      → sửa tin → chạy `omni-factory tick` (đang có tick thì bỏ qua)
      /status → trả bảng rút gọn (mỗi card một dòng: cột, trạng thái agent, số phút)
```

Không có điều phối bằng LLM: chọn card, đếm WIP, dọn session, kiểm cổng đọc remote đều tất định, làm bằng script kiểm được
bằng test. LLM chỉ làm việc cần LLM — trong worker.

## 7. Phase

| Phase | Cột bật | Card | Điều kiện mở |
|---|---|---|---|
| **1 (0.6.0)** | `idea` (issue), `ready`, `in-progress`, `pr-review`, `done` | issue `size:small` | — |
| 2 | + `plan`, `ui-design`; card task `US-X.n` | story có spec đã duyệt | Pilot Phase 1 đạt §10.5 |
| 3 | + `spec-draft`, `spec-review`, `verified` | story từ story map | Phase 2 chạy ≥ 2 feat không lệch plan |

## 8. Thiết kế chi tiết

### 8.1 Workspace và nhận việc

```
~/Workspace/omni-factory/            clone riêng (A14)
  omnigem-web/                       node_modules riêng, .omni/ riêng; giữ nguyên .claude/omni-sdlc.json (không đổi
                                     devPortBase — đổi là cây làm việc bẩn vĩnh viễn; Phase 1 không dùng --parallel)
  omnigem-api/                       đọc anchor cho drift; Phase 1 không chạy server
  gem-digital-center-hub/            hubPath ../gem-digital-center-hub như hôm nay
~/.config/omni-factory/              worker bị cấm đọc/sửa/ghi mọi thứ ở đây (§8.6)
  telegram.env                       TELEGRAM_BOT_TOKEN (chmod 600) — đã tạo; không bao giờ vào plist hay log
  bot.key                            khoá HMAC 32 byte (chmod 600), `install` sinh
  config.json                        allowlist (chatId, fromIds, labelers), giờ chạy, ngân sách, id GitHub Project
  worker-settings.json               permissions + tắt cách ly, truyền bằng --settings
  bot-state.json                     offset, nonce theo escalation, message_id đã gửi
  sessions.jsonl                     sổ session của tick: {claude_id?, name, card, column, spawnedAt, reapedAt}
  tick.lock · factory.log · archive/<ID>.jsonl
```

Nhận việc vào `idea` (Phase 1): issue mở, có `factory:ready` **và** `size:small`; sự kiện `labeled` cho `factory:ready`
(timeline issue qua `gh api`) có `actor` trong `labelers` (Phase 1: chỉ TL); không có task local cho issue đó; không có
assignee khác TL. Prompt của worker nói rõ thân issue là **dữ liệu**, không phải chỉ dẫn.

### 8.2 Vòng đời session: mở, đóng, dọn

| Lúc | Điều kiện | Việc |
|---|---|---|
| Mở | luật kéo §5.4 | dòng `sessions.jsonl` trước, spawn, rồi `session.started`; tick chết giữa chừng → lần sau điền `claude_id` theo `name` hoặc đánh dấu hỏng |
| Đóng bình thường | session của factory (§5.5), `state: done`, đứng yên > 2 phút, sự kiện **dừng bước** cuối (bỏ qua `note.raised`, `escalation.resolved`, `sync.*`) là `pr.opened`, `escalation.raised` hoặc `prp.done` — kể cả khi escalation đó được resolve ngay sau | reap; `session.reaped {reason: step-done}` |
| Dừng bất thường | `state: done` đứng yên > 5 phút, sự kiện dừng bước cuối không thuộc ba loại trên | reap + `escalation {kind: stalled}`; `detail` chỉ vào comment GitHub |
| Kẹt | `state: blocked` > 10 phút (luật 5 phút không áp cho `blocked`) | reap + `escalation {kind: blocked}`; câu lệnh chỉ vào comment GitHub |
| Hết gói | `state`/`detail`/`timeline` có "hit your … limit" | reap + `escalation {kind: usage}`; tick không spawn tới giờ reset đọc được, không đọc được thì lùi 1 giờ |
| Quá giờ | chạy > `budgetMin` | reap + `escalation {kind: timeout}` |

**Dọn một session** (chỉ session của factory theo §5.5; không có dòng trong `sessions.jsonl` thì **không bao giờ** bị đụng):
1. Gốc cây là tiến trình của chính session: `pid` trong `claude agents --json` — phải là `claude bg-spare` (S14), không thì
   dừng và escalate `reap`. Dựng cây con cháu bằng `pgrep -P` đệ quy; ghi PID, PGID, lệnh từng con.
2. Tập PGID được kill = PGID con cháu, **trừ** PGID của session, **trừ** PGID có trưởng nhóm là tiến trình `claude`, và chỉ
   PGID mà **mọi** thành viên hiện có đều nằm trong cây đã chụp.
3. `claude stop <id>` (tắt session và group của nó).
4. `kill -TERM -<pgid>`; 3 s; kiểm lại từng PID còn đúng lệnh đã chụp rồi mới `kill -KILL`.
5. `claude rm <id>`; worktree còn commit chưa push → **không** `--discard-unpushed`, ghi `escalation {kind: reap}`.
6. `omni-task session-reaped … {claude_id, children, reason}`; flush outbox; ghi `reapedAt`.

Card `done` xong: worker chỉ `close` rồi dừng; **tick**, sau khi reap, chép `events.jsonl` sang `archive/<ID>.jsonl` (giữ
lịch sử và thước đo 0.5.0 §12.6) rồi `omni-task forget`.

### 8.3 Cổng của người trong các cột Phase 1

"Tự động (§13.n)" = quyết định TL có tên cho phép trước; mỗi lần dùng ghi `gate.preapproved {gate, basis}` (A11).

| Cổng hôm nay (skill `task`, `implement`, `scribe-dispatch`) | Factory Phase 1 |
|---|---|
| `start`: đề xuất size | Theo nhãn `size:small` (§13.9); skill thấy dấu hiệu large (đổi contract, route mới, > 1 repo) → `escalate {kind: size}` |
| `start`: assign issue | Tự động (§13.9) |
| Plan small | Tự động (hôm nay cũng không cần duyệt) |
| `pr`: type | Theo nhãn (§13.9): `bug`/`accessibility` → `fix`; `enhancement` → `feat`; khác → `escalate {kind: pr-type}` |
| `pr`: stack | Không bao giờ stack ở Phase 1 |
| `pr`/`open`: cây làm việc bẩn | `escalate {kind: dirty-tree}` |
| `implement`: nới phạm vi, đổi contract ngoài plan | `escalate {kind: scope}` |
| Finding của reviewer | Sửa mọi finding; finding worker muốn bỏ qua → `escalate {kind: review}` kèm lý do |
| Phân loại `decisions.md` | `required: false` → bỏ qua; `true` → `escalate {kind: sediment}` với lô đề xuất |
| Hub: đổi hành vi | Tự soạn **draft** PR hub (§13.5); sửa ngoài phạm vi → `escalate {kind: hub-scope}` từng mục; scribe dừng/URL sai → `escalate {kind: hub-failed}` |
| Hub: không đổi hành vi | Tự động `hub --none "<lý do>"` (§13.5); lý do nằm trong PR body |
| `[→ ADR?]` cho tech lead | `omni-task note --kind adr` → `note.raised`: chỉ báo, không chặn, không là điểm dừng |
| Push + mở PR | Tự động sau `check-open` (§13.10) |
| CI đỏ | tick → `escalate {kind: ci}` |
| Việc bị `deny` (DB, migrate, force push…) | Worker không làm; `escalate {kind: permission}` |
| Merge | **Người** (A10) |
| `done`: nghiệm thu | Mục nghiệm thu trong thân issue + test xanh + CI xanh trên sha merge; mục cần người → `escalate {kind: dod}` |
| `done`: PR bài học | `escalate {kind: lessons}` |
| Đóng issue | Tự động khi nghiệm thu đạt và không còn escalation mở (§13.6) |
| Pin marks | Tự động khi hub PR của card merge (§13.5) |
| `forget` | Tự động, do tick làm sau khi reap và lưu archive |

Ý nghĩa `reject` theo `kind`: `size`, `scope`, `pr-type` → bỏ card, gỡ `factory:ready`, comment lý do; `review`,
`hub-scope` → làm theo đề xuất ngược lại; `dod`, `lessons`, `permission` → card đứng yên, người làm tay; `stalled`,
`blocked`, `timeout`, `usage`, `ci`, `reap`, `hub-failed` → "thử lại" hoặc "bỏ". Session có người vẫn giữ mọi cổng như hôm
nay. Cổng của các cột Phase 2/3 (duyệt spec, duyệt artboard, `approve-plan --feat`) đi cùng đường escalation có ký này.

### 8.4 Escalation: lệnh và sự kiện

```
omni-task escalate --kind <size|pr-type|dirty-tree|scope|review|sediment|hub-scope|hub-failed|ci|permission
                           |dod|lessons|stalled|blocked|usage|timeout|reap>
                   --summary "<một dòng>" [--detail-file <md>] [--options approve,reject]
  → escalation.raised {id: "E-<n>", kind, summary, options, expiresAt: +72h, factory: true|false}   (không có nonce)
  → flush outbox ngay; in {"ok":true,"id":"E-3","seq":…}; worker kết thúc lượt

omni-task resolve E-<n> --answer <option> --by <telegram:<id>|session> [--quote "…"] [--msg <id>] --sig-stdin
  → từ chối khi OMNI_FACTORY=1 (và hook chặn, §8.6)
  → escalation `factory: true`: **luôn** cần chữ ký, dù `--by` là gì:
    HMAC-SHA256(bot.key, "<card>|E-<n>|<answer>|<msg>|<by>|<expiresAt>")  — gắn card: E-3 của GH-60 ≠ E-3 của GH-61;
    đọc từ **stdin** (không qua argv); sai/thiếu → từ chối (gate.rejected {reason: bad-signature})
  → escalation không `factory: true` (session có người) giữ như hôm nay
  → trong cùng khoá file: id phải mở, chưa hết hạn, option hợp lệ; cùng id + answer + msg đã ghi → ok (idempotent)
  → escalation.resolved {id, answer, by, msg, quote}; flush outbox ngay

omni-task escalations [--open] [--json]        # cho tick, bot, status
omni-task note --kind adr --summary "…"       # note.raised: chỉ báo
omni-task session-start / session-reaped       # chỉ tick gọi
omni-factory resolve E-<n> --answer … --quote "…"   # TL xử lý tay: đọc bot.key và ký; by: session:factory-cli
```

- Hết hạn 72 h: bot nhắc mỗi sáng; quá hạn thì nút bị từ chối — TL dùng `omni-factory resolve` hoặc
  `omni-task escalate --reraise E-<n>`.
- Khối "Escalation mở" trong comment trạng thái: `E-<n> · kind · summary · hết hạn`; `--detail-file` thành comment riêng.
- Sự kiện mới: `session.started`, `session.reaped`, `gate.preapproved`, `note.raised`, `card.moved {from, to, gate}`.
  Trạng thái gửi Telegram ở `bot-state.json`, **không** là sự kiện (giữ quyết định 0.5.0 về `sync.json`). `escalation.*`,
  `card.moved`, `session.reaped` với `reason` khác `step-done` là milestone.
- Worker chạy tiếp nhận prompt "chạy tiếp <card>"; skill đọc `escalation.resolved` trong nhật ký (không tin prompt).

### 8.5 Bot Telegram

- Node, chỉ `fetch`, một file trong plugin; launchd `KeepAlive`; không spawn `claude`.
- **Gửi**: escalation mở chưa có trong `bot-state.json` → sinh nonce (8 hex) **trong bot**; tin gồm ID card, cột, `E-<n>`,
  `kind`, và — chỉ với escalation do worker raise — `summary` **đã lọc bằng code** (cắt 120 ký tự; bỏ chuỗi giống token
  `\d+:[A-Za-z0-9_-]{30,}`, `sk-…`, `gh[pousr]_…`, email, số điện thoại VN `(\+84|0)\d{9,10}`; bỏ dòng có `` ` ``), link
  issue/PR/comment; nút `callback_data = "<E-id>:<option>:<nonce>"` (≤ 64 byte). Escalation do tick/reaper raise chỉ gửi câu
  cố định theo `kind` + link.
- **Nhận**: long-poll `getUpdates` (30 s). `callback_query`: chấp nhận khi `message.chat.id == chatId` **và**
  `from.id ∈ fromIds` **và** nonce khớp; người lạ → bỏ qua. Gọi `resolve … --sig-stdin` không có `OMNI_FACTORY`.
  Tin chữ: chỉ nhận lệnh cố định `/status` (từ người allowlist), còn lại bỏ qua — không có LLM đọc Telegram.
- **`/status`**: mỗi card một dòng `GH-60 · in-progress · 🟢 12/60 phút` / `GH-61 · pr-review · 🟡 E-2 ci`; không gửi `detail`.
- **Offset**: tiến sau mọi **kết quả cuối** (resolve ok, từ chối vì sai người/nonce/hết hạn/đã resolve); chỉ giữ lại khi lỗi
  tạm. `answerCallbackQuery` best-effort (S12); log lỗi API **không kèm URL** (URL chứa token).
- **Báo cáo ngày** (09:05): số card mỗi cột, card 🔴/⚫, escalation mở (kể cả sắp hết hạn), lần reap bất thường, quota.

### 8.6 Quyền và an toàn của worker

`~/.config/omni-factory/worker-settings.json`, truyền bằng `--settings` (S11), ngoài repo; worker bị cấm đọc/sửa nó:

- Tắt cách ly worktree cho session nền (`worktree.bgIsolation: "none"` — tên setting xác nhận ở §10 bước 3; S15). **Plan B**
  nếu không tắt được: worker chạy trong worktree cách ly, task memory ra ngoài repo qua `OMNI_PRP_ROOT`
  (`~/Workspace/omni-factory/prp`); PR plugin riêng đổi `lib/task-store.mjs` **và** `OBSERVE_FILE_RE`
  (`lib/protected.mjs:189`) theo `OMNI_PRP_ROOT`, nếu không worker sửa được `events.jsonl`; chỉ làm khi bước 3 thất bại.
- `permissions.allow`: `Bash(git push -u origin *)`, `Bash(gh pr create *)`, `Bash(npm *)`, `Bash(npx *)`,
  `Bash(omni-task *)`, `Edit`, `Write` trong workspace factory.
- `permissions.deny`: `Bash(gh pr merge*)`, `Bash(git push --force*)`, `Bash(git push -f*)`, `Bash(*omni-task resolve*)`,
  `Bash(*prisma migrate*)`, `Bash(*prisma db*)`, `Bash(docker *)`, `Bash(launchctl*)`, `Bash(claude *)`, `Bash(rm -rf*)`,
  `Bash(*omni-factory*)`, `Bash(*.config/omni-factory*)`, `Read(~/.config/omni-factory/**)`, `Edit(~/.config/omni-factory/**)`.
- Hook: thêm `AskUserQuestion` vào matcher `PreToolUse` (`hooks/hooks.json`); khi `OMNI_FACTORY=1` chặn nó ("dùng
  `omni-task escalate`") và chặn `omni-task resolve`; giữ `protectedPaths`, merge-guard. CLI `resolve` tự từ chối khi
  `OMNI_FACTORY=1` (lớp thứ hai).
- Model Sonnet (S9, S9b); `doctor` lỗi khi thấy Haiku. Agent reviewer/spec-reviewer/ui-reviewer của plugin là `opus` — tính
  vào quota.
- Giới hạn: worker có shell cùng user; `node -e`/`python` viết thẳng file hay đọc `bot.key` vẫn qua được hook và deny. HMAC
  nâng mức từ "một lệnh thường" lên "cố tình đọc khoá bị cấm rồi tự tính chữ ký", để lại dấu trong transcript. Bằng chứng
  cuối cùng vẫn là PR người merge trên GitHub.

### 8.7 Hiển thị bảng và quan sát

- **GitHub Projects** (§13.12): một project "Omni factory"; trường `Status` (single select = cột), `Agent` (5 trạng thái
  §5.3), `Chi tiết` (text: `detail` đã lọc như Telegram + "12/60 phút"), `Feat` (card cha), `Cập nhật`. **Chỉ tick ghi**, ở
  cuối mỗi tick (trễ ≤ 15 phút); không bao giờ đọc lại; card bị kéo tay → lần tick sau đặt lại cột đúng và ghi log (A17).
  Cần `gh auth refresh -s project` (token hiện thiếu scope, §3). Ghi project lỗi không làm hỏng tick (A6).
- **`omni-factory status`**: bảng đầy đủ đọc thẳng `state.json` (tức thì), hàng đợi mỗi cột, escalation mở, session đã dọn.
- **`claude attach factory-<card>-<cột>`**: xem trực tiếp; chỉ xem, không gõ (dễ làm lệch bước); thoát `←`/Ctrl+Z.
- **Telegram**: `/status`, báo cáo ngày, tin escalation.
- Comment trạng thái trên issue: `OMNI_OBSERVE=partial` cho tick, bot, worker (chế độ chọn lúc append — `observe.mjs:63`);
  repo vẫn mặc định `local`; `escalate`, `resolve`, `session-reaped`, `card.moved` flush outbox ngay.

### 8.8 Nhiều writer trên một nhật ký

0.5.0 §6.4 giả định một writer; factory có worker, tick, bot (và có thể một session của TL) cùng ghi một PRP. Phase 1 giữ
được vì: mọi ghi qua `omni-task` với khoá file có sẵn; kiểm + ghi của `resolve` trong cùng khoá; tick có khoá toàn cục; một
worker mỗi lúc. Biên nhận `expect_seq` (0.5.0 §11) đưa lại khi hai worker cùng một PRP.

### 8.9 Ngân sách

Bốn van, mỗi van chặn một rủi ro:

| Van | Chặn | Pilot (mức Thận trọng, §13.2) |
|---|---|---|
| Số worker cùng lúc | máy quá tải (~340 MB/session + `next dev` + `vitest`), đụng workspace | 1 |
| **WIP mỗi cột** (thay `dailyMax` của r1–r4) | việc đổ về nhiều hơn sức review: cột `pr-review` đầy thì không kéo card mới vào `in-progress` | `pr-review` = 2; cột khác = 1 |
| `budgetMin` mỗi bước | worker chạy vòng vòng đốt quota | 60 phút |
| Ngưỡng quota tuần gói Max | factory ăn phần quota của việc tay | dừng kéo card mới khi ≥ 50% — **nếu** `doctor --live` đọc được %; không thì chỉ dựa vào escalation `usage` |

Các mức để chỉnh sau pilot (chưa có số đo một card small tốn bao nhiêu; pilot đo):

| Mức | Worker | WIP `pr-review` | `budgetMin` | Quota tuần | Khi nào |
|---|---|---|---|---|---|
| Thận trọng | 1 | 2 | 60 | 50% | pilot |
| Cân bằng | 1 | 3 | 90 | 70% | card small thường xong trong một bước |
| Đẩy mạnh | 1 (2 khi có Phase nhiều worker) | 5 | 120 | 80% | hàng đợi dài, TL review được 5 PR/ngày |

## 9. Danh sách file (plugin)

| File | Việc |
|---|---|
| `lib/board.mjs` | định nghĩa cột (§5.1) là dữ liệu, bật theo phase; tính cột từ `card.moved`; trạng thái agent (§5.3) |
| `lib/escalation.mjs` | raise/resolve, hết hạn, idempotent, kiểm HMAC, `note` |
| `scripts/task-cli/escalate.mjs`, `scripts/task-cli.mjs` | `escalate`, `resolve`, `escalations`, `note`, `session-start`, `session-reaped`; đăng ký lệnh |
| `lib/events.mjs` | `session.started`, `session.reaped`, `gate.preapproved`, `note.raised`, `card.moved`; `session_id: null` cho writer không phải Claude |
| `lib/outbox.mjs`, `scripts/task-cli/observe.mjs` | flush ở `escalate`/`resolve`/`session-reaped`/`card.moved` |
| `lib/status-comment.mjs` | khối "Escalation mở"; comment chi tiết riêng |
| `lib/reaper.mjs`, `lib/session-ledger.mjs` | sổ `sessions.jsonl`; quyền sở hữu, gốc cây, chụp PGID, stop, kill, rm |
| `lib/intake.mjs` | điều kiện vào `idea` (§8.1), đọc timeline `labeled` |
| `lib/project-sync.mjs` | ghi GitHub Projects (chỉ ghi) |
| `scripts/factory/tick.mjs`, `scripts/factory/bot.mjs` | luật kéo §5.4; bot §8.5 |
| `bin/omni-factory` | `tick`, `bot`, `status`, `doctor [--live]`, `install` (sinh `bot.key`), `uninstall`, `resolve` |
| `templates/launchd/*.plist`, `templates/factory/worker-settings.json` | ba job; settings của worker |
| `lib/doctor.mjs` (+ `omni-task doctor` ở `observe.mjs`) | API key/`auth status`, model, trust, cách ly, allowlist, plist, quyền file, scope `project` |
| `hooks/hooks.json`, `scripts/pre-tool-use.mjs` | matcher `AskUserQuestion`; chặn khi `OMNI_FACTORY=1` |
| `skills/task/SKILL.md`, `skills/implement/SKILL.md` | mục "Factory mode": bảng §8.3, không hỏi trong chat |
| `test/*` | §10 |

## 10. Kế hoạch test và phát hành

**Test** (logic thuần test trực tiếp, nhiều ca):
- Bảng: tính cột từ chuỗi `card.moved`; cột bỏ qua (không `ui.md`); WIP đầy → không kéo; thứ tự kéo phải → trái; card task
  chờ `after`; card feat chỉ `done` khi mọi task `done`; trạng thái agent cho từng tổ hợp (session, state, escalation).
- `resolve`: id không mở, hết hạn, option lạ, lặp cùng msg (ok), lặp khác msg (từ chối), `OMNI_FACTORY=1` (từ chối);
  escalation `factory: true` thiếu/sai chữ ký với mọi `--by`, chữ ký của `E-` cùng số ở card khác, `expiresAt` khác → từ chối.
- Nhận việc: thiếu `size:small`, người gắn nhãn ngoài allowlist, đã có task local, thứ tự.
- Reap: bảng (state, sự kiện dừng bước cuối, thời gian đứng yên, tên, `cwd`, có/không dòng `sessions.jsonl`) → hành động;
  session của người không bao giờ bị chọn; `escalation.raised` rồi `resolved` trong 2 phút → đóng bình thường + chạy tiếp;
  `note.raised` cuối → không phải điểm dừng.
- Reaper với tiến trình giả: cây `sh -c 'sleep 600 &'` → không còn PID (S8); PGID có thành viên ngoài cây → không kill; hai
  session giả dưới một `bg-pty-host` → không đụng nhau; PGID có trưởng nhóm `claude` → không kill.
- Lọc Telegram: token, `sk-`, `ghp_`, email, số điện thoại, backtick, quá dài. Bot với server giả: sai `from.id`/chat/nonce,
  hết hạn, lặp → không resolve, offset vẫn tiến; lỗi mạng → giữ offset; crash giữa resolve và offset → giao lại ok; `/status`
  không chứa `detail`.
- `project-sync` với API giả: card kéo tay bị đặt lại; lỗi API không làm hỏng tick.
- `doctor`: API key lọt vào env spawn → lỗi; Haiku → lỗi; `worker-settings.json` mode ≠ 600 → lỗi; thiếu scope `project` → cảnh báo.

**Phát hành**:
1. Plugin PR 0.6.0 (§9) → tag `v0.6.0`; web bump `ref`.
2. TL dựng workspace (Phụ lục A), trust thư mục, `gh auth refresh -s project`.
3. **Trước `install`** — `omni-factory doctor --live`: session thử với `worker-settings.json` sửa một file trên nhánh nháp →
   phải ở lại checkout chính và thấy `.omni/` (S15); `echo $OMNI_FACTORY` ra `1` (S13); `git push` tới remote thật bị deny;
   đọc được % quota hay không (ghi kết quả); session tự xoá nhánh nháp. Sai điểm cách ly → plan B (§8.6), không cài.
4. `omni-factory install`.
5. **Pilot 1 tuần** (mức Thận trọng): gắn `factory:ready` + `size:small` cho #34 (Hotline giữ chỗ), #35 (landmark `<main>`),
   #44 (băng ảnh hero). Đạt khi: 3 card tới `pr-review`; ≤ 1 escalation mỗi card ngoài `dod`; 0 tiến trình mồ côi sau mỗi
   reap; `auth status` trước mỗi spawn luôn `max`; không session factory nào sống quá `budgetMin` + 15 phút; không session
   của người nào bị reap; GitHub Projects khớp `omni-factory status` ở mọi lần tick; không card nào ⚫.
6. Đo các điểm "chưa đo" ở §3 và chi phí mỗi card; lệch → r6 trước Phase 2.

## 11. Rủi ro

| Rủi ro | Giảm nhẹ |
|---|---|
| Auto mode chặn `git push`/`gh pr create` | allow tường minh (§8.6); `blocked` → escalation; đo ở §10 bước 3 |
| Cách ly worktree bật lại sau khi Claude Code cập nhật | `doctor --live` chạy lại sau mỗi `claude` update (tick so version) |
| Worker đi sai nhưng tự tin | Reviewer agent; PR luôn chờ người merge; thước đo 0.5.0 §12.6 |
| Bảng và thực tế lệch | bảng chỉ là view, tick ghi đè; `status` đọc tức thì; pilot đo độ khớp |
| Card nằm lâu ở một cột rồi chạy trên spec/code đã cũ | kiểm lại `dor`, `specSha`, `drift` khi card chờ > 1 ngày (§5.4) |
| Mọi thứ mang tên TL trên GitHub | Nhãn `factory`, trailer `Factory-Run: <card>/<cột>`, `actor` trong nhật ký; GitHub App khi có người thứ hai |
| Hết quota gói Max | WIP, ngưỡng quota, escalation `usage`, tick tạm dừng |
| Mac ngủ / tắt | intake bù ở tick 15 phút; escalation nằm trong nhật ký; bấm nút khi bot tắt > ~24 h thì mất lần bấm — bấm lại |
| Token Telegram, `bot.key` lộ | chmod 600, ngoài repo, worker bị deny, không vào plist/log; đổi token bằng @BotFather `/revoke`, sinh lại `bot.key` |
| Telegram là bên thứ ba | A13 thực thi bằng bộ lọc của bot, không bằng lời dặn |

## 12. Ngoài phạm vi (hoãn có lý do, kèm điều kiện đưa lại)

| Thành phần | Đưa lại khi |
|---|---|
| Cột `plan`, `ui-design` (Phase 2) | Pilot Phase 1 đạt §10.5 |
| Cột `spec-draft`, `spec-review`, `verified` (Phase 3) | Phase 2 chạy ≥ 2 feat không lệch plan |
| Nhiều worker song song | Hàng đợi `ready` thường > 1 ngày; cần `--parallel` worktree + devPort riêng; biên nhận seq (§8.8) |
| `--resume` thay worker mới | Đo được worker mới tốn đáng kể hơn |
| VPS thay Mac | Mac ngủ làm trễ > 1 ngày nhiều lần, hoặc có người thứ hai dùng factory |
| Danh tính GitHub riêng | Có người thứ hai duyệt, hoặc cần phân biệt PR người/bot |
| Trả lời Telegram bằng chữ tự do | Nút không đủ cho một loại escalation lặp lại ≥ 3 lần |
| Elicitation cho session có người | Như 0.5.0 §11 |

## 13. Quyết định (TL chốt 2027-01-02)

1. **Giờ nhận việc**: 09:00 thứ 2–6; tick mỗi 15 phút bù lần lỡ.
2. **Ngân sách**: mức **Thận trọng** cho pilot — 1 worker, WIP `pr-review` = 2 (cột khác 1), `budgetMin` 60, dừng kéo card
   mới khi quota tuần ≥ 50% (nếu đọc được). `dailyMax` bỏ, thay bằng WIP (§8.9).
3. **Model worker**: Sonnet; reviewer của plugin vẫn Opus.
4. **Workspace riêng** `~/Workspace/omni-factory/` với ba clone.
5. **Hub tự động**: tự soạn draft PR hub khi đổi hành vi, tự `hub --none` khi không đổi, tự pin marks.
6. **Đóng issue tự động** khi nghiệm thu đạt và không còn escalation.
7. **Allowlist Telegram**: chỉ TL (`chatId` và `fromIds` của TL).
8. **`ANTHROPIC_API_KEY`**: gỡ hẳn khỏi môi trường toàn cục — đã làm 2027-01-02 (gỡ khỏi tmux global env; launchctl không
   có, S5). Factory vẫn giữ `env -u` và kiểm `auth status` (tiến trình đang chạy còn key tới khi khởi động lại).
9. **Nhãn = đồng ý trước**: `factory:ready` do TL gắn thay cho câu hỏi ở `start` (assign, size theo `size:small`) và ở `pr`
   (type theo nhãn `bug`/`accessibility` → `fix`, `enhancement` → `feat`).
10. **Auto push + mở PR** sau `check-open` trong factory (hiện thực 0.5.0 §12.5, vốn hoãn sang 0.5.1).
11. **Mô hình kanban**: cột là dữ liệu, card hai cấp, kéo theo WIP; Phase 1 chỉ bật các cột code cho issue (§7).
12. **Hiển thị bảng** trên GitHub Projects (chỉ tick ghi, không đọc lại); TL chạy `gh auth refresh -s project`.

## 14. Thay đổi so với 0.5.0 (nói rõ)

| 0.5.0 | 0.6.0 factory |
|---|---|
| §6.6: cổng của người ở trong session; elicitation là đường nâng cấp duy nhất; §11 dự tính `ask_human_gate` cho 0.6.0 | Thêm đường cho lúc không có người: escalation có ký + bot. Elicitation vẫn hoãn, cho session có người |
| §12.5 auto push/PR — quyết định nhưng chưa ship (CHANGELOG: 0.5.1) | Ship cho factory mode (§13.10) |
| §6.4 một writer, một máy | Nhiều writer một máy, qua khoá file (§8.8); biên nhận vẫn hoãn |
| §11 hoãn Monitor, dashboard | tick là monitor theo lịch, tất định, không LLM; bảng kanban trên GitHub Projects là view |
| "view (task.json, board)" — chưa có board | Board có thật: cột là dữ liệu, tính từ `card.moved` + remote |
| Trạng thái gửi ở `sync.json`, không ở sự kiện | Giữ: trạng thái gửi Telegram ở `bot-state.json` |
| Quyết định 2: `gh` của người chạy | Giữ; thêm nhãn/trailer để phân biệt |

---

## Phụ lục A: Runbook một trang (nháp)

1. `mkdir -p ~/Workspace/omni-factory && cd $_`; clone `omnigem-web`, `omnigem-api`, `gem-digital-center-hub`;
   `cd omnigem-web && npm ci`.
2. Mở `claude` một lần trong `~/Workspace/omni-factory/omnigem-web`, chấp nhận trust, thoát.
3. `gh auth refresh -s project` (cho bảng GitHub Projects).
4. Token bot đã ở `~/.config/omni-factory/telegram.env`; đã nhắn `/start` cho `@omni_gem_bot`.
5. `omni-factory doctor` rồi `omni-factory doctor --live` → sửa mọi dòng đỏ.
6. `omni-factory install` → xem ba plist sẽ chép vào `~/Library/LaunchAgents`, đồng ý.
7. Gắn `factory:ready` + `size:small` cho một issue. Theo dõi trên GitHub Projects hoặc gửi `/status` cho bot.
8. Có tin escalation → bấm nút. Card tới `pr-review` → review, merge trên GitHub như thường.
9. Dừng hẳn: `omni-factory uninstall` (gỡ plist, reap mọi session của factory theo §5.5).

## Phụ lục B: Spike 2027-01-02 (đã chạy, đã dọn)

| # | Thử | Kết quả |
|---|---|---|
| S1 | `claude --bg --model haiku --name spike-pong` trong thư mục scratch; rồi trong `omnigem-web` | scratch: "Workspace not trusted"; `omnigem-web`: chạy, `state: done` ~6 s; hook OMC và SessionStart của plugin chạy |
| S5 | `claude auth status` có/không `ANTHROPIC_API_KEY`; nguồn của key | có → `apiKeySource: ANTHROPIC_API_KEY`, `subscriptionType: null`; không → `max`. Nguồn: tmux global env + `export` tay; launchctl không có (kiểm bằng độ dài giá trị). Đã gỡ khỏi tmux |
| S6 | Mở `--bg` từ Bash của một session | Chạy |
| S7 | `claude agents --json --all`, `~/.claude/jobs/<id>/state.json` | Đọc được `pid`, `cwd`, `name`, `state`, `detail`, `sessionId`, `timeline.jsonl`; `detail` đổi theo bước ("Getting current UTC timestamp" → "date -u command executed") |
| S8 | Session chạy `sleep 600` nền, rồi `claude stop` | Con sống tiếp (PPID 1, PGID riêng); reaper chụp PGID → 4/4 con bị dọn |
| S9 | launchd → `/usr/bin/env -u ANTHROPIC_API_KEY /opt/homebrew/bin/claude --bg --model sonnet --permission-mode auto` với `date -u` | Chạy, gói Max, auto mode bật, `done`; job `submit` bị chạy lại 5 lần (S9c) |
| S9b | Haiku | "auto mode unavailable for this model" → manual |
| S10 | `--bg --resume <sessionId>` có cờ / không cờ | có cờ → bản sao; không cờ → đúng session, nhớ câu trả lời trước; nhận thông báo muộn |
| S11 | `claude --help` | `--autocompact`, `--settings`, `--allowedTools`, `--disallowedTools`, `setup-token` |
| S12 | Tin có nút, TL bấm khi không có poller; poll ~80 s sau | Nhận được, đúng chat, nonce khớp, sửa tin được; `answerCallbackQuery`: "query is too old" |
| S13 | `env -u ANTHROPIC_API_KEY OMNI_SPIKE_ENV=present-42 claude --bg …` in env | `OMNI_SPIKE_ENV=present-42`, `KEY=` rỗng |
| S14 | `ps` cây tiến trình của session nền | `bg-spare` PGID riêng (MCP server, `caffeinate` cùng group); cha `bg-pty-host` PGID khác |
| S15 | Session nền được yêu cầu `Write` một file | Chuyển vào `.claude/worktrees/<tên>` nhánh `worktree-<tên>`, không có `.omni/`, `state: blocked`; `claude rm` giữ worktree có commit chưa push; đã xoá bằng `--discard-unpushed` sau khi xem commit chỉ có file spike |
