# omni-gem-sdlc 0.4.0 — Thiết kế vòng đời tri thức sau merge

Trạng thái: **DỰ THẢO r4** — 2026-12-14 (r2: xử lý phản biện r1, Phụ lục B; r3: TL chốt §12; r4: chỉnh theo plan 0.4.0,
Phụ lục C; TL duyệt toàn bộ §12 và các chỗ lệch của plan ở PR hub #14). Người quyết định: Leonard (TL).
Phạm vi: tri thức của `omnigem-web` và `omnigem-api` sau khi code merge vào `main`. Đã đọc với: plugin
`origin/main@8a2e276` (0.3.0) · hub `docs/language-convention@ac2cccb` (trên `main@ac15fc2`) · web
`origin/main@10be462` · api `origin/main@6e5ac90`. Nền: thiết kế 0.1.0 (`2026-12-08-omni-gem-sdlc-design.md` §6.3–6.5,
§8 đợt 3), BA 0.2.0 §6.9 (cổng hub khi ship), nghiên cứu `docs/research/2026-12-09-ba-doc-standard/05-…md` §7 bước 4
và 8. Nguồn ngoài: Phụ lục A.

---

## 1. Ý định và lý do

0.1.0–0.3.0 lo nửa **ghi**: spec → plan → code → cổng hub ở `task open`/`task done`. Nửa **sau merge** gần như trống:
không gì kiểm tài liệu hiện trạng còn khớp code, và phần đáng giữ trong task memory bị xoá theo thiết kế ("Phần còn
lại mất đi cùng memory — là chủ đích", 0.1.0 §6.3). Hub mới có F-doc template, chưa có F-doc thật — lúc rẻ nhất để
đặt luật, trước khi tài liệu cũ tích lại.

| # | Lỗ hổng | Bằng chứng |
|---|---|---|
| G1 | `hub-scribe` viết F-doc ở `task open`, **trước** merge. Lượt cuối ở `task done` chạy sau merge nhưng diff rỗng thì nhảy thẳng bước 6 (trạng thái), không xác minh lại F-doc → review sửa code sau `open` thì F-doc, `verified-at` cũ | `agents/hub-scribe.md:23` |
| G2 | Không kiểm lệch: `verified-at`, "Đối chiếu lần cuối", cột Code của INDEX không ai kiểm lại; "Đối chiếu lần cuối" của `business-rules.md` không công cụ nào cập nhật | 0.1.0 §8 hoãn sang đợt 3; `business-rules.md:11` |
| G3 | `decisions.md`, `research.md` bị xoá khi dọn task (`decideCleanup` quyết, `deleteTask` xoá), trừ phần scribe đã chép | `lib/cleanup.mjs`, `scripts/session-start.mjs:212-213` |
| G4 | Spec đã ship nằm lại nguyên (`impact`, `solution`, `ui`, ảnh) như "dự định" mãi; trạng thái `thay bởi US-…` không công cụ nào đặt | `specs/_templates/feature-README.md:2` |
| G5 | Tham chiếu chết **đang có** (dạng backtick, không phải link): `web:docs/decisions.md:50-53` (4 ô → `prd/PRD.md`, `design/hld.md`); ADR-001 dòng 5 (3 path); ADR-002 dòng 5 (3 path) — các file xoá ở hub #9 | `grep`, 2026-12-14 |
| G6 | 0.1.0 §6.4 có quy ước `SUPERSEDED` cho ADR nhưng không trường nào trỏ bản thay; BR, MSG, F-doc không có cơ chế bỏ | `design/adr/*.md` |
| G7 | Quyết định PO (band giá 500k–5tr) nằm trong `~/.claude/projects/…hub/memory/actual-price-segment.md` — một máy, không ai duyệt | 0.1.0 §1 |
| G8 | Không PreCompact; giới hạn INDEX < 150 dòng (0.1.0 §6.4) không máy nào kiểm | `hooks/hooks.json` |
| G9 | `omnigem-api` chưa có `.github/` → cổng hub chỉ ép ở web | đợt 2 chưa xong |

## 2. Mục tiêu, không-mục-tiêu, phản-mục-tiêu

**Mục tiêu**
- K1. **Lắng đọng có kiểm**: trước khi task memory của task lớn bị xoá, mỗi dòng `decisions.md` đã được phân loại (đi
  đâu, hoặc bỏ vì sao). Máy đếm; người duyệt nội dung qua PR.
- K2. **Đối soát lệch bằng máy**: một lệnh liệt kê anchor tri thức ở trạng thái OK / STALE / BROKEN / DANGLING, đọc
  từ `origin/<default>` của từng repo. Chi phí tăng theo lượng code đổi, không theo kích thước hub.
- K3. **Thay thế, không xoá ID**: ADR, BR, bài học có trạng thái và con trỏ tới bản thay; tài liệu *quá trình* của spec
  đã ship rời `main`, còn mọi bảng mang ID ở lại.
- K4. **Context gọn khi compact**: sau compact, agent vẫn giữ task ID, AC/BR đang làm và biết đọc lại file nào.
- K5. **Nhịp xem lại 2 tuần** có nhắc tự động, dùng output của K2 — hiện thực "theo dõi sau 2–4 tuần" (0.1.0 §7).

**Không phải mục tiêu (0.4.0)**: §11. Không đổi luồng BA/UI; không sinh contract từ OpenAPI.

**Phản-mục-tiêu** (giữ A1–A5 của 0.1.0, thêm):
- R1. Không để LLM **viết lại cả một file tri thức**; chỉ thêm/sửa/đánh dấu từng mục có ID (ACE: viết lại toàn bộ làm
  context co từ 18.282 xuống 122 token, tụt dưới mức không-có-gì).
- R2. Không tự sinh hay tự sửa `AGENTS.md` (ETH: file context do LLM sinh giảm tỉ lệ thành công, tăng chi phí > 20%).
- R3. Không ngôn ngữ ký hiệu nén kiểu CRUX, không vector DB, không knowledge graph.
- R4. Không coi memory máy cá nhân (`~/.claude`, `.omc`, `.omni/tasks`) là nguồn cho bất kỳ kiểm tra nào chạy sau.

## 3. Ràng buộc và sự thật đã kiểm

- Chỉ `claude`, `git`, `gh`, Node 22 (A5). CLI: thành công một dòng JSON `{ok:true,…}`, lỗi một dòng stderr, exit 1.
- Hub PUBLIC lúc đọc (`gh repo view`, 2026-12-13); plugin, web, api PRIVATE. **TL chốt chuyển hub sang PRIVATE**
  (§12.4) → cả bốn repo private: mọi CI đọc chéo repo (kể cả web/api đọc hub) đều cần token.
- Docs hook Claude Code (đọc 2026-12-13): `PreCompact` exit 0 → **stdout thành chỉ dẫn cho bản tóm tắt**, exit 2 chặn
  compact; `SessionStart.source` ∈ `startup|resume|clear|compact|fork`. `PostCompact` không công bố field tóm tắt → không
  dùng. `session-start.mjs:285-286` đã đọc stdin, hiện chỉ dùng `cwd`; SessionStart chạy lại cả khi compact (kể cả dọn
  task qua `gh`).
- `decisions.md`: một dòng `- <ISO time> <đổi gì> — <vì sao>`; ngoài `implement`, còn ghi ở `task open` (phát hiện
  reviewer bị từ chối, lý do bỏ UI QA — `skills/task/SKILL.md:57-58`) và `hub-update` (rule giữ lại —
  `scribe-dispatch.md:24`) → dòng mới có thể đến **sau** `open`.
- `hub-scribe` đã đọc `decisions.md` để viết "Vì sao", "Lệch so với dự định" (bước 2–3); không được chạy `omni-task`
  (`hub-scribe.md:17`); bước 6–7 chỉ đổi chữ trạng thái của dòng INDEX.
- **Truy vết ID phụ thuộc README spec**: `trace.mjs:checkIdRef` tra AC-, Q- chỉ trong README spec; `scripts/task-cli/ship.mjs:62-68`
  và `lib/ship.mjs:436-462` tìm trùng ID BR/MSG bằng cách đọc README các story khác.
- `spec-check.mjs:737 checkRef` chỉ phát cảnh báo, đọc working tree (`web` = `.`, `config.mjs:19`), kiểm symbol bằng
  tìm chuỗi con; anchor test `› tên` do `checkKeep` lo.
- `verified-at` có hai dạng: `omnigem-web@a1b2c3d` (`features/_TEMPLATE.md:35`) và `web@793bcd3` (`business-rules.md:11`).
- `test/manifests.test.mjs` ghim `EXPECTED_SKILLS`, `SIDE_EFFECT_SKILLS` (dòng 9-10) và đúng bốn sự kiện hook (dòng 331-332).
- `INDEX.md` 36 dòng; `omnigem-web/AGENTS.md` 53 dòng. Claude Code khuyên mỗi file memory < 200 dòng (docs memory).
- Quy ước ngôn ngữ (`specs/_templates/README.md` § Ngôn ngữ): quy ước code và chỉ dẫn cho model viết tiếng Anh.

## 4. Các cách đã cân nhắc

| Câu hỏi | Phương án | Kết luận |
|---|---|---|
| Lắng đọng chạy lúc nào? | (a) GitHub Action sau merge gọi Claude · (b) chỉ ở `task done` · **(c) phân loại ở `task open`/`done` + đối soát máy sau merge** | **(c)**. Phần cần LLM chạy local, có người cạnh và vào PR; không API key trong CI. Đổi sau review thì K2 bắt |
| Kiểm phân loại bằng gì? | ảnh chụp số đếm trong `task.json` · **đọc `decisions.md` ngay lúc dọn** | Đọc lúc dọn: file local, rẻ; ảnh chụp bỏ sót dòng ghi sau `open` |
| Cập nhật tri thức thế nào? | viết lại file · **phép theo từng mục: ADD / UPDATE / SUPERSEDE / NOOP** | Từng mục (Mem0, ACE); diff PR đọc được từng dòng |
| Bài học kỹ thuật để đâu? | hub · `AGENTS.md` trực tiếp · **`docs/lessons.md` repo sản phẩm, tiếng Anh** | Quy ước code ở lại repo (AGENTS.md web); review cùng code; lên `AGENTS.md` chỉ qua K5 |
| ID bài học? | số tăng `L-WEB-nn` · **slug `L-WEB-<slug>`** | Slug: hai PR song song không tranh số; trùng slug là trùng ý, `id-check` bắt |
| Đối soát chạy ở đâu? | SessionStart · **CLI + `research` + K5** · CI hub hằng đêm | CLI trước; SessionStart ngân sách 30 s. CI pha 2 chờ §12.3 |
| Spec đã ship xử lý sao? | giữ nguyên · bia mộ cắt hết · **gỡ tài liệu quá trình, giữ README** | README giữ mọi bảng mang ID (AC, Q, rule-con-trỏ, MSG) vì truy vết và chống trùng ID đọc từ đó; gỡ `impact`, `solution`, `ui`, ảnh |
| Nén context? | CRUX (DSL dẫn xuất) · tóm tắt LLM của hub · **PreCompact + tầng nóng/ấm/lạnh + ngân sách dòng** | DSL không review được; tóm tắt code kém đọc code thật (4/45 so với 27/45). Bản dẫn xuất chỉ thêm khi đo thấy cần, có `sourceChecksum` |

## 5. Kiến trúc tổng thể

```
 GHI (có sẵn)        LẮNG ĐỌNG (K1)                ĐỐI SOÁT (K2)              THAY THẾ (K3)             NÉN (K4)
 spec · plan ·  →    task open/done: phân loại →   omni-task drift       →    ADR/BR/L- có trạng   →   PreCompact +
 decisions.md        decisions.md [→ …]            OK|STALE|BROKEN|           thái + con trỏ;          SessionStart
                     hub-scribe: F-doc             DANGLING|UNVERIFIED|       omni-task spec-retire    (compact);
                     lessons.md trong PR code      BUDGET — đọc origin/*,     gỡ impact/solution/ui    tầng nóng/ấm/lạnh
                     dọn task: hỏi riêng nếu       memo theo verified-at      (PR hub riêng)
                     còn dòng chưa phân loại       dùng ở: research, retro
                                       ▲                                            │
                                       └──── K5: kb-retro 2 tuần/lần (SessionStart nhắc khi quá hạn) ◄──┘
```

## 6. Thiết kế chi tiết

### 6.1 Phân loại `decisions.md` (K1)

Task **lớn** (story có spec, hoặc `size: large`): mỗi dòng `decisions.md` có một hậu tố phân loại trước khi task kết
thúc. Task nhỏ không bắt buộc (A1: không thêm nghi thức cho việc nhỏ).

| Hậu tố | Nghĩa | Ai ghi tiếp |
|---|---|---|
| `[→ F]` | Lệch so với dự định hoặc lý do, thuộc F-doc | `hub-scribe` bước 3; ở lượt cuối (`done`) diff rỗng nhưng còn `[→ F]` chưa có trong F-doc thì **không** nhảy thẳng bước 6 |
| `[→ L-WEB-<slug>]` / `[→ L-API-<slug>]` | Bài học kỹ thuật dùng lại được | skill `task` thêm dòng vào `docs/lessons.md` của PR code đang mở trong đúng repo; repo kia (hoặc PR đã merge) → một PR chore ở repo đó lúc `done` |
| `[→ ADR?]` | Có thể là quyết định kiến trúc | `hub-scribe` chỉ **liệt kê** trong body PR hub, là câu hỏi cho TL; không tự viết ADR |
| `[→ bỏ: <lý do>]` | Chỉ có nghĩa trong task này | không ai |

Chỉ dòng `plan approved by …` được miễn. `plan changed: …` là lệch thật → phải phân loại. Phân loại ở `task open` (dòng
đến lúc đó) và `task done` (dòng đến sau); AI đề xuất, người xác nhận **một lô**. Sau khi ghi dòng `lessons.md`, chạy lại
`omni-task id-check --base <base ref>` (ở `open` và ở PR chore lúc `done`), vì bước review đã chạy trước đó.

**Mọi chỗ ghi `decisions.md` dùng chung định dạng** `- <ISO time> <đổi gì> — <vì sao>`, kể cả hai chỗ hiện viết tự do
(`skills/task/SKILL.md:57-58`, `skills/hub-update/scribe-dispatch.md:24`). Dòng không trống, không phải tiêu đề, không
đúng định dạng → parser báo `malformed` và tính là chưa phân loại (không lọt im lặng).

**Vào lại để phân loại**: `task done <ID>` — khi task đã `phase: done` thì bỏ qua DoD và đóng issue, chỉ chạy bước
phân loại (task đã merge thường không còn branch để `done` tự tìm).

`docs/lessons.md` (mỗi repo sản phẩm, **tiếng Anh**, tầng lạnh, không import vào `AGENTS.md`):

```
| ID | Lesson | Applies when | Source | Date |
| L-WEB-nested-async-rsc | A nested async server component leaves an unresolved promise in the test tree | testing server components | PR web #31 | 2026-12-20 |
```

`id-check` thêm luật: `L-` mới trong diff không được trùng ID đã có trên `origin/<default>`. Bài học hết đúng chuyển
xuống `## Retired` (§6.4). Bước `research` grep file này theo path và từ khoá của task.

**Lệnh mới** `omni-task sediment <ID>` → `{ok:true, required, total, classified, unclassified:[{line, text}]}`. Thuần đọc.

### 6.2 Dọn task memory khi chưa lắng đọng (K1)

`decideCleanup` nhận thêm `sediment: { required: boolean, unclassified: number }`, do `session-start.mjs` tính **lúc
dọn** bằng cách đọc `decisions.md` local (cùng parser `lib/sediment.mjs`), không lưu ảnh chụp vào `task.json`. Chỗ hiện
trả `'delete'`: nếu `required && unclassified > 0` → trả **`'sediment'`** (giá trị mới, không phải `'ask'`).

SessionStart hiện nhãn riêng: "Chưa lắng đọng (chạy `/omni-gem-sdlc:task done <ID>` để phân loại; bỏ qua thì
`omni-task forget <ID> --unsedimented`)". `forget` không gọi `gh`, nên từ chối theo kiểm tra local (`required && unclassified > 0`)
khi thiếu cờ đó, bất kể trạng thái remote — không còn một cú đồng ý là xoá.

**Chuyển đổi**: `task start` ghi `createdWith: <phiên bản plugin>`; task thiếu trường này (tạo bởi ≤ 0.3.0) coi như
`required: false` (giữ hành vi cũ). Không dùng ngày phát hành: web/api chỉ nhận 0.4.0 khi PR nâng `ref` merge.

### 6.3 Đối soát lệch: `omni-task drift` (K2)

**Repo và fetch**: đường dẫn hub/web/api lấy từ `.claude/omni-sdlc.json` của repo đang chạy; cờ `--repos
hub=<path>,web=<path>,api=<path>` thay thế (dùng cho CI). Nhánh mặc định của từng repo lấy bằng `defaultBranch(dir)` (`hub-ref.mjs:62`). Mỗi lần chạy `git -C <repo> fetch --quiet origin <default>`
một lần mỗi repo, có timeout; lỗi thì dùng ref đã có và ghi `fetched:false` cho repo đó. Mọi đọc đều từ
`origin/<default>` (`git cat-file -e`, `git show`), **không bao giờ** từ working tree hay nhánh đang checkout. Mọi lệnh git
chạy với `GIT_LITERAL_PATHSPECS=1` (không thì `[slug]` bị hiểu là glob) và `-z`/`core.quotePath=false`. Đường dẫn tới gốc
repo hoặc tới thư mục có tồn tại → OK.

**Ngữ pháp mốc thống nhất**: `verified-at: web@<sha> · api@<sha>` — tên repo trùng khoá cột Code của INDEX (`web`,
`api`); `drift` chấp nhận dạng cũ `omnigem-web@`/`omnigem-api@` và báo `UNVERIFIED-FORMAT` để sửa dần. `_TEMPLATE.md`
đổi theo.

**Mốc của `business-rules.md` theo từng dòng**: thêm cột thứ sáu `Đối chiếu` (`web@<sha>`, hoặc `web@… · api@…`), do
`hub-scribe` ghi bằng head SHA khi chuyển rule vào (bước 4); SHA của repo kia do caller truyền vào (`origin/<default>` của
repo đó), vì scribe không chạy được `omni-task`. Dòng "Đối chiếu lần cuối" chung bị bỏ; dòng cũ chưa có cột
→ lấy mốc chung hiện tại (`web@793bcd3 · api@0e3fa5f`) làm giá trị khởi tạo trong PR chuyển đổi.

**Đầu vào**

| Nguồn | Anchor | Mốc |
|---|---|---|
| `INDEX.md` cột Code | `web:…`, `api:…` | — (chỉ tồn tại) |
| `omni-web/features/*.md` § Tham chiếu code, § Test giữ hành vi | `repo:path:symbol`, `repo:file › tên test` | § `verified-at` |
| `omni-web/system/business-rules.md` cột Hiện thực, Test giữ | như trên | cột `Đối chiếu` |
| `INDEX.md`, `omni-web/**/*.md` **trừ** `omni-web/specs/**`; web/api `AGENTS.md`, `docs/*.md` — ngoài code fence | link Markdown tương đối và chuỗi backtick dạng `omni-web/…`, `docs/…`, `../gem-digital-center-hub/…`; chỉ với **hai dạng span này**, bỏ span chứa `* ? < > { } [ ]` hoặc `…` (glob, chỗ giữ chỗ) — anchor `repo:path:symbol` không bao giờ bị bỏ (route Next.js `app/…/[slug]/page.tsx`) | — |
| `INDEX.md`, web/api `AGENTS.md` | số dòng | ngân sách 150 / 200 |

Không quét `docs/**` của hub (spec, plan, nghiên cứu có ngày: dự định, được phép trỏ cái đã bỏ) và `omni-web/specs/**`
(`spec-check` đã kiểm `impact`).

**Trạng thái**: `OK` · `STALE` (path có commit sau mốc) · `BROKEN` (path hoặc symbol hoặc tên test không còn) ·
`DANGLING` (đường dẫn tới file không có) · `UNVERIFIED` (tài liệu hiện trạng không có mốc) · `BUDGET`. Anchor dạng dòng
(`path:50-53`) chỉ kiểm path (tuỳ chọn `lineAnchors` của `anchors.mjs`; `spec-check` vẫn coi là symbol để giữ cảnh báo
y hệt). `git show <sha>:<path>` là đường dẫn hợp lệ khi `<sha>` tồn tại.

**Thuật toán (quy hoạch động theo mốc)**: "tài liệu X còn đúng?" tách thành bài toán con "anchor a còn đúng kể từ mốc
s?". Gom anchor theo `(repo, s)`, chạy **một** `git diff --no-renames --name-only -z <s> origin/<default> -- <mọi path
của nhóm>` mỗi nhóm (so nội dung, nên đúng cả khi mốc nằm trên branch đã bỏ hay bị force-push; mốc không phải commit →
UNVERIFIED); path không đổi thì giữ kết quả đã xác minh, không mở file — nhưng path không còn tồn tại vẫn là BROKEN. Chỉ
path đã đổi mới đi tiếp kiểm symbol/tên test. Số lệnh git ∝ số nhóm mốc, không ∝ số anchor.

**`lib/anchors.mjs`** (mới): parse anchor; kiểm tồn tại path, symbol, tên test qua một `io` tiêm vào, **trả trạng thái**
(không phát cảnh báo). Hai `io`: git (`origin/<default>`, cho `drift`) và working tree (cho `spec-check`, giữ hành vi
hiện nay). `spec-check.checkRef`, `checkKeep` thành lớp bọc biến trạng thái thành cảnh báo như cũ.

**Tham số**: `--only <F-id|BR-id>…`, `--md` (thêm trường `markdown` vào JSON; CI dùng `jq -r .markdown`), `--strict`
(có BROKEN/DANGLING → một dòng stderr, exit 1; mặc định exit 0). Vẫn đúng luật CLI một dòng JSON.

**Dùng ở**: (1) `research` chạy `drift --only` với F-doc/BR của task, mục STALE ghi "cần xác minh" vào `research.md`
(nghiên cứu 05 §7 bước 4); (2) `kb-retro`; (3) CI pha 2.

### 6.4 Thay thế và gỡ (K3)

- **ADR**: dưới `Trạng thái:` thêm `Thay bởi: ADR-00x` / `Thay cho: ADR-00y` khi có; trạng thái ∈ `PROPOSED · ACCEPTED ·
  SUPERSEDED · DEPRECATED` (bổ sung con trỏ cho quy ước `SUPERSEDED` của 0.1.0 §6.4). Không xoá; nội dung ADR đã
  ACCEPTED không sửa, chỉ sửa trạng thái và con trỏ.
- **BR** (`business-rules.md`) và **L-** (`lessons.md`): mục cuối `## Đã bỏ` / `## Retired`, cùng cột + `Bỏ vì / thay
  bởi`. `id-check` và `ship.mjs` coi ID ở mục này là đã dùng.
- **Gỡ tài liệu quá trình của spec đã ship**: lệnh mới `omni-task spec-retire <ID>`, tách khỏi `hub-scribe` và cổng hub
  (không đụng bước 6–7 của scribe, không đụng lượt `spec-ship` kiểm lại của `scribe-dispatch`). Điều kiện, CLI tự kiểm:
  README trên hub `origin/<default>` có trạng thái `đã ship` **và** F-doc của story có ở `origin/<default>`. Làm gì: ghim
  `<sha>` = hub `origin/<default>` lúc chạy; trong một worktree hub riêng, xoá `impact.md`, `solution.md`, `ui.md`, ảnh;
  thêm vào README dưới dòng Trạng thái hai dòng `Hiện trạng: omni-web/features/<F-id>.md` · `Tài liệu quá trình: git show
  <sha>:omni-web/specs/<folder>/`; **giữ nguyên** mọi bảng của README (rule-con-trỏ, AC, MSG, Q). Mở một PR hub nháp
  riêng. Ai chạy: `kb-retro`, hoặc người dùng sau khi PR hub của F-doc đã merge.
- **Mẫu hub**: `specs/_templates/README.md` § Sửa tài liệu thêm bước gỡ; `features/_TEMPLATE.md` dùng ngữ pháp mốc mới;
  `business-rules.md` thêm cột `Đối chiếu` và `## Đã bỏ`.

### 6.5 Context khi compact (K4)

- **Hook `PreCompact`** → `scripts/pre-compact.mjs`: tìm task hiện tại như SessionStart; không có task → exit 0, không
  in. Có task → ≤ 25 dòng chỉ dẫn: giữ nguyên task ID, phase, PR hiện tại; AC-/BR- ID đang làm (từ `plan.md` `## AC →
  test`); đường dẫn `plan.md`, `decisions.md`, spec `@hubSha`. Không bao giờ exit 2.
- **SessionStart, `source: "compact"`**: thêm dòng "Vừa compact — đọc lại `plan.md`, `decisions.md`, spec
  `<path>@<hubSha>` trước khi làm tiếp", và **bỏ qua** phần dọn task qua `gh` (đã chạy lúc session mở).
- **Tầng** (ghi vào 0.1.0 §6.4; `drift` kiểm ngân sách):

| Tầng | Gồm | Nạp khi | Ngân sách |
|---|---|---|---|
| Nóng | `INDEX.md`, `AGENTS.md` | mọi session | 150 / 200 dòng; vượt thì tách INDEX theo epic |
| Ấm | skill, F-doc, `business-rules.md` | khi INDEX hoặc skill trỏ tới | F-doc theo template |
| Lạnh | README spec đã ship, ADR đã thay, `lessons.md`, `git show` | khi được trỏ tới hoặc grep | — |

### 6.6 CI hub (pha 2)

Chạy **ở hub**, không ở web/api: chỉ hub thấy đủ anchor của cả hai repo và gom về một issue; khi bốn repo đều private,
chạy ở web/api cũng cần token để đọc hub nên không rẻ hơn.

- **Danh tính**: một **GitHub App của org** (`omni-kb-reader`), quyền `Contents: read` trên web, api, plugin và
  `Issues: write` trên hub; workflow lấy token ngắn hạn bằng `actions/create-github-app-token`. Không dùng PAT: PAT gắn
  với tài khoản một người (hiện mọi PR đều tác giả `trinhvandat`), hết hạn theo người, và rời team là CI chết.
- **Workflow** `knowledge-drift.yml`: `schedule` hằng đêm + `workflow_dispatch`; không chạy trên `pull_request`.
  Checkout hub, web, api, plugin (ref `main`, `fetch-depth: 0` vì `drift` cần `git log <sha>..`), chạy
  `node <plugin>/scripts/task-cli.mjs drift --repos hub=.,web=…,api=… --md`, sửa body **một** issue nhãn `kb-drift` (mở
  khi có BROKEN/DANGLING/STALE, đóng khi sạch). Không bao giờ ghi vào code hay tài liệu.
- Pha sau (§11): web/api gửi `repository_dispatch` khi merge, cùng App, để báo trong vài phút thay vì qua đêm.

### 6.7 Skill `/omni-gem-sdlc:kb-retro` (K5)

≤ 120 dòng, `disable-model-invocation`. Các bước: `drift --md`; spec `đã ship` chưa gỡ → đề nghị `spec-retire`; `L-`
không được trích (`git log --grep` trên `origin/<default>` của web/api, gồm trailer `Refs:`) trong 60 ngày → gợi ý xem
lại, không tự bỏ; `[→ ADR?]` trong body PR hub đã merge chưa có ADR → liệt kê; đề xuất mục lên `AGENTS.md`, mục chuyển
`## Đã bỏ`. Kết quả: PR nháp, người quyết. Cuối lượt: thêm một dòng `| <ngày> | <người> | <số mục> |` vào
`omni-web/system/kb-retro-log.md` (trong cùng PR hub).

**Nhắc**: SessionStart đọc ngày dòng cuối của `kb-retro-log.md` trên hub `origin/<default>` (đã đọc hub cho cảnh báo
"hub-behind"); quá 14 ngày → một dòng nhắc trong `systemMessage`.

## 7. Danh sách file

**Plugin**

| File | Đổi |
|---|---|
| `lib/anchors.mjs` (mới) | parse + kiểm anchor qua `io` tiêm vào, trả trạng thái; hai `io` git/working tree |
| `lib/spec-check.mjs` | `checkRef`, `checkKeep` thành lớp bọc `anchors.mjs` |
| `lib/drift.mjs` (mới) | fetch, gom theo mốc, trạng thái, ngân sách — thuần, git qua wrapper |
| `lib/sediment.mjs` (mới) | parse hậu tố `decisions.md` |
| `lib/cleanup.mjs` | giá trị `'sediment'`; chuyển đổi theo `createdWith` |
| `lib/trace.mjs` | `id-check`: `L-` trùng; ID trong `## Đã bỏ` |
| `lib/session-context.mjs`, `scripts/session-start.mjs` | đọc `source`; nhãn "Chưa lắng đọng"; dòng compact; nhắc retro |
| `scripts/pre-compact.mjs` (mới), `hooks/hooks.json` | hook `PreCompact` |
| `scripts/task-cli.mjs` | lệnh `drift`, `sediment`, `spec-retire`; `forget --unsedimented` |
| `skills/task/SKILL.md` | `open`/`done`: phân loại + `lessons.md`; `start`: ghi `createdWith` |
| `skills/research/SKILL.md` | `drift --only` |
| `agents/hub-scribe.md` | `[→ ADR?]` vào body PR; bước 4 ghi cột `Đối chiếu`; mốc ngữ pháp mới |
| `skills/kb-retro/SKILL.md` (mới) | §6.7 |
| `test/manifests.test.mjs` | `EXPECTED_SKILLS` + `kb-retro`; `SIDE_EFFECT_SKILLS` + `kb-retro`; năm sự kiện hook |

**Hub**: `specs/_templates/README.md`, `features/_TEMPLATE.md`, `system/business-rules.md` (cột `Đối chiếu`, `## Đã
bỏ`), `system/kb-retro-log.md` (mới), 0.1.0 §6.4 (tầng). **Web/api**: `docs/lessons.md` có header.

## 8. Kế hoạch test

- `sediment`: dòng có/thiếu hậu tố; `plan approved` miễn, `plan changed` không; hậu tố sai cú pháp; file rỗng/không có;
  task nhỏ → `required: false`.
- `decideCleanup`: mọi ca cũ giữ nguyên; lớn + còn dòng chưa phân loại → `'sediment'`; đủ → `'delete'`; thiếu
  `createdWith` → hành vi cũ. `forget` từ chối khi local còn dòng chưa phân loại và thiếu cờ.
- `anchors`: path/symbol/tên test có-không với cả hai `io`; anchor dạng dòng chỉ kiểm path; `spec-check` cho đúng cảnh
  báo cũ (test hiện có không đổi).
- `drift` (git giả): hai anchor cùng mốc → một `git diff`; path không đổi → OK, không đọc file; đổi + symbol còn → STALE;
  mất → BROKEN; backtick tới file xoá → DANGLING; span glob/giữ chỗ → bỏ qua; trong code fence → bỏ qua; `docs/**` hub → bỏ qua; `git show <sha>:`
  có/không; thiếu mốc → UNVERIFIED; mốc dạng cũ → UNVERIFIED-FORMAT; INDEX 151 dòng → BUDGET; fetch lỗi → `fetched:false`;
  `--strict`.
- `spec-retire`: từ chối khi README chưa `đã ship` hoặc F-doc chưa ở `origin`; giữ đủ bảng ID; `id-check` sau khi gỡ vẫn
  tìm thấy AC-.
- `pre-compact`: không task → không output; có task → ≤ 25 dòng, có ID; không exit 2.
- **Nghiệm thu trên repo thật**: lần `drift` đầu tiên báo DANGLING đúng 10 tham chiếu của G5 (4 ở `web:docs/decisions.md:50-53`,
  3 ở ADR-001 dòng 5, 3 ở ADR-002 dòng 5), **không** báo cây thư mục trong code fence `decisions.md:9-10`, không báo gì
  trong `docs/**` của hub, không báo `../omnigem-api/` (gốc repo) hay thư mục; mọi `repos.*.fetched` là `true`; ghi lại SHA
  hub/web/api đã dùng. Sửa G5 là chore riêng **sau** nghiệm thu.

## 9. Phát hành

| Bản | Nội dung | Phụ thuộc |
|---|---|---|
| 0.4.0 | §6.1–6.3, §6.5 (K1, K2 CLI, K4) + đổi mốc trong `_TEMPLATE.md`, `business-rules.md` | — |
| 0.4.1 | §6.4, §6.7 (K3, K5) | 0.4.0 merge; TL chốt §12.1 |
| CI | §6.6 | TL chốt §12.3; đợt 2 dựng CI api (G9) |

Ngay, không chờ plugin: chuyển quyết định PO ở G7 vào hub **sau khi** hub đã private (§12.4).

## 10. Rủi ro

| Rủi ro | Giảm bằng |
|---|---|
| Phân loại thành nghi thức, chọn bừa `[→ bỏ]` | chỉ task lớn; `[→ bỏ]` bắt buộc lý do; K5 nhìn tỉ lệ `bỏ` |
| STALE quá nhiều vì anchor rộng | STALE chỉ là "cần xác minh", không chặn; chuẩn đã yêu cầu file + symbol |
| Gỡ tài liệu quá trình làm mất ngữ cảnh khi sửa story cũ | README giữ mọi bảng ID; bản đầy đủ qua `git show <sha>:` ghim trong README |
| `lessons.md` phình | tầng lạnh; K5 chuyển `## Retired` |
| Quyền CI đọc chéo repo | GitHub App, token ngắn hạn, chỉ `Contents: read` (+ `Issues: write` ở hub); chỉ `schedule`/`workflow_dispatch` |
| Nâng cấp làm task đang chạy đổi hành vi dọn | chuyển đổi theo `createdWith` (§6.2) |

## 11. Ngoài phạm vi (hoãn có lý do)

- Bộ đếm "đã giúp / đã gây hại" cho `L-` (ACE): cần cách ghi nhận khi agent dùng bài học; xem lại sau 2 lượt `kb-retro`.
- `repository_dispatch` từ web/api khi merge: sau khi CI hằng đêm ổn và api có CI.
- Bản tóm tắt dẫn xuất có `sourceChecksum` (kiểu CRUX): chỉ khi đo thấy tầng nóng chiếm phần lớn context.
- Sinh contract từ OpenAPI, data dictionary/ERD: giữ ở đợt 3 / BA §12.

## 12. Quyết định

**TL đã chốt (2026-12-14)**
1. **Gỡ tài liệu quá trình** (`impact`, `solution`, `ui`, ảnh) của spec đã ship khỏi `main`, giữ README (§6.4). — OK.
2. **Bài học kỹ thuật ở repo sản phẩm**, tiếng Anh, ID dạng slug (§6.1). — OK.
3. **CI đối soát chạy ở hub bằng GitHub App của org** (§6.6) — người thiết kế đề xuất, TL duyệt cùng PR hub #14.
4. **Hub chuyển PRIVATE**; quyết định PO (G7) vào hub bình thường. TL tự đổi visibility.
5. **Tri thức ở lại hub, không tách repo riêng.** Điều kiện xem lại: một nhóm người cần quyền đọc khác nhau giữa tri thức
   sản phẩm và phần còn lại của hub (`documents/`, `inventory-app/`); hoặc INDEX vượt ngân sách dù đã tách theo epic; hoặc
   luật bảo vệ branch/CI của tri thức sản phẩm xung đột với phần khác. `gem-kb` (dữ liệu nội dung về đá, phục vụ app/MCP)
   vẫn là repo riêng: khác người dùng, khác vòng đời.

**Người thiết kế tự chốt, TL duyệt cùng PR hub #14**
6. `drift` **không** chạy ở SessionStart; chỉ CLI, `research`, `kb-retro`, CI.
7. `business-rules.md` đổi sang **mốc theo từng dòng** (cột thứ sáu), bỏ dòng "Đối chiếu lần cuối" chung (§6.3).

## Phụ lục A: nguồn

- ACE — Agentic Context Engineering (arXiv 2510.04618): generator/reflector/curator, cập nhật delta theo mục, "context
  collapse", "brevity bias".
- Mem0 (arXiv 2504.19413): ADD/UPDATE/DELETE/NOOP. Zep/Graphiti (arXiv 2501.13956): cạnh bi-temporal, vô hiệu thay vì
  xoá. "Authority collapse" (arXiv 2608.01679): giữ nguồn/thẩm quyền khi gộp tri thức.
- Anthropic, "Effective context engineering for AI agents" (2025-09-29); docs hooks và memory của Claude Code (đọc
  2026-12-13).
- Codified Context (arXiv 2602.20478): tầng nóng/lạnh, tài liệu cũ là lỗi chính, drift detector theo subsystem.
- ETH, đánh giá AGENTS.md (arXiv 2602.11988); "What Context Does a Coding Agent Actually Need" (arXiv 2607.09691).
- Chroma, "Context Rot" (2025-07-14).
- Böckeler, SDD spec-first / spec-anchored / spec-as-source (martinfowler.com, 2025-10-15); spec-kit-reconcile.
- Nygard, ADR (2011); Martraire, Living Documentation; Swimm auto-sync.
- CRUX-Compress (github.com/zotoio/CRUX-Compress): nguồn → bản nén một chiều, `sourceChecksum`, kiểm độ trung thực bằng
  agent độc lập — lấy nguyên tắc, không lấy DSL.

## Phụ lục B: xử lý phản biện r1 (2026-12-14)

| # | Mức | Phản biện | Xử lý |
|---|---|---|---|
| 1 | Blocker | Bia mộ xoá bảng AC/Q → `trace.mjs:checkIdRef` báo AC "không định nghĩa" ở mọi PR sau | §6.4: giữ README nguyên bảng, chỉ gỡ `impact`/`solution`/`ui`/ảnh |
| 2 | Blocker | Bia mộ trong bước cuối scribe đụng lượt `spec-ship` kiểm lại (`scribe-dispatch.md:24`) và luật "chỉ đổi chữ trạng thái" | Tách thành `omni-task spec-retire`, PR hub riêng, không qua scribe |
| 3 | Blocker | Scribe không kiểm được "F-doc đã ở main"; `<sha>` không xác định | CLI tự kiểm trên `origin/<default>`; ghim sha hub lúc chạy |
| 4 | Major | Bia mộ làm mất ID khỏi chỗ `ship.mjs` dò trùng → tái sử dụng ID | Giữ bảng ID trong README; ID ở `## Đã bỏ` coi là đã dùng |
| 5 | Major | Hai dạng `verified-at` | Ngữ pháp `web@<sha> · api@<sha>`; dạng cũ → `UNVERIFIED-FORMAT` |
| 6 | Major | Mốc chung của `business-rules.md` không ai cập nhật | Cột `Đối chiếu` theo từng dòng, scribe ghi (§12.7) |
| 7 | Major | `checkRef` đọc working tree, chỉ phát cảnh báo, không lo tên test | `lib/anchors.mjs` với `io` tiêm vào, trả trạng thái, gồm `checkKeep` |
| 8 | Major | Không nói fetch và đường dẫn repo; CI hub không có `omni-sdlc.json` | §6.3: fetch một lần/repo, `--repos`, đọc `origin/<default>` |
| 9 | Major | G5 đếm thiếu (ADR-002); quét `docs/**` sẽ báo chính các spec | G5 sửa thành 10 tham chiếu; loại `docs/**`, `omni-web/specs/**`, code fence |
| 10 | Major | Ảnh chụp `sediment` bỏ sót dòng sau `open`; `'ask'` một cú là xoá; task cũ đổi hành vi; `plan changed` bị miễn | Đếm lúc dọn; giá trị `'sediment'` + `forget --unsedimented`; chuyển đổi theo `createdAt`; chỉ miễn `plan approved` |
| 11 | Major | `kb-retro` đọc `research.md` trên máy, trái R4 | Dựa vào `git log --grep` trên `origin` |
| 12 | Major | `L-WEB-nn` tranh số giữa PR song song; phân loại mọi task trái A1 | ID slug + `id-check`; chỉ task lớn |
| 13 | Minor | §7 thiếu sửa `manifests.test.mjs`; SessionStart chạy lại `gh` khi compact | Thêm vào §7; bỏ dọn task khi `source: compact` |
| 14 | Minor | G1, G3, G6 nói quá; SHA hub cũ; `lessons.md` phải tiếng Anh; ngân sách 200 không nguồn; K5 không có nhắc | Sửa G1/G3/G6, header; `lessons.md` tiếng Anh; nguồn docs memory; nhắc qua `kb-retro-log.md` |

## Phụ lục C: chỉnh theo plan 0.4.0 (2026-12-14)

Plan `docs/superpowers/plans/2026-12-14-omni-gem-sdlc-0.4.0.md` đọc code thật và tìm ra tám chỗ spec r3 lệch; spec r4
theo plan:

| # | Chỗ | Đổi |
|---|---|---|
| 1 | §6.2 chuyển đổi | `createdAt` < ngày phát hành → `createdWith` do `task start` ghi |
| 2 | §7 | `drift --only` ở `skills/research/SKILL.md`, không ở `skills/task` |
| 3 | §6.2 `forget` | từ chối theo kiểm tra local, vì `forget` không gọi `gh` |
| 4 | §6.3 backtick | bỏ span glob/giữ chỗ; đúng chữ r3 cho 16 DANGLING trên repo thật thay vì 10 |
| 5 | §6.3 `--md`, `--strict` | `--md` thành trường `markdown` trong JSON; `--strict` một dòng stderr + exit 1 |
| 6 | §6.3 nhánh mặc định | `defaultBranch(dir)` từng repo |
| 7 | §3 trích dẫn | `manifests.test.mjs:331-332`; `scripts/task-cli/ship.mjs:62-68`, `lib/ship.mjs:436-462` |
| 8 | §6.3 anchor dòng | tuỳ chọn `lineAnchors`; `spec-check` giữ hành vi cũ |

Phản biện plan (2026-12-14) thêm sáu chỗ mang tính thiết kế, đã đưa vào spec:

| # | Chỗ | Đổi |
|---|---|---|
| 9 | §6.1 vào lại | `task done <ID>` chỉ phân loại khi task đã `done`; nhãn SessionStart trỏ lệnh này |
| 10 | §6.1 `[→ F]` lúc `done` | scribe không nhảy bước 6 khi còn `[→ F]` chưa vào F-doc |
| 11 | §6.1 định dạng | mọi chỗ ghi `decisions.md` dùng một định dạng; dòng lạ → `malformed`, tính là chưa phân loại |
| 12 | §6.1 `id-check` | chạy lại sau khi ghi `lessons.md`; dòng `L-` của repo kia đi PR chore ở repo đó |
| 13 | §6.3 path | bỏ span glob chỉ với link/backtick; `GIT_LITERAL_PATHSPECS=1`; gốc repo và thư mục là tồn tại |
| 14 | §6.3 mốc theo dòng | SHA repo kia do caller truyền cho scribe |

Sau review code `feat/drift` (plugin #9): truy vấn theo nhóm đổi từ `git log <s>..` sang `git diff <s> origin/<default>`
(§6.3) — `log` bỏ sót mốc ngoài `main` và thay đổi chỉ nằm trong merge commit.
