# omni-gem-sdlc — Thiết kế harness phát triển cho Omni Gem

Trạng thái: **DỰ THẢO** — 2026-12-08. Người quyết định: Leonard (tech lead).
Phạm vi đợt 1: `omnigem-web`. Đợt 2: `omnigem-api`.

---

## 1. Ý định và lý do

Các harness dùng chung (ECC, GSD, gstack, OMC, superpowers) chồng lên nhau và ra chỉ
thị mâu thuẫn — có lúc bắt agent gọi những agent không còn tồn tại. Khi dự án lớn
lên, nhiều thứ phải may đo riêng cho Omni Gem, và team cần **biết chính xác** agent
đang có tools/skills/hooks nào khi làm việc trên Omni.

`omni-gem-sdlc` là **lớp quy trình duy nhất** trong các repo Omni: một Claude Code
plugin ở repo riêng, mỗi repo sản phẩm cắm vào qua `.claude/settings.json`. Mọi thành
viên team (và mọi session agent) có cùng một môi trường.

Mô hình làm việc dựa trên ba lớp:

| Lớp | Chứa gì | Sống ở đâu |
|---|---|---|
| **Tri thức** | Nghiệp vụ, hành vi tính năng *đang chạy thật* (vd: "search danh sách ngọc đang dùng `LIKE`, chưa full-text"), lý do, quyết định | Hub `gem-digital-center-hub` — nguồn sự thật, nằm ngoài repo code |
| **Quy trình** | Mỗi lần làm việc agent đi đúng một quy trình: hiểu tính năng cũ → quyết định test → code → kiểm chứng → cập nhật tri thức | Plugin `omni-gem-sdlc` |
| **Repo** | Code + quy ước code (`AGENTS.md`) + cấu hình harness cho repo đó | Từng repo sản phẩm |

Agent là **stateless**. Memory của Claude Code (`~/.claude/...`) là của một máy, trộn
nhiều dự án, nên **không** được coi là nguồn tri thức. Mỗi session đóng vai **một lập
trình viên** làm một task; nhiều session có thể chạy song song.

## 2. Mục tiêu, không-mục-tiêu, phản-mục-tiêu

**Mục tiêu**
- G1. Một session mới, không có lịch sử, nhận task `US-xx`/bug và tự tìm được đúng tri
  thức (story, AC, DoD, ADR, hành vi hiện tại, DTO liên quan) mà không ai phải dán vào.
- G2. Agent quyết định đúng **loại test** cần thêm/sửa (unit / component / e2e) theo quy
  ước của repo, và ghi quyết định đó trong plan.
- G3. Lỗi lint/typecheck/test liên quan bị chặn **ngay trong session**, trước khi mở PR.
- G4. Tri thức hub không bị cũ: task làm đổi hành vi tính năng chỉ "xong" khi hub đã được
  cập nhật (PR riêng vào hub, có người review).
- G5. Task lớn có điểm duyệt của con người ở **plan**, không phải ở diff 1.000 dòng.
- G6. Có thể chạy nhiều task song song, mỗi task cô lập, không giẫm chân nhau.
- G7. Một session bị ngắt có thể được session khác tiếp tục đúng chỗ, nhờ memory theo task.

**Không phải mục tiêu (đợt 1)**
- Sinh Zod schema của web từ OpenAPI của api (để đợt 3; đợt 1 chỉ *kiểm tra* lệch contract).
- Hạ tầng e2e cho web (Playwright chưa có trong repo; việc cài là một task sản phẩm riêng).
- CI kiểm tra "tri thức hub bị cũ" (đợt 3).
- Điều phối nhiều agent tự động (agent teams, orchestrator). Mỗi session do một người mở.
- Hỗ trợ các repo ngoài Omni.

**Phản-mục-tiêu** — coi là thất bại dù chạy được:
- A1. Nghi thức nặng: bug nhỏ cũng phải sinh research/plan/spec dài (lỗi kinh điển của
  Spec Kit/BMAD/Kiro: ~2.500 dòng markdown mỗi tính năng).
- A2. Chỉ thị phình to: `AGENTS.md`/skill dài dần, chữ IN HOA "MUST" khắp nơi.
- A3. Hook ồn: hook in hàng trăm dòng khi pass, làm ngập context.
- A4. Agent tự sinh tài liệu tri thức không qua người duyệt (nghiên cứu ETH 02/2026: file
  context do LLM viết làm giảm tỉ lệ thành công và tăng ~20% chi phí).
- A5. Harness phụ thuộc thứ chỉ có trên máy một người (OMC, superpowers, rtk…).

## 3. Ràng buộc

- **Team dùng chung**: chỉ được phụ thuộc vào `claude`, `git`, `gh` (đã `gh auth login`),
  `node` 22, `npm`. Script viết bằng Node (ESM), không thêm binary.
- **Bố cục workspace cố định**: mọi người clone các repo nằm cạnh nhau:
  ```
  omni-gems/
  ├── gem-digital-center-hub/   # hub tri thức
  ├── omnigem-web/
  ├── omnigem-api/
  └── omni-gem-sdlc/            # chỉ cần nếu sửa plugin
  ```
- **Giới hạn của Claude Code** (đã tra tài liệu, builder cần xác minh lại khi dựng):
  - Repo tắt được plugin cấp user qua `enabledPlugins: {"<id>": false}`, kể cả plugin sync
    từ claude.ai.
  - Repo **không** loại được `~/.claude/CLAUDE.md`, **không** tắt được hook cấp user.
  - Plugin **không** tắt được plugin khác, **không** mang theo `settings.json`/permissions.
  - Chặn skill bằng `permissions.deny: ["Skill(<name>)"]`.
- **Stack**: web = Next.js 16 (khác dữ liệu huấn luyện; phải đọc `node_modules/next/dist/docs/`),
  React 19, Zod 4, Vitest + RTL + jsdom, ESLint, **không có prettier**. api = NestJS 12,
  Prisma **6.19** (migration theo timestamp), Zod 4, Vitest, oxlint, prettier, chưa có CI.
- **Quy ước sẵn có phải tôn trọng**: `omnigem-web/AGENTS.md` (testing conventions; block
  Next.js do `next dev` tự sinh), `docs/decisions.md` (index + pointer, không chép),
  commit `<type>: <mô tả> (US-xx)`, branch `feat|fix|perf|chore/us-xx-<slug>`, CI 3 cổng
  lint/typecheck/test, DoD theo lát trong `omni-web/tasks/epic-a-task-breakdown.md` §1.

## 4. Các cách đã cân nhắc

| | Cách | Được | Mất | Kết luận |
|---|---|---|---|---|
| **A** | Plugin mỏng + hub nạp qua `INDEX.md` luôn-nạp; script Node | Ít bảo trì; index luôn-nạp cho kết quả tốt hơn để agent tự tra (Vercel 01/2026: 100% vs 53%); script ổn định hơn MCP | Cần bố cục workspace cố định | **Chọn** |
| B | Plugin + MCP server `omni-knowledge` | API tra cứu rõ, không phụ thuộc đường dẫn, dùng được từ claude.ai | Thêm một service phải vận hành; agent tự quyết khi nào tra → hay quên | Không chọn |
| C | Fork framework có sẵn (HumanLayer, Spec Kit) | Có khung ngay | Kéo theo nghi thức và quy ước của họ — đúng thứ vừa dọn | Không chọn; **mượn ý tưởng** HumanLayer vào A |

Ý tưởng mượn từ HumanLayer ("Advanced Context Engineering for Coding Agents"):
**Research → Plan → Implement**, mỗi bước bàn giao qua file; con người duyệt ở **plan**
(điểm đòn bẩy cao nhất); subagent làm "tường lửa context" cho việc tìm kiếm ồn ào.
Áp dụng **có điều kiện theo cỡ task** (§6.2) để tránh A1.

## 5. Kiến trúc tổng thể

```
gems-digital/omni-gem-sdlc  (repo plugin + marketplace)
        │  cài qua extraKnownMarketplaces + enabledPlugins
        ▼
omnigem-web/.claude/settings.json ──► bật omni-gem-sdlc, tắt OMC + superpowers
omnigem-web/.claude/omni-sdlc.json ─► lệnh lint/typecheck/test, đường dẫn bảo vệ
omnigem-web/AGENTS.md ─────────────► @import ../gem-digital-center-hub/INDEX.md
omnigem-web/.omni/tasks/<ID>/ ─────► memory theo task (gitignored, local)
        │
        ▼ đọc khi cần / PR cập nhật
gem-digital-center-hub/
  INDEX.md                 # mục lục luôn-nạp, theo ID
  omni-web/features/*.md   # tài liệu HIỆN TRẠNG (as-built) — mới
  omni-web/prd|design|usecase|tasks  # tài liệu DỰ ĐỊNH (đã có)
```

## 6. Thiết kế chi tiết

### 6.1 Repo plugin `omni-gem-sdlc`

GitHub `gems-digital/omni-gem-sdlc`, vừa là plugin vừa là marketplace (một plugin).

```
omni-gem-sdlc/
├── .claude-plugin/
│   ├── plugin.json
│   └── marketplace.json
├── skills/
│   ├── task/            # start | resume | status | done
│   ├── research/
│   ├── plan/
│   ├── implement/
│   ├── hub-update/
│   └── contract-check/
├── agents/
│   ├── reviewer.md
│   └── hub-scribe.md
├── hooks/hooks.json
├── scripts/             # Node ESM, có test
├── templates/           # research.md, plan.md, feature-doc.md, PR template
└── README.md            # cài đặt, bố cục workspace, quy trình
```

Plugin có version (semver), CHANGELOG; repo sản phẩm cố định version qua marketplace.

### 6.2 Quy trình một task

**Đơn vị task = cả story** (vd `US-A3`) **hoặc một GitHub issue** (bug/chore, vd `GH-42`).
Một task thường ra **nhiều PR** (thực tế US-A1 ra 13 PR, US-A2 ra 2 PR). Task là đơn vị
của memory, research/plan và việc giữ chỗ; **PR** là đơn vị của review, Stop hook,
reviewer và cổng hub.

**Nguồn và giữ chỗ — mọi task đều gắn một GitHub issue ở repo sản phẩm:**
- Bug/chore: issue có sẵn là nguồn mô tả; agent đọc qua `gh issue view`.
- Story: `task start US-A3` tìm issue theo dõi có nhãn `story` và tiêu đề `US-A3: …`; chưa có
  thì tạo (nội dung chỉ là pointer sang hub, không chép AC).
- Giữ chỗ = **assignee** của issue. Issue đã gán cho người khác → báo "đang có người làm",
  không tạo task. Hai người cùng `start` một lúc: người gán sau thấy assignee khác → dừng.
- Chore nhỏ không có issue vẫn được: khoá là slug (vd `chore-ci-cache`), không giữ chỗ.

```
/omni-gem-sdlc:task start US-A3 [--parallel]
   │  issue theo dõi + assignee (giữ chỗ), tạo memory .omni/tasks/US-A3/, phân loại cỡ
   ▼
cỡ LỚN?  ──có──► research ──► plan (gồm danh sách PR) ──► ★ NGƯỜI DUYỆT PLAN ★
   │                                                               │
   └──nhỏ──► plan 5–10 dòng trong progress.md ─────────────────────┤
                                                                   ▼
          ┌──────────── lặp cho từng PR trong plan ────────────────┐
          │ /task pr <slug>: tạo branch feat|fix/us-a3-<slug>      │
          │ implement → Stop hook (lint+typecheck+test liên quan)  │
          │ reviewer (context mới) so diff ↔ plan/AC               │
          │ cổng hub của PR → mở PR → review người → sửa           │
          └────────────────────────────────────────────────────────┘
                                                                   ▼
/omni-gem-sdlc:task done ──► checklist DoD của lát (CWV, JSON-LD, "không ngõ cụt",
                             PO nghiệm thu — phần nào tự kiểm được thì kiểm, còn lại
                             là checklist người xác nhận) ──► đóng issue theo dõi
                                                                   ▼
                     session sau: issue đã đóng + mọi PR của task đã merge → dọn memory
```

Trong một task, các PR đi **tuần tự** trong cùng một session/người (PR sau có thể dựa trên
PR trước). Song song là **giữa các task**, không phải trong một task.

**Phân loại cỡ** (agent đề xuất, người dùng xác nhận hoặc sửa khi `start`):
- **Lớn** nếu thoả một trong: đổi contract api↔web (DTO/Zod), đổi Prisma schema/migration,
  thêm route/tính năng mới, đụng > 1 repo, hoặc người dùng chỉ định.
- **Nhỏ**: còn lại (bug khoanh vùng được, sửa UI, refactor cục bộ).

**Research** (task lớn): agent đọc mục liên quan trong `INDEX.md` → tài liệu hiện trạng
của tính năng → story/AC/DoD → code (tìm kiếm giao cho subagent `Explore` để giữ context
sạch). Kết quả: `research.md` theo template — *hiện trạng*, *lệch giữa dự định và hiện
trạng*, *file/symbol liên quan*, *câu hỏi mở*. Ngắn; người đọc trong ~2 phút.

**Plan** (task lớn): `plan.md` theo template — **danh sách PR dự kiến** (lát cắt dọc, mỗi PR
demo/kiểm được), các bước, file sẽ đổi, **chiến lược test**
(bảng dưới), ảnh hưởng contract, có đổi hành vi tính năng không (→ cổng hub), rủi ro.
Plan có trường `status: draft | approved`. Chỉ người dùng chuyển sang `approved`, bằng cách
trả lời đồng ý trong session; skill ghi lại ai/khi nào. `implement` từ chối chạy khi
task lớn mà plan chưa `approved`.

**Chiến lược test** — plan phải ghi rõ mỗi thay đổi cần loại test nào, dựa theo
`AGENTS.md` của repo (nguồn quy ước). Bảng gợi ý mặc định cho web:

| Thay đổi | Test |
|---|---|
| Logic thuần (filter, giá, slug, mapper) | Unit, gọi trực tiếp, nhiều ca biên |
| Component hiển thị / tương tác | Component test (RTL), regex/substring cho accessible name |
| Async Server Component | `render(await Comp())` |
| Schema/contract | Unit qua fixture đi qua runtime schema |
| Luồng người dùng xuyên trang | e2e — **chưa có hạ tầng**: ghi vào PR "cần e2e" + checklist kiểm tay |
| Bug | Test tái hiện bug (đỏ) trước, rồi sửa (xanh) |

**Implement**: làm theo plan; lệch plan thì ghi vào `decisions.md` của task.

### 6.3 Memory theo task

- Vị trí: `<repo-checkout>/.omni/tasks/<ID>/`, thêm `.omni/` vào `.gitignore` của repo.
  **Chỉ local**, không bao giờ vào PR, không chia sẻ giữa người.
- Nội dung:
  - `task.json` — `{ id, title, kind: story|issue|chore, issueUrl?, size, phase, repo,
    worktree?, planApprovedAt?, prs: [{ slug, branch, url?, state, hubPrUrl?, noBehaviourChange? }],
    createdAt }`
  - `research.md`, `plan.md` (task lớn)
  - `progress.md` — nhật ký ngắn: đã làm, đang làm, tiếp theo
  - `decisions.md` — quyết định tạm, lệch plan, thử nghiệm thất bại
- **SessionStart hook**: branch hiện tại khớp `prs[].branch` của một task (hoặc chứa ID task)
  → nạp tóm tắt `task.json` + `progress.md` (giới hạn độ dài) vào context.
- **Vòng đời**: giữ nguyên suốt mọi PR của task và trong lúc review (agent cần biết PR làm
  gì, quyết định gì để trả lời review — kể cả review trên PR đã merge trước đó của cùng
  task). **Chỉ xoá khi task kết thúc**: issue theo dõi đã đóng **và** mọi PR trong `prs[]`
  đã merge. SessionStart hook kiểm tra qua `gh`: thoả → xoá thư mục task (và đề nghị xoá
  worktree); có PR `CLOSED` không merge hoặc issue đóng mà còn PR mở → hỏi người dùng,
  không tự xoá. Không có mạng/`gh` lỗi → bỏ qua êm, không chặn session.
- Phần đáng giữ lâu dài được **đưa lên hub** qua cổng hub (§6.5); tóm tắt plan đưa vào
  mô tả PR. Phần còn lại mất đi cùng memory — là chủ đích.

### 6.4 Tri thức: hub

**`INDEX.md`** ở gốc hub — mục lục luôn-nạp, mỗi dòng một mục, chỉ pointer:

```
| ID | Loại | Tiêu đề | Tài liệu | Code |
| US-A2 | story | Duyệt & lọc collections | omni-web/tasks/epic-a-task-breakdown.md#lát-2 | web:app/collections |
| ADR-002 | adr | Messenger-first | omni-web/design/adr/ADR-002-… | web:lib/config/facebook.ts |
| F-catalog-search | feature | Search danh sách ngọc | omni-web/features/catalog-search.md | api:src/modules/content/catalog/products |
```

Giữ gọn (mục tiêu < ~150 dòng); khi vượt thì tách index con theo epic và index gốc trỏ tới.
`omnigem-web/AGENTS.md` thêm `@../gem-digital-center-hub/INDEX.md` (import ngoài repo cần
duyệt một lần mỗi máy — ghi trong README).

**Hai loại tài liệu trong hub**
- *Dự định* (đã có): PRD, HLD, ADR, use case, task breakdown. Story/PRD là lịch sử có ngày,
  không coi là hiện trạng. ADR bị thay thế thì đánh dấu `SUPERSEDED`.
- *Hiện trạng* (mới): `omni-web/features/<feature>.md` theo template — **hành vi hiện tại**,
  **luật nghiệp vụ**, **vì sao**, **lệch so với dự định**, **tham chiếu code** dạng
  `repo:path:symbol`, **verified-at** `<repo>@<sha>`. Không mô tả những gì đọc code là thấy.

**Gieo ban đầu (đợt 1)**: viết `INDEX.md` trỏ tới các tài liệu dự định đã có. Tài liệu
hiện trạng **không gieo hàng loạt**; chúng ra đời dần khi task chạm vào tính năng (qua
cổng hub), do `hub-scribe` soạn và người duyệt — tránh A4.

**Tầng tri thức** (thêm ở 0.4.0, xem `2026-12-13-omni-gem-sdlc-knowledge-lifecycle-design.md` §6.5; `omni-task drift`
kiểm ngân sách):

| Tầng | Gồm | Nạp khi | Ngân sách |
|---|---|---|---|
| Nóng | `INDEX.md`, `AGENTS.md` | mọi session | 150 / 200 dòng; vượt thì tách INDEX theo epic |
| Ấm | skill, F-doc, `business-rules.md` | khi INDEX hoặc skill trỏ tới | F-doc theo template |
| Lạnh | README spec đã ship, ADR đã thay, `lessons.md`, `git show` | khi được trỏ tới hoặc grep | — |

### 6.5 Cổng hub

Cổng hub áp dụng **theo từng PR code**. Một PR chỉ được mở khi có một trong hai:
- `hubPrUrl` — PR vào hub cập nhật tài liệu hiện trạng (và `INDEX.md` nếu thêm mục); hoặc
- `noBehaviourChange: "<lý do một dòng>"`.

Nhiều PR của cùng task có thể dùng chung một PR hub (PR hub cập nhật dần, link lại).

Thực thi ở ba chỗ:
1. `task pr --open` (bước mở PR) từ chối nếu thiếu cả hai.
2. PR template của `omnigem-web` có mục **Hub** (link PR hub hoặc "không đổi hành vi: …").
3. GitHub Action trong `omnigem-web` fail nếu mục **Hub** trống. (Thêm job, không đổi tên
   job `verify` hiện có — branch protection đang tham chiếu tên đó.)

PR hub ngắn, do PO/tech lead review. Thứ tự merge: không bắt buộc; PR code ghi link PR hub.

### 6.6 Hooks

Cấu hình theo repo ở `.claude/omni-sdlc.json` (plugin đọc; thiếu file → hook không làm gì
và nhắc một lần):

```json
{
  "repo": "omnigem-web",
  "hubPath": "../gem-digital-center-hub",
  "taskIdPattern": "^(US-[A-Z]\\d+[a-z]?|GH-\\d+|chore-[a-z0-9-]+)$",
  "commands": {
    "lintFiles": "npx eslint {files}",
    "typecheck": "npm run typecheck",
    "testRelated": "npx vitest related --run {files}",
    "format": null
  },
  "protectedPaths": [".env", ".env.*", "!.env.example"]
}
```

| Hook | Làm gì | Nguyên tắc |
|---|---|---|
| SessionStart | Nạp tóm tắt task hiện tại; dọn task đã kết thúc; cảnh báo nếu thiếu hub hoặc hub cũ hơn origin; **doctor** (dưới) | Ngắn; lỗi mạng bỏ qua |
| PreToolUse (Edit/Write/Bash) | Chặn sửa `protectedPaths`; (api, đợt 2) chặn sửa migration đã apply | Luật không ngoại lệ |
| PostToolUse (Edit/Write) | Chạy `format` trên file vừa sửa nếu repo cấu hình | Web: không có → bỏ qua |
| Stop | Nếu có file đổi so với base: lint file đổi + typecheck + test liên quan. Pass → **im lặng**. Fail → exit 2, chỉ trả lỗi đã rút gọn (giới hạn dòng) | Chống lặp vô hạn (`stop_hook_active`); không chạy cả suite |

**Doctor** (trong SessionStart): repo không tắt được những gì cài thẳng vào `~/.claude/`
(CLAUDE.md, rules, agents, hooks, skills, commands), nên plugin **phát hiện và cảnh báo**,
không tự xoá. Kiểm tra nhẹ, dựa trên dấu hiệu đã biết: block `OMC:START` hay chỉ thị ECC
trong `~/.claude/CLAUDE.md`/`AGENTS.md`, thư mục `~/.claude/rules/`, `~/.claude/get-shit-done/`,
`~/.claude/ecc/`, skill gstack, hook cấp user trong `~/.claude/settings.json`, plugin xung đột
đang bật mà repo chưa tắt. Có phát hiện → **một** khối cảnh báo ngắn kèm link mục "Dọn
máy" trong README; nhớ đã cảnh báo (theo nội dung phát hiện) để không lặp mỗi session.
Danh sách dấu hiệu nằm trong một file dữ liệu của plugin để bổ sung dễ.

Không thêm hook "nhắc nhở sở thích". Hook mới chỉ khi một luật bị vi phạm lặp lại mà chỉ
thị không giữ được.

### 6.7 Agents

| Agent | Vai trò | Tools |
|---|---|---|
| `reviewer` | Context mới, chưa thấy quá trình viết code. So diff với `plan.md`/AC/DoD; báo lan phạm vi, test thiếu so với chiến lược test, vi phạm quy ước `AGENTS.md`, đổi hành vi mà chưa qua cổng hub. **Chỉ báo những gì kiểm chứng được**, xếp theo mức độ | Read, Grep, Glob, Bash (chỉ `git diff/log/show`) |
| `hub-scribe` | Soạn bản cập nhật tài liệu hiện trạng + dòng `INDEX.md` từ diff và memory task, theo template; mở PR hub ở trạng thái draft để người duyệt | Read, Grep, Glob, Edit/Write (trong hub), Bash (`git`, `gh pr create`) |

Tìm kiếm code dùng subagent `Explore` có sẵn. Không thêm agent dạng persona (architect, PM…).

### 6.8 Skills

Tên đầy đủ có tiền tố plugin, vd `/omni-gem-sdlc:task`. Mô tả skill ngắn, rõ khi nào dùng.

| Skill | Gọi bởi | Ghi chú |
|---|---|---|
| `task` | người dùng | `start <ID> [--parallel]`, `resume`, `status`, `pr <slug>` (tạo branch cho PR kế tiếp), `pr --open` (chạy reviewer, kiểm cổng hub, mở PR với template + tóm tắt plan), `done` (checklist DoD, đóng issue theo dõi) |
| `research`, `plan`, `implement` | người dùng / `task` | Theo §6.2; `implement` kiểm `plan.status` với task lớn |
| `hub-update` | `task done` / người dùng | Dispatch `hub-scribe` |
| `contract-check` | `plan` khi task chạm contract / người dùng | Đợt 1: so Zod schema trong `omnigem-web/lib/schemas` với DTO api (danh sách DTO trong `docs/decisions.md`), báo lệch field/kiểu/nullable. DTO api là **class TypeScript có decorator Swagger**, không phải Zod — builder chọn đọc OpenAPI spec do Nest sinh hay parse TS |

Skill có tác dụng phụ (`task start` gán issue, `task pr --open` mở PR, `task done` đóng
issue, `hub-update` mở PR hub) đặt
`disable-model-invocation: true` — chỉ chạy khi người gọi.

### 6.9 Làm song song

- **Mặc định không worktree**: task chạy trong checkout hiện tại.
- `--parallel`: tạo worktree cho task **ngang hàng các repo**, vd
  `omni-gems/omnigem-web--us-a3/` — không dùng vị trí mặc định `<repo>/.claude/worktrees/`
  vì các đường dẫn tương đối (`@../gem-digital-center-hub/INDEX.md`, `hubPath`, pointer trong
  `docs/decisions.md`) chỉ đúng khi checkout nằm ngay trong `omni-gems/`. Chép `.env.local`,
  gán **port dev riêng**, in lệnh `cd … && claude` để người dùng mở session mới. Memory task
  nằm trong worktree đó; worktree chỉ xoá khi memory task được dọn.
- **Giữ chỗ task**: bằng assignee của GitHub issue (§6.2).
- **Luật va chạm**: không chạy song song hai task cùng đổi contract hoặc cùng file "nóng"
  (`lib/schemas/*`, DTO, `schema.prisma`). `task start` cảnh báo nếu task khác đang mở
  (trong `.omni/tasks/` của các worktree) có `plan.md` liệt kê cùng file nóng.
- **Đợt 2 (api)**: mỗi worktree một database Postgres riêng (`omnigem_<task>`) và port api
  riêng; **chỉ một task đổi Prisma schema tại một thời điểm** (Prisma 6 xếp migration theo
  timestamp).
- Số session song song nên theo **năng lực review** của team, không theo số agent chạy được
  (Faros 2026: song song nhiều → thời gian review +441%, incident/PR ×3). Mọi PR phải có
  người duyệt trước khi merge.

### 6.10 Cắm vào `omnigem-web`

1. `.claude/settings.json` (commit):
   - `extraKnownMarketplaces` trỏ `gems-digital/omni-gem-sdlc`;
   - `enabledPlugins`: `omni-gem-sdlc@<marketplace>: true`, tắt OMC và superpowers
     (id chính xác builder xác minh, vd `oh-my-claudecode@omc`, `superpowers@synced`);
   - `permissions.deny` cho skill/plugin không muốn xuất hiện nếu cần.
2. `.claude/omni-sdlc.json` như §6.6.
3. `.gitignore` thêm `.omni/`.
4. `AGENTS.md` thêm dòng import `INDEX.md` của hub và một đoạn ngắn về quy trình
   (trỏ sang README plugin, không chép). Repo không có `CLAUDE.md`: builder xác minh
   Claude Code nạp `AGENTS.md` và `@import` trong đó trên máy sạch; nếu không, thêm
   `CLAUDE.md` một dòng `@AGENTS.md`.
5. Nhãn `story` trên GitHub repo; README hướng dẫn tạo bug/chore bằng issue.
6. PR template + job CI cổng hub (§6.5).

Máy cá nhân của tech lead (không thuộc repo): chuyển block OMC khỏi `~/.claude/CLAUDE.md`
sang CLAUDE.md của các project khác còn dùng OMC — vì repo không loại được file đó.

## 7. Kiểm chứng harness

- Script Node có test (vitest hoặc `node:test`): phân loại task ID, parse cấu hình, lọc file
  đổi, rút gọn output lỗi, quyết định dọn memory theo trạng thái PR (mock `gh`).
- Thử thật trên `omnigem-web` với ít nhất: một bug nhỏ (luồng nhỏ), một lát tính năng lớn
  (luồng research → plan duyệt → implement → cổng hub), một cặp task song song.
- Theo dõi sau 2–4 tuần: số lần CI fail trên PR, số vòng review/PR, số PR hub, phản hồi
  của team về độ ồn của hook. Gỡ những gì không dùng.

## 8. Lộ trình

| Đợt | Nội dung |
|---|---|
| 1 | Plugin (skills, agents, hooks, templates), `INDEX.md` hub, thư mục `features/`, cắm vào `omnigem-web` |
| 2 | `omnigem-api`: cấu hình oxlint/prettier, chặn migration đã apply, DB/port theo worktree, CI cho api |
| 3 | Contract sinh từ OpenAPI (api xuất spec, web sinh Zod), CI phát hiện tài liệu hiện trạng bị cũ (`repo:path:symbol` + SHA) |

## 9. Để builder quyết

- Cấu trúc nội bộ script, thư viện test, định dạng output của hook (miễn ngắn và im khi pass).
- Ngôn ngữ nội dung skill (đề xuất: chỉ dẫn bằng tiếng Anh cho model, giao tiếp với người
  dùng theo ngôn ngữ của họ; template tài liệu hub bằng tiếng Việt như hub hiện tại).
- Cơ chế cụ thể gán port cho worktree và chép `.env.local`.
- Cách nhận diện "file đổi so với base" (merge-base với `origin/main` là mặc định hợp lý).
- Giới hạn độ dài cụ thể cho tóm tắt SessionStart và output lỗi Stop.

## 10. Quyết định do người thiết kế tự chốt (cần người duyệt để mắt)

Người dùng đã chốt: task = cả story (hoặc một GitHub issue); bug/chore lấy từ GitHub
Issues; doctor cảnh báo xung đột trên máy, không tự xoá.

Người thiết kế tự chốt:
- Cỡ "lớn/nhỏ" theo tiêu chí §6.2; người dùng có thể sửa khi `start`.
- Plan được duyệt bằng xác nhận trong session, không qua PR.
- Story cũng có một GitHub issue theo dõi (nhãn `story`) để giữ chỗ bằng assignee — vì
  đã dùng Issues cho bug, gom về một cơ chế.
- Các PR trong một task đi tuần tự; song song chỉ giữa các task.
- Cổng hub theo từng PR; DoD của lát kiểm ở `task done` (cấp story).
- Worktree đặt ngang hàng các repo, không dùng vị trí mặc định của Claude Code.
- Tài liệu hiện trạng ra đời dần qua task, không gieo hàng loạt.
- `contract-check` đợt 1 chỉ so sánh, chưa sinh code.
- Web chưa có e2e: plan ghi "cần e2e" + checklist kiểm tay thay vì viết e2e.

## Nguồn tham khảo chính

- Anthropic — Claude Code best practices; Effective harnesses for long-running agents (11/2025); Effective context engineering (09/2025).
- HumanLayer — Advanced Context Engineering for Coding Agents; Writing a good CLAUDE.md (11/2025).
- Vercel — AGENTS.md outperforms skills in our agent evals (01/2026).
- ETH — arXiv 2602.11988 (02/2026), hiệu quả của file context.
- Treude & Baltes — arXiv 2606.09090 (06/2026); "Coherence Debt" arXiv 2608.16630 (08/2026): tài liệu cũ.
- Spotify — Honk, feedback loops (12/2025); Stripe — Minions (2026); Cursor — Scaling agents (01/2026).
- Böckeler (martinfowler.com) — SDD tools (10/2025); Scott Logic — Spec Kit (11/2025).
- Faros AI — báo cáo 2025, 2026; Anthropic — Building a C compiler with parallel Claudes (02/2026).
