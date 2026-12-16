# Chuẩn tài liệu feature — cách dùng

Mỗi story **large** có một folder `omni-web/specs/US-<ID>-<slug>/` gồm:

| File | Khi nào | Tối đa | Trả lời |
|---|---|---|---|
| `README.md` | Mọi story large | 150 dòng | Feature là gì, vì sao, không làm gì, rule, ví dụ = AC, nghiệm thu thế nào |
| `impact.md` | Mọi story large | 60 dòng | Đụng gì trong code và feature có sẵn, phải giữ nguyên gì |
| `solution.md` | Chỉ khi có trigger (dưới) | 80 dòng | Chọn phương án nào, vì sao, sequence qua ranh giới |
| `ui.md` | Impact có `Route/màn hình` hoặc `Component/logic thuần` T/S | 60 dòng | Mỗi trạng thái ↔ artboard ↔ AC, mỗi vùng ↔ nguồn dữ liệu, component, responsive/a11y |
| `ui/<artboard>.png` | Cùng `ui.md`, từ "chờ duyệt" | 300 KB mỗi ảnh | Bản design đã duyệt, xem được không cần quyền canvas |
| `screen.png` / `.excalidraw.svg` | Đổi UI nhỏ, không có `ui.md` | 1 ảnh | Thay đổi nằm ở đâu trên màn hình |

Template: [`feature-README.md`](feature-README.md) · [`impact.md`](impact.md) · [`solution.md`](solution.md) ·
[`ui.md`](ui.md). Biểu đồ: [`../diagram-kit.md`](../diagram-kit.md). Canvas: [`../ui-kit.md`](../ui-kit.md). Vượt giới hạn dòng thì **cắt story**, không viết dài thêm.

Hub giữ **CÁI GÌ** (vấn đề, rule, ví dụ, impact đã duyệt). **LÀM THẾ NÀO** (chia PR, chọn loại test, contract)
nằm ở `research.md` / `plan.md` của plugin `omni-gem-sdlc` — không chép lại ở đây.

## Công cụ (plugin `omni-gem-sdlc`)

- **Soạn spec**: `/omni-gem-sdlc:spec start "<ý tưởng>" | start US-<ID> | resume | review | open | po | amend | status`,
  chạy từ repo sản phẩm; nháp nằm trong worktree `<hub>/.worktrees/<id>/`, checkout hub của bạn không bị switch.
- **Kiểm**: `omni-task spec-check US-<ID>` đọc luật từ chính các template này (đổi template = đổi luật; mốc mất thì
  báo `template-drift`). `omni-task spec-po US-<ID>` in các mục [PO] thành text thuần để gửi PO.
- **Duyệt = DoR**: người merge PR hub. `omni-task dor US-<ID>` chỉ đạt khi spec trên hub `main` không còn lỗi chặn,
  trạng thái `đã duyệt`, và commit đặt "đã duyệt" cùng mọi commit sau đó trên folder spec đều đến qua PR **đã merge**.
- **Truy vết**: `omni-task ac-coverage` so AC của spec với AC-ID trong **tên** test (comment, test skip không tính);
  `omni-task id-check` báo mọi `US-`/`AC-`/`BR-`/`Q-`/`MSG-`/`F-`/`ADR-` mà thay đổi trích nhưng hub không có.
- **Giao diện**: `/omni-gem-sdlc:ui start | resume | review | handoff | qa | sync` — xem mục UI/UX dưới.
- **Ship**: `omni-task spec-ship US-<ID>` liệt kê rule `đề xuất` và MSG cần chuyển (kèm ID trùng), `hub-scribe` chuyển
  chúng vào `system/business-rules.md` và `features/F-*` trong một PR hub nháp; `task done` đặt "đã ship".

## Vòng đời

| Bước | Ra gì | Ai soạn | Xong khi |
|---|---|---|---|
| Ý tưởng | README: Vấn đề, Kết quả & cách đo, Không làm | PO; AI chỉ làm gọn câu chữ | Vấn đề là một câu chuyện cụ thể · ≥ 2 dòng "Không làm" · có cách đo |
| Nghiệp vụ | README: Rule, Ví dụ = AC, Màn hình, Thông điệp, Nghiệm thu | Dev dẫn buổi ngồi chung (~45'); AI nháp ví dụ từ rule đã có | Rule một câu, không nhắc UI · mỗi rule có ca âm · mọi câu hỏi có owner |
| Hệ thống | `impact.md` | AI research (`rg`, LSP), dev sửa | Hàng bị đụng có bằng chứng · có dòng "Đã kiểm, không đụng" |
| Solution | `solution.md` (+ ADR nếu khó đảo ngược) | Dev, AI nháp | Đã chọn phương án, ghi ≥ 1 phương án bị loại |
| Giao diện | Canvas (Artifact "Design") + `ui.md` + `ui/*.png` | AI vẽ hi-fi bằng Design System; TL sửa bố cục; PO comment | Mọi AC có artboard hoặc lý do "không vẽ" · `ui-check` sạch · PO và TL đã xem |
| **Duyệt = Definition of Ready** | PR hub được người merge (merge = duyệt) | PO duyệt README và câu chữ trên ảnh · tech lead duyệt impact và bố cục | Không còn câu hỏi `Chặn = Có` |
| Code | Code, test, PR | `/omni-gem-sdlc:task` | DoD · mỗi AC có test mang AC-ID · `ui qa` đã chạy (hoặc bỏ qua có lý do), không còn High |
| Hub gate | `features/F-*`, rule đề xuất → `business-rules` | `/omni-gem-sdlc:hub-update` | README chuyển "đã ship" |

**Cỡ việc** theo đúng tiêu chí của `task start`. *small* (bug, chore, CR nhỏ): không cần folder — GitHub issue
≤ 20 dòng (vấn đề, 1–3 AC, "Không làm") và 3 dòng "Đụng / Đã kiểm, không đụng / Giữ nguyên" trong PR body.
*Epic*: one-pager ≤ 60 dòng (bảng story + lý do kinh doanh), PO duyệt trước rồi mới tách story.

**Trigger solution**: qua ranh giới web↔api↔DB hoặc hệ ngoài, đổi Prisma, đổi contract, hoặc ≥ 2 phương án.

## AI soạn gì, người quyết gì

| AI được nháp (người vẫn đọc và sửa) | Chỉ người quyết |
|---|---|
| Ca âm/biên suy ra từ rule **đã có** · hàng impact kèm bằng chứng · nháp diagram | Vấn đề, mục tiêu, ưu tiên · "Không làm" · hành vi giữ nguyên |
| Data dictionary, danh mục endpoint (sinh bằng script) · `F-*` sau merge | Phát biểu rule và **giá trị** của nó · câu chữ cho khách (MSG) · trả lời mọi `Q-` |
| Artboard hi-fi từ token và component có thật, dữ liệu seed · Design System sinh từ code | Câu chữ và giá trị trên ảnh (PO) · bố cục, component mới (TL) |

Gặp chỗ mơ hồ khi đang code: AI **dừng**, thêm `Q-` vào README, người trả lời rồi sửa README qua PR hub.

## UI/UX

Story có màn hình mới hoặc đổi được **vẽ và duyệt trước khi code**, rồi bản build được **so với bản duyệt** trước PR
web. Không cần designer: AI vẽ, TL quyết bố cục, PO quyết câu chữ và giá trị.

- **Design System** (Artifact, chỉ đọc) sinh một chiều từ code `omnigem-web` (`omni-task ds-sync`); sửa token ở code
  rồi `ui sync`. **Một canvas mỗi story** cài Design System đó; giá trị PO còn giữ hiện dạng `‹cần PO: …›`.
- `ui.md` (template [`ui.md`](ui.md)) nối canvas với spec: trạng thái ↔ artboard ↔ AC (mọi AC có chỗ, hoặc ghi lý
  do không vẽ), vùng ↔ field/seed/MSG/BR, component dùng lại / sửa / mới. `spec-check` đòi nó khi impact chạm màn
  hình; khách không thấy gì khác thì `Giao diện — <lý do>` trên dòng "Không áp dụng".
- **Duyệt**: PNG mỗi artboard vào `ui/` và cùng PR hub với README; người merge PR đó duyệt cả hai. Sau code,
  `ui qa` chụp route thật ở 390 và 1440 px, quét axe và so theo số vùng. Quy ước canvas, checklist review:
  [`../ui-kit.md`](../ui-kit.md).

## ID và truy vết

| Tiền tố | Là gì | Định nghĩa ở |
|---|---|---|
| `US-` | Story; tên folder | `specs/US-…/README.md` |
| `F-` | Feature như đang chạy | `features/F-<slug>.md` |
| `BR-<VÙNG>-nn` | Business rule | README (đề xuất) → `system/business-rules.md` sau khi ship |
| `AC-<story>-nn` | Một hàng trong bảng ví dụ | README |
| `Q-<story>-n` · `MSG-<VÙNG>-<TÊN>` | Câu hỏi mở · câu chữ hiển thị | README (MSG sau khi ship: `F-*`) |

Con khai báo cha: AC ghi BR; test ghi AC (`it("AC-B1-01: …")`); code ghi BR **chỉ ở chỗ hiện thực rule**
(`// BR-CONTACT-01`); commit ghi trailer đủ ID (`Refs: US-B1, AC-B1-01, AC-B1-02`). Chiều ngược tra bằng
`rg "AC-B1-\d{2}\b"` — luôn kèm `\d{2}\b`, vì `AC-A3` khớp cả `AC-A3a-…`. ID không tái sử dụng.

## Ngôn ngữ

- **Nghiệp vụ viết tiếng Việt có dấu**: spec, rule, AC, quyết định PO, `features/F-*`. Không bỏ dấu cho đỡ
  token — "da", "đá", "dạ" thành một chữ.
- **Định danh giữ nguyên, không dịch**: ID, `repo:path:symbol`, tên field, giá trị enum. Lần đầu một thuật ngữ
  nghiệp vụ gặp code thì ghi kèm định danh: "mệnh (`menhTags`)". Bảng đối chiếu đầy đủ ở `glossary-web`.
- **Mỗi file một ngôn ngữ, không giữ bản dịch song song** — hai bản là hai nguồn, sẽ lệch nhau.
- Quy ước code và chỉ dẫn cho model (`AGENTS.md`, skill, agent) viết tiếng Anh.

## Sửa tài liệu

- **Trước khi ship**: sửa thẳng tại chỗ qua PR hub có người approve, thêm một dòng Changelog. Không gạch xoá,
  không ghi chú "reconcile" ở đầu file.
- **Đổi hành vi đã ship**: change request = GitHub issue ≤ 20 dòng (đổi gì · vì sao · impact · ai duyệt).
  Lớn thì thành story mới. `features/F-*` sửa ở hub gate.
- **Rule mới thay rule cũ**: ô Lý do / nguồn của rule `đề xuất` ghi token `[thay BR-<VÙNG>-nn]` (đúng dạng, trong
  ngoặc vuông; chữ tự do như "không thay BR-…" không tính). Có hiệu lực khi rule mới ship: PR hub chuyển nó vào
  `business-rules.md` thì chuyển luôn rule cũ xuống `## Đã bỏ`, giữ ID, ghi `thay bởi <BR mới> (<US-…>)`.
- **Sau khi ship**: khi PR hub cuối của story đã merge, `/omni-gem-sdlc:spec retire <US-ID>` gỡ `impact.md`,
  `solution.md`, `ui.md`, `ui/` khỏi cây hub. README giữ mọi bảng ID, thêm dòng `Hiện trạng:` (tài liệu feature) và
  `Tài liệu quá trình:` trỏ `git show <sha>:<folder>/` — đọc bản cũ bằng lệnh đó. `spec amend` khôi phục folder.

## Checklist review rule và AC

Một ý (không "và/hoặc", "v.v.") · kiểm được (không "nhanh", "đẹp", "hợp lý", "hỗ trợ") · có lý do · có ca âm ·
nói *cái gì* chứ không nói *làm thế nào* (không "dropdown", "gọi API"). Câu phủ định trên văn bản tự do đổi thành
"hiển thị đúng MSG-…". Lý do đầy đủ của chuẩn: `docs/research/2026-12-09-ba-doc-standard/10-omni-ba-doc-standard.md`.
