# Giao diện — US-H1

Canvas: https://claude.ai/artifact/SgD1MwVRfASVVDrViPRU6e · Phiên bản duyệt: chưa · DS: https://claude.ai/artifact/1iGXHV7ao483d38tivLYwn @ web:6968ac3

## Trạng thái [B] [PO] [Dev] [Test]
| Artboard | Viewport | Trạng thái | AC | Đích (route · dữ liệu) |
|---|---|---|---|---|
| [Main](https://claude.ai/artifact/SgD1MwVRfASVVDrViPRU6e#artboard-Main) | 390 | mặc định, production (cờ Hỏi AI tắt) | AC-H1-01, 03, 04, 05, 06, 08 | `/chinh-sach-quyen-rieng-tu` |
| [Chinh-sach-1440](https://claude.ai/artifact/SgD1MwVRfASVVDrViPRU6e#artboard-Chinh-sach-1440) | 1440 | mặc định | AC-H1-01, 03, 04, 05, 08 | `/chinh-sach-quyen-rieng-tu` |
| [Hoi-AI-link](https://claude.ai/artifact/SgD1MwVRfASVVDrViPRU6e#artboard-Hoi-AI-link) | 390 | Hỏi AI bật, khung mở | AC-H1-02 | fixture: `FEATURE_ASK_AI=true` (dev, preview) |

AC không vẽ: AC-H1-07 — lỗi lúc build hoặc khởi động, khách không thấy gì

## Vùng [B] [PO] [Dev]
| # | Vùng | Nội dung | Nguồn | BR/AC | MSG |
|---|---|---|---|---|---|
| R1 | Header | như mọi trang | `web:components/layout/Header.tsx` | — | — |
| R2 | Breadcrumb | Trang chủ / Chính sách quyền riêng tư | `web:components/layout/Breadcrumb.tsx` | AC-H1-01 | MSG-PRIVACY-LINK |
| R3 | H1, phiên bản | H1 = MSG-PRIVACY-LINK; mã phiên bản và ngày hiệu lực từ frontmatter | file chính sách (`solution.md` A); ‹cần PO: mã, ngày› | BR-PRIVACY-03, AC-H1-04 | MSG-PRIVACY-BODY |
| R4 | Tóm tắt | 5 dòng đầu trang (báo cáo pháp lý 6a) | file chính sách | BR-PRIVACY-02 | MSG-PRIVACY-BODY |
| R5 | Mục lục | 9 mục; hiện từ 3 mục như bài blog; nhãn "Nội dung bài" của component | `web:components/blog/ArticleBody.tsx` | — | — |
| R6 | Nội dung | 9 mục theo khung README; thông tin bên kiểm soát từ env | file chính sách; env (Q-H1-5, Q-H1-9) | BR-PRIVACY-02, 04; AC-H1-03, 05 | MSG-PRIVACY-BODY |
| R7 | Link footer | "Chính sách quyền riêng tư" trỏ trang thật | `web:components/layout/Footer.tsx:FOOTER_COLUMNS` | BR-PRIVACY-01, AC-H1-01 | MSG-PRIVACY-LINK |
| R8 | Thông tin hộ kinh doanh | tên, MST, số ĐKKD, địa chỉ, SĐT, email; thay dải địa chỉ cuối footer | env (Q-H1-9); ‹cần PO› | BR-SELLER-01, AC-H1-08 | MSG-SELLER-INFO |
| R9 | Widget nổi | chỉ nút Messenger khi cờ Hỏi AI tắt | `web:components/funnel/ContactFloatingWidget.tsx` (web#47) | BR-PRIVACY-05, AC-H1-06 | — |
| R10 | Thông báo Hỏi AI | MSG-CHAT-NOTICE + link chính sách | `web:components/funnel/ask-ai-copy.ts` | BR-PRIVACY-01, AC-H1-02 | MSG-CHAT-NOTICE, MSG-PRIVACY-LINK |

## Component [B] [Dev]
| Component | Dùng | `repo:path:symbol` |
|---|---|---|
| Header | dùng lại | `web:components/layout/Header.tsx:Header` |
| Breadcrumb | dùng lại | `web:components/layout/Breadcrumb.tsx:Breadcrumb` |
| ArticleBody | dùng lại | `web:components/blog/ArticleBody.tsx:ArticleBody` |
| Footer | sửa | `web:components/layout/Footer.tsx:Footer` |
| ContactFloatingWidget | sửa (web#47) | `web:components/funnel/ContactFloatingWidget.tsx:ContactFloatingWidget` |
| AskAiPanel | sửa | `web:components/funnel/AskAiPanel.tsx:AskAiPanel` |

## Responsive & a11y [B] [Dev] [Test]
- [Responsive] 1440: cột chữ 760px như trang bài; mục lục 2 cột; R8 một dải, "© OmniGem" bên phải. 390: R8 xếp dòng.
- [A11y] Một h1; R4 là `section` có tên "Tóm tắt"; R7 mang `aria-current="page"` khi đang ở trang chính sách.
- [A11y] Link trong R10 cao ≥ 24px (2.5.8); chữ `color-ink-soft` trên trắng 5,6:1.
- [Hành vi] R8 và mục 1 của R6 đọc cùng bộ env; thiếu env thì build production báo lỗi (Q-H1-9).
