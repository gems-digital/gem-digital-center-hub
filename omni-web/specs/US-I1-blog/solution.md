# Solution — US-I1

## Câu hỏi thiết kế & phương án [B]
**Câu hỏi:** Bài viết lưu ở đâu và web dựng trang bài từ đó thế nào?

| Phương án | Ưu | Nhược | Chọn? |
|---|---|---|---|
| A1. File markdown `.md` có frontmatter (tiêu đề, slug, ngày đăng, nháp, mô tả, ảnh bìa) trong repo web, đọc lúc build, chuyển sang HTML bằng remark/rehype | Người không phải dev đọc, sửa được; frontmatter có sẵn để kiểm bằng Zod; không đổi `next.config.ts` | Thêm dependency (gray-matter, remark, rehype); không nhúng được component vào bài | Có (Leonard, 2026-12-15) |
| A2. File `.mdx` qua `@next/mdx`, `import()` theo slug | Nhúng được component (vd card sản phẩm) vào bài | `@next/mdx` không đọc frontmatter (`web:node_modules/next/dist/docs/app/guides/mdx.md` dòng 636); đổi `next.config.ts`; plugin remark dưới Turbopack phải có option serializable (dòng 774) | loại (Leonard, 2026-12-15) |
| B. Bảng `Post` ở api, endpoint public, Zod mirror DTO | Nền cho US-I4 (tự xuất bản) | Chưa có CMS nên vẫn nạp bài qua seed; thêm Prisma, contract, cache tag | loại (Leonard, 2026-12-13) |

Việc đã chốt là KHÔNG làm: không đụng `omnigem-api`, không database; không component tuỳ biến trong thân bài
(chỉ markdown chuẩn) khi chọn A1.

## Chuyển đổi / rollout [T]
- `cacheComponents: true`: `generateStaticParams` trả `[]` là lỗi build
  (`web:node_modules/next/dist/docs/messages/empty-generate-static-params.md`), nên trường hợp chưa có bài
  (AC-I1-10) phải build được; `dynamicParams` không dùng được, nên trang bài tự kiểm nháp và slug (AC-I1-03, 05).
- 404 thật (Q-I1-5): với `cacheComponents` phản hồi bắt đầu bằng `200` khi shell được gửi, nên slug phải được kiểm
  trước khi stream, vd trong Proxy với danh sách slug lúc build
  (`web:node_modules/next/dist/docs/app/api-reference/file-conventions/loading.md`, mục Status codes).
- US-I4 sau này đổi nguồn bài sang api: giữ `slug` và địa chỉ `/blog/<slug>` để không mất trang đã index.

## Contract [T]
Không đổi endpoint hay DTO; không cần contract-check.
