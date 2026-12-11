# omni-gem-sdlc 0.2.0 — Thiết kế BA harness

Trạng thái: **DỰ THẢO r3** — 2026-12-11 (đã xử lý phản biện, xem Phụ lục; r3: phần r2 hoãn làm luôn trong 0.2.0, §6.8–6.9, §12). Người quyết định: Leonard (tech lead).
Phạm vi: story `omnigem-web`. Đã đọc với: plugin `origin/main@5978ecd` · hub `origin/main@98056be` · pilot US-B1
`origin/docs/us-b1-spec@1627aa8` (PR hub #8, draft) · web `5da9746`. Nền: thiết kế 0.1.0
(`2026-12-08-omni-gem-sdlc-design.md`), chuẩn `omni-web/specs/_templates/README.md` (+ nghiên cứu `10`, `11`).

---

## 1. Ý định và lý do

Plugin 0.1.0 lo nửa **DEV**: `task start → research → plan (người duyệt) → implement → open → done`. Nửa **BA**
(ý tưởng → nghiệp vụ → hệ thống/impact → solution → Definition of Ready) hiện là chuẩn trên giấy: §6.4 của chuẩn
tự ghi "dự kiến, chưa có", phản biện C1/M6 chỉ ra "lệnh chạy tay sẽ không ai chạy". Pilot US-B1 làm tay cho thấy
chuẩn chạy được và lộ bốn điểm dễ quên: (1) impact bắt được trùng phạm vi US-A3c ↔ US-B1 — **ranh giới story phải
chốt ở story map trước**; (2) "Hành vi giữ nguyên" trỏ thẳng tên test — kiểm máy được; (3) Màn hình có thể là
"Chưa có ảnh: <lý do>"; (4) "Không làm" do AI nháp phải mang dấu đề xuất — pilot để dấu trong comment HTML, PO
**không thấy**.

0.2.0 biến chuẩn thành công cụ: một skill **soạn nháp trước, hỏi một lô sau**, một agent review context mới, và CLI
**có test** cho phần kiểm được bằng máy, với **luật đọc từ template của hub** (plugin chỉ giữ ngữ pháp ID). Duyệt =
**người merge PR hub**; DoR do máy tính từ hub main. AI chỉ code (qua `/task` có sẵn) sau DoR.

## 2. Mục tiêu, không-mục-tiêu, phản-mục-tiêu

**Mục tiêu**
- B1. Từ **một câu ý tưởng** hoặc một dòng story map tới spec đạt chuẩn: AI soạn bản đủ trong một lượt, người trả
  lời **một lô** placeholder, một PR hub. Thời gian người: đo sau 2 story (không hứa trước con số).
- B2. Mọi giá trị nghiệp vụ (rule, ngưỡng, MSG, "Không làm", trả lời Q) truy được về **lời một người ghi trong PR
  hub** (bảng "Giá trị do người nói" + comment) hoặc nguồn có sẵn (ADR, brief, code). AI không bịa.
- B3. DoR **tính bằng máy** từ hub main: nội dung đạt `spec-check` **và** commit đặt "đã duyệt" đến qua một PR đã
  **merge bởi người**. `task start` cảnh báo khi chưa đạt.
- B4. PO không dùng GitHub vẫn đọc được: bản text thuần các mục [PO] để dán Zalo.
- B5. Viết vào hub không làm xáo trộn checkout hub của người dùng; không cần đổi `settings.json`.

**Không phải mục tiêu (0.2.0)**: §12. Change request cho hành vi đã ship vẫn là GitHub issue ≤ 20 dòng; task small
không có spec và không thêm nghi thức nào.

**Phản-mục-tiêu**: giữ nguyên A1–A5 của 0.1.0; đối chiếu ở §11.

## 3. Ràng buộc và sự thật đã kiểm

- Chỉ `claude`, `git`, `gh`, Node 22 (A5). Không `mmdc` ở máy dev.
- Skill ≤ 120 dòng, mô tả ≤ 2 câu (`test/manifests.test.mjs`); skill có tác dụng phụ đặt `disable-model-invocation`.
- CLI: thành công in đúng một dòng JSON `{ok:true,…}`, lỗi một dòng stderr, exit 1 (`scripts/task-cli.mjs`).
- `omnigem-web/.claude/settings.json@5da9746` chỉ mở `additionalDirectories: ["../gem-digital-center-hub",
  "../omnigem-api"]`; danh sách này đọc lúc mở session → mọi chỗ ghi phải nằm **bên trong** hai thư mục đó.
- Checkout hub của người dùng **đang dùng thật** (lúc viết: branch `docs/us-b1-spec`, 2 file untracked); mọi
  session nạp `@../gem-digital-center-hub/INDEX.md` từ đó.
- **Duyệt trên GitHub hiện không phân biệt được người và AI**: PR hub #4–#10 đều tác giả `trinhvandat`, 0 review;
  `branches/main/protection` → 404; AI chạy `gh` bằng chính tài khoản đó. Chỉ còn **hành động merge** là việc người
  làm (AI bị chặn lệnh merge, §6.6).
- PreToolUse hiện `exit 0` khi thiếu `.claude/omni-sdlc.json` và bỏ qua path ngoài `CLAUDE_PROJECT_DIR`
  (`toProjectRelative()`): guard nội dung theo path không đáng tin → không dùng.
- `hub-scribe` checkout/switch branch ngay trong checkout hub (`agents/hub-scribe.md` bước 2–3, 10): 0.2.0 **không**
  mở rộng nó.
- Test hiện có còn tên kiểu cũ: `(AC1)` ở `lib/content/collection-filter.test.ts:83`, `(US-B1)` ở
  `lib/config/facebook.test.ts:17`.

## 4. Các cách đã cân nhắc

| Câu hỏi | Phương án | Kết luận |
|---|---|---|
| Ghi vào hub ở đâu? | (a) checkout branch trong checkout hub như `hub-scribe` · (b) bắt checkout sạch rồi switch · (c) **git worktree riêng mỗi spec** | **(c)**. Spec kéo dài nhiều ngày (chờ PO); (a)/(b) giữ checkout người dùng ở branch spec, INDEX luôn-nạp đọc nhầm, và hỏng với trạng thái hiện tại |
| Worktree đặt đâu? | sibling `../gem-digital-center-hub--specs/` · **`<hub>/.worktrees/<id>/` + `.git/info/exclude`** | **Trong hub**: đã nằm trong `additionalDirectories` có sẵn (không hỏi quyền, không PR settings, không restart); `info/exclude` là local, không commit; `git status`, rg, Glob bỏ qua |
| Ai quyết "đã duyệt"? | AI đặt khi người nói "ok" · review APPROVED trên GitHub · **người merge PR hub** | **Merge**. Review không dùng được (một tài khoản, PO không dùng GitHub). Merge là hành động AI bị chặn; review "người khác tác giả" để sau công tắc `requireReviewer` |
| Luật kiểm nằm đâu? | hard-code trong plugin · **đọc từ template hub cùng ref** | Template là nguồn: plugin không giữ bản sao danh sách mục, tag, 18 hạng mục, dấu đề xuất, giá trị trạng thái. Mốc không tìm thấy → cảnh báo `template-drift`, không im lặng |
| Cách soạn | phỏng vấn một câu/lượt · **nháp trước, placeholder, hỏi một lô** | Nháp trước: ~25 ô hỏi từng câu không vừa một buổi; placeholder hiện rõ chỗ thuộc người |
| Bằng chứng nguồn | `interview.md` local · **PR hub (bảng + comment)** | PR: người duyệt thấy được; log AI tự viết không chứng minh gì |
| Epic one-pager | làm ngay · **hoãn** | Hoãn tới Epic C (ràng buộc consent) |

## 5. Kiến trúc tổng thể

```
/omni-gem-sdlc:spec start "<một câu ý tưởng>" | start US-B1      (chạy trong omnigem-web, đọc hubPath)
   │ ý tưởng → đề xuất epic + ID trống + 1 dòng story map → PR story map nhỏ riêng (hoặc Q chặn)
   │ omni-task spec-start → worktree <hub>/.worktrees/us-b1  [branch docs/us-b1-spec]
   ▼
NHÁP ĐỦ: README + impact (≤ 2 dispatch general-purpose: web, api; bằng chứng path:line) + [solution]
   │ chỗ thuộc người → ‹cần PO› / ‹cần TL›
   ▼
omni-task spec-check → hỏi MỘT LÔ placeholder → agent omni-gem-sdlc:spec-reviewer (context mới, read-only)
   ▼
spec open: commit trong worktree → (hỏi) push → PR draft, body có bảng "Giá trị do người nói"
   │ omni-task spec-po → text [PO] → TL dán Zalo → trả lời của PO thành comment PR
   ▼
★ NGƯỜI MERGE PR hub ★  (dòng "Trạng thái: đã duyệt (PR hub #n)" trong PR; merge = chữ ký)
   ▼
omni-task dor US-B1 (origin/main + commit → PR đã MERGED)  ──►  /omni-gem-sdlc:task start US-B1 (cảnh báo nếu chưa)
   ▼
research (chỉ ghi phần lệch so với impact @hubSha) → plan → implement → open → done   [AC → test §6.8 · ship §6.9]
```

## 6. Thiết kế chi tiết

### 6.1 Skill `spec` — `/omni-gem-sdlc:spec`

Frontmatter: `disable-model-invocation: true`,
`argument-hint: "start <US-ID | \"ý tưởng\"> | resume [<US-ID>] | review | open | po | amend <US-ID> | status [<US-ID>]"`.
Chạy từ repo sản phẩm. Chỉ thị tiếng Anh, nói với người dùng theo ngôn ngữ của họ, viết spec tiếng Việt. Danh sách
câu hỏi impact gộp theo **hai** dispatch (web, api) ở `skills/spec/impact-questions.md`, trỏ bằng `${CLAUDE_SKILL_DIR}`.

| Lệnh | Làm gì |
|---|---|
| `start "<ý tưởng>"` | `spec-status` (không ID) cho danh sách epic + ID kế tiếp → đề xuất epic, ID, một dòng story map → người xác nhận → **PR story map riêng** (§6.2), rồi như `start <ID>` |
| `start <US-ID>` | Hỏi cỡ theo tiêu chí `task start`; **small → không spec** (gợi ý issue ≤ 20 dòng) và dừng. Large → bước 0 ranh giới → `spec-start <ID> --slug <s>` → nháp |
| `resume [<ID>]` | `spec-status` → tóm tắt (placeholder, Q chặn, PR); đọc body + comment mới của PR (`gh pr view --json body,comments`) để lấy trả lời; điền vào spec và bảng nguồn |
| `review` | `spec-check` → sửa lỗi cấu trúc → dispatch `omni-gem-sdlc:spec-reviewer` → người chọn finding nào sửa |
| `open` | Commit trong worktree, **hỏi** trước khi push và mở/cập nhật PR draft (`--body-file`) |
| `po` | `spec-po <ID>` → in text để người dùng chuyển PO; nhắc: trả lời của PO dán thành comment PR |
| `amend <ID>` | Spec đã duyệt mà dev thấy sai: `spec-start <ID> --amend` (worktree từ main) → sửa + dòng Changelog → PR → merge lại |
| `status [<ID>]` | Chỉ đọc: `spec-status` + `dor`; đã merge → gợi ý `task start` |

**Luật soạn** (đầu SKILL.md, ngắn):
- **Nháp trước**: từ dòng story map, `product/brief.md`, ADR, `features/F-*`, `system/*` (hiện trạng trước dự định)
  và code. AI **được** nháp: câu rule gọn lại từ nguồn có sẵn, ca âm/biên suy từ rule, giá trị thật lấy từ
  seed/fixture, hàng impact kèm bằng chứng, diagram theo `diagram-kit.md`, "Không làm" **đề xuất**.
- AI **không** điền: phát biểu rule mới và giá trị (ngưỡng, khung giá), câu chữ MSG, trả lời `Q-`, cột "Chặn?".
  Mỗi chỗ đó là placeholder hiện rõ `‹cần PO›` / `‹cần TL›` (có thể kèm gợi ý: `‹cần PO: 5 hay 10?›`).
- **Hỏi một lô**: liệt kê mọi placeholder (từ `spec-check.placeholders[]`) trong một tin, đánh số; nhận trả lời gộp.
  Người có mặt thường là dev ngồi cùng PO; mỗi giá trị nhận được → một hàng bảng **"Giá trị do người nói"** trong PR
  body (`Giá trị · Ai nói · Khi · Kênh`, vd `MSG-B1-CTA · PO qua Leonard · 2026-12-11 · ngồi chung`). Chưa có PR →
  giữ ở `.omni/specs/<ID>/pr-body.md`; có PR → PR là nguồn, `resume` kéo body về trước khi sửa.
- Thiếu trả lời → hàng `Q-<story>-n` có owner; `Chặn` do người chọn; câu không chặn ghi "Tạm thời".
- "Không làm" AI đề xuất giữ đúng dấu của template cho tới khi **PO xác nhận** (qua `spec po` → Zalo hoặc ngồi
  chung); khi đó AI xoá dấu **và** thêm hàng `Không làm · PO · <ngày> · <kênh>` vào bảng nguồn. Không có hàng đó →
  không xoá dấu.

**Thứ tự** (khớp vòng đời của chuẩn):
0. **Ranh giới story**: đọc `product/story-map.md` @ `origin/main`: dòng của story, story cùng epic, "Phụ thuộc".
   Chồng phạm vi (kiểu US-A3c ↔ US-B1) → PO chốt được ngay → **PR story map riêng** (một dòng/ô sửa, không nằm
   trong PR spec); chưa chốt được → Q chặn trong spec, vẫn soạn tiếp. PR spec **không bao giờ** sửa `story-map.md`.
1. **Nháp toàn bộ README** theo template (mục [T] không dùng → dòng `Không áp dụng:`; Màn hình chưa có ảnh →
   `Chưa có ảnh: <lý do>`; "Hành vi giữ nguyên" trích `web:<file> › <tên test>` từ test có sẵn).
2. **Impact**: tối đa **hai** dispatch `general-purpose` (web; api nếu impact chạm api), mỗi dispatch nhận nhóm
   hạng mục của template và phải trả `repo:path:symbol` + lệnh đã chạy. Agent chính **không chép mù**: `spec-check`
   kiểm mọi `repo:path:symbol` tồn tại; reviewer kiểm lại ≥ 3 hàng. Không có bằng chứng → `Q-`.
3. **Solution**: chỉ khi trigger của chuẩn (ranh giới web↔api↔DB/hệ ngoài, Prisma, contract, ≥ 2 phương án). Dev nêu
   phương án, AI nháp bảng; ≥ 1 phương án bị loại; contract → `contract-check`, không chép bảng field.
4. `spec-check` → hỏi một lô → `review` → `open` → `po`.

**Ngân sách** do CLI đọc từ comment template (`≤ 150 dòng`, `≤ 60 dòng`, …). Vượt → đề nghị **cắt story** (PR
story map), không nén chữ. Commit trong worktree chỉ `git add -- <folder spec>`, message `docs: spec <ID> (nháp)`.
PR body (`templates/spec-pr-body.md`): tóm tắt 3 dòng · Q chặn còn lại · bảng "Giá trị do người nói" · checklist
người duyệt: *PO duyệt README (qua Zalo được) · TL duyệt impact · đổi `Trạng thái` thành `đã duyệt (PR hub #<n>)` ·
**merge = duyệt; chỉ người merge**. AI chỉ chuyển `nháp → chờ duyệt` khi `spec-check` không còn chặn **và** người
dùng bảo xong (kèm `gh pr ready`, hỏi trước). AI được đặt `đã duyệt` trong PR khi người dùng nói PO + TL đã duyệt;
cổng thật vẫn là merge.

### 6.2 Worktree và memory

- Đường dẫn `<hubPath>/.worktrees/<id lowercase>/`; branch `docs/<id lowercase>-spec` (trùng pilot). Amend:
  `docs/<id>-spec-amend-<n>`. Story map: `<hub>/.worktrees/<id>-map/`, branch `docs/<id>-story-map`.
- `spec-start`: thêm `.worktrees/` vào `$(git -C <hub> rev-parse --git-common-dir)/info/exclude` (idempotent);
  `git fetch` (best effort). Branch có trên origin → worktree theo dõi nó (pilot: nhận lại PR #8 qua
  `gh pr list --head docs/us-b1-spec`); chưa có → branch mới từ `origin/<hub default>`. Branch đang checkout ở chỗ
  khác (đúng tình trạng checkout hub hôm nay) → lỗi nêu đường dẫn và lệnh `git -C <hub> switch main`; không tự switch.
- Folder `omni-web/specs/<ID>-*` đã có → dùng; chưa có → chép `feature-README.md`, `impact.md` từ `_templates/`
  của **worktree** (template hub là nguồn).
- Memory `.omni/specs/<ID>/spec.json` `{id, slug, folder, worktree, branch, kind: spec|amend|map, createdAt}` +
  `pr-body.md` (bản nháp body). Không lưu URL PR (tra bằng `gh pr list --head <branch>`), không lưu phase.
  `.omni/` resolve về **checkout chính** của repo sản phẩm (`git rev-parse --git-common-dir`/..) để worktree
  `task start --parallel` cũng thấy.
- Dọn dẹp: `omni-task forget <ID>` có sẵn mở rộng: còn `.omni/specs/<ID>` → chỉ khi worktree sạch và PR
  MERGED/CLOSED (hoặc `--force` sau khi người đồng ý) → `git worktree remove`, xoá branch local đã merge, xoá memory.

### 6.3 Agent `spec-reviewer` (dispatch `omni-gem-sdlc:spec-reviewer`)

`tools: Read, Grep, Glob, Bash` · `model: opus`. Context mới. Bash chỉ cho `omni-task spec-check`,
`git -C <hub> show|log|diff`, `gh pr view` (đọc), `rg` chỉ đọc trong repo sản phẩm và `../omnigem-api`.

Input: US-ID, folder spec trong worktree, `hubPath`, các repo, URL PR (nếu có), JSON `spec-check` (để **không lặp**
lỗi máy). Đọc: README, impact, solution; checklist `_templates/README.md`, `diagram-kit.md`; `brief.md`,
`story-map.md`, `dod.md`; ADR, `F-*`, `system/*` mà spec trích; **PR body + comment**; code cho hàng cần kiểm.

Kiểm:
1. **Nguồn của giá trị** (A4): mọi rule mới + giá trị, MSG, trả lời Q, "Không làm" đã bỏ dấu phải khớp một hàng
   "Giá trị do người nói" / comment PR, hoặc nguồn trích được (ADR, brief, code `path:line`). Không có → High.
2. **Rule**: một ý; kiểm được (không "nhanh/đẹp/hợp lý"); có lý do; nói *cái gì* không *làm thế nào*; phủ định trên
   văn bản tự do → "hiển thị đúng MSG-…". Ca âm: chỉ đề xuất khi rule có ngưỡng/khoảng/định dạng.
3. **AC**: đúng rule nó trích, giá trị thật; hàng "—" có Q và "tạm giữ hành vi hiện có".
4. **Impact**: kiểm lại ≥ 3 hàng và **mọi** rule "có sẵn" với code; hạng mục bị đụng mà nằm ở "Đã kiểm, không
   đụng"; trigger solution bị bỏ qua; "Hành vi giữ nguyên" che đúng thứ đang chạy.
5. **Mâu thuẫn** với brief, ADR, story map (trùng story chưa thành Q), `F-*`/code.
6. **Diagram**: checklist `diagram-kit.md` (≤ 9–12 node, nhánh lỗi là `alt`, mỗi nhánh/ô ứng với AC).
7. **Câu hỏi chặn**: chỗ mơ hồ chưa thành Q; Q "Không" nhưng thực ra chặn code.

Output (như `agents/reviewer.md`): `## Spec review <US-ID>` · `Sẵn sàng duyệt: có | không — <lý do>` ·
`spec-check: <n> chặn, <m> cảnh báo` · `### High/Medium/Low` dạng `README.md:57 (BR-CONTACT-03) — <sai gì>.
Căn cứ: <…>` · `### Câu hỏi nên thêm (người quyết)`. Bỏ mức rỗng; không finding →
`Không thấy vấn đề kiểm chứng được.` Agent không sửa file, không tự thêm Q.

### 6.4 CLI `omni-task` — lệnh mới (code có test)

| Lệnh | Trả về (ngoài `ok`) |
|---|---|
| `spec-start <ID> --slug <s> [--amend\|--map]` | `{resumed, spec, worktree, branch, pr, storyMapRow, warnings}` |
| `spec-status [<ID>]` | không ID: `{specs:[…], epics:[{id, title, lastId, nextId}]}`; có ID: `{spec, placeholders, qBlocking, check, pr}` |
| `spec-check <ID\|path> [--ref <ref>]` | `{ready, status, templateRef, files:{readme:{lines,max},…}, blocking[], warnings[], placeholders[], acIds[], brIds[], qBlocking[], msgIds[]}` |
| `spec-po <ID>` | `{text}`: các mục tag `[PO]` (README + impact), bỏ comment, mermaid → "(sơ đồ: xem PR)", bảng → gạch đầu dòng |
| `dor <ID>` | `{ready: true\|false\|null, hubRef, hubSha, specPath, specSha, approvalSha, pr:{number, mergedAt}, blocking[], warnings[]}` |

`blocking[]`/`warnings[]` là `{file, line, code, message}`. `spec-check <ID>` tìm folder: worktree trong
`.omni/specs/<ID>`, rồi `origin/<hub default>` (đọc bằng `git show`, không đụng working tree). **Template đọc từ
cùng ref với spec** (worktree → template của worktree; `--ref` → `git show <ref>:…/_templates/…`).

### 6.5 Luật `spec-check`: đọc từ template, plugin chỉ giữ ngữ pháp ID

`lib/spec-template.mjs` dựng **luật** từ `_templates/feature-README.md`, `impact.md`, `solution.md`:

| Lấy từ template | Cách đọc |
|---|---|
| Mục bắt buộc/tuỳ chọn | Heading `## <tên> [tags]`: có `[B]` → bắt buộc; `[T…]` → tuỳ chọn; `[T; B nếu impact đụng "<nhãn>"]` → bắt buộc khi bảng impact có hạng mục khớp `<nhãn>` |
| Đọc theo vai | Tag `[PO]` → nội dung `spec-po` |
| Ngân sách | Comment đầu file `≤ N dòng`; comment trong mục `≤ N dòng` (W) / `≥ N dòng` (C) |
| Giá trị trạng thái | Dòng `Trạng thái:` của template, tách ` \| `; `#n`, `<…>` thành chỗ trống |
| Dấu đề xuất | Chuỗi trong ngoặc kép ở comment mục có "AI soạn" ("Đề xuất của người soạn; PO xác nhận hoặc sửa.") |
| 18 hạng mục impact | Comment sau "Mọi hạng mục dưới đây…" (`impact.md:19-23`), tách ` · ` |
| Cột bảng | Dòng header bảng của template (vd `Hạng mục · … · T/S/X · … · Cách xác định`) |
| Comment hướng dẫn | Mọi comment của template (chuẩn hoá khoảng trắng, NFC) |

Mốc nào không tìm thấy (template đổi tên cột, bỏ comment) → luật đó **bỏ qua** + một W `template-drift` nêu mốc.
Plugin giữ: regex ID (`US-[A-Z]\d+[a-z]?`, `BR-[A-Z]+-\d{2}`, `AC-<story>-\d{2}`, `Q-<story>-\d+`,
`MSG-[A-Z0-9]+-[A-Z0-9-]+`, story = ID bỏ `US-`, escape), placeholder `‹cần PO›`/`‹cần TL›`, và vị trí các bảng
**theo cột ID** (bảng có cột đầu là BR-ID = Rules, AC-ID = ví dụ, Q-ID = câu hỏi) — không theo tên mục.

`lib/markdown.mjs`: section theo `## ` (khớp **tiền tố** tên, bỏ tag — pilot xoá `[B]` giữ `[PO]`); bỏ code fence;
bảng pipe xử lý `\|` (pilot `` `rg "gtag\|dataLayer"` ``), **dừng ở dòng đầu không có pipe**; comment HTML tách
riêng; NFC trước mọi so khớp; CRLF.

**Luật** (C = chặn DoR, W = cảnh báo):

| File | Luật | Mức |
|---|---|---|
| README | Tiêu đề `# US-<ID> — …` khớp folder; đúng một dòng `Trạng thái:`, phần trước ` · ` đầu tiên bắt đầu bằng một giá trị template; còn ` \| ` → chưa chọn | C |
| README | Mọi mục bắt buộc (theo template) có heading và nội dung (sau khi bỏ comment); mục `≥ N dòng` đủ dòng; vượt `≤ N dòng` của mục | C · W |
| README | Mục tuỳ chọn: có heading **hoặc** tên (khớp tiền tố) trong dòng `Không áp dụng:` ở bất kỳ đâu ngoài fence, tách ` · `, bỏ ` — lý do` | C |
| README | Còn placeholder `‹cần …›` → `placeholders[]` | C |
| README | Dấu đề xuất của template **ở bất kỳ đâu** (chữ hiện hay trong comment): trạng thái `nháp` → W; từ `chờ duyệt` trở đi → C | W/C |
| README | Rules: BR-ID không trùng, "Lý do / nguồn" không rỗng, trạng thái bắt đầu `có sẵn`/`đề xuất` | C |
| README | Ví dụ: AC-ID không trùng, đúng story (`AC-B10-01` trong `US-B1` → C); cột Rule tách `,`/`;`, mỗi phần là BR đủ hoặc dạng ngắn `\d{2}` khớp **duy nhất** một BR (mơ hồ → C); **mỗi BR ≥ 1 AC**; hàng `—` nêu một Q-ID có trong bảng Q | C |
| README | Câu hỏi mở: bảng hoặc "Không có"; Q-ID không trùng; Owner không rỗng; `Chặn?` (bỏ `**`) Có/Không; Có + "Trả lời" rỗng → `qBlocking`; Không + "Tạm thời" rỗng | C |
| README | Hành vi giữ nguyên: **mỗi gạch đầu dòng gồm cả dòng nối tiếp**; có AC-ID hoặc span `` `web\|api:<file> › <tên>[ › <tên>]` ``; file tồn tại trong repo tương ứng và **mỗi phần** sau file có trong file (tên sinh bởi `it.each`/template literal sẽ không khớp — message nói rõ) | W |
| README | Ảnh `![](…)` có trong folder (hoặc mục Màn hình là `Chưa có ảnh: …`); MSG-ID không trùng; còn comment hướng dẫn trùng template | C · C · W |
| README | `(PR hub #n)` trong trạng thái khác PR mà `dor` tìm ra | C (chỉ ở `dor`) |
| impact | Mục bắt buộc (template); header bảng khớp template; mọi hàng có "Cách xác định"; `**Đã kiểm, không đụng:**` khác placeholder | C |
| impact | `repo:path[:symbol]` trong bảng: file tồn tại; symbol (nếu có) xuất hiện trong file | W |
| impact | Ô T/S/X: bắt đầu `T`/`S`/`X`/`dùng lại`/`dùng chung`/`không sửa`/`—`, hoặc `?` khi **hàng** có Q-ID (cột nào cũng được) | W |
| impact | Phủ hạng mục: nhãn = cột Hạng mục + đoạn "Đã kiểm" (**nối tới dòng trống**, tách ` · ` ở mức ngoặc 0, lấy phần trước `(`, tách ` và `). Nhãn phủ hạng mục khi bằng, là một phần `/`, là tiền tố (hai chiều), hoặc là một từ ≥ 3 ký tự trong tên hạng mục. Hạng mục không nhãn nào phủ | W |
| impact | AC-ID trích (dạng ngắn sau một ID đủ, `AC-B1-01, 04` → 01, 04) phải có trong README; **không** dùng để tính phủ | C |
| mọi file | Ngân sách dòng (đếm mọi dòng); khối `mermaid` thiếu `**Câu hỏi:**` trong 3 dòng phía trên; `sequenceDiagram` thiếu `autonumber` | C · W · W |

`ready = blocking.length === 0`.

**Fixture bắt buộc** (`test/fixtures/`): template hub @98056be + pilot US-B1 @1627aa8 + cây repo web tối thiểu chứa
4 tên test pilot. Kỳ vọng: `ready:false` (trạng thái `nháp`, Q chặn), `qBlocking:[Q-B1-1..4]`,
`acIds:[AC-B1-01..06]`, `brIds:[BR-CONTACT-01..04]`, dấu đề xuất trong comment → W; **0** cảnh báo "Hành vi giữ
nguyên"; **0** cảnh báo T/S/X; **đúng 1** cảnh báo phủ hạng mục: `Hệ ngoài` (chữ "Messenger" trong ngoặc không được
tính); không lỗi parse bảng có `\|`; không W `template-drift`.

### 6.6 Definition of Ready và chặn merge

`omni-task dor <ID>` đọc **`origin/<hub default>`** sau `git fetch` (best effort), không đọc working tree:
1. Đúng một folder `omni-web/specs/<ID>-*/` có `README.md` và `impact.md`.
2. `spec-check --ref <hubSha>` (template cùng sha) không có `blocking`, và trạng thái bắt đầu `đã duyệt` (hoặc
   `đã ship` → ready kèm W). Gồm: không Q chặn chưa trả lời, không placeholder, không dấu đề xuất.
3. `approvalSha` = `git log -1 -S'đã duyệt' --format=%H <hubSha> -- <README>`; `specSha` = commit cuối chạm folder.
4. Với **cả hai** sha: `gh api repos/<hub>/commits/<sha>/pulls` phải có PR `merged_at` khác null, base = default
   branch (squash merge vẫn được GitHub gắn PR). Commit đẩy thẳng lên main → không có PR → C "duyệt phải qua PR".
5. `(PR hub #n)` trong trạng thái (nếu có) = PR của `approvalSha`; khác → C.
6. Body PR đã merge có bảng "Giá trị do người nói"; README có mục Không làm mà bảng thiếu hàng `Không làm` → C.
7. `spec.requireReviewer` (config, mặc định `false`): `true` → PR có review `APPROVED` của người **khác tác giả** với
   `commit_id` = head sha của PR (approve rồi push thêm → không tính). Bật khi PO/TL có tài khoản GitHub riêng.

`gh` lỗi → `ready:null` + W "chưa xác minh được PR"; `task start` coi `null` như chưa đạt (chỉ cảnh báo). Spec đọc
về sau bằng `git -C <hub> show <hubSha>:<path>` — **không** chép snapshot.

**Chặn merge bằng AI** (PreToolUse, matcher Bash có sẵn, logic mới trong `lib/protected.mjs`): từ chối
`gh pr merge`, `gh pr review … --approve|-a`, `gh api …/pulls/<n>/merge` — ở **mọi** repo (plugin không bao giờ
merge; nhất quán "người duyệt"), exit 2 một dòng "merge là bước duyệt của người". Kiểm này chạy **trước** khi nạp
`.claude/omni-sdlc.json` (thiếu config vẫn chặn). Giới hạn ghi rõ trong README plugin: session không bật plugin
không có guard; hàng rào thật là `requireReviewer` + branch protection khi có tài khoản riêng.

### 6.7 Thay đổi phần có sẵn (0.2.0)

| Chỗ | Thay đổi |
|---|---|
| `task start` (CLI) | Story + large + hub tồn tại: gọi `dor` nội bộ, ghi `task.spec = {path, hubSha, specSha, ready, checkedAt}`; chưa đạt → `warnings` liệt kê lý do. Không hub → không thêm khoá (test 0.1.0 giữ nguyên) |
| `task` skill | `start`: hiện cảnh báo DoR, hỏi "tiếp tục?" — **không chặn**. `resume`: `dor` lại; `specSha` đổi → "spec đổi sau khi start (amend?)" + `git log` |
| `research` | Đọc spec bằng `git -C <hub> show <hubSha>:…` (checkout hub có thể ở branch khác); có `impact.md` → `research.md` chỉ ghi phần lệch (≤ 15 dòng) |
| `forget` (CLI) | Thêm dọn `.omni/specs/<ID>` + worktree (§6.2) |
| `pre-tool-use.mjs` | Guard merge (§6.6), trước bước nạp config |

Bản r2 để `plan`, `implement`, `reviewer`, `hub-scribe` không đổi trong 0.2.0. Người dùng yêu cầu làm đủ harness,
nên §6.8 (trước để 0.2.1) và §6.9 (trước để "sau", §12) vào luôn 0.2.0 và sửa các file đó. SessionStart vẫn không
đổi. Thêm vào bảng trên: `task resume`/`done` chạy `dor <ID> --update-task` để `task.spec` theo spec trên `main`
(amend, hoặc spec merge sau khi start).

### 6.8 Chuỗi AC → test (0.2.0)

- `omni-task ac-coverage [--task] [--spec <ID|path>] [--repo <tên>]... [--base <ref>] [--hub-ref <ref>]`: AC lấy từ
  spec ở `--hub-ref`, không thì ở `hubSha` của task (không fetch), không nữa thì như `spec-check`; đường dẫn folder
  không cần checkout hub. Quét **repo mà bảng impact trích** (`web:`/`api:` → đường dẫn từ config `repos`), hoặc
  `--repo`. File test = `git ls-files -co --exclude-standard` khớp `*.test.*`/`*.spec.*`/`*-spec.*` hoặc dưới `e2e/`.
  Chỉ AC-ID trong **tên** `it`/`test`/`describe` tính phủ; comment (`// TODO AC-B1-04`), test `.skip`/`.todo`/`.fixme`
  và test trong khối `describe.skip`/`xdescribe` vào `hits` với kind `mention`/`skipped`, không tính. Trả
  `{spec, repos, want, have, missing, extra, parked, pending, hits, complete}`, thêm `inDiff` khi có `--base`.
- `omni-task id-check [--base <ref>] [<file>...]`: mọi `US-`/`AC-`/`BR-`/`ADR-`/`Q-`/`MSG-`/`F-` và mục `HLD`/`PRD`
  trong dòng thêm phải có trong hub (`origin/<default>` hoặc `hubSha` của task); trả `dangling[]`.
- `plan` + `templates/plan.md`: mục `## AC → test` (AC-ID · test file › tên · loại · PR), điền từ `ac-coverage`;
  hàng `—` chờ `Q-` là parked. `approve-plan` từ chối plan thiếu AC, thiếu tên test (`TODO`, `?`, `‹cần …›` không
  tính) hoặc thiếu hàng parked.
- `implement`: test mang AC-ID; trailer `Refs: US-…, AC-…`. `reviewer` (vẫn chỉ đọc) nhận JSON `ac-coverage` +
  `id-check` từ `task open`; High khi AC của PR chưa có test, diff làm điều "Không làm", diff sửa/xoá test trong
  "Hành vi giữ nguyên"; Medium khi ID treo. `done`: `dor --update-task` rồi `ac-coverage` `missing: []`.

### 6.9 Cổng hub khi ship (0.2.0)

- `omni-task hub-worktree`: `hub-scribe` viết trong `<hub>/.worktrees/<id>-as-built/` (branch của hub PR đang mở,
  hoặc `docs/<id>-as-built[-n]` từ `origin/<default>`), không switch/stash checkout hub (phản biện mục 5). Worktree
  bị xoá tay: chỉ gỡ đúng mục git của nó, không `git worktree prune`.
- `omni-task spec-ship <ID> --base <base> --hub-ref <branch> [--final]` (chỉ đọc): rule `đề xuất` cần chuyển vào
  `system/business-rules.md` kèm AC và test giữ; `shippedHere` chỉ đúng khi có bằng chứng của PR — test của một AC
  của rule được thêm (`shippedBy: test`) hoặc dòng code không phải comment/tài liệu/memory/test trích ID (`code`).
  MSG: nguyên câu chữ trên một dòng code, `{slot}` là biểu thức. `br-clash`, `br-pending`, `msg-pending`,
  `catalogue-missing` (nhánh mặc định chưa có catalogue mà có rule cần chuyển) là `problems`. `--final`: rule
  `đề xuất` chưa vào catalogue là `rule-unshipped`, `ready: false`.
- `hub-scribe` chỉ chuyển rule `shippedHere: true`; không chuyển gì khi `catalogue-missing`. Sau đó `scribe-dispatch`
  chạy lại `spec-ship`: rule mới vào `moved` mà không có bằng chứng → hỏi người dùng gỡ hay giữ trước khi ghi nhận.
  Bước cuối (`task done`) chỉ dispatch khi `--final` cho `ready: true`; khi đó README spec, story map, INDEX thành
  `đã ship`.

## 7. Danh sách file (plugin 0.2.0)

| File | Mới/Sửa |
|---|---|
| `skills/spec/SKILL.md` (≤ 120 dòng), `skills/spec/impact-questions.md` | Mới |
| `agents/spec-reviewer.md` | Mới |
| `templates/spec-pr-body.md` | Mới |
| `lib/markdown.mjs`, `lib/spec-template.mjs`, `lib/spec-check.mjs` (thuần, không I/O), `lib/dor.mjs` (quyết định thuần từ dữ liệu git/gh đã lấy), `lib/hub-ref.mjs` (default branch, fetch, `show`/`log` theo ref, worktree, `info/exclude`) | Mới |
| `scripts/task-cli/spec.mjs` (spec-start, spec-status, spec-check, spec-po, dor) | Mới |
| `scripts/task-cli.mjs` (COMMANDS), `scripts/task-cli/start.mjs`, lệnh `forget`, `lib/task-store.mjs` (typedef `spec`), `lib/config.mjs` (`spec.requireReviewer`, `repos`) | Sửa |
| `scripts/pre-tool-use.mjs`, `lib/protected.mjs` (guard merge) | Sửa |
| `skills/{task,research}/SKILL.md` | Sửa |
| `test/manifests.test.mjs`, `README.md`, `CHANGELOG.md`, `package.json`, `.claude-plugin/{plugin,marketplace}.json` | Sửa |
| `test/{markdown,spec-template,spec-check,dor,spec-cli,merge-guard}.test.mjs`, `test/fixtures/{hub-templates,specs,web-tree}/…` | Mới |
| `lib/trace.mjs`, `lib/ship.mjs` (thuần), `scripts/task-cli/{trace,ship}.mjs` (ac-coverage, id-check, spec-ship, hub-worktree), `test/{trace,trace-cli,ship,ship-cli}.test.mjs` (§6.8, §6.9) | Mới |
| `skills/{plan,implement,hub-update}/…`, `skills/hub-update/scribe-dispatch.md`, `agents/{reviewer,hub-scribe}.md`, `templates/plan.md`, `scripts/task-cli/lifecycle.mjs` (`approve-plan`, `forget`) | Sửa |

Thứ tự dựng: markdown + spec-template + spec-check + fixture pilot → hub-ref + dor → spec-start/status/po → guard →
`task start`/`forget`/`research` → skill + agent → manifests, docs, version.

## 8. Kế hoạch test

- **`markdown`**: heading có/không tag; heading trong fence bị bỏ; ô `\|` và backtick; bảng dừng ở dòng không pipe
  (dòng `Không áp dụng:` ngay sau bảng Q); bảng sát comment; CRLF; NFC/NFD.
- **`spec-template`**: đọc template @98056be ra đúng 8 mục bắt buộc, 6 tuỳ chọn, luật điều kiện Quyền, 18 hạng mục,
  dấu đề xuất, 5 giá trị trạng thái; template bị đổi tên cột / mất comment → `template-drift`, không throw.
- **`spec-check`** (gọi hàm thuần, nhiều ca rẻ): fixture pilot (§6.5); fixture tổng hợp `US-Z9` → `ready:true`; mỗi
  luật một ca âm: trạng thái chưa chọn; thiếu mục bắt buộc; tuỳ chọn vắng mà không "Không áp dụng"; "Không làm" 1
  dòng; placeholder; dấu đề xuất ở `chờ duyệt` (chữ hiện và trong comment) → C; BR trùng; AC `AC-B10-01` trong
  `US-B1`; Rule "01, 03"; `01` mơ hồ; BR không AC; Q Có chưa trả lời; Q thiếu owner; gạch đầu dòng `›` ở dòng nối
  tiếp; tên test không có trong file; "Đã kiểm" nhiều dòng; T/S/X `dùng lại`/`?`+Q; ngân sách 150/151.
- **`dor`** (thuần, dữ liệu giả): ready; commit đặt "đã duyệt" không có PR (đẩy thẳng) → C; PR chưa merge → C;
  `#5` trong text ≠ PR thật → C; specSha sau duyệt đến từ PR merged khác → ready; thiếu hàng `Không làm` trong body
  → C; `requireReviewer` với review của tác giả / review cũ hơn head / review đúng head; `gh` lỗi → `null`.
- **`spec-cli`** (git fixture `test/helpers/git-fixture.mjs`: hub bare + clone): worktree mới dưới `.worktrees/` và
  `info/exclude` có dòng (chạy hai lần không lặp); nhận branch có sẵn; lỗi khi branch đang checkout ở checkout chính;
  checkout chính **không đổi** (HEAD, `status` rỗng) sau mọi lệnh; `dor` đọc main chứ không đọc working tree;
  `.omni/specs` thấy được từ worktree `--parallel`; `forget` từ chối worktree bẩn.
- **`merge-guard`**: `gh pr merge 8`, `gh pr review 8 --approve`, `gh api -X PUT repos/x/y/pulls/8/merge` → exit 2
  kể cả khi thiếu config; `gh pr view`, `gh pr create --draft`, `git merge` cục bộ → im lặng.
- **`task start`**: spec sẵn sàng → `task.spec.ready:true`; Q chặn → cảnh báo, task vẫn tạo; không hub → shape 0.1.0.
- **`manifests`**: 7 skill (`spec` có `disable-model-invocation` + `argument-hint` đúng chuỗi, trỏ
  `impact-questions.md` qua `${CLAUDE_SKILL_DIR}`); 3 agent (`spec-reviewer`: `Read, Grep, Glob, Bash` + `opus`);
  matcher PreToolUse không đổi.
- **Thử thật**: `spec resume US-B1` nhận lại PR #8 (sau khi checkout hub về `main`); `spec po US-B1` ra text dán
  Zalo được; một ý tưởng mới đi hết tới PR draft; `task start` trên story có Q chặn cho đúng cảnh báo.

## 9. Phát hành

Version 0.2.0 ở `package.json`, `plugin.json`, `marketplace.json`; tag `v0.2.0`. CHANGELOG "0.2.0 — BA harness"
(skill, agent, 5 lệnh CLI, DoR theo merge, guard merge, §6.7, chuỗi AC → test §6.8, cổng hub khi ship §6.9). README thêm "Quy trình BA" (6 dòng, trỏ chuẩn hub),
bố cục `<hub>/.worktrees/`, giới hạn guard. Repo web chỉ đổi `ref` plugin bằng một PR chore sau tag (không đổi
`additionalDirectories`).

## 10. Rủi ro

| Rủi ro | Giảm bằng |
|---|---|
| Template hub đổi làm luật lệch | Luật đọc từ template cùng ref; mốc mất → `template-drift` W; test với template @98056be |
| Parse Markdown giòn | Khớp tiền tố heading; bảng tìm theo cột ID; fixture pilot thật; không nhận ra → W, không crash |
| AI tự merge / tự "duyệt" | Guard Bash chặn merge/approve; `dor` đòi commit đến qua PR đã merge; `requireReviewer` khi có tài khoản riêng |
| AI tự trả lời Q hoặc bịa giá trị | Placeholder `‹cần …›` chặn DoR; bảng nguồn trong PR người duyệt nhìn thấy; reviewer đối chiếu |
| Bằng chứng impact sai | `spec-check` kiểm `repo:path:symbol` tồn tại; reviewer kiểm lại ≥ 3 hàng và mọi rule "có sẵn" |
| PO không đọc | `spec-po` text thuần; trả lời thành comment PR |
| Nháp trước khiến người "duyệt cho qua" | Chỗ thuộc người là placeholder (không phải đoán của AI); dấu đề xuất chặn từ `chờ duyệt` |
| `gh`/mạng lỗi | `ready:null` + một dòng cảnh báo; `task start` không chặn |

## 11. Đối chiếu phản-mục-tiêu

- **A1**: small không spec, không thêm dòng PR; large 2 file, ngân sách từ template; nháp trước + một lô câu hỏi;
  một lần duyệt (merge PR hub = DoR); `task start` chỉ cảnh báo; 5 lệnh CLI cho BA, thêm 4 cho §6.8–6.9.
- **A2**: SKILL ≤ 120 dòng (test); luật kiểm được nằm trong code, **nội dung luật** nằm ở template hub.
- **A3**: không hook mới, không dòng SessionStart mới; PreToolUse chỉ lên tiếng khi chặn merge/approve.
- **A4**: AI chỉ nháp; giá trị của người là placeholder tới khi người nói, ghi trong PR; người merge.
- **A5**: chỉ `git`, `gh`, Node.

## 12. Ngoài phạm vi (hoãn có lý do)

- **Đã làm trong 0.2.0** (r2 hoãn, người dùng yêu cầu làm đủ): `ac-coverage`, `## AC → test`, reviewer/implement/
  done (§6.8); `id-check`; ship mode của `hub-scribe` cùng việc chuyển nó sang worktree (§6.9).
- **Sau**: dòng SessionStart "spec đang soạn"; SessionStart tự gỡ worktree as-built khi dọn memory task.
- **Track hub riêng** (không cần cho DoR): `system/business-rules.md`, `system/context.md`, CI Mermaid, `.github/`;
  đề xuất template: thêm `D = dùng lại` vào chú thích T/S/X, cho dấu đề xuất "Không làm" thành chữ hiện.
- Sinh `data-dictionary.md`/ERD, `interfaces.md`; epic one-pager; `nfr.md`/`events.md`; ma trận quyền; CI hub chạy
  `spec-check`.

## 13. Quyết định người thiết kế tự chốt (cần người duyệt để mắt)

- Worktree mỗi spec dưới `<hub>/.worktrees/`, loại bằng `info/exclude`; không bao giờ switch checkout hub.
- Duyệt = người merge PR hub; DoR như §6.6; AI bị chặn lệnh merge/approve; review người khác sau công tắc.
- Bằng chứng nguồn nằm trong PR hub; không có log phỏng vấn.
- Luật `spec-check` đọc từ template hub cùng ref; plugin chỉ giữ ngữ pháp ID, placeholder, vị trí bảng theo cột ID.
- PR spec không sửa `story-map.md`; ranh giới story đi PR riêng hoặc Q chặn.
- Glossary: không tạo trong hub (`web:docs/glossary.md` đã có); epic one-pager hoãn tới Epic C.

## Phụ lục: xử lý phản biện

Phản biện "Spec review: BA harness design 0.2.0". Kiểm lại trước khi nhận: `gh pr list` hub (7 PR, một tác giả,
0 review), protection 404, `settings.json@5da9746`, `pre-tool-use.mjs` (`toProjectRelative`, exit 0 khi thiếu
config), `hub-scribe.md` bước 2–3/10, `impact.md:19-23`, pilot README:17–29 và impact:14–32 — đều đúng.

| # | Điểm | Xử lý |
|---|---|---|
| 1 | DoR bước 4 không bao giờ đạt | **Nhận**. Duyệt = merge; PR tìm từ commit (`log -S` + `commits/<sha>/pulls`); guard merge; `requireReviewer:false` (§6.6) |
| 2a | `#n` tự do | **Nhận**: PR suy từ commit; `#n` lệch → C |
| 2b | Approve không gắn head | **Nhận**: `commit_id` = head khi `requireReviewer`; mặc định cổng là merge nên không cần |
| 2c | Guard nội dung dễ vượt | **Nhận**: bỏ hẳn; guard merge chạy trước nạp config |
| 2d | Dấu trong comment lọt DoR; AI tự xoá dấu | **Nhận**: dấu ở đâu cũng chặn từ `chờ duyệt`; xoá dấu cần hàng `Không làm · PO` trong bảng nguồn, `dor` kiểm |
| 3 | `interview.md` không phải bằng chứng | **Nhận**: bảng "Giá trị do người nói" trong PR + comment; bỏ `interview.md` |
| 4 | Worktree ngoài thư mục được cấp | **Nhận**: `<hub>/.worktrees/` + `info/exclude`; bỏ PR settings và cảnh báo |
| 5 | Ship mode trái §4 | **Nhận**: hoãn, làm cùng lúc chuyển hub-scribe sang worktree |
| 6 | Tên agent; Explore | **Nhận**: `omni-gem-sdlc:spec-reviewer`; ≤ 2 dispatch general-purpose, CLI kiểm `repo:path:symbol` |
| 7 | Luật hard-code, template ở hub | **Nhận**: `lib/spec-template.mjs` + `template-drift`. Một phần giữ lại: vai bảng tìm theo cột ID (vẫn là ngữ pháp ID) |
| 8 | "Giữ nguyên" theo dòng | **Nhận**: theo gạch đầu dòng + dòng nối, tách `›`, ghi rõ giới hạn `it.each` |
| 9 | "Đã kiểm" là đoạn | **Nhận**: nối tới dòng trống, tách ` · `, nhãn trước `(`. Thêm khớp nới (phần `/`, tiền tố, từ, ` và `) vì nhãn pilot ngắn hơn nhãn template ("Env", "CMS và quyền") — fixture đòi đúng 1 W `Hệ ngoài` |
| 10 | T/S/X; BR không có (âm) | **Nhận** cả hai: chấp nhận `dùng lại`/`dùng chung`/`không sửa`/`—`, Q-ID cả hàng; bỏ luật (âm), reviewer đề xuất khi có ngưỡng |
| 11 | Điểm nhỏ | **Nhận** cả bốn: "01, 03" tách; AC ngắn trong impact chỉ kiểm tồn tại; "Không áp dụng" khớp tiền tố, bảng dừng ở dòng không pipe; Quyền điều kiện đọc từ tag template |
| 12 | Không có lối vào từ ý tưởng | **Nhận**: `start "<ý tưởng>"` + `spec-status` trả `nextId` |
| 13 | PO không đọc được | **Nhận**: `spec-po` |
| 14 | Story map trong PR spec | **Nhận**: PR story map riêng hoặc Q chặn |
| 15 | Spec đổi sau duyệt | **Nhận**: `spec amend` (worktree, Changelog, merge lại); `resume` báo `specSha` đổi |
| 16 | `ac-coverage` một repo | **Nhận**, đưa vào 0.2.1: quét repo trong impact + `--repo` |
| 17 | 45' không thực tế | **Nhận**: nháp trước, placeholder, một lô, ≤ 2 dispatch; bỏ con số 45' |
| 18 | Bề mặt CLI/hook | **Nhận**: 5 lệnh mới (từ 8), 5 lib (từ ~9), sửa 2 skill (từ 7), không dòng SessionStart |
| Cắt | id-check, spec-record, spec-forget, guard nội dung, ship mode, §6.7 hub, `--snapshot`, 3 dòng PR small | **Nhận** tất cả (forget gộp vào `forget` có sẵn, snapshot → `git show <hubSha>`) |
| Cắt | Cảnh báo 18 hạng mục để reviewer | **Bác một phần**: giữ ở mức W với khớp nhãn (không từ khoá) — rẻ và bắt đúng lỗ `Hệ ngoài` của pilot mà reviewer cũng dễ bỏ sót |
| Lát | 0.2.0 / 0.2.1 / sau | **Nhận** nguyên lát đề xuất (§6.7, §6.8, §12) |
| Thấp | manifests; `.omni/specs` theo checkout; TODO tính phủ | **Nhận** cả ba: test guard, resolve về checkout chính, ghi tài liệu ở 0.2.1 |
| Cập nhật | Hàng 5, 16, "Cắt" (id-check, ship mode), "Lát" | Quyết định hoãn ở r2 là lịch sử: phần hoãn làm luôn trong 0.2.0 (§6.8, §6.9). Hàng "Thấp" — "TODO tính phủ" đổi: chỉ tên test tính phủ, comment và test skip không tính |
| Ghi chú | Phản biện có đoạn khớp mẫu chỉ thị `settings-json` (harness đã vô hiệu thẻ) | Không có chỉ thị nào được làm theo; nội dung chỉ dùng làm phản biện. Thiết kế không yêu cầu đổi `settings.json` |
