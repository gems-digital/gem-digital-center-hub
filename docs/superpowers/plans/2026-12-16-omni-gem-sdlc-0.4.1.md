# omni-gem-sdlc 0.4.1 — Implementation Plan

> **Cho agent thực thi:** làm tuần tự từng task; mỗi task kết thúc bằng `npm test` xanh và một commit riêng. Bước dùng checkbox (`- [ ]`). Task có `**Repo:**` khác plugin thì commit ở repo đó.

**Goal:** Bản vá trên 0.4.0: đối chiếu lại ngay trong PR hub mọi dòng BR/F-doc mà diff code chạm, với tập dòng do máy tính và phần scribe sửa do máy kiểm (K6, kèm `pin-marks` giữ mốc bền); `spec-retire <ID>` gỡ tài liệu quá trình của spec đã ship, amend khôi phục được (K3); `## Đã bỏ` / token `[thay BR-…]` / mẫu ADR; `/omni-gem-sdlc:kb-retro` và dòng nhắc SessionStart sau 14 ngày, không thêm lượt mạng (K5).

**Architecture:** Logic thuần mới ở `lib/drift.mjs` (`owner` nội bộ, `parseRenames`, `touchedReport`, `hubEdits`), `lib/pin-marks.mjs`, `lib/spec-retire.mjs`, `lib/retro.mjs`; git và gh đi qua wrapper (`driftGit`, `scripts/task-cli/knowledge.mjs:43-49`; `createGh`, `lib/gh.mjs:64`). CLI (`scripts/task-cli/*.mjs`) và hook là lớp mỏng. `openHubWorktree` tách khỏi `hubWorktree` (`scripts/task-cli/ship.mjs:238-327`) để `pin-marks`, `spec-retire`, `hub-worktree --retro` dùng chung. Skill/agent chỉ chạy lệnh và đọc JSON; mọi tập dòng và mọi kiểm lại do CLI tính. **Output hiện có không đổi** (`drift` thường, `hubStatus` khi không có log retro) — test cũ giữ nguyên.

**Tech Stack:** Node 22 ESM, runtime chỉ built-ins; Vitest 5 (devDependency); `git`, `gh`; Claude Code hooks (`SessionStart`).

**Spec:** `gem-digital-center-hub/docs/superpowers/specs/2026-12-16-omni-gem-sdlc-0.4.1-design.md` **r4** (r3 merge ở hub PR #25 `9ef6cc8`; r4 thêm Phụ lục B = D1–D13 của plan này). Nền: plugin `main@57b684e` (= tag `v0.4.0` `8a1f8a9` + commit docs); hub `main@9ef6cc8`; web `main@65c7acc`; api `main@4e3c86f`. `drift` chạy lại 2026-12-16 trên ba SHA này: **164 OK**, 0 STALE/BROKEN/DANGLING/UNVERIFIED/BUDGET. §12.6 (chỉ merge commit) **TL tự đổi thiết lập repo** — plan này không đổi thiết lập GitHub nào; `pin-marks` vẫn làm.

## Global Constraints

- Runtime chỉ Node built-ins. CLI: thành công **một** dòng JSON `{ok:true,…}`; lỗi **một** dòng stderr `omni-task: …` + exit 1 (`scripts/task-cli.mjs:81-92`, `CliError`, `parseCommandArgs` `strict: true`, `context.mjs:28`). Mọi lệnh mới in `usage` đúng cờ nó nhận; skill chỉ được viết lệnh với cờ có trong `usage`.
- **Mọi lệnh git mới**: env `GIT_LITERAL_PATHSPECS=1`, `-c core.quotePath=false`, `-z` khi liệt kê path; lệnh mạng (fetch) thêm `GIT_TERMINAL_PROMPT=0`, `GIT_SSH_COMMAND='ssh -o BatchMode=yes'`, timeout (mẫu `fetchBranchQuietly`, `context.mjs:104-113`). `gh` qua `createGh` (timeout 5 s). Test chỉ dùng origin bare local (`makeRepoWithOrigin`, `test/helpers/git-fixture.mjs:58`) và `gh` giả trên `PATH`; **không** mạng.
- **CLI không commit, không push** — ngoại lệ duy nhất (spec §6.2): `spec-retire`, `pin-marks` commit local trong worktree plugin sở hữu (`<hub>/.worktrees/…`, đã đăng ký là worktree của hub), `git add -- <path>` từng path (không `-A`, không `.`), nội dung hoàn toàn máy suy ra; **không bao giờ commit diff rỗng** (`git diff --cached --quiet` trước commit). Không bao giờ commit trong checkout của người dùng, không bao giờ push.
- **Chạy lại an toàn**: lệnh có commit phát hiện commit của chính nó trên nhánh chưa push (`git log origin/<default>..HEAD --format=%s`) và trả lại nó thay vì sửa lần hai.
- Hook không bao giờ chặn session, mọi lỗi → exit 0. SessionStart **không thêm** lệnh mạng: `retro` chỉ đọc ref local sau `fetch` có sẵn (`lib/hub.mjs:27-33`); `source: "compact"` không tính `retro`. Chạy hook bằng tay chỉ trong thư mục tạm (doctor ghi `.omni/doctor-seen.json`).
- Lib thuần không mutate input, không I/O. Chỉ dẫn cho model (SKILL.md, agent) tiếng Anh; mỗi `SKILL.md` ≤ 120 dòng (`test/manifests.test.mjs:12`). Bước mới chèn **không đánh số lại** (bước `4b.`), vì `step()` của `manifests.test.mjs:328` cắt theo `\n<n>. `.
- Lệnh trong skill phải chạy được nguyên văn: `gh` từ repo sản phẩm sang hub luôn có `--repo gems-digital/gem-digital-center-hub`; `gh pr create` không tương tác: `--draft --base <default> --head <branch> --title "<…>" --body-file <mktemp>`; PR ở web/api có mục `## Hub` một dòng `Không đổi hành vi: <lý do ≥ 5 ký tự>` (`lib/hub-gate.mjs:10`).
- **Không sửa test cũ** — chỉ thêm; ngoại lệ có chủ đích: assert argument-hint của `spec` (`manifests.test.mjs:105-109`, Task 10) và hai danh sách skill (`:10-11`, Task 13). `test/drift.test.mjs:190` (`toEqual` trên finding) và `test/hub.test.mjs:49-60, :86, :100, :114` (`calls[1]` là `rev-list`, `toEqual({ exists, behind })`) phải xanh không sửa.
- Commit `<type>: <mô tả>`, trailer `Co-Authored-By` theo quy ước phiên. Không push/PR khi chưa hỏi người dùng. **Không** đổi thiết lập repo GitHub.

## Review Focus

1. **`drift --touched` không fetch, không mở repo kia, không đọc working tree** (Task 2): đọc repo này qua object ở `HEAD`, hub ở `--hub-ref`/`origin/<default>` có sẵn. Test bọc `git` trên `PATH`: 0 `fetch`, 0 lệnh có `cwd` là repo kia; sửa chưa commit không đổi kết quả.
2. **Kiểm (a) không tự đúng** (Task 1, 5): với owner của `--touched`, symbol và tên test **luôn** được kiểm ở `HEAD`, kể cả khi path không đổi từ mốc — nếu không, mốc = `HEAD` cho OK mà không đọc (`lib/drift.mjs:543-551`). Owner BROKEN trước dispatch phải giữ nguyên `Đối chiếu`.
3. **`hubEdits` so với `hubBase` = head do `pin-marks --worktree` trả** (Task 4, 5): gom hai PR code vào một hub PR, `origin/main` chạy tiếp, mở rộng hub PR đang mở — không báo nhầm, không mất pin.
4. **`spec-retire` giữ README từng byte ngoài phần chèn/viết lại; chạy lại không chèn hai lần** (Task 6–7); `spec-check` spec đã gỡ: không `blocking` mới, đúng một `retired`; amend khôi phục folder giống `<sha>` (Task 8).
5. **`pin-marks` tất định, chỉ đụng mốc là commit của PR thuộc task** (Task 4); không có gì → không commit.
6. **SessionStart**: thứ tự `fetch` → `rev-list` → `retro` (giữ `calls[1]`), không trả sớm trước `retro`; khoá `retro` vắng khi `null`; dòng nhắc ở vị trí 2 của `systemMessage`, không bị cắt 5 dòng (`lib/session-context.mjs:243-247`) (Task 11).

---

## File Structure

```
omni-gem-sdlc/
├── lib/drift.mjs              SỬA  owner (chỉ khi withOwner); parseRenames, touchedReport, hubEdits
├── lib/pin-marks.mjs          MỚI  taskMarks, pinEdits
├── lib/spec-retire.mjs        MỚI  retireCheck, retireEdits, restoreEdits, POINTER_PREFIX
├── lib/retro.mjs              MỚI  RETRO_LOG, parseRetroLog, retroDue, pendingRetro
├── lib/gh.mjs                 SỬA  prMergeInfo(url), openPrHeads(repo)
├── lib/ship.mjs               SỬA  export featureIdOf; readCatalogue.retired; [thay BR-…] → rules.toRetire
├── lib/spec-check.mjs         SỬA  spec đã gỡ: bỏ file-missing impact.md, ui.md; Màn hình nhận "(đã gỡ): `git show …`"; cảnh báo retired
├── lib/hub.mjs, lib/session-context.mjs  SỬA  hubStatus(…, now) → retro (khoá vắng khi null); dòng nhắc
├── scripts/task-cli/knowledge.mjs  SỬA  drift --touched / --hub-ref / --hub-base; kb-scan
├── scripts/task-cli/ship.mjs  SỬA  openHubWorktree; hub-worktree --retro; pin-marks; spec-retire
├── scripts/task-cli/spec.mjs  SỬA  spec-start --amend khôi phục spec đã gỡ
├── scripts/task-cli.mjs       SỬA  + pin-marks, spec-retire, kb-scan
├── agents/hub-scribe.md, skills/hub-update/scribe-dispatch.md   SỬA
├── skills/{task,spec}/SKILL.md SỬA; skills/kb-retro/SKILL.md MỚI
├── test/{drift-touched-cli,pin-marks,spec-retire,spec-retire-cli,retro,kb-cli}.test.mjs MỚI
├── test/{drift,ship-cli,spec-check,spec-cli,ship,hub,session-context,session-start,manifests}.test.mjs SỬA (chỉ thêm ca)
└── package.json, .claude-plugin/plugin.json, CHANGELOG.md, README.md   (release)

gem-digital-center-hub/  omni-web/system/business-rules.md (## Đã bỏ, dòng 9) · omni-web/system/kb-retro-log.md (mới)
                         omni-web/design/adr/_TEMPLATE.md (mới) · omni-web/specs/_templates/README.md § Sửa tài liệu
omnigem-web/, omnigem-api/  .claude/settings.json ref v0.4.1  (docs/lessons.md đã có ## Retired — không đổi)
```

## Repo, branch, thứ tự merge

| # | Repo | Branch | Task | Merge khi |
|---|---|---|---|---|
| 1 | plugin | `feat/reverify` | 1–5 | xanh |
| 2 | plugin | `feat/spec-retire` | 6–10 | sau #1 (cùng sửa `hub-scribe.md`, dùng `openHubWorktree`) |
| 3 | plugin | `feat/kb-retro` | 11–13 | sau #2 (`retireCheck`) |
| 4 | plugin | `chore/release-0.4.1` | 14 | sau #3; tag `v0.4.1` trên commit merge |
| 5 | hub | `docs/omni-sdlc-0.4.1-templates` | 15 | **sau tag** (`_templates/README.md` giới thiệu `spec retire` và token) |
| 6 | omnigem-web | `chore/omni-gem-sdlc-0.4.1` | 16 | sau tag |
| 7 | omnigem-api | `chore/omni-gem-sdlc-0.4.1` | 16 | sau tag |

Mỗi PR plugin cắt từ `origin/main` **sau khi** PR trước đã merge. Nếu buộc phải stack (#2 trên `feat/reverify`), ghi trong body PR và **đổi base về `main` trước khi merge** (0.4.0: #10 merge nhầm vào `feat/drift`). #5–#7 không cần liền nhau: bảng sáu cột không đổi; `## Đã bỏ` đã được 0.4.0 bỏ qua (`lib/drift.mjs:48`, `:214`) và tính là ID đã dùng; thiếu `kb-retro-log.md` thì hook im. **Ràng buộc dùng** (ghi vào CHANGELOG và body #5): (a) `spec-retire` đầu tiên chỉ sau khi **cả** web và api ghim `v0.4.1` (0.4.0 `spec-check` chặn DoR spec đã gỡ, amend không khôi phục); (b) rule đầu tiên dùng `[thay BR-…]` chỉ sau khi **cả** web và api ghim `v0.4.1` **và** #5 merge (scribe 0.4.0 viết đè ô Lý do / nguồn của README spec thành con trỏ, `agents/hub-scribe.md:38`, làm mất token, và không biết `## Đã bỏ`); (c) nghiệm thu (Task 17) sau #5–#7. Thiết lập "merge commit only": TL tự đổi, độc lập.

---

### Task 1: `lib/drift.mjs` — `owner`, `parseRenames`, `touchedReport`, `hubEdits`

**Files:** Modify `lib/drift.mjs`; Test `test/drift.test.mjs` (đã có — **chỉ thêm** `describe` mới).

**Interfaces:**
- `collect(readers, only, { anchorsOnly = false, withOwner = false })`: `withOwner` gắn `owner: { kind: 'rule' | 'feature', id }` vào `AnchorRef` (`ruleAnchors` `:206-230` giữ `id` ô đầu; `featureAnchors` `:181-198` lấy tên file); `anchorsOnly` bỏ INDEX, link, budget. `collectAnchors`, `driftReport` gọi với mặc định → `AnchorRef`/`Finding` của `drift` thường **không** có `owner` (`test/drift.test.mjs:190` giữ xanh).
- `resolveStatuses(…, { verifyUnchanged = false })`: `true` → anchor có path **không** đổi từ mốc vẫn qua `recheck` (`checkCodeRef`/`checkKeepRef`, `lineAnchors: 'path-only'`): mất path/symbol/test → `BROKEN`, còn → `OK`. Mặc định giữ hành vi cũ (OK không đọc).
- `parseRenames(out): { from, to, score }[]` — từ `git -c core.quotePath=false diff -M --name-status -z`: token `R<nnn>` lấy hai path kế tiếp; status khác lấy một.
- `touchedReport({ readers, io, changedSince, repo, short, paths, renames })` → `{ owners, summary, findings, warnings }`. Owner bị chạm = owner có ≥ 1 anchor `code`/`keep` của `repo` mà `touched(new Set(paths), target.path)` (`:455-462`). Với mỗi owner: chấm **mọi** anchor `code`/`keep` của `repo` bằng `resolveStatuses(…, { verifyUnchanged: true })`, mốc → `HEAD`; anchor repo kia bỏ (không finding). Owner `{ id, kind, source, markText, mark, newMark: "<repo>@<short>", touchedPaths, ok, findings }`; `source` = `hub:<file>:<dòng>` (dòng BR, hoặc dòng `verified-at`); `markText` = ô `Đối chiếu`/dòng `verified-at` nguyên văn; `findings` khác OK, mỗi cái mang `owner`; `ok` là số OK. Thứ tự: rule theo dòng, rồi feature theo tên.
- `hubEdits(before, after, { renames })`, `before/after = { rules: string|null, features: Record<file, string> }`. So sánh: hàng **không** phải owner theo **byte thô** của dòng; hàng owner theo **ô đã trim**. `rules: [{ id, change: 'added'|'removed'|'retired'|'cells', cells: string[], markOnly }]` (`retired` = từ bảng vùng xuống `## Đã bỏ`; `markOnly` = chỉ `Đối chiếu`, và `Hiện thực`/`Test giữ` chỉ khác bởi thay `from → to` của `renames`); `text: [{ line, kind: 'region-heading'|'table-header'|'retired-section'|'regions-line'|'other', text }]` — dòng ngoài hàng thêm/sửa: heading `## <VÙNG> — …` mới, header + separator của bảng mới, heading `## Đã bỏ` + header khi section mới tạo, dòng `Vùng:`; còn lại `other`; `features: [{ id, change: 'added'|'removed'|'sections', sections }]`.
- Ví dụ owner (nghiệm thu 1, Task 17):

  ```json
  { "id": "BR-PRICE-01", "kind": "rule", "source": "hub:omni-web/system/business-rules.md:55",
    "markText": "`web@2735048`", "mark": "web@2735048", "newMark": "web@b6016d3",
    "touchedPaths": ["lib/utils/formatters.ts"], "ok": 3,
    "findings": [{ "status": "STALE", "anchor": "web:lib/utils/formatters.ts:priceLabel", "mark": "web@2735048",
                   "owner": { "kind": "rule", "id": "BR-PRICE-01" }, "detail": "web:lib/utils/formatters.ts changed since 2735048" }] }
  ```

- [ ] **Step 1: Test** `owner`: `withOwner tags rule and feature anchors`; `default collect adds no owner key, so plain drift findings are unchanged`; `INDEX, link and git show anchors never get an owner`.
- [ ] **Step 2: Test** `parseRenames`: `R100 a b → {from:a,to:b,score:100}`; `M, A, D tokens are skipped`; `paths with spaces and non-ASCII survive -z`.
- [ ] **Step 3: Test** `touchedReport` (reader/io giả, `changedSince` đếm): `only a row with an anchor path in the diff becomes an owner`; `a deleted or renamed file makes its row an owner`; `an owner is graded on every anchor of this repo, not only the touched one`; `anchors of the other repo are neither graded nor reported`; `a row under ## Đã bỏ never becomes an owner`; `app/x/[slug]/page.tsx matches literally, a/s/page.tsx does not`; `mark == HEAD and the symbol is gone → BROKEN, not OK`; `mark == HEAD and the test name is gone → BROKEN`; `a cell without a web part → UNVERIFIED "no Đối chiếu mark for web"`; `newMark is <repo>@<short head>`.
- [ ] **Step 4: Test** `hubEdits`: `two code PRs share one hub PR and main moved on after the cut → nothing outside the scribe's edits`; `a non-owner row changed by one byte (even trailing space) → cells`; `an owner row with only re-padded cells → no edit`; `owner Phát biểu changed → markOnly false`; `owner path changed per renames → markOnly true`; `path changed outside renames → markOnly false`; `row moved under ## Đã bỏ → retired`; `new region heading, its table header and the Vùng: line → their kinds, not other`; `a newly created ## Đã bỏ heading and header → retired-section`; `prose line changed → other`; `F-doc Hành vi hiện tại changed → sections ['Hành vi hiện tại']`.
- [ ] **Step 5:** FAIL → cài đặt → PASS; `git diff --exit-code` trên các `it` cũ của `test/drift.test.mjs`. Commit `feat: grade the rows a diff touches and diff hub rows for drift --touched`.

### Task 2: `omni-task drift --touched <base> [--hub-ref <ref>] [--hub-base <sha>]`, và `--hub-ref --hub-base` riêng

**Files:** Modify `scripts/task-cli/knowledge.mjs`; Create `test/drift-touched-cli.test.mjs`.

**Hành vi:**
- `--touched` loại trừ `--only`, `--repos`, `--strict` (→ `CliError … cannot be combined with --touched; usage: …`); `--md` được. Cần config (`requireConfig`); khoá repo = `config.repo` bỏ tiền tố `omnigem-` (web `.claude/omni-sdlc.json:2`), khác `web`/`api` → `CliError`. **Không fetch, không mở repo kia**: repo này = `ctx.projectDir` ở `rev-parse HEAD` (object qua `treeFiles`/`gitRefIo`, `lib/anchors.mjs:170`, `:185`); hub = `--hub-ref` (resolve trong `<hub>`, lỗi → `CliError unknown hub ref`) hoặc `origin/<defaultBranch(hub)>` sẵn có. `mergeBase = merge-base <base> HEAD`; `paths` = `-c core.quotePath=false diff --no-renames --name-only -z <mb> HEAD`; `renames` = `-c core.quotePath=false diff -M --name-status -z <mb> HEAD`; `status --porcelain -z` khác rỗng → `warnings: ["uncommitted changes are not part of --touched"]`. Mọi lệnh qua `driftGit`.
- `--hub-base <sha>` cần `--hub-ref`; thêm `hubEdits` (đọc `business-rules.md`, `omni-web/features/F-*.md` ở hai sha bằng `git show`). **Không `--touched`** (`drift --hub-ref <ref> --hub-base <sha>`, cho `kb-retro`): chỉ đọc hub local, không fetch, output `{ repos: { hub }, hubEdits }`; owners rỗng nên `markOnly` theo luật hàng owner chỉ áp khi lệnh có `--touched`.
- Output `--touched`: `{"ok":true,"repos":{"hub":{"dir","ref","sha","fetched":false},"web":{"dir","ref":"HEAD","sha","fetched":false}},"touched":{"repo","base","mergeBase","head","paths","renames"},"owners":[…],"summary":{…},"findings":[…],"warnings":[],"hubEdits":{…}?}`.

- [ ] **Step 1: Test** (spawn; hub và web bằng `makeRepoWithOrigin`, config `hubPath` tuyệt đối; `PATH` có `git` bọc ghi argv + cwd): `reads HEAD objects: an uncommitted edit removing a symbol changes nothing and warns`; `makes no fetch and never runs git in the api checkout`; `owners match the rows whose anchor paths the branch changed`; `a rename shows in renames and its row is an owner`; `--hub-ref reads the scribe branch, not origin/main`; `--hub-base reports hubEdits between the two hub commits`; `--hub-ref --hub-base without --touched reports hubEdits only, no fetch`; `--hub-base without --hub-ref → exit 1, one stderr line`; `--touched with --only, --repos or --strict → exit 1, one stderr line`; `config repo "omnigem-api" keys the api anchors`; `plain drift on the same fixture gives the expected summary and findings without an owner key` (kỳ vọng viết tay theo fixture).
- [ ] **Step 2:** FAIL → cài đặt → PASS. Commit `feat: add drift --touched to grade what a branch changes before it merges`.

### Task 3: `openHubWorktree` — tách khỏi `hubWorktree`

**Files:** Modify `scripts/task-cli/ship.mjs:238-327`; Test `test/ship-cli.test.mjs` (thêm).

**Interface:** `openHubWorktree({ hub, main, worktree, prefix, branch?, warnings }) → { worktree, branch, from, fresh, head, unpushed: string[] }` — đúng logic hiện có (prune worktree xoá tay; bẩn → `CliError`; nhánh `prefix[-n]` chưa push → dùng lại, `:262-267`; nhánh checkout nơi khác → `CliError`; nhánh mới từ `main.ref`; fast-forward). `unpushed` = subject các commit `origin/<default>..HEAD` khi nhánh chưa có trên origin (cho phát hiện chạy lại, Task 4, 7). `hubWorktree` gọi với `asBuiltPath(hub, id)`, `docs/<id>-as-built`; output không đổi.

- [ ] **Step 1: Test** mới: `a second prefix gets its own worktree and branch`; `numbers the branch when prefix is taken on origin`; `unpushed lists the subjects of a reused branch`. Refactor; `git diff --exit-code test/ship-cli.test.mjs` chỉ thấy phần thêm; toàn bộ PASS.
- [ ] **Step 2:** Commit `refactor: share the plugin-owned hub worktree logic as openHubWorktree`.

### Task 4: `omni-task pin-marks <ID> [--worktree <path>]`

**Files:** Create `lib/pin-marks.mjs`, `test/pin-marks.test.mjs`; Modify `lib/gh.mjs` (+ `prMergeInfo`), `scripts/task-cli/ship.mjs`, `scripts/task-cli.mjs`; Test `test/ship-cli.test.mjs`.

**Interfaces:**
- `gh.prMergeInfo(url): { ok: true, number, state, head, merge: string|null, commits: string[] } | { ok: false }` — `gh pr view <url> --json number,state,headRefOid,mergeCommit,commits` (`commits[].oid`).
- `taskMarks({ rules, features }, repo, commits: string[]) → [{ file, line, owner, mark, sha, paths }]` — mốc `<repo>@<sha>` trong ô `Đối chiếu` hoặc dòng `verified-at` mà `sha` là tiền tố của **một commit bất kỳ** của PR (scribe ghi `HEAD` lúc `open`, review thêm commit sau); `paths` = path anchor `code`/`keep` của owner thuộc `repo` (`collect(…, { withOwner: true })`). Dưới `## Đã bỏ` bỏ qua.
- `pinEdits(texts, pins: [{ file, line, from, to }]) → { texts, missed }` — chỉ thay chuỗi con `from` trên đúng dòng; dòng không còn `from` → `missed`.
- CLI (usage `omni-task pin-marks <ID> [--worktree <path>]`): `explicitTask`; PR có `url` và `hubPrUrl`; `prMergeInfo` (lỗi → `warnings`, bỏ PR); chỉ `MERGED`. `fetchBranchQuietly` repo này; `git fetch --quiet origin pull/<number>/head` (env không prompt, timeout) khi commit nào của PR thiếu object; vẫn thiếu → giữ, `kept.reason: "commit not in repo"`. Nguồn mốc: **`--worktree`** (worktree plugin của hub — phải nằm dưới `<hub>/.worktrees/`, đăng ký, sạch; đọc/sửa file **tại chỗ**) hoặc, không cờ, hub `origin/<default>` sau `hubMain` (fetch lỗi → `CliError`) và `openHubWorktree` as-built chỉ khi có pin. Mỗi mốc khớp: `merge-base --is-ancestor <sha> origin/<default>` của repo này → giữ (`reachable`); không → `diff --quiet <sha> <merge> -- <paths>` exit 0 → pin `<repo>@<merge ngắn>`, khác 0 → giữ (`changed after <sha>`). Sửa, `git add -- <file>…`, `git diff --cached --quiet` → không commit; có → `git commit -m "docs: pin marks <ID>"`. Không cờ và `unpushed` đã có `docs: pin marks <ID>` → không sửa, trả `reused: true`. Output `{ id, pinned, kept, missed, worktree, branch, head, committed, reused, title: "docs: pin marks <ID>", body, warnings }`; `head` luôn là `HEAD` của worktree sau lệnh (dùng làm `hubBase`). Hub PR của task chưa MERGED → `warnings` "run again after it merges".

- [ ] **Step 1: Test** thuần: `taskMarks matches a mark that is any commit of the PR, not only its head`; `ignores marks of other PRs and of the other repo`; `pinEdits replaces only the from mark on that line, keeping api@…`; `a line edited since → missed`.
- [ ] **Step 2: Test** CLI (web + hub bare local, `gh` giả): `mark is an ancestor of main → kept, no commit`; `squash: mark = an earlier PR commit, anchor paths unchanged up to the squash commit → pinned, one local commit`; `squash with a later change to an anchor path → kept`; `a mark not from this task's PR commits is untouched`; `nothing to pin → committed:false, no worktree`; `--worktree edits the scribe's worktree in place and head is its new HEAD`; `--worktree outside <hub>/.worktrees → exit 1`; `rerun without --worktree after a declined push → reused:true, no second commit`; `rerun with --worktree on already pinned marks → committed:false`; `a missing commit is fetched from pull/<n>/head`; `never pushes`; `gh fails → warning, exit 0`.
- [ ] **Step 3:** FAIL → cài đặt → PASS. Commit `feat: add omni-task pin-marks to keep verification marks on a squash merge`.

### Task 5: Skill/agent — bước 4b, `hubBase`, kiểm (a)–(c), "Không đổi hành vi", `pin-marks`

**Files:** Modify `agents/hub-scribe.md`, `skills/hub-update/scribe-dispatch.md`, `skills/task/SKILL.md`, `test/manifests.test.mjs` (thêm `it`).

Nội dung bắt buộc (tiếng Anh):
- **hub-scribe Input** (`:12`): thêm `touched` (JSON `drift --touched` nguyên văn). **`4b.`** chèn sau bước 4, không đánh số lại, đúng §6.1: với mỗi owner khác F-doc bước 3, mỗi finding khác OK: `git -C <product> show <head>:<path>` và `git -C <product> diff <old mark sha> <head> -- <path>`; **`UNVERIFIED` → read the whole file** (không có diff); còn đúng → thay **chỉ** phần mốc của repo này bằng `newMark`, ô thiếu phần repo này → **add `· web@…`** (`· api@…`), sửa path chỉ khi có trong `touched.renames`; body `## Đối chiếu lại` một dòng mỗi owner `<ID>: vẫn đúng — <why> (<path>:<symbol>)`; BROKEN hoặc không chắc → **không sửa dòng**, body `## Rule lệch code (cần TL/PO)`; F-doc bước 3 nâng `verified-at` chỉ khi mọi finding của nó qua 4b. `:34` → "…alone, except as step 4b says." `:35` thêm: "Only for a rule being moved in now; never rewrite the statement of a rule already in the catalogue."
- **scribe-dispatch §1**: giữ `omni-task drift` cho `otherRepo` (`:9`). Sau `hub-worktree` (kể cả `--branch <headRefName>` khi mở rộng hub PR đang mở): task có PR merged mang `hubPrUrl` → `omni-task pin-marks <ID> --worktree <worktree>`; **`hubBase` = `head` của `pin-marks`** (không chạy thì = `head` của `hub-worktree`). Rồi `omni-task drift --touched <base ref> --hub-ref <branch>`, giữ JSON này (gọi là *before*) và truyền nguyên văn.
- **§3** thêm: `omni-task drift --touched <base ref> --hub-ref <branch> --hub-base <hubBase>` (*after*), rồi: (a) mỗi owner scribe báo "vẫn đúng" có `findings` rỗng ở *after*, **và** mỗi owner có BROKEN ở *before* không có `Đối chiếu` trong `hubEdits.rules[].cells` (F-doc: không có `verified-at` trong `sections`); (b) hàng có `change: added` ∈ `ship.rules.toMove` (`shippedHere: true`), `retired` ∈ `ship.rules.toRetire` và mỗi `retired` đi cùng `added` của đúng `by`; `cells` chứa `Phát biểu`/`Lý do / nguồn` chỉ cho ID `added`; (c) không hàng nào khác ngoài owners ∪ toMove ∪ toRetire; hàng owner `markOnly: true`; `text` không có `kind: other`, `region-heading`/`table-header`/`regions-line` chỉ khi có `toMove` `newRegion: true`, `retired-section` chỉ khi có `toRetire`; F-doc khác F-doc của task chỉ đổi `verified-at`, `Tham chiếu code`, `Test giữ hành vi`. Sai → nêu ID, hỏi gỡ/giữ như `:25`.
- **task open bước 5**, nhánh "No behaviour change": trước `omni-task hub --none`, chạy `omni-task drift --touched <base ref>`; `owners` khác rỗng → nói "after merge `drift` will report these STALE; `/omni-gem-sdlc:kb-retro` re-verifies them in a batch" và bước 6 thêm bullet Tóm tắt `Chạm anchor của <ID>, <ID>: chưa đối chiếu lại`.
- **task done** bước 5 và đường chỉ-phân-loại, task có PR mang `hubPrUrl`, không phải story có lượt cuối: `omni-task hub-worktree --task <ID>` → `omni-task pin-marks <ID> --worktree <worktree>`; `committed: true` → cho xem `pinned`, hỏi, `git -C <worktree> push -u origin <branch>`, `gh pr create --draft --repo gems-digital/gem-digital-center-hub --base <default> --head <branch> --title "docs: pin marks <ID>" --body-file <mktemp chứa body>`. Story có lượt cuối → pin nằm trong dispatch cuối (§1), không PR riêng.

- [ ] **Step 1: Test** manifests: `hub-scribe has a step 4b after step 4 and step numbers 1-10 are unchanged`; `step 4b reads the whole file for UNVERIFIED`; `step 4b adds "· web@…" when the cell has no part for this repo`; `step 4b leaves a BROKEN owner's mark alone`; `hub-scribe keeps existing rule statements (line 35 applies to rules moved in now)`; `scribe-dispatch runs pin-marks --worktree after hub-worktree and takes hubBase from its head`; `scribe-dispatch validates hubEdits (a)-(c) with --hub-base, keeping the before JSON`; `task open runs drift --touched on the no-behaviour-change path and adds the Tóm tắt line`; `task done opens the pin-marks PR with --repo and --body-file`; `every omni-task flag in skills and agents exists in that command's usage` (quét `omni-task <cmd> --flag` so với chuỗi `usage` ở `scripts/task-cli/*.mjs`).
- [ ] **Step 2:** FAIL → sửa chữ → PASS (`SKILL.md` ≤ 120 dòng). Commit `feat: re-verify touched rules in the hub PR and pin marks at task done`. **Mở PR #1.**

### Task 6: `lib/spec-retire.mjs` — điều kiện và sửa README (thuần)

**Files:** Create `lib/spec-retire.mjs`, `test/spec-retire.test.mjs`; Modify `lib/ship.mjs` (export `featureIdOf(readme, id, folder)` tách từ `:511-513`, `shipReport` gọi lại — hành vi y nguyên).

**Interfaces:**
- `POINTER_PREFIX = 'Tài liệu quá trình:'`.
- `retireCheck({ id, folder, readme, files, featureExists, inbound: string[], retireBranches: [{ name, landed, openPr }], touching: [{ name, openPr, local }] }) → { retirable, reasons, warnings, feature }` — điều kiện 1–5 §6.2 với luật "đã vào" của D5: nhánh `-retire*` `landed: true` → bỏ qua; chưa landed và `openPr: true`/`null` → lý do; `false` → cảnh báo "abandoned branch". Nhánh `origin/docs/*` chạm folder: `openPr: true`/`null` → lý do, `false` → cảnh báo; nhánh **local** chưa push chạm folder (`local: true`) → cảnh báo "unpushed local branch <b> touches the folder; condition 5 cannot see it". `inbound` (file `omni-web/**` ngoài folder có link/backtick trỏ file sẽ gỡ) khác rỗng → lý do (sẽ thành DANGLING).
- `retireEdits({ readme, folder, sha, featureId, removed }) → { text, inserted, relinked }` — chèn ngay dưới `Trạng thái:` hai dòng `` Hiện trạng: `omni-web/features/<F-id>.md` `` và `` Tài liệu quá trình: `git show <sha>:<folder>/` ``; ngoài code fence: `![alt](rel)` → `` alt (đã gỡ): `git show <sha>:<folder>/<rel>` ``; `[t](rel)` `t === rel` → `` `rel` (đã gỡ) ``, khác → `` t (`rel`, đã gỡ) ``. URL có scheme, link trong fence, link tới README giữ nguyên. Mọi dòng khác giữ từng byte (gồm EOL).
- `restoreEdits({ readme, readmeAtSha }) → { text, restored, unmatched }` — bỏ hai dòng trỏ; dòng hiện tại bằng `retireEdits` của một dòng README@sha thì thay lại dòng gốc; không khớp → giữ, `unmatched`.

- [ ] **Step 1: Test**: `retireCheck` mỗi điều kiện 1–5 cho đúng một lý do; `a landed retire branch is ignored, an unlanded one with an open PR refuses, without one warns`; `gh unknown (null) refuses`; `an unpushed local branch touching the folder warns`; `inbound links from omni-web/features refuse`; `retireEdits on the US-I1 README (fixture = git show 1e84dea) inserts 2 lines, rewrites lines 36-37, every other line byte-identical`; `links in a code fence and https links are untouched`; `CRLF lines keep CRLF`; `restoreEdits(retireEdits(x)) === x`; `a relinked line edited after retire → unmatched, kept`; `featureIdOf falls back to F-<slug> on "chưa có \`features/F-*\`"`.
- [ ] **Step 2:** FAIL → cài đặt → PASS. Commit `feat: add the pure checks and README edits of spec-retire`.

### Task 7: `omni-task spec-retire <ID>`

**Files:** Modify `scripts/task-cli/ship.mjs`, `scripts/task-cli.mjs`, `lib/gh.mjs` (+ `openPrHeads()`: **một** `gh pr list --repo gems-digital/gem-digital-center-hub --state open --json headRefName --limit 200` → `Set` hoặc `null` khi lỗi); Create `test/spec-retire-cli.test.mjs`.

**Hành vi** (usage `omni-task spec-retire <ID>`): `hubMain(hub)` — **fetch lỗi → `CliError`** (điều kiện 4–5 cần origin mới); `sha` = `rev-parse --short origin/<default>`; folder qua `specFolders(treeAtRef)` (0 hoặc >1 → `CliError`). `retireBranches`: `for-each-ref refs/remotes/origin/docs/<id>-retire*`; `landed` = `git log -1 --format=%h -S"Tài liệu quá trình: \`git show " origin/<default> -- <folder>/README.md` có commit **và** README trên nhánh đó chứa đúng dòng trỏ đã thấy trên lịch sử main (một `git log` mỗi nhánh; D5). `touching`: mỗi `refs/remotes/origin/docs/*` có `git log -1 --format=%h origin/<default>..<b> -- <folder>` khác rỗng; `refs/heads/docs/*` chưa có trên origin cũng vậy (`local: true`). `openPr` từ một lần `openPrHeads()`. `inbound`: `linkAnchors` của `lib/drift.mjs` trên `omni-web/**/*.md` ngoài folder ở `origin/<default>`, giữ target trong folder trừ README. `retireCheck` không `retirable` → `CliError spec-retire <ID>: <reasons; …>`. Rồi `openHubWorktree({ worktree: <hub>/.worktrees/<id>-retire, prefix: docs/<id>-retire })`; `unpushed` đã có `docs: retire process docs of <ID>` → **không sửa**, trả kết quả của commit đó (`removed` từ `git show --name-status -z HEAD`), `reused: true`. Không thì: `git rm -r --quiet -- <mỗi path trừ README.md>`, ghi README theo `retireEdits`, `git add -- <folder>/README.md`, `git diff --cached --quiet` → `CliError nothing to retire`, `git commit -m "docs: retire process docs of <ID>"`. Không push. Output `{ id, folder, sha, feature, worktree, branch, removed, readme: { inserted, relinked }, reused, title, body, warnings }`.

- [ ] **Step 1: Test** (hub bare local, `gh` giả): `refuses a spec not shipped / already retired / without its F-doc / README only, and writes nothing`; `refuses when the hub fetch fails`; `refuses while docs/<id>-retire has an open PR`; `a squash-merged retire branch (pointer line on main) does not block a retire after amend`; `a docs/* branch touching the folder with an open PR refuses; without one warns`; `an unpushed local docs branch touching the folder warns`; `a feature doc linking into the folder refuses`; `gh failing refuses`; `dirty retire worktree refuses`; `retires: removes every file but README, one local commit, README +2 lines`; `a rerun after a declined push returns the same commit, reused:true, README still +2`; `never pushes`; `afterwards id-check --files on a test citing AC-x still resolves and spec-ship still sees the ids as used`.
- [ ] **Step 2:** FAIL → cài đặt → PASS. Commit `feat: add omni-task spec-retire`.

### Task 8: `spec-check` nhận spec đã gỡ; `spec-start --amend` khôi phục

**Files:** Modify `lib/spec-check.mjs` (`:826-833`, `checkScreenAndMessages` `:536-555`, `checkUiPart` `:758-788`), `scripts/task-cli/spec.mjs` (`specStart`, sau `:471-482`); Test `test/spec-check.test.mjs`, `test/spec-cli.test.mjs` (thêm).

- `retired` = README có `Trạng thái:` bắt đầu `đã ship` **và** một dòng `POINTER_PREFIX` ngoài fence. Khi `retired`: không `file-missing` cho `impact.md`; không `ui-missing`; mục Màn hình nhận dòng chứa `(đã gỡ): \`git show ` thay cho ảnh; thêm đúng một `f.warn('README.md', <dòng>, 'retired', 'process docs retired; read them with git show <sha>:<folder>/')`. Mọi kiểm README khác giữ.
- `specStart` kind `amend`, README trong worktree có `POINTER_PREFIX` → `sha` từ dòng đó; `git -C <wt> checkout <sha> -- <mỗi path của ls-tree -r -z <sha> -- <folder> trừ README.md>` (env literal); README = `restoreEdits` với `git show <sha>:<folder>/README.md`; output thêm `restored: { sha, files, unmatched }`. Không commit (skill `open` commit như mọi amend). README không còn dòng trỏ (resume) → không làm lại.

- [ ] **Step 1: Test**: `spec-check on a retired spec has no new blocking and one retired warning`; `a shipped spec without the pointer line still blocks on missing impact.md`; `dor on a retired spec reports only dor-shipped`; `spec-start --amend on a retired spec restores the folder to <sha>` (`git -C <wt> diff --quiet <sha> -- <folder>` exit 0); `restored lists every file`; `a resumed amend worktree is not restored twice`.
- [ ] **Step 2:** FAIL → cài đặt → PASS. Commit `feat: read retired specs in spec-check and restore them on amend`.

### Task 9: Token `[thay BR-…]` → `rules.toRetire`

**Files:** Modify `lib/ship.mjs` (`readCatalogue` `:178-199` thêm `retired: Set` = ID dưới `## Đã bỏ`; `shipReport`); Test `test/ship.test.mjs` (thêm).

- `REPLACE_RE = /\[thay (BR-[A-Z]+-\d{2})\]/g` trên ô `reason` của rule `đề xuất`. ID không có trong catalogue → `problems` `retire-unknown`; đã dưới `## Đã bỏ` → `problems` `retire-retired`. Hợp lệ → `rules.toRetire.push({ id, by: rule.id, story })` **chỉ khi** rule `by` nằm trong `toMove` với `shippedHere: true` (rule mới chuyển vào trong chính PR này); còn lại → `rules.retireLater: [{ id, by }]` (thông tin). `toRetire`, `retireLater` luôn có (mảng).

- [ ] **Step 1: Test**: `[thay BR-X-01] on a rule shipped here → toRetire [{id:'BR-X-01', by, story}]`; `same token, shippedHere false or null → retireLater, not toRetire`; `"không thay BR-X-01" adds nothing`; `[thay BR-NOPE-01] → retire-unknown`; `an id under ## Đã bỏ → retire-retired`; `a có sẵn rule with the token adds nothing`.
- [ ] **Step 2:** FAIL → cài đặt → PASS. Commit `feat: let a proposed rule retire the one it replaces when it ships`.

### Task 10: Skill/agent — `spec retire`, `## Đã bỏ`, `toRetire`

**Files:** Modify `skills/spec/SKILL.md`, `skills/task/SKILL.md`, `agents/hub-scribe.md` (bước 4), `skills/hub-update/scribe-dispatch.md` (§1), `test/manifests.test.mjs:105-109`.

- **spec** argument-hint thành `'start <US-ID | "ý tưởng"> | resume [<US-ID>] | review | open | po | amend <US-ID> | retire <US-ID> | status [<US-ID>]'`. Mục `## retire <US-ID>` (~8 dòng): `omni-task spec-retire <ID>`; cho xem `removed`, `readme.inserted`, `relinked`, `warnings`; hỏi → `git -C <worktree> push -u origin <branch>`; ghi `body` ra `mktemp`; `gh pr create --draft --repo gems-digital/gem-digital-center-hub --base <default> --head <branch> --title "<title>" --body-file <path>`; rồi `git -C <hub> worktree remove <worktree>`. Người từ chối push → giữ worktree; chạy lại trả cùng commit. Mục `amend`: spec đã gỡ được khôi phục (`restored`), `unmatched` → sửa tay.
- **task done** bước 5 (story, sau lượt cuối): "once the final hub PR merges, retire the process docs: `/omni-gem-sdlc:spec retire <ID>`".
- **hub-scribe bước 4**: vùng mới thêm **trên** `## Đã bỏ`; mỗi `ship.rules.toRetire` → chuyển nguyên dòng xuống bảng `## Đã bỏ` (giữ ID, `Đối chiếu`), cột cuối `thay bởi <by> (<story>)`; chưa có `## Đã bỏ` → tạo ở cuối file với header `| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu | Bỏ vì / thay bởi |`. `retireLater` → chỉ báo trong report. **scribe-dispatch §1**: liệt kê `toRetire`, `retireLater` cho người dùng.

- [ ] **Step 1: Test** manifests: `spec advertises … | retire <US-ID> | …` (sửa assert cũ, có chủ đích); `spec retire pushes and opens a draft hub PR with --repo and --body-file, then removes the worktree`; `task done points at spec retire`; `hub-scribe moves toRetire rows under ## Đã bỏ with "thay bởi"`; `hub-scribe adds a new region above ## Đã bỏ`.
- [ ] **Step 2:** FAIL → sửa chữ → PASS. Commit `feat: retire shipped specs and replaced rules from the skills`. **Mở PR #2.**

### Task 11: `lib/retro.mjs`, `hubStatus.retro`, dòng nhắc

**Files:** Create `lib/retro.mjs`, `test/retro.test.mjs`; Modify `lib/hub.mjs`, `lib/session-context.mjs`, `scripts/session-start.mjs:369-376`; Test `test/hub.test.mjs`, `test/session-context.test.mjs`, `test/session-start.test.mjs` (thêm).

**Interfaces:**
- `RETRO_LOG = 'omni-web/system/kb-retro-log.md'`; `parseRetroLog(text) → { date, who, items }[]` (hàng có ô đầu `YYYY-MM-DD`, ngoài fence; ô khác ngày bỏ qua); `retroDue({ last, now, days = 14 }) → { due, age }` (ngày lịch Asia/Ho_Chi_Minh); `pendingRetro(mainRows, branchRows) → boolean` = nhánh có ngày **không** có ở main (D5).
- `hubStatus(hubPath, runFn = run, now = new Date())`: thứ tự **`fetch` → `rev-list` → `retro`** (`calls[0]`, `calls[1]` như cũ, `test/hub.test.mjs:49-60`); `rev-list` lỗi → `behind: null` rồi **vẫn** tính `retro` (không trả sớm); `fetch` lỗi → không `retro`. `retro`: nhánh = `defaultBranch(hubPath)` (`lib/hub-ref.mjs:62`); `show origin/<b>:<RETRO_LOG>` (thiếu → null); bảng rỗng → `last` = `log -1 --diff-filter=A --format=%cs origin/<b> -- <RETRO_LOG>`; `last` không phải ngày hợp lệ → null; `pendingPr` = nhánh đầu tiên trong tối đa **10** `for-each-ref --sort=-committerdate --count=10 --format=%(refname:short) refs/remotes/origin/docs/kb-retro-*` mà `pendingRetro` đúng (mỗi nhánh một `git show`). Mọi lệnh local, timeout 5 s, lỗi → null. **Khoá `retro` chỉ có khi khác null** → `toEqual({ exists, behind })` cũ (`:86`, `:100`, `:114`) giữ xanh.
- `buildSystemMessage`/`buildSessionContext`: `retro?.due` → dòng ngay sau dòng hub: `omni-gem-sdlc: kb-retro quá hạn (lần cuối <last>, <age> ngày) — chạy /omni-gem-sdlc:kb-retro`; có `pendingPr` → `… — merge PR nhánh <pendingPr>`. Compact: `hub = null` → im.

- [ ] **Step 1: Test** `retro`: `13 days → not due; 14 → due`; `empty table falls back to the file's add date`; `largest date wins, rows out of order`; `pendingRetro: a branch whose rows are all on main is not pending, even after main gained later rows`; `a branch with a date main lacks is pending`.
- [ ] **Step 2: Test** `hubStatus` (runFn giả): `calls[1] is still rev-list`; `rev-list failing still returns retro`; `fetch failing → no retro key`; `no log file → result toEqual {exists, behind}`; `scans at most 10 kb-retro branches`; `no network command besides the existing fetch`.
- [ ] **Step 3: Test** context/script (spawn trong thư mục tạm, hub bare local, ngày trong bảng = hôm nay − 14): `the reminder line sits right after the hub line`; `it survives with five other warnings`; `source compact → no reminder`; `pendingPr → "merge PR nhánh …"`.
- [ ] **Step 4:** FAIL → cài đặt → PASS. Commit `feat: remind to run kb-retro after 14 days without a new network call`.

### Task 12: `omni-task kb-scan`, `hub-worktree --retro`

**Files:** Modify `scripts/task-cli/knowledge.mjs`, `scripts/task-cli/ship.mjs` (`hubWorktree`), `scripts/task-cli.mjs`; Create `test/kb-cli.test.mjs`.

- `kb-scan` (usage `omni-task kb-scan`): `hubMain(hub)` (fetch; lỗi → `warnings`, đọc ref có sẵn); `lastRetro` = dòng ngày lớn nhất của `RETRO_LOG` ở `origin/<default>` hoặc `null`; `openRetro` = nhánh `origin/docs/kb-retro-*` có `pendingRetro` (cùng luật, cùng giới hạn 10); `specs` = mỗi folder `US-*` có README `đã ship` chưa có `POINTER_PREFIX` → `{ id, folder, retirable, reasons, warnings }` qua `retireCheck`, với **một** `git log` mỗi nhánh `docs/*` và **một** `openPrHeads()` cho cả lần quét. Output `{ hub: { ref, sha, fetched }, lastRetro, openRetro, specs, warnings }`.
- `hub-worktree --retro [--date <YYYY-MM-DD>]` (loại trừ `--task`, `--branch`; không cần task): `openHubWorktree({ worktree: <hub>/.worktrees/kb-retro, prefix: docs/kb-retro-<date> })`, `<date>` mặc định hôm nay (Asia/Ho_Chi_Minh). Usage: `omni-task hub-worktree [--task <ID>] [--branch <name>] | --retro [--date <YYYY-MM-DD>]`.

- [ ] **Step 1: Test**: `kb-scan with no log → lastRetro null`; `lists a shipped, unretired spec as retirable`; `a retired spec is not listed`; `an open kb-retro branch with a new date row shows in openRetro`; `an old squash-merged kb-retro branch does not`; `gh pr list runs once per scan`; `hub-worktree --retro needs no task and opens docs/kb-retro-<date>`; `--retro with --task → exit 1, one stderr line`.
- [ ] **Step 2:** FAIL → cài đặt → PASS. Commit `feat: add omni-task kb-scan and a task-free retro hub worktree`.

### Task 13: Skill `kb-retro`, scribe `mode: reverify`

**Files:** Create `skills/kb-retro/SKILL.md`; Modify `agents/hub-scribe.md`, `test/manifests.test.mjs:10-11`.

- **SKILL.md** (`name: kb-retro`, mô tả ≤ 2 câu, `disable-model-invocation: true`, ≤ 120 dòng), chạy trong web hoặc api:
  1. `omni-task kb-scan`, `omni-task drift --md`; `openRetro` khác rỗng → đề nghị merge PR đó trước, dừng. Tóm tắt số theo trạng thái, spec chờ gỡ.
  2. Owner có STALE/BROKEN/`UNVERIFIED` "not in …" → hỏi → `omni-task hub-worktree --retro`, ghi `hubBase` = `head` → dispatch `omni-gem-sdlc:hub-scribe` với `mode: reverify`, task ID `kb-retro`, không memory folder, JSON `drift` nguyên văn, `marks` = `{ web: repos.web.sha, api: repos.api.sha }`, repo paths = `repos.<name>.dir`, `retire: [{ id, because }]` người quyết. Sau đó `omni-task drift --hub-ref <branch> --hub-base <hubBase>`: mọi hàng `markOnly: true` hoặc `retired` ∈ `retire`, `text` không có `other`, F-doc chỉ đổi `verified-at`/anchor; sai → hỏi như dispatch §3. DANGLING/BROKEN không owner → câu hỏi trong body.
  3. `specs[].retirable` → đề nghị `/omni-gem-sdlc:spec retire <ID>` từng cái (PR riêng).
  4. Bài học: `L-` ngoài `## Retired` kèm tuổi (cột Date); người chọn bỏ → `git status --porcelain` sạch, `git fetch origin <default>`, `git switch -c chore/kb-retro-<date>-lessons origin/<default>`, chuyển dòng xuống `## Retired` (lý do tiếng Anh), commit `docs: retire lessons (kb-retro <date>)`, `omni-task id-check --base origin/<default>`, body `## Hub` dòng `Không đổi hành vi: only moves lessons to Retired`, hỏi → `git push -u origin <branch>`, `gh pr create --base <default> --head <branch> --title "docs: retire lessons (kb-retro <date>)" --body-file <path>`, `git switch -`. Đề xuất `AGENTS.md` → dòng tiếng Anh trong body PR hub; không sửa `AGENTS.md`.
  5. Thêm `| <date> | <người> | <số mục> |` vào `RETRO_LOG` trong worktree, `git -C <wt> add -- omni-web/system/kb-retro-log.md`, commit `docs: kb-retro <date>`; **chỉ ở đây** hỏi → `git -C <wt> push -u origin <branch>` → `gh pr create --draft --repo gems-digital/gem-digital-center-hub --base <default> --head <branch> --title "docs: kb-retro <date>" --body-file <path>`; body: markdown `drift`, `## Đối chiếu lại`, `## Rule lệch code (cần TL/PO)`, spec chờ gỡ, bài học, đề xuất `AGENTS.md`. Cuối: `git -C <hub> worktree remove <wt>`.
- **hub-scribe**: Input thêm `mode: as-built | reverify`, `marks`, `retire`. `reverify`: chạy bước 1, `4b.` (owners = nhóm `findings` theo `owner`; `newMark` = `<repo>@marks[repo]`, đọc code ở `marks[repo]` trong `repos.<repo>.dir`), `retire` → dòng xuống `## Đã bỏ`, cột cuối `bỏ vì <because>`; bước 8 **chỉ stage + commit** `docs: reverify marks (kb-retro <date>)`, **không push**; **bỏ bước 9**; trả nội dung `## Đối chiếu lại` / `## Rule lệch code` thay URL.

- [ ] **Step 1: Test** manifests: `EXPECTED_SKILLS` và `SIDE_EFFECT_SKILLS` thêm `kb-retro` (9 skill; sửa assert cũ, có chủ đích); `kb-retro runs kb-scan and drift --md first and stops on openRetro`; `kb-retro dispatches hub-scribe with mode: reverify and marks from repos.<name>.sha`; `kb-retro validates the scribe's edits with drift --hub-ref --hub-base`; `kb-retro pushes only in step 5, after the log row`; `kb-retro opens hub PRs with --repo and --body-file and never edits AGENTS.md`; `kb-retro lessons PR carries a Không đổi hành vi line under ## Hub`; `hub-scribe reverify mode commits without pushing and skips step 9`.
- [ ] **Step 2:** FAIL → sửa chữ → PASS. Commit `feat: add /omni-gem-sdlc:kb-retro`. **Mở PR #3.**

### Task 14: Phát hành plugin 0.4.1

**Files (branch `chore/release-0.4.1`):** `package.json`, `.claude-plugin/plugin.json` (`0.4.1`), `CHANGELOG.md` (`## 0.4.1 — <ngày>` theo mẫu 0.4.0: CLI `drift --touched`/`--hub-base`, `pin-marks`, `spec-retire`, `kb-scan`, `hub-worktree --retro`; `spec-check` spec đã gỡ; hook nhắc; skill/agent; ngoại lệ CLI commit; ràng buộc dùng (a)–(b) của bảng merge), `README.md` (*Quy trình*: đối chiếu lại ở `open`, `pin-marks` ở `done`; *Đối soát tri thức*: `--touched`, `kb-retro`; *Quy trình BA*: `spec retire`, amend spec đã gỡ).

- [ ] **Step 1:** `npm test` xanh; `smoke.test.mjs` thấy 0.4.1 ở cả hai manifest.
- [ ] **Step 2:** Smoke trong bản sao tạm của web (`git clone` vào scratch, nhánh có một commit sửa `lib/utils/formatters.ts`): `env -u CLAUDE_PROJECT_DIR node <plugin>/scripts/task-cli.mjs drift --touched origin/main` → owner `BR-PRICE-01`, `F-blog`.
- [ ] **Step 3:** Commit `chore: release 0.4.1`; sau merge, hỏi rồi `git tag v0.4.1 <merge sha> && git push origin v0.4.1`.

### Task 15: Hub — mẫu cho 0.4.1

**Repo:** `gem-digital-center-hub`, branch `docs/omni-sdlc-0.4.1-templates` từ `origin/main`, trong worktree `<hub>/.worktrees/omni-sdlc-0.4.1/` (checkout người dùng đang ở `main` với file chưa track — không đụng). Chuẩn bị sẵn (draft), **merge sau tag**.

- [ ] **Step 1:** `omni-web/system/business-rules.md`: dòng 9 thành "Code và test là nguồn chân lý: file này lệch code thì **nêu trong PR hub** để TL/PO quyết sửa rule hay mở issue sửa code; scribe không tự sửa phát biểu rule có sẵn."; thêm gạch đầu dòng: rule bỏ chuyển nguyên dòng xuống `## Đã bỏ`, giữ ID; rule mới thay rule cũ ghi token `[thay BR-<VÙNG>-nn]` ở Lý do / nguồn. Cuối file: `## Đã bỏ` + bảng rỗng bảy cột `| ID | Phát biểu | Lý do / nguồn | Hiện thực | Test giữ | Đối chiếu | Bỏ vì / thay bởi |`. Không viết `"…"` trong comment mục Rules của template (`lib/spec-template.mjs:294-295`).
- [ ] **Step 2:** `omni-web/system/kb-retro-log.md` (mới): `# kb-retro`, 3 dòng (mỗi lượt `/omni-gem-sdlc:kb-retro` thêm một dòng; SessionStart nhắc sau 14 ngày; không sửa dòng cũ), bảng rỗng `| Ngày | Người | Số mục |`. Không backtick path (drift quét `omni-web/**`, `lib/drift.mjs:343-345`).
- [ ] **Step 3:** `omni-web/design/adr/_TEMPLATE.md` (~12 dòng): `# ADR-<nnn> — <tiêu đề>`, `Trạng thái: **PROPOSED | ACCEPTED | SUPERSEDED | DEPRECATED** — <ngày>.`, `Người quyết: <…>`, tuỳ chọn `Thay bởi: ADR-<nnn>` / `Thay cho: ADR-<nnn>`, mục Bối cảnh / Quyết định / Hệ quả; chỉ `<…>`, không link, không backtick path; dòng "Chỉ TL viết ADR".
- [ ] **Step 4:** `omni-web/specs/_templates/README.md` § Sửa tài liệu (`:100-105`): "rule mới thay rule cũ: token `[thay BR-…]` (có hiệu lực khi rule mới ship)" và "sau khi ship: `/omni-gem-sdlc:spec retire <ID>` gỡ impact/solution/ui, README giữ bảng và trỏ `git show <sha>:`".
- [ ] **Step 5: Kiểm** từ `omnigem-web`: `omni-task id-check --files <hub>/.worktrees/omni-sdlc-0.4.1/omni-web/system/business-rules.md` sạch; sau merge `omni-task drift` vẫn đúng summary trước merge (164 OK nếu web/api chưa đổi). Commit `docs: retired-rules table, kb-retro log and ADR template`; hỏi rồi push, PR hub nháp; body ghi ràng buộc dùng (a)–(b).

### Task 16: Web/api — ghim v0.4.1

**Repo:** `omnigem-web`, `omnigem-api`, mỗi repo branch `chore/omni-gem-sdlc-0.4.1` từ `origin/main` (sau tag).

- [ ] **Step 1:** `.claude/settings.json`: `"ref": "v0.4.0"` → `"v0.4.1"` (cả hai đang `v0.4.0` trên `origin/main`). `docs/lessons.md` đã có `## Retired` — không đổi.
- [ ] **Step 2:** Web `npm run lint && npm run typecheck && npm test`; api lệnh tương ứng. Body: `## Hub` dòng `Không đổi hành vi: chỉ nâng harness lên v0.4.1`.
- [ ] **Step 3:** Commit `chore: bump omni-gem-sdlc to v0.4.1`; hỏi, push, `gh pr create --base main --head chore/omni-gem-sdlc-0.4.1 --title "chore: bump omni-gem-sdlc to v0.4.1" --body-file <path>`.

### Task 17: Nghiệm thu trên repo thật

Ghi mọi SHA vào *Pilot notes* README plugin. Không đổi checkout của người dùng: mọi thao tác trong worktree tạm, dọn sau. `<cli>` = `env -u CLAUDE_PROJECT_DIR node <checkout plugin ở v0.4.1>/scripts/task-cli.mjs` — chạy từ session 0.4.1 chính, **không** mở session mới trong worktree `b6016d3` (ở đó `.claude/settings.json` ghim `v0.4.0`).

- [ ] **Step 0 — Điều kiện tiên quyết:** từ `omnigem-web` trên `main` mới, `omni-task drift` → `repos.{hub,web,api}.fetched` đều `true`, `warnings` rỗng; ghi `repos.*.sha` và `summary` (mốc cho Step 3). Không thoả → chạy lại, không đánh giá.
- [ ] **Step 1 — Phát lại web#37:** `git -C omnigem-web worktree add --detach ../omnigem-web-r37 b6016d3` (cạnh hub, để `hubPath: ../gem-digital-center-hub` resolve); `git -C gem-digital-center-hub worktree add -b accept/r37 .worktrees/accept-r37 a3e38a0`. Trong `omnigem-web-r37`, `PATH` có git bọc đếm lệnh: `<cli> drift --touched 2735048 --hub-ref accept/r37` → `touched.paths` = `components/seo/ArticleJsonLd.{tsx,test.tsx}`, `lib/utils/formatters.{ts,test.ts}`, `renames` rỗng, 0 `fetch`, 0 lệnh trong api; **đúng ba** owner, `newMark: "web@b6016d3"`: `BR-BLOG-07` (`mark web@ddf11a4`; STALE `ArticleJsonLd.tsx:ArticleJsonLd` + 2 keep `ArticleJsonLd.test.tsx`; keep `[slug]/page.test.tsx` OK), `BR-PRICE-01` (`web@2735048`; STALE `formatters.ts:priceLabel`; 3 keep `ProductCard.test.tsx` OK), `F-blog` (`web@4068e72`; STALE 4 finding trên `ArticleJsonLd.tsx`, `ArticleJsonLd.test.tsx` ×2, `formatters.ts:formatViDate`; mọi anchor khác OK).
- [ ] **Step 2 — Kiểm (a)–(c) trên sửa tay** (không dispatch scribe, không thể push nhầm): trong `accept-r37`, sửa đúng phần scribe 4b phải sửa — ô `Đối chiếu` của BR-BLOG-07, BR-PRICE-01 → `` `web@b6016d3` ``, `verified-at` F-blog → `web@b6016d3` — `git -C <wt> add -- omni-web/system/business-rules.md omni-web/features/F-blog.md`, commit `test: hand re-verify`. `<cli> drift --touched 2735048 --hub-ref accept/r37 --hub-base a3e38a0` → mọi owner `findings: []`; `hubEdits.rules` = hai hàng `cells: ['Đối chiếu']`, `markOnly: true`; `text: []`; `features` = `[{ id: 'F-blog', sections: ['verified-at'] }]`. Rồi thêm một khoảng trắng cuối một hàng không phải owner (BR-CAT-01), commit → hàng đó `cells` khác rỗng (bắt được). `git -C omnigem-web merge-base --is-ancestor b6016d3 origin/main` exit 0 (qua `47864a0`) → `pin-marks` sẽ giữ. Dọn: `worktree remove` hai worktree, `git -C gem-digital-center-hub branch -D accept/r37`.
- [ ] **Step 3 — `spec-retire US-I1`** (sau #6, #7): từ `omnigem-web`, `/omni-gem-sdlc:spec retire US-I1` → `removed` 9 (`impact.md`, `solution.md`, `ui.md`, 6 PNG), `feature: "F-blog"`, `readme.inserted` 2, `relinked` 2 (dòng 36–37 cũ), `warnings` rỗng (không nhánh docs nào chạm folder — đã kiểm 2026-12-16), `git -C <wt> show --stat HEAD` 10 file, README 110 → 112 dòng, `git -C <wt> diff HEAD~1 -- <folder>/README.md` chỉ 2 dòng thêm + 2 dòng đổi; `omni-task spec-check US-I1 --ref docs/us-i1-retire` không `blocking`, một `retired`. Từ chối push lần đầu, chạy lại → `reused: true`, cùng commit. PR hub nháp. Sau merge: `omni-task drift` (web/api cùng SHA Step 0) summary y như Step 0 (164 OK, 0 STALE/BROKEN/DANGLING); `omni-task id-check --files components/seo/ArticleJsonLd.test.tsx` sạch; `omni-task dor US-I1` chỉ `dor-shipped`.
- [ ] **Step 4 — `kb-retro` lượt đầu** (sau #5): `kb-scan` → `lastRetro: null`, `openRetro: []`, `specs: []`; `drift` 164 OK → không dispatch scribe; PR hub nháp chỉ thêm một dòng log. Trong lúc PR mở: `kb-scan` → `openRetro` có `docs/kb-retro-<date>`, skill đề nghị merge trước. Sau merge: `kb-scan.lastRetro.date` = hôm nay; `openRetro` rỗng kể cả khi PR được squash. Nhắc "quá hạn"/"merge PR" chỉ kiểm bằng test Task 11.
- [ ] **Step 5:** `gh api repos/gems-digital/<repo> --jq '[.allow_squash_merge,.allow_rebase_merge]'` cho web/api/hub — **chỉ đọc**, ghi vào *Pilot notes*; không đổi thiết lập.

---

## Bài học từ 0.4.0 đã áp

| Bài học (phản biện / review 0.4.0) | Áp ở |
|---|---|
| PR stack merge nhầm vào nhánh cha (#10 → `feat/drift`) | Bảng merge: cắt từ `main` sau khi PR trước merge; stack thì đổi base về `main` trước khi merge |
| Skill ghi lệnh mà CLI không nhận (cờ sai, `gh` tương tác) | Global Constraints; T5 test "every omni-task flag … exists in that command's usage"; mọi `gh pr create` có `--repo`/`--body-file` |
| `[slug]` bị git hiểu là glob; tên file non-ASCII bị quote | `GIT_LITERAL_PATHSPECS=1`, `core.quotePath=false`, `-z` ở T1, T2, T4, T7, T8; test `[slug]` ở T1 |
| Fetch treo vì prompt ssh/credential | Mọi fetch mới (`pin-marks` `pull/<n>/head`, `spec-retire`, `kb-scan`) qua env không prompt + timeout; test không mạng |
| Hook chạy tay ghi `.omni/doctor-seen.json` vào repo thật | T11 test spawn trong thư mục tạm; T17 chỉ quan sát session thật |
| Sửa test cũ để cho qua | Global Constraints: chỉ thêm; `owner` sau cờ `withOwner`, `retro` vắng khi null, thứ tự `rev-list` giữ |
| Nghiệm thu thiếu kỳ vọng chính xác, không lặp lại được | T17: SHA cố định (`2735048`, `b6016d3`, `a3e38a0`, `ddf11a4`, `4068e72`), số owner/finding cụ thể, điều kiện `fetched` |
| Một dòng JSON khi thành công, một dòng stderr khi lỗi | Mọi lệnh mới có test "exit 1, one stderr line" cho tổ hợp cờ sai |

## Lệch so với spec r3

| # | Spec r3 | Bằng chứng | Xử lý trong plan |
|---|---|---|---|
| 1 | §6.1 (b): `pin-marks` "chạy trước dispatch, cùng nhánh", sửa trong worktree as-built riêng; `hubBase` = `head` của `hub-worktree` | Mở rộng hub PR đang mở: `hub-worktree --branch <headRefName>` switch khỏi nhánh pin (`scripts/task-cli/ship.mjs:285-297`); mốc của PR trước chưa merge chỉ có trên nhánh đó, không ở `origin/<default>` | `hub-worktree` trước → `pin-marks <ID> --worktree <wt>` đọc/sửa tại chỗ → `hubBase` = `head` nó trả (T4, T5) — D4 |
| 2 | §6.1 `--touched` không mở repo kia | `otherRepo` của scribe lấy từ `omni-task drift` đầy đủ (`scribe-dispatch.md:9`) | Giữ lệnh đó; thêm `--touched` riêng (T5) |
| 3 | §6.2 chỉ có mẫu `[ui.md](ui.md)` | Link khác chữ/đích chưa có mẫu; khôi phục cần phép nghịch | `[t](rel)` → `` t (`rel`, đã gỡ) ``; `restoreEdits` áp lại `retireEdits` lên README@`<sha>` (T6) — D12 |
| 4 | §6.1 `AnchorRef`, `Finding` thêm `owner` | `test/drift.test.mjs:190` `toEqual` trên finding feature; quy ước không sửa test cũ | `owner` chỉ sau `withOwner`, chỉ trong output `--touched` (T1) — D1 |
| 5 | §6.1 `--touched` "cùng `resolveStatuses`"; kiểm (a) | Mốc = `HEAD` → `changedSince` rỗng → OK không đọc file (`lib/drift.mjs:543-551`): (a) luôn qua | `verifyUnchanged`; (a) thêm: owner BROKEN ở *before* giữ `Đối chiếu` (T1, T5) — D2 |
| 6 | §6.1 (b) so `headRefOid` | Scribe ghi `HEAD` lúc `task open`; review thêm commit sau → mốc là commit giữa PR, không bao giờ khớp head | Khớp mọi commit của PR (`--json commits`), diff từ chính mốc tới merge (T4) — D3 |
| 7 | §6.2 điều kiện 4, §6.4 `openRetro`/`pendingPr`: "chưa vào `<default>`" = không là tổ tiên | Hub còn bật squash (spec §3); nhánh không tự xoá → squash-merge thì "chưa vào" mãi | Retire: `git log -S` dòng trỏ trên `<default>` (local, sống qua squash và amend sau đó; `gh pr list --state merged` bị loại vì cần mạng trong `kb-scan` và sai với PR đóng không merge); kb-retro: nhánh có ngày chưa có ở main (T7, T11) — D5 |
| 8 | §6.3 scribe chuyển `toRetire` | `toRetire` không gắn với việc rule mới thực sự ship → rule cũ có thể bị bỏ trước khi rule thay có code | Chỉ khi `by` ∈ `toMove` `shippedHere: true`; (b) ghép cặp (T9, T5) — D6 |
| 9 | §6.2, §6.1 (b) chạy lại | `openHubWorktree` dùng lại nhánh chưa push (`ship.mjs:262-267`), điều kiện kiểm trên origin → chèn trỏ hai lần, commit rỗng | Phát hiện commit của chính lệnh → trả lại (`reused`); không bao giờ commit diff rỗng (T4, T7) — D7 |
| 10 | §6.4 `retro` "trước `rev-list`" | `test/hub.test.mjs:55` ghim `calls[1]` là `rev-list`; `:49/:86/:100/:114` `toEqual({ exists, behind })` | `fetch` → `rev-list` → `retro`, không trả sớm; khoá `retro` vắng khi null (T11) — D8 |
| 11 | §6.1 kiểm (c) "giống từng byte" | Thêm vùng mới/`## Đã bỏ` sinh heading, header bảng, dòng `Vùng:` — báo nhầm | `text.kind` cho dòng cấu trúc; byte thô cho hàng ngoài owner, ô trim cho hàng owner (T1, T5) — D9 |
| 12 | §6.2 điều kiện | Link từ `omni-web/**` vào folder sẽ thành DANGLING (`lib/drift.mjs:343-345` quét); nhánh amend local chưa push không thấy được; fetch lỗi đọc origin cũ | Từ chối khi có link vào; cảnh báo nhánh local; fetch lỗi → `CliError` (T6, T7) — D10 |
| 13 | §6.4 bước 2, 5 | Scribe bước 8 tự push trước khi skill hỏi ở bước 5; không có kiểm `hubEdits` sau reverify | `reverify`: scribe chỉ commit, bỏ bước 9; skill push ở bước 5; `drift --hub-ref --hub-base` không `--touched` (T2, T13) — D11 |
| 14 | §9 "#5 bất kỳ lúc nào"; "`spec-retire` đầu tiên sau web+api 0.4.1" | `_templates/README.md` giới thiệu lệnh chưa phát hành; scribe 0.4.0 viết đè ô Lý do của README spec (`agents/hub-scribe.md:38`) | #5 sau tag; `[thay BR-…]` đầu tiên sau web+api 0.4.1 và #5 — D13 |
| 15 | §8 nghiệm thu 1 "web ở `b6016d3`", scribe chạy | `--touched` loại `--repos`; `hubPath` tương đối (web `.claude/omni-sdlc.json:3`); worktree `b6016d3` ghim `v0.4.0`; không có cách chặn push chắc chắn (remote config dùng chung giữa worktree) | Worktree cạnh hub; `<cli>` từ session 0.4.1; kiểm (a)–(c) trên sửa tay (T17) |
| 16 | §8 nghiệm thu 3 "trong lúc PR mở → nhắc merge PR" | Dòng nhắc chỉ khi quá 14 ngày; lượt đầu chưa quá hạn | Kiểm `kb-scan.openRetro` trên repo thật; biến thể nhắc bằng test (T11, T17) |
| 17 | §6.1 (b) `git diff <head> <merge>`; §7 danh sách file | Squash + nhánh xoá → object không có local (`knowledge.mjs:63-67`); thiếu `prMergeInfo`, `openPrHeads`, `featureIdOf` | `fetch pull/<n>/head`; thêm vào `lib/gh.mjs`, export từ `lib/ship.mjs` (T4, T6, T7) |

**Thay đổi mức thiết kế (chép vào spec):**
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

## Self-review

- Phủ spec: §6.1 `--touched`/`owner`/`renames` → T1, T2; `hubEdits` + kiểm (a)–(c) → T1, T5; bước 4b, `hub-scribe.md:34/:35` → T5; "Không đổi hành vi" → T5; mốc bền (b) `pin-marks` → T3, T4, T5; (c) `UNVERIFIED` như STALE → T1, T5, T13. §6.2 điều kiện, worktree, commit local → T3, T6, T7; `spec-check` spec đã gỡ → T8; amend → T6, T8; skill `retire` → T10. §6.3 `## Đã bỏ`, `[thay BR-…]` → T9, T10, T15; `L-` bỏ → T13; ADR, `_templates/README.md` → T15. §6.4 `kb-scan`, `--retro` → T12; skill → T13; nhắc → T11. §8 test → từng task, nghiệm thu → T17; §9 → bảng merge, T14–T16; §12.6 → không đổi thiết lập, T17 Step 5 chỉ đọc.
- Tên dùng chéo: `withOwner`/`verifyUnchanged`/`touchedReport`/`hubEdits` (T1) ở T2, T4, T5, T13; `openHubWorktree`/`unpushed` (T3) ở T4, T7, T12; `featureIdOf`, `retireCheck`, `retireEdits`, `restoreEdits`, `POINTER_PREFIX` (T6) ở T7, T8, T12; `openPrHeads` (T7) ở T12; `toRetire`/`retireLater` (T9) ở T5, T10; `RETRO_LOG`, `parseRetroLog`, `pendingRetro` (T11) ở T12, T13.
- Mỗi task xanh độc lập, không sửa test cũ: trường mới sau cờ hoặc vắng khi rỗng; `hubStatus` thêm tham số có mặc định; chỉ hai assert manifests đổi có chủ đích (T10, T13).

## Xử lý phản biện

Phản biện độc lập r1 của plan (2026-12-16; phát lại web#37 tái lập được trên repo thật). Cột "Thiết kế" ✓ = có mục D tương ứng.

| # | Mức | Thiết kế | Xử lý |
|---|---|---|---|
| 1 | Blocker | ✓ D1, D8 | T1: `owner` sau `withOwner`, chỉ trong `--touched`; `drift.test.mjs` là SỬA (thêm ca). T11: `fetch` → `rev-list` → `retro`, không trả sớm, khoá `retro` vắng khi null; Global Constraints ghim các test cũ phải xanh không sửa |
| 2 | Major | ✓ D3 | T4: `prMergeInfo` lấy `commits`; `taskMarks` khớp mọi commit của PR; diff từ mốc tới merge; test "mark = an earlier PR commit" |
| 3 | Major | ✓ D4 | T4 `--worktree`; T5: `hub-worktree` (gồm `--branch`) → `pin-marks --worktree` → `hubBase` = `head` của nó; bỏ Lệch #1 bản cũ |
| 4 | Major | ✓ D2 | T1 `verifyUnchanged` cho owner `--touched`; T5 (a) thêm điều kiện owner BROKEN ở *before* giữ `Đối chiếu`; test "mark == HEAD and the symbol is gone → BROKEN" |
| 5 | Major | ✓ D5 | Bỏ heuristic "cây giống main". Retire: `git log -S` dòng trỏ (local, sống qua squash/amend; loại `gh … --state merged` vì cần mạng trong `kb-scan` và không phân biệt PR đóng); kb-retro: có ngày chưa ở main, tối đa 10 nhánh |
| 6 | Major | ✓ D6 | T9 `toRetire` chỉ khi `by` ship ở PR này, còn lại `retireLater`; T5 (b) ghép `retired` với `added` của `by` |
| 7 | Major | ✓ D7 | T3 `unpushed`; T4, T7 phát hiện commit của chính lệnh → `reused: true`; Global Constraints: không commit diff rỗng; test chạy lại sau khi từ chối push |
| 8 | Minor | ✓ D13 | Bảng merge: #5 sau tag; ràng buộc (b) cần cả web và api 0.4.1 và #5 |
| 9 | Minor | ✓ D9 | T1 `text.kind`, byte thô/ô trim; T5 (c) miễn theo `newRegion`/`toRetire`; test header và `## Đã bỏ` mới |
| 10 | Minor | | T2: so với kỳ vọng viết tay theo fixture, không ảnh chụp |
| 11 | Minor | ✓ D10 | T6 `inbound`, `local`; T7 fetch lỗi → `CliError`; test tương ứng |
| 12 | Minor | | T11 `defaultBranch` (`lib/hub-ref.mjs:62`); `for-each-ref --count=10`; test "at most 10" |
| 13 | Minor | ✓ D11 | T13: scribe reverify chỉ commit, bỏ bước 9; skill push ở bước 5; T2 `--hub-ref --hub-base` không `--touched`; T12 một `git log` mỗi nhánh + một `openPrHeads()` |
| 14 | Minor | | T5: bước `4b.` không đánh số lại, test "step numbers 1-10 are unchanged"; assert "read the whole file" và "add `· web@…`" |
| 15 | Minor | | T17: `<cli>` = `env -u CLAUDE_PROJECT_DIR node <plugin>/scripts/task-cli.mjs` từ session 0.4.1; bỏ dispatch scribe, kiểm (a)–(c) trên sửa tay + một sửa cố ý ngoài owner |
