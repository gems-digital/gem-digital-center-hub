# UI kit — quy ước canvas và checklist review

Cùng vai với [`diagram-kit.md`](diagram-kit.md), cho phần **giao diện** của một story. Luật máy kiểm nằm ở
[`_templates/ui.md`](_templates/ui.md) (`omni-task ui-check`); file này là quy ước người vẽ và người review theo.
Công cụ: `/omni-gem-sdlc:ui start | resume | review | handoff | qa | sync` (plugin `omni-gem-sdlc`).

## Nguồn sự thật

| Lớp | Nguồn | Ai sửa | Cập nhật khi |
|---|---|---|---|
| Token, font, component | code `omnigem-web` (`styles/tokens.css`, `lib/config/fonts.ts`, `components/`) | dev, qua PR web | luôn luôn |
| Design System (Artifact, chỉ đọc) | sinh **một chiều** từ code bằng `omni-task ds-sync` | không ai sửa trên trang | PR đụng token, font hay component dùng chung: `ui sync` |
| Canvas của story (Artifact "Design") | README spec + Design System đã cài + seed | AI nháp; TL sửa; PO comment | từ `ui start` tới khi PR spec merge; sau đó chỉ qua `spec amend` |
| Bản đã duyệt | `ui.md` + `ui/*.png` trong folder spec trên `main` | qua PR hub | merge = duyệt |

Design System: https://claude.ai/artifact/1iGXHV7ao483d38tivLYwn (xin quyền xem: TL). Canvas private: PO cần quyền
Commenter, TL/dev Editor; không có tài khoản claude.ai thì xem PNG trong PR (`spec po` in link).

## Khi nào có canvas

- Story **large** có hàng `Route/màn hình` hoặc `Component/logic thuần` T/S trong `impact.md` → `ui.md` bắt buộc.
  Component chỉ đổi logic, khách không thấy gì khác → `Giao diện — <lý do>` trên dòng "Không áp dụng" của README.
- Story **small**, issue, sửa UI nhỏ: không canvas; ảnh trước/sau ở 390 px trong issue hoặc PR là đủ.

## Quy ước canvas

- **Một canvas mỗi story**, tên `US-<ID> — <tên story>`. ≤ 12 artboard; vượt thì đề nghị cắt story.
- **Artboard** là một trang (`expand: "fill"`), viewport 390 hoặc 1440 (cấu hình `design.viewports`). Tên file là
  tên artboard trong `ui.md`; link `<canvas>#artboard-<tên file>`. Title ghi trạng thái và AC, vd
  `Giấu giá · VB-008`.
- **Ma trận tối thiểu**: trạng thái mặc định ở mỗi viewport, cộng một artboard mobile cho mỗi AC có kết quả nhìn thấy
  khác; desktop chỉ khi bố cục khác. Biến thể của một khối là note `[Hành vi]`, không phải artboard. 404 và thiếu
  ảnh / field rỗng chỉ khi AC chạm tới; loading chỉ khi có `loading.tsx` hoặc fetch phía client.
- **Fidelity**: hi-fi ngay, bằng token và component thật. Lo-fi chỉ khi có ≥ 2 phương án bố cục (page `Phương án`);
  prototype chỉ cho luồng ≥ 3 bước có thao tác (page `Luồng`).
- **Dữ liệu**: chỉ seed (`api:prisma/seed.ts`) và fixture; giá trị PO còn giữ hiện đúng chỗ dạng
  `‹cần PO: xuất xứ›`; mọi chữ trong `‹…›` là placeholder và chặn duyệt. Không lorem, không "Sản phẩm 1".
- **Ảnh và logo**: file thật tải lên canvas (`/_blob/<id>`; logo là `web:public/logo-mark.png`) hoặc ô ảnh có nhãn
  (`data-picture-slot`); không vẽ lại dấu. Link trên artboard là `#`: route nằm ở cột "Đích" của `ui.md`.
- **Vùng**: mỗi khối có số (chấm số, hoặc `data-region="R<n>"`), cùng số trên mọi artboard, khớp bảng Vùng của
  `ui.md`. Review và design QA báo lệch theo số vùng.
- **Note**: ≤ 5 note mỗi artboard, mỗi note một dòng, nhãn `[Hành vi]` `[Responsive]` `[A11y]` `[Nội dung]`
  `[Dữ liệu]`. Câu hỏi mới thành `Q-` trong README, không nằm lại trên canvas.
- **Design System**: chỉ token đã cài và utility mặc định của Tailwind mà code đang dùng. Component mới cần đủ ba
  thứ: note `[Hành vi] component mới: <Tên>`, hàng `mới` trong bảng Component, hàng T trong `impact.md`.
- Artboard là **spec, không phải code**: `implement` dựng từ `components/` theo bảng Component, không chép `.dc.html`.

## Checklist review (agent `ui-reviewer`, rồi người)

1. **AC ↔ artboard**: mỗi artboard cho thấy đúng kết quả của AC nó gắn, với giá trị seed AC nêu; "AC không vẽ" có
   lý do thật.
2. **Heuristic** (Nielsen): thấy được trạng thái; nói bằng lời của khách; nhất quán với trang đang có; tránh lỗi và
   có lối ra (404, api lỗi không được là ngõ cụt).
3. **WCAG 2.2 AA**: chữ 4.5:1, chữ lớn và phần tử không phải chữ 3:1 (trên `color-bg`: `element-kim` 2.34 và
   `element-tho` 2.97 không dùng làm chữ, `border-strong` 1.42 không là dấu hiệu duy nhất của control; trên trắng là
   2.5, 3.2 và 1.5, như README của Design System); focus không bị widget liên hệ nổi che
   (2.4.11); vùng chạm ≥ 24 px (2.5.8), chuẩn nhà 44 px; một h1, landmark, alt; reflow ở 320 px.
4. **Nội dung**: mọi chữ khớp MSG của README, seed hoặc component có sẵn; giá trị của PO là `‹cần PO›`, không đoán.
5. **390 px**: không cuộn ngang, không chữ bị cắt hay chồng.
6. **Chống slop**: không gradient, emoji, hero chung chung hay trang trí mà code không có.

Giới hạn vòng: 1 vòng AI review + 1 vòng PO; vòng 2 chỉ cho mục chặn.

## Duyệt và sau khi code

- `ui handoff`: PNG mỗi artboard của bảng Trạng thái vào `ui/<artboard>.png` (≤ 300 KB, cùng tỉ lệ 2x cho mọi
  artboard), ghi `Phiên bản duyệt:` (ngày ISO hoặc id phiên bản),
  commit cùng spec trong **một** PR hub. Người merge PR đó duyệt cả spec lẫn design.
- `ui qa` (sau `implement`, trước PR web): `omni-task ui-shots` chụp route thật ở 390 × 844 và 1440 × 900, quét axe;
  `ui-reviewer` so với PNG đã duyệt theo số vùng. Không so pixel: renderer khác nhau. Trạng thái chỉ dựng được bằng
  fixture (`Đích: fixture: …`) để test component lo; trang trả 5xx (build hỏng) không thành ảnh. Lệch có chủ đích →
  `spec amend`. **Bắt buộc** với PR web đụng `app/`, `components/` hoặc `styles/` của story có `ui.md`: Test plan có
  bảng `| Artboard | Ảnh build | Kết luận |`, hoặc dòng `UI QA: bỏ qua — <lý do>` người đồng ý (`check-open` chặn PR
  thiếu cả hai).
