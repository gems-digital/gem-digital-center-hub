# Impact — US-<ID>

<!--
≤ 60 dòng. Không ghi trạng thái ở đây (trạng thái nằm ở README). Không lặp "Hành vi giữ nguyên" và "Câu hỏi mở":
chúng nằm ở README. Hàng nào không có bằng chứng thì đưa thành Q- trong README.
-->

## Thay đổi [B] [PO] [Dev]
<Ai> sẽ <làm được gì> mà hôm nay <chưa làm được / đang làm khác>.

<!-- 3–5 hàng. PO đọc được bảng này mà không cần hiểu cột repo:path:symbol bên dưới. -->
| Hôm nay (code / F-*) | Sau khi làm (AC) | Việc phải làm |
|---|---|---|

## Hạng mục bị đụng [B] [Dev]
<!--
Chỉ liệt kê hạng mục CÓ đụng. T/S/X = Tạo / Sửa / Xoá. "Cách xác định" là bằng chứng: lệnh `rg`, LSP
find-references, đọc file, mục Tham chiếu code của F-*.
Mọi hạng mục dưới đây phải nằm ở bảng này HOẶC ở dòng "Đã kiểm, không đụng" — thiếu nghĩa là chưa kiểm:
  Feature có sẵn (F-*) · Business rule · Route/màn hình · Component/logic thuần · API endpoint ·
  Contract DTO⇄Zod · Prisma/migration · Seed/fixtures · Màn hình nhập liệu CMS (React-Admin) · Role/quyền ·
  Config/SiteConfig/env · Cache tag · Analytics · SEO (meta, sitemap, JSON-LD) ·
  Dữ liệu cá nhân/consent (Nghị định 13/2023) · Câu chữ MSG · Hệ ngoài (Messenger, Cloudinary…) · Tài liệu hub
-->
| Hạng mục | Phần tử | T/S/X | `repo:path:symbol` | Cách xác định | Rủi ro | Kiểm bằng |
|---|---|---|---|---|---|---|

**Đã kiểm, không đụng:** <hạng mục (bằng chứng)> · <…>

## Phạm vi test lại [B] [Test] [Dev]
- Tự động: `npx vitest related --run <file ở bảng trên>` · e2e: `e2e/<…>.spec.ts`
- Theo nghiệp vụ: `rg -l "AC-<story>-\d{2}\b" -g '*.test.*' -g '*.spec.*'` (story của feature bị đụng)
- Phụ thuộc không qua import (SiteConfig, env, dữ liệu): <…> → test hoặc kiểm tay

## Phụ thuộc [B]
<!-- ≤ 4 dòng. Story khác phải xong trước · không tương thích ngược với: URL đã index, dữ liệu cũ, client cũ. -->
