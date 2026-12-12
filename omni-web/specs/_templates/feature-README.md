# US-<ID> — <Động từ + đối tượng, bằng lời của khách>
Trạng thái: nháp | chờ duyệt | đã duyệt (PR hub #n) | đã ship | thay bởi US-<…>
Epic: <…> · PO: <tên> · Dev: <tên> · Feature liên quan: F-<…>

<!--
≤ 150 dòng. [B] bắt buộc, [T] tuỳ chọn: mục [T] không dùng thì xoá và ghi tên vào dòng "Không áp dụng" cuối file.
[PO] [Test] [Dev] = ai cần đọc mục đó. PO chỉ cần đọc các mục có [PO].
Xoá các comment hướng dẫn này khi viết xong.
-->

## Vấn đề [B] [PO]
<!-- ≤ 6 dòng. Một câu chuyện cụ thể: ai, đang làm gì, vướng ở đâu, hậu quả.
     Do AI nháp thì mang dấu đề xuất như mục Không làm. -->

## Kết quả & cách đo [B] [PO]
<!-- ≤ 4 dòng. "Khách làm được X. Đo bằng: <event / số liệu / quan sát cụ thể>."
     Do AI nháp thì mang dấu đề xuất như mục Không làm. -->

## Không làm [B] [PO]
<!-- ≥ 2 dòng. Ca dùng cố ý bỏ ngoài phạm vi, nêu cụ thể. Chặn AI tự mở rộng phạm vi.
     AI soạn mục này (hoặc Vấn đề, Kết quả & cách đo) thì ghi "Đề xuất của người soạn; PO xác nhận hoặc sửa."
     ở đầu mục đó cho tới khi PO duyệt; spec-check báo từng mục còn dấu, và chặn từ "chờ duyệt". -->

## Hành vi giữ nguyên [B] [Test] [Dev]
<!-- Điều đang chạy không được đổi → `<file test> › <tên test>` hoặc một AC âm trong bảng ví dụ. -->

## Màn hình [T: có UI] [PO] [Dev]
<!-- Story có ui.md (impact có "Route/màn hình" hoặc "Component/logic thuần" T/S, xem _templates/ui.md):
     ảnh artboard mặc định mobile từ ui/ và "Chi tiết: ui.md"; không được còn "Chưa có ảnh".
     Không có ui.md: 1 ảnh màn hình hiện tại khoanh vùng thay đổi (hoặc .excalidraw.svg); trang chưa tồn tại thì
     "Chưa có ảnh: <lý do>" và mô tả vị trí bằng chữ. -->
![](ui/<artboard mặc định mobile>.png)
Chi tiết: [ui.md](ui.md) · Dùng lại: `web:components/…`

## Luồng [T: ≥ 2 bước có người hoặc hệ thống khác] [Dev]
### [Sequence] <phạm vi>
**Câu hỏi:** <hình này trả lời câu gì?>
<!-- MỘT cách thể hiện: 1 hình theo ../diagram-kit.md, HOẶC 3–7 bước đánh số. Không cả hai. -->

## Rules [B] [PO] [Dev]
<!-- ≤ ~6 rule; nhiều hơn thì cắt story. Trạng thái: "có sẵn" (đã ở business-rules / code) | "đề xuất" (mới). -->
| ID | Phát biểu (1 câu, không nhắc UI) | Lý do / nguồn | Trạng thái |
|---|---|---|---|

## Ví dụ = Acceptance criteria [B] [PO] [Test] [Dev]
<!--
≤ ~10 hàng. Mỗi hàng là một AC, chép thẳng thành `it.each`. Dùng giá trị thật (mã SP, số tiền).
Ca âm ghi "(âm)"; ca biên "(biên)" — chỉ khi rule có ngưỡng, khoảng, định dạng hoặc độ dài.
Ca chưa quyết: AC-ID = "—", ghi Q-ID và "tạm giữ hành vi hiện có, không viết test mới".
-->
| AC-ID | Rule | Bối cảnh | Đầu vào | Kết quả mong đợi |
|---|---|---|---|---|

### Kịch bản xuyên màn hình [T]
<!-- 1–3 kịch bản Given/When/Then, chỉ cho luồng nhiều bước mà một hàng bảng không diễn tả được.
     Không "click", không tên component. -->

## Bảng quyết định / trạng thái [T: ≥ 2 điều kiện kết hợp, hoặc có trạng thái] [Test] [Dev]
<!-- Cột không chồng nhau, phủ hết mọi tổ hợp; mỗi cột / ô là một test. Xem diagram kit mục D, G. -->

## Thông điệp [T: có chữ hiển thị] [PO]
| MSG-ID | Câu chữ (PO duyệt) | Hiện ở đâu |
|---|---|---|

## Quyền [T; B nếu impact đụng "Role/quyền"] [PO] [Dev]
| Vai trò \ Hành động | Xem | Tạo | Sửa | Xoá | Ghi log? |
|---|---|---|---|---|---|

## Dữ liệu nhập [T: form CMS/CRM hoặc form khách] [Dev] [Test]
<!-- Cột "Không hợp lệ" chính là danh sách test âm. -->
| Field | Bắt buộc | Hợp lệ (ví dụ) | Không hợp lệ (ví dụ → MSG) |
|---|---|---|---|

## Cách nghiệm thu [B] [PO]
<!-- PO tự làm theo được trên điện thoại / máy tính. -->
| Mở đâu | Làm gì | Thấy gì |
|---|---|---|

## Câu hỏi mở [B]
<!-- Ghi "Không có" nếu hết. Còn câu Chặn = Có thì chưa được duyệt, AI chưa được code.
     Câu không chặn phải ghi "Tạm thời" làm gì (thường: giữ hành vi hiện có). -->
| ID | Câu hỏi | Owner | Chặn? | Tạm thời | Trả lời (ngày, ai) |
|---|---|---|---|---|---|

Không áp dụng: <tên mục [T] đã bỏ — 1 lý do ngắn>

## Changelog
<!-- Chỉ thêm sau lần duyệt đầu. -->
| Ngày | Đổi gì | PR hub | Ai duyệt |
|---|---|---|---|
