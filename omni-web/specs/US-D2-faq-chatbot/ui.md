# Giao diện — US-D2

Canvas: https://claude.ai/artifact/FPaCcsNyuaAVgj5t1SaoxX · Phiên bản duyệt: 2026-12-17 · DS: https://claude.ai/artifact/1iGXHV7ao483d38tivLYwn @ web:65c7acc

## Trạng thái [B] [PO] [Dev] [Test]
| Artboard | Viewport | Trạng thái | AC | Đích (route · dữ liệu) |
|---|---|---|---|---|
| [Main](https://claude.ai/artifact/FPaCcsNyuaAVgj5t1SaoxX#artboard-Main) | 390 | mặc định: vừa mở, chưa hỏi | — (lối vào: Q-D2-3) | `/` · chạm "Hỏi AI" |
| [Dang-tra-loi](https://claude.ai/artifact/FPaCcsNyuaAVgj5t1SaoxX#artboard-Dang-tra-loi) | 390 | đang chờ trả lời, ô nhập khoá | AC-D2-01 (trước khi có trả lời) | fixture: api chưa trả lời |
| [Tra-loi](https://claude.ai/artifact/FPaCcsNyuaAVgj5t1SaoxX#artboard-Tra-loi) | 390 | đã trả lời, kèm lối Messenger | AC-D2-01 | fixture: model giả trả mục đổi trả |
| [Ngoai-pham-vi](https://claude.ai/artifact/FPaCcsNyuaAVgj5t1SaoxX#artboard-Ngoai-pham-vi) | 390 | câu hỏi ngoài phạm vi (vẽ câu của AC-D2-03; AC-D2-04, 06 cùng khối R8); cùng khối khi muốn được gọi lại | AC-D2-03, AC-D2-04, AC-D2-06, AC-D2-09 | fixture: model giả báo ngoài phạm vi |
| [Loi](https://claude.ai/artifact/FPaCcsNyuaAVgj5t1SaoxX#artboard-Loi) | 390 | dịch vụ AI lỗi hoặc quá thời gian | AC-D2-07 | fixture: api trả 503 |
| [Het-luot](https://claude.ai/artifact/FPaCcsNyuaAVgj5t1SaoxX#artboard-Het-luot) | 390 | lượt 5 có trả lời, lượt 6 hết lượt, ô nhập khoá | AC-D2-10 | fixture: api trả 429 |
| [Mo-khung-chat-1440](https://claude.ai/artifact/FPaCcsNyuaAVgj5t1SaoxX#artboard-Mo-khung-chat-1440) | 1440 | mặc định: khung nổi trên widget, trang vẫn thấy phía sau | — (lối vào: Q-D2-3) | `/` · chạm "Hỏi AI" |

AC không vẽ: AC-D2-02 — cùng dạng Tra-loi, chỉ khác nội dung mục kiểm định của MSG-CHAT-FAQ; test bằng model giả · AC-D2-05 — cùng dạng Tra-loi, chỉ khác nội dung model sinh; test bằng model giả · AC-D2-08 — chạm link mở Messenger ở tab mới, không có màn mới

## Vùng [B] [PO] [Dev]
| # | Vùng | Nội dung | Nguồn | BR/AC | MSG |
|---|---|---|---|---|---|
| 1 | Thanh tiêu đề khung | icon + "Hỏi AI" (h2), nút đóng | nhãn có sẵn ở `web:components/funnel/ContactFloatingWidget.tsx` | — | MSG-CHAT-ENTRY |
| 2 | Lời chào | bong bóng bot đầu tiên | MSG | BR-CHAT-01 | MSG-CHAT-WELCOME |
| 3 | Nhắc dữ liệu | một dòng trên ô nhập | MSG | BR-CHAT-05 | MSG-CHAT-NOTICE |
| 4 | Ô nhập + nút gửi | ô câu hỏi viền `color-ink-soft`, nút gửi 48 px; khoá khi rỗng, đang chờ, hết lượt | component mới `AskAiPanel` | BR-CHAT-04, AC-D2-10 | MSG-CHAT-INPUT, MSG-CHAT-LIMIT-INPUT, MSG-CHAT-TOO-LONG |
| 5 | Câu hỏi của khách | bong bóng phải, đúng chữ khách gõ (ví dụ lấy từ AC) | khách nhập | AC-D2-01, AC-D2-03, AC-D2-07 | — |
| 6 | Câu trả lời | bong bóng bot; nội dung theo MSG-CHAT-FAQ; ba chấm khi đang chờ | api chat (model) | BR-CHAT-01, BR-CHAT-02, AC-D2-01, AC-D2-02 | MSG-CHAT-FAQ, MSG-CHAT-WAITING |
| 7 | Lối Messenger dưới câu trả lời | link "Nhắn tin tư vấn" + icon Messenger, tab mới | `web:lib/config/facebook.ts:buildMessengerUrl` | BR-CHAT-03, BR-CONTACT-06, AC-D2-08 | — |
| 8 | Phản hồi cố định | câu cố định + nút chính "Nhắn tin tư vấn" | MSG; link như R7 | BR-CHAT-01, BR-CHAT-03, BR-CHAT-04, BR-CHAT-06, AC-D2-03, AC-D2-07, AC-D2-09, AC-D2-10 | MSG-CHAT-OUT-OF-SCOPE, MSG-CHAT-CALLBACK, MSG-CHAT-ERROR, MSG-CHAT-LIMIT |
| 9 | Khung nổi (từ 768 px) | rộng 400 px, cao min(640 px, 100dvh − 164 px), ngay trên widget; tin nhắn cuộn bên trong | component mới `AskAiPanel` | — | — |
| 10 | Trang phía sau | trang đang xem, không đổi | `web:app/layout.tsx:RootLayout` | — | — |
| 11 | Widget nổi | "Hỏi AI" (đang mở) + nút Messenger; ẩn khi khung mở dưới 768 px | `web:components/funnel/ContactFloatingWidget.tsx` | BR-CONTACT-02 | — |

## Component [B] [Dev]
| Component | Dùng | `repo:path:symbol` |
|---|---|---|
| AskAiPanel | mới | `web:components/funnel` |
| AskAiLauncher | mới | `web:components/funnel/AskAiLauncher.tsx:AskAiLauncher` |
| ContactFloatingWidget | sửa | `web:components/funnel/ContactFloatingWidget.tsx:ContactFloatingWidget` |
| Button | dùng lại | `web:components/ui/Button` |
| MessengerIcon | dùng lại | `web:components/icons/MessengerIcon.tsx:MessengerIcon` |
| Header | dùng lại | `web:components/layout/Header.tsx:Header` |

## Responsive & a11y [B] [Dev] [Test]
- [Responsive] Dưới 768 px khung phủ cả màn hình, nằm trên Header và widget (z > 40), widget (R11) ẩn khi khung mở; từ 768 px là khung nổi 400 px (R9) trên widget, cao min(640 px, 100dvh − 164 px), trang vẫn cuộn được.
- [Hành vi] Đóng bằng X hoặc Esc; focus về lại nút "Hỏi AI"; khi mở, focus vào ô nhập (R4).
- [A11y] Khung là `dialog` tên "Hỏi AI". Dưới 768 px `aria-modal="true"`, focus giữ trong khung, trang sau `inert`; từ 768 px không modal, Esc đóng cả khi focus ở trang. Danh sách tin là `log` `aria-live="polite"`, đọc MSG-CHAT-WAITING khi chờ.
- [A11y] Nút gửi, nút đóng 48 px, tên hệ thống "Gửi", "Đóng"; ô nhập tên "Câu hỏi của bạn", viền 5,6:1; "Hỏi AI" mang `aria-expanded`; link Messenger có chữ ẩn "(mở tab mới)".
- [A11y] Câu hỏi, câu trả lời không phân biệt chỉ bằng màu: bong bóng khách và bot khác vị trí (phải/trái).
