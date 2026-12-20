# Story map

Danh sách story của omnigem-web và trạng thái. Một dòng là **ý định**, chưa phải spec: story nào sắp làm thì viết
spec theo `omni-web/specs/_templates/README.md`, rồi cột Spec trỏ vào folder đó. Ranh giới giữa các story chốt ở
đây trước khi viết spec, để hai story không cùng làm một thứ.

Bản PRD và task breakdown cũ (chapter-forge, đã lỗi thời) đã xoá khỏi hub. Cần tra lại câu chữ gốc thì dùng
`git show 38c5256:omni-web/prd/PRD.md` — chỉ để tham khảo, không phải yêu cầu.

Trạng thái: **đã ship** · **có spec** (nháp/chờ duyệt/đã duyệt) · **chưa làm**.

## Epic A — Duyệt và khám phá sản phẩm

| Story | Mục tiêu | Trạng thái | Spec / code |
|---|---|---|---|
| US-A1 | Trang chủ: hero + sản phẩm nổi bật dẫn tới trang chi tiết | đã ship | web:app/(marketing)/page.tsx |
| US-A2 | /collections: lọc theo danh mục, mệnh, ngân sách; sắp xếp; trạng thái rỗng có lối liên hệ | đã ship | web:app/(marketing)/collections |
| US-A3a | Trang chi tiết đọc được: thông số theo loại sản phẩm, chứng nhận, giá hoặc "liên hệ", SEO; slug sai → 404 có lối ra | có spec (đã duyệt) | omni-web/specs/US-A3a-product-detail/ |
| US-A3b | Gallery ảnh/video có zoom; khối hợp mệnh theo năm sinh (tính ở trình duyệt) | chưa làm | |
| US-A3c | Lối liên hệ trên trang chi tiết, social proof, event analytics | chưa làm — **trùng US-B1**, xem Q-B1-1 | |
| US-A4 | /brand-story: nguồn gốc, kiểm định lab, trang chứng nhận | chưa làm | |

## Epic B — Phễu liên hệ (Messenger-first, ADR-002)

| Story | Mục tiêu | Trạng thái | Spec / code |
|---|---|---|---|
| US-B1 | Nhắn Messenger kèm mã sản phẩm từ trang chi tiết | có spec (nháp) | omni-web/specs/US-B1-messenger-cta/ |
| US-B2 | Lối liên hệ chung ở mọi trang | đã ship dạng link `m.me` tĩnh (widget nổi) | web:components/funnel/ContactFloatingWidget.tsx |

## Các epic chưa bắt đầu

| Epic | Story | Mục tiêu |
|---|---|---|
| C — Thu lead | US-C1 | Form tư vấn: tên, SĐT, ngày sinh, sản phẩm quan tâm → lưu vào CRM built-in |
| H — Dữ liệu cá nhân (Nghị định 13/2023) | US-H1 (có spec (chờ duyệt): omni-web/specs/US-H1-privacy-policy/) · US-H2 · US-H3 | Trang chính sách quyền riêng tư · bản ghi đồng ý truy xuất được · kênh thực hiện quyền của chủ thể dữ liệu |
| D — Chatbot | US-D1 · US-D2 (đã ship: omni-web/features/F-faq-chatbot.md) · US-D3 | Tư vấn theo mệnh · trả lời FAQ niềm tin · luôn có lối chuyển sang người thật |
| E — SEO | US-E1 · US-E2 | Dữ liệu có cấu trúc và metadata · nội dung blog cho SEO |
| I — Blog | US-I1 · US-I3 · US-I4 | Danh sách bài và trang bài (US-I2 gộp vào US-I1, ID không dùng lại) · phân loại, bài liên quan · nhân viên tự xuất bản |
| F — Quản lý nội dung | US-F1 | Nhân viên quản lý catalog qua CMS |
| G — Analytics | US-G1 | Đo phễu: xem trang → liên hệ → gửi lead |

Phụ thuộc đã biết: US-C1 và chatbot thu ngày sinh cần US-H2 (đồng ý) trước · event analytics cần consent analytics
(Epic G) · US-B1 cần US-A3a.
