# 02 — Viết requirement để dev và tester dùng được

> Track: viết requirement để dev, tester và người đọc không chuyên đều dùng được.
> Ví dụ lấy từ chính code Omni Gem (`lib/content/collection-filter.ts`,
> `lib/content/budgets.ts`, `lib/utils/formatters.ts`). Riêng lead form là ví dụ
> giả định.
> Nhãn: **[Classic]** = thực hành kinh điển có nguồn; **[Opinion]** = khuyến nghị
> của tài liệu này cho Omni Gem.

## 0. Kết luận nhanh

1. **Đơn vị trung tâm là *Rule*, không phải story hay use case.** Story là tấm thẻ để mở
   cuộc trao đổi. Use case kể luồng đi. Rule (business rule, có ID) mới là thứ map 1:1
   sang test. Chuỗi cần giữ là **Rule → Examples → Test cases** [Classic: Wynne, Adzic].
2. **Mỗi rule phải có ít nhất một ví dụ cụ thể có số liệu thật**, gồm ít nhất một ca âm
   (negative) và các ca biên (boundary). Rule nào không ra được ví dụ thì chưa hiểu xong
   [Classic: Volere "fit criterion", Adzic].
3. **Logic có từ 2 điều kiện trở lên thì dùng decision table. Vòng đời có từ 3 trạng thái
   trở lên thì dùng state table hoặc `stateDiagram-v2`.** Đừng viết logic phức tạp thành
   văn xuôi [Classic: Wiegers ch.12; ISTQB].
4. **Acceptance criteria viết declarative** (nói cái gì, không nói bấm nút nào). Logic
   thuần dùng checklist rule. Hành vi người dùng xuyên màn hình dùng Given/When/Then
   [Classic: North, Cucumber docs].
5. **Bốn bảng tra cứu thay cho văn xuôi:** Business Rules catalog, Data dictionary
   (field spec), Message catalog, Glossary. Mỗi bảng có cột "Code" trỏ tới file hoặc
   identifier để dev và AI kiểm được [Classic: Wiegers, BABOK; Opinion: cột Code].
6. **NFR phải đo được** (Scale, Meter, Goal, Tolerable theo Planguage). "Nhanh" không phải
   là requirement [Classic: Gilb].
7. **Use case fully-dressed chỉ dùng cho luồng nhiều actor hoặc nhiều hệ thống** (ví dụ
   lead → CRM). Feature nào chỉ hiển thị dữ liệu thì dùng story kèm rules là đủ [Opinion,
   dựa trên Cockburn "brief/casual/fully dressed"].

---

## 1. Thế nào là một requirement "tốt"? (tiêu chí để review)

**[Classic] ISO/IEC/IEEE 29148:2018 §5.2.5** liệt kê 9 đặc tính của một requirement đơn lẻ.
Sáu đặc tính tự kiểm được ngay trên câu chữ: *Unambiguous, Singular, Complete, Verifiable,
Appropriate, Conforming*. Ba đặc tính cần biết thêm bối cảnh dự án mới kiểm được:
*Correct, Feasible, Necessary*.
Nguồn: bản preview ISO 29148 (https://cdn.standards.iteh.ai/samples/72089/62bb2ea1ef8b4f33a80d984f826267c1/ISO-IEC-IEEE-29148-2018.pdf).

**[Classic] Volere (Robertson & Robertson, *Mastering the Requirements Process*)**: mỗi
requirement nguyên tử là một "snow card" gồm ID, Description, **Rationale** (vì sao cần) và
**Fit Criterion** (đo thế nào để biết solution "vừa"). Nguyên văn ý của Robertson: *nếu
không tìm được fit criterion thì requirement hoặc đang mơ hồ, hoặc chưa được hiểu*
(https://www.cse.chalmers.se/~feldt/courses/reqeng/robertson_on_atomic_requirements_in_volere.pdf).

Checklist review rút gọn, dùng cho người duyệt [Opinion, tổng hợp từ 2 nguồn trên]:

| Câu hỏi | Fail khi |
|---|---|
| Có đúng 1 ý không? (Singular) | Có "và/hoặc", "etc.", "bao gồm nhưng không giới hạn" |
| Tester có viết được test pass/fail không? (Verifiable) | Có tính từ không đo được: nhanh, đẹp, thân thiện, hợp lý |
| Có "vì sao" không? (Rationale) | Người đọc không biết bỏ rule này thì ai bị ảnh hưởng |
| Có ví dụ cụ thể với số liệu thật không? (Fit criterion) | Chỉ có câu chung chung |
| Có ca âm và ca biên không? | Chỉ có happy path |
| Có nói *cái gì* thay vì *bằng cách nào* không? | Có "click nút", "dropdown", "gọi API X" |

---

## 2. Bản đồ các loại tài liệu: cái nào dùng khi nào

```mermaid
flowchart LR
  S["User story<br/>(why + who)"] --> R["Business rules<br/>BR-xx"]
  UC["Use case<br/>(luồng, actor)"] --> R
  R --> EX["Examples<br/>(bảng số liệu)"]
  EX --> T["Unit / component test<br/>it('BR-xx ex-n …')"]
  R --> DT["Decision table / State table"]
  DT --> T
  DD["Data dictionary"] --> T
  MSG["Message catalog"] --> T
  G["Glossary"] -.tên gọi.-> R
  G -.tên gọi.-> DD
```

| Tài liệu | Trả lời câu hỏi | Người đọc chính | Bắt buộc? [Opinion] |
|---|---|---|---|
| User story + AC | Ai cần gì, để làm gì, khi nào là xong | Mọi người | Có |
| Business rules + examples | Hệ thống phải quyết định thế nào | Dev, tester, AI | Có, khi có logic |
| Decision/State table | Tổ hợp điều kiện và trạng thái | Dev, tester | Khi có ≥2 điều kiện hoặc ≥3 trạng thái |
| Use case (casual/fully dressed) | Luồng chính, luồng rẽ, lỗi | Tester, BA | Khi có nhiều actor hoặc hệ thống |
| Data dictionary | Field nào, kiểu gì, validate gì | Dev (api + web) | Khi có form hoặc schema mới |
| Message catalog | Hiện chữ gì khi nào | Dev, tester, content | Khi có lỗi hoặc thông báo |
| NFR (Planguage) | Đo chất lượng thế nào | Dev, ops | Khi feature chạm perf, SEO, privacy |
| Glossary | Từ này nghĩa là gì, trong code tên gì | Mọi người, AI | Dùng chung một file |

---

## 3. User story: 3C và INVEST

**[Classic] 3C (Ron Jeffries)**: *Card* (vài dòng), *Conversation* (chi tiết nảy ra trong
trao đổi, phần quan trọng nhất) và *Confirmation* (acceptance test chứng minh đã xong)
(https://ronjeffries.com/xprog/articles/expcardconversationconfirmation).
Hệ quả: **story card không phải là spec.** Spec là phần Confirmation, tức rules và examples.

**[Classic] INVEST (Bill Wake, 2003)**: Independent, Negotiable, Valuable, Estimable, Small,
Testable (https://xp123.com/articles/invest-in-good-stories-and-smart-tasks/). Mike Cohn
phổ biến template "As a … I want … so that …" (Connextra) trong *User Stories Applied*
(2004) (https://www.mountaingoatsoftware.com/books/user-stories-applied).

```text
US-A2  Lọc collections theo mệnh
Là    khách xem showroom online, biết mệnh của mình (vd: Mộc)
Tôi muốn  chỉ thấy sản phẩm hợp mệnh trong danh mục đang xem
Để    không phải lướt qua đá không hợp
Rules: BR-FIL-01..04   Examples: §5   Out of scope: lọc nhiều mệnh cùng lúc
```

Anti-pattern hay gặp:
- "As a system I want…". Không có người hưởng lợi thì không có lý do để làm.
- "so that" bị bỏ trống. Thiếu "so that" thì không ai cãi được scope (mất chữ N trong
  INVEST).
- Story ôm cả epic. Dấu hiệu: hơn 6 rules, hoặc có nhiều câu hỏi chưa ai trả lời (xem §5).

---

## 4. Use case kiểu Cockburn: khi nào và viết thế nào

**[Classic] Alistair Cockburn, *Writing Effective Use Cases* (2001)**:
- **Ba mức chi tiết**: *brief* (1 đoạn), *casual* (vài đoạn văn) và *fully dressed* (template
  đủ các mục). Nên chọn mức thấp nhất mà vẫn đủ dùng.
- **Goal levels**: cloud/kite (mức summary) → **sea level = user goal** (một người, một lần
  ngồi, đạt một mục tiêu) → fish/clam (subfunction). Use case dùng để code nên ở mức sea,
  đôi khi fish (https://atlas-project-tdaq-awg.web.cern.ch/Documents/StructuringUseCasesWithGoals.pdf;
  template gốc: https://cs.otago.ac.nz/coursework/cosc461/uctempla.htm).
- **Main Success Scenario** gồm 3–9 bước, mỗi bước theo dạng "Actor làm/hệ thống làm".
  **Extensions** đánh số theo bước, ví dụ `3a. SĐT sai định dạng: …`.
  **Minimal guarantee** là điều luôn đúng kể cả khi thất bại. **Success guarantee** là điều
  đúng khi thành công.

Mini template fully dressed, ví dụ giả định cho lead form:

```markdown
### UC-07 Gửi yêu cầu tư vấn (sea level)
Primary actor: Khách   Stakeholders: Sale (cần SĐT đúng), Chủ shop (tuân thủ dữ liệu cá nhân)
Precondition: Khách đang xem 1 sản phẩm
Trigger: Khách chọn "Nhận tư vấn"
Main success scenario:
  1. Hệ thống hiện form, điền sẵn sản phẩm đang xem.
  2. Khách nhập tên, SĐT, chọn đồng ý xử lý dữ liệu.
  3. Hệ thống kiểm tra theo FLD-01..05 (data dictionary).
  4. Hệ thống lưu lead trạng thái NEW, báo MSG-LEAD-OK.
Extensions:
  3a. SĐT sai định dạng → MSG-PHONE-INVALID, giữ nguyên dữ liệu đã nhập, quay lại bước 2.
  3b. Chưa tick đồng ý → MSG-CONSENT-REQUIRED, không gửi request.
  4a. API lỗi hoặc timeout → MSG-LEAD-RETRY, không mất dữ liệu đã nhập.
  4b. Cùng SĐT + sản phẩm đã gửi trong 10 phút → BR-LEAD-03 (không tạo lead trùng).
Minimal guarantee: không lưu SĐT nào khi chưa có consent.
Success guarantee: lead có consentAt + consentText version, Sale thấy trong CRM.
```

Use case gắn thẳng với test: **mỗi extension là ít nhất một test case**, còn minimal
guarantee là một test âm (không có consent thì không ghi gì). Cockburn có checklist "brainstorm
mọi failure ở mỗi bước". Đây là công cụ tốt nhất để không sót ca âm [Classic].

[Opinion] Ở Omni Gem chỉ nên viết fully dressed cho các luồng có **từ 2 actor hoặc 2 hệ thống
trở lên** (khách → web → api → CRM). UC-01..04 (duyệt sản phẩm) chỉ cần mức brief kèm rules.

Diagram cho use case: `sequenceDiagram` (Mermaid) thể hiện main scenario và các nhánh `alt`.
Đừng dùng UML use case diagram dạng hình người que: Mermaid không có loại này, và nó chỉ cho
biết tên use case, không cho biết hành vi. Nếu bắt buộc phải có thì dùng PlantUML.

```mermaid
sequenceDiagram
  actor K as Khách
  participant W as omnigem-web
  participant A as omnigem-api
  K->>W: Gửi form (tên, SĐT, consent)
  alt thiếu consent (3b)
    W-->>K: MSG-CONSENT-REQUIRED (không gọi API)
  else hợp lệ
    W->>A: POST /leads
    alt lỗi/timeout (4a)
      A--xW: 5xx
      W-->>K: MSG-LEAD-RETRY (giữ dữ liệu)
    else OK
      A-->>W: 201 {id, status: NEW}
      W-->>K: MSG-LEAD-OK
    end
  end
```

---

## 5. Specification by Example và Example Mapping

**[Classic] Gojko Adzic, *Specification by Example* (2011)**, các key process patterns gồm:
Derive scope from goals → Specify collaboratively → **Illustrate using examples** → Refine
the specification → Automate validation without changing specs → Validate frequently →
Evolve a living documentation (https://livebook.manning.com/book/specification-by-example/chapter-2).

**[Classic] Matt Wynne, Example Mapping (Cucumber, 2015)**: thẻ vàng là Story, xanh dương là
Rule, xanh lá là Example, đỏ là Question. Mỗi phiên khoảng **25 phút**. Các tín hiệu cần để ý:
nhiều thẻ đỏ nghĩa là chưa sẵn sàng làm; nhiều thẻ xanh dương nghĩa là story quá to, cần cắt;
một rule có quá nhiều example nghĩa là rule đó đang gộp nhiều rule. Example đặt tên kiểu tập
phim *Friends*: "Lần mà khách gõ sai mệnh". Wynne viết: biến *unknown unknown* thành *known
unknown* đã là tiến bộ (https://cucumber.io/blog/bdd/example-mapping-introduction/).

Example Map viết dạng Markdown (thay cho thẻ giấy), lấy từ US-A2 thật:

```markdown
## Example map — US-A2 lọc /collections
### BR-FIL-01 Bộ lọc là giao (category ∩ mệnh ∩ ngân sách)
- ex1 "Lần chọn Vòng + Mộc": catalog {Vòng/Mộc, Vòng/Kim, Mặt/Mộc} → [Vòng/Mộc]
- ex2 "Lần không chọn gì": → cả 3, giữ nguyên thứ tự sortOrder của API
### BR-FIL-02 Giá trị rỗng/blank = không lọc; giá trị lạ = rỗng (fail closed)
- ex1 `?menh=` → cả catalog
- ex2 `?menh=metal` → [] (không phải cả catalog)
- ex3 `?menh= MOC ` → coi như `moc` (trim + lowercase)
### BR-FIL-03 Khung ngân sách tính cả 2 đầu, không chồng lấn
- ex1 1.000.000₫ → "500k–1 triệu"   - ex2 1.000.001₫ → "1–3 triệu"
- ex3 499.999₫ → "Dưới 500k"         - ex4 5.000.001₫ → không thuộc khung nào
### BR-FIL-04 Sản phẩm "liên hệ để biết giá" không thuộc khung nào
- ex1 contactForPrice=true, priceVnd=800.000 → không xuất hiện khi lọc 500k–1tr
### ❓ Questions
- Q1 Giá 0₫ thì hiển thị "0₫" hay "Liên hệ"? (hiện code ra "0₫") → hỏi chủ shop
- Q2 Lọc nhiều mệnh cùng lúc? → tách story khác (out of scope)
```

Nhờ ví dụ cụ thể, Q1 lộ ra một ca biên mà code hiện tại đang xử lý ngầm định. Đó là đúng
mục đích của Example Mapping.

---

## 6. Acceptance criteria: ba phong cách, chọn theo loại hành vi

| Phong cách | Dùng khi | Nguồn |
|---|---|---|
| **Rule-based checklist** ("Hệ thống phải…" kèm ví dụ) | Logic thuần, ít luồng: filter, giá, format | Wiegers; Volere fit criterion |
| **Given/When/Then** | Hành vi có ngữ cảnh, sự kiện, kết quả quan sát được, nhất là xuyên màn hình | Dan North 2006, "What's in a Story?" (https://dannorth.net/whats-in-a-story/); Fowler (https://martinfowler.com/bliki/GivenWhenThen.html) |
| **EARS** (`WHEN/WHILE/IF…THEN … shall …`) | Câu requirement đơn lẻ cần chặt chẽ: lỗi, trạng thái | Mavin et al., Rolls-Royce, RE'09 (https://en.wikipedia.org/wiki/Easy_Approach_to_Requirements_Syntax) |

**[Classic] Gherkin phải declarative.** Theo Cucumber docs, phép thử là: *"câu chữ này có phải
sửa khi implementation đổi không?"* Nếu có thì đang viết sai
(https://cucumber.io/docs/bdd/better-gherkin/).

```gherkin
# SAI — imperative, dính UI
Given I open "/collections"
When I click the dropdown "Mệnh" and select "Mộc" and click "Áp dụng"
Then I see 3 cards

# ĐÚNG — declarative, mang rule
Scenario: Khách lọc theo mệnh Mộc trong danh mục Vòng   # BR-FIL-01 ex1
  Given catalog có "Vòng A" (Mộc), "Vòng B" (Kim), "Mặt C" (Mộc)
  When khách xem danh mục "Vòng" với mệnh "Mộc"
  Then khách chỉ thấy "Vòng A"
```

EARS cho cùng loại rule:
- `IF ?menh có giá trị không phải 1 trong 5 mệnh, THEN trang collections SHALL hiển thị danh sách rỗng kèm MSG-FILTER-EMPTY.`
- `WHILE sản phẩm có contactForPrice = true, thẻ sản phẩm SHALL hiển thị "Liên hệ để biết giá" thay cho giá.`

[Opinion] Với Omni Gem: AC trong story viết dạng **checklist rule có ID**. Gherkin chỉ dùng cho
1–3 scenario end-to-end mỗi story. Không cần chạy Cucumber thật: Gherkin ở đây là ngôn ngữ để
trao đổi, còn test thật là Vitest.

---

## 7. Business Rules catalog

**[Classic] Wiegers & Beatty, *Software Requirements* 3rd ed., ch.9 "Playing by the rules"**
phân 5 loại rule (https://en.wikipedia.org/wiki/Business_rule; bản tóm tắt ở
https://www.slideshare.net/johneparker/business-rules-10767204):

| Loại | Nghĩa | Ví dụ Omni Gem | Dạng test |
|---|---|---|---|
| **Fact** | Điều luôn đúng về nghiệp vụ | Có đúng 5 mệnh: Kim, Mộc, Thuỷ, Hoả, Thổ | Test hằng số và enum |
| **Constraint** | Giới hạn hành động hoặc dữ liệu | Không lưu SĐT khi chưa có consent | Test âm: bị chặn |
| **Action enabler** | Điều kiện X thì kích hoạt Y | Lead NEW quá 24h chưa ai nhận thì báo Sale lead | Test có trigger và không trigger |
| **Inference** | Nếu các fact đúng thì suy ra kết luận | contactForPrice hoặc priceVnd null thì suy ra "không có giá" | Decision table |
| **Computation** | Công thức hoặc thuật toán | Khung ngân sách = [min, max] tính cả 2 đầu | Boundary value |

BABOK v3 (technique *Business Rules Analysis*) gộp gọn hơn thành **definitional** (định nghĩa,
suy ra) và **behavioural** (bắt buộc, cấm), theo cách của Ron Ross/SBVR
(https://www.iiba.org/career-resources/a-business-analysis-professionals-foundation-for-success/babok/).
[Opinion] Ở quy mô Omni Gem chỉ cần cột "Loại" theo 5 loại Wiegers. Đừng làm SBVR.

**Template catalog** [Classic: Wiegers kèm cột Source; Opinion: thêm cột Examples và Code]:

| ID | Loại | Phát biểu (1 câu, không UI) | Lý do / nguồn | Examples | Code / test |
|---|---|---|---|---|---|
| BR-PRICE-01 | Inference | Sản phẩm có `contactForPrice=true` **hoặc** `priceVnd=null` thì "không có giá công khai" | Chủ shop: đá cao cấp báo giá riêng | §8 bảng DT-PRICE | `lib/utils/formatters.ts#priceLabel` |
| BR-FIL-02 | Constraint | Bộ lọc fail closed: giá trị lạ cho kết quả rỗng, không bao giờ trả cả catalog | Khớp `omnigem-api` `toCollectionFilter` | §5 ex1–3 | `collection-filter.ts#filterProducts` |
| BR-FIL-03 | Computation | Giá thuộc khung khi `min ≤ priceVnd ≤ max` | Nhãn "500k – 1 triệu" đọc là tính cả 2 đầu | §5 ex1–4 | `budgets.ts` |
| BR-LEAD-01 | Constraint | Không lưu lead thiếu consent | Pháp lý dữ liệu cá nhân VN (cần pháp chế xác nhận điều khoản) | UC-07 3b | api `leads` |

Quy ước viết phát biểu [Classic: Wiegers; Ross]: dùng chủ ngữ nghiệp vụ, dùng từ trong glossary,
không viết "nút", "màn hình", "API". Mỗi rule một câu. Nếu có "trừ khi" thì nên chẻ thành 2 rule
hoặc chuyển sang decision table.

---

## 8. Decision table và state table

**[Classic]** Wiegers ch.12 *"A picture is worth 1024 words"*: dùng decision table hoặc decision
tree cho logic nhiều điều kiện, state-transition diagram và state table cho vòng đời đối tượng.
BABOK v3 có các technique *Decision Modelling* và *State Modelling*. ISTQB Foundation v4.0 §4.2
dùng chính hai dạng này làm kỹ thuật thiết kế test (*decision table testing*, *state transition
testing*), cùng với *equivalence partitioning* và *boundary value analysis*
(https://www.istqb.org/certifications/certified-tester-foundation-level/).
Hệ quả quan trọng: **mỗi cột của decision table là một test case; mỗi transition, kể cả
transition không hợp lệ, là một test case.**

**DT-PRICE: hiển thị giá (BR-PRICE-01)**, viết bằng bảng Markdown thường, không cần diagram:

| Điều kiện ↓ / Rule → | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| `contactForPrice = true` | Y | N | N | N |
| `priceVnd = null` | – | Y | N | N |
| `priceVnd = 0` | – | – | Y | N |
| **Hiển thị** | "Liên hệ để biết giá" | "Liên hệ để biết giá" | ❓ Q1 (hiện tại "0₫") | `formatVnd`, vd "1.250.000₫" |
| **Thuộc khung ngân sách?** | Không | Không | Dưới 500k (?) | Theo BR-FIL-03 |

`–` nghĩa là "không quan tâm". Khi điền bảng sẽ thấy ngay ô R3 chưa ai quyết. Văn xuôi không
làm lộ được chỗ trống như vậy.

**State table: vòng đời lead** (ví dụ giả định). Diagram để người đọc nhìn tổng thể, bảng để
test:

```mermaid
stateDiagram-v2
  [*] --> NEW: Khách gửi form (có consent)
  NEW --> CONTACTED: Sale gọi/nhắn
  NEW --> SPAM: Sale đánh dấu rác
  CONTACTED --> WON: Khách mua
  CONTACTED --> LOST: Khách từ chối / 30 ngày im lặng
  WON --> [*]
  LOST --> [*]
  SPAM --> [*]
```

| Từ \ Sự kiện | Sale liên hệ | Đánh dấu rác | Khách mua | Từ chối / 30 ngày |
|---|---|---|---|---|
| NEW | CONTACTED | SPAM | ✗ lỗi | ✗ |
| CONTACTED | (giữ nguyên) | ✗ | WON | LOST |
| WON / LOST / SPAM | ✗ | ✗ | ✗ | ✗ |

Các ô ✗ là test âm (chuyển trạng thái không hợp lệ phải bị từ chối). Phần này bị quên nhiều
nhất khi chỉ có diagram mà không có bảng.

---

## 9. Data dictionary / field spec

**[Classic]** Wiegers ch.13 *"Specifying data requirements"* và BABOK *Data Dictionary*: mỗi
phần tử dữ liệu cần có tên, ý nghĩa, kiểu, độ dài, giá trị cho phép, bắt buộc hay không, và
nguồn. [Opinion] Thêm cột **Code** để dev, AI và tester đối chiếu với Prisma DTO và Zod
(quy ước sẵn có: "DTO là nguồn chuẩn của Zod schema web").

| ID | Field (UI) | Code | Kiểu | Bắt buộc | Validation | Nguồn / mặc định | Ví dụ hợp lệ | Ví dụ không hợp lệ → MSG |
|---|---|---|---|---|---|---|---|---|
| FLD-01 | Họ tên | `name` | string | Có | trim; 2–80 ký tự | Khách nhập | "Trần Thị Ngọc" | " " → MSG-NAME-REQUIRED |
| FLD-02 | SĐT | `phone` | string | Có | `^0\d{9}$` sau khi bỏ khoảng trắng | Khách nhập | "0912 345 678" | "+84912…" → ❓Q (có chấp nhận +84?) |
| FLD-03 | Sản phẩm quan tâm | `productSlug` | slug | Không | phải tồn tại | Điền sẵn từ trang đang xem | "vong-ngoc-bich-a" | slug lạ → bỏ qua, không chặn gửi |
| FLD-04 | Đồng ý xử lý dữ liệu | `consent` | boolean | Có = true | phải là `true` | Mặc định **false** (không tick sẵn) | true | false → MSG-CONSENT-REQUIRED |
| FLD-05 | (ẩn) | `consentTextVersion` | string | Có | khớp phiên bản điều khoản hiện hành | Hệ thống | "2026-12-v1" | – |

Mỗi dòng sinh ra ít nhất 2 test (1 hợp lệ, 1 không hợp lệ). Cột "Ví dụ không hợp lệ" vì vậy
chính là danh sách test âm.

---

## 10. Message / error catalog

[Classic] Các template SRS (Wiegers; IEEE 830/29148, phần "external interface/UI") đều tách
nội dung thông báo ra khỏi rule, để rule không phải sửa khi copy đổi.
[Opinion] Ở Omni Gem đây là một bảng duy nhất cho mỗi feature. Test assert theo **ID và một
phần nội dung**, không assert nguyên câu, vì copy hay đổi (xem AGENTS.md: match bằng
substring/regex).

| ID | Khi nào (rule/extension) | Loại | Nội dung (vi) | Hiện ở đâu | Hành vi kèm theo |
|---|---|---|---|---|---|
| MSG-CONSENT-REQUIRED | BR-LEAD-01, UC-07 3b | Lỗi validate | "Vui lòng đồng ý để Omni Gem liên hệ tư vấn." | Dưới checkbox | Không gửi request |
| MSG-PHONE-INVALID | FLD-02 | Lỗi validate | "Số điện thoại cần 10 số, bắt đầu bằng 0." | Dưới ô SĐT | Giữ dữ liệu đã nhập |
| MSG-LEAD-RETRY | UC-07 4a | Lỗi hệ thống | "Chưa gửi được, bạn thử lại giúp nhé." | Đầu form | Giữ dữ liệu, cho gửi lại |
| MSG-FILTER-EMPTY | BR-FIL-02 | Thông tin | "Chưa có sản phẩm phù hợp bộ lọc." | Vùng lưới | Hiện nút xoá lọc |

---

## 11. NFR đo được (Planguage tối giản)

**[Classic] Tom Gilb, Planguage** (*Competitive Engineering*, 2005; https://accu.org/journals/overload/13/70/gilb_299):
mỗi quality requirement có **Scale** (đơn vị và định nghĩa phép đo), **Meter** (cách đo thực
tế), **Goal** (mục tiêu) và **Tolerable/Fail** (mức tệ nhất còn chấp nhận). Wiegers ch.14
*"Beyond functionality"* dùng chính Planguage để viết quality attribute.

```text
NFR-1.collections-LCP
Ambition:  Trang /collections hiện ảnh sản phẩm đầu tiên nhanh trên điện thoại.
Scale:     LCP (giây) ở p75, mobile, field data.
Meter:     CrUX / Vercel Speed Insights, cửa sổ 28 ngày; lab: Lighthouse mobile preset.
Tolerable: 4.0s    Goal: 2.5s    (ngưỡng "good" của web.dev Core Web Vitals)
Applies:   mọi tổ hợp bộ lọc; ảnh qua delivery URL đã tối ưu.
```

Viết NFR sai hay gặp: "trang tải nhanh", "bảo mật tốt", "SEO tốt". Không câu nào có Scale hoặc
Meter, nên không ai fail được chúng.

---

## 12. Glossary và ubiquitous language

**[Classic]** Eric Evans, *Domain-Driven Design* (2003), khái niệm *Ubiquitous Language*: một từ
có một nghĩa, dùng giống nhau trong lời nói, tài liệu và code
(https://martinfowler.com/bliki/UbiquitousLanguage.html). BABOK có technique *Glossary*.
[Opinion] Glossary của Omni Gem cần cột **Code** để AI không tự đặt tên mới:

| Thuật ngữ | Định nghĩa | Không dùng | Code |
|---|---|---|---|
| Mệnh | Một trong 5 hành ngũ hành gắn với đá | "element" trong UI tiếng Việt | `Menh`, `menhTags`, `?menh=` |
| Liên hệ để biết giá | Sản phẩm không công khai giá (BR-PRICE-01) | "hết giá", "giá 0" | `contactForPrice`, `priceVnd=null` |
| Khung ngân sách | Khoảng giá có tên, tính cả 2 đầu | "mức giá" | `BudgetBand`, `?budget=` |
| Danh mục | Nhóm trưng bày (Vòng, Mặt…) | "category" lẫn "collection" lẫn lộn | `collection.slug`, `?category=` |

Hàng cuối cho thấy chính codebase đang dùng `?category=` cho `collection`. Glossary là nơi
ghi lại độ lệch này để người đọc không phải đoán.

---

## 13. Map 1:1 từ requirement sang unit test và component test

Luồng truy vết [Classic: traceability matrix, Wiegers ch.29; ISTQB test design techniques]:

```mermaid
flowchart TD
  BR["BR-FIL-03 Khung ngân sách tính cả 2 đầu"] --> P["Equivalence partitions<br/>dưới min · trong · trên max · không giá"]
  P --> B["Boundary values<br/>499.999 · 500.000 · 1.000.000 · 1.000.001"]
  B --> U["Unit test thuần: budgets / filterProducts"]
  BR --> C["1 component test: chọn chip → lưới đổi"]
```

Quy tắc [Opinion, khớp với AGENTS.md của omnigem-web]:
1. **Rule có ID thì test có ID**: `describe("BR-FIL-03 …")`, `it("ex2: 1.000.001₫ → 1–3 triệu")`.
   Grep ID là ra ngay requirement ↔ test, không cần matrix riêng.
2. **Example → `it.each` row trên hàm thuần.** Decision table thì mỗi cột là 1 row. State table
   thì mỗi ô, kể cả ô ✗, là 1 row.
3. **Component test chỉ chứng minh UI nối đúng rule** (1–2 test mỗi rule). Không test lại mọi
   tổ hợp qua render. Theo AGENTS.md: "pure logic is tested directly, never through a rendered
   component."
4. **Fixture đi qua runtime schema** (`lib/content/__fixtures__`), để example không mô tả một
   payload mà API sẽ từ chối.
5. **Question chưa trả lời thì chưa có test.** Thẻ đỏ còn mở thì story chưa "ready" để AI code.

```ts
// BR-FIL-03 — examples copied verbatim from the example map
describe("BR-FIL-03 budget band is inclusive at both ends", () => {
  it.each([
    ["ex3 lower edge", 499_999, "duoi-500k"],
    ["ex1 upper edge", 1_000_000, "500k-1tr"],
    ["ex2 next floor", 1_000_001, "1-3tr"],
    ["ex4 above all bands", 5_000_001, undefined],
  ])("%s: %d₫ → %s", (_n, priceVnd, band) => { /* … */ });
});
```

---

## 14. Anti-patterns (và cách sửa)

| Anti-pattern | Ví dụ | Sửa | Nguồn |
|---|---|---|---|
| Từ mơ hồ | "lọc nhanh", "thân thiện", "hợp lý", "v.v.", "và/hoặc" | Thay bằng số, ví dụ, hoặc tách câu | Wiegers, "Words to avoid" (https://www.oir.caltech.edu/twiki_oir/pub/Keck/NGAO/SystemsEngineeringGroup/Wiegers_Words_to_Avoid_Requirements.pdf) |
| Động từ rỗng | "hệ thống **hỗ trợ / xử lý** lọc mệnh" | Nói hệ thống *làm gì* và *trả ra gì* | Wiegers (cùng nguồn) |
| UI trong requirement | "dropdown Mệnh có 5 option" | Rule: "có đúng 5 mệnh"; UI để cho design | Cucumber better-gherkin |
| Solution trá hình | "Dùng Redis cache bộ lọc" | Ghi NFR (latency), để solution cho design/ADR | Wiegers; Volere ("requirement ≠ solution") |
| Chỉ có happy path | Không có ca giá trị lạ, rỗng, biên | Checklist: rỗng · lạ · biên · trùng · lỗi mạng · không quyền | Cockburn extensions; ISTQB BVA |
| Fail open ngầm | Mệnh lạ thì trả cả catalog | Viết rule fail closed thành một constraint rõ ràng | BR-FIL-02 |
| Nhiều ý trong một câu | "Lọc theo mệnh và ngân sách, sắp xếp theo giá" | Mỗi câu 1 rule (Singular) | ISO 29148 |
| AC = test script | 15 bước click | Declarative, 3–5 dòng | North; Cucumber |
| Ví dụ không có số | "giá ở biên thì thuộc khung dưới" | 1.000.000₫ → "500k–1tr" | Adzic |
| Tài liệu theo khối lượng | 2.500 dòng do AI sinh, không ai duyệt | Rules + examples + bảng, người duyệt ký từng rule ID | [Opinion] (bài học chapter-forge) |
| Glossary lệch code | Tài liệu gọi "collection", code gọi `category` | Cột Code trong glossary | Evans/Fowler |

---

## 15. Khuyến nghị skeleton "Feature Spec" cho Omni Gem [Opinion]

Mục tiêu khoảng 120–200 dòng mỗi feature. Mục nào không áp dụng thì **xoá mục đó**, không ghi
"N/A":

```markdown
# FS-<id> <tên feature>            Status: draft | ready | signed-off (người ký, ngày)
## 1. Story & phạm vi   (Connextra + In scope / Out of scope)
## 2. Rules              (bảng §7: ID · loại · phát biểu · lý do · code)
## 3. Examples           (example map §5, mỗi rule ≥1 ca âm, ca biên)
## 4. Bảng quyết định / trạng thái   (chỉ khi ≥2 điều kiện / ≥3 trạng thái)
## 5. Luồng              (brief use case, hoặc fully dressed + sequenceDiagram nếu ≥2 actor)
## 6. Data & messages    (field spec §9, message catalog §10)
## 7. NFR                (Planguage, chỉ những NFR feature này chạm)
## 8. Ảnh hưởng hệ thống (feature/file hiện có bị chạm: link hub feature doc + path code)
## 9. ❓ Questions mở    (phải rỗng trước khi "ready")
```

Gate để giao cho AI code [Opinion]: (a) mục 9 rỗng; (b) mọi rule có ≥1 example cụ thể; (c) có
người đọc và ký trên **ID rule** chứ không ký trên cả tài liệu; (d) test sinh ra mang đúng ID
rule.

---

## Nguồn

- Cockburn, A. *Writing Effective Use Cases*, Addison-Wesley 2001. Template: https://cs.otago.ac.nz/coursework/cosc461/uctempla.htm · Goal levels: https://atlas-project-tdaq-awg.web.cern.ch/Documents/StructuringUseCasesWithGoals.pdf
- Jeffries, R. *Card, Conversation, Confirmation*: https://ronjeffries.com/xprog/articles/expcardconversationconfirmation
- Wake, B. *INVEST in Good Stories* (2003): https://xp123.com/articles/invest-in-good-stories-and-smart-tasks/ · Cohn, M. *User Stories Applied* (2004)
- North, D. *What's in a Story?*: https://dannorth.net/whats-in-a-story/ · Fowler: https://martinfowler.com/bliki/GivenWhenThen.html
- Cucumber, *Writing better Gherkin*: https://cucumber.io/docs/bdd/better-gherkin/
- Wynne, M. *Introducing Example Mapping*: https://cucumber.io/blog/bdd/example-mapping-introduction/
- Adzic, G. *Specification by Example*, Manning 2011, ch.2: https://livebook.manning.com/book/specification-by-example/chapter-2
- Wiegers, K. & Beatty, J. *Software Requirements* 3rd ed., Microsoft Press 2013 (ch.9 business rules, ch.12 models, ch.13 data, ch.14 quality attributes) · *Words to avoid*: https://www.oir.caltech.edu/twiki_oir/pub/Keck/NGAO/SystemsEngineeringGroup/Wiegers_Words_to_Avoid_Requirements.pdf
- Robertson, S. & J. *Mastering the Requirements Process* (Volere): https://www.cse.chalmers.se/~feldt/courses/reqeng/robertson_on_atomic_requirements_in_volere.pdf
- ISO/IEC/IEEE 29148:2018 (preview): https://cdn.standards.iteh.ai/samples/72089/62bb2ea1ef8b4f33a80d984f826267c1/ISO-IEC-IEEE-29148-2018.pdf
- IIBA *BABOK Guide v3* (ch.10 Techniques: Acceptance and Evaluation Criteria, Business Rules Analysis, Data Dictionary, Decision Modelling, Glossary, Non-Functional Requirements Analysis, State Modelling, Use Cases and Scenarios, User Stories)
- Mavin, A. et al. *EARS*, RE'09: https://en.wikipedia.org/wiki/Easy_Approach_to_Requirements_Syntax
- Gilb, T. *How to Quantify Quality* (Planguage): https://accu.org/journals/overload/13/70/gilb_299
- ISTQB CTFL v4.0 syllabus, §4.2 black-box techniques: https://www.istqb.org/certifications/certified-tester-foundation-level/
- Evans, E. *Domain-Driven Design* (2003) · Fowler, *UbiquitousLanguage*: https://martinfowler.com/bliki/UbiquitousLanguage.html
- Mermaid trên GitHub: https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams
