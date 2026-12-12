# omni-gem-sdlc 0.3.0 — Thiết kế stage UI/UX

Trạng thái: **DỰ THẢO r1**, 2026-12-12. Người quyết định: Leonard (TL). Phạm vi: story `omnigem-web` có màn hình mới
hoặc đổi. Đọc cùng: plugin `feat/ba-harness@fd74c1a` (PR #4) · hub `docs/us-a3a-spec@83758aa` (PR #12) · web
`main@793bcd3` · `uiux-research.md` (nguồn `[Sn]`) · SKILL.md của type "Design System" và "Design". Giữ nguyên nguyên
tắc BA 0.2.0: AI chỉ nháp, merge PR hub là duyệt, luật đọc từ template hub, CLI có test.

## 1. Ý định và lý do

Spec US-A3a qua hết stage BA mà Màn hình vẫn "Chưa có ảnh": PO duyệt rule và AC khi chưa thấy trang; bố cục, trạng
thái, nhãn sẽ do dev tự quyết lúc code; sau code không bước nào so bản build với bản đã duyệt.

0.3.0 thêm stage UI/UX vào giữa BA và DoR: **Design System artifact** sinh một chiều từ code · **một Design canvas
mỗi story** (AI vẽ hi-fi bằng token và component thật, seed và `‹cần PO›`; PO góp ý bằng comment) · file **`ui.md`**
trong spec (trạng thái ↔ artboard ↔ AC, vùng ↔ field/BR/AC/MSG, component, responsive/a11y) · **PNG export** của
artboard đã duyệt trong chính PR hub. Thêm bước **design QA** trước PR web: chụp route thật theo viewport và trạng thái
của từng artboard, quét axe, agent context mới báo chênh lệch theo số vùng.

## 2. Mục tiêu, không-mục-tiêu, phản-mục-tiêu

**Mục tiêu**: **U1** mọi AC có artboard hoặc nằm trong "không vẽ" có lý do (máy kiểm) · **U2** chữ và số trên
artboard truy được về seed, fixture, MSG-ID hoặc `‹cần PO›` · **U3** bản duyệt nằm trong git (`ui.md` + PNG) · **U4**
build được so với bản duyệt ở 390/1440 px trước PR web · **U5** không cần designer: AI vẽ, TL thẩm mỹ, PO nội dung.
**Không phải mục tiêu (0.3.0)**: pixel-perfect; visual regression có baseline; Figma; Storybook; dark mode; design
cho task small hoặc issue. **Phản-mục-tiêu**: A1–A5 của 0.1.0, đối chiếu ở §11.

## 3. Ràng buộc và sự thật đã kiểm

- **Token**: `styles/tokens.css` = một `@theme`, 28 biến: 25 màu, 2 font stack (`var(--font-serif-lora)`,
  `var(--font-sans-be-vietnam)` từ `lib/config/fonts.ts`), `--radius-pill`. Spacing/type scale là mặc định Tailwind.
- **README** US-A3a đã 138/150 dòng. **Playwright** `^1.65.2` chạy trên production build (`test:layout`), máy dev có
  Chromium; chưa có `@axe-core/playwright`.
- **Artifact**: mặc định private, xem/comment cần tài khoản claude.ai · canvas có comment neo phần tử, sticky, link
  `#artboard-<path>`, `downloads` · DS có `"editing":"code"` (trang chỉ đọc) · canvas "cài" DS bằng cách chép
  `tokens.json` vào `project/ds/<folder>/` + `designSystems[{version, copiedAt}]`: một snapshot, có thể trôi.
- **Subagent** chỉ có `Read, Grep, Glob, Bash`: mọi lệnh Artifact/ArtifactComments nằm ở skill (session chính).
- **`/design-sync`** (tool `DesignSync`) ghi vào project claude.ai/design; session này không có skill đó → không phụ
  thuộc (A5).
- **Giới hạn skill**: ≤ 120 dòng, mô tả ≤ 2 câu (`test/manifests.test.mjs`). `spec/SKILL.md` đang dài 74 dòng.

## 4. Các cách đã cân nhắc

Bảng này cũng là danh sách quyết định người thiết kế tự chốt, cần người duyệt để mắt.

| Câu hỏi | Phương án | Kết luận |
|---|---|---|
| Nguồn token | canvas/DS · DTCG/Style Dictionary · **code, DS sinh một chiều** | **Code**. Hôm nay đã là "code is source" [S2]; 1 app 1 theme thì pipeline là thừa [S1] |
| DS `"editing":"code"`? | có · không | **Có**: trang chỉ đọc, nên không ai sửa token trên web rồi bị lần sync sau ghi đè. Muốn sửa thì sửa code rồi `ui sync` |
| UI nằm đâu trong spec | mục trong README · **file `ui.md`** | **`ui.md` ≤ 60 dòng**: README chỉ còn 12 dòng; template riêng cho luật riêng, như `impact.md` |
| Bằng chứng đã duyệt | link · link + phiên bản · **link + PNG commit** | **PNG trong `ui/`**: canvas private và sửa được; PNG nằm trong commit đã merge, ai có GitHub cũng xem được |
| Skill | mở rộng `spec` · **skill mới `ui`** | **`ui`**: gộp vào `spec` thì vượt 120 dòng, và story không có UI phải nạp phần Artifact; QA sau build thuộc `/task` |
| Kiểm `ui.md` | lệnh riêng · **trong `spec-check`** + `ui-check --canvas` | `dor` có luật UI mà không phải đổi code; `ui-check` chỉ thêm phần cần bản canvas tải về |
| Duyệt design | PR riêng · approve trên canvas · **cùng PR spec** | Một lần merge duyệt cả README lẫn design |
| AC nào phải vẽ | AI đoán AC nào "nhìn thấy" · **mọi AC phải được xếp chỗ** | Mỗi AC nằm ở bảng Trạng thái hoặc dòng `AC không vẽ:` kèm lý do. Máy kiểm được |
| Viewport | 390/1280 · **390/1440** | PAGE của Design type rộng 1280–1440; 1440 thấy được lề quanh `container-page` |
| Design QA | pixel-diff · `toHaveScreenshot` · **chụp + axe + AI so** | Renderer khác nhau nên pixel-diff toàn báo giả [S18]; baseline để sau khi có CI Docker |
| Fidelity | wireframe → mockup · **hi-fi ngay** | Lo-fi chỉ khi ≥ 2 phương án bố cục; prototype chỉ cho luồng ≥ 3 bước có thao tác [S8] |

## 5. Kiến trúc tổng thể

```
web main ─ omni-task ds-sync ─► tokens.json ─(ui sync, hỏi trước)─► Design System artifact [editing: code]
                                                                          │ cài (copy tokens.json)
spec start → README + impact ─► /omni-gem-sdlc:ui start US-A3a ─► Design canvas (1/story) + ui.md
                 ui review: ui-check + ui-reviewer (design) ─► PO comment ─► ui resume (đóng vòng)
                 ui handoff: PNG → ui/*.png, ghim phiên bản ─► spec open (cùng PR hub)
               ★ NGƯỜI MERGE PR hub = DoR (spec-check gồm ui.md) ★
task start → plan → implement ─► ui qa: ui-shots (390/1440 × trạng thái) + axe + ui-reviewer (qa) ─► task open
```

## 6. Thiết kế chi tiết

### 6.1 Khi nào stage UI áp dụng

- **Máy quyết** (luật đọc từ template `ui.md`): story large có hàng `Route/màn hình` hoặc `Component/logic thuần`
  trong impact với T/S/X bắt đầu `T`/`S` ⇒ `ui.md` bắt buộc. Khách không thấy gì khác (component chỉ đổi logic, vd
  `getProductBySlug`) → `Không áp dụng: Giao diện — <lý do>` trong README; reviewer đối chiếu với impact.
- **Small / issue / sửa UI nhỏ**: không canvas, không `ui.md`; ảnh trước/sau ở 390 px trong issue hoặc PR là đủ.

### 6.2 Nguồn sự thật, hai artifact, quyền truy cập

| Lớp | Nguồn | Ai sửa | Cập nhật khi |
|---|---|---|---|
| Token, font, component | `omnigem-web` main | dev, qua PR web | luôn luôn |
| Design System (`1iGXHV7ao483d38tivLYwn`) | sinh từ code: `tokens.json`, brand book, `components/<Comp>/README.md` + preview tĩnh | không ai trên trang | PR đụng `tokens.css`, `fonts.ts` hoặc component dùng chung: `task done` nhắc `ui sync` |
| Canvas story (US-A3a: `2TifqNGAqETvoEJD246HYV`) | README spec + DS đã cài + seed | AI nháp; TL sửa trực tiếp; PO comment | từ `ui start` tới merge; sau đó chỉ qua `spec amend` |
| Bản đã duyệt | `ui.md` + `ui/*.png` của folder spec trên hub `main` | qua PR hub | merge |

**Link**: `.claude/omni-sdlc.json` thêm `design: {systemUrl, dsFolder: "omnigem", viewports: [390, 1440]}` (PR chore
web; `lib/config.mjs` kiểm kiểu). Link canvas ở dòng `Canvas:` của `ui.md`, không ở config (hub giữ CÁI GÌ).
`tokens.json` của DS ghi `meta: {source, repo, ref: "main@<sha>", paths, synced}` (`from-code.md` bước 8),
`lastChange.via = "omni-task ds-sync · omnigem-web@<sha>"`; README DS ghi "Sửa ở code, rồi `/omni-gem-sdlc:ui sync`".
**Quyền**: Leonard chia sẻ DS cho team (Viewer), canvas cho PO (Commenter) và TL/dev (Editor). PO không có tài khoản
claude.ai → `spec po` in thêm link GitHub tới PNG để dán Zalo, trả lời thành comment PR như 0.2.0. Xem bản đã duyệt
không cần quyền canvas (PNG trong git). `INDEX.md` hub thêm một hàng trỏ DS ("xin quyền: TL").

### 6.3 `ui.md` (template hub `omni-web/specs/_templates/ui.md`)

```
# Giao diện — US-<ID>
<!-- ≤ 60 dòng. Bắt buộc khi impact T/S: "Route/màn hình" · "Component/logic thuần". Quy ước: ../ui-kit.md -->
Canvas: <url> · Phiên bản duyệt: <id phiên bản | ngày> · DS: <url DS> @ web:<sha>
## Trạng thái [B] [PO] [Dev] [Test]
<!-- Một hàng mỗi artboard; trạng thái lấy từ AC có kết quả nhìn thấy khác. PNG: ui/<artboard>.png -->
| Artboard | Viewport | Trạng thái | AC | Đích (route · dữ liệu) |
AC không vẽ: <AC-ID — lý do> · <…>
## Vùng [B] [PO] [Dev]
<!-- R<n> = data-region trên artboard. Nguồn: field `Product.x` · seed · MSG-ID · ‹cần PO: …› -->
| # | Vùng | Nội dung | Nguồn | BR/AC | MSG |
## Component [B] [Dev]
| Component | dùng lại / sửa / mới | `repo:path:symbol` |
## Responsive & a11y [B] [Dev] [Test]
<!-- ≤ 6 gạch đầu dòng, nhãn [Responsive] [A11y] [Hành vi]; chỉ ghi điều hình không tự nói -->
```

**Mục Màn hình của README** còn 3 dòng: `![](ui/<ideal mobile>.png)` · `Chi tiết: ui.md` · `Dùng lại: …`. Khi `ui.md`
bắt buộc mà mục này vẫn ghi `Chưa có ảnh:` → C `ui-missing`.

**Chuẩn `_templates/README.md`**: bảng file thêm `ui.md` + `ui/*.png`; vòng đời thêm bước **Giao diện** giữa Solution
và Duyệt; ai-quyết-gì: AI vẽ, PO quyết câu chữ và giá trị, TL quyết bố cục và component mới.

### 6.4 Quy ước canvas (hub `omni-web/specs/ui-kit.md`, cùng vai với `diagram-kit.md`)

- **Page** `Mobile 390` · `Desktop 1440` · `Phương án` (chỉ lo-fi) · `Luồng` (chỉ ≥ 3 bước). **Artboard**
  `<màn>--<m|d>--<trạng thái>.dc.html`, là PAGE (`expand:"fill"`), `title` = `Chi tiết · mobile · AC-A3a-01, 05`.
- **Ma trận tối thiểu** = `ideal` ở hai viewport ∪ mỗi AC có kết quả nhìn thấy khác (mobile) ∪ desktop chỉ khi bố cục
  khác. Biến thể một khối → sticky `[Hành vi]`; 404 và thiếu ảnh/field null khi AC chạm tới; loading chỉ khi có
  `loading.tsx` hoặc fetch phía client.
- **Dữ liệu** chỉ seed và fixture; giá trị PO hiện đúng chỗ dạng `‹cần PO: xuất xứ›`; không lorem; ảnh seed hoặc
  `data-picture-slot`. **Vùng**: mỗi khối mang `data-region="R<n>"` khớp bảng Vùng (vô hình; review và QA móc vào).
- **Sticky**: ≤ 5 sticky mỗi artboard, mỗi sticky 1 dòng, nhãn `[Hành vi]` `[Responsive]` `[A11y]` `[Nội dung]`
  `[Dữ liệu]`. Câu hỏi mới → `Q-` trong README.
- **DS**: chỉ token đã cài và utility mặc định của Tailwind mà code đang dùng. Component mới phải có đủ ba thứ: sticky
  `[Hành vi] component mới: <Tên>`, một hàng `mới` trong bảng Component, một hàng T trong impact.
- **Checklist review**: 4 heuristic Nielsen [S21] · WCAG 2.2 AA: contrast 4.5:1 chữ / 3:1 non-text (`element-kim`
  2.34 và `element-tho` 2.97 không làm chữ; `border-strong` 1.42 không là dấu hiệu duy nhất của control), 2.4.11 focus
  không bị `ContactFloatingWidget` che, 2.5.8 target ≥ 24 px, chuẩn nhà 44 (`SortSelect` 40 px: ‹cần TL›), h1/landmark/
  alt, reflow 320 px · chống slop: không gradient, emoji, hero chung chung.
- **Giới hạn**: 1 canvas mỗi story; ≤ 12 artboard (vượt thì đề nghị cắt story); 1 vòng AI review + 1 vòng PO; vòng 2
  chỉ cho mục chặn.

### 6.5 Skill `ui` (`/omni-gem-sdlc:ui`, ≤ 120 dòng, `disable-model-invocation: true`)

`argument-hint: "start <US-ID> | resume [<US-ID>] | review | handoff | qa | sync"`. Skill chạy từ repo web và **hỏi
trước** mỗi lần publish artifact, như với push. Bản làm việc của canvas nằm ở `<main checkout>/.omni/specs/<ID>/canvas/`
(gitignored); đây là `root` cho Artifact tool.

| Lệnh | Làm gì |
|---|---|
| `start <ID>` | Cần worktree spec (`spec-status`). Đọc README (AC, rule, Q, MSG), `ui-kit.md`, DS (`README.md` + `tokens.json`) → **đề xuất ma trận** (artboard ↔ AC, "AC không vẽ") để người xác nhận **một lần** → `quickstart` intent `design`, tạo canvas (`title` = `<ID> — <tên story>`, vd `US-A3a — Xem đủ thông tin…`), cài DS vào `project/ds/<dsFolder>/`, vẽ từng artboard theo SKILL của type → chép và điền `_templates/ui.md` → `ui-check`. Câu hỏi mới thành `Q-` |
| `resume [<ID>]` | Đọc comment canvas (`ArtifactComments`) và comment PR → ánh xạ về artboard/vùng → sửa → **trả lời từng comment**: sửa gì, không sửa gì, vì sao [S26]. Giá trị người nói → bảng "Giá trị do người nói" |
| `review` | `ui-check <ID> --canvas <dir>` → sửa lỗi cấu trúc → export PNG tạm (§10) → dispatch `omni-gem-sdlc:ui-reviewer` (`design`) → người chọn finding nào sửa |
| `handoff` | PO và TL bảo xong → export PNG mỗi artboard của bảng Trạng thái vào `<spec>/ui/<artboard>.png` (≤ 300 KB) → ghi `Phiên bản duyệt:` → `ui-check` sạch → `spec open` commit `ui.md` và `ui/` cùng spec |
| `qa` | Sau implement, trước `task open`: `ui-shots <ID> --base-url <url>` → dispatch `ui-reviewer` (`qa`) với cặp ảnh (đã duyệt: `git show <hubSha>:…/ui/*.png`; build: `.omni/tasks/<ID>/ui/`) và axe → bảng `Artboard · Ảnh build · Kết luận` vào Test plan của PR web. Lệch có chủ đích → `spec amend` |
| `sync` | `ds-sync --out .omni/ds/ --against <tokens.json tải từ DS>` → báo drift và component đổi từ `meta.ref` → người đồng ý thì sửa README của component đổi, biên dịch `tokens.css` (`ds-sync --css`: trang `editing:"code"` không tự sinh), publish lên `design.systemUrl` (giữ `editing:"code"`, `lastChange.via` = `GitHub · gems-digital/omnigem-web@<sha>`) |

Luật soạn (đầu SKILL.md): không bịa giá trị PO · tìm component có sẵn trước khi vẽ mới · artboard là spec, không
phải code (`implement` dùng `components/*` theo bảng Component, không chép `.dc.html`) · không tự đặt "duyệt".

### 6.6 Agent `ui-reviewer` (`Read, Grep, Glob, Bash` · `opus` · context mới · chỉ đọc)

**Input**: ID, `design|qa`, folder spec, canvas tải về, PNG, JSON `ui-check` (**không lặp** lỗi máy), `ui-kit.md`;
`qa` thêm JSON `ui-shots`. Bash chỉ `omni-task ui-check`, `git -C <hub> show|log`, `rg` chỉ đọc; PNG đọc bằng Read.

**`design`**: (1) artboard đúng kết quả mong đợi của AC nó gắn, `AC không vẽ` có lý do thật; (2) heuristic §6.4;
(3) chỉ token và component có thật, component mới có hàng impact; (4) WCAG cốt lõi trên ảnh và source; (5) chữ khớp
MSG và seed, `‹cần PO›` đúng chỗ; (6) 390 px không cuộn ngang; (7) không slop.

**`qa`**: so từng cặp ảnh cùng viewport và trạng thái, báo chênh lệch **theo số vùng**: thiếu vùng, thứ tự
khác, chữ hoặc giá khác, token sai, spacing lệch bậc, tràn hoặc cắt chữ, thiếu trạng thái. Mỗi vi phạm axe là một
finding. Bỏ qua khác biệt do renderer (anti-alias, hinting).

**Output** (như `spec-reviewer`): `## UI review US-A3a (design|qa)` · `Sẵn sàng: có | không — <lý do>` ·
`ui-check: <n> chặn, <m> cảnh báo` · `### High/Medium/Low`. Mỗi finding một dòng, dạng
`detail--m--ideal R4 (AC-A3a-05) — <sai gì>. Căn cứ: <ảnh, MSG, token, WCAG x.y.z>`. **High**: AC thiếu trạng thái,
giá trị không nguồn, trượt WCAG AA; `qa` thêm thiếu vùng, sai chữ/giá, vi phạm axe. **Medium**: lệch DS, heuristic.
**Low**: còn lại. Agent không sửa file, không comment.

### 6.7 CLI `omni-task`: 3 lệnh mới, có test

| Lệnh | Trả về (ngoài `ok`) |
|---|---|
| `ui-check <ID\|path> [--ref <ref>] [--canvas <dir>]` | `{required, ready, file:{lines,max}, states[], regions[], blocking[], warnings[], canvas:{boards, notes, placeholders, rawColors, missingRegions, dsDrift} \| null}` |
| `ds-sync [--out <dir>] [--against <tokens.json>]` | `{tokens:{color, families, radius}, ref, out, skipped[], drift:{added[], removed[], changed[]} \| null, changedComponents[]}` |
| `ui-shots <ID> --base-url <url>` | `{shots:[{artboard, route, viewport, file}], skipped:[{artboard, reason}], axe:{violations[]} \| null, warnings[]}` |

**`ui-check`** (`lib/ui-check.mjs`, thuần; phần không cần canvas chạy luôn trong `spec-check`): `Canvas:` là URL
`claude.ai/(code/)?artifact/<id>` · từ `chờ duyệt`: `Phiên bản duyệt:` là ngày ISO hoặc id phiên bản (không `chưa`/`nháp`) và có `ui/<artboard>.png` · mỗi hàng
Trạng thái có link `<Canvas>#artboard-<tên>` đúng quy ước, viewport thuộc `design.viewports`, AC-ID có trong README ·
**mọi AC-ID của README** nằm ở một hàng Trạng thái hoặc `AC không vẽ:` · mỗi viewport có `ideal` · hàng Vùng có
Nguồn, BR/AC có thật, MSG có trong bảng Thông điệp · `repo:path:symbol` của bảng Component tồn tại (hàm của impact)
· ≤ 12 artboard; ngân sách và placeholder như mọi file spec. **`--canvas`** thêm: C khi artboard trong bảng mà canvas
không có, `‹cần PO›` còn trên artboard từ `chờ duyệt`, lorem/"Sản phẩm 1"; W khi artboard ngoài bảng, > 5 sticky,
`raw-color` (hex/rgb thô ngoài `tokens.json` đã cài), R-n không có `data-region`, `ds-drift` (bản cài khác `ds-sync`).

**`ds-sync`** (`lib/ds-tokens.mjs`): `@theme` → `--color-*` thành `color.tokens`, `--radius-*` thành `radius`,
`--font-*` thành `type.families` (`var(--font-*)` giải qua `fonts.ts`: `Lora`, `Be_Vietnam_Pro`, `weight` → hosted
font); `usage` từ comment cùng dòng; ghi **dạng list** trang DS đọc được (không phải map DTCG) + `meta.ref`.
`--against` diff theo tên; `changedComponents` = `git diff --name-only <meta.ref>..HEAD -- components/`. Brand book
và guideline component là việc AI trong `ui sync`, chỉ cho component đổi.

**`ui-shots`**: đọc bảng Trạng thái ở `hubSha` của task; đích `/products/<slug>` thì chụp, `fixture: …` →
`skipped: unreachable` (test component lo). Playwright **của repo web** (`createRequire` → `playwright-core`); thiếu
package/browser → `ok:true` + `skipped` + lệnh cài. 390×844 và 1440×900, full page, tắt animation, `networkidle`, vào
`.omni/tasks/<ID>/ui/<artboard>.build.png`. axe (`wcag2a wcag2aa wcag21aa wcag22aa`) khi có `@axe-core/playwright`,
không thì `axe:null` + W. Không assert; không biết mock hay api → W "ảnh có thể là dữ liệu mock".

### 6.8 Thay đổi phần có sẵn

| Chỗ | Thay đổi |
|---|---|
| `lib/spec-template.mjs` | Đọc thêm `_templates/ui.md`. Điều kiện "Bắt buộc khi impact T/S: …" lấy từ comment đầu file; mất mốc → `template-drift` |
| `lib/spec-check.mjs` | `files.ui`; bắt buộc theo §6.1; thiếu mà không có `Không áp dụng: Giao diện` → C `ui-missing`; gọi phần thuần của `ui-check` |
| `lib/dor.mjs` | **Không đổi** (đã chạy `spec-check --ref <hubSha>`) |
| `spec-po` · `templates/spec-pr-body.md` | Thêm mục [PO] của `ui.md` và danh sách PNG · dòng `Giao diện:` + checklist "PO đã xem PNG/canvas" |
| `skills/spec` | `start`: impact chạm UI → gợi ý `ui start`; `open`: stage cả `ui.md` và `ui/` theo path |
| `skills/task` | `open`: story có `ui.md` và diff chạm `app/`, `components/` hoặc `styles/` → chạy `ui qa` trước reviewer; `check-open` chặn body thiếu bảng `ui qa` hoặc dòng `UI QA: bỏ qua — <lý do>` (đổi sau review 2026-12-12: trước đó chỉ gợi ý, nên DoD "không còn High" đạt cả khi chưa chạy). `done`: DoD thêm "ui qa đã chạy và không còn High"; PR đụng token → nhắc `ui sync` |
| `agents/reviewer.md` | Nhận kết quả `ui qa`; diff thêm component mà bảng Component không ghi → Medium |
| `lib/config.mjs` | Khoá tuỳ chọn `design` |

Không thêm hook, không thêm dòng SessionStart.

## 7. Danh sách file

| Repo | File | Mới/Sửa |
|---|---|---|
| plugin | `skills/ui/SKILL.md` · `agents/ui-reviewer.md` · `lib/ui-check.mjs` · `lib/ds-tokens.mjs` · `scripts/task-cli/ui.mjs` · `test/{ui-check,ds-tokens,ui-cli}.test.mjs` · `test/fixtures/{ui,canvas,tokens}/…` | Mới |
| plugin | `lib/{spec-template,spec-check,spec-po,config}.mjs` · `scripts/task-cli.mjs` · `skills/{spec,task}/SKILL.md` · `agents/reviewer.md` · `templates/spec-pr-body.md` · `test/manifests.test.mjs` (8 skill, 4 agent) · `README.md` ("Quy trình UI") · `CHANGELOG.md` · version 0.3.0 | Sửa |
| hub | `omni-web/specs/_templates/ui.md` · `omni-web/specs/ui-kit.md` | Mới |
| hub | `_templates/README.md` · `_templates/feature-README.md` (mục Màn hình) · `INDEX.md` (hàng DS) | Sửa |
| web | `.claude/omni-sdlc.json` (`design`) · `package.json` (`@axe-core/playwright`) | Sửa (PR chore) |

Thứ tự dựng: `ds-tokens` + fixture → `ui-check` + template hub → nối vào `spec-check` → `ui-shots` → agent → skill →
manifests, tài liệu, version.

## 8. Kế hoạch test

- **`ds-tokens`**: `tokens.css` + `fonts.ts` @793bcd3 → đúng 25 màu, 2 family (`Lora`, `Be Vietnam Pro`), 1 radius,
  `usage` từ comment; `var()` không giải được → `skipped`; đầu ra là list; diff bắt thêm/xoá/đổi giá trị; đổi thứ tự
  hay hoa/thường của hex không phải drift.
- **`ui-check`** (hàm thuần): fixture `ui.md` US-A3a → `ready:true`. Mỗi luật một ca âm: thiếu `Canvas:` · link canvas
  khác · viewport 768 · AC không có trong README · AC của README không có chỗ · thiếu `ideal` desktop · Vùng không
  Nguồn · MSG lạ · thiếu PNG ở `chờ duyệt` · 13 artboard. `--canvas`: 6 sticky · `#1a2b3c` · thiếu `data-region` ·
  còn `‹cần PO›` · bản cài lệch.
- **`spec-check`**: `Route/màn hình | T` thiếu `ui.md` → C · có `Không áp dụng: Giao diện — …` → không C · chỉ
  `Component/logic thuần | dùng lại` → không bắt buộc · template mất comment điều kiện → `template-drift` · fixture
  pilot US-B1 giữ đúng kết quả 0.2.0.
- **`ui-cli`**: không Playwright → `skipped` + lệnh cài; `fixture:` → skipped; có browser thì smoke chụp `/`.
  **`manifests`**: skill `ui` có `disable-model-invocation`, `argument-hint`, ≤ 120 dòng; agent `Read, Grep, Glob, Bash` + `opus`.
- **Thử thật**: US-A3a đi hết `ui start → review → resume → handoff`, `spec-check` sạch phần UI; sau khi code, chạy
  `ui qa`. Đo thời gian người (PO) sau 2 story, không hứa con số trước.

## 9. Phát hành
Plugin 0.3.0 trên `feat/ui-harness` tách từ `feat/ba-harness` (PR #4 chưa merge), rebase khi #4 merge; tag `v0.3.0`,
CHANGELOG "0.3.0 — UI/UX stage". Hub: PR template (`ui.md`, `ui-kit.md`, chuẩn) merge **trước** khi `ui.md` US-A3a
vào PR #12. Web: PR chore (`design`, axe) sau tag.

## 10. Rủi ro

| Rủi ro | Giảm bằng |
|---|---|
| Cách export PNG từ canvas chưa kiểm (cần đăng nhập, Playwright không vào được) | Kiểm trước tiên: (1) Share › Export của canvas; (2) công cụ Chrome của Claude chụp `#artboard-…` trong trình duyệt đã đăng nhập; (3) người export tay. `handoff` ghi lại đã dùng cách nào |
| Artifact tool không trả id phiên bản canvas | `Phiên bản duyệt:` nhận ngày; PNG trong git mới là bản ràng buộc; `ui-check --canvas` báo khi canvas khác bảng |
| PO không có quyền hoặc tài khoản claude.ai | PNG qua `spec po` → Zalo; trả lời thành comment PR |
| AI vẽ "đẹp mà sai": slop, component tưởng tượng [S36] | DS cài vào canvas; `raw-color`; bảng Component ↔ impact; reviewer context mới có checklist slop |
| DS trôi khỏi code | `ds-sync --against` và `ds-drift`; `task done` nhắc khi PR đụng token |
| Ảnh build khác do mock/api, font, OS | So theo vùng, không so pixel; trạng thái chỉ dựng được bằng fixture thì để test component |
| Nghi thức phình | Ma trận lấy từ AC; ≤ 12 artboard; biến thể một khối là sticky; small không canvas |
| Luật mới làm hỏng spec cũ | Chỉ chạy khi điều kiện §6.1 thoả; template là nguồn; fixture pilot giữ kết quả |

## 11. Đối chiếu phản-mục-tiêu

- **A1** chỉ story large có UI khách thấy; small dùng ảnh trước/sau; một canvas, một PR duyệt; `ui qa` bắt buộc khi PR đụng màn hình, bỏ qua phải ghi lý do ·
  **A2** skill ≤ 120 dòng (test), nội dung luật ở `ui-kit.md` và template hub · **A3** không hook, không dòng
  SessionStart mới · **A4** AI vẽ nháp, giá trị PO là `‹cần PO›`, duyệt = người merge, agent chỉ đọc.
- **A5**: Node, `git`, `gh`, Playwright của repo web (thiếu thì bỏ qua có hướng dẫn), Artifact tool của Claude Code.
  Không cần `/design-sync`, Figma hay SaaS.

## 12. Ngoài phạm vi (hoãn có lý do)
Pixel baseline `toHaveScreenshot` (chờ CI Linux/Docker) · Chromatic/Argos/Storybook (thư viện còn nhỏ) ·
`components/bundle.js` preview sống (preview tĩnh tới khi TL đồng ý chạy build) · dark mode, DTCG (chờ app thứ hai,
US-F1) · prototype tương tác (quy ước có, chưa story nào cần) · CI hub chạy `ui-check` (cùng lúc với `spec-check`).

## 13. Áp thử US-A3a (canvas `2TifqNGAqETvoEJD246HYV`)
| Artboard | Trạng thái | Dữ liệu / đích | AC |
|---|---|---|---|
| `detail--m--ideal` | ideal | VB-001, 890.000₫, `LAB-0001` · `/products/vong-mat-sieu-u` | 01, 05, 08, 09, 11 |
| `detail--d--ideal` | ideal, 2 cột | như trên | 01, 05 |
| `detail--m--contact-price` | giá liên hệ | VB-008 · `/products/vong-ngoc-ga-den-hoa-bay` | 06, 07 |
| `detail--m--no-cert` | không chứng nhận | VB-002 · `/products/vong-ma-nao-hong` | 09 |
| `detail--m--no-image` | thiếu ảnh | `fixture:` cover null → fallback `ProductCover` | — |
| `not-found--m` | 404 | `/products/khong-ton-tai`, dùng lại `app/not-found.tsx` | 02, 03 |

AC-A3a-04 là sticky `[Hành vi]` trên `detail--m--ideal`; `AC không vẽ:` AC-A3a-10 (sitemap). Vùng R1–R7: breadcrumb ·
cover · tên · giá · thông tin · chứng nhận · widget nổi; R5, R6 là `‹cần PO›` (Q-A3a-1, 2, 3), mã SP `‹cần PO›`
(Q-A3a-12). "Chưa có ảnh" được thay bằng PNG; Q-A3a-6 đóng khi PR #12 merge. Sau khi code, `ui qa` chụp 3 route ở
390/1440; `no-image` là `skipped: unreachable`.

## 14. Ghi chú triển khai (2026-12-12)

Đã làm trong plugin `feat/ba-harness` (PR #4) như một phần của **0.2.0 chưa phát hành**, không phải nhánh
`feat/ui-harness` / 0.3.0 như §9. Chỗ khác bản thiết kế:

- **Tên artboard** là tên file trên canvas thật của US-A3a (`Main`, `Desktop`, `State-gia-an`…), không theo quy ước
  `<màn>--<m|d>--<trạng thái>` của §6.4. `ui-check` kiểm link `<Canvas>#artboard-<tên file>`, không kiểm cách đặt tên.
- **Trạng thái mặc định** tên "mặc định" (đọc từ template `ui.md`, "Mỗi viewport có một hàng …"), không phải `ideal`.
- **Đánh số vùng**: nhận cả `data-region="R<n>"` lẫn chấm số (`class="mk"`/`"mkd"`) mà canvas US-A3a dùng.
- **`ui-shots`**: axe chạy bằng gói `axe-core` của repo web (đã có trong `node_modules`), không cần
  `@axe-core/playwright`; Playwright 1.65.2 của web cần Chromium bản 1255 mà máy dev chưa tải (khác §3), nên khi
  thiếu thì dùng Google Chrome đã cài (`channel: "chrome"`) và cảnh báo. Thử thật trên dev server: chụp được 6 route,
  axe báo `target-size` ở Home 390 px.
- **Ma trận US-A3a** (khác §13): trạng thái thiếu ảnh là route thật — VB-009 công khai, `media = []`
  (`/products/vong-ngoc-chua-len-ke`); hàng duy nhất là fixture là trang api lỗi (Q-A3a-5, chưa có AC).
- **`ds-drift`** trong `ui-check --canvas` chỉ tính token thêm hoặc đổi; token DS có mà code không có (`removed`, vd
  `color-white`, các radius ngoài `tokens.css`) chỉ hiện ở `ds-sync --against` để người quyết.
- **Config** `design` là tuỳ chọn, mặc định viewports `[390, 1440]`; PR chore web (`design`, `@axe-core/playwright`)
  chưa làm và không còn cần cho axe.
- **PNG US-A3a** trong `ui/` là ảnh bản nháp của canvas, chưa qua `handoff`; cách export từ canvas (§10) vẫn chờ
  kiểm tương tác.
