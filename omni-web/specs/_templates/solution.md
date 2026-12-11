# Solution — US-<ID>

<!--
≤ 80 dòng. Chỉ viết khi có trigger: qua ranh giới web↔api↔DB hoặc hệ ngoài, đổi Prisma, đổi contract,
hoặc ≥ 2 phương án. Không có trigger thì quyết định nhỏ ghi một dòng trong plan.md của plugin.
Chia PR và chọn loại test KHÔNG viết ở đây — đó là việc của plan.md.
-->

## Câu hỏi thiết kế & phương án [B]
**Câu hỏi:** <cần quyết định điều gì?>

| Phương án | Ưu | Nhược | Chọn? |
|---|---|---|---|

Việc đã chốt là KHÔNG làm: <…>
<!-- Chặn AI tự "sáng tạo" ngoài phương án đã chọn. -->

## [Sequence] <phạm vi> [B nếu qua ranh giới]
**Câu hỏi:** <…>
<!-- Mọi nhánh lỗi là `alt`; mỗi nhánh là ít nhất một test. Xem ../diagram-kit.md mục C. -->

## [Context] / [ERD] delta [T]
<!-- Chỉ vẽ phần mới/sửa và hàng xóm trực tiếp. Xem ../diagram-kit.md mục A, E. -->

## Contract [T]
<!-- Không chép bảng field. Ghi endpoint bị đổi và "đã chạy contract-check: <kết quả>". -->

## ADR [T]
<!-- Quyết định khó đảo ngược (schema, contract, topology) → design/adr/ADR-00n, link ở đây. -->

## Chuyển đổi / rollout [T]
<!-- Dữ liệu cũ, migration, feature flag, thứ tự deploy api ↔ web. -->
