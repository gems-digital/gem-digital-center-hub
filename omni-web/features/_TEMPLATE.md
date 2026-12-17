# <feature-id> — <tiêu đề tính năng>

<!-- feature-id khớp phần "ID" trong INDEX.md, ví dụ F-catalog-search -->

## Hành vi hiện tại

<!-- Chỉ mô tả hành vi quan sát được (từ code + test đã chạy), không lặp lại spec/story. -->

## Luật nghiệp vụ

<!-- Quy tắc, ngưỡng, điều kiện biên thực sự nằm trong code — không phải điều "nên" làm. -->

## Thông điệp đang hiển thị

<!-- MSG-ID | câu chữ | ở đâu — câu chữ cho khách sống ở đây sau khi ship. -->

## Test giữ hành vi

<!-- Lệnh tìm test bảo vệ hành vi này, ví dụ `rg -l "AC-A2-\d{2}\b" -g '*.test.*' -g '*.spec.*'`. -->

## Vì sao

<!-- Lý do hành vi là như vậy: trade-off, ràng buộc, quyết định đã chốt (link ADR nếu có). -->

## Lệch so với dự định

<!-- Chỗ code khác với PRD/HLD/ADR/story liên quan, và vì sao chưa đồng bộ lại tài liệu dự định. -->

## Tham chiếu code

<!-- Dạng repo:path:symbol, repo là `web` (omnigem-web) hoặc `api` (omnigem-api) như cột Code của INDEX.md, ví dụ web:lib/content/mock-adapter.ts:getFeaturedProducts -->

## verified-at

<!-- Dạng web@<sha> · api@<sha> (chỉ repo mà tài liệu trích), sha đã đọc để viết tài liệu này, ví dụ web@a1b2c3d · api@0e3fa5f -->
