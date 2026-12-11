# 03 — Diagram catalog cho BA / solution work

> Track: loại biểu đồ nào BA và solution architect lão luyện dùng, **khi nào** nó đáng được vẽ, vẽ sao cho dễ đọc,
> và bộ **minimum diagram kit** cho một feature spec của Omni Gem (render trên GitHub bằng Mermaid).
> Ký hiệu nguồn: `[S#]` (danh sách cuối file). **[Classic]** = thực hành được chuẩn hoá hoặc có trong sách kinh điển.
> **[Opinion]** = quan điểm của một chuyên gia hoặc của tài liệu này. Ví dụ về Omni Gem chỉ để **minh hoạ**: endpoint và field là giả định, không phải as-built.

---

## 0. Kết luận trước

1. Biểu đồ là **phụ lục của chữ**. Giá trị nằm ở câu hỏi mà nó trả lời. Mỗi biểu đồ đi kèm một dòng `Câu hỏi:` và đặt ngay cạnh đoạn văn nó giải thích. Ambler gọi là "Model With A Purpose": nếu không biết vẽ *vì ai, để làm gì* thì đừng vẽ [S10].
2. Fowler: *"comprehensiveness is the enemy of comprehensibility"*. Hãy vẽ như **sketch** (chọn lọc), không vẽ như blueprint (đầy đủ) [S8].
3. Một feature thường chỉ cần **2–4 biểu đồ**: flow (swimlane), sequence, và state hoặc ERD-delta khi có. Các thứ còn lại (decision, permission, story map, impact) nên viết thành **bảng**.
4. Nên **bỏ use case diagram**. Thay bằng bảng actor-goal và phần text của use case/AC (Fowler [S6], Cockburn [S7]).
5. Mermaid đủ cho khoảng 90% nhu cầu. BPMN chuẩn, story map và event storming dạng workshop thì cần công cụ khác (mục 4).

---

## 1. Bảng tổng hợp catalog

| # | Diagram | Câu hỏi nó trả lời | Người đọc chính | Mermaid | Đáng vẽ cho feature khi… | Verdict Omni Gem |
|---|---|---|---|---|---|---|
| 1 | Context diagram / C4 L1 | Hệ thống nói chuyện với ai, ở ranh giới nào? | Mọi người | `flowchart` (khuyến nghị) / `C4Context` | feature thêm actor hoặc external system mới | **Một lần** trong hub. Feature chỉ vẽ delta |
| 2 | C4 Container | Gồm những app/DB nào, giao tiếp ra sao? | Dev, tech lead | `flowchart` + `subgraph` / `C4Container` | feature chạm nhiều repo (web+api+admin) | Một lần trong hub. Feature chỉ tô màu phần bị chạm |
| 3 | C4 Component | Bên trong một container chia module ra sao? | Dev | `flowchart` | refactor lớn hoặc thêm module mới | Hiếm khi cần, vì code là nguồn sự thật |
| 4 | Use case diagram | Actor nào dùng chức năng nào? | Stakeholder | `flowchart` (giả lập) | gần như không bao giờ | **Bỏ**. Dùng bảng actor-goal |
| 5 | BPMN / swimlane activity | Ai làm gì, theo thứ tự nào, ở đâu chuyển giao? | BA, PO, tester, ops | `flowchart` + `subgraph` theo actor | quy trình có ≥2 actor hoặc có bước thủ công | **Core**. To-be bắt buộc, as-is khi thay đổi quy trình cũ |
| 6 | Flowchart | Logic rẽ nhánh của một luồng | Dev, tester | `flowchart` | có ≥3 nhánh | Core (gộp với #5) |
| 7 | Sequence diagram | Thông điệp nào đi giữa các thành phần, theo thứ tự nào? | Dev, tester | `sequenceDiagram` ✅ | có gọi qua ranh giới (web→api→DB, 3rd-party) | **Core** cho mọi feature có API |
| 8 | State machine | Entity có những trạng thái nào, chuyển bằng sự kiện gì? | Dev, tester, PO | `stateDiagram-v2` ✅ | entity có field `status` hoặc lifecycle | **Core khi có** + kèm state table |
| 9 | ERD (crow's foot) | Dữ liệu nào, quan hệ và cardinality ra sao? | Dev, DBA | `erDiagram` ✅ | thêm hoặc đổi bảng, quan hệ | **Core khi có**, chỉ vẽ delta |
| 10 | Domain model / class diagram | Khái niệm nghiệp vụ và quan hệ (không phải bảng DB) | BA, dev | `classDiagram` ✅ | domain mới, thuật ngữ còn mơ hồ | Tuỳ chọn, ở giai đoạn ý tưởng |
| 11 | DFD level 0/1 | Dữ liệu chảy từ đâu, qua xử lý nào, lưu ở đâu? | BA, security | `flowchart` (shape) | dữ liệu cá nhân (lead, SĐT), tích hợp | Hiếm. Dùng cho privacy review |
| 12 | User journey map | Khách trải qua giai đoạn nào, cảm xúc ra sao? | PO, design, marketing | `journey` ✅ | discovery của feature hướng khách | Giai đoạn ý tưởng |
| 13 | Story map | Backbone hoạt động, lát cắt release nào? | PO, team | ❌ (dùng **bảng**) | lập kế hoạch epic nhiều story | Viết bảng trong epic |
| 14 | Screen flow / wireflow / sitemap | Màn hình nào dẫn tới màn hình nào, bằng hành động gì? | Design, dev FE, tester | `flowchart` / `mindmap` | ≥3 màn hình hoặc UI state | **Core cho feature UI** |
| 15 | Decision tree / table | Tổ hợp điều kiện nào cho ra kết quả nào? | PO, dev, tester | `flowchart` (tree); **bảng** (table) | ≥3 điều kiện kết hợp | Bảng là core khi có rule |
| 16 | Event storming timeline | Chuỗi domain event của toàn nghiệp vụ, hotspot ở đâu? | Cả team + business | `flowchart`/`timeline` (chỉ để lưu kết quả) | khám phá domain mới | Workshop trên Excalidraw, lưu bản tóm tắt |

Ghi chú về Mermaid: các loại `sequenceDiagram`, `stateDiagram-v2`, `erDiagram`, `classDiagram`, `journey`, `timeline`, `mindmap` là native. Các loại `block-beta` và `architecture-beta` có hậu tố *beta*, nghĩa là cú pháp còn có thể đổi [S13], nên tránh dùng trong tài liệu sống lâu. GitHub dùng một phiên bản Mermaid cố định. Muốn biết phiên bản đó, viết một block chỉ chứa `info` [S12].

---

## 2. Từng loại biểu đồ: dùng khi nào và ví dụ ngắn

### 2.1 Context diagram (C4 Level 1) — [Classic]
- **Nguồn gốc:** context diagram có từ Structured Analysis (Yourdon/DeMarco). Nó chính là DFD level 0. Wiegers xếp nó cùng *ecosystem map* vào nhóm công cụ xác định scope [S4]. BABOK v3 gọi kỹ thuật này là *Scope Modelling* [S1]. Trong C4, nó là "System Context" [S2].
- **Ký hiệu tối thiểu:** một hộp ở giữa là hệ thống. Xung quanh là người (Person) và hệ thống ngoài. Mỗi mũi tên có nhãn động từ.
- **Lưu ý về Mermaid `C4Context`:** cú pháp tương thích C4-PlantUML. Tuy vậy, Mermaid ghi rõ **chưa hỗ trợ Legend**, tag, line style và các lệnh layout. Vị trí phần tử phụ thuộc thứ tự viết câu lệnh [S3]. Vì vậy nên **dùng `flowchart` với nhãn theo chuẩn C4** để tự thêm legend và màu delta.

```mermaid
---
title: "[System Context] Omni Gem — delta cho feature Tư vấn (minh hoạ)"
---
flowchart LR
  khach["Khách hàng<br/>[Person]<br/>Xem đá, gửi yêu cầu tư vấn"]
  staff["Nhân viên showroom<br/>[Person]<br/>Xử lý lead trong CRM"]
  omni["Omni Gem Platform<br/>[Software System]<br/>Web + API + CMS/CRM"]
  mail["Email service<br/>[External System]<br/>Gửi thông báo"]:::new
  khach -- "Duyệt sản phẩm, gửi form (HTTPS)" --> omni
  staff -- "Xem và cập nhật lead" --> omni
  omni -- "Gửi email báo lead mới (SMTP/API)" --> mail
  classDef new fill:#dff5e3,stroke:#1a7f37,stroke-width:2px
```
*Legend: viền xanh đậm = mới trong feature này. Không tô màu = đã có.*

### 2.2 C4 Container / Component — [Classic: C4, Simon Brown]
- **Container** trả lời câu hỏi "có những app hoặc data store nào chạy riêng, và chúng nói chuyện bằng giao thức gì". **Component** đi sâu vào bên trong một container [S2].
- Simon Brown khuyên **không bắt buộc vẽ đủ 4 level**: phần lớn team chỉ cần Context và Container [S2]. Với Omni Gem, Container diagram nên vẽ **một lần trong hub**. Feature spec chỉ copy lại rồi tô màu phần bị chạm.

```mermaid
flowchart LR
  subgraph omni["Omni Gem Platform"]
    web["omnigem-web<br/>[Container: Next.js]<br/>Showroom công khai"]
    admin["CMS/CRM<br/>[Container: React-Admin]<br/>Nội bộ"]
    api["omnigem-api<br/>[Container: NestJS + Prisma]<br/>Business API"]:::changed
    db[("PostgreSQL<br/>[Container: DB]")]:::changed
  end
  web -- "Đọc catalog (JSON/HTTPS)" --> api
  admin -- "CRUD sản phẩm, lead (JSON/HTTPS)" --> api
  api -- "Đọc/ghi (Prisma/SQL)" --> db
  classDef changed fill:#fff4d6,stroke:#9a6700,stroke-width:2px
```

### 2.3 Use case diagram — vì sao chuyên gia đánh giá thấp
- **Fowler** viết rằng các diagram này *"of little value"*. Theo ông, *"the key value of use cases lies in the text"*, và UML không chuẩn hoá phần text đó [S6]. **Cockburn** cũng ưu tiên văn bản hơn hình. Ông dùng *actor-goal list* và *in/out list* để chốt scope [S7]. **[Opinion có đồng thuận cao]**
- Lý do cụ thể: hình người que nối với hình oval chỉ là một mục lục. Nó không cho biết luồng, điều kiện hay ngoại lệ. Thêm `<<include>>/<<extend>>` vào thì người không chuyên đọc rất dễ hiểu sai.
- **Thay bằng bảng actor-goal** (Cockburn). Bảng này giữ được phần hữu ích, tức scope:

| Actor | Goal (động từ + đối tượng) | Level | Trong scope? |
|---|---|---|---|
| Khách hàng | Lọc vòng theo mệnh và ngân sách | user-goal | ✅ |
| Khách hàng | Gửi yêu cầu tư vấn | user-goal | ✅ |
| Nhân viên | Gán lead cho người phụ trách | user-goal | ❌ (story sau) |

### 2.4 BPMN / swimlane activity diagram (as-is và to-be) — [Classic: OMG BPMN 2.0, ISO/IEC 19510; BABOK *Process Modelling*]
- **Câu hỏi:** ai làm bước nào, việc chuyển giao giữa các bên xảy ra ở đâu, chỗ nào chờ hoặc thủ công. Wiegers gọi đây là *swimlane diagram*, dùng cho cả quy trình nghiệp vụ lẫn luồng hệ thống [S4]. Beatty & Chen xếp *Process Flow* vào nhóm People models [S5].
- **As-is và to-be:** chỉ vẽ as-is khi feature **thay đổi** một quy trình đang có, ví dụ hiện tại nhân viên chép lead từ Zalo sang Excel. Feature mới hoàn toàn thì chỉ cần to-be.
- **Ký hiệu cốt lõi BPMN** (chỉ cần khoảng 6 phần tử): start/end event (tròn), task (chữ nhật bo góc), exclusive gateway (thoi X), parallel gateway (thoi +), sequence flow, và **lane theo actor**. BPMN đầy đủ có hơn 100 ký hiệu, đối với một team nhỏ thì quá nhiều.
- **Mermaid không có BPMN.** Có thể giả lập bằng `flowchart LR` với mỗi `subgraph` là một lane:

```mermaid
flowchart LR
  subgraph K["Lane: Khách hàng"]
    s([Bắt đầu]) --> k1[Điền form tư vấn]
  end
  subgraph W["Lane: omnigem-web"]
    w1{Hợp lệ?}
  end
  subgraph A["Lane: omnigem-api"]
    a1[Lưu Lead status=NEW] --> a2[Gửi email báo nhân viên]
  end
  subgraph N["Lane: Nhân viên"]
    n1[Gọi lại khách] --> e([Kết thúc])
  end
  k1 --> w1
  w1 -- "Không" --> k1
  w1 -- "Có" --> a1
  a2 --> n1
```
Khi quy trình cần BPMN thật (timer, message event, nhiều pool), vẽ bằng **bpmn.io / Camunda Modeler**. Commit cả file `.bpmn` và file `.svg` xuất ra.

### 2.5 Flowchart — [Classic: ANSI/ISO 5807]
- Dùng cho logic rẽ nhánh **bên trong một bước**. Nếu luồng có nhiều actor thì nên chuyển sang swimlane (2.4). Quy ước: thoi `{}` là quyết định, mỗi nhánh ra khỏi thoi **phải có nhãn** (Có/Không, hoặc giá trị cụ thể).

### 2.6 Sequence diagram — [Classic: UML; BABOK *Sequence Diagrams*]
- **Câu hỏi:** thông điệp nào đi giữa các thành phần, theo thứ tự nào, nhánh lỗi là gì [S1]. Đây là biểu đồ **dev đọc nhiều nhất**, và mỗi nhánh `alt` trong đó tương ứng gần như 1:1 với một test case.
- **Quy tắc:** chỉ giữ 3–6 participant. Bật `autonumber` để review có thể nói "bước 4 sai". Ghi rõ mọi nhánh lỗi bằng `alt/else`. Message dạng `Động từ + payload chính`.

```mermaid
sequenceDiagram
  autonumber
  actor K as Khách hàng
  participant W as omnigem-web
  participant A as omnigem-api
  participant DB as PostgreSQL
  K->>W: Chọn mệnh "Mộc" + ngân sách ≤ 20tr
  W->>A: GET /products?element=moc&maxPrice=20000000
  A->>DB: Query products (Prisma)
  DB-->>A: rows
  alt Không có kết quả
    A-->>W: 200 []
    W-->>K: Empty state + gợi ý nới ngân sách
  else Có kết quả
    A-->>W: 200 [ProductCard...]
    W-->>K: Lưới sản phẩm, URL giữ filter
  end
```

### 2.7 State machine diagram — [Classic: UML statechart (Harel); BABOK *State Modelling*]
- **Câu hỏi:** entity có những trạng thái nào, sự kiện nào làm nó chuyển trạng thái, và trạng thái nào là bất hợp lệ [S1]. Nên vẽ khi entity có field `status`, ví dụ Lead hoặc Product publish state.
- **Ký hiệu nhãn:** `event [guard] / action`.
- **Nên kèm state table**, vì đây là cách Wiegers và Beatty & Chen dùng để phát hiện transition bị thiếu [S4][S5]. Bảng có hàng là trạng thái hiện tại, cột là trạng thái đích. Ô nào để trống nghĩa là chuyển trạng thái đó **bị cấm**, và cần một unit test khẳng định điều đó.

```mermaid
stateDiagram-v2
  [*] --> NEW: Khách gửi form
  NEW --> CONTACTED: Nhân viên gọi [có SĐT hợp lệ]
  CONTACTED --> WON: Khách đặt cọc
  CONTACTED --> LOST: Khách từ chối
  NEW --> SPAM: Đánh dấu spam
  WON --> [*]
  LOST --> [*]
```

| Từ \ Đến | NEW | CONTACTED | WON | LOST | SPAM |
|---|---|---|---|---|---|
| NEW | – | ✅ | ❌ | ❌ | ✅ |
| CONTACTED | ❌ | – | ✅ | ✅ | ❌ |

### 2.8 ERD (crow's foot), domain model, class diagram
- **ERD** [Classic: Chen 1976; crow's foot do Gordon Everest đưa ra; BABOK *Data Modelling*] mô tả bảng, khoá và cardinality. Cách đọc crow's foot: `||` là đúng một, `o|` là không hoặc một, `}o` là không hoặc nhiều, `}|` là một hoặc nhiều.
- **Domain model** là khái niệm nghiệp vụ, chưa phải bảng. Dùng **trước** khi chốt schema, để thống nhất thuật ngữ (ubiquitous language, Evans).
- **Class diagram** ở mức code. Omni Gem **không cần** vẽ, vì code TypeScript và Prisma schema đã là nguồn sự thật **[Opinion]**.
- **Quy tắc Omni Gem:** `schema.prisma` là as-built. Feature spec chỉ vẽ **delta**, tức entity mới hoặc bị đổi cùng hàng xóm trực tiếp của chúng, tối đa khoảng 7 entity.

```mermaid
erDiagram
  CATEGORY ||--o{ PRODUCT : "phân loại"
  PRODUCT }o--o{ ELEMENT : "hợp mệnh"
  PRODUCT ||--o{ LEAD : "được hỏi về"
  LEAD {
    string id PK
    string phone "bắt buộc, chuẩn hoá E.164"
    string status "NEW|CONTACTED|WON|LOST|SPAM"
    string productId FK "nullable"
  }
```
Thuộc tính chi tiết (kiểu, ràng buộc, ví dụ) nên đặt trong **data dictionary dạng bảng** [S5]. Không nhét hết vào hình.

### 2.9 Data Flow Diagram (DFD level 0/1) — [Classic: DeMarco/Yourdon, Gane & Sarson]
- **Câu hỏi:** dữ liệu đi từ đâu, qua xử lý nào, và nằm lại ở đâu. Khác với flowchart, DFD **không thể hiện thứ tự hay điều kiện**. Level 0 là context diagram. Level 1 tách hệ thống thành các process chính (thường 3–7 process) cùng các data store.
- **Khi nào đáng vẽ:** khi cần trả lời "dữ liệu cá nhân (SĐT khách) đi qua những đâu" để review privacy hoặc security. Với feature UI thông thường thì ít dùng **[Opinion]**.

```mermaid
flowchart LR
  K["Khách hàng"] -- "SĐT, nhu cầu" --> P1(("1. Nhận yêu cầu"))
  P1 -- "lead" --> D1[("D1 Leads")]
  D1 -- "lead mới" --> P2(("2. Thông báo"))
  P2 -- "email tóm tắt (không kèm SĐT)" --> N["Nhân viên"]
```

### 2.10 User journey map — [Classic UX: NN/g]
- NN/g định nghĩa: *"a visualization of the process that a person goes through in order to accomplish a goal"*. Thành phần gồm actor, scenario, các phase, hành động/suy nghĩ/cảm xúc, và cơ hội cải thiện [S14]. Mỗi map chỉ **một actor**.
- Dùng ở **giai đoạn ý tưởng**, để chọn pain point cần giải. Không dùng làm spec cho dev. Mermaid `journey` chấm điểm 1–5 (cảm xúc):

```mermaid
journey
  title Khách chọn vòng ngọc hợp mệnh (as-is)
  section Khám phá
    Vào /collections: 4: Khách
    Lọc theo mệnh: 2: Khách
  section Quyết định
    Xem video sản phẩm: 5: Khách
    Hỏi giá qua chat: 2: Khách, Nhân viên
```

### 2.11 Story map — [Classic agile: Jeff Patton, *User Story Mapping*, 2014]
- Hàng trên cùng là **backbone**, gồm các hoạt động của user xếp theo thời gian. Bên dưới là các story. Các **lát ngang** là release, theo quy ước now/next/later. **Walking skeleton** là lát mỏng nhất nhưng vẫn chạy end-to-end [S15].
- Mermaid **không có** loại này. Story map chính là **một bảng 2 chiều**:

| Lát \ Backbone | Khám phá | Lọc | Xem chi tiết | Liên hệ |
|---|---|---|---|---|
| **Now** (skeleton) | Lưới /collections | Lọc category | Trang chi tiết | Nút gọi điện |
| **Next** | Banner bộ sưu tập | Lọc mệnh + ngân sách | Video | Form tư vấn → Lead |
| **Later** | Gợi ý cá nhân | Lưu bộ lọc | So sánh 2 SP | Chat realtime |

### 2.12 Screen flow / wireflow / sitemap — [Classic: Wiegers *dialog map* [S4]; NN/g *wireflow*]
- **Câu hỏi:** từ màn hình hoặc UI state này, hành động nào đưa người dùng tới đâu, kể cả các state lỗi, rỗng và loading. Tester sẽ lấy danh sách cạnh trong biểu đồ làm checklist test điều hướng. Nhãn trên mũi tên là **hành động của user**.
- **Sitemap** là cây URL. Dùng `flowchart TD` hoặc `mindmap`. **Wireflow** là screen flow có ảnh wireframe, cần Figma hoặc Excalidraw. Trong Markdown thì nhúng ảnh và dùng Mermaid làm khung.

```mermaid
flowchart LR
  L["/collections<br/>lưới + filter"] -- "đổi filter" --> L
  L -- "0 kết quả" --> E["Empty state"]
  E -- "Xoá filter" --> L
  L -- "bấm thẻ SP" --> D["/products/[slug]"]
  D -- "bấm 'Tư vấn'" --> F["Form tư vấn (modal)"]
  F -- "lỗi validate" --> F
  F -- "gửi OK" --> T["Toast cảm ơn"]
```

### 2.13 Decision tree / decision table — [Classic: BABOK *Decision Modelling*; OMG DMN]
- **Bảng thắng cây** khi có từ 3 điều kiện trở lên. Bảng cho phép kiểm tra tính **đầy đủ** (đã phủ mọi tổ hợp chưa) và tính **không chồng lấn**, điều mà cây không làm được. Theo DMN, hit policy **U (Unique)** yêu cầu các rule không chồng lấn. Hit policy **F (First)** cho phép chồng lấn và lấy rule đầu tiên khớp [S16]. Phải ghi rõ hit policy trên bảng.
- Mỗi hàng của bảng là một unit test, nên AI viết test từ bảng rất chính xác.

**Hiển thị giá trên ProductCard** (hit policy: F, minh hoạ)

| # | `priceVnd` | `status` | Hiển thị | Ghi chú |
|---|---|---|---|---|
| 1 | bất kỳ | SOLD | "Đã bán" | ưu tiên cao nhất |
| 2 | null | bất kỳ | "Liên hệ" | |
| 3 | 0 | bất kỳ | "Liên hệ" | 0 coi như chưa có giá |
| 4 | > 0 | bất kỳ | `20.000.000 ₫` | format vi-VN |

Cây quyết định chỉ nên dùng khi có tối đa 2–3 câu hỏi nối tiếp. Vẽ bằng `flowchart TD` với nút thoi.

### 2.14 Event storming timeline — [Classic DDD: Alberto Brandolini]
- Đây là một **workshop**, không phải một loại biểu đồ. Mỗi domain event (sticky **cam**, động từ thì quá khứ) được dán lên tường theo dòng thời gian. **Hotspot** (sticky đỏ/hồng) đánh dấu xung đột hoặc câu hỏi chưa có lời giải. Có hai cấp: Big Picture (toàn nghiệp vụ) và Process Level (một quy trình) [S17].
- Làm workshop trên Miro hoặc Excalidraw. Sau đó **lưu kết quả cô đọng** bằng Mermaid:

```mermaid
flowchart LR
  e1["Sản phẩm được đăng"]:::ev --> e2["Khách lọc theo mệnh"]:::ev --> e3["Yêu cầu tư vấn được gửi"]:::ev
  e3 --> e4["Lead được liên hệ"]:::ev --> e5["Cọc được nhận"]:::ev
  h1["HOTSPOT: Ai xác nhận mệnh của viên đá?"]:::hot -.-> e2
  classDef ev fill:#ffb74d,stroke:#e65100,color:#000
  classDef hot fill:#f8bbd0,stroke:#ad1457,color:#000
```

---

## 3. Quy tắc phong cách và độ dễ đọc

### 3.1 C4 notation checklist của Simon Brown — [Classic, áp dụng được cho **mọi** loại biểu đồ] [S2]
Checklist rút gọn từ c4model.com, dùng làm checklist review cho PR có biểu đồ:
- [ ] **Title** nêu *loại* biểu đồ và *scope*, ví dụ `[Sequence] Gửi form tư vấn — happy + validation`.
- [ ] Có **legend/key** cho màu, hình dạng, kiểu viền và nét đứt.
- [ ] Mọi phần tử có **tên + loại + mô tả trách nhiệm** (và công nghệ, nếu là container).
- [ ] Mọi mũi tên đi **một chiều** và có **nhãn thể hiện ý định**. Không dùng nhãn chung chung như "uses" hay "calls". Nếu đi qua mạng, ghi kèm công nghệ hoặc giao thức.
- [ ] Nhãn mô tả phải **khớp với chiều mũi tên**.
- [ ] Mọi viết tắt đều có người hiểu, hoặc được giải thích trong legend.
- [ ] Biểu đồ **đứng một mình vẫn hiểu được**, không cần người vẽ đứng bên cạnh giải thích. Brown: *"Ask yourself whether each diagram can stand alone"*.

### 3.2 Quy tắc bổ sung (tổng hợp)
| Quy tắc | Lý do / nguồn | Cách làm trong Mermaid |
|---|---|---|
| **Một biểu đồ, một câu hỏi** | Ambler: Model With A Purpose, Multiple Models [S10] | Dòng `Câu hỏi:` ngay trên block |
| **Khoảng 7±2 phần tử** (heuristic) | Miller (1956) nói về giới hạn trí nhớ ngắn hạn. Cowan (2001) cho rằng con số còn thấp hơn, khoảng 4 chunk. Đây là **heuristic, không phải luật** [S18] | Quá 9 node thì tách thành biểu đồ con hoặc gom bằng `subgraph` |
| **Chiều đọc nhất quán** | Đọc theo hướng trái→phải, trên→dưới | `LR` cho luồng và thời gian. `TD` cho phân cấp và cây |
| **Nhãn mũi tên = động từ** | C4: thể hiện ý định [S2] | `A -- "Gửi email báo lead" --> B` |
| **Swimlane theo actor**, không theo phòng ban hay hệ thống tuỳ tiện | BPMN lane = participant | Mỗi `subgraph` là một actor hoặc container |
| **Tránh đường chéo nhau** | Đường cắt nhau làm người đọc mất mạch | Mermaid xếp layout theo **thứ tự khai báo** [S3]. Đổi thứ tự node, hoặc tách biểu đồ |
| **Màu tiết kiệm + legend + không chỉ dựa vào màu** | C4: màu phải được giải thích, chú ý mù màu [S2] | Quy ước cố định: `new` xanh, `changed` vàng, còn lại không tô. Thêm chữ "(mới)" trong nhãn |
| **Tên trong hình = tên trong code và glossary** | Ubiquitous language (Evans DDD) | `Lead`, `priceVnd`, `menhTags`. Không tự đặt từ đồng nghĩa |
| **Sketch, không blueprint** | Fowler [S8]; Ambler "Travel Light", "Just barely good enough" [S10] | Chỉ vẽ phần delta và hàng xóm trực tiếp |
| **Đặt cạnh đoạn văn mà nó giải thích** | Giảm việc nhảy qua lại giữa các file | Không tạo thư mục `diagrams/` riêng |
| **Diagrams-as-code** | Diff được trong PR, review cùng code, GitHub render [S12] | Block ```` ```mermaid ```` trong file `.md`. AI có thể vẽ nháp, nhưng **người duyệt** |

### 3.3 Diagrams-as-code: lợi và giới hạn — [Opinion có cơ sở]
- **Lợi:** version control và diff, review trong cùng PR với code, không có file nhị phân bị lệch phiên bản, AI sinh và sửa được. Điều kiện kèm theo: phải có người đọc và duyệt (khớp anti-goal "docs AI không qua review").
- **Giới hạn:** không chỉnh được layout thủ công. Biểu đồ lớn trông rối. Mermaid C4 không có legend [S3]. GitHub có thể chạy phiên bản Mermaid cũ hơn mermaid.live [S12]. **Hệ quả:** biểu đồ phải nhỏ, và đó đúng là điều ta muốn.

### 3.4 Khi nào bảng tốt hơn biểu đồ — [Opinion, dựa trên Beatty & Chen: RML có nhiều model dạng bảng [S5]]
Dùng **bảng** khi nội dung có dạng *tổ hợp* hoặc *danh sách thuộc tính*, chứ không phải *luồng* hay *quan hệ*:
- Logic quyết định nhiều điều kiện: **decision table** (2.13).
- Quyền hạn: **roles & permissions matrix** (actor × hành động, CRUD) [S5].
- Kiểm tra transition có đủ không: **state table** (2.7).
- Field-level data: **data dictionary**.
- Lập kế hoạch release: **story map** (2.11).
- Scope: **actor-goal / in-out list** (2.3).
- Ảnh hưởng tới code hiện có: **impact table** (mục 5).
- AC ↔ test: **traceability table**. Đây là *Requirements Mapping Matrix* thu nhỏ [S5].

Ngược lại, biểu đồ tốt hơn khi người đọc cần thấy **thứ tự, chuyển giao giữa các bên, hoặc cấu trúc kết nối**.

---

## 4. Khi Mermaid không đủ

| Nhu cầu | Công cụ | Cách lưu trong repo |
|---|---|---|
| BPMN chuẩn (message, timer, pool) | bpmn.io / Camunda Modeler | `.bpmn` + `.svg` export, nhúng `![](...)` |
| C4 có legend, tag, layout tay; nhiều view từ một model | Structurizr DSL hoặc C4-PlantUML | `.dsl`/`.puml` + PNG/SVG. GitHub **không** render PlantUML |
| Wireframe / wireflow | Figma, Excalidraw | Link Figma + ảnh PNG chụp lại trong `.md` |
| Event storming, story map workshop | Miro, Excalidraw | Ảnh tổng + bản tóm tắt Mermaid/bảng |
| Biểu đồ lớn cần layout đẹp (deployment, hạ tầng) | draw.io (`.drawio.svg` vừa mở sửa được vừa hiển thị được) | `.drawio.svg` hiển thị trực tiếp trên GitHub |

Quy tắc: nguồn sự thật vẫn là **file có thể chỉnh sửa** được commit cạnh ảnh. Không commit ảnh mồ côi.

---

## 5. Minimum diagram kit cho một feature spec (xếp hạng)

Mục tiêu là người đọc hiểu feature trong **khoảng 10 phút**. Spec thường chứa **2–4 biểu đồ + 1–3 bảng**. Phần nào không áp dụng thì ghi `N/A — lý do` thay vì bỏ trống.

| Hạng | Artefact | Bắt buộc khi | Trả lời câu hỏi của ai |
|---|---|---|---|
| **1** | **Swimlane / flow to-be** (2.4) | Luôn có | Human/PO: "feature là gì, ai làm gì" |
| **2** | **Sequence diagram** (2.6), mọi nhánh `alt` | Feature gọi qua ranh giới (web→api→DB, 3rd-party) | Dev/tester: "code chạy ra sao, lỗi ở đâu" |
| **3** | **Impact table** (bảng) | Luôn có | Reviewer: "phải check gì trong code hay feature cũ" |
| **4** | **Decision table** (2.13) | Có từ 3 điều kiện kết hợp | Dev/tester: rule → unit test 1:1 |
| **5** | **State diagram + state table** (2.7) | Entity có status hoặc lifecycle | Dev/tester: transition hợp lệ và bị cấm |
| **6** | **ERD delta + data dictionary** (2.8) | Đổi schema Prisma | Dev: migration, ràng buộc |
| **7** | **Screen flow** (2.12) | Có từ 3 màn hình hoặc UI state | FE/tester: điều hướng, empty/error state |
| **8** | **Context/Container delta** (2.1–2.2) | Thêm actor, external system hoặc container | Tech lead: ranh giới hệ thống |
| Tuỳ chọn | Journey map, story map, event storming, domain model | Giai đoạn *ý tưởng* (trước spec) | PO/team |
| **Không dùng** | Use case diagram, class diagram, C4 Component, DFD (trừ khi review privacy) | – | – |

**Mẫu impact table** (hạng 3, ghép với bước "research intent vs current code" đang có):

| Vùng bị chạm | Feature/hub doc hiện có | File/module cần check | Thay đổi | Rủi ro regression |
|---|---|---|---|---|
| Lọc /collections | `features/collections-filter.md` | `lib/filter/useFilter.ts` | thêm điều kiện budget | ∩ với category, mệnh |
| ProductCard | `features/product-card.md` | `components/ProductCard.tsx` | thêm nút "Tư vấn" | accessible name trong test |

**Khung đặt một biểu đồ trong spec** (cấu trúc lặp lại để mắt người đọc quen):

````markdown
### Luồng gửi yêu cầu tư vấn
**Câu hỏi:** Khi khách bấm "Tư vấn", hệ thống làm gì và nhân viên biết bằng cách nào?
```mermaid
...
```
*Legend:* xanh = mới · vàng = sửa · không tô = có sẵn.
**Điểm cần chú ý:** (1) validate SĐT ở cả web và api; (2) email không chứa SĐT.
````

---

## 6. Rules of thumb

1. **Viết câu hỏi trước rồi mới vẽ.** Không viết được câu hỏi thì không vẽ.
2. **Một biểu đồ, một câu hỏi, khoảng 9 node trở xuống.** Vượt quá thì tách ra hoặc gom bằng `subgraph`.
3. **Chỉ vẽ delta.** Bức tranh toàn hệ thống nằm *một lần* trong hub. Feature chỉ tô màu phần mới hoặc phần bị sửa.
4. **Mũi tên một chiều, nhãn là động từ.** Nếu qua mạng, ghi kèm giao thức.
5. **Có màu thì phải có legend**, và không chỉ dùng màu để mã hoá ý nghĩa.
6. **Mỗi nhánh `alt` hoặc mỗi hàng decision table là một test case.** Nếu biểu đồ không sinh ra được test thì xem lại xem nó có cần không.
7. **Bảng cho tổ hợp và thuộc tính, hình cho luồng và cấu trúc.**
8. **Tên trong hình khớp với code và glossary trong hub.**
9. **Mermaid native, không dùng `-beta`.** Kiểm tra bằng preview của GitHub trước khi merge.
10. **AI vẽ nháp, người duyệt.** Áp checklist 3.1 trong review PR. Biểu đồ as-built được cập nhật ở hub gate.
11. **Đừng vẽ use case diagram.** Viết bảng actor-goal và AC.
12. **As-is chỉ vẽ khi thay đổi quy trình đang chạy.** Đặt as-is và to-be cạnh nhau, dùng cùng lane, cùng hướng.

---

## 7. Nguồn

- [S1] IIBA, *BABOK Guide v3* (2015), Ch.10 Techniques: Process Modelling, Data Modelling, Sequence Diagrams, State Modelling, Decision Modelling, Scope Modelling. Tóm tắt: https://www.iiba.org/knowledgehub/
- [S2] Simon Brown, C4 model: Notation https://c4model.com/diagrams/notation · Review checklist https://c4model.com/diagrams/checklist
- [S3] Mermaid docs, C4 diagrams (danh sách tính năng chưa hỗ trợ: Legend, tags, line styles, Lay_*; layout theo thứ tự câu lệnh) https://mermaid.js.org/syntax/c4.html
- [S4] Karl Wiegers & Joy Beatty, *Software Requirements*, 3rd ed., Microsoft Press 2013. Ch.5 (context diagram, ecosystem map), Ch.12 "A picture is worth 1024 words" (DFD, swimlane, state-transition diagram/state table, dialog map, decision table/tree, event-response table), Ch.13 (ERD, data dictionary). https://www.oreilly.com/library/view/software-requirements-3rd/9780735679658/
- [S5] Joy Beatty & Anthony Chen, *Visual Models for Software Requirements*, Microsoft Press 2012. RML gồm 22 model chia theo Objectives/People/Systems/Data (Feature Tree, Requirements Mapping Matrix, Process Flow, Roles & Permissions Matrix, State Table/Diagram, Data Dictionary…). https://www.oreilly.com/library/view/-/9780735667730/
- [S6] Martin Fowler, "UseCase" (bliki): use case diagrams *"of little value"* https://martinfowler.com/bliki/UseCase.html
- [S7] Alistair Cockburn, *Writing Effective Use Cases*, Addison-Wesley 2001 (actor-goal list, in/out list, ưu tiên text). Bản nháp: https://kurzy.kpi.fei.tuke.sk/zsi/resources/CockburnBookDraft.pdf
- [S8] Martin Fowler, "UmlAsSketch" https://martinfowler.com/bliki/UmlAsSketch.html ; *UML Distilled*, 3rd ed.
- [S9] OMG, *BPMN 2.0.2* (ISO/IEC 19510:2013) https://www.omg.org/spec/BPMN/2.0.2/
- [S10] Scott Ambler, Agile Modeling principles (Model With A Purpose, Multiple Models, Travel Light, Content > Representation) https://agilemodeling.com/principles.htm
- [S11] Eric Evans, *Domain-Driven Design*, 2003 (ubiquitous language).
- [S12] GitHub Docs, "Creating diagrams" (Mermaid native; kiểm tra phiên bản bằng `info`) https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams
- [S13] Mermaid diagram types (block-beta / architecture-beta: syntax có thể đổi) https://mermaid.js.org/intro/ ; https://www.drawio.com/docs/manual/mermaid/mermaid-supported-diagram-types/
- [S14] Nielsen Norman Group, "Journey Mapping 101" https://www.nngroup.com/articles/journey-mapping-101/
- [S15] Jeff Patton, *User Story Mapping*, O'Reilly 2014 (backbone, walking skeleton, release slices).
- [S16] OMG DMN hit policies (tóm tắt Camunda) https://docs.camunda.org/manual/7.22/reference/dmn/decision-table/hit-policy
- [S17] Alberto Brandolini, *Introducing EventStorming* (Leanpub); DDD-Crew glossary https://github.com/ddd-crew/eventstorming-glossary-cheat-sheet
- [S18] G. A. Miller, "The Magical Number Seven, Plus or Minus Two", *Psychological Review* 63(2), 1956; N. Cowan, "The magical number 4 in short-term memory", *Behavioral and Brain Sciences* 24(1), 2001.
