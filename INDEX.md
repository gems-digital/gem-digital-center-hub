# INDEX — mục lục tri thức (luôn nạp)

## Cách dùng

Đây là mục lục pointer, không phải nội dung: mỗi dòng chỉ trỏ tới tài liệu
thật, agent chỉ mở link khi liên quan tới việc đang làm. Hai loại tài liệu:
**Dự định** (`prd`, `hld`, `adr`, `story`, `usecase`, `nfr`, `design`, `tasks`,
`glossary`, `guide` — PRD/HLD/ADR/story là lịch sử có ngày, không coi là hiện trạng) và
**Hiện trạng** (`feature`, `omni-web/features/*.md` — mô tả code đang chạy).
Dòng mới do `hub-scribe` thêm qua PR hub có người duyệt, không tự gieo hàng loạt.

Feature mới (story large) viết theo `omni-web/specs/_templates/README.md`: một folder
`omni-web/specs/US-<ID>-<slug>/` với `README.md` (cái gì, rule, ví dụ = AC) và `impact.md` (đụng gì trong
code). Story có folder spec thì cột Tài liệu trỏ vào folder đó.

| ID | Loại | Tiêu đề | Tài liệu | Code |
| --- | --- | --- | --- | --- |
| PRD | prd | OmniGem Gallery — BRD/PRD | omni-web/prd/PRD.md | |
| HLD | hld | OmniGem Gallery — HLD | omni-web/design/hld.md | |
| ADR-001 | adr | Backend topology: một `omnigem-api` gộp + RBAC | omni-web/design/adr/ADR-001-backend-topology.md | |
| ADR-002 | adr | Messenger-first & cấu hình động `SiteConfig` | omni-web/design/adr/ADR-002-contact-channel-and-dynamic-config.md | web:lib/config/facebook.ts |
| US-A1 | story | Home hiển thị được (UC-01) | omni-web/tasks/epic-a-task-breakdown.md#2-lát-1--home-hiển-thị-được-uc-01-us-a1 | web:app/(marketing)/page.tsx |
| US-A2 | story | Duyệt & lọc collections (UC-02) | omni-web/tasks/epic-a-task-breakdown.md#3-lát-2--duyệt--lọc-collections-uc-02-us-a2 | web:app/(marketing)/collections |
| US-A3 | story | Chi tiết sản phẩm (UC-03) | omni-web/tasks/epic-a-task-breakdown.md#4-lát-3--chi-tiết-sản-phẩm-uc-03-us-a3--chẻ-3-lát-con | |
| US-A4 | story | Brand & Certification (UC-04) | omni-web/tasks/epic-a-task-breakdown.md#5-lát-4--brand--certification-uc-04-us-a4 | |
| US-B1 | story | Nhắn Messenger về đúng sản phẩm đang xem | omni-web/specs/US-B1-messenger-cta/ | web:lib/config/facebook.ts |
| UC-01 | usecase | Duyệt & khám phá sản phẩm (Epic A) | omni-web/usecase/use-cases.md#uc-0104--duyệt--khám-phá-sản-phẩm-epic-a | |
| UC-02 | usecase | Duyệt & khám phá sản phẩm (Epic A) | omni-web/usecase/use-cases.md#uc-0104--duyệt--khám-phá-sản-phẩm-epic-a | |
| UC-03 | usecase | Duyệt & khám phá sản phẩm (Epic A) | omni-web/usecase/use-cases.md#uc-0104--duyệt--khám-phá-sản-phẩm-epic-a | |
| UC-04 | usecase | Duyệt & khám phá sản phẩm (Epic A) | omni-web/usecase/use-cases.md#uc-0104--duyệt--khám-phá-sản-phẩm-epic-a | |
| NFR-1 | nfr | Hiệu năng / CWV (§208) | omni-web/prd/PRD.md | |
| NFR-3 | nfr | SEO: SSG/ISR (§210) | omni-web/prd/PRD.md | |
| NFR-6 | nfr | Trần chi phí (§213) | omni-web/prd/PRD.md | |
| SD-customer | design | Solution Design: Customer-Facing (Boundary 1) | omni-web/design/solution-design-customer-facing.md | |
| SD-epic-a | design | Solution Design chi tiết: Epic A — Duyệt & Khám phá | omni-web/design/solution-design-epic-a-browse-discover.md | |
| SD-epic-bc | design | Solution Design chi tiết: Epic B & C — Liên hệ qua phễu | omni-web/design/solution-design-epic-bc-funnel-contact.md | |
| EPIC-A-TASKS | tasks | Chia việc Epic A: Duyệt & Khám phá sản phẩm | omni-web/tasks/epic-a-task-breakdown.md | |
| DoD-A | tasks | Definition of Done chung (áp dụng MỌI lát) | omni-web/tasks/epic-a-task-breakdown.md#1-definition-of-done-chung-áp-dụng-mọi-lát | |
| SPEC-STD | guide | Chuẩn tài liệu feature (spec, impact, diagram kit) | omni-web/specs/_templates/README.md | |
| glossary-web | glossary | Glossary (thuật ngữ web) | | web:docs/glossary.md |
| contract-dto | design | DTO là nguồn chuẩn của Zod schema web | | api:src/modules/content/catalog/products/dto, api:src/modules/content/catalog/collections/dto |

## Tính năng (hiện trạng)

chưa có — sinh qua cổng hub.
