# 06 — Audit tài liệu hub hiện có (omni-web, sinh bởi chapter-forge)

Phạm vi: `gem-digital-center-hub/omni-web/**` + `INDEX.md`, đối chiếu với code thật ở
`omnigem-web` và `omnigem-api` (commit hiện tại, nhánh `chore/omni-gem-sdlc-plugin`).
Ký hiệu dẫn chứng: `file:dòng`. Hub = `gem-digital-center-hub/`.

**Kết luận một dòng:** 2.952 dòng tài liệu dự định cho một showroom mới làm xong 2 trang
(Home, Collections). Phần lớn chữ là design chi tiết (cây component, cây thư mục, code TS)
đã lệch khỏi code; phần có giá trị thật cho người đọc là **luật nghiệp vụ, trạng thái lỗi/rỗng
và vài sơ đồ quyết định/trạng thái**, nhưng chúng đang chìm trong đó.

---

## 1. Bảng kiểm kê

| Tài liệu | Dòng | Mục đích (thực tế) | Người đọc | Verdict |
|---|---:|---|---|---|
| `INDEX.md` | 39 | Mục lục pointer cho agent | Agent, dev | **Giữ** — sửa: 4 dòng UC-01..04 trỏ cùng 1 anchor (`INDEX.md:22-25`); mục "Tính năng (hiện trạng)" vẫn trống (`:39`) dù US-A1/A2 đã ship |
| `omni-web/prd/PRD.md` | 255 | BRD + PRD + 27 user story + NFR + KPI + open questions + checklist Gate G0 | PO, dev | **Chắt lọc** → 1 trang "Product brief" (mục tiêu, phi mục tiêu, persona, phạm vi phase, KPI); story chuyển sang file story riêng; bỏ checklist G0, ghi chú bản dịch, câu hỏi đã đóng |
| `omni-web/usecase/use-cases.md` | 390 | Danh mục use case + 10 sơ đồ + 2 đặc tả mẫu | PO, dev, tester | **Chắt lọc** → giữ sơ đồ tổng quan §4, bảng include/extend §6, 2 đặc tả UC §7 làm mẫu; bỏ 9 sơ đồ con (là danh sách gạch đầu dòng vẽ thành graph) |
| `omni-web/design/hld.md` | 134 | Bản dịch PART A của HLD gốc | Architect | **Bỏ** (đánh dấu lịch sử) — vendor sai, thiếu PART B nhưng bị trích dẫn; cứu bảng render §A.2 và 7 bước Luồng 1 thành luật nghiệp vụ |
| `omni-web/design/solution-design-customer-facing.md` | 410 | SD "cha" cho Boundary 1 | Dev | **Bỏ** — trùng 2 SD epic, cây thư mục là hư cấu; cứu §7.2 (hợp đồng lỗi lead form) và §14 (danh sách "không ngõ cụt") |
| `omni-web/design/solution-design-epic-a-browse-discover.md` | 736 | 20 sơ đồ D1–D20 cho Epic A | Dev | **Chắt lọc** → giữ D14 (giá), D9 (bộ lọc, cập nhật thêm ngân sách), D16 (điều hướng), D5 (publish→revalidate); bỏ cây component, cây thư mục, props TS |
| `omni-web/design/solution-design-epic-bc-funnel-contact.md` | 693 | 15 sơ đồ D1–D15 cho Epic B/C | Dev, tester | **Chắt lọc** → giữ D5 (resolver), D9 (sequence submit), D10 (state form), D12 (nguyên tử), bảng "phân biệt 2 epic", hợp đồng lỗi; bỏ D4/D7/D8/D15 |
| `omni-web/design/adr/ADR-001-backend-topology.md` | 57 | Quyết định topology + RBAC | Dev, architect | **Giữ nguyên** — định dạng tốt nhất trong hub (Bối cảnh / Quyết định / Lý do / Hệ quả) |
| `omni-web/design/adr/ADR-002-contact-channel-and-dynamic-config.md` | 46 | Messenger-first + `SiteConfig` | PO, dev | **Giữ** — bỏ mục "Reconcile PRD §1 — ĐÃ XỬ LÝ" (`:41-42`, nhiễu quy trình) |
| `omni-web/tasks/epic-a-task-breakdown.md` | 155 | Chia lát dọc + DoD | Dev, PM | **Giữ làm lịch sử** — DoD §1 và triết lý lát dọc §0 rất tốt, nên chuyển lên quy trình chung |
| `omni-web/features/_TEMPLATE.md` | 27 | Khuôn tài liệu hiện trạng | Dev, agent | **Giữ, mở rộng** (thêm "Ảnh hưởng/phụ thuộc", "Trạng thái màn hình", "Sơ đồ") |
| `omni-web/features/README.md` | 10 | Giải thích dự định vs hiện trạng | Mọi người | **Giữ** |

Tổng: **2.952 dòng**. Riêng Epic A (đã code 2/4 lát) đọc qua ~1.400 dòng (PRD §5 Epic A +
UC + SD-customer + SD-epic-a + tasks) — đúng anti-goal "~2.500 dòng/feature".

---

## 2. Vì sao khó hiểu — bằng chứng cụ thể

### 2.1 Ghi chú bản dịch & nguồn gốc máy sinh nằm ngay đầu tài liệu
- `PRD.md:8` — "Đây là bản dịch tiếng Việt của tài liệu `.chapter-forge/artifacts/discover/PRD.md`…". Thư mục `.chapter-forge/` **không tồn tại** trong hub.
- `hld.md:6` — "bản dịch tiếng Việt **chỉ của PART A** … Phần LLD/PART B … **không** nằm trong file này theo yêu cầu."
- `PRD.md:3` — "Tác giả: requirements-analyst" (tên một agent, không phải người).

### 2.2 Ghi chú "reconcile" bắt người đọc tự sửa nội dung trong đầu
- `hld.md:8-13` — "⚠️ GHI CHÚ ĐỒNG BỘ … Chatbot hiện ghi **Claude API / Anthropic** → quyết định mới là **Gemini**… Bản dịch này giữ nguyên nội dung gốc (bao gồm tên "Claude/Anthropic")". Thân bài vẫn vẽ `ChatbotService … (Claude)` (`:42`), `ClaudeApiAdapter` (`:56`), "gửi tới Anthropic" (`:128`), "trần chi tiêu Claude API" (`:129`). Tài liệu tự tuyên bố là sai.
- `PRD.md:6` — "các mục nhắc 'Zalo' ở dưới hiểu theo nghĩa 'kênh chat handoff (Messenger-first, Zalo OA sau)'" → người đọc phải tự dịch mọi chỗ "Zalo"; `use-cases.md` còn 17 dòng nhắc Zalo, sự kiện vẫn là `click_zalo` (`PRD.md:98,204`; `use-cases.md:338`) trong khi ADR-002 đổi thành `click_contact` (`ADR-002:20`).
- **Mâu thuẫn chưa đồng bộ:** `solution-design-customer-facing.md:175` "ngưỡng VND do PO chốt, câu hỏi mở 6" và `:390` "Cần mốc VND từ PO" — trong khi ADR-002 `:23-26`, `PRD.md:232` và SD-epic-a §16 điểm 2 đều ghi **ĐÃ CHỐT** (ngưỡng động `SITE_CONFIG`).
- `solution-design-customer-facing.md:387` vẫn ghi "**BLOCKING US-B1**" cho prefill Zalo, còn SD-epic-bc §15 điểm 1 ghi "không chặn P2" vì Messenger-first.

### 2.3 Trạng thái tài liệu tự mâu thuẫn
- `PRD.md:3` "**ĐÃ CHỐT (APPROVED)**" nhưng `PRD.md:249-255` checklist Gate G0 **toàn ô trống** "chờ Product Owner ký duyệt".
- SD-epic-a "APPROVED" nhưng tài liệu cha `solution-design-customer-facing.md:3` vẫn "**DRAFT**"; SD-epic-bc cũng DRAFT. Người đọc không biết bản nào có hiệu lực.

### 2.4 Trích dẫn tới thứ không tồn tại
- `hld.md:4` — "File đồng hành: `system-context.md`, `nfr-targets.md`, `api-spec.yaml`, `erd.md`, `class-diagram.md`" → **không file nào tồn tại** (đã `find` cả 3 repo).
- `PRD.md:111,116,121,214,235,252-254` — `compliance-scope.md`, `data-classification.md`, `risk-register.md`, `sdlc-graph.yaml` → **không tồn tại**.
- `hld.md:90,123` — "ADR-0004", "ADR-0005"; HLD còn nhắc ADR-0003 → chỉ có ADR-001/002 (đánh số khác kiểu). `omnigem-web/docs/decisions.md` phải thú nhận "ADR-0003 … ADR-0004 … are cited in `design/hld.md` but not yet written".
- **HLD B.1/B.5/B.6** được trích ở `ADR-001:12`, `solution-design-customer-facing.md:59,68,208,273,326`, `solution-design-epic-bc…:250` **và trong code** `omnigem-web/lib/content/media.ts:4` ("HLD B.5 explicitly allows it as NEXT_PUBLIC_") — nhưng `hld.md` **chỉ có PART A**. Code đang dẫn tới một điều khoản không ai đọc được.
- ~45 lần dùng mã threat/risk không có sổ định nghĩa: `H-1` (10), `H-2` (8), `C-1`, `M-3` (4), `R-03` (4), `TB-1` (3), `H-3`, `R-19`, `M-7`… Ví dụ `hld.md:122` "(**H-2** chống bypass bằng lịch sử giả mạo)".

### 2.5 Trộn ý định (WHAT) với thiết kế (HOW) và cả code
- PRD chứa quyết định tech stack (`PRD.md:60-66` §4.1) — thuộc ADR.
- SD chứa code TS hoàn chỉnh (`resolveContact()` SD-epic-bc §4, Zod `LeadInput` §3.1, props interface SD-epic-a §14) và cây thư mục `omni-web/app-public/` (`solution-design-customer-facing.md:110`) — repo thật tên `omnigem-web`, không có `app-public/`.
- Hệ quả: design **đã lệch code** ở mọi chỗ cụ thể:

| Design nói | Code thật |
|---|---|
| ERD `ELEMENT_TAG` + bảng nối `PRODUCT_ELEMENT` (SD-epic-a `:144-171`) | `Product.menhTags Menh[]` (mảng enum, `schema.prisma:32`) |
| `PRODUCT.origin`, `price_vnd decimal`, `contact_for_price boolean` | không có `origin`; `priceVnd Int?`; `contactForPrice Boolean?` (tri-state) |
| `COLLECTION ||--o{ PRODUCT`, collection = "bộ sưu tập" | `collectionId` **nullable**; Collection = **danh mục theo hình dáng** (nhẫn/vòng/dây hạt/mặt dây), "NOT jadeType" (`schema.prisma:38-50`) |
| `getProductsByCollection()` | `getProducts(query)` fail-closed (`lib/content/ContentRepository.ts:3-19`) |
| `fetch(…, {next:{revalidate:1800}})` ISR 30m | `"use cache"` + `cacheLife("hours")` (`lib/content/cached.ts:17-18`) |
| `lib/fengshui/`, `lib/schemas/lead.ts`, `ContactChannelResolver` | chưa tồn tại; thay bằng `lib/config/facebook.ts` (ghi chú "Slice 3c replaces this") |
| Lọc `category ∩ mệnh` (D9, D10) | `category ∩ mệnh ∩ ngân sách` + sắp xếp (`collection-filter.ts:83-116`, `product-sort.ts`) — **không tài liệu dự định nào nhắc ngân sách/sort** |

### 2.6 Trùng lặp
- Bảng chiến lược render xuất hiện 3 lần: `hld.md` §A.2, SD-customer §6, SD-epic-a §2.
- Cây use case Epic A vẽ 2 lần (`use-cases.md` UC-01..04 và SD-epic-a D1); Epic B/C cũng 2 lần.
- "Không ngõ cụt" 3 lần: SD-customer §14, SD-epic-a D17, SD-epic-bc D13.
- `SITE_CONFIG` định nghĩa ở 2 ERD khác nhau (SD-epic-a D3, SD-epic-bc D3).
- Đánh số sơ đồ **đụng nhau**: "D9" là state machine bộ lọc (Epic A) và sequence lead (Epic B/C); "D1–D15" lặp ở cả hai file.

### 2.7 Biệt ngữ cổng/agent của chapter-forge
"Gate G0/G1", "`sdlc-graph.yaml`", "compliance-checker", "threat-modeler", "requirements-analyst",
"Bản sửa R1", "TẦNG 1b", "Boundary 1/2", `«include»/«extend»` (UML thuần, không giải thích),
"lát 3a/3b/3c", "evolutionary architecture". Người không kỹ thuật dừng lại ở dòng 6 của PRD.

### 2.8 Sơ đồ không có chú giải
Màu `classDef` mang nghĩa (tím = UC, cam = UC con / client component, xanh lá = RSC / phễu…)
nhưng **nghĩa của màu đổi theo sơ đồ** (xanh lá = "rsc" ở D6, = "funnel" ở D8, = "ok" ở D13).
Chỉ `use-cases.md:79` có đoạn "**Đọc sơ đồ:**". Nét đứt lúc là `extend`, lúc là "tới", lúc là "flag".

### 2.9 Hiện trạng bị bỏ trống
`INDEX.md:39` "chưa có — sinh qua cổng hub" — trong khi US-A1, US-A2 (PR #22, #23: lọc ngân sách,
sort listbox) đã merge. Luật nghiệp vụ thật (dải ngân sách có biên **bao gồm** cận trên,
`budgets.ts:7-14`; slug lạ → danh sách **rỗng** chứ không phải toàn bộ; API sập → trang
"degrade" nhưng build thì phải fail, `collections/page.tsx:15-35`) chỉ sống trong comment code.

---

## 3. Kiểm kê sơ đồ

Tổng: **46 Mermaid** (UC 10, HLD 1, SD-A 20, SD-BC 15) + **4 ASCII** (ADR-001 topology,
SD-customer tầng & cây thư mục, tasks thứ tự lát). SD-customer không có Mermaid nào.

| # | File § | Loại | Trả lời câu hỏi | Đánh giá | Lý do |
|---|---|---|---|---|---|
| 1 | use-cases §4 | flowchart (UC tổng quan) | Ai dùng hệ thống làm gì, 2 ranh giới nối nhau ra sao? | **Giữ nguyên** | Context tốt nhất cho người mới; có "Đọc sơ đồ" |
| 2–10 | use-cases §5 (UC-01..04 … UC-20) | flowchart (UC con) | UC con gồm gì? | **Bỏ** | Là gạch đầu dòng vẽ thành graph; trùng SD; một bảng làm tốt hơn |
| 11 | hld §A.1 | flowchart 5 tầng | Thành phần kỹ thuật & phụ thuộc | **Bỏ** | Sai vendor (Claude), dịch vụ chưa tồn tại |
| 12 | ADR-001 Quyết định | ASCII topology | Ai được chạm DB? | **Giữ nguyên** | 5 dòng, đúng với code, ai cũng đọc được |
| 13 | SD-customer §4 | ASCII hộp tầng | Tầng nào chạy đâu | **Bỏ** | Trùng #11/#12 |
| 14 | SD-customer §5 | ASCII cây thư mục | File nằm đâu | **Bỏ** | Hư cấu (`app-public/`); code là nguồn |
| 15 | SD-A D1 | flowchart UC | — | **Bỏ** | Trùng #1/#2 |
| 16 | SD-A D2 | flowchart route→API→DB | Trang nào gọi endpoint nào | **Giữ, đơn giản hoá** | Hữu ích cho impact analysis; cập nhật endpoint thật `GET /public/products`, `/public/products/featured`, `/public/collections` |
| 17 | SD-A D3 | erDiagram | Dữ liệu catalog | **Giữ, viết lại từ Prisma** | Đang sai (ELEMENT_TAG, origin…); ERD nên sinh từ `schema.prisma` |
| 18 | SD-A D4 | classDiagram TS | Kiểu domain | **Bỏ** | `lib/content/types.ts` là nguồn |
| 19 | SD-A D5 | sequence publish→revalidate | Sửa SP trong admin bao lâu lên web? | **Giữ, đơn giản hoá** | Câu hỏi nghiệp vụ thật; bỏ chi tiết fetch options |
| 20,22,24,29 | SD-A D6, D8, D11, D15 | flowchart cây component | Component nào lồng nào | **Bỏ** | Code là nguồn; lệch nhanh |
| 21 | SD-A D7 | sequence LCP | Ảnh hero tải thế nào | **Bỏ** | Chi tiết hiệu năng, thuộc NFR checklist |
| 23 | SD-A D9 | stateDiagram bộ lọc | Collections có những trạng thái nào, khi nào rỗng? | **Giữ, cập nhật** | Tester dùng trực tiếp; thêm ngân sách + sort |
| 25 | SD-A D10 | sequence lọc client | Lọc có gọi mạng không | **Bỏ** | D9 đủ |
| 26 | SD-A D12 | sequence generateStaticParams | Slug sai thì sao | **Bỏ** (giữ 1 câu luật: slug sai → 404 có CTA) | Chi tiết framework |
| 27 | SD-A D13 | stateDiagram zoom gallery | Gallery tương tác ra sao | **Giữ, đơn giản hoá** khi làm US-A3 | Hành vi UI tester cần |
| 28 | SD-A D14 | flowchart quyết định giá | Khi nào hiện giá, khi nào "liên hệ"? | **Giữ nguyên** | Luật nghiệp vụ dạng cây; khớp Prisma tri-state |
| 30 | SD-A D16 | flowchart điều hướng | Từ trang nào đi được đâu | **Giữ** | Sitemap nghiệp vụ, người không kỹ thuật đọc được |
| 31 | SD-A D17 | flowchart "không ngõ cụt" | Mọi trạng thái có lối ra? | **Gộp** với #42 thành 1 bảng trạng thái | Trùng |
| 32 | SD-A D18 | flowchart SEO | JSON-LD trang nào | **Bỏ** → bảng 4 dòng | |
| 33 | SD-A D19 | flowchart CWV | Ngân sách hiệu năng | **Bỏ** → bảng NFR | Flowchart cho số liệu là sai dạng |
| 34 | SD-A D20 | flowchart thư mục | — | **Bỏ** | |
| 35 | SD-BC D1 | flowchart UC + phễu | — | **Bỏ** | Trùng #1; giữ bảng "Phân biệt 2 Epic" ngay dưới nó |
| 36 | SD-BC D2 | flowchart route/endpoint | Dữ liệu PII đi qua đâu | **Giữ, đơn giản hoá** | Quan trọng cho review bảo mật |
| 37 | SD-BC D3 | erDiagram PII | Lead/Consent lưu gì | **Giữ** khi làm Epic C | Thành từ điển dữ liệu |
| 38 | SD-BC D4 | classDiagram | — | **Bỏ** | |
| 39 | SD-BC D5 | flowchart quyết định kênh | Nút liên hệ mở kênh nào? | **Giữ, đơn giản hoá** | Luật nghiệp vụ; chuyển ngưỡng tier ra bảng |
| 40 | SD-BC D6 | sequence ContactCTA | Bấm nút thì sự kiện gì bắn | **Giữ, đơn giản hoá** | |
| 41 | SD-BC D7, D8 | flowchart component | — | **Bỏ** | |
| 42 | SD-BC D9 | sequence submit lead | Gửi form xảy ra gì, lỗi nào trả gì? | **Giữ** | Sequence mẫu mực: alt/else cho mọi nhánh lỗi |
| 43 | SD-BC D10 | stateDiagram form | Form có trạng thái nào? | **Giữ nguyên** | Tester viết case trực tiếp |
| 44 | SD-BC D11 | flowchart 2 loại consent | Khi nào cần đồng ý gì? | **Thay bằng bảng quyết định** | Luật, không phải luồng |
| 45 | SD-BC D12 | flowchart transaction | Consent + lead có thể lệch không? | **Giữ** | Ngắn, nói đúng 1 bất biến |
| 46 | SD-BC D13 | flowchart "không ngõ cụt" | — | **Gộp** (xem #31) | |
| 47 | SD-BC D14 | flowchart analytics | Sự kiện nào bắn từ đâu | **Bỏ** → bảng sự kiện (đã có ngay dưới) | |
| 48 | SD-BC D15 | flowchart thư mục | — | **Bỏ** | |
| 49 | tasks §6 | ASCII thứ tự lát | Làm gì trước | **Giữ** | 3 dòng, rõ |

Tóm lại: giữ ~12/50, trong đó chỉ **5 giữ nguyên**. Mẫu chung của sơ đồ đáng giữ: **trả lời một
câu hỏi nghiệp vụ hoặc kiểm thử được** (quyết định, trạng thái, luồng có nhánh lỗi, ranh giới dữ liệu).
Sơ đồ bị loại đều mô tả **cấu trúc code** (component, thư mục, class) — thứ code tự nói tốt hơn.

### 3.1 Sơ đồ mẫu (chép nguyên văn)

**E1 — Topology (ADR-001, ASCII).** Ai chạm DB — đọc trong 5 giây.
```
Web customer (Next.js)  ─┐
React-Admin (client)    ─┼──►  omnigem-api  ──►  1 Postgres
Next.js Route Handler   ─┘      (RBAC)            (public + PII tables)
   (BFF, server-only)
```

**E2 — Cây quyết định hiển thị giá (SD-epic-a §7.4, D14).** Luật nghiệp vụ, khớp `contactForPrice Boolean?`.
```mermaid
flowchart TD
    start["Render Product (US-A3 AC1)"] --> q0{contact_for_price<br/>đặt tường minh?}
    q0 -->|"true (override độc bản)"| contact["'Liên hệ để được tư vấn'<br/>→ CTA Messenger / Hỏi AI"]:::contact
    q0 -->|"false (override hiện giá)"| showprice["Hiển thị giá VND"]:::price
    q0 -->|"null (để trống)"| q2{price_vnd ≥ threshold?}
    q2 -->|Yes| contact
    q2 -->|"No (mặc định band 500k–5tr)"| showprice
    cfg[("SiteConfig.price_contact_threshold_vnd<br/>⚙️ flag động — React-Admin, không redeploy")]:::cfg -.->|cấp threshold| q2
    contact --> cta["CtaBar (UC-03.5)"]
    showprice --> cta

    classDef contact fill:#fff3e0,stroke:#ef6c00;
    classDef price fill:#e8f5e9,stroke:#2e7d32;
    classDef cfg fill:#e3f2fd,stroke:#1565c0;
```
(Thiếu sót cần vá khi chắt lọc: nhánh `price_vnd = null` không được vẽ.)

**E3 — State machine bộ lọc Collections (SD-epic-a §6.2, D9).** Cần thêm ngân sách + sort cho khớp code.
```mermaid
stateDiagram-v2
    [*] --> AllProducts: tải trang (toàn bộ SP)
    AllProducts --> Filtered: chọn danh mục / mệnh
    Filtered --> Filtered: đổi bộ lọc (giao nhau category ∩ mệnh)
    Filtered --> AllProducts: xoá bộ lọc
    Filtered --> Empty: không SP khớp
    Empty --> Filtered: đổi/nới bộ lọc
    Empty --> Funnel: chạm CTA phễu
    AllProducts --> Detail: chạm ProductCard
    Filtered --> Detail: chạm ProductCard
    Funnel --> [*]
    Detail --> [*]

    note right of Empty
      US-A2 AC3: empty = CTA phễu,
      KHÔNG phải ngõ cụt
    end note
```

**E4 — State machine LeadForm (SD-epic-bc §7.3, D10).** Mỗi mũi tên là một test case.
```mermaid
stateDiagram-v2
    [*] --> Editing: tải form (consent chưa tick)
    Editing --> Validating: submit
    Validating --> Editing: lỗi field (báo tại chỗ)
    Validating --> Blocked: consent chưa tick
    Blocked --> Editing: tick consent
    Validating --> Submitting: hợp lệ + consent=true
    Submitting --> Confirmed: 201 LeadAccepted
    Submitting --> RateLimited: 429 (thử lại sau)
    Submitting --> FallbackFunnel: 503 (CTA Messenger/Zalo)
    RateLimited --> Editing: sau cooldown
    FallbackFunnel --> [*]
    Confirmed --> [*]

    note right of Blocked
      UC-10 ngoại lệ: consent≠true
      → từ chối, KHÔNG ghi gì
    end note
    note right of FallbackFunnel
      UC-10.4: CRM lỗi → không dead-end,
      đổ về kênh chat (resolver)
    end note
```

**E5 — Ghi nguyên tử Consent + Lead (SD-epic-bc §8.2, D12).** Một bất biến, một hình.
```mermaid
flowchart LR
    recv["/pii/lead nhận payload (đã qua origin/rate/Zod)"]:::api
    begin["BEGIN TX"]:::tx
    c["INSERT consent_record<br/>(policy_version, purpose, method, granted=true, ctx_hash, granted_at)"]:::tx
    l["INSERT lead<br/>(PII enc, source=lead_form, consent_record_id = ↑)"]:::tx
    commit["COMMIT → leadId"]:::ok
    rb["ROLLBACK → 503 store_unavailable"]:::err

    recv --> begin --> c --> l --> commit
    c -.->|lỗi bất kỳ| rb
    l -.->|lỗi bất kỳ| rb

    classDef api fill:#e3f2fd,stroke:#1565c0;
    classDef tx fill:#f3e5f5,stroke:#6a1b9a;
    classDef ok fill:#e8f5e9,stroke:#2e7d32;
    classDef err fill:#ffebee,stroke:#c62828;
```

Ngoài ra đáng mang theo (không phải sơ đồ): bảng "Phân biệt bản chất 2 Epic" (SD-epic-bc §1) —
một bảng so sánh 6 hàng trả lời "có PII không, cần consent không, lead tạo ở đâu" nhanh hơn mọi graph;
và sơ đồ tổng quan use case `use-cases.md` §4 (dài 40 dòng, không chép ở đây) làm "context diagram".

---

## 4. Những gì thiếu mà một BA lão luyện sẽ cung cấp

1. **Danh mục luật nghiệp vụ (BR-xx)** có mã, câu khẳng định, nguồn, ví dụ. Hiện luật nằm rải trong
   AC, sơ đồ, ghi chú `>` và comment code. Ví dụ chưa có chỗ nào ghi thành luật: "slug danh mục/mệnh/
   ngân sách không tồn tại ⇒ danh sách rỗng, không phải toàn bộ" (`collection-filter.ts`); "SP không có
   danh mục chỉ hiện ở 'Tất cả'" (`schema.prisma:38-40`); "dải ngân sách bao gồm cận trên, SP > 5tr chỉ
   thấy khi không lọc ngân sách" (`budgets.ts:7-14`); "SP `published=false` không bao giờ ra public".
2. **Từ điển dữ liệu** (trường, nghĩa nghiệp vụ, kiểu, null nghĩa là gì, ai sửa, ví dụ). Nhầm lẫn thật:
   "collection" trong PRD = bộ sưu tập, trong code = danh mục theo hình dáng; `priceVnd=null` vs
   `contactForPrice=null` có nghĩa khác nhau. Glossary đang nằm ở repo web (`omnigem-web/docs/glossary.md`), không ở hub.
3. **Phân tích ảnh hưởng (impact analysis)** khi thêm feature: chạm trang nào, module nào, model nào,
   cache tag nào, sự kiện analytics nào, feature cũ nào phải test lại. Hiện chỉ có "ma trận truy vết"
   AC → sơ đồ (nhìn xuôi), không có chiều ngược "feature mới làm vỡ gì".
4. **Kiểm kê màn hình + trạng thái từng màn** (loading / rỗng / lỗi / degrade / 404). Các trạng thái
   có trong code (`collections/page.tsx:15-35`: API sập → trang vẫn render, thiếu chip danh mục thì im lặng;
   lúc build thì phải fail) nhưng không có tài liệu nào cho tester/PO duyệt.
5. **Luật consent dạng bảng quyết định kiểm thử được** (Given/When/Then hoặc decision table: loại dữ liệu
   × kênh × đã đồng ý? ⇒ ghi gì / chặn / bắn sự kiện gì). Hiện là văn xuôi pháp lý (`PRD.md:114-133`) + flowchart D11.
6. **Kịch bản UAT / checklist nghiệm thu cho người không kỹ thuật** (mở URL nào, bấm gì, thấy gì) —
   tasks có "🎯 Kết quả demo" 1 dòng, là mầm tốt nhưng chưa đủ.
7. **Sổ câu hỏi mở có chủ, hạn, trạng thái** — hiện câu hỏi mở rải ở PRD §8, SD-customer §17, SD-A §16,
   SD-BC §15 với trạng thái mâu thuẫn nhau.
8. **Lịch sử thay đổi theo tài liệu** (version, ngày, ai duyệt, đổi gì) thay cho ghi chú "Bản sửa R1" chèn đầu file.
9. **NFR có số đã chốt** — `PRD.md:208-213` và SD đều ghi "PROPOSED / chờ PO"; DoD (`tasks:28`) lại dùng
   số cứng LCP ≤ 2.5s. Không rõ số nào có hiệu lực.
10. **Từ điển sự kiện analytics** một nơi duy nhất (tên, khi nào bắn, payload, cần consent gì) — hiện phân tán
    ở 4 file với 2 tên (`click_zalo` / `click_contact`).
11. **Hợp đồng nội dung / microcopy** (câu chữ tiếng Việt cho CTA, empty state, lỗi) — PO duyệt chữ, dev không bịa.
12. **Chủ sở hữu dữ liệu phía admin**: `SITE_CONFIG`, `TESTIMONIAL` "sửa qua React-Admin" nhưng admin chưa tồn tại —
    thiếu ghi chú "hiện tại ai đổi giá trị này và bằng cách nào".

---

## 5. Bản đồ vùng code cho phân tích ảnh hưởng

Đây là danh sách "feature/thành phần hiện có" mà một tài liệu impact analysis tương lai nên trỏ tới
(định dạng `repo:path`, như cột Code của `INDEX.md`).

### 5.1 Web — route (omnigem-web)
| Feature hiện có | Story | Đường dẫn | Ghi chú |
|---|---|---|---|
| Trang chủ | US-A1 | `web:app/(marketing)/page.tsx` | Hero, Featured, Trust, Certification, Element/Budget picker |
| Collections + lọc danh mục/mệnh/ngân sách + sort | US-A2 | `web:app/(marketing)/collections/page.tsx` | Degrade khi API lỗi; build fail nếu API lỗi lúc build |
| 404 | — | `web:app/not-found.tsx` | |
| Layout chung (header, footer, widget Messenger) | US-B2 (một phần) | `web:app/layout.tsx` | |
| SEO toàn site | US-E1/E2 | `web:app/sitemap.ts`, `web:app/robots.ts` | |
| *Chưa có:* `/products/[slug]`, `/brand-story`, `/blog`, `/privacy`, `/api/*` | US-A3, A4, I*, H*, C1 | — | Mọi feature mới ở đây là "thêm mới", ít ảnh hưởng ngược |

### 5.2 Web — component & lib
| Vùng | Đường dẫn | Chứa luật/hành vi |
|---|---|---|
| Bộ lọc Collections | `web:components/collections/*` (`CollectionsBoard`, `useFilter`, `CategoryFilter`, `MenhFilter`, `BudgetFilter`, `SortSelect`, `ActiveFilters`, `EmptyStateFunnel`, `describeFilter`) | Giao 3 bộ lọc, trạng thái rỗng → phễu |
| Thẻ & lưới sản phẩm (dùng chung Home + Collections) | `web:components/product/ProductCard.tsx`, `ProductCover.tsx`, `ProductGrid.tsx` | Hiển thị giá/mệnh/chứng nhận — **đổi ở đây ảnh hưởng cả 2 trang** |
| Trang chủ | `web:components/home/*` | Element/Budget picker link sang Collections (phụ thuộc slug lọc) |
| Liên hệ | `web:components/funnel/ContactFloatingWidget.tsx`, `web:lib/config/facebook.ts` | Messenger `m.me?ref=` (ADR-002); sẽ bị thay bởi `ContactChannelResolver` |
| Layout/SEO | `web:components/layout/*`, `web:components/seo/*` | Breadcrumb + JSON-LD |
| Truy cập dữ liệu | `web:lib/content/ContentRepository.ts`, `api-adapter.ts`, `mock-adapter.ts`, `repository.ts`, `cached.ts`, `cache-tags.ts` | Interface fail-closed; cache "hours" + tag theo SP |
| Luật catalog thuần | `web:lib/content/collection-filter.ts`, `budgets.ts`, `product-sort.ts`, `elements.ts`, `media.ts` | Nơi đặt luật nghiệp vụ → test trực tiếp (AGENTS.md) |
| Hợp đồng dữ liệu | `web:lib/schemas/product.ts`, `collection.ts`, `web:lib/content/types.ts`, fixtures `web:lib/content/__fixtures__/` | Zod mirror DTO của API |
| Cấu hình | `web:lib/config/env.ts`, `site.ts`, `fonts.ts` | |
| Test E2E | `web:e2e/layout.spec.ts`, `sort-select.spec.ts` | |

### 5.3 API (omnigem-api) — module & endpoint
| Module | Đường dẫn | Endpoint public |
|---|---|---|
| Sản phẩm | `api:src/modules/content/catalog/products/` (controller, service, repository, mapper, `dto/product-summary.dto.ts`, `products-query.dto.ts`, `featured-query.dto.ts`) | `GET /public/products`, `GET /public/products/featured` |
| Danh mục | `api:src/modules/content/catalog/collections/` (… `dto/collection.dto.ts`) | `GET /public/collections` |
| Bảo vệ & validate | `api:src/common/guards/public-token.guard.ts`, `api:src/common/pipes/zod-validation.pipe.ts` | Token đọc public |
| Hạ tầng | `api:src/infrastructure/database/prisma.service.ts`, `api:src/config/env.ts` | |
| *Chưa có:* module `crm/pii` (lead, consent, dsr, chat), admin endpoint, `SiteConfig` | — | ADR-001 yêu cầu tách `content` ↔ `crm/pii` |

### 5.4 Model dữ liệu (`api:prisma/schema.prisma`, 62 dòng)
| Model / enum | Trường đáng chú ý | Ai dùng |
|---|---|---|
| `Product` | `slug`, `code` (= `ref` Messenger), `jadeType`, `certificationRef?`, `priceVnd Int?`, `contactForPrice Boolean?` (tri-state ADR-002), `media Json`, `menhTags Menh[]`, `featured`, `published`, `sortOrder`, `collectionId?` | Home, Collections, (sắp) Product Detail |
| `Collection` | `slug`, `name`, `description?`, `published`, `sortOrder` — **danh mục theo hình dáng**, không phải loại đá | Chip danh mục Collections |
| `enum Menh` | `Kim, Moc, Thuy, Hoa, Tho` — phải khớp `web:lib/content/types.ts` | Lọc mệnh, ElementPicker |
| *Chưa có:* `Lead`, `ConsentRecord`, `PrivacyPolicyVersion`, `Testimonial`, `SiteConfig` | | Epic A3c, B, C, H |

**Gợi ý cho mẫu impact analysis:** mỗi feature mới điền 4 cột "Route / Component-lib / API module /
Model" từ đúng bảng trên + cột "Feature hiện có phải test lại" (ví dụ đổi `ProductCard` ⇒ test lại
US-A1 và US-A2; đổi `Product` ⇒ cập nhật DTO API + Zod web + fixtures + mock adapter).
