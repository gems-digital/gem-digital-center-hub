# Giao diện — US-I1

Canvas: https://claude.ai/artifact/TvYC9bqfo74jibYPLhYbT9 · Phiên bản duyệt: 2026-12-15 · DS: https://claude.ai/artifact/1iGXHV7ao483d38tivLYwn @ web:793bcd3

## Trạng thái [B] [PO] [Dev] [Test]
| Artboard | Viewport | Trạng thái | AC | Đích (route · dữ liệu) |
|---|---|---|---|---|
| [Main](https://claude.ai/artifact/TvYC9bqfo74jibYPLhYbT9#artboard-Main) | 390 | mặc định: 2 bài, mới nhất trước | AC-I1-01, AC-I1-02 | `/blog` · fixture 2 bài đã xuất bản, 1 nháp |
| [Blog-1440](https://claude.ai/artifact/TvYC9bqfo74jibYPLhYbT9#artboard-Blog-1440) | 1440 | mặc định: lưới 3 cột | AC-I1-01 | `/blog` |
| [Blog-rong](https://claude.ai/artifact/TvYC9bqfo74jibYPLhYbT9#artboard-Blog-rong) | 390 | chưa có bài | AC-I1-10 | fixture: không bài nào đã xuất bản |
| [Bai](https://claude.ai/artifact/TvYC9bqfo74jibYPLhYbT9#artboard-Bai) | 390 | mặc định: có cập nhật, có mục lục, khối cuối bài | AC-I1-04, AC-I1-06, AC-I1-12 | `/blog/cach-do-size-vong-tay` |
| [Bai-1440](https://claude.ai/artifact/TvYC9bqfo74jibYPLhYbT9#artboard-Bai-1440) | 1440 | mặc định: một cột đọc 760 px | AC-I1-04, AC-I1-06 | `/blog/cach-do-size-vong-tay` |
| [Bai-ngan](https://claude.ai/artifact/TvYC9bqfo74jibYPLhYbT9#artboard-Bai-ngan) | 390 | không cập nhật, không mục lục (2 mục) | AC-I1-11, AC-I1-12 | `/blog/cach-phan-biet-ngoc-that` |

AC không vẽ: AC-I1-03 — trang 404 có sẵn (`web:app/not-found.tsx`), không đổi · AC-I1-05 — như AC-I1-03 · AC-I1-07 — sitemap, không hiển thị · AC-I1-08 — metadata, không hiển thị · AC-I1-09 — OpenGraph, không hiển thị · AC-I1-13 — JSON-LD, không hiển thị · AC-I1-14 — JSON-LD, không hiển thị

## Vùng [B] [PO] [Dev]
| # | Vùng | Nội dung | Nguồn | BR/AC | MSG |
|---|---|---|---|---|---|
| 1 | Header | logo, menu ("Kiến thức đá" → `/blog`) | `web:components/layout/Header.tsx` | AC-I1-01 | — |
| 2 | Đường dẫn | "Trang chủ / Kiến thức đá[ / tiêu đề bài]" | `web:components/layout/Breadcrumb.tsx` | AC-I1-04 | MSG-BLOG-TITLE |
| 3 | Tiêu đề trang | "Kiến thức đá" (h1) | MSG | AC-I1-01 | MSG-BLOG-TITLE |
| 4 | Danh sách bài | mỗi thẻ: ảnh bìa, ngày đăng, tiêu đề, đoạn trích; cả thẻ là link | frontmatter `cover`, `publishedAt`, `title`, `description` | BR-BLOG-01, BR-BLOG-02, AC-I1-01, AC-I1-02 | MSG-BLOG-DATE |
| 5 | Trạng thái rỗng | câu chờ bài + nút "Xem sản phẩm" | MSG | BR-BLOG-01, AC-I1-10 | MSG-BLOG-EMPTY |
| 6 | Tiêu đề bài, ngày | h1 + "Đăng ngày … · Cập nhật …" | frontmatter `title`, `publishedAt`, `updatedAt` | BR-BLOG-07, AC-I1-04, AC-I1-11 | MSG-BLOG-DATE |
| 7 | Tác giả | "Đội ngũ OmniGem", cùng dòng ngày | frontmatter `author` → bảng tác giả (Q-I1-10) | BR-BLOG-07, AC-I1-04 | — |
| 8 | Ảnh bìa | 16:9, alt từ frontmatter | frontmatter `cover` | BR-BLOG-06, AC-I1-04 | — |
| 9 | Mục lục | "Nội dung bài" + các mục cấp 2, chỉ khi từ 3 mục | sinh từ thân bài | AC-I1-12 | MSG-BLOG-TOC |
| 10 | Thân bài | mục cấp 2, đoạn văn, link; bài mẫu soạn ở PR web (Q-I1-9) | file `.md` | BR-BLOG-03, AC-I1-04 | — |
| 11 | Khối cuối bài | "Tìm món hợp với bạn" · "Xem sản phẩm" → `/collections` · "Nhắn tin tư vấn" → Messenger | `web:lib/config/facebook.ts:buildMessengerUrl` | BR-BLOG-04, BR-CONTACT-02, AC-I1-06 | MSG-BLOG-CTA |
| 12 | Footer | như mọi trang | `web:components/layout/Footer.tsx` | — | — |
| 13 | Widget nổi | "Hỏi AI" + Messenger, như mọi trang | `web:components/funnel/ContactFloatingWidget.tsx` | BR-CONTACT-02 | — |

## Component [B] [Dev]
| Component | Dùng | `repo:path:symbol` |
|---|---|---|
| Header, Footer | dùng lại | `web:components/layout/Header.tsx:Header` · `web:components/layout/Footer.tsx:Footer` |
| Breadcrumb | dùng lại | `web:components/layout/Breadcrumb.tsx:Breadcrumb` |
| Button | dùng lại | `web:components/ui/Button/Button.variants.ts:buttonVariants` |
| ContactFloatingWidget | dùng lại | `web:components/funnel/ContactFloatingWidget.tsx:ContactFloatingWidget` |
| ArticleCard | mới | `web:components` (thư mục mới `components/blog/`) |
| ArticleBody (thân bài + mục lục) | mới | `web:components` (thư mục mới `components/blog/`) |

## Responsive & a11y [B] [Dev] [Test]
- [Responsive] Danh sách: 1 cột dưới 768 px, 2 cột từ 768 px, 3 cột từ 1024 px; trang bài một cột, rộng tối đa 760 px.
- [Responsive] h1 26 px ở mobile (`page-h1-404-mobile`), trên h2 22 px; desktop h1 40 px, h2 30 px. Hai nút cuối bài xuống dòng khi hẹp.
- [A11y] Thẻ bài: link nằm trên tiêu đề và phủ cả thẻ, tên link chỉ là tiêu đề. Mục lục là `nav` "Nội dung bài", danh sách không số, mỗi link cao 44 px.
- [Hành vi] Mục cấp 2 chừa khoảng trên bằng header + 16 px (`scroll-mt-[84px]`, như `web:components/collections/MenhFilter.tsx`).
- [A11y] Widget nổi ("Hỏi AI" + Messenger, ~116 px) không được che link hay nút khi focus (2.4.11): đáy `main` chừa đủ chỗ.
