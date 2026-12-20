# Giao diện — US-H1

Canvas: https://claude.ai/artifact/SgD1MwVRfASVVDrViPRU6e · Phiên bản duyệt: 1797782211-c448 · DS: https://claude.ai/artifact/1iGXHV7ao483d38tivLYwn @ web:6968ac3

## Trạng thái [B] [PO] [Dev] [Test]
| Artboard | Viewport | Trạng thái | AC | Đích (route · dữ liệu) |
|---|---|---|---|---|
| [Main](https://claude.ai/artifact/SgD1MwVRfASVVDrViPRU6e#artboard-Main) | 390 | mặc định, production (cờ Hỏi AI tắt) | AC-H1-01, 03, 04, 05, 06, 08, 09 | `/chinh-sach-quyen-rieng-tu` |
| [Chinh-sach-1440](https://claude.ai/artifact/SgD1MwVRfASVVDrViPRU6e#artboard-Chinh-sach-1440) | 1440 | mặc định | AC-H1-01, 03, 04, 05, 08, 09 | `/chinh-sach-quyen-rieng-tu` |
| [Hoi-AI-link](https://claude.ai/artifact/SgD1MwVRfASVVDrViPRU6e#artboard-Hoi-AI-link) | 390 | Hỏi AI bật, khung mở | AC-H1-02 | fixture: `FEATURE_ASK_AI=true`, `DEPLOY_ENV=staging` |

AC không vẽ: AC-H1-07, AC-H1-10 — lỗi lúc build hoặc khởi động, khách không thấy gì

## Vùng [B] [PO] [Dev]
| # | Vùng | Nội dung | Nguồn | BR/AC | MSG |
|---|---|---|---|---|---|
| R1 | Header | như mọi trang | `web:components/layout/Header.tsx` | — | — |
| R2 | Breadcrumb | Trang chủ / Chính sách quyền riêng tư | `web:components/layout/Breadcrumb.tsx` | AC-H1-01 | MSG-PRIVACY-LINK |
| R3 | H1, phiên bản | H1 = MSG-PRIVACY-LINK; mã phiên bản và ngày hiệu lực từ frontmatter | frontmatter file chính sách (`solution.md` A); điền khi release, dev hiện `[mã phiên bản]`, `[ngày hiệu lực]` | BR-PRIVACY-03, AC-H1-04 | MSG-PRIVACY-BODY |
| R4 | Tóm tắt | 5 dòng đầu trang (báo cáo pháp lý 6a) | frontmatter `summary` của file chính sách | BR-PRIVACY-02 | MSG-PRIVACY-BODY |
| R5 | Mục lục | 9 mục; hiện từ 3 mục như bài blog; nhãn "Nội dung bài" của component | `web:components/blog/ArticleBody.tsx` | — | — |
| R6 | Nội dung | 9 mục theo khung README; "mục 1" là link tới heading mục 1 | thân file chính sách; `{{seller.*}}` thay bằng env trước `renderMarkdown` (`solution.md`) | BR-PRIVACY-02, 04; AC-H1-03, 05, 09 | MSG-PRIVACY-BODY |
| R7 | Link footer | "Chính sách quyền riêng tư" trỏ trang thật | `web:components/layout/Footer.tsx:FOOTER_COLUMNS` | BR-PRIVACY-01, AC-H1-01 | MSG-PRIVACY-LINK |
| R8 | Thông tin hộ kinh doanh | tên, MST, số, ngày, nơi cấp ĐKKD, địa chỉ, SĐT (`tel:`), email (`mailto:`); thay dải địa chỉ cuối footer; Hotline cột Kết nối cùng env SĐT | cấu hình hộ kinh doanh (env, Q-H1-9), điền khi release; dev hiện `[Tên hộ kinh doanh]`…; nhãn cố định theo MSG-SELLER-INFO | BR-SELLER-01, AC-H1-08 | MSG-SELLER-INFO |
| R9 | Widget nổi | chỉ nút Messenger khi cờ Hỏi AI tắt | `web:components/funnel/ContactFloatingWidget.tsx` (web#47) | BR-PRIVACY-05, AC-H1-06 | — |
| R10 | Thông báo Hỏi AI | MSG-CHAT-NOTICE giữ nguyên trong `<p>`; link chính sách là phần tử riêng ngay dưới, mở tab mới | `web:components/funnel/ask-ai-copy.ts` | BR-PRIVACY-01, AC-H1-02 | MSG-CHAT-NOTICE, MSG-PRIVACY-LINK |

## Component [B] [Dev]
| Component | Dùng | `repo:path:symbol` |
|---|---|---|
| Header | dùng lại | `web:components/layout/Header.tsx:Header` |
| Breadcrumb | dùng lại | `web:components/layout/Breadcrumb.tsx:Breadcrumb` |
| ArticleBody | dùng lại (mục lục 1 cột, nhãn "Nội dung bài") | `web:components/blog/ArticleBody.tsx:ArticleBody` |
| PolicySummary | mới | `web:components/blog/ArticleBody.tsx:ArticleBody` (thư mục cha; file mới `components/legal/PolicySummary.tsx`) |
| Footer | sửa | `web:components/layout/Footer.tsx:Footer` |
| ElementPicker | sửa (web#47: ẩn nút Hỏi AI) | `web:components/home/ElementPicker.tsx:ElementPicker` |
| ContactFloatingWidget | sửa (web#47) | `web:components/funnel/ContactFloatingWidget.tsx:ContactFloatingWidget` |
| AskAiPanel | sửa | `web:components/funnel/AskAiPanel.tsx:AskAiPanel` |

## Responsive & a11y [B] [Dev] [Test]
- [Responsive] 1440: cột chữ 760px, mục lục 1 cột như trang bài; R8 hai dòng, "© OmniGem" bên phải. 390: R8 mỗi thông tin một dòng, chừa 112px dưới để nút Messenger nổi không che (2.4.11).
- [A11y] Một h1; R4 là `section` có tên "Tóm tắt"; trang hiện tại đánh dấu ở Breadcrumb, footer không cần `aria-current`.
- [A11y] Link R8 và R10 cao ≥ 24px (2.5.8); R10 có chữ ẩn "(mở tab mới)" như link Messenger; ngày ở R3 là `<time>`.
- [Hành vi] R8, mục 1 của R6 và Hotline đọc cùng bộ env; `DEPLOY_ENV=production` thiếu env thì build và `next start` dừng (AC-H1-10).
