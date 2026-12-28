# Context — omni-web nói chuyện với ai

Hiện trạng (as-built), viết tay, hiếm đổi: một bức tranh cho cả hệ thống. Spec chỉ vẽ **delta** khi thêm actor,
hệ ngoài hoặc container (`omni-web/specs/diagram-kit.md`, loại A); đổi file này qua hub gate. Đối chiếu lần cuối:
2026-12-22 · `web@efb2791` · `api@fad9d35`. Nét đứt = **dự kiến**, chưa có trong code.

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
| omnigem-api | Chỉ có bề mặt **public**: `/public/products`, `/public/products/featured`, `/public/products/:slug`, `/public/collections`, chặn bằng header `x-public-token` | `api:src/common/guards/public-token.guard.ts:PublicTokenGuard` |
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

### [Config] Triển khai production (DEPLOY_ENV, US-H1)
**Câu hỏi:** Deploy nào buộc phải có đủ thông tin hộ kinh doanh (BR-SELLER-01) và chính sách quyền riêng tư có
hiệu lực (BR-PRIVACY-05), và điều đó được kiểm ở đâu?

`DEPLOY_ENV` (`production` | `staging`, mặc định `staging` khi để trống) nói deploy này là gì; `NODE_ENV` không
dùng được vì `next build` luôn đặt `NODE_ENV=production`, kể cả ở CI.

| Việc | Hôm nay | Bằng chứng |
|---|---|---|
| Đọc `DEPLOY_ENV` | chuỗi khác `"production"`/`"staging"` (kể cả rỗng) coi là `staging`; giá trị không hợp lệ được báo riêng | `web:lib/config/deploy-check.ts:deployEnvOf` |
| Bộ biến hộ kinh doanh | `SELLER_NAME`, `SELLER_TAX_ID`, `SELLER_REG_NO`, `SELLER_REG_DATE`, `SELLER_REG_PLACE`, `SELLER_ADDRESS`, `SELLER_PHONE`, `SELLER_EMAIL`; thiếu thì hiện `[…]` giữ chỗ | `web:lib/config/seller.ts:SELLER_VARS` |
| Kiểm lúc build | `next build` thất bại ngay khi nạp module nếu `DEPLOY_ENV=production` thiếu một biến hộ kinh doanh bất kỳ (footer được prerender ở bước này); `next.config.ts` cũng đọc frontmatter của chính sách quyền riêng tư ở build/dev và đóng băng `BUILD_POLICY_VERSION`/`_EFFECTIVE_DATE`/`_COVERS` vào bundle | `web:lib/config/env.ts` · `web:lib/content/legal/policy-meta.ts:policyMetaFrom` |
| Kiểm lúc chạy | `next start` ghi log rồi thoát mã 1 nếu `DEPLOY_ENV=production` thiếu biến hộ kinh doanh, thiếu phiên bản/ngày hiệu lực của chính sách, bật Hỏi AI mà chính sách chưa liệt kê `"hoi-ai"` hoặc chưa tới ngày hiệu lực (giờ Việt Nam, BR-PRIVACY-05), hoặc bundle được build với `DEPLOY_ENV` để trống/`staging` rồi khởi động như `production` (`BUILD_DEPLOY_ENV` đóng băng lúc build) | `web:instrumentation.ts:register` · `web:lib/config/deploy-check.ts:deployConfigProblems` · `web:lib/config/chat-flag.ts:chatEnabledFrom` · `web:next.config.ts` |
| JSON-LD tổ chức | Địa chỉ (`SITE.address`) lấy từ `SELLER_ADDRESS` thành một `streetAddress` + `addressCountry: "VN"`; bỏ hẳn field này khi `SELLER_ADDRESS` chưa đặt, không phát hành địa chỉ cũ hay chữ giữ chỗ | `web:lib/config/site.ts:SITE` |

`DEPLOY_ENV=production` là điều kiện US-H1 đặt ra cho BR-SELLER-01 (footer mọi trang) và BR-PRIVACY-05 (chính sách
quyền riêng tư, `omni-web/features/F-privacy.md`); các bước vận hành khác của production (log máy chủ, firewall,
DPA Contabo…) nằm ngoài as-built này, xem `omni-web/specs/US-H1-privacy-policy/`.
