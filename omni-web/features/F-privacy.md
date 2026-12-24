# F-privacy — Chính sách quyền riêng tư & thông tin hộ kinh doanh

<!-- feature-id khớp phần "ID" trong INDEX.md -->

US-H1 (2/2). PR 1 (`seller-config`) thêm `DEPLOY_ENV`, cấu hình hộ kinh doanh (`SELLER_*`) và khối
thông tin hộ kinh doanh ở footer (BR-SELLER-01, đã chuyển vào `business-rules.md`). PR này
(`privacy-page`) thêm trang `/chinh-sach-quyen-rieng-tu`, link từ footer và từ khung Hỏi AI, và kiểm
phát hành bắt buộc chính sách có hiệu lực trước khi bật một tính năng thu dữ liệu cá nhân ở
production (BR-PRIVACY-05).

## Hành vi hiện tại

- Trang `/chinh-sach-quyen-rieng-tu` công khai, không cần đăng nhập: breadcrumb, tiêu đề, dòng
  "Phiên bản … · Hiệu lực từ …", khối tóm tắt 5 dòng, mục lục và 9 mục nội dung.
- Footer mọi trang và khung Hỏi AI (khi Hỏi AI bật) đều có link "Chính sách quyền riêng tư" trỏ tới
  trang này; link trong khung Hỏi AI mở tab mới, không thay trang chat đang mở.
- Nội dung đọc từ một file markdown duy nhất (`content/legal/chinh-sach-quyen-rieng-tu.md`); phần
  thông tin hộ kinh doanh trong mục 1 lấy cùng cấu hình env với footer (PR 1), không nhập tay hai nơi.
- Mã phiên bản và ngày hiệu lực để trống (`""`) cho tới khi chủ hộ duyệt câu chữ và đội release điền
  vào frontmatter; tới lúc đó trang hiện `[mã phiên bản]` / `[ngày hiệu lực]`.
- `DEPLOY_ENV=production` chặn cả `next build` và `next start` khi chính sách chưa có phiên bản hoặc
  ngày hiệu lực, hoặc khi Hỏi AI bật (`FEATURE_ASK_AI` + 3 biến chat) mà `covers` của chính sách chưa
  có `"hoi-ai"`; `next start` còn chặn thêm khi Hỏi AI bật và ngày hiệu lực của chính sách sau ngày
  hôm nay (giờ Việt Nam) — bản chính sách "chưa tới ngày hiệu lực" không được coi là đã mô tả tính
  năng đó. `staging`/dev không bị chặn, hiện chữ giữ chỗ.
- Trang vào sitemap, `priority 0.3`, `changeFrequency "yearly"`.

## Luật nghiệp vụ

BR-PRIVACY-01 … BR-PRIVACY-05: xem `omni-web/system/business-rules.md` (vùng PRIVACY), chuyển vào
đó ở PR này.

## Thông điệp đang hiển thị

| MSG-ID | câu chữ | ở đâu |
|---|---|---|
| MSG-PRIVACY-LINK | Chính sách quyền riêng tư | footer (cột "Hỗ trợ", đã có từ PR 1), link trong khung Hỏi AI (`AskAiPanel`), tiêu đề `<h1>` của trang chính sách |
| MSG-PRIVACY-BODY | Tóm tắt 5 dòng (đầu trang, từ frontmatter `summary`) và thân bài 9 mục (`content/legal/chinh-sach-quyen-rieng-tu.md`): 1. Ai giữ dữ liệu của bạn · 2. Web ghi lại những gì · 3. Để làm gì · 4. Ai nhận, xử lý ở đâu · 5. Giữ bao lâu · 6. Quyền của bạn · 7. Bảo mật và khiếu nại · 8. Những điều OmniGem không làm · 9. Phiên bản và thay đổi. Câu chữ là bản nháp từ canvas v5, **chưa được chủ hộ duyệt** (Q-H1-1 còn mở trong README); nội dung thật đổi qua code, không qua màn hình sửa (CMS là US-F1). | trang `/chinh-sach-quyen-rieng-tu` |
| MSG-SELLER-INFO | Nhãn như footer (PR 1): "Hộ kinh doanh {tên}" · "Mã số thuế {MST}" · "Giấy ĐKKD số {số} cấp ngày {ngày} tại {nơi}" · "Địa chỉ {địa chỉ}" · "Điện thoại {SĐT}" · "Email {email}"; giá trị là cấu hình hộ kinh doanh (`SELLER_*`, env), điền khi release, dev hiện chữ giữ chỗ `[…]`. Mục 1 của trang chính sách dùng lại đúng các giá trị này qua `{{seller.*}}`. | footer mọi trang (`Footer.tsx`); mục 1 trang chính sách |

## Test giữ hành vi

`rg -n "AC-H1-\d{2}\b" -g '*.test.*' -g '*.spec.*' -g '*-spec.*'`

- `web:components/layout/Footer.test.tsx › AC-H1-01: links Chính sách quyền riêng tư to /chinh-sach-quyen-rieng-tu`
- `web:components/funnel/AskAiPanel.test.tsx › AC-H1-02: links the privacy policy under the data notice, in a new tab`
- `web:lib/content/legal/policy.test.ts › AC-H1-03: names Contabo in Singapore, Meta, the filter criteria and the 30-day Messenger retention`
- `web:app/(marketing)/chinh-sach-quyen-rieng-tu/page.test.tsx › AC-H1-04: shows the version and the effective date`
- `web:lib/content/legal/policy.test.ts › AC-H1-05: describes no Hỏi AI, Google, omnigem_chat cookie or name, phone, birth date input`
- `web:app/(marketing)/chinh-sach-quyen-rieng-tu/page.test.tsx › AC-H1-09: sections 1, 5, 6 and 7 carry the seller details, retention and the 2-working-day reply`
- `web:lib/config/deploy-check.test.ts › AC-H1-07: fails in production when the chat is on and the policy does not cover hoi-ai`
- `web:lib/config/env.test.ts › AC-H1-06: is off when the chat variables are all set but FEATURE_ASK_AI is not`
- `web:components/funnel/ContactFloatingWidget.test.tsx › AC-H1-06: renders no Hỏi AI button when the chat is off, only Messenger`
- `web:components/home/ElementPicker.test.tsx › AC-H1-06: renders no Hỏi AI button when the chat is off`
- `web:app/api/chat/route.test.ts › AC-H1-06: sets no cookie when the chat is off`

## Vì sao

- Mã phiên bản và ngày hiệu lực nằm trong frontmatter của file chính sách, không trong biến môi
  trường: phiên bản phải đi cùng nội dung để US-H2 ghi được khách đã thấy bản nào (`decisions.md`,
  `[→ F]`).
- Mã phiên bản để trống tới khi release thay vì một giá trị tạm như "1.0": "1.0" từng chỉ là giá trị
  dev tự đặt, còn Q-H1-5 nói rõ mã phiên bản điền khi release; production từ chối chạy thiếu nó, như
  thiếu ngày hiệu lực (`decisions.md`, `[→ F]`).
- Dòng tóm tắt viết bằng markdown, render cùng pipeline với thân bài (bỏ HTML thô): để dòng
  "liên hệ ở mục 1" là một link thật tới mục 1, đúng artboard R4 (`decisions.md`, `[→ F]`).
- next.config.ts đọc frontmatter chính sách (`policyMetaFrom`) chỉ ở lúc build/dev và đóng băng
  `BUILD_POLICY_VERSION`/`_EFFECTIVE_DATE`/`_COVERS` vào bundle: `next start` kiểm đúng bản chính sách
  nó đang phục vụ mà máy chủ không cần giữ thư mục `content/` lúc chạy (`decisions.md`, `[→ F]`).

## Lệch so với dự định

- JSON-LD tổ chức (`SITE.address`) bỏ hẳn field địa chỉ khi `SELLER_ADDRESS` chưa đặt, thay vì giữ
  địa chỉ mặc định cho dev như plan ghi ban đầu: không phát hành chữ giữ chỗ hay địa chỉ chưa xác
  nhận trong dữ liệu có cấu trúc cho máy tìm kiếm đọc; footer (HTML hiển thị) vẫn hiện `[Địa chỉ]`
  (`decisions.md`, `[→ F]`, ghi ở PR 1 nhưng vẫn đúng cho trang chính sách vì cùng nguồn `SITE`).

## Tham chiếu code

- `web:app/(marketing)/chinh-sach-quyen-rieng-tu/page.tsx:PrivacyPolicyPage`
- `web:components/legal/PolicySummary.tsx:PolicySummary`
- `web:lib/content/legal/policy.ts:readPrivacyPolicy`
- `web:lib/content/legal/policy.ts:toPrivacyPolicy`
- `web:lib/content/legal/policy.ts:fillSeller`
- `web:lib/content/legal/cached.ts:getPrivacyPolicy`
- `web:lib/content/legal/privacy-link.ts:PRIVACY_POLICY_PATH`
- `web:lib/content/legal/policy-meta.ts:policyMetaFrom`
- `web:lib/config/deploy-check.ts:deployConfigProblems`
- `web:lib/config/chat-flag.ts:chatEnabledFrom`
- `web:components/layout/Footer.tsx:Footer`
- `web:components/funnel/AskAiPanel.tsx:AskAiPanel`
- `web:app/sitemap.ts:sitemap`

## Release (chưa làm xong)

- Chủ hộ duyệt câu chữ thân bài (`content/legal/chinh-sach-quyen-rieng-tu.md`, Q-H1-1 còn mở).
- Điền `version` và `effectiveDate` (YYYY-MM-DD) vào frontmatter của file đó; đổi nội dung đã phát
  hành thì tăng `version` và đổi `effectiveDate` (BR-PRIVACY-03).
- Điền đủ biến `SELLER_*` (PR 1) cho production.
- `DEPLOY_ENV=production` phải giống hệt ở `next build` và `next start` của cùng một bundle — một
  bundle build cho `staging` khởi động như `production` bị chặn (`web:lib/config/deploy-check.ts`).

## verified-at

web@efb2791
