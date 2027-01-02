# omni-gem-sdlc 0.6.0 — factory: chạy không người, escalate lên GitHub, duyệt qua Telegram

Trạng thái: **DỰ THẢO r1** — 2027-01-02. Người quyết định: Leonard (TL).
Phạm vi: Phase 1 của "factory" — harness tự nhận **issue code** (GitHub issue, size small) theo lịch, chạy flow `task`
như hôm nay tới lúc mở PR, dừng ở mỗi cổng của người bằng một **escalation**, báo lên GitHub (comment trạng thái) và
Telegram (nút duyệt), chạy tiếp khi người bấm. Merge vẫn là của người. Đã đọc với: plugin `origin/main@38381cb`
(= tag `v0.5.0`) · hub `origin/main@ed0632f` · web `origin/main@2258452` · api `origin/main@c5463fa` · Claude Code
`2.1.282`. Nền: 0.1.0 (A1–A5), 0.4.0 (R1–R4), 0.5.0 (`2026-12-29-omni-gem-sdlc-0.5.0-design.md`: P1–P6, A6–A9, §12).
Số liệu ở §3 là **đo trên máy TL ngày 2027-01-02** (spike, Phụ lục B), không phải trích tài liệu.

---

## 1. Ý định và lý do

TL muốn omni-web được phát triển đều đặn mà không phải ngồi trước máy: mỗi ngày harness tự lấy việc, làm tới PR, và chỉ
gọi người ở những chỗ cần quyết định. 0.5.0 đã chuẩn bị nền (nhật ký sự kiện, outbox, chế độ quan sát, loại sự kiện
`escalation.*`) nhưng vẫn giả định **người ngồi trong session**: mọi cổng là một câu hỏi trong chat. Bốn lỗ khi bỏ giả
định đó:

| Lỗ | Hiện trạng (0.5.0) | Hệ quả khi chạy không người |
|---|---|---|
| Cổng là câu hỏi trong chat | skill `task` "Ask before anything that touches GitHub…", rồi chờ | Session ngồi chờ hàng giờ: tốn RAM, context, hết hạn; không ai trả lời |
| `escalation.*` chưa có producer | `lib/events.mjs:40-62`: "reserved (accepted, nothing writes them yet)" | Không có cách ghi "đang chờ người" và "người đã quyết" |
| Không có bộ lập lịch | 0.5.0 §3: "không có hook theo giờ"; §11 hoãn Monitor, EM | Không có gì khởi động công việc hằng ngày |
| Session không được dọn | Không có cơ chế đóng session | Đo 2027-01-02: ~4,2 GB RAM nằm trong tiến trình `claude`, có cái chạy 24 ngày; một session đã xong vẫn giữ ~340 MB |

Thêm một lỗ 0.5.0 §1 đã nêu mà factory vá được: **"cổng của người do LLM chuyển lời"** (`approve-plan` chạy sau khi model
đọc chữ "duyệt"). Ở factory, quyết định của người đi qua một tiến trình **không phải LLM** (bot Telegram) và được ghi vào
nhật ký kèm ID người bấm.

TL chốt trước khi viết (2027-01-02): chạy trên **Mac của TL**; session chạy nền (`claude --bg`), không dùng `claude -p`;
session **đóng khi xong, mở lại khi cần** (không giữ session rảnh chiếm tài nguyên); Phase 1 chỉ **issue code**; dùng
**`gh` của TL** (giữ quyết định 2 của 0.5.0); tạo **bot Telegram mới** (đã tạo: `@omni_gem_bot`).

## 2. Mục tiêu, không-mục-tiêu, phản-mục-tiêu

**Mục tiêu**
- F1. **Nhận việc theo lịch**: mỗi ngày, issue mở có nhãn `factory:ready` và size small được lấy theo thứ tự, tối đa N
  issue/ngày, tối đa 1 worker cùng lúc (Phase 1).
- F2. **Cổng thành trạng thái, không thành câu hỏi**: ở mỗi cổng của người, worker ghi `escalation.raised` rồi **kết thúc
  lượt**; không session nào ngồi chờ người.
- F3. **Escalate hai nơi**: comment trạng thái trên issue (`observe: partial` của 0.5.0) và tin Telegram có nút.
- F4. **Quyết định không qua LLM**: bot (code thường) kiểm người bấm và nonce, gọi `omni-task resolve`, nhật ký ghi
  `escalation.resolved {by: "telegram:<user_id>"}`.
- F5. **Vòng đời session**: mọi session Claude của factory là tạm thời — mở cho một bước, đóng khi bước đó dừng (PR mở,
  escalation, xong, hết giờ); tiến trình con bị dọn theo process group; worktree bị dọn khi PR merge.
- F6. **Chạy tiếp từ task memory**: sau khi người duyệt, một worker **mới** đọc `.omni/prp/<ID>/` và chạy tiếp, như bước
  `resume` hôm nay.

**Không phải mục tiêu (0.6.0)**: story large (research/plan) — Phase 2; viết spec — Phase 3; nhiều worker song song;
chạy trên VPS/cloud; danh tính GitHub riêng cho bot; auto-merge; trả lời Telegram bằng chữ tự do.

**Phản-mục-tiêu** — giữ A1–A9. Thêm:
- A10. **Factory merge**: bất kỳ đường nào dẫn tới `gh pr merge` hay đẩy thẳng vào `main`.
- A11. **Factory làm lỏng gate**: một cổng mà session có người phải hỏi thì factory cũng phải escalate (song song A7).
- A12. **Session rảnh sống lâu**: một session Claude của factory tồn tại sau khi bước của nó dừng quá giới hạn reaper.
- A13. **Dữ liệu nhạy cảm rời máy qua Telegram**: token, secret, nội dung `.env`, dữ liệu cá nhân của khách (NĐ 13/2023),
  đoạn code — tin Telegram chỉ mang tóm tắt một dòng và link GitHub.
- A14. **Factory chạy trên checkout TL đang làm tay**: hai bên cùng đổi nhánh, cùng `.omni/` là nhầm lẫn chắc chắn.
- A15. **Factory tính tiền theo API** khi TL trả gói subscription (§3, S5).

## 3. Ràng buộc và sự thật đã kiểm

**Claude Code `2.1.282`** (đo trên máy TL, 2027-01-02 — Phụ lục B):

| # | Sự thật | Hệ quả cho thiết kế |
|---|---|---|
| S1 | `claude --bg "<prompt>" --name <n>` trả ngay một id; `claude agents --json [--all]`, `claude logs/stop/rm <id>`; `--bg` **từ chối thư mục chưa trust** | Thư mục factory phải được trust một lần bằng tay |
| S1b | Session nền nạp hook global (OMC) và plugin của project | Worker có sẵn `omni-gem-sdlc`; hook global cũng chạy (đo được, không chặn) |
| S5 | `ANTHROPIC_API_KEY` đang đặt ở shell và launchctl; khi có nó, `claude auth status` → `apiKeySource: ANTHROPIC_API_KEY`, `subscriptionType: null`; `env -u ANTHROPIC_API_KEY` → `subscriptionType: max` | Mọi lệnh `claude` của factory chạy qua `env -u ANTHROPIC_API_KEY` (A15); `doctor` kiểm |
| S6 | Một session mở được session `--bg` khác qua Bash | Có thể, nhưng Phase 1 không cần (bộ điều phối là script, §5) |
| S7 | `~/.claude/jobs/<id>/state.json` có `state` (`done` · `working` · `blocked`), `detail`, `sessionId`; `timeline.jsonl` từng mốc | Reaper đọc được máy; không cần parse terminal |
| S8 | `claude stop` tắt session nhưng **không** tắt tiến trình con: con chuyển sang PID 1, giữ process group riêng | Reaper chụp PGID con trước, `stop`, rồi `kill -TERM/-KILL -<pgid>` — đã thử, dọn 4/4 |
| S9 | launchd chạy được `claude --bg` (PATH tối giản → đường dẫn tuyệt đối); session chạy gói Max, **Sonnet 5 + `--permission-mode auto` chạy tool không hỏi** | Worker dùng Sonnet/Opus ở auto |
| S9b | **Haiku không có auto mode** ("auto mode unavailable for this model") → tụt về manual → kẹt ở prompt | Cấm Haiku cho worker |
| S9c | `launchctl submit` chạy lại job mỗi khi job thoát (đếm được 5 lần) | Dùng plist `StartCalendarInterval`/`StartInterval`, không `KeepAlive` cho job gọi `claude` |
| S10 | `claude --bg --resume <sessionId>` **không cờ** chạy tiếp đúng session (giữ context); **có cờ** thì tạo bản sao; khi resume, session nhận thông báo muộn của tiến trình nền đã bị kill và tự chạy thêm một lượt | Mặc định mở worker **mới** từ task memory (F6); resume chỉ là tối ưu, không cờ |
| S11 | Có `--autocompact`; có `claude setup-token` (token dài hạn cho subscription) | Session dài không kẹt context; đăng nhập không hết hạn giữa đêm (kiểm ở pilot) |
| S12 | Một lần bấm nút Telegram khi **không** có poller vẫn được `getUpdates` trả ~80 s sau; `answerCallbackQuery` cho lần bấm đã cũ bị từ chối ("query is too old") | Bot không cần chạy đúng lúc người bấm; trả lời callback là best-effort; ghi quyết định **trước** khi xác nhận offset |

Chưa đo (kiểm ở pilot, §9): một flow `task` thật chạy trọn ở auto mode (classifier có chặn `git push`/`gh pr create`
không); `worktree.bgIsolation` (tài liệu nêu, chưa thử) có giữ được `.omni/` gitignored không; launchd chạy bù lần lỡ khi
Mac ngủ (`StartCalendarInterval`); giới hạn 5 giờ/tuần của gói Max khi chạy nhiều task một ngày.

**Plugin** (`origin/main@38381cb`):
- `EVENT_TYPES` đã có `escalation.raised`, `escalation.resolved` nhưng chưa lệnh nào ghi (`lib/events.mjs:40-62`).
- Outbox và comment trạng thái đã có (`lib/outbox.mjs`, `lib/status-comment.mjs`); gửi ở `start`/`record-pr`/`close` và
  SessionStart; lỗi gửi không bao giờ làm hỏng lệnh chính (A6).
- Lệnh CLI nằm ở `scripts/task-cli/*.mjs`; chưa có `escalate`/`resolve`.
- `pre-tool-use.mjs` đã giữ `protectedPaths` và merge-guard ("chống nhầm lẫn", 0.5.0 §6.6).

**GitHub**: không có branch protection (0.5.0 §6.6, giữ); mọi hành động mang tên TL (quyết định 2, giữ).

## 4. Các cách đã cân nhắc

| Cách | Bỏ vì |
|---|---|
| `claude -p` theo cron | TL bác: muốn session chạy nền quản lý được (`claude agents`) |
| Một session điều phối sống lâu + `/loop`/`CronCreate` trong session | Cron trong session chỉ chạy khi session sống, không chạy bù, hết hạn 30 ngày; session rảnh giữ ~340 MB (A12) |
| Plugin kênh chính thức `telegram@claude-plugins-official` (`--channels`) | Cần session sống để nhận tin; duyệt vẫn qua LLM (lỗ 0.5.0 §1); research preview; chưa rõ có chuyển prompt quyền |
| Routine trên cloud / GitHub Actions | Không có DB/api local, không có plugin/`gh` của máy TL; Actions tốn phút của repo private |
| VPS | Đáng cân nhắc khi Mac không đủ (§11); Phase 1 TL chọn Mac |
| **Chọn**: launchd → script điều phối (không LLM) → worker `claude --bg` tạm thời; bot Telegram (không LLM) là tiến trình thường trực duy nhất | — |

## 5. Kiến trúc

```
 launchd (plist, không KeepAlive cho job gọi claude)
  ├─ 09:00 T2–T6 ─────► omni-factory tick --intake        (script, không LLM)
  ├─ mỗi 15 phút ─────► omni-factory tick                  (reap + chạy tiếp, không nhận việc mới)
  └─ KeepAlive ───────► omni-factory bot                   (Telegram long-poll, không LLM, ~20 MB)

 tick:
   1. reap     — session factory nào đã dừng bước (state done/blocked) hoặc quá giờ → dọn (§6.2)
   2. merged   — PR factory đã merge → xếp hàng bước `done`
   3. resolved — escalation đã có escalation.resolved → xếp hàng "chạy tiếp"
   4. intake   — (chỉ --intake) issue factory:ready, small, chưa ai làm → xếp hàng `start`
   5. spawn    — còn slot (Phase 1: 1) và còn ngân sách ngày → mở MỘT worker:
                 env -u ANTHROPIC_API_KEY /opt/homebrew/bin/claude --bg --model sonnet
                   --permission-mode auto --name factory-<ID>-<bước> "<prompt theo bước>"

 worker (Claude, tạm thời, trong workspace factory riêng — A14):
   chạy flow task như hôm nay; ở cổng của người → omni-task escalate … → kết thúc lượt
   kết thúc bước ở: pr.opened · escalation.raised · prp.done · hết giờ

 omni-task (writer duy nhất, như 0.5.0) → events.jsonl → outbox
   ├─ observe partial → comment trạng thái trên issue (đã có ở 0.5.0)
   └─ escalation.raised → bot gửi Telegram: "GH-60 · E-2 · <một dòng> · <link>"  [Duyệt] [Bỏ]

 bot: người bấm → kiểm chat_id ∈ allowlist, nonce khớp E-2, chưa hết hạn, chưa resolve
      → omni-task resolve E-2 --answer approve --by telegram:<user_id> --msg <message_id>
      → sửa tin ("→ đã duyệt, ghi bởi bot") → gọi tick (chạy tiếp ngay nếu còn slot)
```

Không có session điều phối bằng LLM ở Phase 1: chọn issue, đếm slot, dọn session là việc tất định, làm bằng script
(rẻ, kiểm được bằng test). LLM chỉ làm việc cần LLM — trong worker.

### 5.1 Nguồn sự thật (bổ sung 0.5.0 §5.1)

| Câu hỏi | Nguồn sự thật |
|---|---|
| Task đang chờ người không, chờ gì | `escalation.raised` không có `escalation.resolved` cùng `id` trong nhật ký PRP |
| Người đã quyết gì | `escalation.resolved` (ghi bởi bot hoặc bởi lệnh trong session có người) — không phải tin Telegram, không phải comment GitHub |
| Session nào thuộc task nào | `session_id` trong nhật ký (đã có từ 0.5.0) + `--name factory-<ID>-<bước>` |
| Session đang làm gì | `~/.claude/jobs/<id>/state.json` (S7) — chỉ để dọn, không gate nào dựa vào |

Tin Telegram và comment GitHub là **hiển thị**; không bao giờ được đọc lại làm trạng thái (A8).

## 6. Thiết kế chi tiết

### 6.1 Workspace factory riêng (A14)

```
~/Workspace/omni-factory/            clone riêng, không dùng chung với checkout TL làm tay
  omnigem-web/                       node_modules riêng, .omni/ riêng, devPort riêng (3100)
  omnigem-api/                       (đọc anchor cho drift; không chạy server ở Phase 1)
  gem-digital-center-hub/            hubPath ../gem-digital-center-hub như hôm nay
~/.config/omni-factory/
  telegram.env                       TELEGRAM_BOT_TOKEN (chmod 600) — đã tạo
  config.json                        allowlist chat_id, giờ chạy, ngân sách (máy, không vào repo)
  factory.log                        log của tick/bot (xoay vòng)
```

`omnigem-web` trong workspace factory được trust một lần bằng tay (S1). Cấu hình repo (`.claude/omni-sdlc.json`) chỉ
thêm phần không phụ thuộc máy: `"factory": { "label": "factory:ready", "sizes": ["small"] }`.

### 6.2 Vòng đời session: mở, đóng, dọn

| Lúc | Việc | Ai làm |
|---|---|---|
| Mở | `claude --bg` với `--name factory-<ID>-<bước>`; ghi `session.started {claude_id, step}` | tick (qua `omni-task`) |
| Dừng bước | worker gọi lệnh kết thúc bước (`record-pr`, `escalate`, `close`) rồi trả lời một dòng và dừng | worker |
| Đóng | `state.json` là `done`/`blocked` **và** sự kiện cuối của PRP là mốc dừng bước (`pr.opened`, `escalation.raised`, `prp.done`, `gate.rejected`), hoặc state đứng yên > 5 phút | reaper (trong tick) |
| Quá giờ | chạy > `budgetMin` (mặc định 90) → đóng + `escalation.raised {kind: timeout}` | reaper |
| Kẹt | `state: blocked` > 10 phút (chờ prompt quyền mà auto mode không tự quyết) → đóng + `escalation.raised {kind: blocked, detail}` | reaper |
| Dọn | trước `claude stop`: chụp cây con (`pgrep -P` đệ quy) và PGID; sau đó `kill -TERM -<pgid>`, 3 s, `kill -KILL`; `claude rm <id>`; ghi `session.reaped {claude_id, children, reason}` | reaper |
| Dọn worktree | PR đã merge và `done` xong → `omni-task forget` (đã có) | worker bước `done` |

Session của người (không có tên `factory-…`) **không bao giờ** bị reaper đụng tới.

### 6.3 Cổng của người trong factory

Bảng dưới lấy đúng các cổng đã gặp ở GH-57 (issue small). "Tự động" = cổng mà nhãn `factory:ready` hoặc quyết định đã
có (0.5.0 §12.5) coi như người đã đồng ý trước.

| Cổng hôm nay (skill `task`) | Factory Phase 1 |
|---|---|
| Đề xuất size | Tự động theo luật của skill; ra **large** → `escalate {kind: size}`, dừng (Phase 2 mới làm large) |
| `start` assign issue | Tự động (nhãn = đồng ý trước) |
| Plan small trong `progress.md` | Tự động (hôm nay cũng không cần duyệt) |
| Finding của reviewer | Sửa mọi finding; finding worker muốn **bỏ qua** → `escalate {kind: review}` kèm lý do |
| Phân loại `decisions.md` | `required: false` → bỏ qua; `true` → `escalate {kind: sediment}` với lô đề xuất |
| Hub: đổi hành vi | Tự soạn **draft** PR hub (hub-scribe); validation của `scribe-dispatch` §3 báo sửa ngoài phạm vi (như BR-CAT-04) → `escalate {kind: hub-scope}` từng mục |
| Hub: không đổi hành vi | Tự động `hub --none "<lý do>"`; lý do nằm trong PR body để người review đọc |
| Push + mở PR | Tự động sau `check-open` (0.5.0 §12.5) |
| Merge | **Người** (A10) |
| CI đỏ trên PR | `escalate {kind: ci}` kèm tên job |
| Việc chặn bởi `deny` (DB, migrate, force push…) | Worker không làm; `escalate {kind: permission}` mô tả việc cần làm |
| `done`: mục DoD cần người (kiểm tay, api thật) | `escalate {kind: dod}` kèm checklist; đóng issue sau khi duyệt |
| Đóng issue | Tự động khi mọi AC đạt và không còn escalation mở |

Ở session có người (TL chạy tay), mọi cổng giữ nguyên như hôm nay; `omni-task resolve --by session --quote "<lời người>"`
ghi được quyết định vào cùng nhật ký để factory đọc.

### 6.4 Escalation: lệnh và sự kiện

```
omni-task escalate --kind <size|review|sediment|hub-scope|ci|permission|dod|timeout|blocked>
                   --summary "<một dòng, không secret, không PII>"
                   [--detail-file <md>]          # chỉ vào comment GitHub, không lên Telegram
                   [--options approve,reject]    # mặc định
  → escalation.raised {id: "E-<n>", kind, summary, options, nonce: <8 hex>, expiresAt: +72h, session_id}
  → in {"ok":true,"id":"E-3","seq":…}; worker kết thúc lượt

omni-task resolve E-<n> --answer <option> --by <telegram:<user_id>|session> [--quote "<lời người>"] [--msg <id>]
  → từ chối nếu: id không mở, hết hạn, option lạ, --by telegram mà nonce không khớp (bot truyền --nonce)
  → escalation.resolved {id, answer, by, msg, quote}

omni-task escalations [--open] [--json]      # cho tick, bot, status
```

Sự kiện mới: `session.started`, `session.reaped`, `notify.sent {id, channel: telegram, message_id}`. `escalation.*` và
`session.reaped {reason: timeout|blocked}` có `milestone: true` (lên comment trạng thái ở `partial`).

Worker chạy tiếp sau `resolve` nhận prompt "chạy tiếp GH-60; E-3 đã được duyệt: <answer>"; skill đọc `escalation.resolved`
trong nhật ký (không tin prompt) trước khi làm việc mà cổng đó giữ.

### 6.5 Bot Telegram

- Node, không phụ thuộc ngoài (chỉ `fetch`), một file trong plugin; chạy bằng launchd `KeepAlive` (không gọi `claude`).
- Gửi: đọc `omni-task escalations --open --json`, gửi tin cho escalation chưa có `notify.sent`; nội dung: ID task, link
  issue/PR, `E-<n>`, `kind`, `summary`, link comment GitHub; nút `callback_data = "<E-id>:<option>:<nonce>"` (≤ 64 byte).
- Nhận: long-poll `getUpdates` (30 s); chỉ nhận `callback_query`; `from.id` phải nằm trong allowlist (`config.json`);
  gọi `omni-task resolve … --nonce`; `answerCallbackQuery` best-effort (S12); sửa tin; ghi offset **sau** khi `resolve` trả
  `ok` (S12).
- Tin nhắn chữ của người: bot trả lời một câu cố định ("chỉ nhận nút") — Phase 1 không có LLM đọc Telegram.
- Báo cáo ngày (09:05): số task chạy, PR mở, escalation đang mở, lần reap vì timeout/blocked.

### 6.6 Quyền và an toàn của worker

- `--permission-mode auto`, model Sonnet (S9, S9b); `doctor` từ chối Haiku.
- `permissions.deny` trong settings của workspace factory: `Bash(gh pr merge*)`, `Bash(git push --force*)`,
  `Bash(git push -f*)`, `Bash(*prisma migrate*)`, `Bash(*prisma db*)`, `Bash(docker exec*)`, `Bash(launchctl*)`,
  `Bash(claude *)`, `Bash(rm -rf*)`.
- Hook `PreToolUse` khi `OMNI_FACTORY=1`: chặn `AskUserQuestion` với lời nhắc "dùng `omni-task escalate`"; giữ
  `protectedPaths`, merge-guard.
- Mọi lệnh `claude` của tick chạy qua `env -u ANTHROPIC_API_KEY`; `doctor` kiểm `claude auth status` có
  `subscriptionType` khác `null` (A15).
- Ngân sách: `budgetMin` mỗi bước (90), `dailyMax` bước mở mới mỗi ngày (3); gặp giới hạn gói ("You've hit your … limit")
  → `escalate {kind: usage}` và tick dừng mở worker tới giờ reset.

### 6.7 Quan sát

Factory chạy với `OMNI_OBSERVE=partial` (0.5.0 §6.5 cho phép ghi đè bằng env); repo vẫn mặc định `local`. Người xem tiến
độ ở comment trạng thái trên issue, tin Telegram, và `omni-factory status` (task đang chạy, hàng đợi, escalation mở,
session đã dọn hôm nay).

## 7. Danh sách file (plugin)

| File | Việc |
|---|---|
| `lib/escalation.mjs` | raise/resolve, nonce, hết hạn, đọc escalation mở từ nhật ký |
| `scripts/task-cli/escalate.mjs` | lệnh `escalate`, `resolve`, `escalations` |
| `lib/events.mjs` | thêm `session.started`, `session.reaped`, `notify.sent`; producer cho `escalation.*` |
| `lib/reaper.mjs` | đọc `claude agents --json` + `~/.claude/jobs/<id>/state.json`, chụp PGID, stop, kill, rm |
| `scripts/factory/tick.mjs` | reap → merged → resolved → intake → spawn |
| `scripts/factory/bot.mjs` | Telegram gửi/nhận (§6.5) |
| `bin/omni-factory` | `tick`, `bot`, `status`, `install`, `uninstall` |
| `templates/launchd/*.plist` | ba job (§5); `install` chép vào `~/Library/LaunchAgents` **sau khi người đồng ý** |
| `lib/doctor.mjs` | kiểm factory: API key, model, trust, allowlist, plist |
| `skills/task/SKILL.md`, `skills/implement/SKILL.md` | mục "Factory mode": bảng §6.3, không hỏi trong chat |
| `scripts/pre-tool-use.mjs` | chặn `AskUserQuestion` khi `OMNI_FACTORY=1` |
| `test/*` | §8 |

## 8. Kế hoạch test

- Logic thuần test trực tiếp: nonce/hết hạn/replay của `resolve`; chọn issue (nhãn, size, đang có người làm, thứ tự);
  đếm slot và ngân sách; quyết định reap từ (state, sự kiện cuối, thời gian) — bảng nhiều ca như `useFilter`.
- Reaper với tiến trình giả: cây `sh -c 'sleep 600 &'` ở process group riêng → sau reap không còn PID nào (tái hiện S8).
- Bot với server Telegram giả (HTTP local): callback sai `from.id`, sai nonce, hết hạn, lặp lại → không `resolve`; offset
  chỉ tiến sau `resolve` ok.
- `doctor`: có `ANTHROPIC_API_KEY` → cảnh báo; model Haiku → lỗi.
- Pilot (§9) là test đầu cuối duy nhất cần máy thật.

## 9. Phát hành

1. Plugin PR 0.6.0 (các file §7) → tag `v0.6.0`; web bump `ref`.
2. TL dựng workspace factory (Phụ lục A), trust thư mục, `omni-factory install`.
3. **Pilot 1 tuần**: gắn `factory:ready` cho 3 issue small đã có (#34 Hotline giữ chỗ, #35 landmark `<main>`, #44 băng ảnh
   hero). Đạt khi: 3 PR mở; ≤ 1 escalation mỗi issue ngoài `dod`; 0 tiến trình mồ côi sau mỗi reap; `claude auth status`
   của mọi worker là `max`; không lần nào session factory sống quá `budgetMin` + 15 phút.
4. Đo các điểm "chưa đo" ở §3 trong pilot; lệch → r2 của tài liệu này trước khi mở Phase 2.

## 10. Rủi ro

| Rủi ro | Giảm nhẹ |
|---|---|
| Auto mode chặn `git push`/`gh pr create` → worker kẹt | Pilot đo; reaper biến `blocked` thành escalation; allowlist tường minh trong settings factory |
| Worker đi sai nhưng tự tin (không có người xem từng bước) | Reviewer agent như hôm nay; PR luôn chờ người merge; thước đo 0.5.0 §12.6 |
| Mọi thứ mang tên TL trên GitHub | Nhãn `factory`, trailer commit `Factory-Run: <ID>/<bước>`, `actor` trong nhật ký; nâng lên GitHub App khi có người thứ hai |
| Hết giới hạn gói Max giữa ngày | `dailyMax`, `escalate {kind: usage}`, tick tạm dừng |
| Mac ngủ / tắt | launchd chạy khi máy thức; escalation không mất (S12); chấp nhận trễ |
| Token Telegram lộ | File chmod 600 ngoài repo; không in ra log; đổi token bằng @BotFather `/revoke` |
| Telegram là bên thứ ba | A13: chỉ tóm tắt một dòng + link; không code, không secret, không PII |

## 11. Ngoài phạm vi (hoãn có lý do, kèm điều kiện đưa lại)

| Thành phần | Đưa lại khi |
|---|---|
| Story large (research/plan, duyệt plan qua Telegram) | Pilot Phase 1 đạt §9.3 |
| Nhiều worker song song | Hàng đợi thường > 1 ngày; cần `--parallel` worktree + devPort riêng cho từng worker |
| VPS thay Mac | Mac ngủ làm trễ > 1 ngày nhiều lần trong pilot, hoặc có người thứ hai dùng factory |
| Danh tính GitHub riêng (App/bot user) | Có người thứ hai duyệt, hoặc cần phân biệt PR người/bot trên GitHub |
| Trả lời Telegram bằng chữ (LLM đọc) | Nút không đủ cho một loại escalation lặp lại ≥ 3 lần |
| Plugin kênh Telegram chính thức | Hết research preview và có relay prompt quyền không qua LLM |

## 12. Quyết định cần TL chốt

1. **Giờ nhận việc**: 09:00 thứ 2–6? (đề xuất) — hay khác.
2. **Ngân sách**: 1 worker cùng lúc, `budgetMin` 90, `dailyMax` 3 bước mở mới/ngày?
3. **Model worker**: Sonnet (đề xuất, S9) — hay Opus cho chất lượng, đổi lấy giới hạn gói.
4. **Workspace riêng** `~/Workspace/omni-factory/` (A14) — đồng ý clone thêm ba repo?
5. **Tự soạn draft PR hub** khi đổi hành vi (§6.3) — hay escalate trước khi soạn.
6. **Đóng issue tự động** khi mọi AC đạt và không còn escalation — hay luôn hỏi.
7. **Allowlist Telegram**: chỉ TL (`chat_id` của TL) ở Phase 1?
8. Xử lý `ANTHROPIC_API_KEY` trong launchctl: gỡ hẳn (`launchctl unsetenv`) hay chỉ `env -u` trong factory.

---

## Phụ lục A: Runbook một trang (nháp)

1. `mkdir -p ~/Workspace/omni-factory && cd $_` rồi clone `omnigem-web`, `omnigem-api`, `gem-digital-center-hub`;
   `cd omnigem-web && npm ci`.
2. Mở `claude` một lần trong `~/Workspace/omni-factory/omnigem-web`, chấp nhận trust, thoát.
3. Token bot đã ở `~/.config/omni-factory/telegram.env`; nhắn `/start` cho `@omni_gem_bot` (đã làm).
4. `omni-factory doctor` → sửa mọi dòng đỏ (API key, model, trust, allowlist).
5. `omni-factory install` → xem ba plist sẽ chép, đồng ý.
6. Gắn nhãn `factory:ready` cho một issue small. Sáng hôm sau: tin Telegram báo cáo ngày.
7. Có tin escalation → bấm nút. Có PR → review, merge trên GitHub như thường.
8. Dừng hẳn: `omni-factory uninstall` (gỡ plist, reap mọi session `factory-…`).

## Phụ lục B: Spike 2027-01-02 (đã chạy, đã dọn)

| # | Thử | Kết quả |
|---|---|---|
| S1 | `claude --bg --model haiku --name spike-pong` trong thư mục scratch | Từ chối: "Workspace not trusted"; trong `omnigem-web`: chạy, `state: done` sau ~6 s |
| S5 | `claude auth status` có/không `ANTHROPIC_API_KEY` | có → `apiKeySource: ANTHROPIC_API_KEY`, `subscriptionType: null`; không → `max` |
| S6 | Mở `--bg` từ Bash của một session | Chạy |
| S7 | `claude agents --json --all`, `~/.claude/jobs/<id>/state.json` | Đọc được `state`, `detail`, `sessionId`, `timeline.jsonl` |
| S8 | Session chạy `sleep 600` nền, rồi `claude stop` | Con sống tiếp (PPID 1, PGID riêng); reaper chụp PGID → 4/4 con bị dọn |
| S9 | `launchctl submit` → `claude --bg --model sonnet --permission-mode auto` chạy `date -u` | Chạy, gói Max, auto mode bật, `done`; job bị chạy lại 5 lần (S9c) |
| S9b | Haiku | "auto mode unavailable for this model" → manual |
| S10 | `--bg --resume <sessionId>` có cờ / không cờ | có cờ → bản sao; không cờ → đúng session, nhớ câu trả lời trước; nhận thông báo muộn của tiến trình đã kill |
| S11 | `claude --help` | có `--autocompact`, `setup-token` |
| S12 | Gửi tin có nút, TL bấm khi không có poller; poll sau ~80 s | Nhận được, đúng `chat_id`, nonce khớp, sửa tin được; `answerCallbackQuery`: "query is too old" |
