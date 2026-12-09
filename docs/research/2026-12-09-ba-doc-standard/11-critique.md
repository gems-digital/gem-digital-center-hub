# 11 — Phản biện chuẩn tài liệu BA (`10-omni-ba-doc-standard.md`)

> Người phản biện độc lập, đọc với bốn vai: dev sẽ code từ tài liệu, QA, chủ shop/PO không kỹ thuật, và người thiết kế
> workflow cho AI coding agent. Đã đọc toàn bộ file 10, lướt 01–06, đối chiếu với code (`omnigem-web`, `omnigem-api`),
> hub (`INDEX.md`, `features/_TEMPLATE.md`, ADR-002) và plugin `omni-gem-sdlc` (skills `task`, `research`, `plan`).
> Các snippet Mermaid được chạy lại bằng `mmdc` 11.15.0.

## 0. Kết luận

Hướng đi đúng: rule + ví dụ là trung tâm, tách dự định và hiện trạng, impact phải có bằng chứng, câu hỏi mở chặn
việc code. Nhưng bản đề xuất **đang tái tạo đúng các bệnh mà audit 06 đã chẩn đoán**:

- **Nặng.** 5 file và khoảng 350 dòng cho mỗi feature. Ba track nghiên cứu (01 §5, 02 §15, 04 §0/§5) đều khuyên **1 file, ≤ ~150 dòng**.
- **Trùng với plugin đang chạy.** `impact.md` gần như là `research.md`, còn `slices.md` cộng solution §5/§7 gần như là `plan.md`.
- **Nhiều biệt ngữ** mà PO không đọc được.
- **Cơ chế sửa append-only có gạch xoá**, tức đúng kiểu "ghi chú reconcile" mà audit 2.2 đã chê.

Ngoài ra có lỗi kỹ thuật: 4 dòng `classDef` mà chuẩn bảo "chép nguyên" **làm Mermaid báo lỗi parse**.

Dev hoặc AI đi được từ Spec + Impact sang code và unit test cho **logic thuần**. Phần **UI** thì chưa, vì vẫn còn câu hỏi về vị trí, kiểu hiển thị, và việc trên trang chi tiết có hai lối Messenger (xem mục 2).

---

## 1. Vấn đề, xếp theo mức nghiêm trọng

### CRITICAL

**C1. Chạy song song, trùng lặp với plugin `omni-gem-sdlc` đang hoạt động**
- *Vị trí:* §2.2 bước 3–6, §4.3 (impact), §4.4 §5/§7 (contract, AC → test), §4.5 (slices), §6.4.
- *Vấn đề:*
  - Skill `research` đã sinh `research.md` gồm "Hiện trạng / Lệch dự định ↔ hiện trạng / File-symbol liên quan / Câu hỏi mở", mỗi khẳng định kèm `path:symbol`, tối đa 60 dòng. Đó chính là `impact.md`.
  - Skill `plan` đã có "PR dự kiến (lát dọc + demo)", "Chiến lược test" (bảng theo AGENTS.md), "Contract" (skill `contract-check`) và "cổng hub". Các mục này trùng `slices.md`, solution §7 và §5.
  - Kết quả: mỗi sự thật được viết **hai lần**, một lần ở hub (đóng băng), một lần ở `.omni/tasks` (local). Như vậy P1 "mỗi sự thật một chỗ" bị vi phạm ngay ở tầng quy trình.
  - §6.4 còn mô tả những hành vi mà plugin **không có**: `task start` cảnh báo khi DoR chưa đạt, `research` xác minh từng dòng impact, reviewer liệt kê AC chưa có test. Đây là chuẩn viết trên giấy, chưa có công cụ nào chạy.
  - Ngoài ra, `slices.md` được viết ở bước DoR, **trước** bước research code của plugin. Điều này ngược với 04 §4.2: "Task breakdown viết trước khi research code thì plan sai từ gốc".
- *Cách sửa:*
  - Hub chỉ giữ **WHAT** (brief, rule, ví dụ, AC) và **impact đã ký**. **Bỏ `slices.md` và solution §7.** Plan của plugin đã làm việc chia lát và chọn loại test. Cột "Demo/UAT cho người không kỹ thuật" thì chuyển vào spec thành mục "Cách nghiệm thu".
  - Solution §5 (contract) thì trỏ sang `contract-check`, không chép bảng.
  - Skill `research`: khi có `impact.md` đã ký, `research.md` chỉ ghi **phần lệch so với impact** (≤ 15 dòng), không viết lại từ đầu.
  - Viết §6.4 thành **backlog plugin có version** (ví dụ v0.2.0) với các mục: `task start` đọc `specs/US-*/` và cảnh báo DoR; `research` đọc `impact.md`; reviewer chạy script phủ AC (mục 6.3); `hub-scribe` ghi DIS. Chưa có bản plugin đó thì ghi rõ §6.4 là "dự kiến".

**C2. Quá nặng so với chính research và anti-goal; trùng lặp ngay trong folder**
- *Vị trí:* TL;DR 1, §3.1 (ngân sách), §4.1–4.5; độ dài của chính file 10 (861 dòng).
- *Vấn đề:*
  - Ngân sách ≈ 350 dòng/feature, gấp hơn 2 lần mức 01/02/04 đề xuất (một file ≤ 150 dòng). 05 §8 còn nói IA chỉ cần khi chạm ≥ 2 vùng.
  - Trong folder, cùng một nội dung bị viết lại nhiều lần:
    - **Luồng chính** vẽ hoặc viết **3 lần**: README "Luồng chính", spec §3 swimlane, spec §4 các bước use case.
    - **Phạm vi** viết 2 lần: README no-gos và spec §2 Out ("lặp lại no-gos ở README nếu cần").
    - **BR → Ví dụ → AC** là ba lớp cho cùng một nội dung. Trong worked example, AC-B1-01 chỉ nói lại ví dụ #1 và #3, AC-B1-03 nói lại ví dụ #2.
    - **Câu hỏi mở** nằm ở 2 bảng: spec §12 và impact §7.
  - Chính chuẩn dài 861 dòng. Team phải đọc ngần ấy để học quy trình, đúng loại bloat mà anti-goal cảnh báo.
- *Cách sửa:*
  - Mỗi feature chỉ **2 file**:
    - `README.md` (brief + spec, ≤ 150 dòng);
    - `impact.md` (≤ 60 dòng, theo đúng 05).
  - `solution.md` chỉ viết khi có trigger, và ADR riêng.
  - Bỏ spec §1 (bảng actor, gộp vào dòng Trigger của use case). Chỉ giữ **một** biểu diễn luồng: hình ở README, hoặc các bước use case, không cả hai.
  - **Bảng ví dụ chính là AC**: thêm cột `AC-ID` và mỗi hàng là một AC. Given/When/Then chỉ dùng cho 1–3 kịch bản xuyên màn hình, đúng như 02 §6 đã khuyên. Hiện chuẩn lại bắt buộc mọi AC phải viết G/W/T (§2.2 exit checklist), tức là trái với 02.
  - Chỉ có một bảng Câu hỏi mở, đặt ở README.
  - Tách chuẩn thành: `specs/_templates/README.md` (≤ 80 dòng, "làm thế nào"), các template tự mang hướng dẫn trong comment HTML, và `diagram-kit.md` (≤ 120 dòng). Phần lý do và nguồn để lại trong thư mục research.

**C3. Bảng màu "chép nguyên" làm vỡ mọi diagram**
- *Vị trí:* §5.2, khối `classDef` trong fence `text`.
- *Vấn đề:* Mỗi dòng `classDef` có comment `%% …` ở cuối dòng. Mermaid chỉ nhận `%%` khi nó đứng đầu dòng. Đã thử bằng `mmdc 11.15.0`: `Parse error on line 3: … got 'UNICODE_TEXT'`. Ai làm đúng chỉ dẫn "chép nguyên 4 dòng" sẽ được một diagram không render. Các snippet khác chạy được vì chúng chép tay `classDef` **không có** comment. Khối này nằm trong fence `text` nên không qua bước kiểm render.
  Thêm nữa, `classDef` không đặt `color:` cho chữ. Trên GitHub ở dark mode, theme tối thường cho chữ màu sáng, đặt lên nền pastel sẽ khó đọc. Cần kiểm thực tế, nhưng thêm `color:` thì rẻ và loại được rủi ro này.
- *Cách sửa:* Thay bằng khối Mermaid hợp lệ, comment nằm trên dòng riêng, và có thêm màu chữ:
  ```text
  %% Bảng màu Omni Gem: new = mới · chg = sửa · risk = rủi ro regression · same = có sẵn/không đụng
  classDef new  fill:#dff5e3,stroke:#1a7f37,stroke-width:2px,color:#1f2328
  classDef chg  fill:#fff4d6,stroke:#9a6700,stroke-width:2px,color:#1f2328
  classDef risk fill:#ffebee,stroke:#c62828,stroke-width:2px,color:#1f2328
  classDef same fill:#f5f5f5,stroke:#999,stroke-dasharray:3 3,color:#1f2328
  ```
  Bản sửa này đã render được bằng `mmdc`. Thêm một job CI ở hub chạy `mmdc` trên mọi block ```` ```mermaid ```` (máy đã có `/opt/homebrew/bin/mmdc`). Lưu ý GitHub có thể dùng bản Mermaid cũ hơn, nên vẫn giữ bước xem preview.

### HIGH

**H1. Cơ chế "đóng băng + append-only + gạch xoá" tái tạo lỗi của audit 2.2 và 2.3**
- *Vị trí:* TL;DR 2, P8, §4.1 "Sửa đổi", §4.6 quy tắc sửa, §4.3 §9 "Sau merge", status riêng ở đầu từng file.
- *Vấn đề:*
  - Bảng `## Sửa đổi` cùng các dòng `~~…~~ → CR-nnn` bắt người đọc **tự ghép bản hiện hành trong đầu**. Audit 2.2 chê chính điều này ("ghi chú reconcile").
  - **Mỗi file một status** (draft (AI) / review / signed-off) sẽ lệch nhau, đúng như audit 2.3 (SD "APPROVED" trong khi tài liệu cha "DRAFT").
  - `signed-off @<hub-sha>` không thể ghi đúng trong chính commit mà nó trỏ tới. Phải có commit thứ hai, và commit đó lại đổi sha.
  - `impact.md` §9 được điền sau khi merge, tức là ghi vào tài liệu "đã đóng băng". DIS lại được ghi ở **hai nơi**: impact §9 và FEAT "Lệch so với dự định".
  - Mọi câu hỏi phát sinh lúc implement đều thành CR, vì baseline là DoR, tức trước khi code. Một team 2–3 người sẽ bỏ quy trình sau tuần đầu.
- *Cách sửa:*
  - Chỉ **một** dòng status, đặt ở README.
  - **Chữ ký = approve PR hub trên GitHub** (ghi URL PR). Baseline sha để plugin ghi vào `task.json` lúc `task start`, không viết tay vào tài liệu.
  - **Trước khi ship**: sửa thẳng tại chỗ qua PR hub có người approve, thêm 1 dòng changelog (ngày · đổi gì · ai duyệt). Git đã là bản lịch sử.
  - **CR chỉ dùng khi đổi hành vi đã ship.**
  - DIS chỉ ghi ở FEAT. Bỏ §9 của impact.

**H2. Biệt ngữ chặn người đọc không kỹ thuật, trái với audit 2.7**
- *Vị trí:* spec §5 cột "Loại" (Fact/Constraint/Action enabler/Inference/Computation), "EARS", §7 "Hit policy U | F", §4 "Extensions 2a / Minimal guarantee", §10 "Planguage: Scale · Meter · Goal · Tolerable", impact "C/M/D/—", "AIS/CIS/DIS", "blast radius", "appetite", "no-gos", "degrade", "baseline @hub-sha".
- *Vấn đề:*
  - Audit nói người không kỹ thuật "dừng lại ở dòng 6 của PRD" vì biệt ngữ gate/agent. Chuẩn mới thay bằng biệt ngữ học thuật của BA.
  - Cột "Loại" theo Wiegers không giúp ai ra quyết định gì trong một team 3 người.
  - Hit policy là khái niệm của DMN.
- *Cách sửa:*
  - Bỏ cột Loại.
  - Bỏ hit policy, thay bằng quy định "các hàng của bảng quyết định không được chồng lên nhau, phủ hết mọi tổ hợp".
  - Planguage đổi thành "Chỉ số | Đo bằng | Mục tiêu | Mức chấp nhận".
  - Heading viết tiếng Việt thường: "Thời gian cho phép" thay cho Appetite, "Không làm" thay cho No-gos, "Trang vẫn hiện nhưng thiếu dữ liệu" thay cho Degrade.
  - Mỗi mục spec ghi **người cần đọc** (👤 PO · 🧪 tester · 💻 dev). PO chỉ cần đọc: Vấn đề, Không làm, Rules, Ví dụ, Thông điệp, Cách nghiệm thu.
  - Thêm một bảng thuật ngữ quy trình ≤ 10 dòng trong `_templates/README.md`.

**H3. Quá nhiều tài liệu "sống" viết tay, sẽ mục**
- *Vị trí:* §3.2 (7 tài liệu `system/*`), catalog (b) và (c), BR catalog cột "Dùng ở FEAT", glossary cột "Code", migration bước 1 ("`system/` khung rỗng").
- *Vấn đề:*
  - Audit 2.9 cho thấy team chưa giữ nổi **một** mục "Tính năng (hiện trạng)" trong INDEX. Chuẩn mới thêm 7 tài liệu sống mà hub-scribe phải cập nhật sau mỗi PR.
  - Interface catalog "endpoint → DTO → Zod → consumer → cache → FEAT" bảo trì bằng tay là thứ code tự trả lời được.
  - CRUD matrix "entity × UC" lại khoá theo UC-ID, trong khi UC đang bị archive.
  - Cột "Dùng ở FEAT" là link ngược viết tay, trái với P6 ("chiều ngược sinh bằng `rg`").
  - Tạo khung rỗng cho các file `system/*` rồi để template trích dẫn chúng sẽ lặp lại audit 2.4 (trỏ tới thứ không có nội dung).
- *Cách sửa:*
  - Chỉ giữ **3** tài liệu sống viết tay: `glossary.md`, `business-rules.md` (bỏ cột "Dùng ở"), và `features/FEAT-*`.
  - **Sinh** data dictionary từ comment `///` trong `schema.prisma`. Schema hiện đã có comment nghiệp vụ, ví dụ `code … // used as ?ref= for Messenger`, `priceVnd … // null = price not set`. Nghĩa của "null" và "ai sửa" nên nằm ở đó, cạnh field.
  - Sinh ERD và interface catalog bằng script (`rg "@Controller|@Get"`, `lib/schemas/*`), không viết tay.
  - Hoãn CRUD matrix tới khi có CRM.
  - `nfr.md` và `events.md` chỉ tạo khi có số liệu hoặc event **đầu tiên**. Không tạo file rỗng.

**H4. Các ví dụ mẫu dạy sai rule, mà đây là phần sẽ bị chép nhiều nhất**
- *Vị trí:* §5.2 snippet G, B, D.
- *Vấn đề:*
  - **G (giá):** code `web:lib/utils/formatters.ts:priceLabel` trả "Liên hệ để biết giá" khi `priceVnd === null`, **kể cả khi** `contactForPrice = false`.
    - R2 ghi "Giá VND" cho mọi `false`, tức là đòi hiển thị một giá đang null.
    - Bảng coi `priceVnd = null` là câu hỏi mở, trong khi code đã quyết.
    - R3/R4 (ngưỡng `SiteConfig`) **chưa có trong code**. Bước migration 3 lại định seed `business-rules.md` (tài liệu *hiện trạng*) bằng bảng này, tức là trộn dự định vào hiện trạng, trái với P3.
    - Nhãn "Liên hệ" khác chữ "Liên hệ để biết giá" trong code.
  - **B (swimlane):** hình thoi "Sản phẩm có mã?" có hai nhánh Có/Không cùng đi tới một node. Hình không mang thông tin gì và vi phạm chính quy tắc §5.1 "mỗi nhánh ≥ 1 test".
  - **D (state table):**
    - Ký hiệu ✗ mơ hồ: lúc có nghĩa "không xảy ra", lúc lại là "✗ (giữ nguyên)".
    - `AllProducts` + "không SP khớp" bị đánh ✗, nhưng catalog rỗng là ca có thật, lẽ ra phải sang `Empty`.
    - Không mô hình hoá việc sort khi chưa có bộ lọc.
    - Tester sẽ viết test âm cho một hành vi sai.
- *Cách sửa:*
  - Viết lại G theo code: `contactForPrice=true` hoặc `priceVnd=null` → "Liên hệ để biết giá"; còn lại → giá. Các hàng ngưỡng để trong spec của story làm ngưỡng, có nhãn "dự định".
  - Ở B, thay hình thoi bằng một nhánh thật.
  - Ở D, định nghĩa hai ký hiệu riêng: "— không thể xảy ra" và "= giữ nguyên trạng thái". Sửa ô catalog rỗng, thêm sự kiện sort.
  - Đóng dấu mỗi snippet "đã kiểm với code @sha" như worked example đang làm.

**H5. "Swimlane" bằng `flowchart` + `subgraph` không ra làn trên GitHub; màu delta không dùng được cho sequence và ER**
- *Vị trí:* §5.1 B, §5.2 B, spec §3, §5.3 quy tắc 2.
- *Vấn đề:*
  - Render thử snippet B và swimlane của worked example: mỗi `subgraph` thành một **cột hộp đặt cạnh nhau** theo thứ tự flow, không phải các làn song song. Khi luồng **quay về** một actor đã gặp (khách → web → api → web → khách), Mermaid không đặt được node đó vào cột cũ. Kết quả là mũi tên đi ngược, cắt chéo, `direction` trong subgraph bị bỏ qua.
  - `sequenceDiagram` không hỗ trợ `classDef`, nên quy tắc "màu chỉ theo 4 classDef + chữ (mới)/(sửa)" không áp dụng được cho sequence.
  - Hỗ trợ `classDef` của `erDiagram` phụ thuộc phiên bản Mermaid, mà bản GitHub có thể cũ hơn.
- *Cách sửa:*
  - Luồng có ≥ 2 actor và có chuyển giao qua lại: dùng `sequenceDiagram` với các participant `actor` (đọc như làn, có `alt`/`opt`), hoặc một bảng "Bước | Ai | Làm gì | Chuyển cho ai".
  - `flowchart`+`subgraph` chỉ dùng khi luồng đi một chiều trái → phải.
  - Delta trong sequence thì đánh dấu bằng khối `rect rgb(223,245,227)` cộng chữ "(mới)" trong nhãn message. Delta trong ER thì ghi "(mới)" trong nhãn quan hệ hoặc comment thuộc tính.

**H6. Không có chỗ cho màn hình: dev/AI phải đoán UI, PO phải đọc bảng thay vì nhìn hình**
- *Vị trí:* spec (§2.2 "BR không nhắc UI", checklist "không có dropdown"); §5.5 chỉ nhắc Excalidraw/Figma như công cụ.
- *Vấn đề:*
  - Giữ rule độc lập với UI là đúng, nhưng spec **không có mục nào** cho bản phác màn hình hay ảnh chụp có chú thích.
  - AC-B1-04 "cạnh lối liên hệ có mã SP" không cho biết vị trí, cách hiển thị trên mobile và desktop, là nút hay link, dùng lại component nào.
  - Một BA lão luyện luôn gửi kèm wireframe lo-fi. Chủ shop hiểu hình nhanh hơn bảng 8 cột.
- *Cách sửa:* Thêm mục tuỳ chọn "Màn hình" trong spec, ≤ 1 ảnh: ảnh chụp màn hình hiện tại có khoanh vùng thay đổi, hoặc `.excalidraw.svg`. Kèm một dòng "Dùng lại: `components/…`". Rule vẫn giữ không nhắc UI.

**H7. Bỏ mất bảng As-is → To-be → Gap**
- *Vị trí:* §4.3 §1 chỉ có "Thay đổi trong một câu"; template 05 §4 có bảng này nhưng chuẩn đã bỏ.
- *Vấn đề:* Đây là bảng trả lời trực tiếp nhất câu hỏi của người dùng: "feature là gì, đổi gì so với hôm nay". Nó cũng chính là thứ skill `research` đang tính ("Lệch dự định ↔ hiện trạng").
- *Cách sửa:* Giữ câu một dòng làm tiêu đề, thêm bảng 3–5 hàng `Hôm nay (code/FEAT) | Sau khi làm (AC) | Việc phải làm`. Bảng này đủ để PO đọc impact mà không cần hiểu cột `repo:path:symbol`.

### MEDIUM

**M1. Bảng impact 16 hàng × 7 cột, hàng nào cũng bắt buộc**
- *Vị trí:* §4.3 §3.
- *Vấn đề:* Phần lớn hàng sẽ là "—", nhưng mỗi hàng vẫn cần "Cách xác định". Tech lead phải đọc 16 hàng nhiễu để tìm 4 hàng thật. Trong khi đó lại thiếu ba hàng: dữ liệu cá nhân/consent (Nghị định 13/2023 về bảo vệ dữ liệu cá nhân, Epic C lead form), màn hình nhập liệu trong CMS (React-Admin), và câu chữ MSG.
- *Cách sửa:* Bảng chỉ liệt kê hạng mục **bị đụng**. Các hạng mục còn lại gom thành một dòng có bằng chứng, ví dụ `Đã kiểm, không đụng: Prisma (đọc schema.prisma) · SEO (rg sitemap) · Cache (rg cacheTag)…`. Như vậy vẫn giữ được ngữ nghĩa "đã kiểm" khác "chưa kiểm" của P7. Bổ sung ba hàng còn thiếu vào danh sách hạng mục.

**M2. "Mỗi BR ≥ 1 ca âm + ≥ 1 ca biên" ép phải viết ví dụ độn**
- *Vị trí:* P4, §2.2 bước 2, DoR ★3.
- *Vấn đề:* Rule kiểu Fact hoặc ràng buộc câu chữ (BR-CONTACT-03 "không hứa…") không có biên. Bắt buộc thì AI sẽ bịa ví dụ biên.
- *Cách sửa:* Chỉ bắt buộc ca biên khi rule có ngưỡng, khoảng, định dạng hoặc độ dài. Đổi "ví dụ có số liệu thật" thành "ví dụ cụ thể (giá trị thật)".

**M3. "Hành vi giữ nguyên" là văn xuôi, không kiểm được**
- *Vị trí:* spec §2, impact §4.
- *Cách sửa:* Mỗi dòng phải trỏ tới **test đang có** (`file › tên test`) hoặc trở thành một AC âm. Nếu chưa có test thì slice 1 phải viết thêm. Worked example đang làm được một nửa (AC-B1-03).

**M4. "Mục [T] không dùng thì xoá hẳn, đừng ghi N/A"**
- *Vị trí:* §4 quy ước.
- *Vấn đề:* Reviewer không phân biệt được mục bị bỏ có chủ ý hay bị quên. Điều này trái 03 §5 ("N/A — lý do") và trái tinh thần "—" ≠ ô trống của P7.
- *Cách sửa:* Thêm một dòng cuối spec: `Không áp dụng: §7 (không có entity có status) · §8 (không đổi dữ liệu)`.

**M5. Lỗ hổng trong scheme ID**
- *Vị trí:* §6.1–6.3, migration "chuẩn hoá `(US-A2 AC3)` → `AC-A2-03`".
- *Vấn đề:*
  - `rg "AC-A3"` khớp cả `AC-A3a-…`, vì `taskIdPattern` của plugin cho phép `US-A3a`. `AC-A1` cũng khớp `AC-A10`.
  - Trailer `Refs: AC-B1-01..04` không grep ra được `AC-B1-02` hay `AC-B1-03`.
  - BR được "định nghĩa một chỗ" (catalog), nhưng spec §5 cũng có cột "Phát biểu" đầy đủ. Không có quy tắc khi nào phát biểu chuyển từ spec sang catalog.
  - MSG (câu chữ đang hiển thị) lại được định nghĩa trong spec, mà spec là tài liệu đóng băng.
  - Test hiện tại đặt tên kiểu `(AC1)` hoặc `(US-B1)` (`collection-filter.test.ts:83`, `facebook.test.ts:17`). Đổi tên hàng loạt sẽ tạo churn.
- *Cách sửa:*
  - Grep theo dạng `AC-B1-\d{2}\b`. Trailer liệt kê ID đầy đủ.
  - Quy tắc BR: spec đề xuất BR (trạng thái "đề xuất"). Ở hub gate, phát biểu chuyển sang catalog và hàng trong spec chỉ còn ID.
  - MSG sau khi ship nằm ở FEAT.
  - Chỉ đổi tên test khi file đó được chạm tới, và ghi bảng ánh xạ AC cũ → mới trong FEAT.

**M6. Truy vết dựa trên lệnh chạy tay, sẽ không ai chạy**
- *Vị trí:* §6.3.
- *Cách sửa:*
  - Đưa script `comm want/have` vào reviewer hoặc `task open` của plugin.
  - Thêm CI ở hub kiểm **ID treo**: mọi `BR-`/`AC-`/`ADR-` xuất hiện trong code hoặc test phải tồn tại trong hub. Đây là thuốc trực tiếp cho audit 2.4, nơi code còn trích "HLD B.5" không tồn tại.

**M7. Vai trò không khớp với team nhỏ; PO không dùng GitHub**
- *Vị trí:* bảng sign-off ở §4.1 (PO, Tech lead, Tester), §2.2 (BA/analyst, three amigos).
- *Vấn đề:* Team chỉ vài người. Ai là tester? Chủ shop có approve được PR không?
- *Cách sửa:*
  - Thêm bảng vai thay thế: tester = dev không viết code của story đó, hoặc tech lead.
  - PO ký bằng cách đọc README đã render (GitHub mobile). Nếu PO không dùng GitHub thì tech lead ghi lại `PO: Yes — qua Zalo, 2026-12-10` và đính bằng chứng.

**M8. Chưa phục vụ feature CMS/CRM**
- *Vị trí:* cả template spec.
- *Vấn đề:* Template thiên về website khách hàng. Feature admin như quản lý lead (Epic C) hay SiteConfig cần bảng **vai trò × hành động** (ai được xem/sửa/xoá), validation form nhập liệu và audit log.
- *Cách sửa:* Thêm mục tuỳ chọn "Quyền" (bảng role × hành động). Mục này bắt buộc khi hàng "Role/quyền" trong impact có đụng.

**M9. Ba cỡ việc không khớp hai cỡ của plugin**
- *Vị trí:* §2.3.
- *Cách sửa:* Map tường minh: CR/bug/chore = plugin `small`; Feature/Epic = plugin `large`. Dùng **chính** tiêu chí "large" của skill `task` (đổi contract, đổi Prisma, thêm route, > 1 repo) làm tiêu chí phải có `impact.md`.

**M10. Lệnh trong template có lỗi nhỏ**
- *Vị trí:* §4.3 §4, §6.3.
- *Vấn đề:*
  - `npx vitest related <files>` thiếu `--run`, trong khi config plugin dùng `npx vitest related --run {files}`. Chạy trong TTY sẽ vào watch mode.
  - Impact §4 chỉ có `-g '*.test.*'`, bỏ sót Playwright `e2e/*.spec.ts`, trong khi chuẩn bảo test e2e cũng mang AC-ID.
- *Cách sửa:* Dùng đúng lệnh trong `.claude/omni-sdlc.json`. Thêm `-g '*.spec.*'`.

**M11. Quá nhiều cổng so với độ lớn feature**
- *Vị trí:* §2.1–2.2 (5 lần ký), Example Mapping 25' cộng buổi 60'.
- *Vấn đề:* Một feature có appetite 2 ngày phải qua 5 lần ký.
- *Cách sửa:* Chỉ **một** sự kiện ký: approve PR hub, trong đó PO duyệt phần README và tech lead duyệt impact. Lần approve đó chính là DoR. Cổng "Ý tưởng" riêng chỉ cần cho epic.

### LOW

- **L1.** Header metadata (6–8 trường) lặp ở từng file. Chỉ giữ ở README.
- **L2.** Tham chiếu "bằng heading" (§5.3 quy tắc 9): anchor có dấu tiếng Việt sẽ vỡ khi đổi heading. Nên dùng nhãn ngắn ổn định, ví dụ `### [State] Bộ lọc`.
- **L3.** `verified-at` của FEAT chỉ có một `<repo>@<sha>`. FEAT trải trên web + api cần ghi được hai sha.
- **L4.** "Đọc xong trong khoảng 15 phút" không kiểm được. Giữ ngân sách dòng làm thước đo duy nhất.
- **L5.** Exit checklist bước 1 "Kết quả đo được" mâu thuẫn với worked example: EV-click_contact chưa có hạ tầng (Q-B1-2). Cho phép ghi "đo bằng quan sát: hỏi nhân viên inbox sau 2 tuần".

---

## 2. Dev/AI có đi thẳng từ Spec + Impact sang code + unit test được không?

Thử bằng chính worked example US-B1:

| Phần việc | Đi được không hỏi? | Còn phải hỏi gì |
|---|---|---|
| Logic `buildMessengerUrl` (BR-CONTACT-01, ví dụ 1–3) | **Được.** Bảng ví dụ chép thẳng thành `it.each`; path và symbol đã đúng với code (`lib/config/facebook.ts`, test `(US-B1)` có sẵn) | — |
| Ví dụ 4 (`VB 001`) | Được tạm: Q không chặn, giữ hành vi hiện tại | Nên ghi rõ "chưa quyết thì giữ hành vi hiện có, không viết test cho ca này" |
| CTA trên trang chi tiết (AC-B1-01/02/04) | **Không** | Vị trí trên trang, mobile và desktop, nút hay link, dùng lại component nào (không có mục Màn hình, xem H6) |
| Hai lối Messenger trên cùng trang | **Không** | "Hành vi giữ nguyên" bắt widget nổi **không có** `ref` trên mọi trang, nên trang chi tiết sẽ có hai lối: một có mã, một không. Đây là quyết định UX mà spec chưa nêu. BA lão luyện sẽ đặt thành Q |
| AC-B1-04 "không có câu nào hứa…" | Khó tự động | Một khẳng định phủ định trên văn bản tự do không test được. Nên đổi thành "hiển thị đúng `MSG-CONTACT-HINT`" và khớp regex (AGENTS.md) |
| Analytics `click_contact {channel, productId}` | Chặn (Q-B1-2) | Payload dùng `productId` hay `code`? Cũng nên ghi thành Q |
| Chọn file test, loại test | Plugin `plan` lo | Không cần `solution.md` §7 (xem C1) |

Tóm lại: **logic thuần** thì được, và đây là điểm mạnh thật của chuẩn. **UI** thì chưa được, vì chưa có mục Màn hình và chưa có câu hỏi về việc có hai lối liên hệ trên cùng trang.

---

## 3. Năm phần mạnh nhất, nên giữ

1. **Tách Dự định và Hiện trạng** (P3, §3.2): FEAT là tài liệu sống, cập nhật ở hub gate, và agent đọc FEAT trước spec. Cách này khớp với INDEX và plugin hiện có, và chặn đúng lỗi "AI đọc spec cũ như hiện trạng".
2. **Chuỗi Rule → bảng ví dụ → `it.each` có ID trong tên test, chiều ngược sinh bằng `rg`** (P4, P6, §6.3). Không cần RTM viết tay, và khớp AGENTS.md ("pure logic is tested directly").
3. **Bảng impact có cột "Cách xác định"**, quy ước "—" (đã kiểm) khác ô trống (chưa kiểm), và vòng phản hồi DIS (P7). Đây là cơ chế chống AI bịa tốt nhất trong cả bộ. Worked example cho thấy cơ chế này chạy được: mọi path đều đúng với code, và tôi đã kiểm lại.
4. **Câu hỏi mở là hàng rào** (P9): có cột `Chặn?`, AI phải dừng và thêm `Q-`, kèm bảng "AI được soạn / chỉ người quyết" (§2.4). Nhờ đó Q-B1-1 (trang chi tiết chưa tồn tại) đã được bắt **trước** khi code.
5. **Kỷ luật diagram**: dòng `Câu hỏi:` trước hình, chỉ vẽ delta, bảng màu và legend cố định, dùng bảng cho tổ hợp, có danh sách "không vẽ", cùng bảng giữ/bỏ khoảng 50 diagram chapter-forge (§5.6, khớp audit 06 §3: giữ khoảng 12). Cộng thêm **no-gos** và cột **Demo/UAT "mở URL nào, làm gì, thấy gì"** cho người không kỹ thuật.

---

## 4. Hình dạng đề xuất sau khi sửa (để so sánh)

```text
specs/US-<ID>-<slug>/
  README.md   ≤ 150 dòng — 1 status, 1 changelog, 1 bảng Q
              Vấn đề · Kết quả & cách đo · Không làm · [Màn hình] · Luồng (1 hình HOẶC bước)
              · Rules (ID, phát biểu, lý do) · Ví dụ = AC (cột AC-ID) · [Bảng quyết định/state]
              · Thông điệp (MSG) · [Quyền] · Cách nghiệm thu (URL → làm gì → thấy gì)
              · Câu hỏi mở · Không áp dụng: …
  impact.md   ≤ 60 dòng — As-is → To-be → Gap · bảng hạng mục BỊ ĐỤNG (+1 dòng "đã kiểm, không đụng")
              · Giữ nguyên (mỗi dòng → test) · Phụ thuộc
  solution.md chỉ khi có trigger (contract/Prisma/hệ ngoài/≥ 2 phương án) — phương án + sequence
Ký = approve PR hub (PO: README, tech lead: impact). Slices, test strategy, contract → plan.md của plugin.
Sống viết tay: glossary · business-rules · FEAT-*. Sinh tự động: data dictionary, ERD, interface catalog.
```
