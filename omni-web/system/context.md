# Context — omni-web nói chuyện với ai

Hiện trạng (as-built), viết tay, hiếm đổi: một bức tranh cho cả hệ thống. Spec chỉ vẽ **delta** khi thêm actor,
hệ ngoài hoặc container (`omni-web/specs/diagram-kit.md`, loại A); đổi file này qua hub gate. Đối chiếu lần cuối:
2026-12-11 · `web@793bcd3` · `api@0e3fa5f`. Nét đứt = **dự kiến**, chưa có trong code.

### [Context] Toàn hệ thống omni-web
**Câu hỏi:** Ai và hệ nào nói chuyện với omni-web, ranh giới của phần ta tự vận hành ở đâu?

```mermaid
flowchart LR
  K(["Khách<br/>trình duyệt"])
  N(["Nhân viên"])
  subgraph OG["OmniGem — ta vận hành"]
    W["omnigem-web<br/>Next.js 16"]
    A["omnigem-api<br/>NestJS"]
    D[("PostgreSQL")]
    C["React-Admin CMS<br/>(dự kiến, US-F1)"]
  end
  M["Messenger<br/>Meta"]
  CL["Cloudinary<br/>ảnh sản phẩm"]
  K -->|"xem trang (HTTPS)"| W
  W -->|"đọc catalog GET /public/* (HTTPS)"| A
  A -->|"đọc qua Prisma (SQL)"| D
  W -->|"lấy ảnh cho next/image (HTTPS)"| CL
  K -->|"mở m.me/handle (HTTPS)"| M
  M -->|"đưa tin nhắn vào inbox Page"| N
  N -.->|"quản lý catalog (dự kiến)"| C
  C -.->|"ghi qua admin API (dự kiến)"| A
  style C stroke-dasharray:4 4
```

*Chú thích:* khung `OmniGem` là ranh giới ta vận hành; ngoài khung là hệ ngoài. Nét đứt = dự kiến (chưa có code).

| Thành phần | Hôm nay | Bằng chứng |
|---|---|---|
| omnigem-web | Server Component đọc catalog; `CONTENT_SOURCE=mock` (mặc định) dùng dữ liệu mẫu, `api` gọi omnigem-api | `web:lib/content/repository.ts:getContentRepository` |
| omnigem-api | Chỉ có bề mặt **public**: `/public/products`, `/public/products/featured`, `/public/collections`, chặn bằng header `x-public-token` | `api:src/common/guards/public-token.guard.ts:PublicTokenGuard` |
| PostgreSQL | Bảng `Product`, `Collection`; dữ liệu vào bằng seed, chưa có CMS | `api:prisma/schema.prisma` · `api:prisma/seed.ts` |
| Messenger | Link `m.me/<handle>`, `ref` tuỳ ngữ cảnh (BR-CONTACT-01/02/05) | `web:lib/config/facebook.ts:buildMessengerUrl` |
| Cloudinary | Ảnh giao từ `res.cloudinary.com`, next/image tối ưu lại | `web:lib/content/media.ts:coverImageSrc` |
| React-Admin CMS | Chưa có (US-F1). Webhook `/api/revalidate` cũng chưa có | `web:lib/content/cache-tags.ts:CACHE_TAGS` |

Token public chỉ đi từ server Next.js, không bao giờ tới trình duyệt (`web:lib/config/env.ts`, `server-only`).

### [Topology] Ai chạm DB (ADR-001)
**Câu hỏi:** Thành phần nào được đọc/ghi PostgreSQL, và qua bề mặt nào của omnigem-api?

```mermaid
flowchart LR
  RSC["omnigem-web<br/>Server Component"]
  BFF["Route Handler BFF<br/>/api/lead… (dự kiến)"]
  RA["React-Admin<br/>(dự kiến)"]
  PUB["api: public<br/>GET, x-public-token"]
  PII["api: PII<br/>lead, consent (dự kiến)"]
  ADM["api: admin<br/>auth + role (dự kiến)"]
  D[("PostgreSQL")]
  RSC -->|"GET catalog (HTTPS)"| PUB
  BFF -.->|"chuyển tiếp server-to-server"| PII
  RA -.->|"CRUD (HTTPS)"| ADM
  PUB -->|"SELECT bảng public"| D
  PII -.->|"đọc/ghi bảng PII"| D
  ADM -.->|"đọc/ghi"| D
  RSC -. "không bao giờ chạm thẳng" .-x D
  style BFF stroke-dasharray:4 4
  style RA stroke-dasharray:4 4
  style PII stroke-dasharray:4 4
  style ADM stroke-dasharray:4 4
```

*Chú thích:* nét liền = có trong code; khung/mũi tên nét đứt = dự kiến theo ADR-001; đầu `x` = cấm.

Bất biến (ADR-001): **chỉ omnigem-api chạm DB**; Next.js không bao giờ nối DB trực tiếp. Ba lớp cô lập PII:
route tách bạch · RBAC · DB role least-privilege. Hôm nay mới có lớp 1 ở mức "chỉ có public": api dùng một
`DATABASE_URL`, chưa có role DB tách, chưa có bề mặt PII/admin (`api:src/config/env.ts`, `api:src/app.module.ts`).
