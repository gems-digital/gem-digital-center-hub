# `features/` — tài liệu hiện trạng

Tài liệu ở đây mô tả **hành vi code đang chạy** (hiện trạng), khác với
PRD/HLD/ADR/story ở `omni-web/{prd,design,usecase,tasks}` — những tài liệu
**dự định**, là lịch sử có ngày, không cập nhật theo code sau khi chốt.

Mỗi file theo `_TEMPLATE.md`. Không ai gieo hàng loạt bằng AI: tài liệu ra đời
dần, mỗi khi một task chạm vào tính năng, qua cổng hub. Agent `hub-scribe`
soạn bản nháp từ diff + memory task, mở PR hub ở trạng thái draft; một người
(PO/tech lead) đọc và duyệt trước khi merge. Thêm dòng tương ứng vào
`INDEX.md` (loại `feature`) trong cùng PR.
