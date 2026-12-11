# 05 — Impact Analysis, Traceability & Change Control

> Track: làm rõ **"cần check gì trong code / feature có sẵn"** trước khi giao AI code.
> Phạm vi: lý thuyết BA cổ điển (có nguồn) → template Impact Analysis cho Omni Gem →
> scheme ID + traceability chạy được bằng Markdown + git → cách AI agent dùng nó.
> Quy ước nhãn: **[Classic]** = thực hành có trong sách/chuẩn; **[Opinion]** = đề xuất của tài liệu này.

---

## 0. Kết luận nhanh

1. Impact analysis không phải tài liệu dài. Ở dạng gốc (Wiegers) nó là **một checklist + một bảng
   "phần tử bị ảnh hưởng" + ước lượng effort**, làm *trước* khi chấp thuận thay đổi.
2. Muốn impact analysis rẻ thì phải có **traceability sẵn**: requirement → design → code → test.
   Không có link thì mỗi lần phân tích lại phải "khảo cổ" toàn bộ code.
3. Với team nhỏ + git: **chỉ lưu link một chiều (con khai báo cha bằng ID)**, chiều ngược lại
   **sinh bằng grep**. Đừng duy trì RTM bằng tay; RTM là *view được sinh ra*.
4. Hub đã có sẵn 2 mảnh quan trọng: `INDEX.md` (cột Code) và `features/*.md` (mục "Tham chiếu code",
   `verified-at`). Chỉ thiếu: **(a) Impact Analysis per story**, **(b) AC-ID xuất hiện trong tên test**,
   **(c) một sửa đổi có ngày (amendment) thay vì sửa đè tài liệu dự định**.
5. Sau khi merge, so **tập dự đoán (CIS)** với **tập thực sự đổi (AIS = git diff)**. Phần lệch
   (DIS) là bài học để cập nhật feature doc — đó là vòng phản hồi làm catalog "sống".

---

## 1. Nền tảng cổ điển (có nguồn)

### 1.1 Change Impact Analysis — Bohner & Arnold

**[Classic]** Bohner & Arnold, *Software Change Impact Analysis* (IEEE CS Press, 1996) định nghĩa
impact analysis là xác định *hệ quả tiềm năng* của một thay đổi, hoặc ước lượng những gì phải sửa
để hoàn thành thay đổi. Văn liệu sau đó chuẩn hoá các tập
([Wiley](https://www.wiley-vch.de/de/fachgebiete/computer-und-informatik/software-change-impact-analysis-978-0-8186-7384-9);
định nghĩa tập: [Impact-Analysis.pdf](https://rakib3004.github.io/Tech-Edu-Assistant/doc/Pdf4/SoftwareMaintenance/Impact-Analysis.pdf)):

| Tập | Nghĩa | Ở Omni Gem tương ứng |
|---|---|---|
| **SIS** – Starting Impact Set | Thứ ta *biết chắc* bị đụng từ đầu | Các file/feature nêu thẳng trong story |
| **CIS** – Candidate/Estimated Impact Set | Thứ phân tích *dự đoán* sẽ bị đụng | Bảng Impact Analysis (mục 4) |
| **AIS** – Actual Impact Set | Thứ thực sự đã đổi | `git diff --name-only main...HEAD` |
| **DIS** – Discovered | Đổi thật nhưng không dự đoán được (AIS − CIS) | Ghi vào "Lệch so với dự định" + bài học |
| **FPIS** – False Positive | Dự đoán nhưng không cần đổi (CIS − AIS) | Bỏ qua, hoặc là chỗ "đã kiểm, không đổi" |

Ý nghĩa thực dụng: **chất lượng impact analysis đo được** — DIS nhỏ = phân tích tốt. Đây là chỗ AI
có thể tự chấm điểm sau mỗi PR.

### 1.2 Wiegers — Impact Analysis checklist & quy trình

**[Classic]** Wiegers & Beatty, *Software Requirements* 3rd ed. (2013), ch. 28 "Change happens":
impact analysis "examines the proposed change to identify components that might have to be created,
modified, or discarded and to estimate the effort" và cần traceability làm đầu vào
([Jama/Wiegers](https://www.jamasoftware.com/blog/change-impact-analysis/)). Checklist gốc của
Process Impact có 3 nhóm ([bản checklist](https://cin.ufpe.br/~sople/testing/epf/RiPLE/guidances/checklists/CR%20Analysis%20Checklist_C31462FA.html)):

- **Implications**: requirement nào trong baseline *xung đột*; thay đổi đang chờ nào xung đột;
  hậu quả nếu *không* làm; side effect/rủi ro; ảnh hưởng performance/quality attributes; khả thi
  với kỹ năng hiện có; có cần prototype/user input để xác nhận; effort đã bỏ ra sẽ mất bao nhiêu.
- **System elements affected**: UI thêm/sửa/xoá; *reports, databases, data files*; design components;
  *source code files*; build files; *unit/integration/system/acceptance tests phải sửa hoặc xoá*;
  số test mới cần viết; help/manual/training docs; *other systems, applications, libraries*.
- **Plans impact**: kế hoạch dự án/QA/CM; *hệ thống đang chạy nếu thay đổi không backward compatible*.

→ Mục 4 bên dưới chính là checklist này "dịch" sang stack Next.js + NestJS + Prisma, thêm cột
`path:symbol`.

### 1.3 BABOK v3 — Requirements Life Cycle Management (ch. 5)

**[Classic]** IIBA, *BABOK Guide v3* (2015):
- **5.1 Trace Requirements**: duy trì quan hệ giữa requirement, design, solution component
  "for impact analysis, coverage, and allocation". Bốn loại quan hệ: **Derive** (cha→con),
  **Depends** (necessity / effort), **Satisfy** (thành phần giải pháp thoả requirement),
  **Validate** (test/acceptance kiểm requirement)
  ([tóm tắt task 5.1](https://open-exam-prep.com/study-guides/cbap/requirements-life-cycle-management/trace-requirements)).
- **5.2 Maintain Requirements** (giữ requirement đúng & tái dùng), **5.4 Assess Requirements Changes**
  (đánh giá benefit, cost, impact, schedule, urgency; kết quả: approve / reject / defer / cần thêm
  thông tin), **5.5 Approve Requirements** (baseline + sign-off)
  ([tóm tắt 5.4](https://open-exam-prep.com/study-guides/cbap/requirements-life-cycle-management/assess-requirements-changes)).
- BABOK nhấn mạnh **formality tuỳ bối cảnh**: predictive có CCB định kỳ; adaptive xử lý trong
  backlog refinement. → Omni Gem là adaptive: "CCB" = PO + tech lead duyệt PR hub.
- **6.1 Analyze Current State / 6.2 Define Future State / 6.4 Define Change Strategy** (gap analysis):
  cơ sở cho cặp **As-is / To-be / Gap** ở mục 4.

### 1.4 Traceability — định nghĩa & hướng

**[Classic]** Gotel & Finkelstein (ICRE 1994): traceability là "the ability to describe and follow the
life of a requirement, in both a forwards and backwards direction"; phân biệt **pre-RS** (truy về nguồn
gốc, stakeholder, lý do) và **post-RS** (truy xuống design/code/test). Khảo sát >100 practitioner cho
thấy phần lớn vấn đề nằm ở **pre-RS** — tức mất "vì sao"
([UCL Discovery](https://discovery.ucl.ac.uk/749/)).
→ Hệ quả cho Omni Gem: cột *Nguồn/Lý do* (BR, ADR, quyết định của chủ) quan trọng không kém cột code.

**[Classic]** Wiegers (ch. 29 "Links in the requirements chain") mô tả 4 hướng: *forward to
requirements* (nhu cầu → requirement), *backward from requirements* (requirement → nguồn),
*forward from requirements* (requirement → design/code/test), *backward to requirements*
(code/test → requirement nào sinh ra nó). Ông cũng khuyên trace **có chọn lọc** vì chi phí duy trì
cao. CMMI-DEV v1.3 REQM SP 1.4 gọi đây là *bidirectional traceability*.
ISO/IEC/IEEE 29148:2011 liệt kê "traceable" là một đặc tính của requirement tốt (bản 2018 chuyển
trọng tâm sang quản lý traceability ở mức tập requirement).

**[Classic]** Volere "snow card" (Robertson & Robertson, *Mastering the Requirements Process*):
mỗi requirement atomic có *Requirement #, Use case #, Rationale, Originator, Fit criterion,
Dependencies, Conflicts, History*
([Volere atomic requirements](https://www.cse.chalmers.se/~feldt/courses/reqeng/robertson_on_atomic_requirements_in_volere.pdf)).
→ Ba trường *Dependencies / Conflicts / History* chính là traceability tối thiểu ở mức requirement.

### 1.5 System catalog: feature map, CRUD matrix, interface catalog, lineage

- **[Classic] CRUD matrix** (entity × process/use case): xuất phát từ IBM *Business Systems Planning*
  đầu thập niên 1980, đưa vào *Information Engineering* của James Martin; luật kiểm tra kinh điển là
  mỗi entity phải có ít nhất một C, R, U, D ở đâu đó
  ([DePaul IS315](https://condor.depaul.edu/jbernste/is315_CRUDmatrix.htm)). Dùng để trả lời
  "đổi bảng `product` thì use case nào bị ảnh hưởng?" — đúng câu hỏi impact analysis.
- **[Classic] Interface catalog**: danh sách mọi giao diện giữa hệ (endpoint, DTO, consumer). Trong
  BABOK là technique *Interface Analysis* (10.24).
- **[Classic] Data lineage**: một field đi từ nguồn → biến đổi → hiển thị. Với web nhiều lớp
  (Prisma → DTO → Zod → component) đây là cách nhanh nhất để biết "đổi field X phải sửa mấy chỗ".
- **[Opinion]** *Feature/capability map* sống = `INDEX.md` + `features/*.md` hiện có. Không cần
  công cụ riêng; chỉ cần mỗi feature doc có "Tham chiếu code" dạng `repo:path:symbol` và `verified-at`.

### 1.6 Chọn phạm vi regression

- **[Classic]** Rothermel & Harrold: một kỹ thuật regression test selection là **safe** nếu chọn
  *mọi* test "modification-traversing" (test từng chạy qua code bị đổi/xoá)
  ([Rothermel & Harrold, TOSEM 1997](https://www.cs.purdue.edu/homes/xyzhang/spring07/Papers/p173-rothermel.pdf)).
- **[Classic/industry]** Test Impact Analysis (Paul Hammant trên martinfowler.com, 2017): map test ↔
  file qua coverage, *lưu map dạng text trong cùng repo*, nhưng phụ thuộc phi-code (config, dữ liệu)
  phải khai báo tay và **vẫn chạy full suite định kỳ**
  ([martinfowler.com](https://martinfowler.com/articles/rise-test-impact-analysis.html)).
- Công cụ có sẵn: `vitest related <files>` ("run only tests that cover a list of source files",
  chỉ theo static import) và `vitest --changed` ([Vitest CLI](https://vitest.dev/guide/cli.html)).
  → **[Opinion]** Regression scope = `vitest related` (tự động) **∪** test theo AC-ID của feature bị
  ảnh hưởng (ngữ nghĩa) **∪** e2e của route bị ảnh hưởng. Cái đầu bắt phụ thuộc import, cái thứ hai
  bắt phụ thuộc *nghiệp vụ* mà import không thấy (ví dụ ngưỡng giá ở `SiteConfig`).

### 1.7 Baseline, versioning, sửa đổi có ngày

- **[Classic]** Wiegers: *requirements baseline* = tập requirement đã được review và chấp thuận,
  từ đó mọi thay đổi đi qua change control; requirement có *status* (Proposed → Approved →
  Implemented → Verified, hoặc Deleted/Rejected) và change request có vòng đời riêng
  (Submitted → Evaluated → Approved/Rejected → Change made → Verified → Closed) (*Software
  Requirements* 3e, ch. 27–28; nên đối chiếu sách khi trích nguyên văn).
- **[Classic]** ADR của Michael Nygard (2011): khi đã *accepted* thì **không sửa nội dung**; quyết
  định mới viết ADR mới và đánh dấu cái cũ *superseded by* ([Cognitect](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions),
  [Fowler bliki](https://www.martinfowler.com/bliki/ArchitectureDecisionRecord.html)).
- **[Opinion] cho Omni Gem** — hai loại tài liệu, hai chính sách:

| Loại | Ví dụ | Chính sách thay đổi |
|---|---|---|
| Dự định (intent) | PRD, UC, US/AC, ADR | **Append-only**: thêm khối `## Sửa đổi` có ngày + `CR-xxx`; dòng bị thay gạch `~~…~~` + "→ xem CR-xxx". Không sửa đè. |
| Hiện trạng (as-built) | `features/*.md` | **Sửa tại chỗ** cho khớp code, bump `verified-at`. Lịch sử nằm trong git. |

Lý do: intent là *bằng chứng quyết định* (cần pre-RS trace — "vì sao hồi đó chốt vậy"); as-built
là *bản đồ* (chỉ có giá trị khi đúng hiện tại).

---

## 2. Classic vs Opinion — tóm gọn

**Classic** (sách/chuẩn): impact analysis theo checklist trước khi chấp thuận; SIS/CIS/AIS; trace 2 chiều
req↔design↔code↔test; CRUD matrix, interface analysis; baseline + change control; ADR supersede.
**Opinion** (đề xuất cho Omni Gem): lưu link 1 chiều, sinh chiều ngược bằng `rg`; AC-ID trong tên test
(gần *living documentation* của Adzic, *Specification by Example*, 2011); đo DIS sau mỗi PR; IA ≤ ~60 dòng.

---

## 3. Scheme ID & traceability cho Markdown + git

### 3.1 Bảng tiền tố

| Tiền tố | Là gì | Nơi định nghĩa (anchor) | Ví dụ |
|---|---|---|---|
| `BR-` | Business rule (luật nghiệp vụ, ngưỡng, chính sách) | `omni-web/prd/business-rules.md#br-07` | BR-07 "giá ≥ ngưỡng thì hiện *Liên hệ*" |
| `UC-` | Use case | `usecase/use-cases.md` (đã có) | UC-02 |
| `US-` | User story / lát | story file / task breakdown (đã có) | US-A2 |
| `AC-` | Acceptance criterion, **có tiền tố story** | ngay trong story | `AC-A2-3` |
| `NFR-` | Non-functional | PRD (đã có) | NFR-3 SEO |
| `ADR-` | Quyết định kiến trúc | `design/adr/` (đã có) | ADR-002 |
| `F-` | Feature as-built | `features/F-*.md` | `F-collections-filter` |
| `IA-` | Impact analysis của một story | cùng thư mục story | `IA-A2` |
| `CR-` | Change request sửa baseline | `omni-web/changes/CR-012.md` hoặc issue GitHub | CR-012 |
| `EV-` | Analytics event | tracking plan | `EV-filter_applied` |

Luật **[Opinion]**: ID không bao giờ tái sử dụng; bỏ thì đánh dấu `deprecated`, không xoá. AC gắn
tiền tố story (`AC-A2-3`, không chỉ `AC3`) để grep toàn repo không trùng. Hiện code đã có comment
kiểu `(US-A2 AC3)` trong `api:src/modules/content/catalog/products/dto/products-query.dto.ts` — chỉ
cần chuẩn hoá cú pháp.

### 3.2 Link được lưu ở đâu (con khai báo cha)

```
BR-07  ←derives─  US-A2  ←derives─  AC-A2-3
                                      ↑ validate: it("AC-A2-3: lọc sai cú pháp → danh sách rỗng", …)
                                      ↑ satisfy:  // AC-A2-3  trong code (chỉ ở chỗ hiện thực luật, không rải khắp nơi)
F-collections-filter  ─"Tham chiếu code"→  web:components/collections/useFilter.ts:useFilter
PR body / commit trailer:  Refs: US-A2, AC-A2-3, IA-A2
```

- **Derive** (BABOK): story ghi `Nguồn: BR-07, UC-02`.
- **Satisfy**: feature doc liệt kê `repo:path:symbol`; code chỉ ghi ID ở *điểm hiện thực luật*.
- **Validate**: tên test bắt đầu bằng AC-ID (cả vitest lẫn Playwright).
- **Depends**: mục "Phụ thuộc" trong IA (story khác, CR đang mở, repo khác).

Chiều ngược (RTM) **sinh ra**, không viết tay:

```bash
# AC-A2-3 được hiện thực và kiểm ở đâu?
rg -n "AC-A2-3" ../omnigem-web ../omnigem-api ../gem-digital-center-hub
# AC nào của US-A2 chưa có test? (so danh sách AC trong story với tên test)
rg -o "AC-A2-[0-9]+" story.md | sort -u > want; rg -o "AC-A2-[0-9]+" -g '*.test.*' -g '*.spec.*' | cut -d: -f2 | sort -u > have; comm -23 want have
```

### 3.3 Sơ đồ chuỗi trace (Mermaid, render trên GitHub)

```mermaid
flowchart LR
  BR07["BR-07<br/>Ngưỡng giá → 'Liên hệ'"] --> US["US-A2<br/>Lọc /collections"]
  UC02["UC-02"] --> US
  US --> AC3["AC-A2-3<br/>Query lỗi → rỗng"]
  AC3 -. satisfy .-> C1["api: products-query.dto.ts<br/>toCollectionFilter"]
  AC3 -. satisfy .-> C2["web: useFilter.ts<br/>useFilter"]
  AC3 -. validate .-> T1["products-query.dto.spec.ts<br/>'AC-A2-3: …'"]
  ADR2["ADR-002"] --> BR07
```

Mermaid còn có `requirementDiagram` theo SysML v1.6 với quan hệ `derives / satisfies / verifies /
traces` ([Mermaid docs](https://mermaid.js.org/syntax/requirementDiagram.html)) — đúng ngữ nghĩa
hơn, nhưng **[Opinion]** flowchart dễ đọc hơn cho người không kỹ thuật; chỉ dùng requirementDiagram
khi cần thể hiện rủi ro/verify method.

---

## 4. Template Impact Analysis (IA) — một story, ≤ ~60 dòng

> File: cạnh story, tên `IA-<story>.md`. Người viết: dev/AI soạn nháp từ mục 5; **người ký: tech lead +
> PO**. Dòng không áp dụng ghi `—` (đã kiểm, không ảnh hưởng) — khác với để trống (chưa kiểm).

```markdown
# IA-A5 — <tên story>          Story: US-A5 · Nguồn: BR-xx, UC-xx · Ngày: 2026-12-09 · Trạng thái: Draft|Signed

## 1. Thay đổi một câu
<Ai> sẽ <làm được gì> mà hôm nay <chưa làm được / làm khác>.

## 2. As-is → To-be → Gap
| # | As-is (quan sát từ code, link F-*) | To-be (theo AC) | Gap = việc phải làm |
|---|---|---|---|

## 3. Starting Impact Set (biết chắc)
- F-… · route … · symbol …

## 4. Bảng phần tử bị ảnh hưởng (Candidate Impact Set)
| Khu vực | Phần tử | C/M/D/— | Vị trí `repo:path:symbol` | Cách xác định | Rủi ro | Kiểm bằng |
|---|---|---|---|---|---|---|
| Feature có sẵn | F-… | | | | | |
| Màn hình / route | | | web:app/… | | | |
| Component / state | | | web:components/… | | | |
| API endpoint | | | api:…controller.ts:Class.method | | | |
| DTO / contract (API ⇄ Zod) | | | api:…dto.ts · web:lib/schemas/… | | | |
| DB table / migration / index | | | api:prisma/schema.prisma:Model | | | |
| Seed / fixtures | | | api:prisma/seed.ts · web:lib/content/__fixtures__ | | | |
| Role / permission (RBAC, admin) | | | | | | |
| Config động (SiteConfig, env) | | | web:lib/config/… | | | |
| Analytics event | EV-… | | | | | |
| SEO (meta, sitemap, JSON-LD, canonical) | | | web:app/sitemap.ts · web:components/seo/… | | | |
| NFR (CWV, cache/ISR, chi phí) | NFR-… | | | | | |
| Repo/hệ khác (api, admin, Cloudinary, Messenger) | | | | | | |
| Tài liệu phải cập nhật | F-…, INDEX, glossary | | hub:… | | | |

## 5. CRUD delta (chỉ entity bị chạm)
| Entity | Trước | Sau | Use case/role chạm |
|---|---|---|---|

## 6. Xung đột & phụ thuộc
- Requirement/AC baseline xung đột: … · CR/story đang mở xung đột: …
- Không backward compatible với: … (client cũ, URL đã index, dữ liệu cũ)

## 7. Regression scope
- Tự động: `npx vitest related <files ở mục 4>` · e2e: `e2e/<route>.spec.ts`
- Theo nghiệp vụ: test mang AC-ID của F-… bị ảnh hưởng: `rg -l "AC-A2-" -g '*.test.*'`
- Thủ công (không test được trong jsdom): …

## 8. Câu hỏi mở / giả định  (mỗi dòng có người trả lời)
## 9. Ký duyệt   Tech lead: ☐   PO: ☐
## 10. Sau merge (điền ở PR hub gate)
- AIS = `git diff --name-only`; DIS (đổi mà không dự đoán): … → đã ghi vào F-… "Lệch so với dự định"
```

**Cột "Cách xác định"** là chỗ chống bịa: mỗi dòng phải nói *bằng chứng* — `rg "priceVnd"`, "LSP
find-references trên `productSummarySchema`", "F-collections-filter §Tham chiếu code", "đọc
`schema.prisma`". AI không được điền dòng không có bằng chứng.

### 4.1 Ví dụ điền (minh hoạ — story giả định "lọc theo loại đá `jadeType` trên /collections")

| Khu vực | Phần tử | C/M/D | Vị trí | Cách xác định | Rủi ro | Kiểm bằng |
|---|---|---|---|---|---|---|
| Feature | F-collections-filter | M | hub:omni-web/features/F-collections-filter.md | INDEX cột Code của US-A2 | Giao 3 bộ lọc thành 4 | AC mới + test `useFilter` trực tiếp |
| Logic lọc | `useFilter` | M | web:components/collections/useFilter.ts:useFilter | đọc file; AGENTS.md "pure logic tested directly" | Thứ tự/giao tập sai | unit: rỗng ∩ khác rỗng, key lạ |
| Mô tả bộ lọc | `describeFilter` | M | web:components/collections/describeFilter.ts | `rg describeFilter` | Chip/empty-state sai chữ | unit |
| UI | chip lọc mới | C | web:components/collections/ (cạnh `MenhFilter.tsx`) | cấu trúc thư mục | a11y listbox | RTL test, regex name |
| Route | `/collections` searchParams | M | web:app/(marketing)/collections/page.tsx | đọc page | URL cũ đã index | page.test + e2e |
| API | `GET /public/products` | M | api:…/products/controllers/products.public.controller.ts:ProductsPublicController | `@Controller('public/products')` | fail-open khi query lỗi | spec "AC-…: query lỗi → rỗng" |
| DTO/contract | query DTO + `productSummarySchema` | M/— | api:…/dto/products-query.dto.ts · web:lib/schemas/product.ts:productSummaryMatchesContract | contract-dto trong INDEX | lệch API⇄Zod | type-check `Exact<>` |
| DB | `Product.jadeType`, index | M? | api:prisma/schema.prisma:Product | `@@index([collectionId, published])` chưa có jadeType | full scan | EXPLAIN trên seed |
| SEO | sitemap, canonical | — | web:app/sitemap.ts | filter không tạo URL index | — | — |
| Analytics | EV-filter_applied | M | tracking plan | UC-21 | thiếu thuộc tính | — |
| Docs | F-collections-filter, glossary "loại đá" | M | hub · web:docs/glossary.md | | | review PR hub |

### 4.2 Data lineage một field (khi story đụng field)

```mermaid
flowchart LR
  P["api: schema.prisma<br/>Product.priceVnd Int?"] --> M["api: products.mapper.ts"]
  M --> D["api: ProductSummaryDto.priceVnd"]
  D --> Z["web: lib/schemas/product.ts<br/>productSummarySchema"]
  Z --> S["web: lib/content/product-sort.ts"]
  Z --> F["web: lib/content/collection-filter.ts"]
  Z --> X["web: lib/utils/formatters.ts"]
  X --> UI["ProductCard (giá / 'Liên hệ')"]
  CFG["SiteConfig ngưỡng (ADR-002)"] --> UI
```

Sinh nháp bằng `rg -l priceVnd` ở hai repo; người duyệt chỉ cần xác nhận mũi tên. Mũi tên từ
`SiteConfig` là loại phụ thuộc **phi-import** mà `vitest related` không thấy — phải ghi tay (đúng cảnh
báo của Hammant).

---

## 5. Living system catalog — 3 bảng nhỏ trong hub

**[Opinion]** Không thêm tài liệu lớn; thêm 3 bảng, mỗi bảng ≤ 1 màn hình, cập nhật ở hub gate:

**(a) CRUD matrix** `omni-web/catalog/crud.md` — entity × use case (thêm cột role khi có RBAC admin):

| Entity \ UC | UC-01 Home | UC-02 Lọc | UC-03 Chi tiết | UC-17 Quản lý catalog | UC-21 Analytics |
|---|---|---|---|---|---|
| Product | R | R | R | CRUD | — |
| Collection | — | R | R | CRUD | — |
| SiteConfig | R | R | R | U | — |

Đọc theo hàng = "đổi bảng này thì UC nào phải test lại"; theo cột = "UC này cần bảng nào".
Kiểm kinh điển: hàng nào thiếu C hoặc D → ai tạo/xoá dữ liệu này? (ở đây: chỉ admin — UC-17).

**(b) Interface catalog** `omni-web/catalog/interfaces.md`:

| Endpoint | DTO (api) | Schema (web) | Consumer | Cache/ISR | Feature |
|---|---|---|---|---|---|
| `GET /public/products` | ProductsResponseDto | productsResponseSchema | /collections | ISR | F-collections-filter |
| `GET /public/products/featured` | FeaturedProductsResponseDto | featuredProductsResponseSchema | Home | ISR | F-home |

**(c) Feature map** = `INDEX.md` mục "Tính năng (hiện trạng)" (đã có chỗ). Thêm 1 sơ đồ C4
System Context (Simon Brown, [c4model.com](https://c4model.com)) cho các hệ ngoài: web, api, admin,
Cloudinary, Messenger, analytics — trả lời nhanh dòng "Repo/hệ khác" của IA.

---

## 6. Change control nhẹ cho team nhỏ

### 6.1 Khi nào cần CR (sửa baseline) vs story mới

- Đổi **ý nghĩa** một AC/BR đã chốt hoặc đã ship → **CR** (append-only amendment vào tài liệu dự định).
- Thêm hành vi mới không mâu thuẫn baseline → **story mới** (có IA riêng).
- Code lệch intent nhưng giữ nguyên code → ghi "Lệch so với dự định" trong F-*, mở CR nếu muốn hợp thức hoá.

### 6.2 Template CR (≤ 20 dòng)

```markdown
# CR-012 — <tiêu đề>        Ngày: 2026-12-09 · Người đề xuất: … · Trạng thái: Submitted|Evaluated|Approved|Rejected|Deferred|Done
Thay đổi: <AC-A2-3> từ "…" thành "…"
Lý do (pre-RS): <ai cần, vì sao, bằng chứng>
Hậu quả nếu không làm: …
Impact: link IA-… (hoặc 3 dòng nếu nhỏ) · Effort: S/M/L
Quyết định: <PO/tech lead>, <ngày> — approve | reject | defer | cần thêm thông tin   (BABOK 5.4)
Tài liệu đã thêm amendment: US-A2 §Sửa đổi, F-collections-filter
```

### 6.3 Amendment trong tài liệu dự định

```markdown
## Sửa đổi
| Ngày | CR | Thay đổi | Người duyệt |
|---|---|---|---|
| 2026-12-09 | CR-012 | AC-A2-3: ~~trả 400~~ → trả danh sách rỗng (fail closed) | PO |
```

### 6.4 Vòng đời

```mermaid
stateDiagram-v2
  [*] --> Submitted
  Submitted --> Evaluated: viết IA
  Evaluated --> Approved
  Evaluated --> Rejected
  Evaluated --> Deferred
  Approved --> Done: PR merge + hub gate (F-* cập nhật, amendment ghi)
  Done --> [*]
```

---

## 7. AI agent dùng scheme này để tìm code cần kiểm

**[Opinion]** Thuật toán cho bước "research" hiện có (intent vs code), chạy được chỉ với `rg`, LSP,
git — không cần vector DB:

1. **Parse ID** từ story: `US-`, `AC-`, `BR-`, `UC-`, `NFR-`, `ADR-`.
2. **Tra INDEX.md** lấy cột Code + các `F-*` liên quan → đọc mục "Tham chiếu code" → **SIS**.
3. **Mở rộng**: với mỗi symbol trong SIS, LSP *find references* (1–2 bậc); `rg` theo ID; `rg` theo
   tên field/entity trong cả 2 repo (lineage); tra CRUD matrix theo entity; interface catalog theo endpoint.
4. **Kiểm `verified-at`**: nếu `git log <sha>..HEAD -- <paths>` có commit → feature doc có thể đã cũ,
   đánh dấu "cần xác minh" thay vì tin.
5. **Điền IA** — mỗi dòng bắt buộc có "Cách xác định"; dòng không bằng chứng → đưa vào "Câu hỏi mở".
6. **Regression**: `vitest related` trên file CIS ∪ test theo AC-ID của F-* ∪ e2e theo route.
7. **Người ký IA** (tech lead + PO) → AI mới code + unit test, đặt tên test theo AC-ID.
8. **Sau PR**: AIS từ `git diff`; DIS = AIS − CIS → hub-scribe cập nhật F-* và ghi bài học.

```mermaid
flowchart TD
  S[Story + AC] --> I[INDEX.md + F-*.md] --> SIS[SIS]
  SIS --> X["LSP refs · rg ID/field · CRUD · interfaces"] --> CIS[IA nháp = CIS]
  CIS --> H{Tech lead + PO ký?}
  H -- chưa --> Q[Câu hỏi mở] --> CIS
  H -- rồi --> C[AI code + test 'AC-…'] --> PR[PR] --> A["AIS = git diff"]
  A --> D["DIS = AIS − CIS"] --> F[Cập nhật F-* / bài học] --> I
```

---

## 8. Chống ceremony & giới hạn của Mermaid

- IA chỉ cho story chạm ≥ 2 khu vực hoặc chạm DB/contract/SEO; story 1 file → 3 dòng trong PR là đủ.
  Không viết RTM tay, không trace mọi dòng code (Wiegers: trace chọn lọc). IA chỉ chứa *cái bị ảnh
  hưởng*, không lặp *cái phải xây*. Catalog (CRUD, interfaces) cập nhật ở hub gate, không gieo hàng loạt.
- Ma trận lớn (CRUD > ~10 cột, RTM đầy đủ) → bảng Markdown/CSV (GitHub render CSV thành bảng), không vẽ.
  Dependency graph thật → sinh bằng `dependency-cruiser`/`madge`, không vẽ tay. C4 nhiều cấp hoặc wireframe
  màn hình bị ảnh hưởng → draw.io/Excalidraw lưu `.drawio.svg`/`.excalidraw.svg` (vẫn hiển thị trên
  GitHub). PlantUML chỉ khi cần UML đầy đủ mà Mermaid thiếu — GitHub không render PlantUML trực tiếp.

## 9. Nguồn

Sách/chuẩn (không bản mở): Wiegers & Beatty, *Software Requirements* 3e (2013) ch. 27–29 · IIBA *BABOK v3*
(2015) ch. 5–6, 10.24 · ISO/IEC/IEEE 29148:2011/2018 · CMMI-DEV v1.3 REQM SP 1.4 · Adzic, *Specification by
Example* (2011) · Robertson, *Mastering the Requirements Process*.

- Bohner & Arnold 1996 — https://www.wiley-vch.de/de/fachgebiete/computer-und-informatik/software-change-impact-analysis-978-0-8186-7384-9 ; tập SIS/CIS/AIS — https://rakib3004.github.io/Tech-Edu-Assistant/doc/Pdf4/SoftwareMaintenance/Impact-Analysis.pdf
- Wiegers/Jama — https://www.jamasoftware.com/blog/change-impact-analysis/ ; checklist — https://cin.ufpe.br/~sople/testing/epf/RiPLE/guidances/checklists/CR%20Analysis%20Checklist_C31462FA.html
- BABOK 5.1/5.4 tóm tắt — https://open-exam-prep.com/study-guides/cbap/requirements-life-cycle-management/trace-requirements , https://open-exam-prep.com/study-guides/cbap/requirements-life-cycle-management/assess-requirements-changes
- Gotel & Finkelstein 1994 — https://discovery.ucl.ac.uk/749/ · Volere — https://www.cse.chalmers.se/~feldt/courses/reqeng/robertson_on_atomic_requirements_in_volere.pdf
- CRUD matrix — https://condor.depaul.edu/jbernste/is315_CRUDmatrix.htm · Rothermel & Harrold — https://www.cs.purdue.edu/homes/xyzhang/spring07/Papers/p173-rothermel.pdf
- Hammant, TIA — https://martinfowler.com/articles/rise-test-impact-analysis.html · Vitest CLI — https://vitest.dev/guide/cli.html
- Nygard ADR — https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions · Fowler — https://www.martinfowler.com/bliki/ArchitectureDecisionRecord.html
- Mermaid requirementDiagram — https://mermaid.js.org/syntax/requirementDiagram.html · C4 — https://c4model.com
