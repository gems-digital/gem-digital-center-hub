# omni-gem-sdlc 0.5.0 — PRP theo task, nhật ký sự kiện và chế độ quan sát

Trạng thái: **DỰ THẢO r3** — 2026-12-29 (r2: TL chốt §12; thêm §5.1 Nguồn sự thật, P6, A9; viết lại §6.6. r3: kết quả
spike Phụ lục B vào §3, §6.4, §6.5, §10, §11). Người quyết
định: Leonard (TL).
Phạm vi: lát đầu của hướng "harness tự động, quan sát được, người khác chạy được". Gồm S0 (ghi nhận trần tin cậy GitHub,
không code), S1 (hai cấp feat/task, `.omni/prp/<ID>/`, `execution-plan.yml`) và quan sát v0 (nhật ký sự kiện, outbox,
ba chế độ `local` / `partial` / `full`). Đã đọc với: plugin `origin/main@7a1433a` (= tag `v0.4.2`) · hub
`origin/main@76a524d` · web `origin/main@94167ea` · api `origin/main@963ed42`. Nền: thiết kế 0.1.0
(`2026-12-08-omni-gem-sdlc-design.md`, A1–A5), 0.4.0 (`2026-12-13-…-knowledge-lifecycle-design.md`, R1–R4), 0.4.1.

---

## 1. Ý định và lý do

Ba mục tiêu mới của TL: **tự động hoá** quy trình, **quan sát được** các lần chạy, và để **người khác chạy** omni-web mà
không cần TL đứng cạnh. **Người chạy** là bất kỳ thành viên nào của team mở harness trên máy của mình, bằng Claude Code và
`gh` của chính họ; TL cũng là một người chạy. Harness 0.4.x được viết cho một người chạy một session, nên có năm lỗ khi
đổi sang mục tiêu này:

| Lỗ | Hiện trạng | Hệ quả khi người khác chạy |
|---|---|---|
| Memory chỉ ở một máy | `.omni/tasks/<id>/` gitignored (`lib/task-store.mjs:54`) | TL không thấy teammate đang ở bước nào, kẹt ở đâu |
| Một feat chưa tách được thành nhiều task | Task = story; nhiều PR nằm trong `task.prs[]` của một task | Hai người không chia được một feat; plan một khối |
| Người và AI chung danh tính GitHub | Một `gh` token; README plugin đã ghi giới hạn này | "Người đã duyệt/merge" không chứng minh được |
| Không có branch protection | `gh api …/omnigem-web/branches/main/protection` → **403** ("Upgrade to GitHub Pro…"), kiểm 2026-12-29 | Không có check bắt buộc, không có review bắt buộc; merge-guard là heuristic (`lib/merge-guard.mjs` tự mô tả) |
| Cổng của người do LLM chuyển lời | `approve-plan` chạy sau khi model đọc chữ "duyệt" | Không phân biệt được người duyệt thật và lời chuyển sai |

TL chốt (r2): dùng `gh` của người chạy và không nâng gói GitHub. Hai dòng về danh tính và branch protection là **trần được
chấp nhận**, xử lý ở §6.6.

Hướng chọn sau một vòng nghiên cứu (5 hướng: code plugin, chuẩn spec hub, tài liệu Claude Code, prior art spec-driven,
prior art ledger/điều phối) và hai vòng phản biện: giữ **hướng** kiến trúc PRP mà TL đưa ra, nhưng chỉ cam kết lát nhỏ
nhất dùng được ngay; các phần nặng (biên nhận seq, MCP intent, EM là subagent) chỉ thêm khi có số liệu đòi.

## 2. Mục tiêu, không-mục-tiêu, phản-mục-tiêu

**Mục tiêu**
- P1. **Hai cấp**: feat ở hub (đặc tả business + solution, người duyệt như hôm nay); task ở `.omni/prp/<ID>/` (chi tiết
  implement). Một feat lớn = nhiều task, mỗi task một PRP.
- P2. **Plan theo hợp đồng**: danh sách task của feat (`covers`, `after`, repo) duyệt **một lần**; plan từng task là
  `execution-plan.yml` máy đọc được, bất biến theo version.
- P3. **Nhật ký sự kiện** append-only cho mỗi PRP, chỉ CLI ghi; view (`task.json`, board) dựng lại được từ nhật ký.
- P4. **Quan sát theo chế độ**: `local` (không gì rời máy), `partial` (một comment trạng thái trên issue của feat, sửa tại
  chỗ ở các mốc), `full` (thêm từng sự kiện và cấu hình OpenTelemetry). Chế độ **không** đổi gate.
- P5. **Runbook một trang** cho teammate (Phụ lục A) trước khi viết code; không viết được trong một trang = quá phức tạp.
- P6. **Code là nguồn sự thật của hiện trạng** (giữ nguyên R4 của 0.4.0): mọi thứ trong PRP — research, plan, nhật ký,
  view — là dữ liệu **quá trình**, không thứ nào là sự thật về việc hệ thống đang làm gì hay việc đã xong chưa. §5.1.

**Không phải mục tiêu (0.5.0)**: biên nhận seq giữa các agent; MCP server (intent, elicitation); EM là subagent hay
process; Monitor; dashboard; host OTel collector. Mỗi thứ có điều kiện đưa lại ở §11.

**Phản-mục-tiêu** — giữ A1–A5 (0.1.0) và R1–R4 (0.4.0). Thêm:
- A6. **Quan sát thành cổng**: sync hỏng (mất mạng, `gh` chưa auth, rate limit) làm một bước của task hỏng.
- A7. **Chế độ làm lỏng gate**: chạy `local` mà bỏ qua được cổng nào đó mà `full` có.
- A8. **Hai nơi cùng là sự thật**: nhật ký local và comment trên GitHub mâu thuẫn mà không có luật thắng.
- A9. **PRP thành nguồn sự thật**: plan, nhật ký hay view được đọc thay cho code, test, PR hay hub khi cần biết hệ thống
  đang làm gì hoặc task đã xong chưa.

## 3. Ràng buộc và sự thật đã kiểm

**Claude Code** (kiểm trên tài liệu chính thức 2026-12-28/29):
- Subagent spawn được subagent, tối đa 3 tầng; `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` (`code.claude.com/docs/en/sub-agents`).
  Plugin hiện không cấp tool `Agent` cho agent nào; đó là cấu hình, không phải giới hạn.
- Resume subagent theo ID **chỉ trong cùng session** (hoặc session được resume). Feat nhiều ngày không dựa vào resume được
  → mọi agent không giữ trạng thái; trạng thái nằm trong PRP.
- Hook (`hooks-reference`): `PreToolUse`/`PostToolUse` có `agent_id`, `agent_type` khi tool gọi từ trong subagent;
  `PostToolUse` trả `additionalContext`; `SubagentStop` exit 2 chặn subagent dừng; `PreToolUse` sửa input qua
  `updatedInput`; **không có** hook theo giờ.
- MCP elicitation chạy trong session interactive; `claude -p` thì server được yêu cầu huỷ.
- Telemetry OpenTelemetry: `CLAUDE_CODE_ENABLE_TELEMETRY=1`, metric `claude_code.cost.usage`, `claude_code.token.usage`,
  event `api_request`, `tool_result`, `tool_decision`; thuộc tính `session.id`, `user.email`; thêm thuộc tính qua
  `OTEL_RESOURCE_ATTRIBUTES` (đọc lúc khởi động process).
- **Đã thử thực tế** (spike, plugin branch `spike/0.5.0-platform`, `spikes/0.5.0/README.md`; Claude Code 2.1.282):
  - `PreToolUse` trên MCP tool gọi từ subagent có `agent_id`, `agent_type`; từ session chính thì không. `updatedInput` ghi
    đè tham số `actor` trước khi tới server; model không giả được qua tham số.
  - `PostToolUse` `additionalContext` tới model ở cả session chính lẫn subagent; model coi context không rõ nguồn là nghi
    vấn → thông điệp harness phải ghi nguồn.
  - `SubagentStop` exit 2 chặn được subagent dừng; subagent làm theo chỉ dẫn trong stderr; `stop_hook_active` đổi
    `false` → `true` sau lần chặn đầu.
  - Báo cáo cuối của subagent nói sai về chính quá trình của nó ("không bị chặn lần nào" trong khi log ghi hai lần chặn).
  - Một process MCP server dùng chung cho session chính và subagent; mỗi `tools/call` có `_meta["claudecode/toolUseId"]`.
  - Elicitation: interactive hiện form gốc (Accept / Decline, Esc = cancel), từ session chính lẫn subagent chạy nền; model
    bị chặn trong lúc form mở; headless trả `cancel` ngay. Tiêu đề form chỉ ghi tên server. Process nào gửi được phím vào
    terminal (ví dụ `tmux send-keys`) cũng trả lời được.

**Plugin** (`origin/main@7a1433a`):
- Đường dẫn task: `TASKS_DIR_SEGMENTS = ['.omni', 'tasks']` (`lib/task-store.mjs:54`); `createdWith` có từ 0.4.0
  (`:31`) — dùng để phân version khi chuyển.
- ID: `STORY_RE = /^us-([a-z])(\d+)([a-z]?)$/i` (`lib/task-id.mjs`) chưa có cấp task.
- `findTaskForBranch` khớp `prs[].branch` trước, rồi khớp segment `<slug>` hoặc `<slug>-…` (`lib/task-store.mjs:162-182`):
  có cả `US-B1` và `US-B1.1` thì branch `feat/us-b1-1-…` khớp nhầm `US-B1` (sắp xếp theo id). Phải sửa ở S1.
- Hub gate CI chấp nhận mọi URL `gem-digital-center-hub/pull/<n>`, kể cả PR draft (`templates/hub-gate.yml:23`).
- Fingerprint của Stop hook hash theo `path:mtime:size` và nằm ở `.omni/last-verify.json` (`lib/changes.mjs`,
  `scripts/stop.mjs`) — không dùng làm bằng chứng.

**Hub**: chuẩn spec đã coi `impact.md`, `solution.md`, `ui.md` là tài liệu quá trình và rút sau khi ship
(`omni-web/specs/_templates/README.md`); có sáu chỗ trong plugin đọc `impact.md` (DoR, spec-check, ac-coverage, ui-check,
mục Quyền, chữ ký TL) — tách impact phải giữ phần các lệnh này đọc.

## 4. Các cách đã cân nhắc

| Cách | Bỏ vì |
|---|---|
| Dựng đủ mô hình PRP ngay: MCP 9 nhóm tool, EM LLM, biên nhận seq, monitor | Phạm vi quá lớn so với quy mô team (hub có 4 spec, web 20 PR merge, 6 là nâng harness); chưa kiểm chứng; A1 |
| Giữ nguyên 0.4.x, thêm sub-issue GitHub cho mỗi task | Thêm một nguồn trạng thái dễ lệch (A8); không giải quyết quan sát lẫn cổng của người |
| Spec feat chuyển hẳn vào PRP | TL bác: spec business phải viết trước, PO/SA duyệt ở hub |
| **Chọn**: hai cấp + `.omni/prp` + nhật ký sự kiện + ba chế độ quan sát; phần nặng theo điều kiện kích hoạt | — |

## 5. Kiến trúc

Hai trục độc lập:

```
Trục năng lực (theo version plugin, không có công tắc) — giống nhau ở mọi chế độ:
  agent → omni-task (CLI, writer duy nhất) → events.jsonl → view (task.json, board) → gate (đọc remote: PR, CI, hub)

Trục quan sát (cấu hình `observe`):
  events.jsonl ─▶ outbox.jsonl ──[local]──▶ (không gửi)
                              ├─[partial]─▶ comment trạng thái trên issue của feat (sửa tại chỗ)
                              └─[full]────▶ + từng sự kiện; + hướng dẫn OTel, join theo session.id
```

Luật thắng (A8): **remote thắng cho sự thật** (PR merged, check-run, hub merge commit); **nhật ký thắng cho tiến trình
local**; comment trạng thái chỉ để hiển thị, không bao giờ được đọc lại làm trạng thái.

### 5.1 Nguồn sự thật

| Câu hỏi | Nguồn sự thật | PRP đóng vai gì |
|---|---|---|
| Hệ thống đang làm gì | **Code và test** trên `origin/<default>` của web/api | `research.md` đọc code, ghi `repo:path:symbol`; không chép nội dung code |
| Feat nên làm gì | Spec đã duyệt ở hub, đọc ở `hubSha` | Trỏ tới spec; không sao chép rule |
| Tri thức đã ship | F-doc, `business-rules.md` ở hub — bản thân chúng phải khớp code (`drift`) | Bước nén đưa vào hub qua PR, đối chiếu lại với code |
| Task đã xong chưa | PR đã merge, check-run trên sha merge, test mang AC-ID **trong code** ở sha đó | Nhật ký ghi sự kiện kèm sha/URL làm con trỏ; không phải bằng chứng |
| Task đang ở bước nào | Nhật ký `events.jsonl` của PRP | Phần duy nhất PRP là nguồn |

Luật xung đột: plan hay research lệch code → **code thắng**; plan ghi `plan.changed`, hoặc `escalation.raised` nếu lệch
vượt phạm vi đã duyệt. View lệch nhật ký → dựng lại view. Nhật ký lệch remote (PR, CI) → remote thắng; `done` ghi lại.

Ở chế độ `local`, toàn bộ PRP (plan, nhật ký, view) nằm trên máy người chạy. Code vẫn ở git như mọi ngày: chế độ quan sát
chỉ quyết định dữ liệu **quá trình** có rời máy hay không, không đụng tới code hay hub.

## 6. Thiết kế chi tiết

### 6.1 Hai cấp feat/task và ID

- **Feat** = story large ở hub (`US-B1`), giữ nguyên spec folder, DoR, amend. Ở 0.5.0, `impact.md` **giữ ở hub** cấp
  blast radius (hạng mục, T/S/X, rủi ro, "Đã kiểm, không đụng", Phụ thuộc) và thêm cột **Task**; cột `repo:path:symbol`
  chi tiết chuyển sang `research.md` của từng PRP, chỉ ghi phần chênh so với impact. Chỉnh template ở một PR hub riêng.
- **Task** = một PR merge được, trong một repo, phủ các AC-ID nêu tên. Feat đổi contract = hai task nối bằng `after`.
- **ID**: `US-<AREA><NUM>[<suffix>].<n>` cho task của story (`US-B1.1`, `US-B1.2`); `GH-<n>` và `chore-<slug>` vẫn là
  một task, không có cấp feat. Slug branch: `us-b1.1` → `us-b1-1`. Sửa `findTaskForBranch`: khớp `prs[].branch` → khớp
  **chính xác** slug dài nhất → mới tới prefix.
- `taskIdPattern` của web/api cập nhật cho đuôi `.<n>` (cùng PR nâng `ref`).

### 6.2 Thư mục PRP

```
.omni/prp/
  US-B1/                 # cấp feat (chỉ có khi feat có > 1 task)
    feat.yml             # danh sách task đã duyệt (6.3)
    events.jsonl
  US-B1.1/               # một task
    task.json            # view, dựng lại được từ events.jsonl
    execution-plan.yml
    research.md
    decisions.md         # giữ cho sediment tới khi 6.4 thay được
    events.jsonl
    outbox.jsonl
```

- Chuyển: task tạo bằng ≥ 0.5.0 nằm ở `.omni/prp/`; task cũ (`createdWith` < 0.5.0 hoặc không có) chạy tiếp ở
  `.omni/tasks/` tới khi xong. `listTasks` đọc cả hai trong suốt 0.5.x; 0.6.0 bỏ đường cũ.
- `.omni/prp/**/events.jsonl` và `outbox.jsonl` vào `protectedPaths` mặc định — chỉ chống nhầm lẫn (`bashWriteTarget`
  không thấy `node -e`, `python`).

### 6.3 `feat.yml` và `execution-plan.yml`

```yaml
# .omni/prp/US-B1/feat.yml
feat: US-B1
spec: { path: omni-web/specs/US-B1-…, hubSha: 1a2b3c4 }
version: 1
tasks:
  - { id: US-B1.1, repo: api, covers: [AC-B1-01, AC-B1-02], after: [] }
  - { id: US-B1.2, repo: web, covers: [AC-B1-03], after: [US-B1.1] }
approved: { by: Leonard, at: 2026-12-29T10:00:00+07:00, quote: "duyệt" }
```

```yaml
# .omni/prp/US-B1.1/execution-plan.yml
task: US-B1.1
feat: US-B1
version: 1
covers: [AC-B1-01, AC-B1-02]
files: [api:src/modules/content/catalog/products/dto/…, …]
steps: [ … ]
tests: [ { ac: AC-B1-01, file: …, name: "AC-B1-01: …", type: unit } ]
contract: none | "<tóm tắt contract-check>"
hub: behaviour-change | "Không đổi hành vi: …"
risks: [ … ]
```

- `approve-plan --feat US-B1` duyệt `feat.yml` một lần: hợp các `covers` phải bằng tập AC của spec (`ac-coverage` đã
  có scanner); `after` không có vòng.
- Plan từng task **không cần duyệt lại** khi `covers` và `files` nằm trong phạm vi `feat.yml`; đổi `covers`, thêm repo,
  hay `files` vượt blast radius ở hub → `version+1`, duyệt lại.
- Spec amend ở hub làm mọi plan trích AC bị đổi thành `stale` (vá lỗ hiện tại: amend không reset `planApprovedAt`).
- `check-open` thêm một kiểm: test mang AC-ID cho mọi AC trong `covers` có ở HEAD. Ghi rõ đây là **truy vết, không phải
  bằng chứng độ phủ** (`it('AC-B1-01', () => {})` vẫn qua) — người review vẫn đọc diff test.

### 6.4 Nhật ký sự kiện

Mỗi lệnh `omni-task` đổi trạng thái append một dòng; không agent nào ghi trực tiếp.

```json
{"v":1,"seq":7,"ts":"2026-12-29T10:12:03+07:00","prp":"US-B1.1","type":"pr.opened",
 "actor":"main","session_id":"…","data":{"url":"…/pull/61","branch":"feat/us-b1-1-dto"},"milestone":true}
```

- `seq` = số thứ tự dòng, để tham chiếu và để view biết đã dựng tới đâu. **Chưa** có nghĩa biên nhận giữa agent (§11).
- `actor` do hook ghi, không do lệnh tự khai: `PreToolUse` trên Bash, với lệnh bắt đầu bằng `omni-task`, dùng
  `updatedInput` thêm tiền tố `OMNI_ACTOR=<agent_type|main>` (cùng cơ chế đã đạt ở spike B3 với MCP tool; với Bash cần
  một lần thử khi làm). Vẫn chỉ chống nhầm lẫn; không gate nào dựa vào `actor`.
- Báo cáo của agent không bao giờ là nguồn của một sự kiện (spike B2: subagent báo sai về chính quá trình của nó).
- Loại sự kiện 0.5.0 (12): `prp.started`, `feat.planned`, `plan.approved`, `plan.changed`, `plan.stale`, `pr.branch`,
  `pr.opened`, `review.result`, `hub.decided`, `gate.rejected`, `escalation.raised`, `prp.done`. Bốn loại có
  `milestone: true` mặc định: `prp.started`, `plan.approved`, `pr.opened`, `prp.done`; cộng `escalation.*` và
  `gate.rejected`.
- `task.json` thành view: `omni-task rebuild <ID>` dựng lại từ nhật ký và so với file hiện có (lệch → cảnh báo). Ghi vẫn
  qua `writeTask` (tmp + rename) như hôm nay.
- Không hash-chain, không `expect_seq`, không upcaster ở 0.5.0: một writer, một máy.

### 6.5 Chế độ quan sát

```json
// .claude/omni-sdlc.json
{ "observe": "local" }   // mặc định; "partial" | "full" khi cần
```

- Mặc định khi không khai báo: `local` (TL chốt r2); web/api không cần khai báo. Người chạy ghi đè bằng env
  `OMNI_OBSERVE=local|partial|full`.
- **Outbox**: sự kiện cần gửi (theo chế độ) được chép vào `outbox.jsonl`. Gửi ở các lúc vốn đã gọi GitHub (`start` claim
  issue, `open` mở PR, `done` đóng issue) và ở SessionStart nếu outbox không rỗng. Gửi xong ghi `sync.ok {upTo: seq}`;
  lỗi ghi `sync.failed {reason}` và **không bao giờ** trả exit 1 cho lệnh chính (A6).
- **`partial`**: một comment trên issue theo dõi của feat (story issue mà `task start` đã tạo/claim), mở đầu bằng marker
  `<!-- omni-status:US-B1 -->`, CLI tìm và **sửa tại chỗ**:

  ```
  <!-- omni-status:US-B1 v1 -->
  | Task | Repo | Trạng thái | PR | Người chạy | Cập nhật |
  | US-B1.1 | api | pr.opened | #61 | leonard | 2026-12-29 10:12 |
  | US-B1.2 | web | chờ US-B1.1 | — | — | — |
  Escalation mở: không
  ```

  Comment khác không có marker là của người, CLI không đọc.
- **`full`**: thêm một dòng cho mỗi sự kiện vào cùng comment (giới hạn 50 dòng gần nhất, còn lại gộp), và `omni-task doctor` (lệnh mới, §7) in
  mẫu env OTel cho người chạy. `OTEL_RESOURCE_ATTRIBUTES` đọc lúc khởi động nên không gắn được PRP theo từng lúc; nối OTel với
  nhật ký bằng `session_id` mà nhật ký đã ghi.
- `omni-task status` hiện số dòng outbox chưa gửi và lần sync cuối.
- Mọi thông điệp harness chèn vào context (`additionalContext`, `systemMessage`, stderr của hook) bắt đầu bằng
  `omni-gem-sdlc:` và nói rõ việc cần làm (spike B1: model bỏ qua context không rõ nguồn).

### 6.6 Trần tin cậy GitHub (S0 — TL chốt r2: chấp nhận, không code)

- Harness dùng `gh` của người chạy cho mọi lệnh GitHub; không có danh tính riêng cho AI. Hệ quả: tác giả PR, người review,
  người merge trên GitHub **không** phân biệt được người với agent. **Không gate nào dựa vào metadata tác giả hay người
  duyệt trên GitHub.**
- Không có branch protection (repo private, gói miễn phí). GitHub không chặn merge khi CI đỏ. Bù bằng **phát hiện, không
  chặn**: `done` đọc check-run trên sha merge; CI đỏ hoặc thiếu → ghi `gate.rejected {reason: ci-red-on-merge}`, không
  đóng PRP, báo người chạy.
- Cổng của người (duyệt `feat.yml`, plan vượt phạm vi, quyết escalation) vẫn trong session như hôm nay. Elicitation (§11)
  là cách nâng cấp duy nhất không cần đổi gì ở GitHub.
- Merge-guard giữ nguyên; README đổi mô tả từ "hàng rào" thành "chống nhầm lẫn". Merge vẫn là việc của người (§6.7).

### 6.7 Skill và agent

- `task`: `start <US-ID>` cho feat > 1 task sinh `feat.yml` nháp từ research; `start <US-ID>.<n>` mở PRP task.
- `plan`: viết `execution-plan.yml` thay `plan.md` (render markdown để người đọc); `approve-plan` theo 6.3.
- `research`: thêm phần "Chênh so với impact" (repo:path:symbol).
- `implement`, `done`: không đổi luồng; mọi lệnh ghi sự kiện qua CLI.
- `open` (TL chốt r2): `check-open` qua thì **tự push và `gh pr create`**, không hỏi lại; vẫn in title, base, body vào
  session và ghi `pr.opened`. Skill `task` sửa luật "hỏi trước khi chạm GitHub" cho đúng ngoại lệ này. **Merge vẫn là
  của người**: merge-guard giữ nguyên.
- Không agent mới. `frontend-dev`/`backend-dev` không được cấp tool `Agent` ở 0.5.0.

## 7. Danh sách file (plugin)

| File | Đổi |
|---|---|
| `lib/task-store.mjs` | thêm gốc `.omni/prp`, đọc cả hai gốc, `findTaskForBranch` khớp chính xác trước |
| `lib/task-id.mjs` | cấp task `.<n>`, slug `us-b1-1` |
| `lib/config.mjs` | `observe`, `protectedPaths` mặc định thêm `.omni/prp/**/events.jsonl`, `outbox.jsonl` |
| `lib/events.mjs` (mới) | append có lock, đọc, `rebuild` |
| `lib/outbox.mjs` (mới) | chọn sự kiện theo chế độ, flush, idempotent theo `upTo` |
| `lib/status-comment.mjs` (mới) | tìm/sửa comment có marker qua `gh api` |
| `lib/plan-yml.mjs` (mới) | parse/validate `feat.yml`, `execution-plan.yml`; union `covers`; vòng `after` |
| `lib/trace.mjs` | `ac-coverage` theo `covers` của một task |
| `scripts/task-cli/pr.mjs` | `check-open` thêm kiểm covers |
| `scripts/task-cli.mjs`, `scripts/task-cli/lifecycle.mjs`, `start.mjs` | lệnh `rebuild`, `approve-plan --feat`, `status` hiện outbox; mọi lệnh đổi trạng thái ghi sự kiện |
| `lib/doctor.mjs`, lệnh mới `omni-task doctor` | hôm nay doctor chỉ chạy ở SessionStart; thêm lệnh chạy tay: `gh auth`, Node 22, chế độ quan sát, mẫu env OTel ở `full` |
| `scripts/session-start.mjs` | flush outbox nếu có; liệt kê PRP |
| `scripts/task-cli/lifecycle.mjs` (`done`) | đọc check-run trên sha merge; CI đỏ/thiếu → `gate.rejected`, không đóng PRP (§6.6) |
| lệnh mới `omni-task stats` | đếm thước đo từ nhật ký local (§12.6) — chỉ làm nếu TL giữ §12.6 |
| `skills/task|plan|research/SKILL.md` | theo 6.7 |
| `templates/` | mẫu `feat.yml`, `execution-plan.yml` |
| `README.md`, `CHANGELOG.md` | chế độ quan sát, trần tin cậy, runbook |

## 8. Kế hoạch test

- `task-id`: `US-B1.1` hợp lệ, `US-B1.` và `US-B1.0` không; slug; ID cũ không đổi.
- `findTaskForBranch`: có `US-B1` và `US-B1.1`, branch `feat/us-b1-1-x` → `US-B1.1`; branch `feat/us-b1-x` → `US-B1`.
- `events`: append song song hai process giữ thứ tự và không mất dòng; `rebuild` ra `task.json` bằng file hiện có trên
  một kịch bản start → plan → open → done.
- `outbox`: `local` không gửi; `partial` chỉ milestone; flush lặp lại không tạo comment thứ hai; `gh` lỗi → lệnh chính
  vẫn exit 0, có `sync.failed`.
- `plan-yml`: union `covers` thiếu/thừa AC; vòng `after`; `files` vượt blast radius → cần `version+1`.
- `done`: PR merge với check-run đỏ hoặc thiếu → `gate.rejected`, PRP không đóng; check-run xanh → đóng như hôm nay.
- `open`: `check-open` qua → push và mở PR không hỏi; `check-open` trượt → không push.
- Tương thích: task tạo bằng 0.4.2 vẫn `resume`, `open`, `done` được trong 0.5.0.

## 9. Phát hành

1. PR hub này (design) → TL duyệt.
2. PR hub chỉnh template `impact.md` (cột Task, chuyển cột code-level) — trước khi có feat nào dùng 0.5.0.
3. Plugin: một PR mỗi khối (ID + store; events; outbox + chế độ; plan-yml + skill), tag `v0.5.0`.
4. web/api: PR nâng `ref`, `taskIdPattern` (chế độ quan sát để mặc định `local`). Không chạy `hub-update` ở giữa (bài học 0.4.0).

## 10. Rủi ro

| Rủi ro | Giảm |
|---|---|
| Harness lớn nhanh hơn sản phẩm | Chỉ cam kết S0, S1, quan sát v0; §11 có điều kiện; đo ở §12 |
| Đổi ID chạm nhiều chỗ (`normalize`, `findTaskForBranch`, `id-check`, pin-marks, trailer `Refs`) | Test 8 trước; ID cũ không đổi |
| Comment trạng thái bị người sửa tay | Marker + CLI ghi đè toàn bộ thân comment mỗi lần; không đọc lại làm trạng thái |
| Teammate không dùng plugin | Runbook một trang; `doctor`; đo "teammate xong một feat không hỏi TL" |
| Duyệt `feat.yml` một lần quá lỏng | Ngưỡng duyệt lại ở 6.3; `plan.changed` vào sediment |
| Agent tin báo cáo của subagent | Spike B2 cho thấy báo cáo sai cả về quá trình; skill ghi luật "đọc nhật ký và remote, không đọc báo cáo" |

## 11. Ngoài phạm vi (hoãn có lý do, kèm điều kiện đưa lại)

| Thành phần | Đưa lại khi |
|---|---|
| Biên nhận seq giữa agent (`expect_seq`, idempotency key, hash-chain) | Có hai agent cùng ghi trạng thái một PRP (EM subagent) |
| MCP server: elicitation cho cổng của người | **Spike B1 đạt** → bản 0.6.0, chỉ tool `ask_human_gate`. Yêu cầu: câu hỏi ghi task và vai; chỉ `accept` là duyệt, `decline`/`cancel` là không (fail closed); guard `PreToolUse` từ chối `tmux send-keys`, `osascript … keystroke`, `expect` nhắm vào terminal |
| MCP server: `emit_intent`, `get` | CLI qua Bash không còn đủ (cần actor đáng tin hơn, hoặc tool schema giúp agent ít sai hơn) |
| EM là subagent nền | Pilot có hai task độc lập phải chờ nhau, hoặc coordinator bị kẹt không trả lời được người trong lúc điều phối |
| Monitor | Không có hook theo giờ; chỉ làm dạng kiểm theo sự kiện khi có ca kẹt thật được ghi |
| Dashboard TL, host OTel collector | `partial` không đủ trả lời "ai kẹt, tốn bao nhiêu" sau 3 feat |
| Gate `SubagentStop` exit 2 cho worker | **Spike B2 đạt**. Đưa vào khi agent dev được giao việc qua subagent thường xuyên (hôm nay session chính tự implement là chính) |

## 12. Quyết định (TL chốt r2, 2026-12-29)

1. **Người chạy**: thành viên team, máy riêng, Claude Code và `gh` của chính họ (§1).
2. **Danh tính GitHub cho AI**: không có; dùng `gh` của người chạy. Hệ quả ở §6.6.
3. **GitHub Pro/Team**: không nâng; không có branch protection. Hệ quả ở §6.6.
4. **Chế độ quan sát mặc định**: `local`.
5. **Tự động**: agent tự push và mở PR sau `check-open`; merge vẫn là của người.
6. **Thước đo** — *đề xuất, chờ TL*: bốn con số để TL quyết có làm tiếp các phần ở §11 hay không. Đếm từ nhật ký local bằng
   lệnh `omni-task stats` (chạy trên máy người chạy, không gửi đi đâu ở chế độ `local`):
   - số lần người phải can thiệp mỗi task (sự kiện cổng của người, `escalation.raised`);
   - số task đi từ `plan.approved` tới `pr.opened` không có `plan.changed`;
   - số lần cổng từ chối (`gate.rejected`) và lý do;
   - thời gian từ `prp.started` tới `prp.done`.

   Token và chi phí chỉ có khi người chạy bật OTel (`full`). Nếu TL không cần thước đo, bỏ `omni-task stats` khỏi 0.5.0.

---

## Phụ lục A: Runbook một trang cho teammate (nháp)

> Bạn chạy một feat của omni-web. Bạn chỉ làm ở các ô **[Bạn]**; phần còn lại agent làm.

1. **Cài**: mở repo `omnigem-web`, `claude`. Plugin tự bật theo `.claude/settings.json`. Chạy `omni-task doctor` một lần
   (lệnh mới ở 0.5.0: kiểm `gh auth`, Node 22, chế độ quan sát).
2. **Nhận feat**: feat đã có spec duyệt ở hub (`INDEX.md` ghi "đã duyệt"). Gõ `/omni-gem-sdlc:task start US-B1`.
   Agent đọc spec, research code, đề xuất danh sách task. **[Bạn]** đọc danh sách (task nào, repo nào, phủ AC nào) → "duyệt"
   hoặc sửa.
3. **Làm một task**: `/omni-gem-sdlc:task start US-B1.1`. Agent viết plan; nếu plan vượt phạm vi đã duyệt, agent hỏi lại
   **[Bạn]**. Agent implement, chạy test, review; qua `check-open` thì tự push và mở PR.
4. **Review và merge**: **[Bạn]** hoặc reviewer đọc PR (nhất là diff test) và merge trên GitHub.
5. **Task tiếp**: mở session mới hoặc gõ `/omni-gem-sdlc:task resume`. Agent đọc trạng thái từ PRP, không cần lịch sử chat.
6. **Kẹt?** Agent dừng và nói rõ vì sao (cổng nào, cần ai). Escalation hiện trên issue của feat nếu chế độ là `partial`.
   Không sửa file trong `.omni/prp/` bằng tay.
7. **Xong feat**: task cuối xong → agent soạn PR hub as-built (bước nén). **[Bạn]** hoặc TL review và merge.

Chế độ quan sát: `local` (mặc định) không gửi gì, mọi thứ nằm trong `.omni/prp/` trên máy bạn; `partial` cập nhật một
comment trạng thái trên issue của feat;
`full` dùng khi TL nhờ điều tra. Đổi bằng `OMNI_OBSERVE=…`.

## Phụ lục B: Spike (đã chạy 2026-12-29)

Chi tiết, lệnh chạy lại và log mẫu: plugin branch `spike/0.5.0-platform`, `spikes/0.5.0/README.md`.

| Spike | Kết quả | Hệ quả |
|---|---|---|
| B1. Elicitation | Đạt. Form gốc ở interactive, từ session chính lẫn subagent; headless trả `cancel` | 0.6.0 `ask_human_gate` theo §11 |
| B2. `SubagentStop` exit 2 | Đạt. Chặn được, subagent làm theo chỉ dẫn, `stop_hook_active` giới hạn được vòng | §11; báo cáo agent không phải nguồn sự kiện (§6.4) |
| B3. `PreToolUse` `updatedInput` + `agent_type` | Đạt với MCP tool. `PostToolUse` `additionalContext` tới được model | Ghi actor ở §6.4; thông điệp có nguồn ở §6.5 |
