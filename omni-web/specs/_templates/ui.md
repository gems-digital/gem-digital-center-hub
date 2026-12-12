# Giao diện — US-<ID>

<!--
≤ 60 dòng. Bắt buộc khi impact T/S: "Route/màn hình" · "Component/logic thuần".
Khách không thấy gì khác (component chỉ đổi logic): không tạo file này, ghi "Giao diện — <lý do>" vào dòng
"Không áp dụng:" của README. Quy ước canvas và checklist review: ../ui-kit.md. Xoá các comment hướng dẫn khi viết xong.
-->
Canvas: <url canvas> · Phiên bản duyệt: <ngày ISO hoặc id phiên bản> · DS: <url Design System> @ web:<sha>

## Trạng thái [B] [PO] [Dev] [Test]
<!-- ≤ 12 artboard; nhiều hơn thì cắt story. Một hàng mỗi artboard; trạng thái lấy từ AC có kết quả nhìn thấy khác.
     Mỗi viewport có một hàng "mặc định". Artboard = link tới canvas, chữ của link là tên file artboard bỏ .dc.html.
     Từ "chờ duyệt": có ảnh ui/<tên>.png (≤ 300 KB) và "Phiên bản duyệt:" là ngày ISO (2026-12-20) hoặc id phiên bản
     (v3); "chưa", "nháp" bị chặn. Đích: route thật, hoặc "fixture: <field đổi>".
     Mọi AC của README nằm ở một hàng dưới đây hoặc ở dòng "AC không vẽ:" kèm lý do. -->
| Artboard | Viewport | Trạng thái | AC | Đích (route · dữ liệu) |
|---|---|---|---|---|

AC không vẽ: <AC-ID — lý do> · <…>

## Vùng [B] [PO] [Dev]
<!-- Một hàng mỗi vùng đánh số trên artboard (chấm số, hoặc data-region="R<n>"). Nguồn: field `Product.x`, seed,
     MSG-ID, file component, hoặc placeholder chờ PO. BR/AC và MSG phải có trong README. -->
| # | Vùng | Nội dung | Nguồn | BR/AC | MSG |
|---|---|---|---|---|---|

## Component [B] [Dev]
<!-- Dùng: dùng lại | sửa | mới. Component mới cần cả sticky [Hành vi] trên canvas lẫn một hàng T trong impact.md. -->
| Component | Dùng | `repo:path:symbol` |
|---|---|---|

## Responsive & a11y [B] [Dev] [Test]
<!-- ≤ 6 dòng, mỗi dòng một nhãn [Responsive] [A11y] [Hành vi]; chỉ ghi điều hình không tự nói. -->
