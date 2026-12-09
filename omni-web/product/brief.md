# OmniGem Gallery — brief

Một trang cho người mới: web này là gì, cho ai, và những ranh giới không được vượt. Chi tiết từng feature nằm ở
`omni-web/specs/US-*/`; quyết định kiến trúc ở `omni-web/design/adr/`.

## Là gì

Showroom số cho trang sức ngọc bích và đá quý tự nhiên của OmniGem, thị trường Việt Nam, giá **500k–5 triệu VND**.
Web **không bán trực tiếp**: nhiệm vụ là tạo niềm tin (ngọc thật, người bán uy tín), gợi ý theo mệnh (ngũ hành), rồi
đưa khách sang nói chuyện với nhân viên. Giai đoạn đầu validate mô hình bán qua người; bán online tính sau.

## Ai dùng

| Ai | Cần gì |
|---|---|
| Khách mua theo mệnh | Tìm sản phẩm hợp mệnh của mình |
| Khách mua quà | Cách trình bày, chứng nhận, bảo hành/đổi trả |
| Khách sưu tầm | Chi tiết sâu (nguồn gốc, chứng nhận, ảnh lớn), muốn trao đổi trực tiếp |
| Nhân viên cửa hàng | Quản lý catalog qua CMS (React-Admin), không cần biết kỹ thuật |

Các nhóm khách là giả định, chưa qua phỏng vấn người dùng.

## Không làm (ở giai đoạn này)

- Không giỏ hàng, không checkout, không thanh toán trên web; chốt đơn và giao hàng diễn ra ngoài web.
- Không tài khoản người mua.
- Không đa tiền tệ, không giao hàng quốc tế.

## Ranh giới đã chốt

| Ranh giới | Nguồn |
|---|---|
| Kênh liên hệ chính là **Facebook Messenger** (`m.me/<page>?ref=<mã SP>`); Zalo OA bật sau khi có doanh thu | ADR-002 |
| Mặc định **hiện giá**; "liên hệ để biết giá" chỉ là ngoại lệ cho từng sản phẩm | ADR-002 |
| Một backend `omnigem-api` duy nhất chạm database; web và CMS chỉ đọc/ghi qua api | ADR-001 |
| Dữ liệu cá nhân (tên, số điện thoại, ngày sinh, nội dung chat) thu ở đâu thì phải có đồng ý theo Nghị định 13/2023 | Luật |
| Ưu tiên mobile; trang phải nhanh trên mobile 4G (ngưỡng ở `dod.md`) và crawler đọc được HTML đầy đủ (SEO) | — |
