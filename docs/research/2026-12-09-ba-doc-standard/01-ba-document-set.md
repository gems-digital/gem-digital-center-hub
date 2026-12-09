# 01 — Bộ tài liệu BA cổ điển & vòng đời (track: classic BA document set)

> Mục đích: hiểu BA lão luyện (trước AI) đã làm ra những tài liệu gì, ở giai đoạn nào, cho ai đọc,
> và khi nào thì thừa — để rút ra **bộ tối thiểu** cho một feature của Omni Gem.
> Ký hiệu: **[Classic]** = thực hành chuẩn có trong BABOK / Wiegers / ISO / Cockburn;
> **[Opinion]** = quan điểm của một tác giả/công ty hoặc khuyến nghị của bản nghiên cứu này.

---

## 0. TL;DR

1. BA cổ điển không viết "nhiều tài liệu" — họ viết **3 tầng yêu cầu** (business → user → functional) cộng
   **4 loại thông tin đi kèm** (business rules, data, external interfaces, quality attributes) [Classic, Wiegers & Beatty, *Software Requirements* 3rd ed., ch.1].
   Mỗi tài liệu chỉ là một cách "đóng gói" các tầng đó.
2. Agile không bỏ các tầng này; nó **đổi hình thức**: Vision&Scope → one-pager; SRS → story + acceptance
   criteria + examples; RTM → link story ↔ test ↔ code; baseline → PR được merge [Classic agile, Wiegers ch.20; Adzic 2011].
3. Thứ BA giỏi **không bao giờ bỏ** dù team nhỏ: scope in/out, business rules có ID, examples/acceptance
   criteria, **impact analysis**, glossary/data dictionary sống, và một chữ ký "chốt" của người có quyền.
4. Đề xuất cho Omni Gem [Opinion]: mỗi feature = **1 Feature Brief (≤ 2 trang) + ≤ 3 diagram**; toàn hệ thống =
   **living docs** (feature catalog as-built, business rules catalog, glossary/data dictionary, context/C4, ADR).

---

## 1. Khung tham chiếu (để biết tài liệu nào map vào đâu)

### 1.1 Wiegers — 3 tầng yêu cầu + thông tin đi kèm [Classic]

| Tầng | Câu hỏi | Tài liệu cổ điển chứa nó |
|---|---|---|
| Business requirements | *Vì sao* làm? Lợi ích đo được? | Vision & Scope, Business Case, BRD |
| User requirements | Người dùng *cần làm được gì*? | Use case spec, user stories, scenarios |
| Functional requirements | Hệ thống *phải hành xử thế nào*? | SRS / FRD |
| Business rules | Chính sách/luật độc lập với phần mềm | Business rules catalog |
| Quality attributes / constraints | Nhanh, an toàn, SEO, chi phí… | NFR section trong SRS |
| Data & interfaces | Dữ liệu gì, nói chuyện với hệ nào | Data dictionary, interface spec |

Nguồn: Wiegers & Beatty, *Software Requirements* 3rd ed. (Microsoft Press, 2013), ch.1 "The essential software requirement".

### 1.2 BABOK v3 — 6 Knowledge Areas [Classic]

IIBA BABOK Guide v3 có 6 KA và 50 techniques ([IIBA](https://www.iiba.org/career-resources/a-business-analysis-professionals-foundation-for-success/babok/)):

| KA | Task tiêu biểu | Artifact cổ điển sinh ra |
|---|---|---|
| Business Analysis Planning & Monitoring | Plan BA approach, governance | BA plan, RACI, change-control approach |
| Elicitation & Collaboration | Prepare/conduct/confirm elicitation | Interview/workshop notes |
| Requirements Life Cycle Management | Trace, Maintain, Prioritize, **Assess Requirements Changes**, Approve | RTM, change log, sign-off, baseline |
| Strategy Analysis | Analyze Current State, Define Future State, Assess Risks, Define Change Strategy | Problem statement, business case, as-is/to-be, gap analysis |
| Requirements Analysis & Design Definition (RADD) | Specify & Model, Verify, Validate, Define Requirements Architecture, Define Design Options | SRS, use cases, models, solution options |
| Solution Evaluation | Measure performance, recommend actions | UAT results, KPI review |

BABOK phân loại yêu cầu: **business / stakeholder / solution (functional + non-functional) / transition** — "transition requirements"
chính là chỗ migration, data conversion, training nằm [Classic, BABOK v3 §2.3].

### 1.3 ISO/IEC/IEEE 29148:2018 — chỉ cần biết ngắn [Classic]

- Thay IEEE 830 (2011). Định nghĩa 4 *information items*: **BRS** (business), **StRS** (stakeholder), **SyRS** (system), **SRS** (software)
  ([iTeh preview](https://standards.iteh.ai/catalog/standards/iso/8cf2bc2b-8b5e-4907-a82a-d1c5676c9e85/iso-iec-ieee-29148-2018)).
- Đặc tính một requirement tốt: *necessary, appropriate, unambiguous, complete, singular, feasible, verifiable, correct, conforming*;
  của cả bộ: *complete, consistent, feasible, comprehensible, able to be validated*.
- Ý nghĩa thực tế cho team nhỏ: dùng **danh sách đặc tính** làm checklist review AC, **không** dùng outline 29148 làm template (quá nặng).

---

## 2. Bộ tài liệu cổ điển theo giai đoạn

### 2.1 Giai đoạn Ý tưởng / Business need

| Tài liệu | Mục đích | Người đọc | Section điển hình | Thừa khi | BABOK technique |
|---|---|---|---|---|---|
| **Problem statement** | Một câu "vấn đề X ảnh hưởng Y, hậu quả Z, giải pháp tốt sẽ W" | Mọi người | 4 ý trên | Không bao giờ thừa (3–5 dòng) | Root Cause Analysis |
| **Business case** | Xin tiền/ưu tiên: lợi ích vs chi phí, option, rủi ro | Sponsor | Need, options, cost/benefit, risk, recommendation | Feature nhỏ, chi phí < vài ngày công | Business Cases, Financial Analysis |
| **Vision & Scope** (Wiegers) | Chốt *vì sao* và *biên* của dự án/release | Sponsor, PO, team lead | xem template dưới | Feature con trong một release đã có V&S | Scope Modelling, Business Model Canvas |
| **Stakeholder map** | Ai bị ảnh hưởng/có quyền quyết | BA, PM | List, power/interest grid, RACI | Team ≤ 5, 1 người quyết | Stakeholder List, Map, or Personas |
| **BRD** | Tổng hợp business requirements toàn dự án | Business owner | Objectives, scope, stakeholders, high-level reqs, constraints | Gần như luôn thừa ở agile — trùng V&S | (đóng gói nhiều technique) |

**Wiegers Vision & Scope template (3rd ed., ch.5)** [Classic] — mẫu gốc ([KU copy](https://people.eecs.ku.edu/~saiedian/812/Project/Wiegers-Resources/Chapter%205/Vision%20and%20Scope%20Template.docx)):

```
1. Business requirements
   1.1 Background  1.2 Business opportunity  1.3 Business objectives
   1.4 Success metrics  1.5 Vision statement  1.6 Business risks
   1.7 Business assumptions & dependencies
2. Scope and limitations
   2.1 Major features  2.2 Scope of initial release
   2.3 Scope of subsequent releases  2.4 Limitations and exclusions
3. Business context
   3.1 Stakeholder profiles  3.2 Project priorities  3.3 Deployment considerations
```

Wiegers đi kèm các **scope representation techniques**: context diagram, ecosystem map, feature tree, event list (ch.5).
Hai cái đáng giữ nhất cho team nhỏ: **context diagram** (hệ thống nói chuyện với ai) và **feature tree**.

```mermaid
flowchart LR
  KH([Khách xem web]) -->|duyệt, lọc, xem SP| WEB[omnigem-web]
  WEB -->|REST, Zod-validated DTO| API[omnigem-api]
  ADM([Nhân viên CMS/CRM]) -->|CRUD sản phẩm, SiteConfig| RA[React-Admin] --> API
  API --> DB[(PostgreSQL / Prisma)]
  WEB -->|deep link| MSG([Facebook Messenger])
```

### 2.2 Giai đoạn Phân tích (Analysis)

| Tài liệu | Mục đích | Người đọc | Section điển hình | Thừa khi | BABOK technique |
|---|---|---|---|---|---|
| **SRS / FRD** | Đặc tả đầy đủ hành vi hệ thống | Dev, QA | xem Wiegers SRS dưới | Agile có story+AC tốt; chỉ giữ phần *system features* dạng feature doc | Non-Functional Req. Analysis, Functional Decomposition |
| **Use case spec** (Cockburn) | Mô tả tương tác actor–system để đạt mục tiêu, gồm nhánh lỗi | Dev, QA, business | xem template dưới | Feature CRUD đơn giản; dùng "casual" thay "fully dressed" | Use Cases and Scenarios |
| **Business rules catalog** | Luật nghiệp vụ có ID, tái sử dụng qua feature | Business, dev, QA | ID, rule, type, static/dynamic, source | **Không bao giờ thừa** — là living doc hệ thống | Business Rules Analysis, Decision Modelling |
| **Data dictionary** | Nghĩa, kiểu, độ dài, giá trị hợp lệ của mỗi data element | Dev, QA, business | Element, meaning, composition, type, allowed values | Khi schema đã tự mô tả + glossary đủ | Data Dictionary, Data Modelling, Glossary |
| **Process model as-is/to-be** | Quy trình nghiệp vụ hiện tại vs tương lai | Business, BA | Swimlane/BPMN, pain points | Feature không đổi quy trình người làm | Process Modelling, Process Analysis |
| **Gap analysis** | Khác biệt as-is ↔ to-be → danh sách việc | BA, PM | Capability, as-is, to-be, gap, action | Greenfield | Business Capability Analysis |
| **Impact analysis** | Thay đổi này đụng vào cái gì đang có | Dev lead, QA, PO | xem §3 | **Không thừa** khi sửa hệ thống đang chạy | (RLCM: Assess Requirements Changes) |

**Wiegers SRS template (3rd ed., ch.10)** [Classic] — biết để chọn lọc, không để điền hết:

```
1 Introduction (purpose, conventions, project scope, references)
2 Overall description (product perspective, user classes, operating environment,
  design & implementation constraints, assumptions & dependencies)
3 System features  → 3.x Feature: description, functional requirements   ← phần đáng giữ
4 Data requirements (logical data model, data dictionary, reports, integrity/retention)
5 External interface requirements (UI, software, hardware, communications)
6 Quality attributes (usability, performance, security, safety, …)
7 Internationalization & localization   8 Other requirements
Appendix A Glossary  ·  Appendix B Analysis models
```

Bài học: phần **3.x Feature** chính là "feature doc" của agile; phần 4 (data dictionary), 6 (NFR), Appendix A (glossary)
là **system-level** — viết một lần, sống mãi, không lặp lại theo từng feature.

**Cockburn fully dressed use case** [Classic] ([template gốc](https://cs.otago.ac.nz/coursework/cosc461/uctempla.htm), *Writing Effective Use Cases*, 2001):
Title (active-verb goal), Primary actor, Scope, Level, Stakeholders & interests, Preconditions, Minimal guarantees,
Success guarantees, Trigger, **Main success scenario (3–9 bước)**, **Extensions** (nhánh lỗi/khác, đánh số `3a`, `3b`).
Cockburn cũng có dạng *brief* và *casual* — chính ông khuyên dùng dạng nhẹ khi đủ. Giá trị lớn nhất cho dev/QA là **Extensions**:
đó là nơi BA liệt kê sẵn các edge case mà AI hay bỏ sót.

**Business rules — taxonomy Wiegers (ch.9)** [Classic]: *fact, constraint, action enabler, inference, computation*. Mẫu catalog:

| ID | Rule | Type | Static/Dynamic | Source | Dùng ở feature |
|---|---|---|---|---|---|
| BR-PRICE-01 | Sản phẩm `priceVnd = 0` hiển thị "Liên hệ" thay vì giá | constraint | dynamic | Chủ shop | US-A2, US-A3 |
| BR-FILTER-02 | Lọc nhiều tiêu chí = giao (∩) giữa các nhóm, hợp (∪) trong cùng nhóm | inference | static | PO | US-A2 |

(Ví dụ minh hoạ; giá trị thật phải lấy từ hub.)

### 2.3 Giai đoạn Solution

| Tài liệu | Mục đích | Người đọc | Section điển hình | Thừa khi | BABOK technique |
|---|---|---|---|---|---|
| **Functional spec / Solution design** | "Làm thế nào" ở mức chức năng: option đã chọn, component, flow | Dev, tech lead | Options & lý do, components, sequence, data changes, risks | Thay đổi nằm gọn trong 1 module, pattern có sẵn | Define Design Options, Sequence Diagrams |
| **UI spec / wireframe / screen flow** | Màn hình, trạng thái, điều hướng, copy | Dev FE, QA, business | Screen list, wireframe, field table (label, rule, error), state | UI dùng lại component có sẵn | Prototyping |
| **Interface / API spec** | Hợp đồng giữa hệ: endpoint, payload, lỗi | Dev 2 phía | Endpoint, request/response, error codes, versioning | Khi contract đã là code (DTO → Zod) — chỉ cần link | Interface Analysis |
| **Migration / transition spec** | Dữ liệu cũ → mới, rollout, rollback | Dev, ops | Mapping, cleansing, cut-over, rollback | Không đụng schema/dữ liệu | (transition requirements) |
| **ADR** | Ghi một quyết định kiến trúc và lý do | Dev tương lai | Context, decision, consequences | Quyết định nhỏ, đảo được dễ | Decision Analysis |

Ghi chú: ADR không thuộc BA cổ điển (Michael Nygard, 2011) nhưng thay thế phần "design rationale" của SDD rất gọn [Opinion phổ biến].

### 2.4 Handoff & Verification

| Tài liệu | Mục đích | Bản agile tương đương |
|---|---|---|
| **RTM** (Requirements Traceability Matrix) | Mỗi requirement → design → code → test; dùng cho impact analysis và chứng minh coverage [Classic, BABOK Trace Requirements; Wiegers ch.29] | Story ID ↔ AC ID ↔ tên test ↔ file code ↔ feature doc (ghi trong PR) |
| **Definition of Ready** | Story đủ điều kiện vào sprint | Checklist ngắn — Cohn cảnh báo DoR dễ thành "stage gate" kiểu waterfall, nên là guideline không phải rule ([Mountain Goat](https://mountaingoatsoftware.com/blog/the-dangers-of-a-definition-of-ready)) [Opinion] |
| **Acceptance test cases** | Kịch bản kiểm thử từ requirement | Given/When/Then, Example Mapping |
| **UAT plan & result** | Người dùng thật xác nhận | Demo/preview deploy + checklist của PO |
| **Sign-off** | Người có quyền chấp nhận requirement (BABOK *Approve Requirements*) | Approve PR/issue có tên người |
| **Baseline** | Đóng băng một phiên bản requirement để quản lý thay đổi | Tag/commit của Feature Brief tại thời điểm chốt |
| **Change request + change log** | Mọi thay đổi sau baseline có lý do, impact, quyết định | Issue "CR" + mục *Change log* cuối Feature Brief |

**Volere fit criterion** [Classic] ([Volere template](https://www.cs.uic.edu/~i440/VolereTemplate.pdf)): mỗi requirement phải có
"fit criterion" đo được; *không tìm được fit criterion ⇒ requirement mơ hồ hoặc chưa hiểu*. Đây là tiền thân trực tiếp của acceptance criteria.

---

## 3. Impact Analysis — thực hành chi tiết

### 3.1 Nguồn gốc & quy trình [Classic]

- BABOK v3, KA Requirements Life Cycle Management → task **Assess Requirements Changes**: đánh giá *benefit, cost, impact,
  schedule, urgency, risk*; techniques thường dùng: Business Rules Analysis, Process Modelling, Scope Modelling, Business Capability
  Analysis, Root Cause Analysis ([tóm tắt](https://open-exam-prep.com/study-guides/ecba/change/impact-analysis)). Mức trang trọng tuỳ "BA approach": adaptive (agile) thì nhẹ hơn plan-driven.
- Wiegers & Beatty ch.28 "Change happens" đưa **2 checklist** + 1 report template: (a) *implications of the proposed change*,
  (b) *software elements possibly affected* — dựa trên traceability (ch.29). Bản licensed cũng đăng trên Jama Software blog
  ([Jama — Wiegers tag](https://www.jamasoftware.com/blog/tag/karl-wiegers)).
- Quy trình 6 bước: xác định thay đổi → **trace** quan hệ → liệt kê vùng bị ảnh hưởng → ước lượng → quyết định (approve/reject/defer) → thông báo.

### 3.2 Checklist câu hỏi (phỏng theo Wiegers ch.28, Việt hoá) [Classic]

**Hệ quả (implications):**
- Có requirement/business rule hiện hành nào **mâu thuẫn**? Có thay đổi khác đang chờ xung đột?
- Không làm thì hậu quả nghiệp vụ/kỹ thuật là gì?
- Tác dụng phụ bất lợi lên feature khác? Ảnh hưởng performance / SEO / chi phí (NFR)?
- Khả thi trong ràng buộc kỹ thuật hiện có? Cần tool/thư viện mới?
- Đổi thứ tự/phụ thuộc của các story khác? Bỏ phí phần việc đã làm?

**Phần tử có thể bị ảnh hưởng (affected elements):**
UI (màn hình, component, copy) · report/export · database (bảng, cột, migration, seed) · interface ngoài (API, webhook, 3rd party) ·
source code (tạo/sửa/xoá) · build/config · test case cần sửa/xoá/thêm · tài liệu người dùng/đào tạo · quyền/role · dữ liệu hiện có.

### 3.3 Template Impact Analysis cho một feature (Omni Gem hoá) [Opinion — dựa trên checklist trên]

```markdown
## Impact analysis — <US-ID> <tên feature>
Baseline so sánh: main@<sha>  ·  Người phân tích: <tên>  ·  Ngày: <yyyy-mm-dd>

| Hạng mục | Đụng? | Cụ thể (path / ID) | Loại thay đổi | Rủi ro | Cách kiểm |
|---|---|---|---|---|---|
| Feature đang chạy (as-built) | Có | omni-web/features/collections.md | sửa hành vi lọc | TB | test useFilter |
| Business rules | Có | BR-FILTER-02 | sửa | Cao | example table §AC |
| Route/page web | Có | web:app/(marketing)/collections | sửa | Thấp | e2e/RTL |
| API endpoint / DTO ↔ Zod | Có | api:src/modules/content/catalog/products/dto | thêm field | TB | contract fixture |
| Prisma schema / migration / dữ liệu cũ | Không | — | — | — | — |
| CMS/CRM (React-Admin resource) | Có | products edit form | thêm input | Thấp | manual |
| Role / quyền (RBAC) | Không | | | | |
| Cache / SEO (ISR, sitemap, metadata) | Có | revalidate tag `products` | — | TB | build log |
| Config động (SiteConfig) | Không | | | | |
| Analytics / tracking | ? | | | | hỏi PO |
| Test & fixture hiện có | Có | lib/content/__fixtures__ | cập nhật | Thấp | CI |
| NFR (CWV, chi phí) | Không | NFR-1, NFR-6 | | | |

Câu hỏi mở: …    Quyết định: approve / defer / reject — bởi <tên>
```

Diagram đi kèm (một ảnh thay vạn chữ — **"blast radius"**):

```mermaid
flowchart LR
  F[US-A5 Lọc theo khoảng giá]:::new
  F --> R1[BR-FILTER-02 giao/hợp]:::chg
  F --> W1[web: collections page]:::chg
  F --> A1[api: products DTO + query]:::chg
  A1 --> Z[web: Zod schema + fixtures]:::chg
  F -.không đụng.-> P[(Prisma schema)]:::same
  W1 --> S[SEO: ISR revalidate]:::risk
  classDef new fill:#cde,stroke:#036
  classDef chg fill:#ffe9b3,stroke:#a60
  classDef risk fill:#f9c0c0,stroke:#a00
  classDef same fill:#eee,stroke:#999,stroke-dasharray:3 3
```

Điều kiện để impact analysis rẻ: phải có **traceability tối thiểu** — mỗi feature doc as-built liệt kê path code & BR-ID nó dùng;
mỗi BR liệt kê feature dùng nó. Hub Omni Gem đã có cột `Code` trong INDEX — đó chính là RTM rút gọn.

---

## 4. Agile đã "làm gọn" bộ tài liệu thế nào

| Cổ điển | Agile thay bằng | Nguồn | Loại |
|---|---|---|---|
| Vision & Scope / BRD | Product/feature one-pager; Shape Up **pitch** (Problem, Appetite, Solution, Rabbit holes, No-gos) | [Basecamp Shape Up ch.6](https://basecamp.com/shapeup/1.5-chapter-06); [Atlassian PRD](https://www.atlassian.com/agile/product-management/requirements) | Opinion có ảnh hưởng lớn |
| Feature tree / scope | **User Story Map** (backbone, walking skeleton, release slices) | Jeff Patton, *User Story Mapping* (O'Reilly 2014) | Classic agile |
| SRS functional reqs | User story = **Card, Conversation, Confirmation** (Ron Jeffries); INVEST (Bill Wake 2003) | Cohn, *User Stories Applied* (2004) | Classic agile |
| Use case extensions | **Example Mapping**: story → rules → examples → questions, ≤ 30 phút | [Cucumber — Matt Wynne](https://cucumber.io/blog/example-mapping-introduction) | Classic agile (BDD) |
| Acceptance test plan | **Specification by Example**: examples là spec *và* test; bộ spec tự động = **living documentation** | Adzic, *Specification by Example* (Manning 2011) ([Manning](https://www.manning.com/books/specification-by-example)) | Classic agile |
| RTM | Link story ↔ PR ↔ test; living doc sinh từ code/test | Martraire, *Living Documentation* (2019) | Opinion |
| Design doc dày | ADR + diagram "sketch" ở mức cần thiết | Fowler, [*The Almighty Thud*](https://martinfowler.com/distributedComputing/thud.html) (1997); [C4 model](https://c4model.com) | Opinion có ảnh hưởng lớn |
| Change control board | Backlog re-prioritization; CR nhẹ khi đã baseline | Wiegers ch.20 & ch.28 | Classic |

Fowler (*Almighty Thud*): tài liệu có giá trị khi **ngắn, chọn lọc**, nêu cái quan trọng và *vì sao*; độ dày tỉ lệ nghịch với số người đọc nó.
Adzic: chỉ ra 7 pattern — derive scope from goals, specify collaboratively, illustrate using examples, refine the spec, automate validation
without changing the spec, validate frequently, **evolve a documentation system**. Pattern cuối = tách *feature-level* (tạm thời) và
*system-level* (sống), đúng điều Omni Gem cần.

**Ví dụ minh hoạ Example Mapping thành AC (dạng bảng để dev & AI sinh unit test trực tiếp):**

```markdown
Rule BR-FILTER-02: trong cùng nhóm là OR, giữa các nhóm là AND
| # | category chọn | mệnh chọn | Kỳ vọng                          |
|---|---------------|-----------|----------------------------------|
| 1 | []            | []        | tất cả sản phẩm                  |
| 2 | [vòng]        | []        | chỉ vòng                         |
| 3 | [vòng, nhẫn]  | [Mộc]     | (vòng ∪ nhẫn) ∩ Mộc              |
| 4 | [vòng]        | [mệnh-lạ] | rỗng, không lỗi                  |
Q? Sắp xếp kết quả có giữ thứ tự gốc không? → PO trả lời trước khi code
```

---

## 5. Bộ TỐI THIỂU một BA lão luyện giữ cho MỘT feature (team agile nhỏ)

Tổng hợp từ Wiegers ch.20 ("agile projects": vẫn cần đủ các loại thông tin, chỉ đổi thời điểm & hình thức), Adzic, Patton, Cohn
[Opinion — nhưng mọi mục đều có gốc Classic ở cột phải].

| # | Mục (trong 1 file Feature Brief) | Trả lời câu hỏi | Gốc cổ điển |
|---|---|---|---|
| 1 | Problem & goal (3–5 dòng) + success metric | Vì sao làm | Problem statement, V&S §1 |
| 2 | Scope **In / Out (No-gos)** | Biên ở đâu | V&S §2.4, Shape Up |
| 3 | Actors & user flow (1 diagram) | Ai làm gì, theo thứ tự nào | Use case MSS, screen flow |
| 4 | Business rules dùng/sửa (link BR-ID) | Luật nào chi phối | BR catalog |
| 5 | Acceptance criteria + bảng examples, gồm edge/error | Thế nào là xong & đúng | Fit criterion, use case extensions, SbE |
| 6 | **Impact analysis** (bảng §3.3 + blast-radius diagram) | Đụng gì trong code & feature có sẵn | BABOK Assess Changes, Wiegers ch.28 |
| 7 | Data / contract changes (field, DTO, migration) | Dữ liệu & interface đổi gì | Data dictionary, interface spec, transition reqs |
| 8 | NFR áp dụng (link NFR-ID) + open questions | Ràng buộc & điều chưa rõ | SRS §6, Volere |
| 9 | Sign-off (tên, ngày, commit) + change log | Ai chốt, chốt bản nào | Approve Requirements, baseline, CR log |

**Không** giữ ở mức feature (chuyển lên system-level hoặc bỏ): BRD, business case (trừ feature tốn > 1 sprint), stakeholder map,
SRS đầy đủ, use case fully dressed riêng, HLD riêng, task breakdown chi tiết (thuộc plan của dev/AI, không phải doc cho người đọc).

**Diagram budget**: ≤ 3/feature, mỗi cái trả lời đúng 1 câu hỏi:

| Câu hỏi | Diagram | Mermaid |
|---|---|---|
| Người dùng đi qua màn nào? | Screen/user flow | `flowchart` |
| Ai gọi ai, theo thứ tự? (≥ 2 hệ) | Sequence | `sequenceDiagram` |
| Đối tượng có vòng đời/trạng thái? | State | `stateDiagram-v2` |
| Dữ liệu đổi gì? | ER (chỉ phần đổi) | `erDiagram` |
| Đụng gì đang có? | Blast radius | `flowchart` + classDef |

### 5.1 Mini template Feature Brief [Opinion]

```markdown
# <US-ID> — <tên feature, động từ + đối tượng>
Status: draft | review | **signed-off @<commit>** | superseded   ·  Owner: <PO>  ·  Analyst: <BA/dev>

## 1. Vì sao  (problem → goal → metric)
## 2. Phạm vi   In: …   Out / No-gos: …
## 3. Luồng chính   (1 diagram + 3–9 bước; nhánh lỗi đánh 3a, 3b)
## 4. Business rules   BR-xxx (link catalog), mới: BR-yyy (đề xuất)
## 5. Acceptance criteria & examples   (bảng; mỗi dòng → ≥ 1 unit/integration test)
## 6. Impact analysis   (bảng §3.3 + blast radius)
## 7. Dữ liệu & contract   (field mới, DTO/Zod, migration, dữ liệu cũ)
## 8. NFR & câu hỏi mở
## 9. Sign-off & change log   | ngày | thay đổi | lý do | người duyệt |
```

Mục tiêu độ dài: 80–150 dòng. Nếu vượt → feature quá to, **cắt story** (Patton: slice), đừng viết dài thêm.

---

## 6. Feature-level vs System-level (living) docs

Nguyên tắc cổ điển: requirement **feature-level** là *intent* có ngày, được baseline rồi đóng băng; tài liệu **system-level**
(glossary, data dictionary, BR catalog, interface/context) được *maintain* liên tục — BABOK gọi là *Maintain Requirements* cho
"requirements reuse" [Classic, BABOK RLCM; Wiegers ch.18 "Requirements reuse"]. Adzic/Martraire gọi tầng sau là *living documentation*.

| | Feature-level (intent) | System-level (living, as-built) |
|---|---|---|
| Ví dụ | Feature Brief US-A5, CR-012 | Feature catalog `features/*.md`, BR catalog, glossary + data dictionary, context/C4 L1–L2, ADR, NFR list |
| Viết khi | Trước code, chốt trước khi AI code | Cập nhật ở PR (hub gate) sau khi code merge |
| Sửa sau khi chốt? | Không — thêm change log / CR | Luôn luôn, phản ánh code hiện tại |
| Ai đọc | PO, dev, QA của feature đó | Bất kỳ ai cần biết hệ thống *đang* làm gì; input cho impact analysis lần sau |
| Nguồn chân lý | Ý định & quyết định | Code + test (doc trỏ vào path) |

```mermaid
flowchart LR
  I[Idea / CR] --> B[Feature Brief draft]
  B -->|đọc system docs + impact analysis| B
  B --> S{Sign-off<br/>PO + dev lead}
  S -->|baseline @commit| C[AI code + unit test]
  C --> PR[PR: AC ↔ test ↔ code]
  PR -->|hub gate| L[(System docs<br/>feature catalog, BR, glossary)]
  L -.input cho impact lần sau.-> B
```

Cấu trúc thư mục gợi ý (khớp hub hiện tại) [Opinion]:

```
omni-web/
  features/        ← as-built, 1 file/feature, sống (đã có)
  rules/           ← business-rules.md (BR catalog, có cột "dùng ở feature")
  glossary.md      ← thuật ngữ + data dictionary rút gọn
  design/context.md, design/adr/   ← C4 L1–L2 + ADR (đã có ADR)
  briefs/<US-ID>.md  ← Feature Brief (intent, đóng băng sau sign-off)
```

---

## 7. Ghi chú công cụ vẽ (GitHub render)

- **Mermaid** (GitHub render native): `flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `erDiagram`, `classDiagram`, `journey`,
  `C4Context` (experimental), `requirementDiagram` (SysML-style, [docs](https://mermaid.js.org/syntax/requirementDiagram.html)), `mindmap`.
  Đủ cho ≥ 90% nhu cầu ở §5.
- **Mermaid thiếu**: UML **use case diagram** đúng chuẩn (workaround: `flowchart` với actor `([ ])`), **BPMN 2.0** (gateway/event chuẩn
  OMG), **activity có swimlane** đẹp (workaround: `subgraph` theo lane), **wireframe**.
  → PlantUML cho use case/activity swimlane (GitHub **không** render native, phải commit ảnh/SVG);
  → draw.io (`.drawio.svg` vừa là ảnh vừa sửa được) cho BPMN as-is/to-be;
  → Excalidraw (`.excalidraw.svg`/PNG) cho wireframe & screen flow phác tay.
- `requirementDiagram` hấp dẫn về lý thuyết (vẽ traceability) nhưng khó đọc với người không kỹ thuật — ưu tiên **bảng** cho RTM [Opinion].

---

## 8. Bài học cho việc thay chapter-forge [Opinion]

1. chapter-forge sinh **mọi** tài liệu cổ điển (PRD + UC + HLD + SD + tasks) cho mọi feature → đúng thứ Fowler gọi là "thud".
   BA giỏi chọn *loại thông tin*, không chọn *loại tài liệu*.
2. Nội dung có giá trị nhất đã bị chìm: business rules, extensions/edge cases, scope out, impact. Đưa chúng lên đầu Feature Brief.
3. Intent ≠ as-built: tài liệu có ngày (PRD/HLD/SD) phải được đánh dấu "lịch sử"; chỉ `features/*.md` + catalog là hiện trạng — hub đã làm đúng điều này.
4. Mọi AC phải có fit criterion/examples đo được → AI sinh unit test trực tiếp từ bảng examples; người duyệt chỉ cần đọc bảng.
5. Sign-off là hành động của **người** (approve PR của brief) — tài liệu AI sinh mà chưa có chữ ký = draft.

---

## 9. Nguồn

- Wiegers, K. & Beatty, J. *Software Requirements*, 3rd ed., Microsoft Press 2013 — ch.1, 5 (V&S), 8 (use cases), 9 (business rules),
  10 (SRS template), 13 (data dictionary), 18 (reuse), 20 (agile), 28 (change/impact analysis), 29 (traceability).
  [O'Reilly](https://www.oreilly.com/library/view/software-requirements-3rd/9780735679658/) · [V&S template copy](https://people.eecs.ku.edu/~saiedian/812/Project/Wiegers-Resources/Chapter%205/Vision%20and%20Scope%20Template.docx)
- IIBA, *BABOK Guide v3* (2015) — [iiba.org](https://www.iiba.org/career-resources/a-business-analysis-professionals-foundation-for-success/babok/); task card Trace Requirements: [PDF](https://www.iiba.org/contentassets/2402a4a457a6499d93464d3bd972af0e/task-card-trace-req-and-designs.pdf)
- ISO/IEC/IEEE 29148:2018 — [iTeh preview](https://standards.iteh.ai/catalog/standards/iso/8cf2bc2b-8b5e-4907-a82a-d1c5676c9e85/iso-iec-ieee-29148-2018)
- Robertson & Robertson, Volere template — [PDF](https://www.cs.uic.edu/~i440/VolereTemplate.pdf)
- Cockburn, A. *Writing Effective Use Cases*, Addison-Wesley 2001 — [template](https://cs.otago.ac.nz/coursework/cosc461/uctempla.htm)
- Cohn, M. *User Stories Applied* (2004); [Dangers of a Definition of Ready](https://mountaingoatsoftware.com/blog/the-dangers-of-a-definition-of-ready)
- Patton, J. *User Story Mapping*, O'Reilly 2014
- Adzic, G. *Specification by Example*, Manning 2011 — [Manning](https://www.manning.com/books/specification-by-example)
- Wynne, M. [Introducing Example Mapping](https://cucumber.io/blog/example-mapping-introduction)
- Basecamp, [Shape Up — Write the pitch](https://basecamp.com/shapeup/1.5-chapter-06)
- Atlassian, [Product requirements (agile PRD)](https://www.atlassian.com/agile/product-management/requirements)
- Fowler, M. [The Almighty Thud](https://martinfowler.com/distributedComputing/thud.html) (1997)
- Brown, S. [C4 model](https://c4model.com) · Mermaid [requirementDiagram](https://mermaid.js.org/syntax/requirementDiagram.html)
- Impact analysis tóm tắt BABOK: [open-exam-prep](https://open-exam-prep.com/study-guides/ecba/change/impact-analysis); Wiegers trên Jama: [tag](https://www.jamasoftware.com/blog/tag/karl-wiegers)
