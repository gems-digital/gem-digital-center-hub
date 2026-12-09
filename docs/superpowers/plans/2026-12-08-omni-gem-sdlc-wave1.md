# omni-gem-sdlc — Đợt 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng plugin `omni-gem-sdlc` (hooks, CLI `omni-task`, skills, agents), thêm `INDEX.md` + template tài liệu hiện trạng vào hub, và cắm plugin vào `omnigem-web`.

**Architecture:** Logic thuần nằm trong `lib/*.mjs` (Node built-ins, có test). Hooks (`scripts/*.mjs`) và CLI `bin/omni-task` là lớp mỏng gọi `lib/`. Skills/agents là chỉ dẫn markdown gọi `omni-task` để đọc/ghi trạng thái task; mọi thao tác có tác dụng phụ (gán issue, mở PR) đi qua CLI và cần người gọi.

**Tech Stack:** Node 22 ESM (runtime: chỉ built-ins), Vitest (chỉ devDependency), `git`, `gh`, Claude Code plugin (skills/agents/hooks/bin).

**Spec:** `gem-digital-center-hub/docs/superpowers/specs/2026-12-08-omni-gem-sdlc-design.md` (commit `03d71bc`).

## Global Constraints

- Runtime chỉ phụ thuộc `claude`, `git`, `gh`, `node` 22, `npm`; script runtime **chỉ dùng Node built-ins** (plugin cài qua marketplace không chạy `npm install`).
- Workspace: các repo nằm cạnh nhau trong `omni-gems/` (`gem-digital-center-hub`, `omnigem-web`, `omnigem-api`, `omni-gem-sdlc`).
- Task ID: `^(US-[A-Z]\d+[a-z]?|GH-\d+|chore-[a-z0-9-]+)$`. Task = cả story hoặc một GitHub issue; một task nhiều PR.
- Memory task: `<checkout>/.omni/tasks/<ID>/` — local, gitignored; chỉ xoá khi issue đã đóng **và** mọi PR của task đã merge.
- Worktree song song: ngang hàng repo, `omni-gems/<repo>--<id-slug>/`.
- Hook: im lặng khi pass; lỗi rút gọn; không chạy cả test suite; lỗi mạng/`gh` không được chặn session.
- Cổng hub theo từng PR: link `https://github.com/gems-digital/gem-digital-center-hub/pull/<n>` hoặc dòng `Không đổi hành vi: <lý do>`.
- Không đổi tên job CI `verify` ("Lint, typecheck, test") của `omnigem-web`.
- Skill có tác dụng phụ đặt `disable-model-invocation: true`.
- Không tạo tài liệu tri thức hàng loạt bằng AI; tài liệu hiện trạng chỉ ra đời qua task, người duyệt.
- Commit: `<type>: <mô tả>`; kết thúc bằng dòng `Co-Authored-By` theo quy ước phiên.

## Review Focus

1. Stop hook chạy sau một lượt **không sửa file** (hỏi đáp) — không được chạy lại lint/typecheck/test; dùng fingerprint (Task 5).
2. Đường dẫn file có dấu cách/ký tự đặc biệt khi thay vào `{files}` — phải được quote (Task 5).
3. Không phải git repo / không có `origin/main` / HEAD detached / thiếu `.claude/omni-sdlc.json` — mọi hook thoát 0 êm (Task 4, 5, 7).
4. `gh` không có, chưa đăng nhập, hoặc offline — SessionStart không lỗi, không treo quá 5s mỗi lời gọi (Task 6, 7).
5. Hai session `start` cùng một story; hoặc `start` lại task đã có memory — người sau bị từ chối vì assignee khác; `start` lại trên cùng máy thì resume, không ghi đè (Task 8).

---

## File Structure

```
omni-gems/omni-gem-sdlc/                  (repo mới)
├── .claude-plugin/plugin.json            manifest
├── .claude-plugin/marketplace.json       marketplace một plugin, source "./"
├── package.json                          type: module; devDeps: vitest; scripts.test
├── bin/omni-task                         CLI (shebang node) → scripts/task-cli.mjs
├── hooks/hooks.json                      nối 4 hook
├── scripts/
│   ├── session-start.mjs  pre-tool-use.mjs  post-tool-use.mjs  stop.mjs
│   └── task-cli.mjs                      router subcommand của omni-task
├── lib/
│   ├── io.mjs            readStdinJson, exec wrapper có timeout
│   ├── config.mjs        loadRepoConfig
│   ├── task-id.mjs       parseTaskId, idSlug
│   ├── task-store.mjs    đọc/ghi memory task
│   ├── protected.mjs     isProtected, bashWriteTarget
│   ├── changes.mjs       changedFiles, filterSource, fingerprint
│   ├── condense.mjs      condense
│   ├── verify.mjs        runVerify
│   ├── gh.mjs            createGh
│   ├── cleanup.mjs       decideCleanup
│   ├── hub.mjs           hubStatus
│   ├── hub-gate.mjs      parseHubSection, HUB_PR_RE, NO_CHANGE_RE
│   ├── doctor.mjs        detectConflicts
│   └── session-context.mjs buildSessionContext
├── data/doctor-signatures.json
├── templates/research.md  plan.md  pull_request_template.md  hub-gate.yml
├── skills/{task,research,plan,implement,hub-update,contract-check}/SKILL.md
├── agents/reviewer.md  agents/hub-scribe.md
├── test/*.test.mjs  test/helpers/git-fixture.mjs
└── README.md                             cài đặt, bố cục workspace, quy trình, "Dọn máy"

gem-digital-center-hub/
├── INDEX.md                              mục lục luôn-nạp
└── omni-web/features/_TEMPLATE.md        template tài liệu hiện trạng (+ README.md ngắn)

omnigem-web/
├── .claude/settings.json  .claude/omni-sdlc.json
├── .gitignore (+ .omni/)  AGENTS.md (+ mục Knowledge & process)
├── .github/pull_request_template.md
└── .github/workflows/hub-gate.yml
```

---

### Task 1: Khung repo plugin

**Files:**
- Create: `omni-gem-sdlc/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `package.json`, `.gitignore` (`node_modules/`), `README.md` (khung mục), `test/smoke.test.mjs`

**Interfaces:**
- Produces: tên plugin `omni-gem-sdlc`, marketplace `omni-gem-sdlc` → id `omni-gem-sdlc@omni-gem-sdlc`.

- [ ] **Step 1:** `mkdir omni-gems/omni-gem-sdlc && git init -b main`.
- [ ] **Step 2:** `plugin.json`: `{ "name": "omni-gem-sdlc", "version": "0.1.0", "description": "SDLC harness for Omni Gem repos" }`. `marketplace.json`: `{ "name": "omni-gem-sdlc", "owner": { "name": "gems-digital" }, "plugins": [{ "name": "omni-gem-sdlc", "source": "./", "description": "SDLC harness for Omni Gem repos" }] }`.
- [ ] **Step 3:** `package.json`: `"type": "module"`, `"private": true`, `"scripts": { "test": "vitest run" }`, devDependency `vitest@^4` (cùng major với web nếu được); `npm install`.
- [ ] **Step 4:** Test `smoke.test.mjs`: đọc hai manifest, assert `plugin.name === 'omni-gem-sdlc'` và `marketplace.plugins[0].source === './'`. `npm test` → PASS.
- [ ] **Step 5:** Kiểm plugin nạp được: trong một thư mục tạm, `claude --plugin-dir ../omni-gem-sdlc` → `/plugin` liệt kê `omni-gem-sdlc` không lỗi manifest. (Nếu CLI có `claude plugin validate`, chạy thêm.)
- [ ] **Step 6:** Commit `chore: scaffold omni-gem-sdlc plugin`.

### Task 2: Cấu hình repo và task ID

**Files:**
- Create: `lib/io.mjs`, `lib/config.mjs`, `lib/task-id.mjs`
- Test: `test/config.test.mjs`, `test/task-id.test.mjs`

**Interfaces:**
- Produces:
  - `readStdinJson(): Promise<object>` (rỗng → `{}`); `run(cmd: string, args: string[], opts?: { cwd?: string, timeoutMs?: number, input?: string }): { code: number, stdout: string, stderr: string }` (dùng `spawnSync`, không ném lỗi; lệnh không tồn tại → `code: 127`); `runShell(command: string, cwd: string, timeoutMs?: number)` cùng kiểu trả về.
  - `loadRepoConfig(projectDir: string): RepoConfig | null` — `null` khi không có `.claude/omni-sdlc.json`; ném `ConfigError` (message nêu trường sai) khi JSON hỏng/thiếu trường.
  - `RepoConfig = { repo: string, hubPath: string, defaultBranch: string, taskIdPattern: string, commands: { lintFiles: string|null, typecheck: string|null, testRelated: string|null, format: string|null }, protectedPaths: string[], hotFiles: string[], devPortBase: number }` — mặc định: `defaultBranch "main"`, `hotFiles []`, `devPortBase 3000`.
  - `parseTaskId(raw: string, pattern: string): { id: string, kind: 'story'|'issue'|'chore', issueNumber?: number }` — ném `TaskIdError` khi không khớp. Chuẩn hoá: `us-a3`→`US-A3`, `US-A3b` giữ `b` thường, `gh-42`/`#42`→`GH-42` (`issueNumber: 42`), `chore-ci-cache` giữ nguyên.
  - `idSlug(id: string): string` — `US-A3`→`us-a3`, `GH-42`→`gh-42`, `chore-x`→`chore-x`.

- [ ] **Step 1: Test** `parseTaskId`: `'us-a3'`→`{id:'US-A3',kind:'story'}`; `'US-A3b'`→`'US-A3b'`; `'#42'` và `'gh-42'`→`{id:'GH-42',kind:'issue',issueNumber:42}`; `'chore-ci-cache'`→`kind:'chore'`; `'BUG-1'`, `''`, `'US-3'` ném `TaskIdError`. `idSlug` ba ca trên.
- [ ] **Step 2: Test** `loadRepoConfig`: không có file → `null`; file thiếu `repo` → `ConfigError` có chữ `repo`; file tối thiểu → mặc định được điền; `commands.format: null` giữ `null`.
- [ ] **Step 3:** Chạy `npx vitest run test/config.test.mjs test/task-id.test.mjs` → FAIL.
- [ ] **Step 4:** Cài đặt ba file. Validate bằng tay (không thêm thư viện schema).
- [ ] **Step 5:** Chạy lại → PASS. Commit `feat: add repo config and task id parsing`.

### Task 3: Kho memory task

**Files:**
- Create: `lib/task-store.mjs`
- Test: `test/task-store.test.mjs`

**Interfaces:**
- Consumes: `idSlug` (Task 2).
- Produces:
  - `Task = { id, title, kind, issueNumber?, issueUrl?, size: 'large'|'small', phase: 'research'|'plan'|'implement'|'done', repo, worktree?: string, devPort?: number, planApprovedAt?: string, prs: PrEntry[], createdAt: string }`
  - `PrEntry = { slug, branch, url?: string, state: 'local'|'OPEN'|'MERGED'|'CLOSED', hubPrUrl?: string, noBehaviourChange?: string }`
  - `taskDir(projectDir, id): string` (`.omni/tasks/<id>`); `readTask(projectDir, id): Task|null`; `writeTask(projectDir, task): Task` (ghi tạm rồi `rename`, trả object đã ghi); `listTasks(projectDir): { tasks: Task[], errors: string[] }` (task.json hỏng → vào `errors`, không ném); `findTaskForBranch(projectDir, branch): Task|null` (khớp `prs[].branch`, sau đó khớp segment `/<idSlug>-` hoặc kết thúc bằng `/<idSlug>`); `deleteTask(projectDir, id): void`; `appendProgress(projectDir, id, line: string): void` (thêm `- <ISO> <line>`); `tailProgress(projectDir, id, n: number): string[]`.
  - Hàm biến đổi thuần, trả object mới: `withPr(task, entry)`, `updateCurrentPr(task, branch, patch)`, `withPhase(task, phase)`.

- [ ] **Step 1: Test** trên thư mục tạm: ghi rồi đọc lại bằng nhau; `withPr` không đổi object gốc (`Object.isFrozen` không cần — assert gốc giữ nguyên `prs.length`); `listTasks` với một `task.json` hỏng trả 1 task + 1 error; `findTaskForBranch('feat/us-a3-gallery')` khớp task `US-A3` không có `prs`; `'feat/us-a30-x'` **không** khớp `US-A3`; `tailProgress` trả n dòng cuối.
- [ ] **Step 2:** Chạy → FAIL. **Step 3:** Cài đặt. **Step 4:** Chạy → PASS.
- [ ] **Step 5:** Commit `feat: add local task memory store`.

### Task 4: Chặn file bảo vệ (PreToolUse)

**Files:**
- Create: `lib/protected.mjs`, `scripts/pre-tool-use.mjs`
- Test: `test/protected.test.mjs`, `test/pre-tool-use.test.mjs`

**Interfaces:**
- Consumes: `readStdinJson`, `loadRepoConfig`.
- Produces: `isProtected(relPath: string, patterns: string[]): boolean` — pattern không có `/` so với basename (như gitignore), có `/` so với cả đường dẫn; hỗ trợ `*`, `?`, phủ định `!` (pattern sau thắng). `bashWriteTarget(command: string, patterns: string[]): string|null` — trả đường dẫn bảo vệ nếu lệnh **ghi** vào nó qua `>`, `>>`, `tee [-a]`, `sed -i`, `cp|mv <src> <dst>` (đích), `rm`; đọc (`cat .env`) → `null`.
- Script: Edit/Write/MultiEdit/NotebookEdit → lấy `tool_input.file_path` (hoặc `notebook_path`), đổi sang tương đối `CLAUDE_PROJECT_DIR`; Bash → `bashWriteTarget(tool_input.command)`. Bị chặn → exit 2, stderr: `omni-gem-sdlc: <path> is protected (.claude/omni-sdlc.json protectedPaths). Ask the user to edit it.` Không config/không khớp → exit 0, stdout rỗng.

- [ ] **Step 1: Test** `isProtected` với `['.env','.env.*','!.env.example']`: `.env`, `.env.local`, `apps/x/.env.production` → true; `.env.example`, `env.ts`, `lib/config/env.ts` → false. `bashWriteTarget`: `echo X >> .env.local` → `.env.local`; `cat .env` → null; `cp .env.example .env` → `.env`; `sed -i '' s/a/b/ .env` → `.env`.
- [ ] **Step 2: Test** script: spawn `node scripts/pre-tool-use.mjs` với stdin JSON + env `CLAUDE_PROJECT_DIR` trỏ repo tạm có config → Write `.env.local` exit 2 kèm chữ `protected`; Write `app/page.tsx` exit 0 stdout rỗng; repo không có config → exit 0.
- [ ] **Step 3:** FAIL → cài đặt → PASS. Commit `feat: block edits to protected paths`.

### Task 5: Kiểm chứng khi dừng (Stop) và format (PostToolUse)

**Files:**
- Create: `lib/changes.mjs`, `lib/condense.mjs`, `lib/verify.mjs`, `scripts/stop.mjs`, `scripts/post-tool-use.mjs`, `test/helpers/git-fixture.mjs`
- Test: `test/changes.test.mjs`, `test/condense.test.mjs`, `test/verify.test.mjs`, `test/stop.test.mjs`

**Interfaces:**
- Consumes: `run`, `runShell`, `loadRepoConfig`.
- Produces:
  - `changedFiles(projectDir, baseRef: string): string[]` — hợp của: diff từ `git merge-base HEAD <baseRef>` tới working tree (`--diff-filter=d`), file untracked không bị ignore; chỉ file còn tồn tại; đường dẫn tương đối, sắp xếp. `baseRef` không tồn tại → so với `HEAD`. Không phải git repo → `[]`.
  - `filterSource(files): string[]` — đuôi `.ts .tsx .js .jsx .mjs .cjs`.
  - `fingerprint(projectDir, files): string` — sha1 của `path:mtimeMs:size` đã sắp xếp.
  - `condense(output: string, maxLines: number): string` — bỏ mã ANSI và dòng trống, giữ `maxLines` dòng đầu, thêm `… <n> more lines`.
  - `runVerify(config, projectDir, files): { ok: boolean, report: string }` — chạy theo thứ tự `lintFiles`, `typecheck`, `testRelated` (lệnh `null` bỏ qua; `{files}` thay bằng danh sách đã quote shell từng phần tử); mỗi lệnh lỗi góp `### <tên>\n<condense(stdout+stderr, 40)>`; timeout mỗi lệnh 240s.
  - `git-fixture.mjs`: `makeRepo({ files, config? }): string` tạo repo tạm có commit đầu trên `main` và ref `origin/main`.
- `stop.mjs`: `stop_hook_active` → exit 0. Không config → exit 0. `files = filterSource(changedFiles(dir, 'origin/'+defaultBranch))`; rỗng → exit 0. `fp = fingerprint`; bằng `.omni/last-verify.json.fingerprint` và lần đó `ok` → exit 0. Chạy `runVerify`; ghi `{fingerprint, ok, at}`; ok → exit 0 im lặng; fail → stderr `omni-gem-sdlc verify failed — fix before finishing:\n<report>` (tổng ≤ 120 dòng), exit 2.
- `post-tool-use.mjs`: `commands.format` null → exit 0; có → chạy với file vừa sửa; luôn exit 0 (lỗi format để Stop bắt).

- [ ] **Step 1: Test** `changedFiles`: sửa file tracked, thêm file untracked, xoá một file → chỉ hai file đầu; file `a b.ts` có dấu cách có mặt; thư mục không phải git → `[]`; không có `origin/main` → vẫn trả thay đổi working tree.
- [ ] **Step 2: Test** `condense`: chuỗi có `\x1b[31m` bị bỏ; 100 dòng với max 40 → 41 dòng, dòng cuối `… 60 more lines`.
- [ ] **Step 3: Test** `runVerify` với config lệnh giả (`node -e "process.exit(0)"`; lệnh in `{files}` rồi exit 1): file `a b.ts` truyền nguyên vẹn thành một tham số; lệnh `null` không chạy; report chứa `### lintFiles` khi lint lỗi.
- [ ] **Step 4: Test** `stop.mjs` (spawn): `stop_hook_active: true` → exit 0; không thay đổi → exit 0, stdout/stderr rỗng; lệnh lỗi → exit 2, stderr có `verify failed`; chạy lần hai không đổi file sau lần pass → không gọi lệnh (lệnh giả ghi file đếm, assert đếm = 1).
- [ ] **Step 5:** FAIL → cài đặt → PASS. Commit `feat: verify changed files on stop`.

### Task 6: GitHub và quyết định dọn memory

**Files:**
- Create: `lib/gh.mjs`, `lib/cleanup.mjs`
- Test: `test/gh.test.mjs`, `test/cleanup.test.mjs`

**Interfaces:**
- Consumes: `run`.
- Produces:
  - `createGh(runFn = run, cwd)` → `{ available(): boolean, currentUser(): string|null, issueView(n): { number, state, title, url, assignees: string[] }|null, findStoryIssue(id): {…same}|null, createStoryIssue(id, title, hubPointer): {…same}, assignSelf(n): boolean, closeIssue(n): boolean, prStateForBranch(branch): 'OPEN'|'MERGED'|'CLOSED'|'NONE'|null }` — mọi lời gọi `gh` timeout 5000ms; lỗi/timeout → `null`/`false`, không ném. `findStoryIssue` dùng `gh issue list --label story --state all --search "<id> in:title" --json …` và chỉ nhận tiêu đề bắt đầu bằng `<id>:`.
  - `decideCleanup(task, remote: { issueState: 'OPEN'|'CLOSED'|null, prStates: Record<string, 'OPEN'|'MERGED'|'CLOSED'|'NONE'|null> }): 'delete'|'ask'|'keep'` — bảng:
    - có giá trị `null` nào (không biết) → `keep`
    - `kind 'chore'`: `prs` khác rỗng và mọi PR `MERGED` → `delete`; có PR `CLOSED` → `ask`; còn lại `keep`
    - issue `CLOSED` và `prs` khác rỗng, mọi PR `MERGED` → `delete`
    - có PR `CLOSED` (không merge) → `ask`; issue `CLOSED` mà còn PR `OPEN`/`NONE` hoặc `prs` rỗng → `ask`
    - còn lại → `keep`

- [ ] **Step 1: Test** `decideCleanup` mỗi dòng bảng trên + ca issue `OPEN` mọi PR `MERGED` → `keep` (story còn PR sau).
- [ ] **Step 2: Test** `createGh` với `runFn` giả: JSON hợp lệ được parse; `runFn` trả `code 127` → `available() === false`, `issueView` → `null`; timeout (`code: null`) → `null`; `findStoryIssue('US-A3')` bỏ qua issue tiêu đề `US-A30: …`.
- [ ] **Step 3:** FAIL → cài đặt → PASS. Commit `feat: add gh wrapper and cleanup decision`.

### Task 7: SessionStart — ngữ cảnh task, dọn, hub, doctor

**Files:**
- Create: `lib/hub.mjs`, `lib/doctor.mjs`, `lib/session-context.mjs`, `data/doctor-signatures.json`, `scripts/session-start.mjs`
- Test: `test/hub.test.mjs`, `test/doctor.test.mjs`, `test/session-context.test.mjs`, `test/session-start.test.mjs`

**Interfaces:**
- Consumes: Task 2, 3, 6.
- Produces:
  - `hubStatus(hubPath, runFn): { exists: boolean, behind: number|null }` — `git fetch --quiet` timeout 5000ms; `behind` = `rev-list --count HEAD..@{u}`; lỗi → `null`.
  - `detectConflicts({ homeDir, projectSettings, signatures }): { id: string, message: string }[]` — loại signature: `{ type: 'pathExists', path }`, `{ type: 'fileContains', path, pattern }`, `{ type: 'pluginNotDisabled', pluginIdPrefix, evidenceGlob }` (thư mục khớp `evidenceGlob` dưới `homeDir` tồn tại **và** `projectSettings.enabledPlugins` không có key bắt đầu bằng `pluginIdPrefix` mang giá trị `false`). `path` tương đối `homeDir`.
  - `doctor-signatures.json` gồm ít nhất: OMC block (`.claude/CLAUDE.md` chứa `OMC:START`), ECC (`.claude/AGENTS.md` chứa `Everything Claude Code`; `.claude/ecc`), rules (`.claude/rules`), GSD (`.claude/get-shit-done`), gstack (`.claude/skills/gstack`), superpowers (`pluginNotDisabled`, prefix `superpowers@`, evidence `.claude/plugins/synced/*/superpowers*`).
  - `buildSessionContext({ task, progressTail, cleanup: { deleted: string[], ask: string[] }, hub, findings, hubPath }): string` — các khối theo thứ tự: task hiện tại (id, kind, size, phase, plan approved?, PR hiện tại + trạng thái hub), 10 dòng progress cuối, dọn/hỏi, cảnh báo hub (`hub missing at <hubPath>` / `hub is <n> commits behind origin — run git -C <hubPath> pull`), doctor (chỉ khi có finding mới). Tổng ≤ 60 dòng; không có gì → chuỗi rỗng.
- `session-start.mjs`: không config → exit 0 im lặng. Dọn: với mỗi task trong `listTasks`, gọi gh lấy trạng thái → `decideCleanup` → `delete` thì `deleteTask` (và ghi đề nghị `git worktree remove <worktree>` nếu có), `ask` thì đưa vào khối hỏi. Doctor: so `findings` với `.omni/doctor-seen.json` (danh sách id đã báo); chỉ báo id mới rồi lưu lại. Output: stdout JSON `{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"<text>"}}` khi text khác rỗng; rỗng → không in gì. Mọi lỗi nội bộ → exit 0 (ghi một dòng vào additionalContext nếu có thể).

- [ ] **Step 1: Test** `detectConflicts` với `homeDir` tạm: không có gì → `[]`; có `.claude/CLAUDE.md` chứa `<!-- OMC:START -->` → finding `omc`; thư mục `plugins/synced/x/superpowers~g2` + `projectSettings.enabledPlugins = {"superpowers@superpowers": false}` → không có finding `superpowers`; thiếu key đó → có.
- [ ] **Step 2: Test** `buildSessionContext`: input rỗng → `''`; 100 dòng progress → cắt còn 10; tổng ≤ 60 dòng với mọi khối đầy.
- [ ] **Step 3: Test** `session-start.mjs` (spawn, `HOME` tạm, `PATH` không có `gh`): repo có config + task trên branch hiện tại → stdout JSON chứa `US-A3`; chạy xong < 15s; chạy lần hai không lặp khối doctor.
- [ ] **Step 4:** FAIL → cài đặt → PASS. Commit `feat: add session start context, cleanup and doctor`.

### Task 8: CLI `omni-task`

**Files:**
- Create: `bin/omni-task` (chmod +x, `#!/usr/bin/env node`, import `../scripts/task-cli.mjs`), `scripts/task-cli.mjs`, `lib/hub-gate.mjs`
- Test: `test/hub-gate.test.mjs`, `test/task-cli.test.mjs`

**Interfaces:**
- Consumes: Task 2, 3, 6.
- Produces:
  - `HUB_PR_RE = /https:\/\/github\.com\/gems-digital\/gem-digital-center-hub\/pull\/\d+/`, `NO_CHANGE_RE = /^Không đổi hành vi:\s*\S.{4,}$/m`; `parseHubSection(body: string): { ok: true, kind: 'pr'|'none', value: string } | { ok: false, reason: string }` — lấy đoạn từ dòng `## Hub` tới `## ` kế tiếp/hết, bỏ comment `<!-- -->`, rồi thử hai regex.
  - CLI (mọi lệnh in JSON một dòng ra stdout khi thành công; lỗi → stderr một câu + exit 1; thư mục làm việc = `CLAUDE_PROJECT_DIR` hoặc cwd):
    - `start <rawId> --size large|small [--title <t>] [--parallel]` — story: `findStoryIssue` → chưa có thì `createStoryIssue(id, title, "Nguồn: gem-digital-center-hub/INDEX.md#<id>")`; issue: `issueView` phải `OPEN`; chore: bỏ qua GitHub. Có assignee khác `currentUser()` → lỗi `task <id> is assigned to <user>`; rồi `assignSelf`. Memory đã tồn tại → trả `{ resumed: true, task }`, không ghi đè. Task lớn → chép `templates/research.md`, `templates/plan.md` vào memory. `--parallel`: tạo `git worktree add --detach ../<repo>--<idSlug> origin/<defaultBranch>`, chép `.env.local` nếu có, `devPort = devPortBase + 1 + số thư mục ../<repo>--*` đã có, memory ghi trong worktree; cảnh báo (trường `warnings`) nếu `plan.md` của task khác trong các worktree anh em nhắc tới một mục `hotFiles`.
    - `status [--json]` — task của branch hiện tại (hoặc task duy nhất); không có → `{ task: null }`.
    - `pr <slug> --type feat|fix|perf|refactor|chore|docs|test [--stack]` — `git fetch origin`; branch `<type>/<idSlug>-<slug>` từ `origin/<defaultBranch>` (hoặc HEAD nếu `--stack`); thêm `PrEntry{state:'local'}`.
    - `approve-plan` — đặt `planApprovedAt`, `phase:'implement'`, sửa dòng `status: draft` → `status: approved` trong `plan.md`.
    - `hub --pr <url>` | `hub --none <reason>` — ghi vào PR hiện tại; URL phải khớp `HUB_PR_RE`.
    - `check-open --body-file <path>` — lỗi nếu: task `large` chưa `planApprovedAt`; PR hiện tại chưa có `hubPrUrl`/`noBehaviourChange`; `parseHubSection(body)` không ok.
    - `record-pr <url>` — PR hiện tại `url`, `state:'OPEN'`.
    - `close` — `closeIssue` (story/issue), `phase:'done'`.

- [ ] **Step 1: Test** `parseHubSection`: link PR hub → `kind:'pr'`; `Không đổi hành vi: chỉ đổi CI` → `kind:'none'`; `Không đổi hành vi:` trống → fail; chỉ có comment template → fail; link PR của repo khác → fail; không có mục `## Hub` → fail.
- [ ] **Step 2: Test** `templates/hub-gate.yml` chứa đúng `HUB_PR_RE.source` và `NO_CHANGE_RE.source` (chống lệch hai bản quy tắc).
- [ ] **Step 3: Test** CLI (spawn, repo fixture, `PATH` trỏ một `gh` giả là script Node đọc biến môi trường để giả lập): `start US-A3 --size large` tạo memory + `research.md`/`plan.md`; `start` lần hai → `resumed:true`; `gh` giả trả assignee `other` → exit 1 có `assigned to other`; `start chore-ci-cache --size small` không gọi `gh`; `pr gallery --type feat` tạo branch `feat/us-a3-gallery`; `check-open` fail khi plan chưa duyệt, pass sau `approve-plan` + `hub --none "chỉ đổi CSS"` + body hợp lệ; `start US-A3 --size small --parallel` tạo `../<repo>--us-a3` và `devPort` 3001.
- [ ] **Step 4:** FAIL → cài đặt → PASS. Commit `feat: add omni-task cli`.

### Task 9: Templates, skills, agents, hooks.json

**Files:**
- Create: `templates/research.md`, `templates/plan.md`, `templates/pull_request_template.md`, `templates/hub-gate.yml`, 6 `skills/*/SKILL.md`, `agents/reviewer.md`, `agents/hub-scribe.md`, `hooks/hooks.json`
- Test: `test/manifests.test.mjs`

**Interfaces:**
- Consumes: CLI `omni-task` (Task 8) — skill gọi bằng tên vì `bin/` nằm trên PATH.
- Produces: skill `/omni-gem-sdlc:{task,research,plan,implement,hub-update,contract-check}`; agent `omni-gem-sdlc:reviewer`, `omni-gem-sdlc:hub-scribe`.

Nội dung bắt buộc (chỉ dẫn viết tiếng Anh, giao tiếp theo ngôn ngữ người dùng; mỗi `SKILL.md` ≤ ~120 dòng, `description` ≤ 2 câu nêu rõ khi nào dùng):
- `templates/plan.md`: dòng `status: draft`; mục *PR dự kiến* (mỗi PR: slug, type, kết quả demo), *Bước*, *File đổi*, *Chiến lược test* (bảng thay đổi → unit/component/e2e theo §6.2 spec), *Contract*, *Đổi hành vi tính năng? → cổng hub*, *Rủi ro*. `templates/research.md`: *Hiện trạng*, *Lệch dự định ↔ hiện trạng*, *File/symbol liên quan*, *Câu hỏi mở*.
- `templates/pull_request_template.md`: mục `## Tóm tắt`, `## Story / Issue`, `## Test plan`, `## Hub` (comment hướng dẫn hai lựa chọn hợp lệ).
- `templates/hub-gate.yml`: workflow `Hub gate`, `on: pull_request: types [opened, edited, synchronize, reopened]`, job `hub-gate` dùng `actions/github-script@v7` áp đúng hai regex của `lib/hub-gate.mjs` lên `context.payload.pull_request.body`, `core.setFailed` khi không ok.
- `skills/task`: `disable-model-invocation: true`, `argument-hint: "start <ID> | resume | status | pr <slug> | open | done"`. `start`: đề xuất cỡ theo tiêu chí §6.2 spec, **hỏi người dùng xác nhận**, gọi `omni-task start`; lớn → chuyển `research`. `pr`: hỏi type. `open`: dispatch agent `reviewer`, xử lý finding, gọi `hub-update` hoặc hỏi lý do "không đổi hành vi" → `omni-task hub`, soạn body theo template (tóm tắt plan), ghi file tạm, `omni-task check-open`, `gh pr create`, `omni-task record-pr`. `done`: in checklist DoD của lát (đọc §1 `omni-web/tasks/epic-a-task-breakdown.md` qua `INDEX.md`), hỏi người xác nhận từng mục không tự kiểm được, rồi `omni-task close`.
- `skills/research`: đọc `INDEX.md` → tài liệu hiện trạng/story/ADR liên quan → code qua subagent `Explore`; ghi `research.md` ngắn; kết thúc bằng tóm tắt 5 dòng cho người đọc.
- `skills/plan`: điền `plan.md`; task chạm `lib/schemas` hoặc DTO → gọi `contract-check`; trình plan và **chỉ** gọi `omni-task approve-plan` khi người dùng đồng ý rõ ràng trong session.
- `skills/implement`: `omni-task status --json`; task lớn chưa `planApprovedAt` → dừng và nói cần duyệt plan; làm theo plan, ghi lệch vào `decisions.md`, cập nhật `progress.md` qua `appendProgress`-tương-đương (ghi trực tiếp file); đọc `AGENTS.md` của repo cho quy ước test.
- `skills/hub-update`: `disable-model-invocation: true`; dispatch `hub-scribe` với id task, diff, memory; nhận URL PR hub → `omni-task hub --pr <url>`.
- `skills/contract-check`: so `omnigem-web/lib/schemas/*.ts` (Zod) với DTO api liệt kê trong `omnigem-web/docs/decisions.md` (class TS + decorator Swagger); báo lệch tên field, kiểu, optional/nullable dạng bảng; không sửa file.
- `agents/reviewer.md`: `tools: Read, Grep, Glob, Bash`, `model: opus`; chỉ chạy `git diff/log/show`; đầu vào: memory task + diff PR hiện tại; kiểm: lan phạm vi so `plan.md`/AC, test thiếu so *Chiến lược test*, vi phạm `AGENTS.md`, đổi hành vi chưa qua cổng hub; chỉ báo điều kiểm chứng được, xếp theo mức độ, mỗi mục có `file:line`.
- `agents/hub-scribe.md`: `tools: Read, Grep, Glob, Edit, Write, Bash`, `model: sonnet`; sửa trong `<hubPath>` trên branch `docs/<idSlug>-as-built`; theo `omni-web/features/_TEMPLATE.md`; thêm/sửa dòng `INDEX.md`; mỗi tham chiếu code dạng `repo:path:symbol` + `verified-at <repo>@<sha>`; `gh pr create --draft`; trả URL. Không mô tả thứ đọc code là thấy.
- `hooks/hooks.json`: `{"hooks": {"SessionStart": [...session-start.mjs], "PreToolUse": [{"matcher":"Edit|Write|MultiEdit|NotebookEdit|Bash", ...pre-tool-use.mjs}], "PostToolUse": [{"matcher":"Edit|Write|MultiEdit", ...post-tool-use.mjs}], "Stop": [{... stop.mjs, "timeout": 600}]}}`; lệnh dạng `node "${CLAUDE_PLUGIN_ROOT}/scripts/<file>"`.

- [ ] **Step 1: Test** `manifests.test.mjs`: mọi `skills/*/SKILL.md` có frontmatter `name` = tên thư mục và `description`; `task` và `hub-update` có `disable-model-invocation: true`; mọi agent có `name`, `description`, `tools`; mọi lệnh trong `hooks.json` trỏ tới file tồn tại trong `scripts/`; `bin/omni-task` có quyền thực thi.
- [ ] **Step 2:** FAIL → viết các file → PASS.
- [ ] **Step 3: Smoke thủ công** trong repo fixture có config, `claude --plugin-dir <plugin>`: `/omni-gem-sdlc:task start chore-smoke` chạy hết luồng nhỏ tới bước `check-open` (không mở PR thật); sửa `.env` bị chặn; sửa một file TS có lỗi type → Stop báo lỗi rút gọn; sửa đúng → Stop im lặng. Ghi kết quả vào README mục *Đã kiểm*.
- [ ] **Step 4:** Commit `feat: add skills, agents, templates and hook wiring`.

### Task 10: Hub — INDEX và template hiện trạng

**Files (repo `gem-digital-center-hub`, branch `docs/omni-sdlc-index`):**
- Create: `INDEX.md`, `omni-web/features/_TEMPLATE.md`, `omni-web/features/README.md`

- [ ] **Step 1:** `INDEX.md`: một câu mở đầu (mục lục cho agent, chỉ pointer); bảng `| ID | Loại | Tiêu đề | Tài liệu | Code |` gồm ít nhất: PRD, HLD, ADR-001, ADR-002, US-A1..US-A4, UC-01..UC-04, NFR-1, NFR-3, NFR-6, solution design (customer-facing, epic A, epic B/C), task breakdown Epic A (kèm anchor DoD §1), glossary của web. Đường dẫn và tiêu đề lấy từ tài liệu thật trong hub và `omnigem-web/docs/decisions.md`; mục chưa có code để trống cột Code. Mục *Tính năng (hiện trạng)*: "chưa có — sinh qua cổng hub".
- [ ] **Step 2:** `_TEMPLATE.md` với các mục §6.4 spec: *Hành vi hiện tại*, *Luật nghiệp vụ*, *Vì sao*, *Lệch so với dự định*, *Tham chiếu code* (`repo:path:symbol`), *verified-at*. `README.md` 5–10 dòng: khác biệt dự định/hiện trạng, ai viết (hub-scribe soạn, người duyệt), không gieo hàng loạt.
- [ ] **Step 3: Kiểm** mọi đường dẫn trong `INDEX.md` tồn tại: `grep -oE '\(?[a-z-]+/[^ |)#]+\.md' INDEX.md | xargs -I{} test -e {}` (hoặc script tương đương) → không lỗi; `wc -l INDEX.md` < 150.
- [ ] **Step 4:** Commit `docs: add agent knowledge index and as-built feature template`; push branch, mở PR hub (hỏi người dùng trước khi push).

### Task 11: Cắm plugin vào `omnigem-web`

**Files (repo `omnigem-web`, branch `chore/omni-gem-sdlc-plugin`):**
- Create: `.claude/settings.json`, `.claude/omni-sdlc.json`, `.github/pull_request_template.md` (chép từ template plugin), `.github/workflows/hub-gate.yml` (chép từ template plugin)
- Modify: `.gitignore` (+ `.omni/`), `AGENTS.md` (thêm mục cuối file)

- [ ] **Step 1:** `.claude/settings.json`:
  ```json
  {
    "extraKnownMarketplaces": { "omni-gem-sdlc": { "source": { "source": "github", "repo": "gems-digital/omni-gem-sdlc" } } },
    "enabledPlugins": { "omni-gem-sdlc@omni-gem-sdlc": true, "superpowers@superpowers": false }
  }
  ```
  Xác minh id superpowers thực tế bằng `/plugin` trong session; nếu khác, dùng id hiển thị. (OMC không được cài dạng plugin trên máy tech lead — không cần key; doctor lo phần `CLAUDE.md`.)
- [ ] **Step 2:** `.claude/omni-sdlc.json`: `repo "omnigem-web"`, `hubPath "../gem-digital-center-hub"`, `defaultBranch "main"`, pattern ở Global Constraints, `commands: { lintFiles: "npx eslint {files}", typecheck: "npm run typecheck", testRelated: "npx vitest related --run {files}", format: null }`, `protectedPaths [".env", ".env.*", "!.env.example"]`, `hotFiles ["lib/schemas/*", "lib/content/ContentRepository.ts"]`, `devPortBase 3000`.
- [ ] **Step 3:** `AGENTS.md` thêm mục `## Knowledge & process` (≤ 10 dòng): `@../gem-digital-center-hub/INDEX.md`; tri thức nghiệp vụ ở hub, quy ước code ở file này; quy trình theo `/omni-gem-sdlc:task` (trỏ README plugin); bug/chore = GitHub issue. Không sửa block Next.js tự sinh.
- [ ] **Step 4:** `gh label create story --description "User story tracking issue" --color 1d76db` (hỏi người dùng trước).
- [ ] **Step 5: Kiểm** `npm run lint && npm run typecheck && npm test` → PASS (không đổi code). Mở session mới trong repo: plugin hiện trong `/plugin`; superpowers không còn trong danh sách skill; hộp thoại duyệt import ngoài repo hiện một lần; `INDEX.md` có trong ngữ cảnh (hỏi "US-A2 nằm ở tài liệu nào?" trả đúng đường dẫn mà không cần tìm).
- [ ] **Step 6:** Commit `chore: plug in omni-gem-sdlc harness`; PR này dùng chính template mới, mục Hub ghi `Không đổi hành vi: chỉ cấu hình harness` → job `Hub gate` xanh.

### Task 12: Phát hành plugin và chạy thử thật

- [ ] **Step 1:** Hỏi người dùng rồi tạo repo private `gems-digital/omni-gem-sdlc` (`gh repo create gems-digital/omni-gem-sdlc --private --source . --push`); tag `v0.1.0`.
- [ ] **Step 2:** Trên máy sạch (hoặc `HOME` tạm + đăng nhập), clone `omnigem-web` branch Task 11 → mở `claude` → được nhắc cài marketplace/plugin → cài → hook chạy. Ghi lệnh cài một lần vào README.
- [ ] **Step 3:** Máy tech lead: chuyển block OMC khỏi `~/.claude/CLAUDE.md` (sang CLAUDE.md của project còn dùng OMC); mở session web → doctor không còn báo `omc`.
- [ ] **Step 4:** Chạy thử: một issue nhỏ (`GH-n`) đi hết luồng tới PR; một lát story lớn đi research → plan (duyệt) → PR đầu tiên → PR hub draft. Ghi những chỗ vướng vào `README` mục *Pilot notes* và tạo issue cho từng điều chỉnh.

---

## Self-review

- Phủ spec: §6.1 → T1/T9; §6.2 → T8/T9; §6.3 → T3/T6/T7; §6.4 → T10/T11; §6.5 → T8/T9/T11; §6.6 → T4/T5/T7; §6.7–6.8 → T9; §6.9 → T8; §6.10 → T11/T12; §7 → test mỗi task + T9 smoke + T12 pilot. Đợt 2/3 ngoài phạm vi.
- Tên dùng chéo: `parseTaskId`/`idSlug` (T2) dùng ở T3/T8; `Task`/`PrEntry` (T3) dùng ở T6/T7/T8; `decideCleanup` (T6) dùng ở T7; `HUB_PR_RE`/`NO_CHANGE_RE` (T8) kiểm với `templates/hub-gate.yml` (T9).
