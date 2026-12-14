# omni-gem-sdlc 0.4.0 — Implementation Plan

> **Cho agent thực thi:** làm tuần tự từng task; mỗi task kết thúc bằng `npm test` xanh và một commit riêng. Bước dùng checkbox (`- [ ]`). Task có `**Repo:**` khác plugin thì commit ở repo đó.

**Goal:** Nửa *sau merge* của vòng đời tri thức: phân loại `decisions.md` trước khi dọn task lớn (K1), lệnh `omni-task drift` đối soát anchor tri thức với `origin/<default>` của hub/web/api (K2), giữ ngữ cảnh task qua compact (K4); kèm đổi mẫu hub (ngữ pháp mốc, cột `Đối chiếu`) và `docs/lessons.md` ở web/api.

**Architecture:** Logic thuần mới ở `lib/sediment.mjs`, `lib/anchors.mjs`, `lib/drift.mjs`, `lib/compact.mjs`; git và file đi qua wrapper tiêm vào (mẫu `Tree` của `lib/hub-ref.mjs:325-359`, `SpecIo` của `lib/spec-check.mjs:31-36`). CLI (`scripts/task-cli/*.mjs`) và hook (`scripts/*.mjs`) là lớp mỏng. `spec-check` giữ nguyên hành vi, chỉ chuyển phần kiểm anchor sang `anchors.mjs`.

**Tech Stack:** Node 22 ESM, runtime chỉ built-ins; Vitest 5 (devDependency); `git`, `gh`; Claude Code hooks `PreCompact`, `SessionStart.source`.

**Spec:** `gem-digital-center-hub/docs/superpowers/specs/2026-12-13-omni-gem-sdlc-knowledge-lifecycle-design.md` **r4** (r3 + Phụ lục C: 8 điểm lệch của plan này; branch `docs/knowledge-lifecycle-design`). Phạm vi theo §9: §6.1, §6.2, §6.3, §6.5 + mẫu hub cần cho 0.4.0. **Không** gồm §6.4 `spec-retire`, §6.6 CI, §6.7 `kb-retro` (0.4.1). Nền: plugin `main@8a2e276` (0.3.0).

## Global Constraints

- Runtime chỉ Node built-ins (plugin cài qua marketplace không chạy `npm install`).
- CLI: thành công **một** dòng JSON `{ok:true,…}` ra stdout; lỗi **một** dòng stderr `omni-task: …` + exit 1 — router `scripts/task-cli.mjs:81-87`, lỗi người dùng là `CliError` (`scripts/task-cli/context.mjs:15`), tham số qua `parseCommandArgs` (`context.mjs:28`, `strict: true`).
- Gọi tiến trình qua `run` (`lib/io.mjs:98`, không ném, có timeout); git fetch có `GIT_TERMINAL_PROMPT=0` (mẫu `fetchHub`, `lib/hub-ref.mjs:52`). Mọi lệnh git của `drift` nhận path chạy với `GIT_LITERAL_PATHSPECS=1` và `-c core.quotePath=false`.
- Hook không bao giờ chặn session: mọi lỗi → exit 0 (mẫu `scripts/session-start.mjs:393-411`). `pre-compact.mjs` **không bao giờ** exit 2.
- Lib thuần không mutate input, không I/O trực tiếp; I/O nằm ở `task-store.mjs`, CLI, hook.
- Chỉ dẫn cho model (SKILL.md, agent) viết tiếng Anh; mỗi `SKILL.md` ≤ 120 dòng (`test/manifests.test.mjs:11`). `docs/lessons.md` tiếng Anh.
- Mọi chỗ ghi `decisions.md` dùng đúng một dạng: `- <ISO time> <đổi gì> — <vì sao>`.
- Commit `<type>: <mô tả>`, kết thúc bằng trailer `Co-Authored-By` theo quy ước phiên. Không push/PR khi chưa hỏi người dùng.
- Không sửa test hiện có để cho qua — chỉ **thêm** test; ngoại lệ có chủ đích: hai assert manifests (argument-hint của `task`, số sự kiện hook), nêu ở Task 5 và Task 10.

## Review Focus

1. **`drift` không bao giờ đọc working tree hay nhánh đang checkout** (Task 8): mọi đọc qua `git ls-tree`/`git show`/`git log` trên `origin/<default>`. Fixture: working tree xoá/sửa file, checkout nhánh khác, file untracked — kết quả vẫn theo `origin/main`.
2. **Refactor `anchors.mjs` giữ cảnh báo `spec-check` y từng byte** (Task 6): `checkKeep` báo `does not exist` cả khi path là thư mục (`spec-check.mjs:520-525`); `file:50-53` trong `spec-check` vẫn là symbol. Diff `test/spec-check.test.mjs`, `test/spec-cli.test.mjs`, `test/ui-check.test.mjs` phải rỗng.
3. **Path có `[ ]`** (Task 7–8): route Next.js `app/…/[slug]/page.tsx` là anchor code thật — luật bỏ glob chỉ áp cho span link/backtick; git chạy literal pathspec (không có `GIT_LITERAL_PATHSPECS=1`, `[slug]` khớp `a/s/p.ts`).
4. **Dọn task và `forget`** (Task 3): task tạo trước 0.4.0 giữ hành vi cũ (`'delete'` vẫn là `'delete'`); `runCleanup` chuyển `unclassified` (mảng) thành **số**; `forget` kiểm mọi điều kiện trước khi xoá, `--spec-only` không bị ảnh hưởng.
5. **SessionStart `source: "compact"` không gọi `gh`** (Task 11): bỏ hẳn `runCleanup`; `gh` giả ghi file đếm → 0.
6. **Mốc không có trong repo** (Task 7–8): `verified-at` là head SHA của PR (`hub-scribe.md:29`); repo merge bằng merge commit (web `10be462`) nên SHA thường reachable, squash hoặc clone nông thì không → `UNVERIFIED` kèm lý do, không crash, không `BROKEN`.

---

## File Structure

```
omni-gem-sdlc/                       (branch theo PR, xem "Repo, branch, thứ tự merge")
├── lib/sediment.mjs         MỚI  parseDecisions, sedimentRequired, summarizeSediment
├── lib/anchors.mjs          MỚI  REF_RE, KEEP_SPAN_RE, parseCodeRef, parseKeepSpan, checkCodeRef, checkKeepRef, workingTreeIo, gitRefIo
├── lib/drift.mjs            MỚI  parseMarks, collectAnchors, planGroups, parseChanged, resolveStatuses, budgetFindings, renderMarkdown
├── lib/compact.mjs          MỚI  buildCompactInstructions
├── lib/spec-check.mjs       SỬA  checkRef/checkKeep thành lớp bọc anchors.mjs
├── lib/cleanup.mjs          SỬA  decideCleanup(task, remote, sediment) → + 'sediment'
├── lib/session-context.mjs  SỬA  nhãn "Chưa lắng đọng", dòng compact
├── lib/task-store.mjs       SỬA  readDecisions(projectDir, id)
├── lib/trace.mjs            SỬA  LESSON_ID_RE, definedRows, lessonDuplicates
├── scripts/session-start.mjs SỬA source, sediment khi dọn
├── scripts/pre-compact.mjs  MỚI
├── scripts/task-cli.mjs     SỬA  + sediment, drift
├── scripts/task-cli/knowledge.mjs MỚI  lệnh sediment, drift
├── scripts/task-cli/{lifecycle,start,trace,spec}.mjs SỬA  forget --unsedimented; createdWith; id-check L-; io sang anchors
├── hooks/hooks.json         SỬA  + PreCompact
├── skills/{task,research,implement,plan}/SKILL.md, skills/hub-update/scribe-dispatch.md, agents/hub-scribe.md  SỬA
├── test/helpers/git-fixture.mjs SỬA  + makeRepoWithOrigin
├── test/{sediment,anchors,drift,drift-cli,compact,pre-compact}.test.mjs MỚI; cleanup, session-*, task-cli, trace*, ship, manifests SỬA (thêm ca)
└── package.json, .claude-plugin/plugin.json, CHANGELOG.md, README.md   (release)

gem-digital-center-hub/  omni-web/features/_TEMPLATE.md · omni-web/system/business-rules.md · docs/superpowers/specs/2026-12-08-omni-gem-sdlc-design.md (§6.4 tầng)
omnigem-web/             docs/lessons.md (mới) · .claude/settings.json (ref v0.4.0)
omnigem-api/             docs/lessons.md (mới, tạo thư mục docs/) · .claude/settings.json (ref v0.4.0)
```

## Repo, branch, thứ tự merge

| # | Repo | Branch | Task | Merge khi |
|---|---|---|---|---|
| 1 | plugin | `feat/sediment` | 1–5 | xanh |
| 2 | plugin | `feat/drift` | 6–9 | sau #1 |
| 3 | plugin | `feat/compact-context` | 10–11 | sau #2 |
| 4 | plugin | `chore/release-0.4.0` | 12 | sau #3; tag `v0.4.0` trên commit merge |
| 5 | hub | `docs/omni-sdlc-0.4.0-templates` | 13 | sau tag `v0.4.0` |
| 6 | omnigem-web | `chore/omni-gem-sdlc-0.4.0` | 14 | ngay sau #5 |
| 7 | omnigem-api | `chore/omni-gem-sdlc-0.4.0` | 14 | ngay sau #6 |

PR #5–#7 chuẩn bị sẵn (draft) trong lúc làm plugin, nhưng **merge liền nhau trong một lần ngồi và chỉ sau tag**: hub mang bảng sáu cột trong khi web/api còn ghim 0.3.0 thì scribe 0.3.0 chèn dòng năm cột; web/api lên 0.4.0 trước hub thì scribe 0.4.0 chèn dòng sáu cột vào bảng năm cột. Cửa sổ giữa #5 và #7 phải không có `hub-update` nào chạy. Web/api ghim plugin qua `extraKnownMarketplaces.omni-gem-sdlc.source.ref` trong `.claude/settings.json` (hiện `"v0.3.0"` ở cả hai; tiền lệ web #28 `13eb180`, api #5 `c6e2c12`). Nghiệm thu (Task 15) sau #7. Sửa G5 là chore riêng **sau** nghiệm thu. Hub private không ảnh hưởng: `drift` chạy local với quyền git sẵn có.

---

### Task 1: `lib/sediment.mjs` — parser hậu tố `decisions.md`

**Files:** Create `lib/sediment.mjs`, `test/sediment.test.mjs`.

**Ngữ pháp** (văn bản chuẩn hoá NFC bằng `normalizeText`, `lib/markdown.mjs:35`, trước khi khớp):

```
entry    = "- " body EOL { indented-line EOL }   ; ở cột 0; dòng thụt lề sau nó thuộc entry (hậu tố xét ở dòng cuối)
body     = text [ WS suffix ] WS*
suffix   = "[→" WS* target WS* "]"               ; phải là phần cuối entry; "[→ …]" giữa câu không tính
target   = "F" | lesson | "ADR?" | "bỏ:" WS* reason
lesson   = "L-" ("WEB" | "API") "-" slug
slug     = [a-z0-9]+ { "-" [a-z0-9]+ }
reason   = ≥ 1 ký tự khác "]" và không toàn khoảng trắng
exempt   = body khớp /^\S+\s+plan approved by\b/   ; chỉ dòng này được miễn; "plan changed:" KHÔNG miễn
malformed= (a) đuôi khớp /\[\s*(?:→|->)[^\]]*\]\s*$/ nhưng không khớp suffix ("[→ L-WEB-Foo]", "[→ bỏ]", "[→ bỏ: ]", "[-> F]")
         | (b) dòng ở cột 0 không rỗng, không phải heading "#", không phải entry  ; ghi tự do → mỗi dòng một mục malformed
```

**Interfaces:**
- `parseDecisions(text: string | null): Entry[]` — `Entry = { line, text, exempt: boolean, tag: Tag | null }`, `Tag = {kind:'F'} | {kind:'L', id} | {kind:'ADR'} | {kind:'drop', reason} | {kind:'malformed', raw}`; dòng tự do (b) là `Entry` với `tag: {kind:'malformed'}`. `null`/rỗng → `[]`.
- `sedimentRequired(task): boolean` — `task.createdWith` có mặt (Task 2; spec r4 Phụ lục C) **và** (`task.size === 'large'` hoặc `task.spec?.path`).
- `summarizeSediment(task, text): Sediment` — `{ required, total, exempt, classified, unclassified: [{line, text, reason: 'missing'|'malformed'}], byKind: {F, L, ADR, drop}, lessons: string[] }`. `total` = entry không miễn; `classified + unclassified.length === total`.

- [ ] **Step 1: Test** `parseDecisions`: `has a suffix → classified`; `no suffix → unclassified 'missing'`; `plan approved by … is exempt`; `plan changed: … is not exempt`; `[→ L-WEB-Foo] / [→ bỏ] / [→ bỏ: ] / [-> F] are malformed`; `a free-form line at column 0 is malformed`; `[→ L-API-a-b] parses id L-API-a-b`; `[→ bỏ: chỉ debug] keeps the reason`; `suffix mid-sentence does not count`; `continuation line carries the suffix`; `NFD "bỏ" matches like NFC`; `null and empty file → no entries`; `headings and blank lines are ignored`.
- [ ] **Step 2: Test** `summarizeSediment`: `small task without spec → required false`; `large task without createdWith → required false`; `large + createdWith → required true`; `story with spec.path but size small → required true`; `counts byKind and lists lessons`.
- [ ] **Step 3:** `npx vitest run test/sediment.test.mjs` → FAIL; cài đặt; → PASS. Commit `feat: parse the classification suffix of decisions.md`.

### Task 2: `omni-task sediment <ID>` và mốc `createdWith`

**Files:** Create `scripts/task-cli/knowledge.mjs`; Modify `scripts/task-cli.mjs` (bảng `COMMANDS`, dòng 28-50), `scripts/task-cli/start.mjs:133-145`, `lib/task-store.mjs`; Test `test/task-cli.test.mjs`, `test/task-store.test.mjs`.

**Interfaces:**
- `readDecisions(projectDir, id): string | null` trong `task-store.mjs` (cạnh `tailProgress`).
- `start` ghi thêm `createdWith: <version trong package.json của plugin>` vào task **mới** (đọc bằng `readFileSync(new URL('../../package.json', import.meta.url))`, mẫu `TEMPLATES_DIR`, `task-cli.mjs:26`). Nhánh `resumed: true` không ghi lại task.
- `sediment <ID>` (thuần đọc; ID chuẩn hoá bằng `parseTaskId`; không có task → `CliError no task <ID> in <dir>`): `{"ok":true,"id":"US-A3a","required":true,"total":7,"exempt":1,"classified":5,"unclassified":[{"line":9,"text":"…","reason":"missing"}],"byKind":{"F":2,"L":1,"ADR":1,"drop":1},"lessons":["L-WEB-nested-async-rsc"]}`.

- [ ] **Step 1: Test** CLI (spawn, mẫu `test/task-cli.test.mjs`): `sediment US-A3 prints required/total/unclassified for a large task`; `sediment on a task with no decisions.md → total 0`; `sediment GH-99 with no memory → exit 1, one stderr line`; `start writes createdWith equal to package.json version`; `start on an existing task (resumed:true) leaves a task without createdWith as it was`.
- [ ] **Step 2:** FAIL → cài đặt → PASS. Commit `feat: add omni-task sediment and stamp new tasks with the plugin version`.

### Task 3: Dọn task chưa lắng đọng — `'sediment'`, SessionStart, `forget --unsedimented`

**Files:** Modify `lib/cleanup.mjs:73-118`, `scripts/session-start.mjs:189-227`, `lib/session-context.mjs`, `scripts/task-cli/lifecycle.mjs` (`forget`); Test `test/cleanup.test.mjs`, `test/session-context.test.mjs`, `test/session-start.test.mjs`, `test/task-cli.test.mjs`.

**Interfaces:**
- `decideCleanup(task, remote, sediment = { required: false, unclassified: 0 }): 'delete'|'ask'|'keep'|'sediment'` — `sediment.unclassified` là **số**. Chỉ hai chỗ đang trả `'delete'` (chore `cleanup.mjs:97-99`, story/issue `:107-109`) đổi thành `'sediment'` khi `required && unclassified > 0`.
- `runCleanup` tính lúc dọn, không lưu vào `task.json`: `const s = summarizeSediment(task, readDecisions(projectDir, task.id)); decideCleanup(task, remote, { required: s.required, unclassified: s.unclassified.length })` — **không** truyền mảng (`[x] > 0` là `true` nhưng `[x, y] > 0` là `NaN > 0` = `false`). Trả thêm `sediment: string[]`.
- `buildSessionContext({ …, cleanup: { deleted, ask, sediment } })` thêm khối sau `ASK_LABEL`, cùng `renderCleanupList` (cap 5): `SEDIMENT_LABEL = 'Chưa lắng đọng — chạy \`/omni-gem-sdlc:task done <ID>\` (task đã đóng: chỉ chạy bước phân loại); bỏ qua thì \`omni-task forget <ID> --unsedimented\`:'`. `buildSystemMessage` thêm `omni-gem-sdlc: chưa lắng đọng: <IDs>`.
- `forget <ID> [--force] [--spec-only] [--unsedimented]`: khi `hasTask` và local `required && unclassified.length > 0` mà thiếu cờ → `CliError refusing to forget <ID>: <n> decisions.md line(s) unclassified; run /omni-gem-sdlc:task done <ID> to classify them, or pass --unsedimented`. Kiểm cùng chỗ các kiểm tra khác, trước mọi xoá; dựa vào trạng thái local vì `forget` không gọi `gh` (spec r4 Phụ lục C).

- [ ] **Step 1: Test** `decideCleanup`: mọi `it` cũ giữ nguyên (2 tham số); `large + unclassified 1 + issue CLOSED + all MERGED → 'sediment'`; `chore done + all MERGED + unclassified 2 → 'sediment'`; `unclassified 0 → 'delete'`; `required false → 'delete' as before`; `'ask' and 'keep' never turn into 'sediment'`.
- [ ] **Step 2: Test** `session-context`: `sediment list renders its label with the done and forget --unsedimented hints`; `sediment ids reach the systemMessage`; `60-line cap still holds with every block full`.
- [ ] **Step 3: Test** `session-start` (spawn, `gh` giả) — đi qua `runCleanup` thật: task lớn có `createdWith`, PR MERGED, issue CLOSED, `decisions.md` có **hai** dòng thiếu hậu tố → không xoá, context chứa `Chưa lắng đọng` (bắt lỗi mảng/NaN); một dòng → cũng giữ; cùng task không `createdWith` → bị xoá như cũ.
- [ ] **Step 4: Test** `forget`: `refuses a large task with unclassified lines and deletes nothing`; `--unsedimented deletes it`; `a fully classified task is forgotten without the flag`; `--spec-only ignores sediment`.
- [ ] **Step 5:** FAIL → cài đặt → PASS. Commit `feat: hold back cleanup of task memory that is not yet sedimented`.

### Task 4: `id-check` — luật trùng `L-`, và ID ở `## Đã bỏ` coi là đã dùng

**Files:** Modify `lib/trace.mjs`, `scripts/task-cli/trace.mjs` (`idCheck`, dòng 271-339); Test `test/trace.test.mjs`, `test/trace-cli.test.mjs`, `test/ship.test.mjs`.

**Interfaces:**
- `LESSON_ID_RE = /^L-(WEB|API)-[a-z0-9]+(?:-[a-z0-9]+)*$/`; `LESSONS_FILE_RE = /(^|\/)docs\/lessons\.md$/`.
- `definedRows(markdown): { id, line }[]` — như `definedIds` (`trace.mjs:346`, mọi bảng ngoài code fence) nhưng giữ từng lần xuất hiện và số dòng.
- `lessonDuplicates({ file, headText, originIds: Set<string>, mergeBaseIds: Set<string> }): { id, file, line, reason }[]` — xét các ID khớp `LESSON_ID_RE` trong `definedRows(headText)`: trùng khi (a) ID xuất hiện ≥ 2 lần trong file head (gồm cả `## Retired`), hoặc (b) ID ∈ `originIds − mergeBaseIds` (PR khác đã merge cùng ID sau khi nhánh này tách ra). **Không** dựa vào dòng thêm của diff: sửa chữ một dòng có sẵn hay (0.4.1) chuyển dòng xuống `## Retired` hiện là dòng thêm trong `diffSince` (`scripts/task-cli/trace.mjs:304-308`) nhưng không phải trùng.
- `idCheck` (chế độ diff): mỗi file khớp `LESSONS_FILE_RE` trong diff (thêm/sửa/untracked): `headText` = file trong working tree, `originIds = definedIds(git show origin/<defaultBranch>:<file>)`, `mergeBaseIds = definedIds(git show <mergeBase>:<file>)` (file chưa có → rỗng). Output thêm `duplicates: […]`; `clean = dangling.length === 0 && duplicates.length === 0`. Chế độ `--files` không áp luật này (ghi trong usage).
- **`## Đã bỏ` / `## Retired` (làm ngay, chỉ bằng test):** `definedIds` và `readCatalogue` (`lib/ship.mjs:178`) đọc **mọi** bảng của file nên ID dưới `## Đã bỏ` đã được coi là đã dùng; `REGION_HEADING_RE` (`ship.mjs:26`) không nhận `## Đã bỏ` là vùng. 0.4.0 chỉ ghim bằng test để 0.4.1 (§6.4) không bị chặn; ca `moved` khi dòng đã bỏ nhắc cùng story (`ship.mjs:443`) để 0.4.1.

- [ ] **Step 1: Test** `lessonDuplicates`: `id added on origin after the merge-base and also added here → duplicate`; `same id twice in the head file → duplicate`; `id under ## Retired and again in the main table → duplicate`; `editing the text of an existing row → none`; `moving a row from the table to ## Retired → none`; `fresh id → none`; `malformed id L-WEB-Foo is ignored`; `rows inside a code fence are ignored` (cần `headText`).
- [ ] **Step 2: Test** ghim: `checkIdRef: a BR id listed only under ## Đã bỏ is defined`; `shipReport: a proposed BR whose id sits under ## Đã bỏ is a br-clash`.
- [ ] **Step 3: Test** CLI (`makeRepoWithOrigin`, Task 8 Step 0 — đưa helper lên Task này): `id-check flags an L- id another PR merged meanwhile and reports clean:false`; `id-check passes a typo fix to an existing lesson row`.
- [ ] **Step 4:** FAIL → cài đặt → PASS. Commit `feat: reject a lesson id that already exists on the default branch`.

### Task 5: Skill và agent — phân loại ở `open`/`done`, ghi `lessons.md`

**Files:** Modify `skills/task/SKILL.md` (frontmatter, open, done), `skills/hub-update/scribe-dispatch.md:24`, `skills/implement/SKILL.md:29`, `skills/plan/SKILL.md:13`, `agents/hub-scribe.md` (bước 2–3, 9), `test/manifests.test.mjs` (assert argument-hint dòng 98-101).

Nội dung bắt buộc (tiếng Anh, ≤ 120 dòng/skill):
- **Định dạng ghi**: `task open` bước 3 ("note the reason", "note any the user rejects", `task/SKILL.md:57-58`) và `scribe-dispatch.md:24` ("write a kept one and the user's reason") ghi đúng `- <ISO time> <what> — <why>`.
- **`task open`**, bước mới sau review, trước hub gate: task có `omni-task sediment <ID>` → `required: true` → propose a suffix for every `unclassified` line, show them as **one batch**, write the accepted suffixes into `decisions.md` (edit only line ends; a malformed free-form line is rewritten into the entry format first), rerun `sediment` until `unclassified` is empty. `[→ bỏ: …]` needs a real reason. Lesson rows: `L-<repo of this PR>` → one English row in this repo's `docs/lessons.md` (`ID | Lesson | Applies when | Source | Date`) **in the PR being opened**, then rerun `omni-task id-check --base <base ref>` (CI web không chạy `id-check`) and fix any `duplicates`. `L-<other repo>` (vd. `L-API-…` khi PR ở web) → **not** written now; `done` writes it.
- **`task done [<ID>]`** (argument-hint thành `start <ID> | resume | status | pr <slug> | open | done [<ID>]`): with `<ID>`, pass `--task <ID>` to every `omni-task` call. If `task.phase === 'done'` (already closed — the SessionStart "Chưa lắng đọng" case, usually on `main`) → **skip steps 1–5** (no DoD, no `close`, no `gh issue close`) and run only the classification below. Otherwise the classification runs at step 5, before `close`. Classification: same batch for lines added after `open`; every lesson row not yet on a PR (lines classified now, and every `L-<other repo>` from `open`) → one chore PR per repo, branch `chore/<idSlug>-lessons` from `origin/<default>` of that repo, only `docs/lessons.md`, `omni-task id-check --base origin/<default>` run in that repo before `gh pr create`. Step 6: `forget` refuses an unsedimented task; `--unsedimented` only when the user explicitly drops the classification.
- **`implement`, `plan`**: format dòng không đổi; nói hậu tố được thêm ở `open`/`done`, không lúc ghi.
- **`hub-scribe`**: bước 2 đọc hậu tố — `[→ F]` là nguồn chính cho **Vì sao**/**Lệch so với dự định**; câu "the diff may be empty: skip to step 6" (`hub-scribe.md:23`) thành: skip to step 6 **only when** every `[→ F]` line is already reflected in the feature doc; otherwise do step 3 for those lines only (sections **Vì sao**, **Lệch so với dự định**; leave `verified-at` alone since no code was re-read). Bước 9: body PR hub thêm mục `ADR?` liệt kê nguyên văn mọi dòng `[→ ADR?]` như câu hỏi cho TL; **never write an ADR**.

- [ ] **Step 1: Test** manifests: `task argument hint is … | done [<ID>]` (sửa assert cũ); `task open and done run omni-task sediment and classify in one batch`; `task open reruns id-check after writing lessons`; `task done on a closed task skips DoD and close`; `task done mentions forget --unsedimented`; `decisions.md writers use the "- <ISO time> … — …" format` (task, scribe-dispatch); `hub-scribe does not skip the feature doc while [→ F] lines are missing from it`; `hub-scribe lists [→ ADR?] lines and never writes an ADR`.
- [ ] **Step 2:** FAIL → sửa chữ → PASS. Commit `feat: classify decisions.md at task open and done`. **Mở PR #1.**

### Task 6: `lib/anchors.mjs` — tách kiểm anchor khỏi `spec-check`

**Files:** Create `lib/anchors.mjs`, `test/anchors.test.mjs`; Modify `lib/spec-check.mjs:44-45, 498-535, 737-766`, `scripts/task-cli/spec.mjs:170-187`.

**Interfaces:**
- Chuyển nguyên văn `KEEP_SPAN_RE`, `REF_RE` (`spec-check.mjs:44-45`) sang `anchors.mjs`, `spec-check` import lại.
- `parseCodeRef(repo, rawRef): { repo, path, symbol: string|null, lines: [number, number]|null }` — gồm logic cắt `.`/`)` cuối của `checkRef` (`:738-742`); `symbol` khớp `/^\d+(-\d+)?$/` → `lines` được điền, `symbol` **vẫn giữ** chuỗi gốc. Không lọc ký tự glob: `[slug]` là path hợp lệ.
- `parseKeepSpan(match): { repo, path, tests: string[] }` (tách `›`, `trim`, bỏ rỗng — như `:529`).
- `AnchorIo = { repoExists(repo, relPath): boolean|null, repoFile(repo, relPath): string|null }` (tập con của `SpecIo`).
- `checkCodeRef(ref, io, { lineAnchors: 'as-symbol'|'path-only' }): { path: 'ok'|'missing'|'unavailable', symbol: 'ok'|'missing'|'unread'|null }` — thứ tự gọi io như `checkRef`; `'unread'` = `repoFile` null (không cảnh báo).
- `checkKeepRef(ref, io): { file: 'ok'|'missing'|'unavailable', missingTests: string[] }` — `repoFile` trước, `repoExists` chỉ khi null; thư mục → `'missing'`.
- `workingTreeIo({ projectDir, repos, hubTree })` — chuyển nguyên `io` của `runSpecCheck` (`spec.mjs:170-187`, trừ `specFileExists` ở lại).
- `spec-check.checkRef`/`checkKeep` thành lớp bọc (`lineAnchors: 'as-symbol'`), phát **đúng** các chuỗi `f.warn(...)` hiện có.

- [ ] **Step 1: Test** với io giả (Map) và `workingTreeIo` trên thư mục tạm: `path present/absent/repo unavailable`; `symbol present/absent`; `symbol on a directory is 'unread'`; `keep: file missing, directory counts as missing, repo unavailable`; `keep: each missing test name once, in order`; `line anchor web:docs/decisions.md:50-53 → lines [50,53], path-only skips the symbol`; `web:app/collections/[slug]/page.tsx:Page parses and checks like any path`; `trailing ")." trimmed exactly like checkRef`.
- [ ] **Step 2:** Refactor. Toàn bộ `npx vitest run` → PASS; `git diff --exit-code test/spec-check.test.mjs test/spec-cli.test.mjs test/ui-check.test.mjs`.
- [ ] **Step 3:** Commit `refactor: move anchor checks out of spec-check into lib/anchors`.

### Task 7: `lib/drift.mjs` — lõi thuần

**Files:** Create `lib/drift.mjs`, `test/drift.test.mjs`.

**Ngữ pháp mốc** (`verified-at` của F-doc: dòng hiển thị đầu tiên dưới `## verified-at`, có/không tiền tố `verified-at:`; cột `Đối chiếu` của `business-rules.md`):

```
marks  = mark { SEP mark }        SEP  = WS* ("·" | ",") WS*
mark   = repo "@" sha             sha  = [0-9a-f]{7,40}
repo   = "web" | "api"            ; dạng cũ "omnigem-web" | "omnigem-api" → chuẩn hoá về web/api, legacy = true
```

**Nguồn anchor** (đọc qua `Reader = { files(prefix): string[], read(path): string|null }` của từng repo; markdown qua `parseDocument`, bỏ code fence và comment HTML):

| Nguồn | Trích | Mốc | Trạng thái có thể |
|---|---|---|---|
| hub `INDEX.md` cột `Code` (tách `,`) | `web:`/`api:` path | — | OK · BROKEN |
| hub `omni-web/features/F-*.md` § Tham chiếu code (`REF_RE`), § Test giữ hành vi (`KEEP_SPAN_RE`) | code/keep | `verified-at` của file | OK · STALE · BROKEN · UNVERIFIED · UNVERIFIED-FORMAT |
| hub `omni-web/system/business-rules.md` cột `Hiện thực`, `Test giữ` (tìm cột theo header) | code/keep | cột `Đối chiếu` của dòng | như trên |
| hub `INDEX.md` + `omni-web/**/*.md` trừ `omni-web/specs/**`; web/api `AGENTS.md`, `docs/*.md` | link `](rel)` không scheme; backtick bắt đầu `omni-web/`, `docs/`, `../gem-digital-center-hub/`, `../omnigem-web/`, `../omnigem-api/`; `git show <sha>:<path>` | — | OK · DANGLING |
| hub `INDEX.md` (150), web/api `AGENTS.md` (200) | số dòng | — | BUDGET |

**Luật phân giải link/backtick:** link tương đối theo thư mục file; tiền tố `../gem-digital-center-hub/`, `../omnigem-web/`, `../omnigem-api/` → repo tương ứng; backtick `omni-web/…` → hub; `docs/…` → repo của file. Cắt `#fragment`, `:<dòng>`, `:<symbol>`. **Gốc repo** (target rỗng sau khi bỏ tiền tố, vd. `../omnigem-api/`) và **thư mục** (vd. `../gem-digital-center-hub/omni-web/`) là tồn tại; repo đích không có checkout → bỏ qua, ghi `warnings`. **Chỉ với span link/backtick**: bỏ qua span chứa `* ? < > { } [ ]` hoặc `…` (glob/placeholder). Anchor code/keep (`REF_RE`, `KEEP_SPAN_RE`, cột Code của INDEX) không bao giờ bị lọc kiểu này. Dòng dưới `## Đã bỏ`/`## Retired` không sinh anchor code/keep (đỡ 0.4.1).

**Interfaces:**
- `parseMarks(text): { marks: { web?: string, api?: string }, legacy: boolean } | null`.
- `collectAnchors(readers: Record<'hub'|'web'|'api', Reader|null>, { only?: string[] }): AnchorRef[]` — `AnchorRef = { from: { repo, file, line }, kind: 'index'|'code'|'keep'|'link'|'tick'|'gitshow', target: { repo, path, symbol?, lines?, tests?, sha? }, mark: string|null, legacy: boolean }`. `only`: F-id → chỉ `features/<F-id>.md`; BR-id → chỉ dòng đó; bỏ link/budget.
- `planGroups(anchors): Map<string /* "web@abc1234" */, string[]>` — chỉ code/keep có mốc.
- `parseChanged(logOutput): Set<string>` — từ `git -c core.quotePath=false log --no-renames --format=%h --name-only <sha>..<ref> -- <paths>` chạy với `GIT_LITERAL_PATHSPECS=1`.
- `resolveStatuses({ anchors, changed: Map<group, Set<string>|null>, exists: (repo, path) => boolean|null, io: AnchorIo }): Finding[]` — path không đổi kể từ mốc → `OK`, **không gọi io**; đổi → `checkCodeRef`/`checkKeepRef` (`lineAnchors: 'path-only'`): còn → `STALE`, mất path/symbol/test → `BROKEN`; `changed` = `null` (git log lỗi: mốc không có) → `UNVERIFIED` lý do `mark <sha> not in <repo>`; không mốc → `UNVERIFIED` (path mất → `BROKEN`); legacy → thêm một `UNVERIFIED-FORMAT` cho file. Thư mục đổi khi có tên bắt đầu `<path>/`.
- `budgetFindings({ 'INDEX.md': n, 'web:AGENTS.md': n, 'api:AGENTS.md': n })`; `renderMarkdown(result)` — bảng `| Trạng thái | Nguồn | Anchor | Mốc | Chi tiết |`, OK chỉ đếm.
- `Finding = { status, source: "hub:omni-web/features/F-x.md:42", anchor: "web:lib/x.ts:fn", mark: "web@abc1234"|null, detail }`.

- [ ] **Step 1: Test** (git giả đếm lời gọi): `two anchors on one mark → one git log`; `unchanged path → OK and the file is never read`; `changed + symbol still there → STALE`; `symbol gone → BROKEN`; `test name gone → BROKEN`; `line anchor checks the path only`; `code anchor web:app/x/[slug]/page.tsx is checked, not skipped`; `backtick to a deleted file → DANGLING`; `backtick ../omnigem-api/ (repo root) → OK`; `backtick to a directory → OK`; `inside a code fence / HTML comment → ignored`; `hub docs/** and omni-web/specs/** → ignored`; `glob or <placeholder> span → ignored`; `git show <sha>:<path> with a known sha → OK, unknown → DANGLING`; `no verified-at → UNVERIFIED`; `omnigem-web@ → UNVERIFIED-FORMAT and still checked`; `mark missing from the repo → UNVERIFIED, not BROKEN`; `INDEX 151 lines → BUDGET, 150 → none`; `rows under ## Đã bỏ are skipped`; `--only F-x keeps that doc only`; `parseMarks: "web@a1b2c3d · api@0e3fa5f", "web@a1b2c3d, api@0e3fa5f", "omnigem-web@a1b2c3d" (legacy), "web@xyz" → null`.
- [ ] **Step 2:** FAIL → cài đặt → PASS. Commit `feat: add the drift core that grades knowledge anchors by their marks`.

### Task 8: `gitRefIo` và lệnh `omni-task drift`

**Files:** Modify `lib/anchors.mjs` (+ `gitRefIo`), `scripts/task-cli/knowledge.mjs`, `scripts/task-cli.mjs`, `test/helpers/git-fixture.mjs`; Create `test/drift-cli.test.mjs`.

**Interfaces:**
- `makeRepoWithOrigin({ files, config }): { dir, origin }` (helper test, cạnh `makeRepo`, `git-fixture.mjs:18` — vốn không có remote): tạo bare repo `origin`, clone, commit đầu, `push -u origin main`, đặt `origin/HEAD`.
- `gitRefIo({ git, repos: Record<name, { dir, ref, files: Set<string> }> }): AnchorIo` — `files` từ **một** `git -c core.quotePath=false ls-tree -r -z --name-only <ref>` mỗi repo, thêm mọi thư mục cha và `''` (gốc); `repoFile` = `git show <ref>:<path>` (null khi lỗi). Repo không có → `null`.
- `drift [--repos hub=<p>,web=<p>,api=<p>] [--only <F-id|BR-id>]... [--md] [--strict]`: có `--repos` → **không** cần `.claude/omni-sdlc.json` (`hub` bắt buộc; resolve theo cwd); không có → đường dẫn từ config (`hubPath`, `repos.web`, `repos.api`, `config.mjs:19`), thiếu config → `CliError`. Mỗi repo: `defaultBranch(dir)` (`hub-ref.mjs:62`), `git fetch --quiet origin <default>` timeout 15 s (ghi đè cho test bằng env `OMNI_SDLC_GIT_TIMEOUT_MS`, mẫu `GH_TIMEOUT_ENV`, `session-start.mjs:44`), `GIT_TERMINAL_PROMPT=0`; lỗi → `fetched:false`, dùng ref đã có; không có `origin/<default>` → bỏ repo, `warnings`. Thiếu hub → `CliError`.
- Output: `{"ok":true,"repos":{"hub":{"dir":"…","ref":"origin/main","sha":"ac15fc2","fetched":true},"web":{…},"api":{…}},"summary":{"OK":41,"STALE":2,"BROKEN":0,"DANGLING":10,"UNVERIFIED":0,"UNVERIFIED-FORMAT":0,"BUDGET":0},"findings":[…],"warnings":[]}`; `--md` thêm trường `markdown` (vẫn một dòng JSON); `--strict` và có BROKEN/DANGLING → `CliError drift: <b> BROKEN, <d> DANGLING` (stderr, exit 1, không JSON).

- [ ] **Step 0:** Thêm `makeRepoWithOrigin` (dùng luôn ở Task 4 Step 3 nếu làm trước).
- [ ] **Step 1: Test** (spawn, ba repo `makeRepoWithOrigin`): `reads origin/main, not the working tree: a file deleted locally is still OK`; `a file added only on a local branch is DANGLING`; `an uncommitted edit removing a symbol does not make it BROKEN`; `a path with [slug] is matched literally` (repo có cả `a/[slug]/p.ts` đổi và `a/s/p.ts` không đổi → chỉ cái đầu STALE); `fetch failure → fetched:false, still answers from the existing ref` (đặt `remote.origin.url` sang một đường dẫn local không tồn tại); `fetch times out → fetched:false` (`OMNI_SDLC_GIT_TIMEOUT_MS=1`); `--repos works without .claude/omni-sdlc.json`; `--repos overrides the config paths`; `missing api checkout → warning, api anchors not checked`; `--md adds a markdown table`; `--strict exits 1 with one stderr line when DANGLING`; `git calls ∝ mark groups` (đếm qua `PATH` bọc git).
- [ ] **Step 2:** FAIL → cài đặt → PASS. Commit `feat: add omni-task drift`.

### Task 9: `drift`, `lessons.md` và ngữ pháp mốc trong skill/agent

**Files:** Modify `skills/research/SKILL.md` (bước 3, 5), `skills/hub-update/scribe-dispatch.md` (§1 Inputs), `agents/hub-scribe.md` (Input, bước 3, 4), `test/manifests.test.mjs`.

- `research` bước 3: sau khi tìm F-doc/BR của task trong INDEX, run `omni-task drift --only <F-id>… --only <BR-id>…`; mỗi `STALE` → một dòng "cần xác minh" dưới **Lệch dự định ↔ hiện trạng**; `BROKEN`/`DANGLING` → **Câu hỏi mở**. Không có F-doc/BR → bỏ. Thêm: `rg -n -i "<paths and keywords of the task>" docs/lessons.md` trong mỗi repo task chạm (§6.1); bài học khớp → một dòng `Lessons: L-…` dưới **Hiện trạng** (bước 5).
- `scribe-dispatch.md` §1: ngoài head SHA của repo đang chạy, truyền `otherRepo = { name: 'web'|'api', path, sha }` với `sha` = `git -C <other> rev-parse --short origin/<default>` sau `git -C <other> fetch --quiet origin <default>` (caller làm vì scribe không chạy `omni-task`); fetch lỗi → nói với người dùng và truyền SHA ref đã có.
- `hub-scribe` bước 3: anchor của repo kia kiểm bằng `git -C <otherRepo.path> show <otherRepo.sha>:<path>`; **verified-at** `web@<short sha>` / `api@<short sha>` (khoá theo cột Code của INDEX, **không** dùng tên `omnigem-web`); doc trích cả hai repo → `web@… · api@…`, chỉ ghi mốc của repo doc thực sự trích. Bước 4: mỗi dòng chuyển vào có cột thứ sáu **Đối chiếu**, cùng quy tắc mốc; vùng mới tạo bảng **sáu** cột (thay "five columns", `hub-scribe.md:31`).

- [ ] **Step 1: Test** manifests: `research runs omni-task drift --only and greps docs/lessons.md`; `scribe-dispatch passes the other repo's origin/<default> sha`; `hub-scribe writes verified-at as web@<sha> · api@<sha>`; `hub-scribe fills the Đối chiếu column and builds six-column region tables`.
- [ ] **Step 2:** FAIL → sửa chữ → PASS. Commit `feat: use drift and lessons in research and the unified verified-at grammar in hub-scribe`. **Mở PR #2.**

### Task 10: Hook `PreCompact`

**Files:** Create `lib/compact.mjs`, `scripts/pre-compact.mjs`, `test/compact.test.mjs`, `test/pre-compact.test.mjs`; Modify `hooks/hooks.json`, `test/manifests.test.mjs:331-332`.

**Interfaces:**
- `buildCompactInstructions({ task, branch, memoryDir, planText }): string` — ≤ 25 dòng tiếng Anh: giữ nguyên task ID, size, phase, PR hiện tại (chọn như `taskLines`, `session-context.mjs:47-48`) và hub decision; task **lớn**: AC-ID từ `planAcRows(planText)` (`trace.mjs:363`), BR-ID trong cùng mục, đường dẫn `plan.md`; task **nhỏ**: trỏ khối `## Plan` của `progress.md` (không có `plan.md`); luôn có `decisions.md`, và spec `<task.spec.path>@<task.spec.hubSha>` khi có. Cắt danh sách ID để không vượt 25 dòng.
- `pre-compact.mjs`: `readStdinJson`, `projectDir` như `session-start.mjs:286`; không config hoặc không task (`findTaskForBranch`) → exit 0, stdout rỗng; có → in text, exit 0. Mọi lỗi → exit 0, stderr một dòng. **Không bao giờ exit 2.**
- `hooks.json`: `"PreCompact": [{ "hooks": [{ "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}/scripts/pre-compact.mjs\"", "timeout": 10 }] }]` (không matcher → cả `manual` và `auto`).

- [ ] **Step 0:** Đọc lại docs hook Claude Code (PreCompact: stdout khi exit 0, input `trigger`/`custom_instructions`); ghi kết luận vào commit message; docs khác §3 spec → dừng, báo TL.
- [ ] **Step 1: Test** `buildCompactInstructions`: `keeps the task id, phase and current PR`; `large: lists AC- and BR- ids from ## AC → test and names plan.md`; `small: points at progress.md ## Plan, not plan.md`; `names decisions.md and spec@hubSha`; `never exceeds 25 lines with 40 ACs`.
- [ ] **Step 2: Test** script (spawn): `no config → no output, exit 0`; `no task for the branch → no output, exit 0`; `task → ≤ 25 lines containing the id`; `corrupt task.json → exit 0, never 2`.
- [ ] **Step 3: Test** manifests: `wires the five lifecycle events` = `['PostToolUse','PreCompact','PreToolUse','SessionStart','Stop']` (sửa assert cũ); `PreCompact timeout ≤ 10`.
- [ ] **Step 4:** FAIL → cài đặt → PASS. Commit `feat: keep the task in view across a compact`.

### Task 11: SessionStart `source: "compact"`

**Files:** Modify `scripts/session-start.mjs:284-320`, `lib/session-context.mjs`; Test `test/session-start.test.mjs`, `test/session-context.test.mjs`.

- `main()` đọc `input.source`; `'compact'` → **không** gọi `runCleanup` (không `gh`), `cleanup = { deleted: [], ask: [], sediment: [] }`; hub và doctor giữ nguyên.
- `buildSessionContext({ …, compacted: true })` thêm ngay sau khối task: `Vừa compact — đọc lại <plan>, .omni/tasks/<ID>/decisions.md, spec <path>@<hubSha> trước khi làm tiếp`, với `<plan>` = `.omni/tasks/<ID>/plan.md` (lớn) hoặc `khối ## Plan trong .omni/tasks/<ID>/progress.md` (nhỏ); bỏ phần spec khi không có `spec.path`; không task → không dòng.

- [ ] **Step 1: Test** `source compact never calls gh` (gh giả ghi file đếm → 0, kể cả có task chờ dọn); `source startup still cleans up`; `compact line names plan.md for a large task and progress.md ## Plan for a small one`; `compact line names spec@hubSha`; `compact without a task adds nothing`.
- [ ] **Step 2:** FAIL → cài đặt → PASS. Commit `feat: reload task memory after a compact without re-running cleanup`. **Mở PR #3.**

### Task 12: Phát hành plugin 0.4.0

**Files (branch `chore/release-0.4.0`):** `package.json`, `.claude-plugin/plugin.json` (`version: "0.4.0"`), `CHANGELOG.md` (`## 0.4.0 — <ngày>` theo mẫu 0.3.0: CLI, hook, skill/agent, chuyển đổi `createdWith`), `README.md` (*Quy trình*: phân loại ở `open`/`done`, `done <ID>` cho task đã đóng, `sediment`, `forget --unsedimented`; mục mới *Đối soát tri thức* cho `drift`; *Dọn máy*: nhãn "Chưa lắng đọng"; bảng tầng nóng/ấm/lạnh §6.5; thứ tự merge #5–#7).

- [ ] **Step 1:** `npm test` xanh; `smoke.test.mjs` đọc version 0.4.0 ở cả hai manifest.
- [ ] **Step 2:** Smoke thủ công (`claude --plugin-dir`): `/compact` trên một task thật → context có dòng "Vừa compact"; `omni-task sediment`, `omni-task drift` chạy trong web.
- [ ] **Step 3:** Commit `chore: release 0.4.0`; sau merge, hỏi người dùng rồi `git tag v0.4.0 && git push origin v0.4.0`.

### Task 13: Hub — mẫu cho 0.4.0

**Repo:** `gem-digital-center-hub`, branch `docs/omni-sdlc-0.4.0-templates` từ `origin/main`, làm trong worktree riêng `<hub>/.worktrees/omni-sdlc-0.4.0/` (không switch checkout của người dùng). Merge theo bảng thứ tự (#5, sau tag).

- [ ] **Step 1:** `omni-web/features/_TEMPLATE.md:35` comment thành: `Dạng web@<sha> · api@<sha> (chỉ repo mà tài liệu trích), sha đã đọc để viết tài liệu này, ví dụ web@a1b2c3d · api@0e3fa5f`.
- [ ] **Step 2:** `omni-web/system/business-rules.md`: mọi bảng vùng (CAT, FIL, SORT, PRICE, CONTACT) thêm cột thứ sáu `Đối chiếu`, mọi dòng hiện có = `web@793bcd3 · api@0e3fa5f`; bỏ "Đối chiếu lần cuối: …" ở dòng 11, giữ "Tên field theo `web:docs/glossary.md`"; thêm một gạch đầu dòng: cột `Đối chiếu` là mốc theo dòng, `hub-scribe` ghi khi chuyển rule, `omni-task drift` đọc nó. Không thêm `## Đã bỏ` (0.4.1).
- [ ] **Step 3:** `docs/superpowers/specs/2026-12-08-omni-gem-sdlc-design.md` §6.4: thêm bảng tầng nóng/ấm/lạnh (§6.5 spec 0.4.0) và một dòng trỏ spec 0.4.0.
- [ ] **Step 4: Kiểm** từ `omnigem-web`: `omni-task id-check --files <hub>/.worktrees/omni-sdlc-0.4.0/omni-web/system/business-rules.md` (đường dẫn tuyệt đối của worktree, không phải hub checkout) sạch; mỗi bảng vùng có đủ sáu cột (`drift` đọc `origin/<default>` nên chỉ kiểm được sau merge, ở Task 15); `ship` với một spec `có sẵn` vẫn nhận BR (`readCatalogue` chỉ đọc ô đầu).
- [ ] **Step 5:** Commit `docs: per-row verification marks and the unified verified-at grammar`; hỏi rồi push, mở PR hub (draft tới khi tag xong).

### Task 14: Web/api — `docs/lessons.md` và ghim v0.4.0

**Repo:** `omnigem-web` và `omnigem-api`, mỗi repo branch `chore/omni-gem-sdlc-0.4.0`. Merge ngay sau hub #5.

- [ ] **Step 1:** `docs/lessons.md` (api tạo thư mục `docs/`), tiếng Anh: `# Lessons`; 3–4 dòng: technical lessons from shipped tasks, cold tier (not imported into `AGENTS.md`), rows added by `/omni-gem-sdlc:task open|done` from `decisions.md` `[→ L-WEB-<slug>]`, IDs never reused, `omni-task id-check` rejects a duplicate; bảng rỗng `| ID | Lesson | Applies when | Source | Date |`; `## Retired` với bảng `| ID | Lesson | Applies when | Source | Date | Retired because / replaced by |` (0.4.1 khỏi đổi format).
- [ ] **Step 2:** `.claude/settings.json`: `"ref": "v0.3.0"` → `"v0.4.0"`.
- [ ] **Step 3:** Web: `npm run lint && npm run typecheck && npm test`; api: lệnh tương ứng — không đổi code nên xanh. Body PR mục Hub: `Không đổi hành vi: chỉ nâng harness và thêm docs/lessons.md`.
- [ ] **Step 4:** Commit `chore: bump omni-gem-sdlc to v0.4.0 and add docs/lessons.md`; hỏi rồi push, mở PR.

### Task 15: Nghiệm thu trên repo thật

- [ ] **Step 1:** Sau merge #7, trong `omnigem-web` trên `main` mới: `omni-task drift --md`. Ghi lại `repos.hub.sha`, `repos.web.sha`, `repos.api.sha` vào README *Pilot notes* để lặp lại được.
- [ ] **Step 2:** Điều kiện tiên quyết: `repos.hub.fetched`, `repos.web.fetched`, `repos.api.fetched` đều `true` và `warnings` rỗng; nếu không → chạy lại, không đánh giá.
- [ ] **Step 3:** `summary.DANGLING === 10`, đúng: `web:docs/decisions.md:50` (hld.md), `:51`, `:52`, `:53` (PRD.md); `hub:omni-web/design/adr/ADR-001-backend-topology.md:5` ×3 (PRD.md, hld.md, solution-design-customer-facing.md); `ADR-002-…md:5` ×3 (PRD.md, solution-design-customer-facing.md, solution-design-epic-a-browse-discover.md). **Không** finding nào từ cây trong code fence `web:docs/decisions.md:7-17`, từ `docs/**` của hub, từ glob/placeholder (`INDEX.md:9,13`, `features/README.md:4`, `product/brief.md:4`, `product/dod.md:4`), từ gốc repo `../omnigem-api/` (`web:docs/decisions.md:56`, `web:docs/glossary.md:92`) hay thư mục `../gem-digital-center-hub/omni-web/`. Script nguyên mẫu chạy ngày 2026-12-14 (hub `ac15fc2`, web `10be462`, api `6e5ac90`): đúng 10 DANGLING, 2 gốc repo OK; 16 nếu không bỏ glob/placeholder.
- [ ] **Step 4:** `UNVERIFIED-FORMAT` = 0 (chưa có F-doc); BUSINESS-RULES: mọi anchor OK hoặc STALE (mốc `793bcd3`/`0e3fa5f`), không UNVERIFIED; `BUDGET` = 0 (INDEX 36, web AGENTS 53, api AGENTS 67 dòng).
- [ ] **Step 5:** Một task lớn thật đi `open` → `done` → session sau trên `main` thấy "Chưa lắng đọng" khi cố ý bỏ một dòng → `/omni-gem-sdlc:task done <ID>` chỉ chạy bước phân loại (không đóng lại issue) → session sau xoá; `/compact` giữa `implement` giữ task ID. Ghi *Pilot notes*; mở issue chore sửa G5.

---

## Lệch so với spec r3 (đã đưa vào r4 Phụ lục C)

| # | Spec r3 | Bằng chứng | Xử lý trong plan |
|---|---|---|---|
| 1 | §6.2 chuyển đổi theo `createdAt` | Web/api chỉ nhận 0.4.0 khi PR nâng `ref` merge (`.claude/settings.json` `"ref": "v0.3.0"`); `createdAt` ghi ở `start.mjs:144` | `createdWith: <version>`; thiếu → `required:false` |
| 2 | §7 `skills/task`: "`research`: `drift --only`" | Bước research ở `skills/research/SKILL.md` | Sửa `skills/research/SKILL.md` (Task 9) |
| 3 | §6.2 "`forget` từ chối task `'sediment'`" | `'sediment'` cần `gh`; `forget` không gọi `gh` | Từ chối theo trạng thái local |
| 4 | §6.3 backtick `omni-web/…`, `docs/…` | Đúng chữ → 16 DANGLING trên repo thật | Bỏ span glob/placeholder — chỉ với link/backtick (Task 7) |
| 5 | §6.3 `--md`, `--strict` vs CLI một dòng JSON | `scripts/task-cli.mjs:81-87` | `markdown` trong JSON; `--strict` → `CliError` |
| 6 | §6.3 `origin/<default>` từng repo | Config chỉ có `defaultBranch` của repo đang chạy (`config.mjs:109`) | `defaultBranch(dir)` (`hub-ref.mjs:62`) |
| 7 | §3 trích dẫn `manifests.test.mjs` "dòng 183"; `ship.mjs:55-68` | Thực tế `manifests.test.mjs:331-332`; `task-cli/ship.mjs:62-68`, `lib/ship.mjs:436-462` | Chỉ sửa trích dẫn |
| 8 | §6.3 anchor dạng dòng | `spec-check` coi `path:50-53` là symbol (`spec-check.mjs:743-745`) | `lineAnchors`; `spec-check` giữ `'as-symbol'` |

## Self-review

- Phủ spec 0.4.0: §6.1 phân loại + `sediment` → T1, T2, T5; `lessons.md` → T5, T14; research grep `lessons.md` → T9; `id-check` L- → T4, chạy lại sau khi ghi → T5. §6.2 `'sediment'`, nhãn, `forget --unsedimented`, chuyển đổi → T2, T3; lối vào lại cho task đã đóng → T5. §6.3 ngữ pháp mốc → T7, T9, T13; `Đối chiếu` → T9, T13; `anchors.mjs` → T6, T8; `drift` → T7, T8; dùng ở research → T9. §6.5 PreCompact → T10; SessionStart compact → T11; bảng tầng → T12, T13. §7 `manifests.test.mjs` → T5, T9, T10 (`EXPECTED_SKILLS`/`SIDE_EFFECT_SKILLS` giữ nguyên: `kb-retro` là 0.4.1). §8 test → từng task; nghiệm thu → T15. §9 phát hành → T12–T14.
- Không chặn 0.4.1: ID dưới `## Đã bỏ`/`## Retired` đã coi là đã dùng (ghim, T4); `lessonDuplicates` không báo nhầm khi chuyển dòng xuống `## Retired` (T4); `drift` bỏ qua dòng dưới `## Đã bỏ` (T7); `lessons.md` có sẵn `## Retired` (T14).
- Tên dùng chéo: `summarizeSediment`/`sedimentRequired` (T1) ở T2, T3, T5; `readDecisions` (T2) ở T3; `definedRows`/`lessonDuplicates` (T4) ở T5 qua `id-check`; `REF_RE`/`KEEP_SPAN_RE`/`checkCodeRef`/`checkKeepRef`/`AnchorIo` (T6) ở T7, T8; `makeRepoWithOrigin` (T8 Step 0) ở T4, T8; `parseMarks` (T7) là hợp đồng với `_TEMPLATE.md`, `hub-scribe` (T9, T13); `planAcRows` (có sẵn) ở T10.
- Mỗi task xanh độc lập: `decideCleanup` thêm tham số có mặc định; T6 không đổi test cũ; chỉ hai assert manifests đổi có chủ đích (T5 argument-hint, T10 năm sự kiện).

## Xử lý phản biện

Cột "Thiết kế" = điểm đổi thiết kế, orchestrator chép vào spec.

| # | Mức | Thiết kế | Xử lý |
|---|---|---|---|
| 1 | Major | | T3: `runCleanup` truyền `unclassified: s.unclassified.length`; test qua `runCleanup` thật với hai dòng (bắt `NaN > 0`) |
| 2 | Major | | T4: `lessonDuplicates` dựa trên `headText` + `originIds − mergeBaseIds` + trùng trong file head, không dựa dòng thêm; test sửa chữ, chuyển `## Retired`, code fence |
| 3 | Major | | T5: `open` chạy lại `id-check --base` sau khi ghi `lessons.md`; `L-` của repo kia ghi ở `done` bằng chore PR `chore/<idSlug>-lessons` trong repo đó, có `id-check` trước `gh pr create` |
| 4 | Major | ✓ | T3 nhãn mới, T5 `done [<ID>]`: task `phase === 'done'` chỉ chạy phân loại, bỏ DoD/`close`; argument-hint đổi kèm assert manifests |
| 5 | Major | | T5: scribe chỉ nhảy bước 6 khi mọi dòng `[→ F]` đã có trong F-doc; nếu không, làm bước 3 cho các dòng đó |
| 6 | Major | ✓ | Global Constraints + T5: mọi chỗ ghi dùng `- <ISO time> … — …`; T1: dòng tự do ở cột 0 là `malformed` |
| 7 | Major | ✓ | T6–T8: lọc glob chỉ cho link/backtick; `GIT_LITERAL_PATHSPECS=1`, `core.quotePath=false`, `ls-tree -z`; test `[slug]` ở cả ba task; Review Focus #3 |
| 8 | Major | ✓ (luật phân giải) | T7: gốc repo và thư mục là tồn tại, thêm tiền tố `../omnigem-web/`, `../omnigem-api/`, có test; T15: yêu cầu mọi `fetched:true`, ghi SHA; chạy lại nguyên mẫu: vẫn đúng 10 |
| 9 | Minor | ✓ | T9: `scribe-dispatch` truyền SHA `origin/<default>` của repo kia; scribe kiểm anchor ở SHA đó và chỉ ghi mốc của repo được trích |
| 10 | Minor | | T9: `research` grep `docs/lessons.md`, ghi `Lessons: L-…` dưới **Hiện trạng** |
| 11 | Minor | | T8 `makeRepoWithOrigin`; fetch lỗi bằng URL origin không tồn tại + `OMNI_SDLC_GIT_TIMEOUT_MS`; T2 đổi tên test `resumed:true` |
| 12 | Minor | | Bảng thứ tự: tag trước, rồi hub → web → api merge liền nhau; nêu lý do và cửa sổ không chạy `hub-update` |
| 13 | Minor | | T10/T11: task nhỏ trỏ `progress.md ## Plan`; T13 Step 4 dùng đường dẫn worktree hub; T8 `--repos` không cần config; `io.mjs:98` |
