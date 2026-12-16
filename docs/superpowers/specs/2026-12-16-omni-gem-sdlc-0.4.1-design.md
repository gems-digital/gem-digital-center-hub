# omni-gem-sdlc 0.4.1 — Đối chiếu lại rule bị chạm, gỡ spec đã ship, `kb-retro`

Trạng thái: **DỰ THẢO r4** — 2026-12-16 (r2: xử lý phản biện r1, Phụ lục A; r3: TL chốt §12.6–12.13 ở PR hub #25; r4: chỉnh theo
plan 0.4.1 và phản biện plan, Phụ lục B — khi Phụ lục B khác thân spec, Phụ lục B thắng). Người quyết định: Leonard (TL).
Phạm vi: bản vá trên 0.4.0 — K3 (thay thế và gỡ) và K5 (nhịp xem lại) của thiết kế 0.4.0, cộng một lỗ hổng thấy khi dùng
thật (mục 1). Đã đọc với: plugin `origin/main@8a1f8a9` (= tag `v0.4.0`) · hub `origin/main@1e84dea` (sau hub#24) · web
`origin/main@65c7acc` · api `origin/main@4e3c86f`. Nền: thiết kế 0.4.0 (`2026-12-13-omni-gem-sdlc-knowledge-lifecycle-design.md`
r4, nhất là §6.3, §6.4, §6.7, §9–§12, Phụ lục B/C), plan 0.4.0 (`plans/2026-12-14-omni-gem-sdlc-0.4.0.md`).

---

## 1. Ý định và lý do

`omni-task drift` chạy từ web ngày 2026-12-16 với ba SHA ở trên: **164 OK**, không STALE/BROKEN/DANGLING. Sạch nhờ một
người sửa tay. Sự cố thật:

| Bước | Chuyện gì xảy ra |
|---|---|
| web#37 (`b6016d3`, merge `47864a0`) | sửa `components/seo/ArticleJsonLd.tsx`, `lib/utils/formatters.ts` (+ hai test): ngày JSON-LD có giờ và `+07:00` |
| hub#22 (scribe 0.4.0) | chỉ sửa `omni-web/features/F-blog.md` (`verified-at: web@b6016d3`); body ghi "Không chạm `business-rules.md` (spec-ship không có rule nào để move)" |
| `drift` sau merge web#37 | STALE: **BR-BLOG-07** (mốc `web@ddf11a4`: `ArticleJsonLd.tsx`, `ArticleJsonLd.test.tsx`), **BR-PRICE-01** (mốc `web@2735048`: `formatters.ts:priceLabel`) |
| hub#23 (tay, merge 03:54Z, **trước** hub#22 03:58Z) | người đọc lại code, nâng `Đối chiếu` hai dòng lên `web@65c7acc` (merge commit trên main), body ghi lý do từng rule |
| hub#24 (merge 04:22Z → `1e84dea`) | `docs: ship US-I1`: README `Trạng thái: đã ship` — US-I1 thành ứng viên `spec-retire` đầu tiên |

Gốc: scribe chỉ ghi `Đối chiếu` cho dòng **mới chuyển vào** (`agents/hub-scribe.md:34`: "Leave the marks of rows already
in the catalogue alone"); rule có sẵn mà diff chạm thì chờ `drift`. Hai phần hẹn cho 0.4.1 (0.4.0 §9) cũng chưa có: gỡ
tài liệu quá trình của spec đã ship và `kb-retro` có nhắc.

## 2. Mục tiêu, không-mục-tiêu, phản-mục-tiêu

**Mục tiêu**
- K6. **Đối chiếu lại ngay trong PR hub**: dòng BR/F-doc có anchor bị diff chạm được đọc lại; đúng → nâng mốc cùng PR hub,
  kèm "vì sao vẫn đúng"; sai → câu hỏi TL. Tập dòng do **máy** tính; phần scribe sửa do máy kiểm; mốc không mục theo cách merge.
- K3 (0.4.0). `spec-retire <ID>` chạy được trên US-I1, amend lại được; `## Đã bỏ` / `## Retired` / `Thay bởi` có mẫu.
- K5 (0.4.0). `/omni-gem-sdlc:kb-retro` và dòng nhắc SessionStart sau 14 ngày, không thêm lượt mạng.

**Không phải mục tiêu**: §11; không đổi luồng BA/UI, cổng hub ở CI web/api. **Phản-mục-tiêu**: giữ A1–A5 (0.1.0) và R1–R4 (0.4.0). R1: đối chiếu lại chỉ đổi phần mốc và path anchor đã đổi tên;
chuyển dòng xuống `## Đã bỏ` là phép một mục. R2: không tự sửa `AGENTS.md`. R3: không DSL nén, vector DB, graph. R4: mọi
kiểm tra chạy sau đọc `origin`, không đọc memory máy (`research.md`, `decisions.md`).

## 3. Ràng buộc và sự thật đã kiểm

**Mục 1 — đối chiếu lại**
- Scribe không chạy `omni-task`; caller truyền JSON (`agents/hub-scribe.md:17`; `skills/hub-update/scribe-dispatch.md:9`,
  `:14`). Mọi tập dòng và mọi kiểm lại tính ở `scribe-dispatch`, không trong agent.
- `drift` chỉ đọc `origin/<default>` của từng repo (`scripts/task-cli/knowledge.mjs:131-135`, `:197-201`, `:216`). Ở `task
  open`, code của PR **chưa** ở `origin/main` → **`drift --only <BR>` như TL viết không thấy chính diff đó**. Thiết kế lại:
  `drift --touched` đọc repo đang chạy ở commit `HEAD` (§6.1).
- Anchor không mang ID dòng: `AnchorRef.from` chỉ có `repo/file/line` (`lib/drift.mjs:58-65`); `ruleAnchors` đọc ID ở ô
  đầu (`:216`) rồi bỏ; `Finding.source` là `hub:<file>:<line>` (`:515`). Cần thêm `owner`.
- `diffSince` (`scripts/task-cli/trace.mjs:81-97`) so với working tree, chỉ giữ dòng thêm → không dùng lại được.
- Một hub PR gom nhiều PR code của task (`scribe-dispatch.md:12`, ca thường) và `origin/main` hub chạy tiếp sau khi nhánh
  được cắt → so hub `origin/<default>` với nhánh scribe sẽ báo nhầm; mốc so phải là **đầu nhánh ngay trước dispatch**
  (`hub-worktree` đã trả `head`, `scripts/task-cli/ship.mjs:323`).
- **Mốc có thể mục**: web, api, hub bật squash và rebase merge, không tự xoá branch (`gh api repos/…`). Mốc là head của PR
  (`hub-scribe.md:31`); squash/rebase thì head chỉ sống nhờ nhánh chưa xoá (api#2); mất object → `UNVERIFIED` "not in repo"
  (`knowledge.mjs:63-67`). hub#23 dùng merge commit trên main (`web@65c7acc`) — bền; K6 không được làm mốc kém bền hơn.
- Đường "Không đổi hành vi" (`skills/task/SKILL.md:64`) không gọi scribe; PR đó chạm file có anchor thì STALE sau merge.
- `business-rules.md:9` "file này lệch code thì sửa file này" và `hub-scribe.md:35` ("write what the code does") mâu
  thuẫn TL chốt 1 cho rule **có sẵn**; dòng 35 chỉ đúng cho rule **mới chuyển vào** lúc ship.

**Mục 2 — `spec-retire`** (đối chiếu §6.4 của 0.4.0 với code; **làm được, phải sửa bốn chỗ**)
- Truy vết, chống trùng ID chỉ đọc **README** (`trace.mjs:472-480`, `:499-514`; `scripts/task-cli/ship.mjs:62-80`). Agent
  dev, reviewer, research, `check-open` đọc `impact/solution/ui` ở `task.spec.hubSha` (`agents/frontend-dev.md:20`,
  `backend-dev.md:20`, `reviewer.md:35`, `skills/research/SKILL.md:16`, `pr.mjs:217`) — task đang chạy không ảnh hưởng.
- **Vỡ 1**: `spec-check` chặn khi thiếu `impact.md` (`lib/spec-check.mjs:827-832`) và ảnh tương đối không còn (`:541-545`);
  `dor` cộng mọi chặn đó (`lib/dor.mjs:92`); `spec-check`, `dor`, `ui-check` cùng qua `scripts/task-cli/spec.mjs:179`.
- **Vỡ 2**: README US-I1 nhúng `![…](ui/Main.png)` và `[ui.md](ui.md)` (`omni-web/specs/US-I1-blog/README.md:36-37`); `drift`
  không quét `omni-web/specs/**` (`lib/drift.mjs:344`) nên link chết không ai báo.
- **Vỡ 3**: `hub-worktree` bắt buộc có task (`scripts/task-cli/ship.mjs:241`, `:249-250`).
- **Vỡ 4**: không CLI nào commit hay push (không có `'commit'`/`pr create` trong `lib/`, `scripts/`); skill làm
  (`skills/spec/SKILL.md:59-61`). Amend là `spec-start <ID> --amend`, worktree mới từ main (`skills/spec/SKILL.md:70`,
  `scripts/task-cli/spec.mjs:385-389`) — trên spec đã gỡ sẽ thiếu `impact.md` (Vỡ 1).
- F-doc của story: `Feature liên quan:` hoặc `F-<slug>` (`lib/ship.mjs:364-375`, `:511-513`) → US-I1 là `F-blog`, có trên main.
- US-I1 trên `1e84dea`: `Trạng thái: đã ship`; `README.md` 110 dòng, `impact.md` 48, `solution.md` 25, `ui.md` 49, `ui/` 6
  PNG; không nhánh `origin/docs/*` nào có commit ngoài main chạm folder.

**Mục 3 — Đã bỏ / Retired / ADR**
- Có từ 0.4.0: `definedIds` đếm mọi hàng, kể cả dưới `## Đã bỏ` (`trace.mjs:350-358`); `readCatalogue` cũng vậy
  (`lib/ship.mjs:178-199`) → ID bỏ vẫn "đã dùng"; `drift` bỏ qua bảng dưới `## Đã bỏ`/`## Retired` (`lib/drift.mjs:48`,
  `:108-111`, `:214`); `lessonDuplicates` không báo nhầm khi chuyển dòng (`trace.mjs:384-414`); `docs/lessons.md` web/api có
  `## Retired`. Section chỉ tách ở `##` (`lib/markdown.mjs:215-218`).
- Thiếu: `## Đã bỏ` trong `business-rules.md`; `Thay bởi`/`Thay cho` ở ADR (ADR-001/002 dòng 3 chỉ `**ACCEPTED**`); mẫu ADR.
- `spec-template` đọc trạng thái rule từ mọi `"…"` sau `Trạng thái:` trong comment mục Rules (`lib/spec-template.mjs:294-295`)
  → không thêm chữ ngoặc kép vào comment đó. `drift` quét link/backtick của mọi `omni-web/**.md` trừ `specs/` (`lib/drift.mjs:343-345`).

**Mục 4 — `kb-retro`**
- SessionStart đã `git fetch --quiet` hub (mọi ref, `lib/hub.mjs:27-33`), rồi `rev-list HEAD..@{u}` và **trả sớm** khi lỗi
  (`:35-40`, ví dụ checkout hub không có upstream); `defaultBranch` đọc `origin/HEAD` local (`lib/hub-ref.mjs:62-65`). Compact
  không fetch (`scripts/session-start.mjs:344`, `:368-376`). `systemMessage` ≤ 5 dòng, dòng thừa bị cắt
  (`lib/session-context.mjs:15`, `:243-247`). `kb-retro-log.md` chưa có.
- `test/manifests.test.mjs:10-12` ghim `EXPECTED_SKILLS`, `SIDE_EFFECT_SKILLS`, `SKILL.md` ≤ 120 dòng.

## 4. Các cách đã cân nhắc

| Câu hỏi | Phương án | Kết luận |
|---|---|---|
| Tìm dòng bị diff chạm | (a) scribe tự grep · (b) `drift --only` · (c) lệnh mới · **(d) `drift --touched <base>`** | (a) LLM đoán, bỏ sót như hub#22; (b) đọc `origin/main`, không thấy diff; (d) dùng lại máy chấm của `drift`, chỉ đổi ref repo này sang `HEAD` |
| Mốc so `hubEdits` | hub `origin/<default>` · **đầu nhánh scribe ngay trước dispatch** | Cái đầu báo nhầm khi gom PR hoặc main chạy tiếp (§3) |
| Mốc bền | chỉ quy ước · **(a) merge commit only + (b) `pin-marks` + (c) đối chiếu lại khi mất** | (a) là gốc (TL quyết); (b) tất định khi chưa có (a); (c) lưới cuối |
| PR "Không đổi hành vi" chạm anchor | chặn · PR hub đối chiếu riêng · **cảnh báo + dòng Tóm tắt** | Không chặn (A1); `kb-retro` gom đối chiếu theo lô |
| `spec-retire` commit | skill làm hết · **CLI sửa + commit local trong worktree của plugin; skill push + PR** | Nội dung máy suy ra; ngoại lệ "CLI không commit" chỉ cho worktree plugin sở hữu |
| Amend spec đã gỡ | amend trên README trơ · **`spec-start --amend` khôi phục từ `Tài liệu quá trình`** | PR amend thành spec bình thường; mọi luật `spec-check` giữ |
| Thay rule qua spec | tự dò chữ `thay BR-…` · **token `[thay BR-…]`** · để người | Chữ tự do bắt nhầm "không thay BR-…" |
| Đầu vào `kb-retro` | skill tự chạy git/gh · **`kb-scan` tối thiểu: lastRetro, specs** + `drift` | Phần khác chưa có dữ liệu (§11) |

## 5. Kiến trúc

`task open`/`hub-update`: `drift --touched` (repo này @`HEAD`, hub @nhánh scribe) → owners → scribe bước 4b → dispatch kiểm
`hubEdits` từ `--hub-base`. `task done`: `pin-marks` (head → merge commit). `kb-retro`: `kb-scan` + `drift` → scribe
`reverify` + log → PR nháp; SessionStart nhắc sau 14 ngày. `spec retire`: CLI gỡ + commit trong worktree plugin, skill push + PR.

## 6. Thiết kế chi tiết

### 6.1 Đối chiếu lại dòng bị diff chạm (K6)

**`omni-task drift --touched <base> [--hub-ref <ref>] [--hub-base <sha>]`** (loại trừ `--only`, `--repos`, `--strict`).
- **Không fetch, không mở repo kia** (A1: chạy ở mọi `task open`): repo này đọc ở commit `HEAD` (object git, không working
  tree; output ghi `repos.<repo>.ref: "HEAD"`), hub ở `--hub-ref` (nhánh local của worktree scribe) hoặc `origin/<default>`
  đã có. Khoá `web`/`api` suy từ `repo` của config.
- `mergeBase = git merge-base <base> HEAD`; `paths` = `git diff --no-renames --name-only -z <mergeBase> HEAD`;
  `renames` = `git diff -M --name-status -z <mergeBase> HEAD` (dòng `R<score>`) → `[{ from, to, score }]`. Chưa commit
  không tính; `status --porcelain` khác rỗng → cảnh báo.
- `AnchorRef`, `Finding` thêm `owner: { kind: 'rule' | 'feature', id }` — chỉ cộng thêm; `renderMarkdown`, `--only` không đổi.
- **Owner bị chạm** = dòng BR (không dưới `## Đã bỏ`) hoặc F-doc có ≥ 1 anchor code/keep của repo này với path trong `paths`
  (hoặc thư mục chứa nó, `touched()`, `lib/drift.mjs:455-462`). Chấm **mọi** anchor của repo này của owner, mốc → `HEAD`
  (cùng `resolveStatuses`); anchor repo kia không chấm.
- Kết quả thêm `touched: { repo, base, mergeBase, head, paths, renames }`, `owners: [{ id, kind, source, markText, mark,
  newMark: "<repo>@<head ngắn>", touchedPaths, findings }]`; `summary`/`findings` chỉ trong các owner.
- `--hub-base <sha>` (cần `--hub-ref`): thêm `hubEdits = { rules: [{ id, change: added|removed|retired|cells, cells }],
  features: [{ id, sections }] }` giữa `<sha>` và `--hub-ref` (hàm thuần `hubEdits(before, after)`).

**Dispatch** (`scribe-dispatch.md`): §1 thêm `omni-task drift --touched <base ref> --hub-ref <branch>` (JSON nguyên văn cho
scribe) và ghi `hubBase` = `head` mà `hub-worktree` trả. §3 kiểm lại: chạy `drift --touched <base> --hub-ref <branch>
--hub-base <hubBase>`, rồi:
- (a) owner scribe báo "vẫn đúng" không còn finding khác OK;
- (b) dòng đổi `Phát biểu` hoặc `Lý do / nguồn` chỉ được là ID trong `ship.rules.toMove` (dòng thêm) hoặc `toRetire` (chuyển);
- (c) mọi dòng **ngoài** owners ∪ `toMove` ∪ `toRetire` giống từng byte; dòng owner chỉ đổi ô `Đối chiếu` và path anchor có
  trong `renames`; F-doc ngoài F-doc của task chỉ đổi `verified-at`, § Tham chiếu code, § Test giữ hành vi.
Sai → nêu ID, hỏi người: gỡ (dispatch lại chỉ để sửa) hay giữ (ghi `decisions.md` như "moved without evidence",
`scribe-dispatch.md:25`).

**Scribe — bước 4b mới** (sau bước 4, mọi task):
1. Với mỗi owner khác F-doc của bước 3, mỗi finding khác OK: đọc file ở sha mới (`git show <sha>:<path>`) và thay đổi từ
   mốc (`git diff <sha mốc> <sha> -- <path>`). `UNVERIFIED` (mốc không còn trong repo, hoặc ô không có phần cho repo này)
   → đọc **cả file**, không có diff để dựa. So với Phát biểu (BR) hoặc **Hành vi hiện tại** (F-doc).
2. **Còn đúng** → thay (hoặc **thêm**, khi ô chưa có phần cho repo này) phần mốc của repo này trong `Đối chiếu`/`verified-at`
   bằng `newMark`, giữ phần repo kia, theo ngữ pháp `web@… · api@…`. File đổi tên có trong `renames` → sửa path trong ô
   anchor. Không sửa gì khác. Body PR `## Đối chiếu lại`: một dòng mỗi owner, ví dụ
   `BR-BLOG-07: vẫn đúng — JSON-LD đổi định dạng ngày, vẫn lấy cùng publishedAt/updatedAt trang in (ArticleJsonLd.tsx:ArticleJsonLd)`.
3. **Không còn đúng, không chắc, hoặc BROKEN** (file chuyển mà không có trong `renames`, symbol/tên test biến mất) → không
   sửa dòng (mốc cũ ở lại, `drift` còn báo). Body `## Rule lệch code (cần TL/PO)`: `BR-x: rule nói "…"; code ở web@<sha> làm
   "…" (<path>:<line>)`; owner là F-doc của task → thêm dòng **Lệch so với dự định**.
4. F-doc của bước 3 chỉ nâng `verified-at` khi mọi finding khác OK của chính nó đã qua bước 1–2.
- `hub-scribe.md:34` thành "… alone, except as step 4b says"; `:35` nói rõ chỉ áp cho rule **đang chuyển vào**; rule có sẵn
  không bao giờ bị sửa Phát biểu.

**Đường "Không đổi hành vi"** (`task open` bước 5): luôn chạy `drift --touched <base ref>`; `owners` khác rỗng → nói "sau merge
`drift` sẽ báo STALE, `kb-retro` đối chiếu theo lô", thêm vào **Tóm tắt** PR code `Chạm anchor của BR-…: chưa đối chiếu lại`.

**Mốc bền** (ba lớp):
- (a) **TL quyết** (§12): web, api, hub chỉ cho merge commit (`allow_squash_merge`, `allow_rebase_merge` = false). Head của
  PR thành cha thứ hai của merge commit, sống mãi trên main.
- (b) **`omni-task pin-marks <ID>`** ở `task done` (đường thường và đường chỉ-phân-loại), khi task có PR merged mang
  `hubPrUrl`: với mỗi PR, `gh pr view --json headRefOid,mergeCommit,state`; mốc `<repo>@<head>` trong hub `origin/<default>`
  (ô `Đối chiếu`, `verified-at`) mà head **không** là tổ tiên của `origin/<default>` (`git merge-base --is-ancestor`) và
  `git diff <head> <merge> -- <path anchor của owner>` rỗng → thay bằng `<repo>@<merge ngắn>`; diff khác rỗng → giữ (`drift`
  sẽ STALE đúng). Tất định, không LLM. Không có gì để thay (ca thường khi có (a)) → no-op, không PR. Có → sửa và commit
  trong worktree `as-built` của task, skill hỏi rồi push + PR nháp `docs: pin marks <ID>`; story có lượt cuối thì chạy
  trước dispatch, cùng nhánh.
- (c) `UNVERIFIED` "mốc không có trong repo" được đối chiếu lại như STALE ở bước 4b và ở `kb-retro`.

### 6.2 `omni-task spec-retire <ID>` (K3)

**Điều kiện, CLI tự kiểm** trên hub `origin/<default>` sau fetch (lỗi → `CliError`, không sửa gì):
1. Đúng một folder spec; README `Trạng thái:` bắt đầu bằng `đã ship`.
2. F-doc (`Feature liên quan:` hoặc `F-<slug>`, `lib/ship.mjs:511-513`) có ở `omni-web/features/`.
3. README chưa có `Tài liệu quá trình:`; folder còn ít nhất một file ngoài README.
4. Không nhánh `origin/docs/<id>-retire*` nào chưa vào `<default>` (lượt gỡ khác đang mở).
5. Mọi nhánh `origin/docs/*` (kể cả `-spec*`, `-as-built*`) có commit ngoài `<default>` chạm folder
   (`git log origin/<default>..<nhánh> -- <folder>`): có PR mở (`gh pr list --head <nhánh> --state open`) → từ chối; không
   PR mở → cảnh báo (nhánh bỏ dở); `gh` lỗi → từ chối.

**Làm gì**: `sha` = `origin/<default>` lúc chạy (dạng ngắn). Worktree `<hub>/.worktrees/<id>-retire/`, nhánh `docs/<id
thường>-retire`, qua hàm chung tách khỏi `hubWorktree` (`openHubWorktree`: worktree bị xoá tay → prune; còn thay đổi chưa
commit → từ chối; nhánh chưa push → dùng lại; nhánh đang checkout nơi khác → từ chối; `hub-worktree` giữ hành vi, test cũ
không đổi). Trong worktree:
- `git rm -r --quiet -- <mọi path trong folder trừ README.md>`.
- README: chèn dưới `Trạng thái:` hai dòng `` Hiện trạng: `omni-web/features/<F-id>.md` `` và
  `` Tài liệu quá trình: `git show <sha>:omni-web/specs/<folder>/` ``.
- Link/ảnh tương đối tới file vừa gỡ (ngoài code fence): `![alt](ui/Main.png)` → `` alt (đã gỡ): `git show <sha>:<path>` ``;
  `[ui.md](ui.md)` → `` `ui.md` (đã gỡ) ``. Mọi bảng, bullet khác giữ từng byte.
- `git add -- README.md`; `git commit -m "docs: retire process docs of <ID>"`. **Không push.**

**Ngoại lệ "CLI không commit"**: chỉ trong worktree plugin sở hữu (`<hub>/.worktrees/…`, `spec-retire`, `pin-marks`), nội
dung hoàn toàn máy suy ra; không bao giờ trong checkout của người dùng, không push.

Kết quả: `{ id, folder, sha, feature, worktree, branch, removed[], readme: { inserted[], relinked[] }, title, body, warnings }`.

**`spec-check` nhận ra spec đã gỡ** (README `đã ship` + `Tài liệu quá trình:`): bỏ `file-missing` của `impact.md`, bỏ yêu
cầu `ui.md`, coi dòng `(đã gỡ): \`git show …\`` trong **Màn hình** là đủ; thêm một cảnh báo `retired`. Kiểm README khác giữ.

**Amend spec đã gỡ**: `spec-start <ID> --amend` thấy `Tài liệu quá trình:` → `git checkout <sha> -- <folder>/` (trừ README),
bỏ hai dòng trỏ, khôi phục link/ảnh theo README ở `<sha>` → PR amend là spec bình thường; sau ship gỡ lại.

**Skill `spec` — mục `retire <ID>`** (~8 dòng): chạy CLI, cho xem kết quả; hỏi → push, `gh pr create --draft --base <default>
--head <branch> --title <title> --body-file <mktemp>`, rồi `git -C <hub> worktree remove <worktree>`. `task done` nhắc lệnh này.

**US-I1** (đủ điều kiện từ `1e84dea`): gỡ 9 file (`impact.md`, `solution.md`, `ui.md`, 6 PNG); README 110 → 112 dòng, hai
dòng link (36–37 hiện nay) viết lại; giữ bảng Rules 8 dòng, AC 14, MSG 6, Câu hỏi mở 10, Cách nghiệm thu, Hành vi giữ nguyên.

### 6.3 `## Đã bỏ` / `## Retired` / ADR (K3, phần còn thiếu)

- `business-rules.md`: section cuối `## Đã bỏ`, **một** bảng không tiêu đề con: `| ID | Phát biểu | Lý do / nguồn | Hiện
  thực | Test giữ | Đối chiếu | Bỏ vì / thay bởi |`; dòng bỏ chuyển nguyên xuống, giữ ID; vùng mới thêm **trên** `## Đã bỏ`.
- **Rule thay qua spec**: token cố định `[thay BR-<VÙNG>-nn]` trong ô Lý do / nguồn của rule `đề xuất` (không dò chữ tự do).
  `spec-ship` → `rules.toRetire = [{ id, by, story }]` (ID có ở catalogue, chưa bỏ; ID không có → `problems`). Scribe bước 4
  chuyển rule mới vào và dòng `toRetire` xuống `## Đã bỏ` với `thay bởi <BR mới> (<US-…>)`, giữ `Đối chiếu`. Ca sắp có: Q-I1-6.
- BR bỏ không thay, hoặc từ "rule lệch code": người quyết trong `kb-retro` → scribe `mode: reverify` nhận `retire: [{ id,
  because }]`.
- `L-` (web/api `docs/lessons.md`, đã có `## Retired`): người quyết trong `kb-retro`, PR chore ở repo đó. Lý do bỏ viết
  **tiếng Anh**, như cả file (`_templates/README.md` § Ngôn ngữ: mỗi file một ngôn ngữ; 0.4.0 §6.1).
- ADR `omni-web/design/adr/_TEMPLATE.md` (~12 dòng): `Trạng thái: **PROPOSED | ACCEPTED | SUPERSEDED | DEPRECATED** — <ngày>.`,
  tuỳ chọn `Thay bởi: ADR-<nnn>` / `Thay cho: ADR-<nnn>`; chỉ TL viết (`hub-scribe.md:19`). Mẫu **không** có link hay backtick
  đường dẫn (chỉ `<…>`) → `drift` quét `omni-web/**` không báo, không cần loại trừ.
- `_templates/README.md` § Sửa tài liệu (`:100-105`): token `[thay BR-…]`, "sau khi ship: `spec retire <ID>`".

### 6.4 `/omni-gem-sdlc:kb-retro` và nhắc 14 ngày (K5)

**`omni-task kb-scan`** (mới, `knowledge.mjs`; fetch hub, đọc `origin/<default>`): `lastRetro` = dòng có ngày lớn nhất của
`kb-retro-log.md` (`{ date, who, items }`) hoặc `null`; `openRetro` = nhánh `origin/docs/kb-retro-*` chưa vào `<default>`;
`specs` = folder `US-*` có README `đã ship` chưa gỡ, mỗi cái `retirable` + lý do (hàm thuần `retireCheck`, cùng §6.2).

**`omni-task hub-worktree --retro`**: không cần task; `<hub>/.worktrees/kb-retro/`, nhánh `docs/kb-retro-<YYYY-MM-DD>`.

**Skill** (≤ 120 dòng, `disable-model-invocation: true`), chạy trong web hoặc api:
1. `kb-scan`, `drift --md`; `openRetro` → đề nghị merge PR đó trước. Tóm tắt (số OK/STALE/UNVERIFIED/…, spec chờ gỡ).
2. Owner có STALE, BROKEN hoặc `UNVERIFIED` "not in repo" → hỏi → `hub-worktree --retro` → scribe `mode: reverify` (task
   ID `kb-retro`, không memory folder; bước 1, 4b, 8, 9) với JSON `drift`, `marks` = `repos.<repo>.sha`, `retire` cho rule
   người quyết bỏ. DANGLING/BROKEN không owner (INDEX, link) → câu hỏi trong body.
3. `specs` `retirable` → đề nghị `/omni-gem-sdlc:spec retire <ID>` từng cái (PR riêng).
4. Bài học: liệt kê `L-` ngoài `## Retired` kèm **tuổi** (cột Date); người chọn bỏ → PR chore `chore/kb-retro-<ngày>-lessons`
   ở repo đó (dòng xuống `## Retired`, lý do tiếng Anh, `id-check --base origin/<default>`, `## Hub` = `Không đổi hành vi:
   only moves lessons to Retired`). Người muốn đưa một bài học lên `AGENTS.md` → dòng **đề xuất** (tiếng Anh, như
   `AGENTS.md`) trong body PR hub; không sửa `AGENTS.md` (R2).
5. Thêm `| <YYYY-MM-DD> | <người> | <số mục> |` vào `omni-web/system/kb-retro-log.md`, commit `docs: kb-retro <ngày>`, hỏi →
   push; PR nháp (hoặc `gh pr edit` nếu scribe đã mở): markdown `drift`, `## Đối chiếu lại`, `## Rule lệch code`, spec chờ
   gỡ, bài học, đề xuất `AGENTS.md`.

**Nhắc ở SessionStart**: `hubStatus` tính `retro` **ngay sau fetch thành công, trước** `rev-list` (`lib/hub.mjs:35-40` trả
sớm khi lỗi): `git show origin/<default>:omni-web/system/kb-retro-log.md` (local) → ngày lớn nhất; bảng rỗng → ngày thêm
file (`git log -1 --diff-filter=A --format=%cs`); thiếu file → `null`. Nhánh `origin/docs/kb-retro-*` không là tổ tiên của
`origin/<default>` (ref local) → `pendingPr`. Fetch lỗi, compact → im. Dòng **ngay sau dòng hub** (trước dọn task, doctor),
không bị giới hạn 5 dòng cắt: `[omni-gem-sdlc] kb-retro quá hạn (lần cuối <ngày>, <n> ngày) — chạy /omni-gem-sdlc:kb-retro`;
có `pendingPr` → `… — merge PR nhánh <nhánh>`.

## 7. Danh sách file

**Plugin**

| File | Đổi |
|---|---|
| `lib/drift.mjs` | `owner`; `touchedOwners`, `hubEdits`, `parseRenames` |
| `scripts/task-cli/knowledge.mjs`, `scripts/task-cli.mjs` | `drift --touched/--hub-ref/--hub-base`; lệnh `kb-scan`, `spec-retire`, `pin-marks` |
| `lib/retro.mjs`, `lib/spec-retire.mjs`, `lib/pin-marks.mjs` (mới) | thuần: `parseRetroLog`, `retroDue`, `retireCheck`; `retireEdits`, `restoreEdits`; `pinEdits` |
| `scripts/task-cli/ship.mjs`, `scripts/task-cli/spec.mjs` | `openHubWorktree`; `hub-worktree --retro`; thân `spec-retire`, `pin-marks`; `spec-start --amend` khôi phục |
| `lib/spec-check.mjs`, `lib/ship.mjs` | spec đã gỡ (cảnh báo `retired`); token `[thay BR-…]` → `rules.toRetire` |
| `lib/hub.mjs`, `lib/session-context.mjs` | `retro` trong `hubStatus`; dòng nhắc thứ hai trong `systemMessage` |
| `agents/hub-scribe.md`, `skills/hub-update/scribe-dispatch.md` | input `touched`, `mode`; bước 4b; `:34`/`:35`; `toRetire`/`retire`; `hubBase` + kiểm (a)–(c) |
| `skills/task/SKILL.md`, `skills/spec/SKILL.md`, `skills/kb-retro/SKILL.md` (mới) | `open` bước 5; `done`: `pin-marks`, nhắc `spec retire`; `retire <ID>`; §6.4 |
| `test/manifests.test.mjs`; `package.json`, `plugin.json`, `CHANGELOG.md`, `README.md` | `+ kb-retro` ở hai danh sách, argument-hint `spec`; 0.4.1 |

**Hub**: `omni-web/system/business-rules.md` — `## Đã bỏ`; dòng 9 thành "file này lệch code thì **nêu trong PR hub** để TL/PO
quyết sửa rule hay mở issue sửa code; scribe không tự sửa phát biểu rule có sẵn"; `omni-web/system/kb-retro-log.md` (mới:
3 dòng giải thích, bảng `| Ngày | Người | Số mục |`); `omni-web/design/adr/_TEMPLATE.md` (mới); `_templates/README.md`
§ Sửa tài liệu. **Web/api**: `.claude/settings.json` `ref` → `v0.4.1`.

## 8. Kế hoạch test

- `drift --touched`: chỉ dòng có path trong diff thành owner; file xoá dòng/xoá/đổi tên vào `paths`, `renames` từ `-M`; chưa
  commit không tính; `## Đã bỏ` không thành owner; `[slug]` literal; path đổi bởi commit khác từ mốc cũ vẫn chấm; **0 lệnh
  fetch, không đọc repo kia** (git giả đếm lệnh); cùng `--only` → lỗi; `drift` thường y hệt.
- `hubEdits`: hai PR code chung một hub PR, `origin/main` chạy sau khi cắt nhánh → không báo; dòng ngoài owners đổi một byte,
  owner đổi Phát biểu, path đổi ngoài `renames`, F-doc ngoài task đổi **Hành vi hiện tại** → báo.
- `pin-marks`: head là tổ tiên main → giữ; squash + diff rỗng → mốc thành squash commit; diff khác rỗng → giữ; mốc không thuộc
  task → không đụng; không gì để thay → no-op. Bước 4b: mốc mất → đọc cả file; ô thiếu phần repo này → thêm `· web@…`.
- `spec-retire`: từ chối theo điều kiện 1–5, lần chạy hai khi nhánh retire mở, worktree bẩn; README giữ từng byte ngoài phần
  chèn/viết lại; sau gỡ `id-check` thấy AC-/Q-, `spec-ship` chống trùng ID; không push. Amend trên spec đã gỡ → folder giống
  `<sha>`. `spec-check` spec đã gỡ: không `blocking` mới, một `retired`. `[thay BR-X]` → `toRetire`; "không thay BR-X" thì không.
- SessionStart: 13 ngày im, 14 ngày một dòng; `rev-list` lỗi vẫn nhắc; fetch lỗi/compact → im; nhánh retro mở → "merge PR";
  dòng nhắc còn khi có ≥ 5 cảnh báo khác. `manifests`: 9 skill.

**Nghiệm thu trên repo thật** (ghi SHA vào *Pilot notes* của README plugin)
1. **Phát lại web#37**: web ở `b6016d3`; hub nhánh thử từ `a3e38a0` (trước #23/#22). `drift --touched 2735048 --hub-ref
   <nhánh>` → đúng ba owner: `BR-BLOG-07` (`web@ddf11a4`, STALE `ArticleJsonLd.tsx`, `.test.tsx`), `BR-PRICE-01`
   (`web@2735048`, STALE `formatters.ts`), `F-blog` (`web@4068e72`, STALE ba file) — đã kiểm bằng `git diff --name-only`.
   Scribe (không mở PR): F-doc như hub#22 **cộng** `Đối chiếu` hai dòng → `web@b6016d3` + hai dòng `## Đối chiếu lại`; kiểm
   `--hub-base a3e38a0`: owners OK, (a)–(c) sạch. `pin-marks`: `b6016d3` là tổ tiên main (qua `47864a0`) → giữ.
2. **`spec-retire US-I1`** trên `1e84dea`: PR hub nháp; 9 file gỡ, README +2 dòng, 2 link viết lại; `spec-check US-I1` không
   `blocking`; sau merge, `drift` (cùng SHA web/api) vẫn **164 OK**; `id-check --files` một file trích `AC-I1-13` sạch.
3. `kb-retro` lượt đầu: `lastRetro: null`, `specs` rỗng; PR có dòng log; trong lúc PR mở → nhắc "merge PR"; sau merge hết nhắc.

## 9. Phát hành

| # | Repo | Branch | Nội dung | Merge khi |
|---|---|---|---|---|
| 0 | hub | `docs/omni-sdlc-0.4.1-design` | spec này | TL duyệt |
| 1 | plugin | `feat/reverify` | §6.1 (gồm `pin-marks`) | xanh |
| 2 | plugin | `feat/spec-retire` | §6.2, §6.3 | sau #1 (cùng sửa `hub-scribe.md`) |
| 3 | plugin | `feat/kb-retro` | §6.4 | sau #2 (`retireCheck`) |
| 4 | plugin | `chore/release-0.4.1` | version, CHANGELOG, README | sau #3; tag `v0.4.1` |
| 5 | hub | `docs/omni-sdlc-0.4.1-templates` | mẫu §7 | bất kỳ lúc nào |
| 6–7 | web, api | `chore/omni-gem-sdlc-0.4.1` | `ref` → `v0.4.1` | sau tag |
| — | web, api, hub | cài đặt repo | merge commit only (§12.6) | khi TL quyết, độc lập |

**Không cần merge liền nhau** (khác 0.4.0): bảng sáu cột không đổi; `## Đã bỏ` đã được 0.4.0 bỏ qua (`drift.mjs:214`) và
tính là ID đã dùng; `kb-retro-log.md` thiếu thì hook im. Ràng buộc: `spec-retire` đầu tiên chỉ sau khi **cả** web và api
ghim `v0.4.1` (0.4.0: `spec-check` chặn DoR spec đã gỡ, amend không khôi phục).

## 10. Rủi ro

| Rủi ro | Giảm bằng |
|---|---|
| Scribe nâng mốc mà không đọc kỹ | mỗi dòng một câu lý do trích `path:symbol`; dispatch kiểm (a)–(c) tất định |
| Path-level kéo dòng vô can (mức symbol bị loại: tìm bằng chuỗi con) | chỉ đọc lại, không chặn; xem lại sau 2 lượt `kb-retro` |
| Mốc mục; mốc = head lúc `open` rồi review sửa thêm | "Mốc bền" (a)–(c); `drift` bắt STALE, `hub-update` hoặc `kb-retro` |
| Gỡ tài liệu làm mất ngữ cảnh | README giữ mọi bảng; `git show <sha>:` ghim; amend khôi phục; điều kiện 4–5 chặn đua |

## 11. Ngoài phạm vi (hoãn có lý do, kèm điều kiện đưa lại)

| Mục | Vì sao hoãn | Đưa lại khi |
|---|---|---|
| CI hub `drift` hằng đêm, GitHub App; `repository_dispatch` | TL: 0.4.2 | 0.4.2 |
| Bộ đếm helpful/harmful cho `L-` | như 0.4.0 §11 | sau 2 lượt `kb-retro` |
| Đếm dùng bài học qua `Refs: L-…` (`idle`/`frequent`) | 0 bài học ở web/api | ≥ 10 `L-` trên `origin`, hoặc một `L-` 60 ngày tuổi |
| Cảnh báo khi trích BR/`L-` đã bỏ (`id-check`, `spec-ship`) | `## Đã bỏ` còn rỗng | dòng đầu tiên vào `## Đã bỏ`/`## Retired` |
| `kb-scan` kiểm con trỏ ADR, gom `ADR?` từ PR hub | 2 ADR, đều ACCEPTED | ADR thứ ba, hoặc một ADR SUPERSEDED |
| PR hub đối chiếu riêng cho PR "Không đổi hành vi" | `kb-retro` gom theo lô đủ rẻ | > 3 owner STALE từ đường này trong một lượt retro |
| Tỉ lệ `[→ bỏ]` (0.4.0 §10) | chỉ có trong `decisions.md` local, trái R4 | không |
| Bỏ MSG, bỏ cả F-doc; đối chiếu theo symbol | chưa có ca thật / số liệu | ca thật đầu tiên / 2 lượt retro |

## 12. Quyết định

**TL đã chốt (2026-12-16)**
1. Scribe đối chiếu lại rule/F-doc bị diff chạm (tập do máy tính): đúng → nâng mốc cùng PR hub + "vì sao"; sai → câu hỏi TL.
2. `spec-retire <ID>` theo 0.4.0 §6.4. 3. `## Đã bỏ` / `## Retired`; ADR `Thay bởi`/`Thay cho` + trạng thái.
4. `kb-retro` theo 0.4.0 §6.7, nhắc sau 14 ngày, không thêm mạng, bỏ khi compact. 5. Ngoài phạm vi: CI (0.4.2), helpful/harmful.

**TL quyết (chốt 2026-12-16, PR hub #25)**
6. **web, api, hub chỉ cho merge commit** (tắt squash và rebase merge) — **TL đồng ý**; TL đổi thiết lập repo. `pin-marks` vẫn làm, cho PR đã merge trước khi đổi và phòng khi thiết lập bị bật lại. Nếu không: `pin-marks` gánh
   web/api; với hub, `git show <sha>:` trong README đã gỡ vẫn bền vì `<sha>` lấy trên main.
7. Thu hẹp phạm vi theo phản biện r1 (§11): bỏ đếm bài học, cảnh báo ID đã bỏ, máy ADR, PR đối chiếu riêng. — **TL đồng ý.**

**Người thiết kế tự chốt — TL đã duyệt ở PR hub #25 (§9)**
8. `drift --touched` (đọc `HEAD`, không fetch, không mở repo kia; owner = dòng BR + F-doc, mức path; `renames`) — §6.1.
9. `hubEdits` so với đầu nhánh trước dispatch; kiểm (a)–(c); scribe chỉ đổi phần mốc và path có trong `renames` — §6.1.
10. Mốc bền lớp (b) `pin-marks` và (c) `UNVERIFIED` như STALE — §6.1.
11. `spec-retire` commit local trong worktree plugin; điều kiện 3–5; viết lại link; `spec-check` nhận ra spec đã gỡ;
    `spec-start --amend` khôi phục — §6.2.
12. Token `[thay BR-…]`; `## Đã bỏ` một bảng bảy cột; mẫu ADR không có path — §6.3.
13. `kb-scan` tối thiểu; `hub-worktree --retro`; nhắc tính trước `rev-list`, đặt sau dòng hub, "merge PR" khi đang mở — §6.4.

## Phụ lục A: xử lý phản biện r1 (2026-12-16)

| # | Mức | Xử lý |
|---|---|---|
| 1 | Blocker | `--hub-base <head trước dispatch>` thay hub `origin/<default>`; kiểm (c) mở rộng: dòng ngoài owners ∪ `toMove` ∪ `toRetire` giống từng byte, F-doc ngoài task chỉ `verified-at` + hai mục anchor (§6.1); nghiệm thu 1 dùng `--hub-base a3e38a0` |
| 2 | Major | "Mốc bền": (a) merge commit only → §12.6 TL quyết; (b) `pin-marks` ở `task done`; (c) `UNVERIFIED` "not in repo" đối chiếu lại như STALE, đọc cả file, thêm phần mốc còn thiếu (§6.1, §6.4) |
| 3 | Major | `renames[]` từ `git diff -M --name-status`; chỉ path trong đó được sửa; file chuyển khác → BROKEN → câu hỏi |
| 4 | Major | Điều kiện 4 (nhánh `-retire*` đang mở), 5 (mọi `origin/docs/*` chạm folder; PR mở → từ chối, không → cảnh báo); `openHubWorktree` xử lý worktree như `hub-worktree` (§6.2) |
| 5 | Major | `spec-start --amend` khôi phục từ `Tài liệu quá trình`, bỏ hai dòng trỏ (§6.2) |
| 6 | Major | Bỏ đếm `Refs: L-`, cảnh báo ID đã bỏ, `adrs`/`adrQuestions`, PR đối chiếu riêng cho "Không đổi hành vi"; chuyển §11 kèm điều kiện đưa lại; `kb-scan` còn `lastRetro`, `openRetro`, `specs` |
| 7 | Minor | hub#24 merge 04:22Z, hub `1e84dea`, US-I1 `đã ship`; #23 trước #22; `drift` chạy lại: 164 OK (§1, §3, §8, header) |
| 8 | Minor | `business-rules.md:9` đổi chữ (§7); `hub-scribe.md:35` chỉ cho rule đang chuyển vào (§6.1) |
| 9 | Minor | Lý do bỏ `L-` và dòng đề xuất `AGENTS.md` viết tiếng Anh (§6.3, §6.4) |
| 10 | Minor | `retro` tính trước `rev-list`; dòng nhắc đặt sau dòng hub; nhánh `docs/kb-retro-*` mở → "merge PR" (ref local); bỏ `gh pr list` và `git log --grep` cùng mục 6 |
| 11 | Minor | Token `[thay BR-…]`, không dò chữ tự do (§6.3) |
| 12 | Minor | `_TEMPLATE.md` ADR không có link/backtick path → `drift` không báo, không cần loại trừ (§6.3) |
| 13 | Minor | `--touched` không fetch, không mở repo kia (§6.1) |
| — | Phán quyết | Nhận `--touched` ở `HEAD` + `owner`; commit local chỉ trong worktree plugin, ghi rõ là ngoại lệ (§6.2) |

## Phụ lục B: chỉnh theo plan 0.4.1 (2026-12-16)

Plan `docs/superpowers/plans/2026-12-16-omni-gem-sdlc-0.4.1.md` đọc code thật và qua một lượt phản biện độc lập
(1 Blocker, 6 Major). Các thay đổi thiết kế dưới đây thay cho chỗ tương ứng ở §6; bằng chứng `file:line` ở mục "Lệch so với
spec" của plan.

- **D1** `owner` chỉ có trong output `drift --touched`; `drift` thường và `--only` không đổi (spec §6.1 nói thêm vào `AnchorRef`/`Finding`).
- **D2** Với owner của `--touched`, symbol và tên test luôn kiểm ở `HEAD` dù path không đổi; kiểm (a) thêm: owner BROKEN trước dispatch phải giữ `Đối chiếu` cũ.
- **D3** `pin-marks` khớp mốc với **mọi commit** của PR (`gh pr view --json commits`, sau fetch `pull/<n>/head`), pin khi `git diff --quiet <mốc> <merge> -- <paths>`.
- **D4** Thứ tự: `hub-worktree` (kể cả `--branch` mở rộng hub PR) → `pin-marks <ID> --worktree <wt>` đọc/sửa tại chỗ → `hubBase` = `head` nó trả; không còn "pin-marks trước dispatch trên worktree riêng".
- **D5** "Đã vào main": nhánh retire = dòng trỏ có trong lịch sử `<default>` (`git log -S`), chưa vào + PR mở → từ chối, không PR → cảnh báo; nhánh kb-retro "đang chờ" = có dòng ngày chưa có ở main, quét tối đa 10 nhánh.
- **D6** `toRetire` chỉ sinh khi rule thay (`by`) ship trong chính PR (`toMove` `shippedHere: true`); còn lại `retireLater`; kiểm (b) ghép `retired` với `added` của `by`.
- **D7** `spec-retire`, `pin-marks` chạy lại trên nhánh chưa push trả commit cũ (`reused: true`); CLI không bao giờ commit diff rỗng.
- **D8** `hubStatus`: `fetch` → `rev-list` → `retro` (không còn "trước `rev-list`"), `rev-list` lỗi không trả sớm; khoá `retro` vắng khi null.
- **D9** Kiểm (c): byte thô cho hàng ngoài owner, ô trim cho hàng owner; miễn heading vùng mới, header bảng mới, dòng `Vùng:`, `## Đã bỏ` mới tạo.
- **D10** `spec-retire` từ chối khi fetch hub lỗi và khi tài liệu `omni-web/**` khác link vào folder; cảnh báo nhánh local chưa push chạm folder.
- **D11** `kb-retro` reverify: scribe chỉ commit (không push, không bước 9); skill push và mở PR ở bước 5 sau dòng log; kiểm bằng `drift --hub-ref --hub-base` (không `--touched`); `kb-scan` một `git log` mỗi nhánh + một `gh pr list`.
- **D12** `spec-retire` viết lại `[t](rel)` (t ≠ rel) thành `` t (`rel`, đã gỡ) ``; amend khôi phục bằng cách áp lại phép viết lên README@`<sha>`.
- **D13** Phát hành: hub templates (#5) merge sau tag; `[thay BR-…]` đầu tiên chỉ sau khi web **và** api ghim 0.4.1 và #5 đã merge.
