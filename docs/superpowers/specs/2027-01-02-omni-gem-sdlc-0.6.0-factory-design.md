# omni-gem-sdlc 0.6.0 — factory: chạy không người, escalate lên GitHub, duyệt qua Telegram

Trạng thái: **DỰ THẢO r4** — 2027-01-02 (r2: sửa theo review fresh-context của r1 — 5 High, 10 Medium, các Low; đo thêm
S13–S15; thêm §13. r3: sửa N1–N6 của lần review r2 — chữ ký HMAC cho `resolve`, sổ session của tick, `note` không
chặn, gốc cây reaper, plan B cho cách ly. r4: R1–R3 — escalation của factory luôn cần chữ ký, chữ ký gắn task và
đi qua stdin, guard nhật ký theo `OMNI_PRP_ROOT`). Người quyết định: Leonard (TL).
Phạm vi: Phase 1 của "factory" — harness tự nhận **issue code** (GitHub issue, size small) theo lịch, chạy flow `task`
tới lúc mở PR, dừng ở mỗi cổng của người bằng một **escalation**, báo lên GitHub (comment trạng thái) và Telegram (nút
duyệt), chạy tiếp khi người bấm. Merge vẫn là của người. Đã đọc với: plugin `origin/main@38381cb` (= tag `v0.5.0`) · hub
`origin/main@ed0632f` · web `origin/main@2258452` · api `origin/main@c5463fa` · Claude Code `2.1.282`. Nền: 0.1.0
(A1–A5), 0.4.0 (R1–R4), 0.5.0 (`2026-12-29-omni-gem-sdlc-0.5.0-design.md`: P1–P6, A6–A9, §12). Số liệu ở §3 là **đo trên
máy TL ngày 2027-01-02** (Phụ lục B), không phải trích tài liệu.

---

## 1. Ý định và lý do

TL muốn omni-web được phát triển đều đặn mà không phải ngồi trước máy: mỗi ngày harness tự lấy việc, làm tới PR, và chỉ
gọi người ở những chỗ cần quyết định. 0.5.0 đã chuẩn bị nền (nhật ký sự kiện, outbox, chế độ quan sát, loại sự kiện
`escalation.*`) nhưng vẫn giả định **người ngồi trong session**: mọi cổng là một câu hỏi trong chat. Bốn lỗ khi bỏ giả
định đó:

| Lỗ | Hiện trạng (v0.5.0) | Hệ quả khi chạy không người |
|---|---|---|
| Cổng là câu hỏi trong chat | skill `task`: "Ask before anything that touches GitHub…", rồi chờ | Session ngồi chờ hàng giờ; không ai trả lời |
| `escalation.*` chưa có producer | `lib/events.mjs:39-62`: "reserved (accepted, nothing writes them yet)" | Không có cách ghi "đang chờ người" và "người đã quyết" |
| Không có bộ lập lịch | 0.5.0 §3: "không có hook theo giờ"; §11 hoãn Monitor, EM | Không có gì khởi động công việc hằng ngày |
| Session không được dọn | Không có cơ chế đóng session | Đo: ~4,2 GB RAM trong tiến trình `claude`, có cái chạy 24 ngày; một session đã xong vẫn giữ ~340 MB |

Factory cũng **làm khó hơn** lỗ "cổng của người do LLM chuyển lời" (0.5.0 §1): quyết định qua Telegram do một tiến trình
không phải LLM (bot) kiểm và ghi. Mức bảo đảm là **chống nhầm lẫn và chống tự duyệt dễ dàng**, không phải chống giả mạo:
worker có shell trên cùng máy, cùng user; mọi chặn ở đây (hook, deny, env) là heuristic như 0.5.0 §6.2 đã nói (§6.6).

TL chốt trước khi viết (2027-01-02): chạy trên **Mac của TL**; session chạy nền (`claude --bg`), không dùng `claude -p`;
session **đóng khi xong, mở lại khi cần**; Phase 1 chỉ **issue code**; dùng **`gh` của TL** (giữ quyết định 2 của 0.5.0);
**bot Telegram mới** (đã tạo: `@omni_gem_bot`).

## 2. Mục tiêu, không-mục-tiêu, phản-mục-tiêu

**Mục tiêu**
- F1. **Nhận việc theo lịch**: issue mở có nhãn `factory:ready` **và** `size:small`, nhãn do người trong allowlist gắn
  (§6.1), được lấy theo thứ tự; tối đa 1 worker cùng lúc; tối đa `dailyMax` bước **mở việc mới** mỗi ngày (bước chạy tiếp
  sau duyệt và bước `done` không tính).
- F2. **Cổng thành trạng thái, không thành câu hỏi**: ở mỗi cổng của người, worker ghi `escalation.raised` rồi **kết thúc
  lượt**; không session nào ngồi chờ người.
- F3. **Escalate hai nơi, ngay lúc xảy ra**: comment trạng thái trên issue (có khối "Escalation mở") và tin Telegram có nút.
- F4. **Quyết định không qua LLM**: `escalation.resolved {by: "telegram:<from.id>"}` chỉ được ghi khi kèm chữ ký HMAC do
  bot tính bằng khoá worker bị cấm đọc; worker **không tự duyệt được một cách dễ dàng** (§6.6 nói rõ giới hạn).
- F5. **Vòng đời session**: mọi session Claude của factory là tạm thời — mở cho một bước, đóng khi bước đó dừng; dừng bất
  thường thì **luôn** có escalation; tiến trình con bị dọn theo process group; worktree bị dọn khi xong.
- F6. **Chạy tiếp từ task memory**: sau khi người duyệt, một worker **mới** đọc `.omni/prp/<ID>/` và chạy tiếp (không
  `--resume` ở Phase 1 — S10).

**Không phải mục tiêu (0.6.0)**: story large (research/plan) — Phase 2; viết spec — Phase 3; nhiều worker song song;
VPS/cloud; danh tính GitHub riêng; auto-merge; trả lời Telegram bằng chữ tự do; biên nhận seq giữa writer (§6.8).

**Phản-mục-tiêu** — giữ A1–A9. Thêm:
- A10. **Factory merge**: bất kỳ đường nào dẫn tới `gh pr merge` hay đẩy thẳng vào `main`.
- A11. **Factory làm lỏng gate**: một cổng mà session có người phải hỏi thì factory phải **escalate**, trừ khi một quyết
  định TL **có tên** ở §12 cho phép trước; khi đó ghi `gate.preapproved {gate, basis: "0.6.0 §12.<n>"}` để kiểm lại được.
- A12. **Session rảnh sống lâu**: một session Claude của factory tồn tại quá giới hạn reaper sau khi bước của nó dừng.
- A13. **Dữ liệu nhạy cảm rời máy qua Telegram**: token, secret, nội dung `.env`, dữ liệu cá nhân của khách (NĐ 13/2023),
  đoạn code, câu lệnh. Tin Telegram chỉ mang ID task, `kind`, một dòng đã lọc bằng code (§6.5) và link GitHub.
- A14. **Factory chạy trên checkout TL đang làm tay**.
- A15. **Factory tính tiền theo API** khi TL trả gói subscription (S5).
- A16. **Worker tự duyệt dễ dàng**: worker ghi được `escalation.resolved` bằng một lệnh thường (không phải cố tình lách
  hook bằng `node -e`/`python`), đọc được nonce, khoá HMAC hay token của bot qua tool, hoặc sửa được luật chặn của nó.

## 3. Ràng buộc và sự thật đã kiểm

**Claude Code `2.1.282`** (đo trên máy TL, 2027-01-02 — Phụ lục B):

| # | Sự thật | Hệ quả cho thiết kế |
|---|---|---|
| S1 | `claude --bg "<prompt>" --name <n>` trả ngay một id; `claude agents --json [--all]`, `claude logs/stop/rm <id>`; `--bg` **từ chối thư mục chưa trust**; session nền nạp hook global (OMC) và plugin project | Thư mục factory được trust một lần bằng tay |
| S5 | `ANTHROPIC_API_KEY` có trong env của session (đến từ một `export` ở terminal đã mở `claude` và từ env toàn cục của tmux; **không** có trong launchctl — `launchctl getenv` trả exit 0 cả với biến chưa đặt); có nó → `claude auth status`: `apiKeySource: ANTHROPIC_API_KEY`, `subscriptionType: null`; `env -u ANTHROPIC_API_KEY` → `max` | Mọi lệnh `claude` của factory qua `env -u`; tick kiểm `auth status` trước mỗi lần spawn |
| S6 | Một session mở được session `--bg` khác qua Bash | Có thể, nhưng worker bị cấm (`deny Bash(claude *)`); chỉ tick spawn |
| S7 | `claude agents --json --all`: `id`, `pid`, `cwd`, `name`, `state`, `sessionId`; `~/.claude/jobs/<id>/state.json` có `state` (`done`·`working`·`blocked`), `detail`; `timeline.jsonl` | Reaper đọc được máy |
| S8 | `claude stop` tắt session nhưng **không** tắt shell nền của nó: con chuyển sang PID 1, giữ PGID riêng | Reaper chụp PGID con trước, `stop`, rồi kill group (§6.2) — đã thử, dọn 4/4 |
| S9 | launchd (`launchctl submit`) → `env -u ANTHROPIC_API_KEY claude --bg --model sonnet --permission-mode auto` chạy `date -u` không hỏi, gói Max; môi trường launchd không có API key, PATH tối giản | Worker dùng Sonnet/Opus ở auto; đường dẫn tuyệt đối |
| S9b | **Haiku không có auto mode** → tụt về manual → kẹt | Cấm Haiku cho worker |
| S9c | `launchctl submit` chạy lại job mỗi khi thoát (đếm được 5 lần) | plist `StartCalendarInterval`/`StartInterval`, không `KeepAlive` cho job gọi `claude` |
| S10 | `--bg --resume <sessionId>` không cờ → đúng session; có cờ → bản sao; resume nhận thông báo muộn của tiến trình đã kill và chạy thêm một lượt; không cờ thì không đặt lại được `--name`/`--permission-mode` | Phase 1 **không** dùng resume |
| S11 | Có `--autocompact`, `--settings <file>`, `--allowedTools`, `--disallowedTools`, `claude setup-token` | Luật của worker nằm ở file ngoài repo (§6.6) |
| S12 | Lần bấm nút khi **không** có poller vẫn được `getUpdates` trả ~80 s sau; `answerCallbackQuery` cho lần bấm cũ bị từ chối ("query is too old") | Bot không cần chạy đúng lúc người bấm; trả lời callback best-effort. Telegram giữ update chưa lấy tối đa ~24 h (tài liệu Bot API) — bot tắt lâu hơn thì mất lần bấm (§6.5) |
| S13 | Env của người gọi **có** vào tới worker (`OMNI_SPIKE_ENV=present-42`); `env -u ANTHROPIC_API_KEY` có hiệu lực (`KEY` rỗng) | Dòng spawn đặt `OMNI_FACTORY=1`, `OMNI_OBSERVE=partial` |
| S14 | Cây tiến trình: session `claude bg-spare` có PGID riêng (chứa MCP server con, `caffeinate`); cha `claude bg-pty-host` ở PGID khác; shell nền của Bash có PGID riêng | Reaper chỉ kill PGID của con cháu **khác** PGID session và PGID `pty-host` (§6.2) |
| S15 | Trước lần sửa file đầu, session chạy trong checkout chính (thấy `.omni/`); **khi cần sửa file, nó tự chuyển vào `.claude/worktrees/<tên>` trên nhánh `worktree-<tên>`, nơi không có `.omni/`**, rồi `state: blocked` ("need write permission"); `claude rm` giữ worktree có commit chưa push trừ khi `--discard-unpushed` | Bắt buộc tắt cách ly cho worker và **kiểm trước `install`** (§6.6, §9) |

Chưa đo (kiểm ở §9 bước 2 hoặc pilot): tên và hiệu lực của setting tắt cách ly (`worktree.bgIsolation: "none"` theo tài
liệu); auto mode có chặn `git push -u origin`/`gh pr create` khi đã allow tường minh; launchd chạy bù lần lỡ khi Mac ngủ;
giới hạn gói Max khi chạy nhiều bước một ngày; đăng nhập subscription có hết hạn giữa đêm.

**Plugin** (`origin/main@38381cb`):
- `EVENT_TYPES` có `escalation.raised`/`escalation.resolved`, chưa lệnh nào ghi (`lib/events.mjs:39-62`); `escalation.*`
  đã là milestone (`:83-85`); envelope có `session_id` đọc từ `.omni/session.json` (`:17-19`).
- Outbox chỉ được gửi ở `start` (`scripts/task-cli/start.mjs:208`), `record-pr` (`pr.mjs:472`), `close`
  (`lifecycle.mjs:259`) và SessionStart (`scripts/session-start.mjs:543`); lỗi gửi không làm hỏng lệnh (A6,
  `observe.mjs:5-9,136-150`); chế độ chọn **lúc append** (`observe.mjs:63`); `OMNI_OBSERVE` ghi đè cấu hình
  (`lib/outbox.mjs:65-83`).
- Dòng trạng thái là `<phase> · <milestone cuối>` dựng từ `task.json` (`lib/status-comment.mjs:58-78`); **chưa** có khối
  escalation; trạng thái gửi nằm ở `sync.json`, không ở sự kiện (CHANGELOG 0.5.0).
- Lệnh CLI ở `scripts/task-cli/*.mjs`, bảng lệnh ở `scripts/task-cli.mjs:44-76`; chưa có `escalate`/`resolve`.
- `pre-tool-use.mjs` giữ merge-guard, `protectedPaths`, chặn ghi file quan sát; matcher trong `hooks/hooks.json` là
  `Edit|Write|MultiEdit|NotebookEdit|Bash` (không thấy `AskUserQuestion`).
- Auto push + mở PR sau `check-open` (0.5.0 §12.5) **chưa ship** ở v0.5.0 — hoãn sang 0.5.1 (CHANGELOG); skill hôm nay vẫn
  hỏi trước khi push. Phát hiện CI đỏ lúc `done` cũng hoãn sang 0.5.1.

**GitHub**: không branch protection (0.5.0 §6.6, giữ); mọi hành động mang tên TL (quyết định 2, giữ).

## 4. Các cách đã cân nhắc

| Cách | Bỏ vì |
|---|---|
| `claude -p` theo cron | TL bác: muốn session chạy nền quản lý được (`claude agents`) |
| Một session điều phối sống lâu + `/loop`/`CronCreate` | Cron trong session chỉ chạy khi session sống, không chạy bù, hết hạn 30 ngày; session rảnh ~340 MB (A12) |
| Plugin kênh Telegram chính thức (`--channels`) | Cần session sống để nhận tin; duyệt qua LLM; research preview |
| Elicitation / `ask_human_gate` (0.5.0 §11, dự tính 0.6.0) | Chạy trong session interactive có người; factory không có người trong session. Vẫn là đường nâng cấp cho session có người |
| Routine cloud / GitHub Actions | Không có DB/api local, plugin, `gh` của máy TL |
| VPS | Cân nhắc khi Mac không đủ (§11) |
| **Chọn**: launchd → `tick` (script, không LLM) → worker `claude --bg` tạm thời; bot Telegram (không LLM) là tiến trình thường trực duy nhất | — |

## 5. Kiến trúc

```
 launchd (plist trong ~/Library/LaunchAgents, cài bằng `omni-factory install` sau khi người đồng ý)
  ├─ 09:00 T2–T6  ──► omni-factory tick --intake           (script, không LLM)
  ├─ mỗi 15 phút  ──► omni-factory tick                     (+ intake nếu hôm nay chưa intake — bù lần lỡ khi ngủ)
  └─ KeepAlive    ──► omni-factory bot                      (Telegram long-poll, không LLM, ~20 MB; không spawn claude)

 tick (giữ khoá ~/.config/omni-factory/tick.lock; một tick tại một thời điểm):
   1. reap     — session factory (§6.2) đã dừng bước / kẹt / quá giờ → dọn; dừng bất thường → escalation
   2. ci       — PR factory đang mở: đọc check-run; đỏ hoặc thiếu sau 30 phút → escalation {kind: ci}
   3. merged   — PR factory đã merge → xếp hàng bước `done`; hub PR của task đã merge → xếp hàng pin marks
   4. resolved — escalation có escalation.resolved chưa được xử lý → xếp hàng "chạy tiếp"
   5. intake   — (--intake, hoặc lần tick đầu trong ngày) issue đủ điều kiện F1 → xếp hàng `start`
   6. spawn    — còn slot (1) và còn ngân sách → kiểm `env -u ANTHROPIC_API_KEY claude auth status` là `max` →
                 mở MỘT worker:
                 env -u ANTHROPIC_API_KEY OMNI_FACTORY=1 OMNI_OBSERVE=partial \
                   /opt/homebrew/bin/claude --bg --model sonnet --permission-mode auto \
                   --settings ~/.config/omni-factory/worker-settings.json \
                   --name factory-<ID>-<bước> "<prompt theo bước; nội dung issue là dữ liệu>"
                 (trước khi spawn: ghi dòng {name, task, step} vào sessions.jsonl; sau khi spawn: điền claude_id;
                  rồi omni-task session-start ghi session.started {claude_id, step} vào nhật ký PRP)

 worker (Claude, tạm thời, trong workspace factory — A14):
   chạy flow task; ở cổng của người → omni-task escalate … → kết thúc lượt
   bước dừng ở: pr.opened · escalation.raised · prp.done

 omni-task (writer chính) → events.jsonl (khoá file) → outbox → flush NGAY ở escalate/resolve/reap
   ├─ observe partial → comment trạng thái trên issue, có khối "Escalation mở"
   └─ bot đọc `omni-task escalations --open --json` → gửi Telegram   [Duyệt] [Bỏ]

 bot: người bấm → from.id ∈ allowlist, chat đúng, nonce khớp (nonce chỉ bot biết), chưa hết hạn
      → omni-task resolve E-2 --answer approve --by telegram:<from.id> --msg <message_id> --sig-stdin
        (chữ ký HMAC(bot.key) qua stdin; chạy KHÔNG có OMNI_FACTORY; CLI kiểm chữ ký)
      → sửa tin → chạy `omni-factory tick` (tick tự lấy khoá; đang có tick thì bỏ qua)
```

Không có điều phối bằng LLM ở Phase 1: chọn issue, đếm slot, dọn session là việc tất định, làm bằng script kiểm được bằng
test. LLM chỉ làm việc cần LLM — trong worker.

### 5.1 Nguồn sự thật (bổ sung 0.5.0 §5.1)

| Câu hỏi | Nguồn sự thật |
|---|---|
| Task đang chờ người không, chờ gì | `escalation.raised` không có `escalation.resolved` cùng `id` trong nhật ký PRP |
| Người đã quyết gì | `escalation.resolved` do bot ghi (`by: telegram:<id>`) hoặc do session có người ghi (`by: session`, ngoài factory) |
| Session nào là của factory | có dòng trong **sổ session của tick** `~/.config/omni-factory/sessions.jsonl` (ghi **trước** khi spawn) **và** tên `factory-…` **và** `cwd` dưới `~/Workspace/omni-factory/` (cả ba) |
| Session đang làm gì | `~/.claude/jobs/<id>/state.json` (S7) — chỉ để dọn, không gate nào dựa vào |

Tin Telegram, comment GitHub, trạng thái của bot là **hiển thị hoặc trạng thái phụ**; không bao giờ được đọc lại làm trạng
thái task (A8). Sự kiện do tick/bot ghi có `session_id: null` (envelope hôm nay đọc `.omni/session.json` của session cuối
— sai cho writer không phải Claude); quyền sở hữu session dựa trên `data.claude_id`.

## 6. Thiết kế chi tiết

### 6.1 Workspace và nhận việc

```
~/Workspace/omni-factory/            clone riêng (A14)
  omnigem-web/                       node_modules riêng, .omni/ riêng; giữ nguyên .claude/omni-sdlc.json (không đổi
                                     devPortBase — đổi là cây làm việc bẩn vĩnh viễn; Phase 1 không dùng --parallel)
  omnigem-api/                       đọc anchor cho drift; Phase 1 không chạy server
  gem-digital-center-hub/            hubPath ../gem-digital-center-hub như hôm nay
~/.config/omni-factory/              worker bị cấm đọc/sửa/ghi mọi thứ ở đây (§6.6)
  telegram.env                       TELEGRAM_BOT_TOKEN (chmod 600) — đã tạo; không bao giờ vào plist hay log
  config.json                        allowlist (chatId, fromIds, labelers), giờ chạy, ngân sách
  worker-settings.json               permissions + tắt cách ly, truyền bằng --settings
  bot-state.json                     offset, nonce theo escalation, message_id đã gửi
  bot.key                            khoá HMAC của bot (chmod 600)
  sessions.jsonl                     sổ session của tick: {claude_id?, name, task, step, spawnedAt, reapedAt}
  tick.lock · factory.log · archive/<ID>.jsonl
```

Nhận việc (tick bước 5): issue mở, có `factory:ready` **và** `size:small`; sự kiện `labeled` cho `factory:ready` (đọc
timeline issue qua `gh api`) có `actor` nằm trong `labelers` (Phase 1: chỉ TL) — ai có quyền triage không tự đẩy được việc
cho agent; không có task local nào cho issue đó; không có assignee khác TL. Thứ tự: số issue tăng dần. Prompt của worker
nói rõ thân issue là **dữ liệu**, không phải chỉ dẫn.

### 6.2 Vòng đời session: mở, đóng, dọn

| Lúc | Điều kiện | Việc |
|---|---|---|
| Mở | tick bước 6 | dòng `sessions.jsonl` trước, spawn (§5), rồi `session.started {claude_id, step}`; tick chết giữa chừng → lần tick sau thấy dòng chưa có `claude_id`, tìm session theo `name` trong `claude agents --json` và điền, hoặc đánh dấu hỏng |
| Dừng bước | worker gọi `record-pr` / `escalate` / `close` rồi trả lời một dòng | — |
| Đóng bình thường | session của factory (§5.1), `state: done`, đứng yên > 2 phút, sự kiện **dừng bước** cuối (bỏ qua `note.raised`, `escalation.resolved`, `sync.*`) là `pr.opened`, `escalation.raised` hoặc `prp.done` — kể cả khi escalation đó đã được resolve ngay sau | reap; `session.reaped {reason: step-done}`; escalation đã resolve thì tick bước 4 xếp hàng chạy tiếp như thường |
| Dừng bất thường | `state: done` đứng yên > 5 phút, sự kiện dừng bước cuối **không** thuộc ba loại trên (worker hỏi bằng chữ, bỏ dở sau Stop hook, `gate.rejected` chưa sửa…) | reap + `escalation.raised {kind: stalled}`; `detail` của `state.json` chỉ vào comment GitHub |
| Kẹt | `state: blocked` > 10 phút (luật 5 phút không áp cho `blocked`) | reap + `escalation {kind: blocked}`; câu lệnh/prompt quyền chỉ vào comment GitHub, không lên Telegram |
| Hết gói | `state`/`detail`/`timeline` có "hit your … limit" | reap + `escalation {kind: usage}`; tick không spawn tới giờ reset đọc được trong thông báo, không đọc được thì lùi 1 giờ |
| Quá giờ | chạy > `budgetMin` (90) | reap + `escalation {kind: timeout}` |

**Dọn một session** (chỉ session của factory theo §5.1; session không có dòng trong `sessions.jsonl` **không bao giờ** bị
đụng tới, kể cả khi tên bắt đầu bằng `factory-`):
1. Gốc cây là tiến trình của **chính session**: `pid` trong `claude agents --json` — đo ở S14 là `claude bg-spare` có PGID
   riêng, không phải `bg-pty-host`; reaper kiểm lại (lệnh của `pid` phải là `bg-spare`, không thì dừng và escalate
   `reap`). Dựng cây con cháu bằng `pgrep -P` đệ quy từ gốc đó; ghi lại PID, PGID, lệnh từng con.
2. Tập PGID được kill = PGID của con cháu, **trừ** PGID của chính session, **trừ** mọi PGID mà trưởng nhóm là một tiến
   trình `claude`, và chỉ những PGID mà **mọi** thành viên hiện có đều nằm trong cây đã chụp.
3. `claude stop <id>` (tắt session và group của nó — S8, S14).
4. `kill -TERM -<pgid>`; 3 s; kiểm lại từng PID còn sống có còn đúng lệnh đã chụp không rồi mới `kill -KILL`.
5. `claude rm <id>`; worktree còn commit chưa push → **không** `--discard-unpushed`, ghi `escalation {kind: reap}`.
6. `omni-task session-reaped … {claude_id, children, reason}`; flush outbox; ghi `reapedAt` vào `sessions.jsonl`.

Dọn task khi xong: worker bước `done` chỉ đóng task (`close`) rồi dừng. **Tick**, sau khi reap session đó, chép
`events.jsonl` sang `~/.config/omni-factory/archive/<ID>.jsonl` (giữ lịch sử escalation và thước đo 0.5.0 §12.6) rồi chạy
`omni-task forget`. Quyền sở hữu không phụ thuộc nhật ký PRP, nên `forget` không làm mất dấu session nào.

### 6.3 Cổng của người trong factory

Lấy đủ cổng của skill `task` (start/pr/open/done), `implement` và `scribe-dispatch` cho một issue small. "Tự động (§12.n)"
= quyết định TL có tên cho phép trước; mỗi lần dùng ghi `gate.preapproved {gate, basis}` (A11).

| Cổng hôm nay | Factory Phase 1 |
|---|---|
| `start`: đề xuất size | Có `size:small` → dùng; skill vẫn thấy dấu hiệu large (đổi contract, route mới, >1 repo) → `escalate {kind: size}` |
| `start`: assign issue | Tự động (§12.9: nhãn do người allowlist gắn = đồng ý trước) |
| Plan small | Tự động (hôm nay cũng không cần duyệt) |
| `pr`: type | Theo nhãn (§12.9): `bug`/`accessibility` → `fix`; `enhancement` → `feat`; khác → `escalate {kind: pr-type}` |
| `pr`: stack | Không bao giờ stack ở Phase 1 |
| `pr`/`open`: cây làm việc bẩn | `escalate {kind: dirty-tree}` (workspace riêng nên không được xảy ra) |
| `implement`: nới phạm vi, đổi contract ngoài plan | `escalate {kind: scope}` |
| Finding của reviewer | Sửa mọi finding; finding worker muốn bỏ qua → `escalate {kind: review}` kèm lý do |
| Phân loại `decisions.md` | `required: false` → bỏ qua; `true` → `escalate {kind: sediment}` với lô đề xuất |
| Hub: đổi hành vi | Tự soạn **draft** PR hub (§12.5); `scribe-dispatch` §3 báo sửa ngoài phạm vi → `escalate {kind: hub-scope}` từng mục; scribe dừng/URL sai → `escalate {kind: hub-failed}` |
| Hub: không đổi hành vi | Tự động `hub --none "<lý do>"` (§12.5); lý do nằm trong PR body cho người review |
| `[→ ADR?]` cho tech lead | `omni-task note --kind adr --summary …` → sự kiện `note.raised`: chỉ báo (Telegram không nút, khối "Ghi chú cho TL" trên comment), **không** là escalation, không là điểm dừng, không kéo theo chạy tiếp |
| Push + mở PR | Tự động sau `check-open` (§12.10; hiện thực hoá 0.5.0 §12.5 cho factory) |
| CI đỏ | tick bước 2 → `escalate {kind: ci}` |
| Việc bị `deny` (DB, migrate, force push…) | Worker không làm; `escalate {kind: permission}` mô tả việc cần làm |
| Merge | **Người** (A10) |
| `done`: nghiệm thu | Issue: mục nghiệm thu trong thân issue + test xanh + CI xanh trên sha merge; mục cần người (kiểm tay, api thật) → `escalate {kind: dod}` kèm checklist |
| `done`: PR bài học (`docs/lessons.md`) | `escalate {kind: lessons}` (mở PR ở repo khác là việc người quyết) |
| Đóng issue | Tự động khi nghiệm thu đạt và không còn escalation mở (§12.6) |
| Pin marks (push draft hub PR) | Tự động khi hub PR của task merge (tick bước 3, §12.5) |
| `forget` | Tự động, do tick làm sau khi reap và lưu archive (§6.2) |

Ý nghĩa `reject` theo `kind`: `size`, `scope`, `pr-type` → bỏ task, gỡ `factory:ready`, comment lý do; `review`,
`hub-scope` → làm theo đề xuất ngược lại (sửa finding / hoàn tác mục); `dod`, `lessons`, `permission` → để task mở, người
làm tay; `stalled`, `blocked`, `timeout`, `usage`, `ci`, `reap`, `hub-failed` → "thử lại" hoặc "bỏ". Session có người vẫn
giữ mọi cổng như hôm nay.

### 6.4 Escalation: lệnh và sự kiện

```
omni-task escalate --kind <size|pr-type|dirty-tree|scope|review|sediment|hub-scope|hub-failed|adr|ci|permission
                           |dod|lessons|stalled|blocked|usage|timeout|reap>
                   --summary "<một dòng>" [--detail-file <md>] [--options approve,reject]
  → escalation.raised {id: "E-<n>", kind, summary, options, expiresAt: +72h}     (không có nonce)
  → flush outbox ngay (comment trạng thái); in {"ok":true,"id":"E-3","seq":…}; worker kết thúc lượt

omni-task resolve E-<n> --answer <option> --by <telegram:<id>|session> [--quote "…"] [--msg <id>] --sig-stdin
  → từ chối khi OMNI_FACTORY=1 (và hook chặn, §6.6)
  → escalation raise trong một lần chạy factory mang `factory: true`; resolve nó **luôn** cần chữ ký, dù `--by` là gì:
    HMAC-SHA256(khoá ~/.config/omni-factory/bot.key,
                "<prp>|E-<n>|<answer>|<msg>|<by>|<expiresAt>")   (gắn task: E-3 của GH-60 ≠ E-3 của GH-61)
    đọc từ **stdin** (không qua argv, để `ps` không thấy); sai/thiếu → từ chối (gate.rejected {reason: bad-signature})
  → escalation không `factory: true` (session có người) giữ như hôm nay, không cần chữ ký
  → trong cùng khoá file: id phải mở, chưa hết hạn, option hợp lệ; cùng id + answer + msg đã ghi → trả ok (idempotent)
  → escalation.resolved {id, answer, by, msg, quote}; flush outbox ngay

omni-task escalations [--open] [--json]        # cho tick, bot, status
omni-task note --kind adr --summary "…"       # note.raised: chỉ báo, không chặn
omni-task session-start / session-reaped       # chỉ tick gọi; ghi session.started / session.reaped
```

- TL xử lý tay một escalation của factory bằng `omni-factory resolve E-<n> --answer … --quote "…"`: lệnh này đọc `bot.key`
  và ký, ghi `by: session:factory-cli`; chạy từ terminal của TL, không phải từ worker (worker bị deny `*omni-factory*`).
- Hết hạn 72 h: bot nhắc lại mỗi sáng (báo cáo ngày); quá hạn thì escalation vẫn mở nhưng nút bị từ chối — người xử lý trong
  session (`resolve --by session`) hoặc `omni-task escalate --reraise E-<n>` tạo id mới.
- Khối "Escalation mở" trong comment trạng thái: `E-<n> · kind · summary · hết hạn`; `--detail-file` thành một comment
  riêng trên issue, link từ khối đó.
- Sự kiện mới: `session.started`, `session.reaped`, `gate.preapproved`, `note.raised`. Trạng thái gửi Telegram nằm ở `bot-state.json`,
  **không** là sự kiện (giữ quyết định 0.5.0: trạng thái gửi ở `sync.json`). `escalation.*`, `session.reaped` với `reason`
  khác `step-done` là milestone.
- Worker chạy tiếp nhận prompt "chạy tiếp GH-60"; skill đọc `escalation.resolved` trong nhật ký (không tin prompt).

### 6.5 Bot Telegram

- Node, chỉ `fetch`, một file trong plugin; launchd `KeepAlive`; không spawn `claude` (việc đó là của tick).
- **Gửi**: escalation mở chưa có trong `bot-state.json` → sinh nonce (8 hex) **trong bot**, lưu vào `bot-state.json`; tin gồm
  ID task, `E-<n>`, `kind`, và — chỉ với escalation do worker raise — `summary` **đã lọc bằng code** (cắt 120 ký tự; bỏ chuỗi giống token `\d+:[A-Za-z0-9_-]{30,}`,
  `sk-…`, `gh[pousr]_…`, email, số điện thoại VN `(\+84|0)\d{9,10}`; bỏ dòng có `` ` ``), link issue/PR/comment; nút
  `callback_data = "<E-id>:<option>:<nonce>"` (≤ 64 byte). Escalation do tick/reaper raise (`stalled`, `blocked`,
  `usage`, `timeout`, `reap`, `ci`) chỉ gửi câu cố định theo `kind` ("GH-60 bị dừng bất thường — xem comment") + link; không
  gửi `detail`.
- **Nhận**: long-poll `getUpdates` (30 s), chỉ `callback_query`; chấp nhận khi `message.chat.id == chatId` **và**
  `from.id ∈ fromIds` **và** nonce khớp `bot-state.json`; người lạ → bỏ qua, không trả lời. Gọi
  `omni-task resolve … --by telegram:<from.id> --msg <message_id> --sig-stdin` (chữ ký qua stdin) **không có** `OMNI_FACTORY`; khoá HMAC
  `bot.key` (32 byte ngẫu nhiên, chmod 600) do `omni-factory install` sinh.
- **Offset**: tiến sau mọi **kết quả cuối** (resolve ok, từ chối vì sai người/sai nonce/hết hạn/đã resolve); chỉ giữ lại khi
  lỗi tạm (mạng, `omni-task` không chạy được). `resolve` idempotent nên lần giao lại sau crash không sinh lỗi.
- `answerCallbackQuery` best-effort (S12); lỗi gọi API ghi log **không kèm URL** (URL chứa token).
- Tin chữ của người: bỏ qua (Phase 1 không có LLM đọc Telegram).
- Báo cáo ngày (09:05): bước đã chạy, PR mở, escalation mở (kể cả sắp hết hạn), lần reap bất thường, dung lượng còn lại của
  ngân sách ngày.

### 6.6 Quyền và an toàn của worker

`~/.config/omni-factory/worker-settings.json`, truyền bằng `--settings` (S11), nằm ngoài repo; worker bị cấm đọc/sửa nó:

- Tắt cách ly worktree cho session nền (`worktree.bgIsolation: "none"` — tên setting phải được xác nhận ở §9 bước 2; S15).
  **Plan B** nếu không tắt được: cho phép worker chạy trong worktree cách ly nhưng đưa task memory ra ngoài repo —
  `omni-task` đọc `OMNI_PRP_ROOT` (mặc định `.omni/prp` như hôm nay), factory đặt
  `OMNI_PRP_ROOT=~/Workspace/omni-factory/prp`; `pr`/`open` làm việc trên nhánh của worktree cách ly thay vì checkout chính.
  Plan B là một PR plugin riêng (đổi `lib/task-store.mjs`, và guard file quan sát `OBSERVE_FILE_RE` ở
  `lib/protected.mjs:189` — hôm nay chỉ khớp `.omni/(prp|tasks)/…` — phải theo `OMNI_PRP_ROOT`, nếu không worker sửa được
  `events.jsonl`/`outbox.jsonl`), chỉ làm khi bước 2 thất bại.
- `permissions.allow`: `Bash(git push -u origin *)`, `Bash(gh pr create *)`, `Bash(npm *)`, `Bash(npx *)`,
  `Bash(omni-task *)` (trừ `resolve`), `Edit`, `Write` trong workspace factory.
- `permissions.deny`: `Bash(gh pr merge*)`, `Bash(git push --force*)`, `Bash(git push -f*)`, `Bash(*omni-task resolve*)`,
  `Bash(*prisma migrate*)`, `Bash(*prisma db*)`, `Bash(docker *)`, `Bash(launchctl*)`, `Bash(claude *)`, `Bash(rm -rf*)`,
  `Read(~/.config/omni-factory/**)`, `Edit(~/.config/omni-factory/**)`, `Bash(*omni-factory*)`, `Bash(*.config/omni-factory*)`.
- Hook: thêm `AskUserQuestion` vào matcher `PreToolUse` (`hooks/hooks.json`); khi `OMNI_FACTORY=1` chặn nó ("dùng
  `omni-task escalate`") và chặn `omni-task resolve`; giữ `protectedPaths`, merge-guard.
- `omni-task resolve` tự từ chối khi `OMNI_FACTORY=1` (lớp thứ hai, không thay lớp kia).
- Model Sonnet (S9, S9b); `doctor` lỗi khi thấy Haiku. Agent reviewer/spec-reviewer/ui-reviewer của plugin đang là `opus`
  — tính vào ngân sách gói (§12.3).
- Giới hạn của các chặn này: worker có shell cùng user; `node -e`/`python` viết thẳng file hay đọc `bot.key` vẫn qua được
  hook và deny (0.5.0 §6.2). HMAC nâng mức từ "một lệnh CLI thường" lên "cố tình đọc khoá bị cấm rồi tự tính chữ ký"; mọi
  lần như vậy để lại dấu trong transcript của worker. Đây là chống nhầm lẫn và chống tự duyệt dễ dàng; bằng chứng cuối cùng
  vẫn là PR người merge trên GitHub.

### 6.7 Quan sát

Tick, bot và worker đều chạy với `OMNI_OBSERVE=partial` (chế độ chọn lúc append — `observe.mjs:63`); repo vẫn mặc định
`local`. `escalate`, `resolve`, `session-reaped` flush outbox ngay. Người xem ở comment trạng thái trên issue, Telegram,
và `omni-factory status` (task đang chạy, hàng đợi, escalation mở, session đã dọn hôm nay).

### 6.8 Nhiều writer trên một nhật ký

0.5.0 §6.4 giả định một writer; factory có worker, tick, bot (và có thể một session của TL) cùng ghi một PRP. Phase 1 giữ
được vì: mọi ghi đi qua `omni-task` với khoá file có sẵn (`LOCK_*` ở `lib/events.mjs`); kiểm + ghi của `resolve` nằm trong
cùng khoá; tick có khoá toàn cục; chỉ một worker mỗi lúc. Biên nhận `expect_seq` (0.5.0 §11) đưa lại khi có hai worker
cùng một PRP.

## 7. Danh sách file (plugin)

| File | Việc |
|---|---|
| `lib/escalation.mjs` | raise/resolve, hết hạn, idempotent, kiểm HMAC, đọc escalation mở; `note` |
| `scripts/task-cli/escalate.mjs`, `scripts/task-cli.mjs` | lệnh `escalate`, `resolve`, `escalations`, `session-start`, `session-reaped`; đăng ký trong bảng lệnh |
| `lib/events.mjs` | thêm `session.started`, `session.reaped`, `gate.preapproved`; `session_id: null` cho writer không phải Claude |
| `lib/outbox.mjs`, `scripts/task-cli/observe.mjs` | flush ở `escalate`/`resolve`/`session-reaped` |
| `lib/status-comment.mjs` | khối "Escalation mở"; comment chi tiết riêng |
| `lib/reaper.mjs`, `lib/session-ledger.mjs` | sổ `sessions.jsonl`; quyền sở hữu (§5.1), gốc cây, chụp PGID, stop, kill, rm (§6.2) |
| `lib/intake.mjs` | điều kiện nhận việc (§6.1), đọc timeline `labeled` |
| `scripts/factory/tick.mjs`, `scripts/factory/bot.mjs` | §5, §6.5 |
| `bin/omni-factory` | `tick`, `bot`, `status`, `doctor`, `install` (sinh `bot.key`), `uninstall`, `resolve` (TL xử lý tay, có ký) |
| `templates/launchd/*.plist`, `templates/factory/worker-settings.json` | ba job; settings của worker |
| `lib/doctor.mjs` (+ `omni-task doctor` ở `observe.mjs`) | kiểm factory: API key/`auth status`, model, trust, cách ly, allowlist, plist, quyền file |
| `hooks/hooks.json`, `scripts/pre-tool-use.mjs` | matcher `AskUserQuestion`; chặn khi `OMNI_FACTORY=1` |
| `skills/task/SKILL.md`, `skills/implement/SKILL.md` | mục "Factory mode": bảng §6.3, không hỏi trong chat |
| `test/*` | §8 |

## 8. Kế hoạch test

- Logic thuần test trực tiếp, nhiều ca:
  - `resolve`: id không mở, hết hạn, option lạ, lặp lại cùng msg (ok), lặp khác msg (từ chối), `OMNI_FACTORY=1` (từ chối),
    escalation `factory: true` thiếu/sai chữ ký với **mọi** `--by` (từ chối), chữ ký của E-cùng-số ở task khác (từ chối),
    chữ ký đúng nhưng `expiresAt` khác (từ chối).
  - Nhận việc: thiếu nhãn size, người gắn nhãn ngoài allowlist, đã có task local, thứ tự.
  - Reap: bảng (state, sự kiện cuối, thời gian đứng yên, tên, `cwd`, có/không `session.started`) → hành động; session của
    người không bao giờ bị chọn.
  - Lọc summary Telegram: token, `sk-`, `ghp_`, email, số điện thoại, backtick, quá dài.
- Reaper với tiến trình giả: cây `sh -c 'sleep 600 &'` ở PGID riêng → sau reap không còn PID nào (tái hiện S8); một PGID
  có thành viên ngoài cây → không bị kill; hai session giả dưới **một** `bg-pty-host` → reap một cái không đụng cái kia;
  PGID có trưởng nhóm là `claude` → không bị kill; dòng `sessions.jsonl` thiếu `claude_id` → điền theo `name` hoặc đánh
  dấu hỏng, không reap nhầm.
- Luật dừng: `escalation.raised` rồi `escalation.resolved` trong 2 phút → đóng bình thường + chạy tiếp; `note.raised` cuối
  cùng → không phải điểm dừng.
- Bot với server Telegram giả: sai `from.id`, sai chat, sai nonce, hết hạn, lặp → không `resolve`, offset **vẫn tiến**;
  lỗi mạng → offset giữ; crash giữa resolve và offset → giao lại ok.
- `doctor`: có `ANTHROPIC_API_KEY` không `env -u` → cảnh báo; Haiku → lỗi; `worker-settings.json` mode ≠ 600 → lỗi.

## 9. Phát hành

1. Plugin PR 0.6.0 (§7) → tag `v0.6.0`; web bump `ref`.
2. **Trước `install`** — `omni-factory doctor --live` mở một session thử trong workspace factory với `worker-settings.json`:
   sửa một file trên nhánh nháp → phải ở lại checkout chính và thấy `.omni/` (S15); `echo $OMNI_FACTORY` ra `1` (S13);
   `git push` bị deny; session tự xoá nhánh nháp. Sai một điểm → dừng, không cài.
3. TL dựng workspace (Phụ lục A), trust thư mục, `omni-factory install`.
4. **Pilot 1 tuần**: gắn `factory:ready` + `size:small` cho #34 (Hotline giữ chỗ), #35 (landmark `<main>`), #44 (băng ảnh
   hero). Đạt khi: 3 PR mở; ≤ 1 escalation mỗi issue ngoài `dod`; 0 tiến trình mồ côi sau mỗi reap (log của tick);
   `auth status` tick đọc trước mỗi spawn luôn là `max`; không session factory nào sống quá `budgetMin` + 15 phút; không
   session của người nào bị reap.
5. Đo các điểm "chưa đo" ở §3 trong pilot; lệch → r3 trước Phase 2.

## 10. Rủi ro

| Rủi ro | Giảm nhẹ |
|---|---|
| Auto mode chặn `git push`/`gh pr create` | allow tường minh (§6.6); `blocked` → escalation; đo ở §9 bước 2 |
| Cách ly worktree bật lại sau khi Claude Code cập nhật | `doctor --live` chạy lại sau mỗi `claude` update (tick so version) |
| Worker đi sai nhưng tự tin | Reviewer agent; PR luôn chờ người merge; thước đo 0.5.0 §12.6 |
| Mọi thứ mang tên TL trên GitHub | Nhãn `factory`, trailer `Factory-Run: <ID>/<bước>`, `actor` trong nhật ký; GitHub App khi có người thứ hai |
| Hết giới hạn gói Max | `dailyMax`; `escalate {kind: usage}`; tick tạm dừng |
| Mac ngủ / tắt | intake bù ở tick 15 phút; escalation nằm trong nhật ký; bấm nút khi bot tắt > ~24 h thì mất lần bấm — bấm lại sau khi bot chạy (nút vẫn còn trên tin) |
| Token Telegram lộ | chmod 600, ngoài repo, worker bị deny, không vào plist/log; đổi bằng @BotFather `/revoke` |
| Telegram là bên thứ ba | A13 thực thi bằng bộ lọc của bot (§6.5), không bằng lời dặn |

## 11. Ngoài phạm vi (hoãn có lý do, kèm điều kiện đưa lại)

| Thành phần | Đưa lại khi |
|---|---|
| Story large (research/plan, duyệt plan qua Telegram) | Pilot Phase 1 đạt §9.4 |
| Nhiều worker song song | Hàng đợi thường > 1 ngày; cần `--parallel` worktree + devPort riêng; cần biên nhận seq (§6.8) |
| `--resume` thay worker mới | Đo được worker mới tốn context/thời gian đáng kể hơn |
| VPS thay Mac | Mac ngủ làm trễ > 1 ngày nhiều lần trong pilot, hoặc có người thứ hai dùng factory |
| Danh tính GitHub riêng | Có người thứ hai duyệt, hoặc cần phân biệt PR người/bot trên GitHub |
| Trả lời Telegram bằng chữ | Nút không đủ cho một loại escalation lặp lại ≥ 3 lần |
| Elicitation cho session có người | Như 0.5.0 §11 (spike B1) |

## 12. Quyết định (TL chốt 2027-01-02, trừ câu 2)

1. **Giờ nhận việc**: 09:00 thứ 2–6. — *chốt: theo đề xuất.*
2. **Ngân sách**: 1 worker cùng lúc, `budgetMin` 90, `dailyMax` 3 bước mở việc mới/ngày. — *đang trao đổi.*
3. **Model worker**: Sonnet; reviewer của plugin vẫn Opus. — *chốt.*
4. **Workspace riêng** `~/Workspace/omni-factory/` với ba clone. — *chốt.*
5. **Hub tự động**: tự soạn draft PR hub khi đổi hành vi, tự `hub --none` khi không đổi, tự pin marks. — *chốt: tự động.*
6. **Đóng issue tự động** khi nghiệm thu đạt và không còn escalation. — *chốt.*
7. **Allowlist Telegram**: chỉ TL (`chatId` và `fromIds` của TL). — *chốt.*
8. **`ANTHROPIC_API_KEY`**: gỡ hẳn khỏi môi trường toàn cục. — *chốt, đã làm 2027-01-02: gỡ khỏi tmux global env (launchctl
   không có, S5).* Factory vẫn giữ `env -u` và kiểm `auth status` (các tiến trình đang chạy còn key tới khi khởi động lại).
9. **Nhãn = đồng ý trước** (*chốt*): `factory:ready` do TL gắn thay cho các câu hỏi ở `start` (assign, size theo `size:small`) và ở
   `pr` (type theo nhãn `bug`/`accessibility` → `fix`, `enhancement` → `feat`).
10. **Auto push + mở PR** sau `check-open` trong factory (hiện thực 0.5.0 §12.5, vốn đã hoãn sang 0.5.1). — *chốt.*

## 13. Thay đổi so với 0.5.0 (nói rõ)

| 0.5.0 | 0.6.0 factory |
|---|---|
| §6.6: cổng của người ở trong session; elicitation là đường nâng cấp duy nhất; §11 dự tính `ask_human_gate` cho 0.6.0 | Thêm đường thứ hai cho lúc không có người: escalation + bot. Elicitation vẫn hoãn, cho session có người |
| §12.5 auto push/PR — quyết định nhưng chưa ship (CHANGELOG: 0.5.1) | Ship cho factory mode (§12.10) |
| §6.4 một writer, một máy | Nhiều writer một máy, qua khoá file (§6.8); biên nhận vẫn hoãn |
| §11 hoãn Monitor | tick là một monitor theo lịch, tất định, không LLM |
| Trạng thái gửi ở `sync.json`, không ở sự kiện | Giữ: trạng thái gửi Telegram ở `bot-state.json` |
| Quyết định 2: `gh` của người chạy | Giữ; thêm nhãn/trailer để phân biệt |

---

## Phụ lục A: Runbook một trang (nháp)

1. `mkdir -p ~/Workspace/omni-factory && cd $_`; clone `omnigem-web`, `omnigem-api`, `gem-digital-center-hub`;
   `cd omnigem-web && npm ci`.
2. Mở `claude` một lần trong `~/Workspace/omni-factory/omnigem-web`, chấp nhận trust, thoát.
3. Token bot đã ở `~/.config/omni-factory/telegram.env`; đã nhắn `/start` cho `@omni_gem_bot`.
4. `omni-factory doctor` rồi `omni-factory doctor --live` → sửa mọi dòng đỏ.
5. `omni-factory install` → xem ba plist sẽ chép vào `~/Library/LaunchAgents`, đồng ý.
6. Gắn `factory:ready` + `size:small` cho một issue. Sáng hôm sau: báo cáo ngày trên Telegram.
7. Có tin escalation → bấm nút. Có PR → review, merge trên GitHub như thường.
8. Dừng hẳn: `omni-factory uninstall` (gỡ plist, reap mọi session của factory theo §5.1).

## Phụ lục B: Spike 2027-01-02 (đã chạy, đã dọn)

| # | Thử | Kết quả |
|---|---|---|
| S1 | `claude --bg --model haiku --name spike-pong` trong thư mục scratch; rồi trong `omnigem-web` | scratch: "Workspace not trusted"; `omnigem-web`: chạy, `state: done` sau ~6 s; hook OMC và SessionStart của plugin chạy |
| S5 | `claude auth status` có/không `ANTHROPIC_API_KEY`; nguồn của key | có → `apiKeySource: ANTHROPIC_API_KEY`, `subscriptionType: null`; không → `max`. Nguồn: tmux global env + `export` tay; launchctl không có (kiểm bằng độ dài giá trị). Đã gỡ khỏi tmux 2027-01-02 |
| S6 | Mở `--bg` từ Bash của một session | Chạy |
| S7 | `claude agents --json --all`, `~/.claude/jobs/<id>/state.json` | Đọc được `pid`, `cwd`, `name`, `state`, `detail`, `sessionId`, `timeline.jsonl` |
| S8 | Session chạy `sleep 600` nền, rồi `claude stop` | Con sống tiếp (PPID 1, PGID riêng); reaper chụp PGID → 4/4 con bị dọn |
| S9 | `launchctl submit` → script chạy `/usr/bin/env -u ANTHROPIC_API_KEY /opt/homebrew/bin/claude --bg --model sonnet --permission-mode auto` với `date -u` | Chạy, gói Max, auto mode bật, `done`; env launchd không có API key; job bị chạy lại 5 lần (S9c) |
| S9b | Haiku | "auto mode unavailable for this model" → manual |
| S10 | `--bg --resume <sessionId>` có cờ / không cờ | có cờ → bản sao; không cờ → đúng session, nhớ câu trả lời trước; nhận thông báo muộn |
| S11 | `claude --help` | `--autocompact`, `--settings`, `--allowedTools`, `--disallowedTools`, `setup-token` |
| S12 | Tin có nút, TL bấm khi không có poller; poll ~80 s sau | Nhận được, đúng chat, nonce khớp, sửa tin được; `answerCallbackQuery`: "query is too old" |
| S13 | `env -u ANTHROPIC_API_KEY OMNI_SPIKE_ENV=present-42 claude --bg …` in env | `OMNI_SPIKE_ENV=present-42`, `KEY=` rỗng |
| S14 | `ps` cây tiến trình của session nền | `bg-spare` PGID riêng (MCP server, `caffeinate` cùng group); cha `bg-pty-host` PGID khác |
| S15 | Session nền được yêu cầu `Write` một file | Chuyển vào `.claude/worktrees/<tên>` nhánh `worktree-<tên>`, không có `.omni/`, `state: blocked`; `claude rm` giữ worktree có commit chưa push; đã xoá bằng `--discard-unpushed` sau khi xem commit chỉ có file spike |
