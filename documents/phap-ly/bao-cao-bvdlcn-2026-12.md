# Báo cáo pháp lý và quyền riêng tư cho OmniGem (BVDLCN, 12/2026)

**Ngày:** 2026-12-19. **Người đọc:** Leonard (tech lead) và PO. Báo cáo sẽ được chuyển cho luật sư rà soát.
**Cách làm:** 7 mảng nghiên cứu song song bằng AI (luật BVDLCN, nghị định hướng dẫn và xử phạt, luật liên quan website, vụ phạt VN, vụ phạt quốc tế, điều khoản nhà cung cấp, chính sách mẫu), mỗi mảng có một lượt kiểm chứng đối kháng trên nguồn gốc. Dùng cho spec US-H1 và Epic H.

> **Đây không phải tư vấn pháp lý.** Báo cáo tổng hợp kết quả nghiên cứu, mỗi phần đã qua một lượt kiểm chứng đối kháng. Với claim bị bác bỏ, báo cáo dùng bản đính chính. Claim chưa chắc chắn được gắn nhãn **"chưa xác minh"**. Mỗi khẳng định pháp lý có link nguồn ngay cạnh; danh sách URL đầy đủ nằm ở mục 10. Chỗ cần người quyết định được ghi **[Luật sư]**, **[PO]** hoặc **[TL]**.

---

## 1. Tóm tắt cho người bận

- **Luật áp dụng hôm nay:** Luật BVDLCN 91/2025 ([toàn văn][L91]) và NĐ 356/2025 ([Công báo][ND356]) có hiệu lực từ 01/01/2026. **NĐ 13/2023 đã hết hiệu lực**, nên ghi chú nội bộ của hub là đúng ([NĐ 356 Đ42][ND356nghean]). NĐ 330/2026 về xử phạt có hiệu lực từ 19/8/2026 ([Công báo 498][ND330]). Song song còn có Luật AI 134/2025 ([PDF][LAI]), Luật TMĐT 122/2025 với NĐ 248/2026 ([Công báo][L122], [NĐ 248][ND248]) và Luật BVQLNTD 2023 ([VBHN 180/2026][BVQLNTD]).
- **Miễn trừ:** Hộ kinh doanh được miễn hồ sơ đánh giá tác động xử lý (DPIA), miễn cập nhật hồ sơ và miễn chỉ định nhân sự BVDLCN, không có thời hạn ([L91 Đ38 k3][L91]; [NĐ 356 Đ41 k2][ND356nghean]). Miễn trừ **mất** khi OmniGem trực tiếp xử lý dữ liệu nhạy cảm hoặc đạt 100.000 chủ thể tích luỹ. **Không được miễn**: đồng ý, quyền chủ thể, báo vi phạm trong 72 giờ, nghĩa vụ về AI, và theo văn bản gốc cả hồ sơ chuyển dữ liệu xuyên biên giới (CTIA). Hộ kinh doanh bị phạt bằng ½ mức của tổ chức ([NĐ 330 Đ2 k3, Đ7][ND330]).
- **3 rủi ro lớn nhất:**
  1. **CTIA cho Gemini và Vercel.** Nếu thiếu hồ sơ, biện pháp khắc phục là buộc ngừng chuyển dữ liệu, tức phải tắt "Hỏi AI" ([NĐ 330 Đ56 k6 b][ND330]).
  2. **Chính sách hoặc thông báo nói sai thực tế.** Google giữ log chống lạm dụng tới 55 ngày ([Gemini abuse monitoring][GEM-AB]). Tính năng Logs của Gemini bật mặc định cho project tạo từ 26/10/2026 ([logs policy][GEM-LOG]).
  3. **US-C1 ship trước khi có nhật ký đồng ý, quy trình quyền chủ thể và phân quyền nhân viên.**
- **5 việc phải làm trước khi deploy production:**
  1. Luật sư kết luận về CTIA.
  2. Phát hành US-H1 v1 dựa trên Luật 91 và NĐ 356, kèm trang thông tin hộ kinh doanh và kênh khiếu nại.
  3. Sửa thông báo khung chat thành "bạn đang trò chuyện với AI", ghi tên Google và việc xử lý ở nước ngoài.
  4. Cấu hình nhà cung cấp: Vercel Pro ở vùng sin1; Gemini có billing và đã tắt Logs.
  5. Viết runbook sự cố 72 giờ và lưu DPA của các nhà cung cấp vào hồ sơ.

---

## 2. Bản đồ văn bản

| Văn bản | Số hiệu | Hiệu lực | Áp vào OmniGem ở đâu | Trạng thái xác minh |
|---|---|---|---|---|
| Luật Bảo vệ dữ liệu cá nhân | 91/2025/QH15 | 01/01/2026 (Đ38 k1) | Mọi dữ liệu web đang thu và sẽ thu | Đã đối chiếu toàn văn ([docx][L91], [PDF cơ quan nhà nước][L91pdf]) |
| NĐ hướng dẫn Luật BVDLCN | 356/2025/NĐ-CP, ký 31/12/2025 | 01/01/2026, thay NĐ 13 (Đ42) | Danh mục dữ liệu (Đ3, Đ4), đồng ý (Đ6), thời hạn quyền (Đ5), AI (Đ10), cloud (Đ12), CTIA (Đ17–18), miễn trừ (Đ41) | Đã đối chiếu Công báo số 18 ([PDF][ND356]) |
| NĐ 13/2023 | 13/2023/NĐ-CP | **Hết hiệu lực** 01/01/2026 | Không dùng. OmniGem chưa thu đồng ý nào theo NĐ 13 nên **không hưởng chuyển tiếp** của Đ39 Luật 91 | Đã xác nhận ([L91 Đ39][L91]) |
| NĐ xử phạt an ninh mạng và BVDLCN | 330/2026/NĐ-CP | Ký và hiệu lực 19/8/2026; thời hiệu 1 năm | Mọi khung phạt; Mục 6 (Đ39–71) là phần về BVDLCN | Đã đối chiếu Công báo 498 ([PDF][ND330]) |
| NĐ 15/2020 | 15/2020/NĐ-CP | Công an Gia Lai vẫn dùng để phạt vào 3/2026 | Chỉ để tham chiếu | NĐ 174/2026 có thể đã thay một phần, **chưa xác minh** ([báo][C-HUE]) |
| Luật Trí tuệ nhân tạo | 134/2025/QH15 | 01/3/2026. Chuyển tiếp 12 tháng chỉ cho hệ thống đã chạy trước ngày này (Đ35) | Hỏi AI, US-D1, US-D3: phải tuân thủ ngay khi go-live | Đã đối chiếu bản dịch ([PDF][LAI]) |
| NĐ hướng dẫn Luật AI | 142/2026/NĐ-CP | 01/5/2026 | Phân loại rủi ro (Đ9), hình thức nhãn AI (Đ18) | Qua trang trích dẫn ([Đ9][ND142-9], [Đ18][ND142-18]) |
| Luật Thương mại điện tử | 122/2025/QH15 | 01/7/2026 | Công khai thông tin chủ quản và chính sách (Đ11); thông báo chỉ khi có chức năng đặt hàng (Đ14) | Đã đối chiếu Công báo ([L122][L122]) |
| NĐ hướng dẫn Luật TMĐT | 248/2026/NĐ-CP | 01/7/2026, thay NĐ 52/2013 và 85/2021 | Đ4 (thông tin chủ quản), Đ5 (8 nội dung chính sách bảo mật), Đ7 (khiếu nại), Đ22 (báo cáo năm) | Qua bản dịch tiếng Anh ([PDF][ND248]) |
| NĐ xử phạt TMĐT | 98/2020 (sửa bởi 17/2022, 24/2025) | Vẫn dùng; NĐ sửa đổi dự kiến 2026 nhưng chưa thấy ban hành | Mức phạt cho nghĩa vụ TMĐT đang trong giai đoạn chuyển tiếp | Nguồn thứ cấp ([LuatVietnam][ND98]) |
| Luật Bảo vệ quyền lợi người tiêu dùng | 19/2023/QH15 | 01/7/2024; được sửa bởi Luật ANM 116/2025 và Luật 27/2026/QH16 (Đ17.2 mới có hiệu lực 01/7/2027) | Đ15–20: quy tắc bảo vệ thông tin, báo sự cố trong 24 giờ; Đ8: người cao tuổi | Đã đối chiếu VBHN 180/2026 ([PDF][BVQLNTD]) |
| Luật An ninh mạng và NĐ hướng dẫn | 116/2025/QH15; 333/2026/NĐ-CP | 01/7/2026; 19/8/2026 | Lưu dữ liệu tại VN đối với "doanh nghiệp trong nước" (vùng xám) | [NĐ 333][ND333], [Luật Đ25][ANM25] |
| Luật Giao dịch điện tử | 20/2023/QH15 | 01/7/2024 | Giá trị chứng cứ của bản ghi đồng ý điện tử | [Đ11][GDDT11], [Đ13][GDDT13] |
| NĐ chống tin nhắn rác, cuộc gọi rác | 91/2020/NĐ-CP | 01/10/2020; dự thảo thay thế **chưa có hiệu lực** | SMS hoặc gọi marketing cho lead | [Công báo][ND91]; dự thảo: [CAND][ND91draft] |
| Nghị quyết phân cấp thủ tục BVDLCN | 22/2026/NQ-CP | 29/4/2026 đến hết 01/3/2027 | Kênh nộp CTIA: Cổng DVC quốc gia, sau đó Công an tỉnh | **Chưa mở được bản gốc** ([LuatVietnam][NQ22]) |
| Quyết định công bố thủ tục hành chính | 778/QĐ-BCA-A05 | 09/02/2026 | Thủ tục thông báo gửi hồ sơ CTIA và DPIA | [LuatVietnam][QD778] |
| Bộ luật Hình sự 2026 | 36/2026/QH16 | **01/3/2027**, chưa có hiệu lực | Điều 280 (xâm phạm DLCN): rủi ro đến từ nhân viên | Theo LuatVietnam ([bài][BLHS]); ngưỡng định tội chưa đối chiếu với văn bản gốc |
| NĐ xử phạt trong lĩnh vực dữ liệu | 363/2026/NĐ-CP | 11/11/2026 | Có lẽ ít liên quan | **Chưa xác minh**, chỉ có bản tóm tắt ([expertis][ND363]) |

---

## 3. Nghĩa vụ áp cho OmniGem

Mức phạt dưới đây là mức của **tổ chức** trong Mục 6 NĐ 330. **Hộ kinh doanh chịu ½** ([NĐ 330 Đ2 k3, Đ7 k1][ND330]). Riêng phần an ninh mạng (Đ33, Đ37) thì ngược lại: mức ghi trong văn bản đã là mức của cá nhân và hộ kinh doanh. Trần phạt chung: 3 tỷ đồng; 5% doanh thu năm trước với vi phạm chuyển xuyên biên giới; 10 lần khoản thu với hành vi mua bán dữ liệu. Nếu không có doanh thu, hoặc mức tính theo doanh thu thấp hơn, thì áp trần 3 tỷ. Hộ kinh doanh chịu ½, tức 1,5 tỷ ([L91 Đ8][L91]; [LV 330][LV330]). Hộ kinh doanh có chịu khung theo % doanh thu hay không vẫn là câu hỏi cho luật sư.

| # | Nghĩa vụ | Căn cứ | Áp từ khi nào | Miễn trừ | Mức phạt (tổ chức; hộ KD ½) |
|---|---|---|---|---|---|
| 1 | Minh bạch: cho khách biết loại dữ liệu, mục đích, bên kiểm soát, quyền và nghĩa vụ | [L91 Đ9 k2, Đ4 k1 a][L91] | **Hôm nay** (Hỏi AI, IP, log) | Không | 30–50 tr ([NĐ 330 Đ43 k1 đ][ND330]) |
| 2 | Công khai quy trình, thủ tục và biểu mẫu thực hiện quyền | [NĐ 356 Đ5 k1][ND356] | **Hôm nay** (ít nhất có kênh liên hệ); đầy đủ khi có US-C1 | Không | 10–20 tr ([Đ44 k1 a, c][ND330]) |
| 3 | Báo khách việc dữ liệu được chuyển ra nước ngoài, tên tổ chức nhận và mục đích | [NĐ 330 Đ56 k2 b][ND330] | **Hôm nay** (Google, Vercel; Meta khi khách sang Messenger) | Không | 50–100 tr |
| 4 | Lập hồ sơ CTIA (Mẫu 09) và nộp 01 bản chính trong 60 ngày kể từ lần chuyển đầu tiên | [L91 Đ20 k1–2][L91]; [NĐ 356 Đ17–18][ND356] | **Ngày go-live**, nếu câu chat hoặc IP được coi là dữ liệu cá nhân | **Đang tranh chấp.** Văn bản gốc: Đ38 k3 chỉ miễn Đ21, Đ22 và Đ33 k2, không miễn Đ20. EY đọc là miễn cả CTIA ([EY][EY356]) → [Luật sư] | 30–50 tr ([Đ56 k1 a, b][ND330]); **buộc ngừng chuyển** cho tới khi được xác nhận (k6 b) |
| 5 | Có hợp đồng hoặc văn bản chuyển giao với bên xử lý (nêu mục đích, loại dữ liệu, thời hạn và việc xoá, trách nhiệm, phối hợp khi có vi phạm) | [NĐ 356 Đ7 k1, Đ18 k2 b][ND356]; [L91 Đ37 k2 a][L91] | **Hôm nay** (Google, Vercel); khi có US-C1 thêm nhà host DB | Không | 50–100 tr ([Đ56 k2 a][ND330]); 20–30 tr ([Đ52 k1][ND330]) |
| 6 | Cloud: hợp đồng nêu luồng dữ liệu, vai trò, bảo mật, thời hạn xoá; mã hoá khi lưu và khi truyền; phân quyền | [NĐ 356 Đ12 k2, k4][ND356] | **Hôm nay** (Vercel); khi có US-C1 (PostgreSQL) | Không | 20–50 tr ([Đ69 k1 b, d][ND330]); 50–70 tr (k2 b, c) |
| 7 | Có đồng ý **trước** khi thu; đồng ý theo từng mục đích; không tích sẵn; kiểm chứng được ai, khi nào, đồng ý nội dung gì; **lưu nhật ký đồng ý** | [L91 Đ9, Đ11 k1][L91]; [NĐ 356 Đ6][ND356] | US-C1, US-D1, Epic G | Không | 30–50 tr ([Đ43 k1 a–h][ND330]); 50–70 tr nếu coi im lặng là đồng ý hoặc cố tiếp tục xử lý sau khi khách yêu cầu ngừng (k2); 30–50 tr cho thu thập sai phạm vi, 50–80 tr nếu là dữ liệu nhạy cảm ([Đ48 k1, k4][ND330]) |
| 8 | Xử lý không cần đồng ý chỉ trong các trường hợp của Đ19. Vế 2 điểm a cho phép bảo vệ lợi ích chính đáng "một cách cần thiết trước hành vi xâm phạm", bên kiểm soát phải chứng minh, và phải có cơ chế giám sát theo k2 | [L91 Đ19][L91] | **Hôm nay**: căn cứ khả dĩ cho việc giữ IP 1 giờ để chống spam | Không | 10–20 tr nếu thiếu quy trình, đánh giá, kênh phản ánh; 30–50 tr nếu vượt phạm vi ([Đ47 k1, k3][ND330]) |
| 9 | Quyền chủ thể: biết; đồng ý và rút; xem, sửa; yêu cầu cung cấp, xoá, hạn chế, phản đối; khiếu nại. Phản hồi trong 02 ngày làm việc | [L91 Đ4, Đ14][L91]; [NĐ 356 Đ5][ND356] | Khi có dữ liệu được lưu (US-C1). Hôm nay chủ yếu là trả lời "OmniGem không lưu" | Không | 10–20 tr ([Đ44 k1][ND330]); 30–40 tr nếu quá hạn (k3); 20–30 tr ([Đ45, Đ46][ND330]); 30–50 tr nếu không xoá khi phải xoá ([Đ51 k2 a][ND330]) |
| 10 | Giới hạn mục đích; chỉ lưu trong thời gian cần cho mục đích | [L91 Đ3 k2–3, Đ14 k1 b][L91] | **Hôm nay** (log); US-C1 (CRM) | Không | 20–40 tr ([Đ39 k1 a, c][ND330]) |
| 11 | Báo vi phạm cho cơ quan chuyên trách (A05) **chậm nhất 72 giờ**; lập biên bản; dùng Mẫu 08 | [L91 Đ23][L91]; [NĐ 356 Đ28][ND356] | Ngay khi có dữ liệu; quan trọng nhất từ US-C1 | Không | 20–40 tr (không báo), 40–60 tr (chậm), 60–80 tr (không khắc phục) ([Đ54][ND330]) |
| 12 | Báo cơ quan có thẩm quyền trong **24 giờ** khi hệ thống bị tấn công gây nguy cơ với thông tin người tiêu dùng | [BVQLNTD Đ19.3][BVQLNTD] | Từ US-C1 | — | (không có trong dữ liệu) |
| 13 | AI xử lý tự động dữ liệu cá nhân: thông báo; giải thích nguyên lý thuật toán; cho khách từ chối; đánh giá tuân thủ hằng năm; phân loại rủi ro | [NĐ 356 Đ10 k3, k5 đ, k6][ND356]; [L91 Đ30 k4][L91] | US-D1 chắc chắn thuộc diện. Hỏi AI (FAQ, không lưu) **chưa rõ** | Không | 20–50 tr ([Đ67 k1][ND330]); 50–70 tr (k2) |
| 14 | Luật AI: người dùng phải biết mình đang tương tác với AI; tự phân loại rủi ro **trước** khi đưa vào dùng; nếu rủi ro trung bình hoặc cao thì thông báo Bộ KH&CN qua Cổng một cửa | [Luật AI Đ9, Đ10, Đ11 k1][LAI] | **Hôm nay** (Hỏi AI), US-D1, US-D3 | Không có miễn trừ cho doanh nghiệp nhỏ; không có chuyển tiếp vì chưa chạy trước 01/3/2026 | Chế tài cụ thể **chưa xác minh** |
| 15 | Dữ liệu nhạy cảm: báo cho khách đó là dữ liệu nhạy cảm; phân quyền, quy trình, bảo mật | [NĐ 356 Đ4 k2, Đ6 k4][ND356] | Epic G (dữ liệu theo dõi hành vi, điểm l); nội dung chat có thể chứa sức khoẻ hoặc tín ngưỡng | Nếu xử lý dữ liệu nhạy cảm thì **mất miễn trừ** DPIA và DPO | 30–50 tr ([Đ43 k1 h][ND330]) |
| 16 | Dữ liệu trẻ em: xác minh tuổi; với trẻ từ đủ 7 tuổi phải có đồng ý của cả trẻ và người đại diện | [L91 Đ24][L91] | US-C1, US-D1 (thu ngày sinh) | — | 30–50 tr ([Đ60 k1 a, c][ND330]); 100–200 tr nếu không xoá khi phải xoá (k3) |
| 17 | Kiểm soát chia sẻ nội bộ; chống nhân viên tiết lộ dữ liệu | [NĐ 356 Đ7 k4][ND356] | US-C1, US-D3 (CRM, nhân viên) | — | 20–30 tr ([Đ52 k1 b][ND330]) |
| 18 | Dùng dữ liệu khách để quảng cáo cần đồng ý riêng, nêu rõ nội dung, phương thức, tần suất và có cách từ chối; thu qua theo dõi website phải có đồng ý | [L91 Đ28 k3, k5, k8][L91] | Marketing từ lead US-C1; pixel trong Epic G | — | Đ63 chỉ áp **gián tiếp** vì tên điều là "kinh doanh dịch vụ quảng cáo"; căn cứ phù hợp hơn là Đ43, Đ48 ([NĐ 330][ND330]) |
| 19 | SMS hoặc gọi marketing: đồng ý trước; brandname; nhãn [QC]; tối đa 3 tin hoặc 1 cuộc gọi mỗi 24 giờ; tin nhắn 7h–22h, gọi 8h–17h; lưu thông tin đăng ký ≥ 1 năm | [NĐ 91/2020 Đ11, 13, 15, 21][ND91] | Khi nhắn hoặc gọi khuyến mãi | — | Mức cá nhân: 10–20 tr (chưa có đồng ý); 20–30 tr (không brandname; không lưu ≥ 1 năm); 30–50 tr (vượt giới hạn) ([NĐ 330 Đ37][ND330]) |
| 20 | TMĐT: công khai thông tin chủ quản, chính sách bảo mật, quyền và nghĩa vụ các bên, cách tiếp nhận khiếu nại; tiếng Việt, đặt ở vị trí dễ thấy | [L122 Đ11][L122]; [NĐ 248 Đ4, 5, 7][ND248] | **Hôm nay**, ngay khi có production | — | NĐ 98/2020 cũ: 1–5 tr với cá nhân; áp cho nghĩa vụ mới **chưa rõ** ([MOIT][MOITnd98]) |
| 21 | Thông báo website TMĐT trước khi vận hành | [L122 Đ14 k1][L122] | **Chỉ khi** có chức năng đặt hàng (giao kết hợp đồng điện tử) | Web showroom hiện tại nhiều khả năng không thuộc diện | Khung cũ: 10–20 tr với cá nhân ([MOIT][MOITold]); khung mới chưa xác minh |
| 22 | Báo cáo năm qua online.gov.vn trước 15/02 | [NĐ 248 Đ22 k1][ND248] | Nếu web bị coi là "nền tảng TMĐT kinh doanh trực tiếp" → [Luật sư] | — | Chưa rõ |
| 23 | Người bán trên mạng xã hội: cung cấp thông tin để xác thực danh tính, công khai tên và địa điểm kinh doanh | [L122 Đ21 k1][L122]; [NĐ 248 Đ52][ND248] | Facebook Page; xác thực điện tử từ 01/01/2027 | — | Chưa rõ |
| 24 | Quy tắc bảo vệ thông tin người tiêu dùng: niêm yết **tại cửa hàng** và trên web, trước hoặc tại thời điểm thu thập | [BVQLNTD Đ16][BVQLNTD] | Hôm nay (chat gửi sang Google) và US-C1 | — | (không có trong dữ liệu) |
| 25 | Lưu dữ liệu tại VN (doanh nghiệp trong nước cung cấp dịch vụ trên Internet); lưu nhật ký hệ thống ≥ 12 tháng | [Luật ANM Đ25 k3][ANM25]; [NĐ 333 Đ19 k2, Đ20 k3][ND333] | **Vùng xám**: hộ KD có phải là "doanh nghiệp trong nước" không? → [Luật sư] trước US-C1 | Không có miễn trừ cho doanh nghiệp nhỏ (theo EY) | Mức cá nhân 30–50 tr; buộc lưu tại VN ([NĐ 330 Đ33 k1][ND330]) |
| 26 | Camera tại cửa hàng phải có biển báo | [NĐ 330 Đ71 k1 a][ND330] | Cửa hàng vật lý (ngoài web) | — | 10–20 tr → hộ KD 5–10 tr |

**Phân loại dữ liệu đang thu hôm nay** (**chưa xác minh**: đây là suy luận, vì không văn bản nào nêu đích danh IP hay cookie):
- IP gắn được với một người có thể là dữ liệu cơ bản theo khoản 11 Điều 3. IP chỉ giữ 1 giờ để giới hạn lượt thì khó coi là "theo dõi hành vi" theo điểm l ([NĐ 356 Đ3, Đ4][ND356]).
- Cookie `omnigem_chat` có lẽ không phải dữ liệu cá nhân.
- Nội dung chat có thể là dữ liệu cá nhân, thậm chí nhạy cảm (tín ngưỡng, sức khoẻ, đời tư), nếu khách tự gõ vào.
- Dữ liệu đã mã hoá vẫn là dữ liệu cá nhân ([L91 Đ12 k1][L91]).
- Ngày sinh và SĐT là dữ liệu **cơ bản**, không phải nhạy cảm ([NĐ 356 Đ3 k2, k7][ND356]). "Mệnh" suy từ ngày sinh có thể chạm điểm b (tín ngưỡng) → [Luật sư].

---

## 4. Bài học từ các vụ bị phạt

**Chưa tìm thấy quyết định xử phạt công khai nào theo NĐ 330/2026 có nêu tên doanh nghiệp** (đến 19/12/2026) ([AP Law Japan][C-NOCASE1], [LV Law][C-NOCASE2]). Hiện công an đang ở giai đoạn cảnh báo và đã nêu đích danh hộ kinh doanh ([Công an Lâm Đồng][C-LD]).

### 4.1 Bảng vụ việc

| Vụ | Lỗi | Mức phạt / kết quả | Bài học cho OmniGem |
|---|---|---|---|
| Đ.T.N, Gia Lai, QĐ 05/3/2026 ([Công an Gia Lai][C-GL]; [Bộ Công an][C-GL2]) | Thu thập dữ liệu Facebook (SĐT, email, địa chỉ…) khi chủ thể chưa đồng ý về phạm vi và mục đích, rồi bán "data" cho mỹ phẩm, lốp ô tô, khoá thông minh, sơn nội thất, bất động sản, thẻ tín dụng. Căn cứ điểm a khoản 1 Điều 84 NĐ 15/2020, theo trang Công an Gia Lai | 7,5 tr | Nêu rõ thu gì, để làm gì, ai xem, lưu bao lâu **trước** khi khách bấm gửi form hoặc nhập ngày sinh. Không mua hay quét "data" |
| josivn.com (Nguyễn Hồng Quân) và sunhousenamdinh.com (**Triệu** Thị Trang), Nam Định, 25/6/2024 ([Người Quan Sát][C-ND]) | Website có giỏ hàng nhưng chưa thông báo với Bộ Công Thương (khung cũ NĐ 52/2013) | 15 tr mỗi cơ sở, **tổng 30 tr** | Không thêm giỏ hàng, nút "đặt mua" hay xác nhận đơn tự động. Ghi thành ADR |
| Hộ KD Đ.T.H, Thanh Hoá, 04/7/2025 ([Thanh Tra][C-TH]) | Website bán hàng chưa thông báo và hàng không ghi nhãn | 42,5 tr cho 2 lỗi | Hộ kinh doanh nhỏ cũng bị kiểm tra và thường bị phạt gộp nhiều lỗi |
| Công ty ở Cao Bằng, 12/2025 ([Thanh Niên][C-CB]) | Website bán hàng chưa thông báo | 30 tr | Chuẩn bị trang thông tin chủ sở hữu |
| Lê Công Định và 5 đồng phạm, xử 8/2025 ([Báo Lào Cai][C-LCD]) | Bán hơn 53 triệu dữ liệu cho môi giới BĐS và dịch vụ tài chính (Đ288 BLHS 2015) | 15 tháng tù; đồng phạm bị phạt 20–25 tr | Không mua danh sách "khách tiềm năng" |
| Onesms: Vũ Thanh Tùng, Nguyễn Mạnh Linh, Lại Thị Uyên, 9/2025 ([VnExpress][C-ONE]; [Tiền Phong][C-ONE2]) | Nhân viên sao chép khoảng 15.000 hồ sơ phụ huynh, dữ liệu EVN và dữ liệu doanh nghiệp rồi bán; Tùng bán 524 lần, thu khoảng 760 tr | Tù treo 12–30 tháng. **Đính chính:** chỉ 3 người mua dữ liệu EVN được ghi là đã bị phạt hành chính; 11 nhân viên trung tâm Anh ngữ mới "được xác định" | CRM nhỏ vẫn đáng giá để bán lặp lại. Cần phân quyền, không cho export, có audit log, thu hồi tài khoản khi nhân viên nghỉ |
| Nhân viên MB Bank, 5/2021 ([LSVN][C-MB]) | Chụp lịch sử giao dịch của nghệ sĩ rồi đăng lên diễn đàn | Bị đình chỉ, hồ sơ chuyển cơ quan điều tra; chỉ có tin báo | Nội quy cấm chụp CRM hay Messenger; che SĐT trên màn hình |
| Transcosmos và Lê Mạnh Dũng, 29/10/2020 ([Tuổi Trẻ][C-TC]) | Gọi điện, nhắn tin quảng cáo chưa có đồng ý (NĐ 91/2020) | 7,5 tr và 3,75 tr | Có SĐT từ form không có nghĩa là được chào hàng |
| SMBC và Suntech, 9/2024 ([VnEconomy][C-SMBC]) | Nhắn tin, gọi quảng cáo tới số trong Danh sách không quảng cáo | 160 tr kèm đình chỉ brandname 3 tháng; 90 tr kèm đình chỉ 2 tháng | Hậu quả gồm cả mất kênh liên lạc |
| 2 tổ chức và 86 cá nhân, Hà Nội, 7/2021 ([Báo Đầu Tư][C-HN21]) | Nhắn tin, gọi quảng cáo sai quy định | Tổng 183 tr; 711 thuê bao bị tạm ngừng | SIM cá nhân của nhân viên có thể bị khoá |
| taphoammo.net, Đào Quang Huy ([VnEconomy][C-HUY]; [VOV][C-HUY2]) | Sàn mua bán dữ liệu và tài khoản, doanh thu khoảng 400 tỷ (Đ288) | Bị khởi tố. Ngày khởi tố mâu thuẫn giữa các nguồn (25/12/2025 và 13/7/2026) | Không mua tài khoản quảng cáo hay data trên "chợ MMO" |
| Học sinh 16 tuổi ở Nghệ An ([Thanh Niên][C-NA]) | **Đính chính:** Công an Lâm Đồng khởi tố ngày 5/6/2026 theo Đ288 **và Đ289**; xâm nhập hệ thống tiêm chủng quốc gia, khoảng 20 triệu bản ghi | Bị khởi tố | Kho dữ liệu khách là mục tiêu tấn công |
| Anh em song sinh ở Đắk Lắk, 9/2026 ([Báo Lào Cai][C-DL]) | **Đính chính:** chỉ Nguyễn Hưng Trung Phương bị khởi tố theo Đ288; người anh chỉ bị khởi tố tội đánh bạc | Bị khởi tố | (cùng khuôn mẫu mua bán dữ liệu) |
| Vietnam Airlines, 10/2025 ([VnBusiness][C-VNA]) | Khoảng 23 triệu bản ghi (tên, SĐT, ngày sinh…) lộ qua CRM Salesforce do bên thứ ba vận hành | Chỉ có tin báo | Lộ qua bên xử lý vẫn là trách nhiệm của bên kiểm soát |
| BKAV, 12/2021 ([VietTimes][C-BKAV]) | Server test trên Amazon cấu hình sai, lộ dữ liệu khoảng 200 người | Xin lỗi | Không dùng dữ liệu thật ở staging hay preview |
| SJC và BTMC, 8/2025 ([Nông nghiệp & Môi trường][C-SJC]) | Đưa thông tin gây nhầm lẫn cho khách (Đ45 Luật Cạnh tranh) | 200 tr mỗi bên, buộc cải chính trên website | Nội dung web, kể cả câu trả lời của AI, có thể bị coi là gây nhầm lẫn |
| Tiệm vàng M.H, Vĩnh Long, 10/2025 ([Tiền Phong][C-VL]) | 23 vòng phong thuỷ không có hoá đơn | 50 tr và tịch thu | Mỗi mã sản phẩm phải truy được về hoá đơn và giấy kiểm định |
| B.T.T.H, Bình Dương, 1/2023 ([VOV][C-BD]) | Kinh doanh "bùa phép" qua Facebook (điểm b k1 Đ101 NĐ 15/2020) | 7,5 tr, buộc gỡ tài khoản | Chatbot không được hứa giải hạn, chữa bệnh |
| N.T.C.L, Huế ([Báo Văn Hoá][C-HUE]) | **Đính chính:** 29/11/2026 là ngày báo đăng. Căn cứ là Đ95 NĐ 174/2026, về **xúc phạm danh dự**, không phải lỗi BVDLCN | 12,5 tr | Khi tranh chấp, không đăng ảnh hay tin nhắn của khách |
| Chủ shop Vũ Thanh Thủy, 4/2023 ([An ninh Thủ đô][C-THUY]) | Đăng ảnh "bóc phốt" khách bùng hàng; bị khách doạ kiện | Không có quyết định phạt. **Đính chính:** báo nêu 2 khung riêng, 20–30 tr (đời tư, thông tin cá nhân) và 10–20 tr (hình ảnh) | Nhân viên trực Messenger không công khai dữ liệu khách |
| OpenAI, Garante (Ý), 20/12/2024 ([Garante][I-OAI]; [Rödl][I-OAI3]) | Thiếu căn cứ huấn luyện, thiếu minh bạch, không xác minh tuổi, không báo sự cố | 15 tr EUR. **Đính chính:** Toà Rome **huỷ toàn bộ** ngày 18/3/2026 vì thiếu thẩm quyền, không xét nội dung vi phạm | Dùng làm chuẩn tham chiếu về minh bạch chatbot, không trích như một án phạt có hiệu lực |
| Replika (Luka Inc.), Garante, 10/4/2025 ([EDPB][I-REP]) | Chưa xác định căn cứ pháp lý; chính sách thiếu; tuyên bố loại trừ trẻ vị thành niên nhưng không xác minh tuổi | 5 tr EUR | Không tuyên bố điều mình không làm |
| Moffatt v. Air Canada, 2024 ([Sookman][I-AC]; [Wikipedia][I-AC2]) | Chatbot trả lời sai chính sách giá vé tang lễ | Khoảng 812 CAD | Doanh nghiệp chịu trách nhiệm về câu trả lời của chatbot trên website của mình |
| Apoteket và Apohem, IMY (Thuỵ Điển), 29/8/2024 ([quyết định IMY][I-APO]) | Nhân viên tự bật chế độ advanced matching tự động của Meta Pixel; tối đa khoảng 930.000 khách | 37 tr SEK và 8 tr SEK, dù IMY xếp mức nghiêm trọng **thấp** | Băm (hashing) không phải lá chắn; mọi thay đổi tag phải qua review |
| GoodRx (FTC), Advocate Aurora ([FTC][I-GRX]; [NatLawReview][I-AA]) | Pixel gửi dữ liệu sức khoẻ trái với lời hứa trong chính sách | 1,5 tr USD; dàn xếp 12,225 tr USD | Chính sách phải khớp với những gì code thực sự gửi đi |
| Sephora (AG California), 24/8/2022 ([AG][I-SEPH]) | Tracker của bên thứ ba bị coi là "bán" dữ liệu; không tôn trọng tín hiệu từ chối GPC | 1,2 tr USD | Mỗi script analytics là một bên nhận dữ liệu |
| SHEIN (CNIL), 01/9/2025 ([CNIL][I-SHEIN]) | Đặt cookie trước khi khách chọn; "Từ chối tất cả" không có tác dụng | 150 tr EUR | Không tải script trước khi có đồng ý; nút từ chối ngang hàng nút đồng ý |
| Spartoo (CNIL), 2020 ([tracker][I-SPA]) | Ghi âm toàn bộ cuộc gọi; không có chính sách thời hạn lưu | 250.000 EUR | Tối thiểu hoá; đặt thời hạn lưu ngay từ khi thiết kế |
| Taxa 4x35 (Đan Mạch) ([gdpr.eu][I-TAXA]; [Dansk Erhverv][I-TAXA2]) | Xoá tên nhưng giữ SĐT và gọi đó là "ẩn danh" | Đề xuất 1,2 tr DKK. **Đính chính:** toà chỉ phạt 100.000 DKK (1/2023) | SĐT chính là định danh, phải xoá cả SĐT |
| Barreiro, CNPD (Bồ Đào Nha) ([IAPP][I-BAR]) | 985 tài khoản quyền "bác sĩ" cho 296 bác sĩ thực tế | 400.000 EUR (diễn biến sau đó **chưa xác minh**) | Mỗi nhân viên một tài khoản; phân quyền theo vai trò |
| Intesa Sanpaolo, Garante, 30/3/2026 ([Il Sole][I-INT]; [Lewis Silkin][I-INT2]) | Một nhân viên truy cập hơn 6.600 lần vào dữ liệu khoảng 3.573 khách; báo sự cố chậm và thiếu | 31,8 tr EUR | Ghi audit log; cảnh báo khi một người xem số lượng bất thường |
| Isybank (Intesa), 3/2026 ([Il Post][I-ISY]) | Phân nhóm khoảng 2,4 triệu khách theo tuổi mà không có căn cứ | 17,6 tr EUR | Suy mệnh từ ngày sinh là một dạng profiling, cần căn cứ riêng |
| Shairaz Saleem (Enterprise), ICO, 2024 ([ICO][I-ENT]) | Nhân viên xem 213 hồ sơ khách không vì công việc | Cá nhân bị phạt 265 GBP và có tiền án | Có cam kết bảo mật với nhân viên |
| AEPD (Tây Ban Nha), doanh nghiệp siêu nhỏ ([1][I-AEPD1], [2][I-AEPD2], [3][I-AEPD3], [4][I-AEPD4]) | Không có thông báo theo Đ13 GDPR; thêm SĐT khách vào nhóm WhatsApp; chuyển dữ liệu sang Amazon | 300–4.000 EUR | Lỗi rất cơ bản vẫn bị phạt |
| Knuddels (Đức), 2018 ([LTO][I-KNU]) | Lưu mật khẩu dạng văn bản thô | 20.000 EUR, mức thấp nhờ tự báo và hợp tác | Cách xử lý sự cố quyết định mức phạt |
| Hai bác sĩ (CNIL), 2020 ([Caducée][I-DOC]) | Router cấu hình sai làm lộ ảnh y khoa; không báo sự cố | 3.000 và 6.000 EUR | Tự dựng hệ thống vẫn chịu trách nhiệm đầy đủ |
| Kolibri Image (Hamburg) ([tracker][I-KOL]) | Không có hợp đồng bên xử lý | 5.000 EUR, sau đó bị rút. Lý do rút chỉ là lập trường của công ty | Lập bảng nhà cung cấp và vai trò từng bên |
| DeepSeek, PIPC Hàn Quốc, 24/4/2025 ([Al Jazeera][I-DS]) | Chuyển prompt tới Volcano Engine (Bắc Kinh) và các công ty ở Trung Quốc, Mỹ mà không có đồng ý | Tự ngừng cho tải mới. Lệnh xoá, yêu cầu chính sách tiếng Hàn: **chưa xác minh** | Nêu đích danh bên nhận ở nước ngoài |

### 4.2 Khuôn mẫu rút ra

1. **Lỗi cơ bản ở cơ sở nhỏ là lỗi hay bị phạt nhất**: không nói mục đích và phạm vi trước khi thu (Gia Lai, AEPD). Thông báo ngay tại form quan trọng hơn một trang chính sách dài.
2. **SĐT bị dùng sai mục đích**: gọi hay nhắn chào hàng khi chưa có đồng ý (Transcosmos, SMBC, Hà Nội 2021). Hậu quả gồm cả mất brandname và SIM, không chỉ tiền phạt.
3. **Rủi ro từ người trong nhà** (Onesms, MB Bank, Intesa, Barreiro, Enterprise): CRM nhỏ vẫn có giá. Cần tài khoản riêng, phân quyền, audit log, không export, thu hồi quyền ngay khi nhân viên nghỉ.
4. **Tag hay pixel của bên thứ ba cấu hình sai** (Apoteket, GoodRx, Sephora, SHEIN): lỗi do cấu hình chứ không do ý đồ. Chính sách phải khớp với network request thực tế.
5. **Lộ qua bên xử lý hoặc môi trường test** (Vietnam Airlines, BKAV, hai bác sĩ): danh sách nhà cung cấp, DPA, không dùng dữ liệu thật ở staging, DB không mở ra internet.
6. **Chatbot**: phải minh bạch trước khi khách nhập, có căn cứ cho từng mục đích, có kiểm soát tuổi, và doanh nghiệp chịu trách nhiệm về câu trả lời (Replika, Air Canada; OpenAI chỉ dùng làm tham chiếu vì đã bị huỷ). Dòng "AI có thể sai" không đủ ([EDPB Taskforce đoạn 25, 31][I-EDPB]).
7. **Ngành trang sức và phong thuỷ bị soi ở nội dung**: thông tin gây nhầm lẫn, hàng không rõ nguồn gốc, quảng cáo mê tín (SJC/BTMC, Vĩnh Long, Bình Dương; cách đánh tráo nephrite và jadeite theo [SGGP][C-SGGP]).
8. **Website có chức năng đặt hàng mà chưa thông báo** (Nam Định, Thanh Hoá, Cao Bằng; khung cũ). Hộ kinh doanh nhỏ cũng bị kiểm tra.
9. **Cách phản ứng quyết định mức phạt**: Knuddels được phạt nhẹ nhờ hợp tác. Intesa bị phạt nặng một phần vì báo sự cố chậm. Với OpenAI, 5,68 tr trong tổng 15 tr EUR là do không thực hiện biện pháp khắc phục đã bị yêu cầu ([Lewis Silkin][I-OAI-LS]).

---

## 5. Nhà cung cấp

### 5.1 Google Gemini API (gói trả phí)

- **Luồng thực tế** (theo rà code ở phần vendor-terms): chat gọi Gemini từ **omnigem-api** (NestJS), không gọi từ Vercel. Code dùng `models.generateContent`, không dùng Interactions API, không bật tools hay grounding, và module chat không có logger. **[TL]** cần xác nhận web có proxy câu hỏi qua route handler trên Vercel không, và omnigem-api đang host ở đâu (thêm một luồng xuyên biên giới nữa).
- **Dữ liệu và thời hạn giữ:**
  - Gói trả phí: Google **không** dùng prompt hay response để cải thiện sản phẩm, nhưng **có ghi log trong một thời gian giới hạn** để chống lạm dụng và đáp ứng yêu cầu pháp lý. Dữ liệu có thể được lưu tạm hoặc cache ở bất kỳ nước nào Google có cơ sở ([Gemini Terms][GEM-T]).
  - Trang abuse monitoring ghi thời hạn **55 ngày**; nhân viên Google được uỷ quyền có thể review; trang này không phân biệt gói trả phí và miễn phí ([usage policies][GEM-AB]). Câu "bản ghi đã sanitized": **chưa xác minh**.
  - Tính năng **Logs** trong AI Studio **bật mặc định** cho Generate Content API ở project tạo **từ 26/10/2026**; giữ tối đa 55 ngày; tắt được ([logs policy][GEM-LOG]). Nếu project của OmniGem rơi vào diện này thì câu "OmniGem không lưu câu hỏi" **đang sai**.
  - Interactions API mặc định `store=true` ([interactions][GEM-INT]). Có lỗi được báo công khai: request vẫn bị lưu dù đã tắt storage trong UI ([diễn đàn][GEM-BUG]). Nếu sau này chuyển sang API này thì phải đặt `store=false` trong code.
  - Grounding with Google Search lưu dữ liệu 30 ngày và không tắt được. Developer API không có zero data retention (ZDR) tự phục vụ; muốn ZDR thì Google khuyên dùng Vertex AI ([ZDR][GEM-ZDR]).
- **DPA:** "Data Processing Addendum for Products Where Google is a Data Processor", Version 10, hiệu lực 07/5/2026. Danh mục dịch vụ có "Gemini API Paid Services". DPA ghi xử lý ở bất kỳ nước nào Google hoặc subprocessor có cơ sở ([DPA][GDPA]; [services][GSVC]). DPA có được coi là đã chấp nhận qua ToS hay không → [Luật sư].
- **Điều kiện sử dụng:** người dùng API phải từ 18 tuổi; không dùng trong dịch vụ "likely to be accessed" bởi người dưới 18; cấm tư vấn y tế. Gói miễn phí dùng dữ liệu để huấn luyện và có người đọc ([Gemini Terms][GEM-T]).
- **Vertex AI** (phương án dự phòng): chọn được endpoint vùng (asia-southeast1 hỗ trợ ít model hơn); endpoint "global" không bảo đảm data residency; grounding lưu 3 ngày ([data governance][VTX-DG]; [residency][VTX-DR]).

### 5.2 Vercel

- **Gói:** Hobby chỉ dành cho mục đích cá nhân, phi thương mại ([Terms][VC-T]). DPA chỉ áp cho Pro và Enterprise ([DPA][VC-DPA]). Pro giá 20 USD mỗi seat mỗi tháng ([Hobby][VC-HOBBY]). → **Bắt buộc lên Pro trước production.**
- **Log:** runtime log gồm method, path, search params, user agent, region. Thời hạn giữ: Hobby 1 giờ, Pro 1 ngày, Observability Plus 30 ngày ([runtime logs][VC-LOG]). IP được dùng cho bộ lọc log (suy luận). Privacy Notice ghi Vercel thu IP và vị trí suy từ IP của người truy cập ([privacy][VC-PRIV]). Vai trò của Vercel không thống nhất: DPA coi Vercel là controller với Service-Generated Data, còn Privacy Notice tự nhận là processor.
- **Vùng:** function mặc định chạy ở iad1 (Washington, D.C.). Đổi được sang sin1 (Singapore). Middleware luôn được deploy ra mọi vùng ([region config][VC-REG]).
- **Analytics** (cho Epic G): Vercel Web Analytics không dùng cookie; nhận diện khách bằng hash có thời hạn 24 giờ ([analytics privacy][VC-WA]).

### 5.3 Meta (Messenger)

- Ref của `m.me` (tối đa 2.083 ký tự) được gửi cho Page kèm PSID: qua postback khi thread mới, qua `messaging_referrals` khi thread đã có ([m.me][META-MME]; [webhook][META-REF]).
- Page thấy tên, ảnh đại diện và giới tính công khai của khách. Meta dùng business chat để cá nhân hoá quảng cáo và cải thiện AI ([Messenger Help][MSG-HELP]). Business chat không mã hoá đầu cuối mặc định ([SMT][SMT]).
- Page Insights Controller Addendum **chỉ áp trong phạm vi GDPR** ([Addendum][META-ADD]). Ở VN không có DPA của Meta cho Messenger. Án lệ EU: admin fan page là đồng kiểm soát với Facebook ([CJEU C-210/16][I-CJEU]).
- Cửa sổ nhắn tin: 24 giờ; tag Human Agent cho phép trả lời trong 7 ngày ([policy][META-POL]). Liên quan tới US-D3.
- Pixel và Conversions API (nếu dùng trong Epic G): Meta là bên kiểm soát độc lập với dữ liệu dùng cho quảng cáo ([Business Tools Terms][META-BT]).

### 5.4 Cấu hình khuyến nghị và câu chữ cho chính sách

| Nhà cung cấp | Cấu hình | Ghi vào chính sách (dữ kiện, chưa phải lời văn cuối) |
|---|---|---|
| Google | Project bật billing cho **mọi** key (dev, staging, preview); **tắt Logs** trong AI Studio; không chia sẻ dataset; không tham gia Contributor Tier; không bật grounding; lưu bản PDF của DPA kèm ngày chấp nhận. Cân nhắc Vertex ở asia-southeast1 khi ship US-D1 nếu luật sư yêu cầu | Bên nhận là Google (Gemini API, gói trả phí); Google không dùng câu hỏi để huấn luyện; Google có thể giữ tạm tới khoảng 55 ngày để chống lạm dụng; xử lý ở các nước Google có hạ tầng; OmniGem không lưu (chỉ đúng khi đã tắt Logs) |
| Vercel | Gói Pro; `regions: ['sin1']`; không bật Observability Plus hay Log Drains; không `console.log` nội dung chat hay dữ liệu form; không đưa dữ liệu cá nhân vào query string | Hosting ở Singapore và/hoặc Hoa Kỳ; nhật ký kỹ thuật (IP, trình duyệt, trang truy cập) giữ 1 ngày ở gói Pro; Vercel tự xử lý một phần dữ liệu theo chính sách riêng |
| Meta | Ref chỉ chứa mã sản phẩm; không nhúng SDK hay plugin của Meta lên web trước khi có đồng ý | Khi bấm Nhắn tin, khách rời website sang Messenger; Meta xử lý theo chính sách của Meta, có thể cá nhân hoá quảng cáo; OmniGem thấy tên, ảnh công khai và tin nhắn |

---

## 6. Giải pháp đề xuất

### 6a. Cho US-H1 ngay

**Q-H1-1 (đang chặn): căn cứ pháp lý và người duyệt.**
Đề xuất căn cứ: Luật 91/2025 và NĐ 356/2025; xử phạt theo NĐ 330/2026 ([L91][L91]; [ND356][ND356]; [ND330][ND330]). Chính sách không dẫn NĐ 13/2023 làm căn cứ hiện hành. Hub cần sửa BR-CHAT-05 và ADR-003 đang dẫn NĐ 13 (theo phần benchmark-templates). Chính sách nên nhắc thêm Luật AI 134/2025 (Đ11) và Luật TMĐT 122/2025 (Đ11), vì hai văn bản này quyết định nội dung trang.
Giữ đề xuất hiện tại: **không chặn việc viết nháp; chặn deploy production tới khi luật sư duyệt.** Người duyệt là luật sư bên ngoài → **[PO]** chọn người và ngân sách.

**Q-H1-6: hồ sơ đánh giá tác động (DPIA) và hồ sơ chuyển ra nước ngoài (CTIA).**
- **DPIA:** hộ kinh doanh được miễn, không thời hạn ([L91 Đ38 k3][L91]). Phải giữ đủ 3 điều kiện: không trực tiếp xử lý dữ liệu nhạy cảm; dưới 100.000 chủ thể tích luỹ; không kinh doanh dịch vụ xử lý dữ liệu ([NĐ 356 Đ41 k2][ND356nghean]). Không cần làm hôm nay, nhưng phải theo dõi.
- **CTIA:** theo văn bản gốc thì **không được miễn**; EY đọc khác ([EY][EY356]) → **[Luật sư]** quyết định. Nếu phải làm:
  - Hồ sơ gồm Mẫu 09, bản sao DPA hoặc văn bản chuyển giao, và chính sách, quy trình ([NĐ 356 Đ18][ND356]).
  - Nộp trong 60 ngày kể từ ngày go-live, kèm Mẫu 01a hoặc 01b. Hộ kinh doanh dùng mẫu nào vẫn chưa rõ.
  - Kênh nộp hiện tại có thể là Cổng DVC quốc gia, sau đó chuyển Công an tỉnh, áp đến 01/3/2027 ([NQ 22/2026][NQ22], **chưa mở bản gốc**).
  - Kết quả trả trong 15 ngày; nếu chưa đạt thì có 30 ngày để hoàn thiện. Dưới 20% hồ sơ đạt ngay lần đầu ([VnEconomy][VNE80]).
  - Phân vai: **[TL]** vẽ sơ đồ luồng dữ liệu (web → omnigem-api → Gemini; Vercel; Meta) và gom DPA. **[PO]** (chủ hộ) đứng tên nộp. **[Luật sư]** rà hồ sơ.
  - Thời điểm: chuẩn bị **trước** go-live để còn thời gian sửa.

**Q-H1-8: Vercel và vùng xử lý.**
Function mặc định ở iad1 (Mỹ). Đề xuất đặt sin1, dùng gói Pro (Hobby cấm dùng thương mại và không có DPA) ([Terms][VC-T]; [DPA][VC-DPA]; [region][VC-REG]). Chính sách ghi "Singapore và/hoặc Hoa Kỳ" vì middleware chạy ở mọi vùng. **[TL]** bổ sung nơi host omnigem-api và nhà cung cấp của nó.

**Q-H1-9: thiếu env thông tin bên kiểm soát.**
Đồng ý: build production phải báo lỗi. Đề xuất mở rộng bộ env theo [NĐ 248 Đ4][ND248]: tên hộ kinh doanh, địa chỉ cửa hàng, **mã số thuế hộ kinh doanh**, số, ngày, nơi cấp giấy đăng ký hộ kinh doanh, SĐT và email tiếp nhận yêu cầu. Tên người đại diện là đề xuất nên có, theo mẫu của [benchmark][B-JUR].

**Đề xuất nội dung sự thật cho các ô còn trống**

| Mục | Ô trống | Đề xuất dữ kiện | Ai xác nhận |
|---|---|---|---|
| 2 | Nhật ký truy cập của hosting | Vercel runtime log: method, path, query params (gồm mã sản phẩm), user agent, region và IP, giữ 1 ngày ở gói Pro ([log][VC-LOG]; [privacy][VC-PRIV]). Thêm log của host omnigem-api, nếu có | **[TL]**: gói Vercel, Observability đang tắt, không log nội dung chat, nơi host API |
| 3 | Mục đích khác? | Chỉ ghi mục đích đang thực hiện thật: trả lời câu hỏi; giới hạn lượt và chi phí; **chống lạm dụng và spam** (IP 1 giờ, căn cứ khả dĩ là [L91 Đ19 k1 a vế 2][L91], kèm cơ chế giám sát theo k2). Không thêm analytics hay marketing | **[PO]**; **[Luật sư]** xác nhận căn cứ Đ19 |
| 5 | Google giữ bao lâu | Google ghi log trong thời gian giới hạn để chống lạm dụng; trang chính sách của Google ghi 55 ngày; không dùng để huấn luyện ([Terms][GEM-T]; [abuse][GEM-AB]). Câu "OmniGem không lưu" chỉ đúng sau khi đã kiểm tra và tắt Logs | **[TL]** kiểm tra trang Logs và ngày tạo project |
| 6 | Quyền của khách | Liệt kê theo [L91 Đ4 k1][L91]: được biết; đồng ý, không đồng ý, rút đồng ý; xem, sửa; yêu cầu cung cấp, xoá, hạn chế, phản đối; khiếu nại, khởi kiện, đòi bồi thường; yêu cầu biện pháp bảo vệ. Thời hạn theo [NĐ 356 Đ5][ND356]: phản hồi trong 02 ngày làm việc; xem hoặc sửa 10 ngày (15 nếu cần bên thứ ba); rút đồng ý, hạn chế, phản đối 15 ngày (20 nếu cần bên thứ ba ngừng); xoá 20 ngày (30 nếu cần bên thứ ba); biện pháp bảo vệ 15 ngày; mỗi loại gia hạn được 1 lần. Phải công khai thủ tục, bản đầu có thể là email, hotline hoặc đến cửa hàng ([Đ44 k1 c][ND330]) | **[Luật sư]** duyệt; **[PO]** chọn kênh |
| 7 | Không làm (cần PO xác nhận) | Không bán dữ liệu (mua bán bị phạt tới 10 lần khoản thu, [L91 Đ8][L91]); không quảng cáo theo hành vi; không analytics hay pixel; không dùng câu hỏi để huấn luyện | **[PO]** |

**Mục cần thêm vào khung 8 mục**
- **Thông báo đang tương tác với AI**: bên cạnh nội dung chính sách, thông báo này phải hiện ngay trên khung chat, trước khi khách gõ ([Luật AI Đ11 k1][LAI]; [NĐ 142 Đ18][ND142-18]). Đây cũng là lập luận để xếp chatbot vào nhóm rủi ro thấp ([NĐ 142 Đ9][ND142-9]).
- **Biện pháp bảo mật** và **quy trình khiếu nại về bảo mật**: đây là 2 trong 8 nội dung bắt buộc của [NĐ 248 Đ5][ND248] mà khung hiện chưa có. Không được hứa "an toàn 100%" ([Jurion][B-JUR]).
- **Thông tin hộ kinh doanh và kênh khiếu nại** theo [L122 Đ11][L122] và [NĐ 248 Đ4, Đ7][ND248]. Đặt link ở footer mọi trang. Trang khiếu nại cần ít nhất 1 kênh trực tuyến, các bước xử lý và thời hạn phản hồi.
- **Mục riêng cho Messenger**: Meta là bên độc lập; OmniGem nhận tên, ảnh công khai và tin nhắn ([Messenger Help][MSG-HELP]).
- **Giới hạn tuổi**: chat AI dành cho người từ 18 tuổi ([Gemini Terms][GEM-T]).
- **Cảnh báo**: không nhập SĐT, địa chỉ hay thông tin sức khoẻ vào Hỏi AI ([CNIL][I-CNIL-CB]; [EDPB][I-EDPB]).
- **Bản tóm tắt 5–7 dòng ở đầu trang**, chữ dễ đọc, vì người cao tuổi thuộc nhóm người tiêu dùng dễ bị tổn thương ([BVQLNTD Đ8][BVQLNTD-8]). Một trang duy nhất, có mã phiên bản và link tới phiên bản trước, tránh tình trạng hai văn bản lệch nhau như ở FPT Shop ([FPT][B-FPT]; [GHN][B-GHN]).
- **Không dùng câu "tiếp tục sử dụng là chấp nhận"** để mở rộng mục đích, vì im lặng không phải là đồng ý ([L91 Đ9][L91]; [NĐ 356 Đ6][ND356]).
- **Xung đột phạm vi:** "Điều khoản sử dụng/đổi trả" đang nằm trong mục Không làm của US-H1, nhưng [L122 Đ11][L122] yêu cầu công khai "quyền và nghĩa vụ các bên" và cách tiếp nhận khiếu nại cho mọi nền tảng TMĐT. → **[PO]** cần một story khác ship cùng hoặc trước production.

**Dữ kiện cho thông báo trong khung Hỏi AI** (chưa phải lời văn cuối): bạn đang trò chuyện với trợ lý AI, không phải nhân viên; câu hỏi được gửi tới Google (Gemini API) và xử lý ngoài Việt Nam; OmniGem không lưu; Google có thể giữ tạm để chống lạm dụng; câu trả lời có thể sai, hỏi nhân viên để xác nhận; không nhập SĐT hay thông tin sức khoẻ; link tới chính sách. Nhãn "AI" trên từng câu trả lời.

### 6b. Lộ trình sản phẩm (thứ tự và điều kiện chặn)

1. **Trước production (dữ liệu của hôm nay):** US-H1 v1; sửa thông báo khung chat; trang thông tin hộ kinh doanh và khiếu nại; cấu hình nhà cung cấp (mục 5.4); runbook sự cố; bản tự phân loại rủi ro AI dài 1 trang ([Luật AI Đ10][LAI]); quy định câu trả lời về giá, bảo hành, đổi trả, giấy kiểm định chỉ lấy từ FAQ đã duyệt (bài học Air Canada; [BVQLNTD Đ10][BVQLNTD]).
2. **US-H2 (đồng ý) ship cùng hoặc trước US-C1.** Thiếu nhật ký đồng ý bị phạt kể cả khi khách thật sự đã đồng ý ([NĐ 330 Đ43 k1 d, g][ND330]).
   - Mỗi mục đích một ô, không tích sẵn; nút từ chối ngang hàng ([NĐ 356 Đ6 k3][ND356]).
   - Bản ghi append-only gồm: định danh (SĐT đã chuẩn hoá hoặc id lead); mục đích; mã phiên bản và hash của văn bản đã hiển thị; thời điểm phía server; kênh; hành động cấp hoặc rút. Rút đồng ý ghi thành bản ghi mới ([Luật GDĐT Đ11, Đ13][GDDT11]).
   - Nếu làm marketing SMS hoặc gọi điện: lưu thông tin đăng ký ≥ 1 năm ([NĐ 91 Đ11 k7][ND91]).
3. **US-H3 (quyền chủ thể): quy trình, kể cả bản thủ công, phải có trước US-C1** ([NĐ 330 Đ44 k1 a][ND330]). SLA theo bảng ở 6a. Có nhật ký yêu cầu và cách xác minh người yêu cầu. Có kênh không cần công nghệ (gọi điện, đến cửa hàng) cho khách lớn tuổi. Khi xoá phải yêu cầu cả nhà cung cấp, nên áp mốc 30 ngày ([NĐ 356 Đ5 k4][ND356]; [NĐ 330 Đ45 k1 c][ND330]).
4. **US-C1 (form tư vấn và CRM):**
   - Form là "yêu cầu tư vấn", **không** phải đặt hàng: không có số lượng, địa chỉ giao hàng, nút "mua ngay" hay xác nhận đơn tự động ([L122 Đ3 k8, Đ14][L122]).
   - Tối thiểu hoá: ngày sinh tuỳ chọn, chỉ hỏi khi khách muốn tư vấn theo mệnh. Cân nhắc chỉ hỏi năm sinh kèm "sinh trước hay sau Tết" (suy luận nghiệp vụ, **[PO]** xác nhận). Khách được chọn phạm vi thông tin cung cấp ([BVQLNTD Đ17][BVQLNTD]).
   - Ô đồng ý marketing **riêng** ([L91 Đ28][L91]; [BVQLNTD Đ18 k4][BVQLNTD]).
   - Trẻ em: nếu ngày sinh cho thấy khách dưới tuổi thành niên thì chặn hoặc xác minh ([L91 Đ24][L91]; [NĐ 330 Đ60][ND330]).
   - Thời hạn lưu cụ thể kèm job xoá tự động. Xoá cả SĐT, ngày sinh, PSID, không chỉ tên (bài học Taxa). Con số cụ thể do **[Luật sư]** và **[PO]** chốt ([NĐ 330 Đ39 k1 c][ND330]).
   - DB: đặt ở VN thì giảm phạm vi CTIA và rủi ro theo Luật ANM ([ANM][ANM25]). Mã hoá khi lưu và truyền; không mở DB ra internet ([NĐ 356 Đ12 k4][ND356]).
   - Nhân viên: mỗi người một tài khoản; chỉ thấy lead được giao; MFA; audit log mỗi lần xem chi tiết; không export; che SĐT; thu hồi quyền ngay khi nghỉ việc; có nội quy và cam kết bảo mật ([NĐ 356 Đ7 k4][ND356]).
   - Không dùng dữ liệu thật ở staging hay preview (bài học BKAV).
   - Cập nhật chính sách lên v2 và cập nhật hồ sơ CTIA nếu có.
5. **US-D1 (chatbot theo mệnh):**
   - Thông báo xử lý tự động; giải thích nguyên lý (ngày sinh → năm âm lịch → ngũ hành → gợi ý đá); cho khách chọn nhân viên thật thay AI; đánh giá tuân thủ hằng năm; phân loại lại rủi ro theo Luật AI ([NĐ 356 Đ10][ND356]; [Luật AI Đ10 k2][LAI]).
   - Chỉ gửi năm sinh hoặc mệnh đã tính ở server, không gửi SĐT hay tên. Cân nhắc lọc SĐT, ngày sinh, CCCD bằng regex trước khi gọi Gemini (khuyến nghị kỹ thuật).
   - Guardrail: không hứa chữa bệnh, giải hạn, đổi vận; không tạo cảm giác sợ hãi để thúc người lớn tuổi mua ([Luật AI Đ7 k2 c][LAI]). Gọi đúng tên loại đá và mức xử lý (A/B/C).
   - Chờ luật sư trả lời câu hỏi "mệnh có phải tín ngưỡng không".
6. **US-D3 (chuyển sang nhân viên thật):** hiện rõ "Nhân viên … đã tham gia". Không đưa tóm tắt chat, SĐT hay ngày sinh vào ref. Tôn trọng cửa sổ 24 giờ và 7 ngày của Messenger ([policy][META-POL]). Áp quy tắc truy cập như CRM.
7. **Epic G (analytics và cookie) làm sau cùng**, vì có thể biến OmniGem thành bên xử lý dữ liệu nhạy cảm và **mất miễn trừ** ([NĐ 356 Đ4 k1 l][ND356]).
   - Chặn cho tới khi luật sư trả lời câu hỏi về điểm l.
   - Nếu làm: không tải script trước khi có đồng ý; nút từ chối ngang hàng; liệt kê đích danh từng bên; có test tự động xác nhận không còn request tới bên thứ ba sau khi khách từ chối.
   - Không đặt pixel trên form hay khung chat; tắt automatic advanced matching (bài học Apoteket).
   - Vercel Web Analytics là lựa chọn ít rủi ro hơn ([analytics][VC-WA]).
8. **Thông báo lộ lọt (từ hôm nay):** runbook nêu ai phát hiện, ai lập biên bản, ai điền Mẫu 08 và gửi A05 trong 72 giờ ([L91 Đ23][L91]); báo cơ quan trong 24 giờ theo Luật BVQLNTD nếu hệ thống bị tấn công ([BVQLNTD Đ19.3][BVQLNTD]); nhà cung cấp phải báo cho OmniGem. Không che giấu sự cố ([BLHS 2026 Đ281][BLHS], hiệu lực 01/3/2027).

### 6c. Việc pháp lý ngoài web

| Việc | Bắt buộc? Miễn? | Ai | Khi nào | Chi phí và thời gian (theo nguồn) |
|---|---|---|---|---|
| Hồ sơ CTIA (Mẫu 09 + 01a/01b) | Tranh chấp → **[Luật sư]** ([L91 Đ20, Đ38][L91]) | PO đứng tên, TL soạn phần kỹ thuật, luật sư rà | 60 ngày kể từ go-live | 15 ngày có kết quả, 30 ngày để hoàn thiện; dưới 20% đạt ngay ([VNE][VNE80]); nộp trực tuyến không mất phí theo [dpo.vn][DPOVN] (trang DVC cũ cũng ghi không phí nhưng đã lỗi thời) |
| Hồ sơ DPIA (Mẫu 10) | Miễn cho hộ KD nếu giữ đủ 3 điều kiện ([NĐ 356 Đ41][ND356nghean]) | TL theo dõi số chủ thể, đặt cảnh báo nội bộ ở mốc 50.000 (đề xuất) | Nếu mất miễn trừ: 60 ngày kể từ ngày đầu xử lý; cập nhật 6 tháng một lần ([NĐ 356 Đ19, Đ20][ND356]) | Phạt 20–30 tr nếu không lập; buộc dừng xử lý ([NĐ 330 Đ55][ND330]) |
| Nhân sự BVDLCN | Miễn | Đề xuất vẫn chỉ định một đầu mối nội bộ, vì Mẫu 08 và Mẫu 09 có trường liên hệ người phụ trách | Trước go-live | — |
| Thông báo website TMĐT (online.gov.vn) | Không phải, nếu không có chức năng đặt hàng ([L122 Đ14][L122]) | TL ghi ADR; PO không gắn logo "Đã thông báo" | Xem lại mỗi khi thêm tính năng mua | Gắn logo khi chưa được xác nhận bị phạt riêng ([MOIT][MOITold]) |
| Báo cáo năm theo NĐ 248 Đ22 | **[Luật sư]** | PO | Trước 15/02 hằng năm, nếu áp dụng ([NĐ 248][ND248]) | — |
| Thông tin người bán trên Facebook Page | Có ([L122 Đ21][L122]) | PO | Xác thực từ 01/01/2027 | — |
| Tự phân loại rủi ro AI | Có ([Luật AI Đ10][LAI]) | TL soạn, luật sư rà | Trước go-live; làm lại khi có US-D1 | Nếu rủi ro trung bình: thông báo qua Cổng một cửa **trước** khi vận hành |
| Quy tắc bảo vệ thông tin niêm yết tại cửa hàng | Có ([BVQLNTD Đ16][BVQLNTD]) | PO | Trước khi thu dữ liệu | — |
| Biển báo camera tại cửa hàng | Có, nếu có camera ([NĐ 330 Đ71][ND330]) | PO | Ngay | Hộ KD bị phạt 5–10 tr nếu thiếu |
| Nội quy và cam kết bảo mật cho nhân viên | Khuyến nghị (rút từ các vụ người trong nhà; [NĐ 356 Đ7 k4][ND356]) | PO | Trước US-C1 | — |
| Lưu dữ liệu tại VN theo Luật ANM | **[Luật sư]** ([NĐ 333 Đ19][ND333]) | Luật sư, sau đó TL | Trước US-C1 | Mức cá nhân 30–50 tr ([NĐ 330 Đ33][ND330]) |
| Brandname SMS (nếu làm marketing) | Bắt buộc khi gửi tin hoặc gọi quảng cáo ([NĐ 91 Đ13 k8][ND91]) | PO | Trước chiến dịch | — |
| Sửa căn cứ trong hub (BR-CHAT-05, ADR-003) | Có | TL | Ngay | — |
| Vercel Pro | Có ([Terms][VC-T]) | TL | Trước go-live | 20 USD mỗi seat mỗi tháng ([VC][VC-HOBBY]) |

---

## 7. Cổng trước khi deploy production

- [ ] Luật sư đã duyệt US-H1 và trả lời câu hỏi CTIA (các câu 1–3 ở mục 8)
- [ ] Hub đổi căn cứ từ NĐ 13/2023 sang Luật 91/2025, NĐ 356/2025 và NĐ 330/2026
- [ ] `/chinh-sach-quyen-rieng-tu` v1: mã phiên bản, ngày hiệu lực, bản tóm tắt ngắn, đích danh Google, Vercel, Meta, việc xử lý ở nước ngoài, thời hạn giữ, quyền kèm SLA, kênh liên hệ, biện pháp bảo mật, khiếu nại, giới hạn 18+
- [ ] Footer mọi trang có link tới chính sách, thông tin hộ kinh doanh và khiếu nại
- [ ] Thông tin hộ kinh doanh đủ theo NĐ 248 Đ4, đọc từ env; build production lỗi nếu thiếu
- [ ] Khung chat: "bạn đang trò chuyện với AI", tên Google, xử lý ở nước ngoài, cảnh báo không nhập dữ liệu nhạy cảm, link chính sách; nhãn AI trên mỗi câu trả lời
- [ ] Gemini: mọi key thuộc project có billing; Logs đã tắt (đã kiểm tra trên AI Studio); không grounding; không Contributor Tier
- [ ] Vercel: gói Pro; vùng sin1; không có Observability Plus hay Log Drains; không log nội dung chat
- [ ] Đã xác định nơi host omnigem-api và cập nhật vào chính sách và sơ đồ luồng dữ liệu
- [ ] Cookie `omnigem_chat` chỉ được set khi khách gửi câu hỏi đầu tiên (đã kiểm tra trong code)
- [ ] Đã lưu PDF Gemini Terms, Google DPA và Vercel DPA kèm ngày chấp nhận
- [ ] Bảng nhà cung cấp: vai trò, vị trí, thời hạn giữ, DPA
- [ ] Ghi bằng văn bản căn cứ giữ IP 1 giờ (Đ19) kèm cơ chế giám sát
- [ ] Bản tự phân loại rủi ro AI (1 trang)
- [ ] Runbook sự cố: 72 giờ báo A05 (Mẫu 08), 24 giờ theo Luật BVQLNTD, người chịu trách nhiệm, biên bản
- [ ] Kênh nhận yêu cầu về quyền (email, hotline, tại cửa hàng) và mẫu trả lời "OmniGem không lưu câu hỏi"
- [ ] Nếu luật sư kết luận phải lập CTIA: hồ sơ Mẫu 09 sẵn sàng, đã lên lịch nộp trong 60 ngày
- [ ] Web không có giỏ hàng, nút đặt mua hay logo "Đã thông báo Bộ Công Thương"; đã ghi ADR
- [ ] Bot không trả lời về giá, bảo hành, đổi trả, giấy kiểm định ngoài nội dung FAQ đã duyệt; có guardrail chống hứa công dụng chữa bệnh hay giải hạn
- [ ] Quy tắc bảo vệ thông tin niêm yết tại cửa hàng; biển báo camera (nếu có)
- [ ] *(Chặn US-C1)* US-H2 và quy trình US-H3 đã sẵn sàng; đã chọn nơi đặt DB; đã chốt thời hạn lưu; đã có phân quyền nhân viên
- [ ] *(Chặn Epic G)* Luật sư đã trả lời câu hỏi về điểm l khoản 1 Điều 4 NĐ 356

---

## 8. Câu hỏi cho luật sư

1. Hộ kinh doanh có phải lập và nộp CTIA (Đ20 Luật 91) không? Khoản 3 Đ38 không nhắc Đ20, nhưng EY và Vo & Associates đọc là được miễn ([EY][EY356]; [Vo][VOA]).
2. Câu hỏi chat gửi Gemini (OmniGem không lưu, thường không định danh) và IP trong log Vercel có phải là "dữ liệu cá nhân chuyển xuyên biên giới" không? Lọc hoặc che dữ liệu trước khi gửi có giúp thoát nghĩa vụ không?
3. Nếu phải nộp: hộ kinh doanh dùng mẫu 01a/02a (tổ chức) hay 01b/02b (cá nhân)? Kênh nộp là Cổng DVC quốc gia sau đó Công an tỉnh (NQ 22/2026), hay A05? Cần VNeID hay chữ ký số không?
4. Khách bấm sang Messenger là "chủ thể tự chuyển dữ liệu của mình" (Đ20 k6, được miễn) hay OmniGem "dùng nền tảng nước ngoài" (Đ20 k1 c)? OmniGem và Meta là đồng kiểm soát hay hai bên kiểm soát độc lập?
5. Google processorterms DPA (gắn vào qua Gemini Terms) có đủ làm "văn bản chuyển giao" theo NĐ 356 Đ7, Đ18 k2 b không? Vercel DPA chỉ áp cho gói Pro: có cần ký riêng không?
6. Giữ IP 1 giờ để chống spam có dựa được vào vế 2 điểm a khoản 1 Đ19 không? Cơ chế giám sát tối thiểu theo k2 gồm những gì?
7. "Mệnh/ngũ hành" suy từ ngày sinh có bị coi là "quan điểm tín ngưỡng" (điểm b k1 Đ4 NĐ 356) không?
8. Analytics ở Epic G, kể cả loại không cookie hoặc chỉ tổng hợp, có phải "dữ liệu theo dõi hành vi" (điểm l) làm mất miễn trừ không?
9. Ngưỡng 100.000 chủ thể tích luỹ có đếm người hỏi AI và IP trong log không? Có trừ dữ liệu đã xoá không?
10. Hỏi AI (FAQ, không lưu, không ra quyết định) có thuộc Đ10 k3, k5 NĐ 356 không? Theo Luật AI, OmniGem là provider hay deployer? Chatbot FAQ và US-D1 thuộc mức rủi ro nào?
11. Hộ kinh doanh có là "doanh nghiệp trong nước" phải lưu dữ liệu tại VN (Luật ANM Đ25 k3; NĐ 333 Đ19 k2) không? Nghĩa vụ lưu nhật ký ≥ 12 tháng (Đ20 k3) có áp không, và xử lý thế nào khi nó mâu thuẫn với việc giữ IP 1 giờ?
12. Web showroom có phải "nền tảng TMĐT kinh doanh trực tiếp" phải nộp báo cáo năm (NĐ 248 Đ22) không? Form US-C1 có "sản phẩm quan tâm" có bị coi là chức năng đặt hàng không?
13. Hộ kinh doanh chịu khung phạt theo % doanh thu (Đ8 k4 Luật 91; Đ56 k3 NĐ 330) hay chỉ khung tiền cố định giảm ½?
14. Căn cứ "thực hiện thỏa thuận" (Đ19 k1 d) có đủ để lưu lead tư vấn mà không cần ô đồng ý không, khi Đ11 k1 yêu cầu đồng ý trước khi thu?
15. Gọi lại khách đã tự gửi yêu cầu tư vấn có phải "cuộc gọi quảng cáo" theo NĐ 91/2020 không? Luật 91 và Luật BVQLNTD (Đ15–18, bản sửa 2027) chồng lên nhau: một luồng đồng ý có thoả được cả hai không?
16. Chatbot cần cổng xác nhận 18+ hay chỉ cần tuyên bố trong điều khoản (theo Gemini Terms)?
17. Thời hạn lưu hợp lý cho lead chưa mua, lead đã mua, bản ghi đồng ý (thời hiệu xử phạt là 1 năm) và log hosting là bao lâu?
18. Các mốc 10/15/20/30 ngày ở NĐ 356 Đ5 là ngày lịch hay ngày làm việc?
19. NĐ 174/2026 và NĐ 363/2026 có thay hoặc chồng lấn NĐ 15/2020, NĐ 330 ở phần liên quan tới OmniGem không?

---

## 9. Độ tin cậy và giới hạn

**Claim bị bác bỏ, đã thay bằng bản đính chính:**
- Đ19 Luật 91 **có** một căn cứ "lợi ích chính đáng" hẹp, mang tính phòng vệ, ở vế 2 điểm a. Claim gốc nói không có.
- Cổng quốc gia về BVDLCN được xây trong **2026–2027**, không phải 2025–2027. NQ 22/2026 phân cấp việc nộp hồ sơ cho Công an tỉnh, áp đến 01/3/2027.
- Vụ Nam Định: tên đúng là **Triệu** Thị Trang; 30 tr là **tổng** cho 2 cơ sở. Trong các vụ QLTT, chỉ vụ Nam Định nêu chi tiết giỏ hàng, nên không khái quát được rằng QLTT chỉ phạt website có giỏ hàng.
- Vụ Onesms: chỉ 3 người mua dữ liệu EVN bị phạt hành chính. Vụ Nghệ An: Công an Lâm Đồng khởi tố theo Đ288 và Đ289. Vụ Đắk Lắk: chỉ một người bị khởi tố theo Đ288.
- NĐ 330: mức ghi là của tổ chức; cấm ô tích sẵn là quy định chung, không chỉ cho affiliate; 3 tỷ là trần.
- Vụ Huế là lỗi xúc phạm danh dự (NĐ 174/2026), không phải lỗi BVDLCN.
- Vụ OpenAI đã bị Toà Rome huỷ. Taxa 4x35 cuối cùng chỉ bị phạt 100.000 DKK. Con số "10 quyết định" của CNIL năm 2024 là tổng các lỗi tối thiểu hoá nói chung.
- Thời hạn ở NĐ 356 Đ5: mốc kéo dài áp khi cần **bên thứ ba**; mốc xem hoặc sửa có thêm mức 15 ngày.
- Vụ Gia Lai: ngành hàng là lốp ô tô và sơn nội thất. Căn cứ Đ84 NĐ 15 lấy từ trang Công an Gia Lai, các bài báo khác không nêu.
- Vụ Vũ Thanh Thủy: báo nêu 2 khung phạt riêng.
- Phần vendor-terms đọc sai miễn trừ của Đ38. Báo cáo này dùng văn bản gốc.

**Chưa xác minh hoặc nguồn mỏng:**
- Xếp loại IP, cookie và nội dung chat theo NĐ 356 (chỉ là suy luận).
- Phạm vi miễn CTIA cho hộ kinh doanh (văn bản gốc và EY mâu thuẫn).
- Toàn văn NQ 22/2026, NĐ 174/2026, NĐ 363/2026 (chưa mở được bản gốc).
- Luật TMĐT, NĐ 248 và NĐ 333: một phần đọc qua bản dịch hoặc trang trích dẫn.
- Chế tài cụ thể cho Đ11 Luật AI, và thông tin vi phạm lần đầu chỉ bị cảnh cáo.
- Câu "sanitized" về bản ghi chống lạm dụng của Gemini.
- Thời gian Vercel giữ IP ngoài runtime log.
- Các chi tiết vụ DeepSeek ngoài bài Al Jazeera. Diễn biến sau đó của vụ Barreiro.
- Ngưỡng định tội ở Đ280 BLHS 2026.
- Ngày khởi tố vụ taphoammo.
- Nội dung chính sách của PNJ (chỉ đọc qua bản tóm tắt tự động).
- Kết luận "Luật 91 không có điều riêng về thông báo xử lý" là suy luận từ việc rà toàn văn, chưa có luật sư xác nhận.

**Mảng nguồn mỏng:**
- Thực tiễn thanh tra và xử phạt hộ kinh doanh theo NĐ 330: chưa có vụ công khai nào.
- Mức phạt TMĐT sau khi NĐ 52/2013 hết hiệu lực.
- Không có mẫu chính sách quyền riêng tư nào do nhà nước ban hành.

**Phạm vi:** Báo cáo không rà luật thuế, luật hộ kinh doanh, hay điều khoản Gemini và Vercel ngoài các trang đã nêu. Các vụ EU và Mỹ chỉ dùng làm chuẩn tham chiếu; giả định GDPR không áp trực tiếp cho OmniGem, giả định này chưa được kiểm chứng.

---

## 10. Nguồn

**Văn bản pháp luật Việt Nam**
- Luật 91/2025: https://static3.luatvietnam.vn/uploaded/others/2025/08/21/luat-91-2025-qh15_2108094942.docx ; https://khodulieu.sohoa.tuyenquang.gov.vn/congthongtin/media/a3a0a543e41f76745db2acd0fd744175.pdf
- NĐ 356/2025: https://congbaocdn.chinhphu.vn/180507251028987904/2026/1/17/356signed-1768638052103952849513.pdf ; https://hcc.nghean.gov.vn/laws/detail/Nghi-dinh-so-356-2025-ND-CP-cua-Chinh-phu-Quy-dinh-chi-tiet-mot-so-dieu-va-bien-phap-thi-hanh-Luat-Bao-ve-du-lieu-ca-nhan-2058/ ; https://luatvietnam.vn/dan-su/nghi-dinh-356-2025-nd-cp-quy-dinh-chi-tiet-luat-bao-ve-du-lieu-ca-nhan-422896-d1.html
- NĐ 330/2026: https://congbaocdn.chinhphu.vn/180507251028987904/2026/9/4/470339-1787824085_v1_1788483945_signed.pdf ; https://xaydungchinhsach.chinhphu.vn/nghi-dinh-330-2026-nd-cp-ve-xu-phat-vi-pham-hanh-chinh-trong-linh-vuc-an-ninh-mang-119260824172446407.htm ; https://luatvietnam.vn/tin-van-ban-moi/nghi-dinh-330-2026-vi-pham-ve-bao-ve-du-lieu-ca-nhan-co-the-bi-phat-den-3-ty-dong-186-111871-article.html
- Luật AI 134/2025: https://static3.luatvietnam.vn/uploaded/vietlawfile/2026/1/law_134_2025_qh15_090126160152.pdf ; NĐ 142/2026: https://hethongphapluat.com/nghi-dinh-142-2026-nd-cp-huong-dan-luat-tri-tue-nhan-tao/dieu-9 ; https://hethongphapluat.com/nghi-dinh-142-2026-nd-cp-huong-dan-luat-tri-tue-nhan-tao/dieu-18
- Luật TMĐT 122/2025: https://congbao.chinhphu.vn/van-ban/luat-so-122-2025-qh15-468683.htm ; NĐ 248/2026: https://static3.luatvietnam.vn/uploaded/vietlawfile/2026/07/10/248_2026_nd_cp_142107.pdf
- Luật BVQLNTD (VBHN 180/2026): https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/12/180-vbhn-vpqh.signed.pdf ; Đ8: https://hethongphapluat.com/luat-bao-ve-quyen-loi-nguoi-tieu-dung-2023/dieu-8
- Luật ANM 2025 và NĐ 333/2026: https://hethongphapluat.com/luat-an-ninh-mang-2025/dieu-25 ; https://phapluat.gov.vn/legal-documents/05c85440-c526-11f1-bca7-ed1ef8223cce
- Luật GDĐT 2023: https://hethongphapluat.com/luat-giao-dich-dien-tu-2023/dieu-11 ; https://hethongphapluat.com/luat-giao-dich-dien-tu-2023/dieu-13
- NĐ 91/2020: https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-91-2020-nd-cp-31908.htm ; dự thảo thay thế: https://cand.vn/hoan-thien-co-so-phap-ly-ve-phong-chong-tin-nhan-thu-dien-tu-va-cuoc-goi-rac-post821966.html

**Thủ tục và hướng dẫn**
- NQ 22/2026: https://luatvietnam.vn/linh-vuc-khac/5-thu-tuc-ve-du-lieu-ca-nhan-duoc-rut-gon-ho-so-phan-cap-giai-quyet-cho-cong-an-tinh-tu-29-4-2026-883-108918-article.html
- QĐ 778: https://luatvietnam.vn/tin-van-ban-moi/bo-cong-an-ban-hanh-6-tthc-moi-cap-trung-uong-linh-vuc-bao-ve-du-lieu-ca-nhan-186-107311-article.html
- Nộp hồ sơ trực tuyến: https://dpo.vn/cach-nop-ho-so-danh-gia-tac-dong-xu-ly-du-lieu-ca-nhan-truc-tuyen/
- Chất lượng hồ sơ CTIA: https://vneconomy.vn/chua-den-20-ho-so-danh-gia-tac-dong-chuyen-du-lieu-ca-nhan-xuyen-bien-gioi-dat-chuan.htm
- BLHS 2026: https://luatvietnam.vn/tin-van-ban-moi/hanh-vi-xam-pham-du-lieu-ca-nhan-co-the-bi-phat-tu-den-7-nam-tu-01-3-2027-186-117404-article.html
- NĐ 363/2026: https://expertis.vn/van-ban/nghi-dinh-363-2026-nd-cp/
- Dự kiến sửa NĐ 98/2020: https://luatvietnam.vn/tin-van-ban-moi/du-kien-nam-2026-sua-doi-nghi-dinh-ve-xu-phat-vi-pham-hanh-chinh-trong-hoat-dong-thuong-mai-186-116170-article.html
- Phạt TMĐT theo NĐ 98/2020: https://moit.gov.vn/thuong-mai-dien-tu/mot-so-quy-dinh-moi-ve-xu-phat-vi-pham-hanh-chinh-trong-linh.html ; https://moit.gov.vn/tin-tuc/phap-luat-thuong-mai-dien-tu-canh-bao-vi-pham-va-muc-phat-nghiem-khac-cho-nguoi-ban.html

**Công ty luật và phân tích**
- EY về NĐ 356: https://www.ey.com/content/dam/ey-unified-site/ey-com/vi-vn/technical/tax/documents/ey-vietnam-legal-alert-march-2026-decree-no356-2025-nd-cp-providing-detailed-guidance-for-implementation-of-personal-data-protection-law-viet.pdf
- Vo & Associates: https://vo-associates.vn/danh-gia-tac-dong-xu-ly-du-lieu-ca-nhan-chuyen-du-lieu-ca-nhan-xuyen-bien-gioi-nghia-vu-bat-buoc-cua-doanh-nghiep-tu-nam-2026/
- Jurion: https://jurion.com.vn/bao-ve-du-lieu-ca-nhan/soan-chinh-sach-bao-mat
- Chưa có vụ phạt nêu tên theo NĐ 330: https://www.aplawjapan.com/en/newsletter/20261124-1 ; https://lvlaw.com.vn/vietnam-pdpl-fines/
- Cảnh báo của Công an Lâm Đồng: https://bocongan.gov.vn/chinh-sach-phap-luat/bai-viet/cong-an-tinh-lam-dong-canh-bao-nguy-co-vi-pham-phap-luat-ve-an-ninh-mang-va-bao-ve-du-lieu-ca-nhan-doi-voi-doanh-nghiep-ho-kinh-doanh-1796636431

**Điều khoản nhà cung cấp**
- Google: https://aistudio.google.com/docs/terms ; https://aistudio.google.com/docs/usage-policies ; https://aistudio.google.com/docs/logs-policy ; https://aistudio.google.com/docs/zdr ; https://aistudio.google.com/docs/interactions-overview.md.txt ; https://discuss.ai.google.dev/t/interactions-api-stores-requests-when-project-level-storage-is-disabled-in-ai-studio/209587 ; https://business.safety.google/processorterms/ ; https://business.safety.google/services/ ; https://docs.cloud.google.com/vertex-ai/generative-ai/docs/data-governance ; https://docs.cloud.google.com/vertex-ai/generative-ai/docs/learn/data-residency
- Vercel: https://vercel.com/legal/terms ; https://vercel.com/legal/dpa ; https://vercel.com/docs/observability/runtime-logs ; https://vercel.com/docs/functions/configuring-functions/region ; https://vercel.com/legal/privacy-policy ; https://vercel.com/docs/plans/hobby ; https://vercel.com/docs/analytics/privacy-policy
- Meta: https://developers.facebook.com/docs/messenger-platform/discovery/m-me-links/ ; https://developers.facebook.com/docs/messenger-platform/reference/webhook-events/messaging_referrals/ ; https://www.messenger.com/help/5027636907313972 ; https://web.facebook.com/legal/terms/page_controller_addendum?_rdc=1&_rdr ; https://web.facebook.com/legal/technology_terms ; https://developers.facebook.com/docs/messenger-platform/policy/policy-overview/ ; https://www.socialmediatoday.com/news/meta-adds-new-labels-to-business-chats-in-messenger/725299/

**Vụ việc tại Việt Nam**
- https://congan.gialai.gov.vn/vi/news/cao-diem-tan-cong-tran-ap-toi-pham/phong-an-ninh-mang-va-phong-chong-toi-pham-su-dung-cong-nghe-cao-xu-phat-vi-pham-hanh-chinh-doi-tuong-co-hanh-vi-thu-thap-trai-phep-du-lieu-ca-nhan-tren-khong-gian-mang-9929.html
- https://bocongan.gov.vn/bai-viet/gia-lai-xu-phat-nam-thanh-nien-thu-thap-thong-tin-ca-nhan-cua-nguoi-dung-facebook-1774949750
- https://nguoiquansat.vn/tu-y-gan-gio-hang-2-co-so-kinh-doanh-truc-tuyen-bi-phat-30-trieu-dong-139532.html
- https://thanhtra.com.vn/dau-tu-72A9E3223/thanh-hoa-kiem-tra-xu-ly-vi-pham-ve-thuong-mai-dien-tu-023987873.html
- https://thanhnien.vn/bi-phat-30-trieu-khi-ban-hang-online-khong-thong-bao-website-thuong-mai-dien-tu-18525122611202705.htm
- https://baolaocai.vn/ban-hon-53-trieu-du-lieu-ca-nhan-cho-moi-gioi-bat-dong-san-dich-vu-tai-chinh-thu-gan-ti-dong-post879494.html
- https://vnexpress.net/danh-cap-mua-ban-hang-trieu-du-lieu-nguoi-mua-dien-thong-tin-phu-huynh-4946688.html ; https://tienphong.vn/cuu-nhan-vien-cty-thuoc-evn-sao-chep-du-lieu-khach-hang-dua-cho-em-vo-ban-kiem-loi-post1781877.tpo
- https://lsvn.vn/nhan-vien-mb-bank-co-the-phai-doi-dien-voi-muc-an-cao-nhat-den-7-nam-tu1622247106-a104530.html
- https://tuoitre.vn/doanh-nghiep-ca-nhan-dau-tien-bi-xu-phat-vi-cuoc-goi-tin-nhan-rac-20201029154844314.htm
- https://vneconomy.vn/hai-doanh-nghiep-dung-ten-dinh-danh-phat-tan-tin-nhan-cuoc-goi-rac-bi-phat-250-trieu-dong.htm
- https://baodautu.vn/ha-noi-xu-phat-183-trieu-dong-hanh-vi-thuc-hien-nhan-goi-quang-cao-sai-quy-dinh-d147270.html
- https://vneconomy.vn/ha-noi-triet-pha-nhom-doi-tuong-mua-ban-du-lieu-ca-nhan-giao-dich-hon-400-ty-dong.htm ; https://vov.vn/phap-luat/triet-pha-duong-day-mua-ban-du-lieu-ca-nhan-giao-dich-hon-400-ty-dong-post1314949.vov
- https://thanhnien.vn/rao-ban-20-trieu-du-lieu-ca-nhan-hoc-sinh-lop-10-bi-khoi-to-185260610182908891.htm ; https://baolaocai.vn/hai-anh-em-bi-khoi-to-vi-mua-ban-120-trieu-du-lieu-ca-nhan-post910025.html
- https://vnbusiness.vn/nghi-ro-ri-du-lieu-cua-vietnam-airlines-nhung-thong-tin-nao-cua-khach-hang-co-nguy-co-bi-lo.html ; https://viettimes.vn/bkav-thua-nhan-de-lo-du-lieu-khach-hang-do-cau-hinh-he-thong-cloud-amazon-post153131.html
- https://nongnghiepmoitruong.vn/bao-tin-minh-chau-sjc-bi-xu-phat-vi-canh-tranh-khong-lanh-manh-d774656.html ; https://tienphong.vn/phat-tiem-vang-ban-vong-deo-tay-phong-thuy-post1788381.html ; https://www.sggp.org.vn/muon-danh-phi-thuy-moc-tui-nguoi-tieu-dung-post862969.html
- https://vov.vn/phap-luat/kinh-doanh-bua-phep-nu-facebooker-o-binh-duong-bi-phat-post997069.vov ; https://baovanhoa.vn/dang-bai-boc-phot-spa-sau-khi-dieu-tri-mun-nguoi-phu-nu-o-hue-bi-phat.html ; https://anninhthudo.vn/ban-hang-online-tung-anh-boc-phot-khach-bung-tien-co-pham-luat-post537887.antd

**Vụ việc quốc tế**
- OpenAI: https://www.garanteprivacy.it/home/docweb/-/docweb-display/print/10085432 ; https://www.roedl.it/en-gb/it/insights/pages/tech-data-bites/6-26/generative-ai-gdpr-chatgpt-fine-annulled-grounds-competence.aspx ; https://www.lewissilkin.com/en/insights/2025/01/14/openai-faces-15-million-fine-as-the-italian-garante-strikes-again-102jtqc
- Replika: https://www.edpb.europa.eu/news/ai-the-italian-supervisory-authority-fines-company-behind-chatbot-replika_en
- EDPB Taskforce ChatGPT: https://edpb.europa.eu/system/files/2024-05/edpb_20240523_report_chatgpt_taskforce_en.pdf
- CNIL: https://cnil.fr/fr/chatbots-les-conseils-de-la-cnil-pour-respecter-les-droits-des-personnes ; https://www.cnil.fr/en/cookies-placed-without-consent-shein-fined-150-million-euros-cnil ; https://www.cnil.fr/en/sanctions-and-corrective-measures-cnils-actions-2024
- Apoteket và Apohem: https://imy.se/globalassets/dokument/beslut/2024/beslut-tillsyn-apoteket-ab.pdf
- GoodRx: https://consumer.ftc.gov/consumer-alerts/2023/02/goodrxs-not-so-good-privacy-practices-come-light
- Advocate Aurora: https://natlawreview.com/article/advocate-aurora-health-122m-pixel-litigation-settlement-approved-court
- Sephora: https://oag.ca.gov/news/press-releases/attorney-general-bonta-announces-settlement-sephora-part-ongoing-enforcement
- CJEU C-210/16: https://curia.europa.eu/jcms/upload/docs/application/pdf/2018-06/cp180081en.pdf
- Barreiro: https://iapp.org/news/a/first-gdpr-fine-in-portugal-issued-against-hospital-for-three-violations
- Intesa và Isybank: https://en.ilsole24ore.com/art/privacy-guarantor-fines-intesa-sanpaolo-data-breach-318-million-AIPAWeFC ; https://www.lewissilkin.com/insights/2026/04/15/insider-threat-in-focus-a-31-8m-lesson-in-breach-transparency-and-risk-102mpq0 ; https://www.ilpost.it/2026/03/13/garante-privacy-sanziona-intesa-sanpaolo-isybank/
- Enterprise (ICO): https://cy.ico.org.uk/about-the-ico/media-centre/news-and-blogs/2024/05/car-rental-manager-fined-after-unlawfully-obtaining-customer-data
- Taxa 4x35: https://gdpr.eu/data-anonymization-taxa-4x35/ ; https://www.danskerhverv.dk/presse-og-nyheder/nyheder/2023/marts/oversigt-domstolene-skyder-datatilsynets-bodeanbefalinger-ned/
- Spartoo và AEPD: https://www.enforcementtracker.com/ETid-362 ; https://www.enforcementtracker.com/ETid-1156 ; https://www.enforcementtracker.com/ETid-1560 ; https://www.enforcementtracker.com/ETid-865 ; https://www.enforcementtracker.com/ETid-959
- Hai bác sĩ, Knuddels, Kolibri: https://www.caducee.net/actualite-medicale/15272/securite-informatique-la-cnil-sanctionne-deux-medecins-liberaux-de-3000-et-6000-d-amende.html ; https://www.lto.de/recht/nachrichten/n/knuddels-datenschutz-hacker-bussgeld-kooperation ; https://www.enforcementtracker.com/ETid-26
- Air Canada và DeepSeek: https://barrysookman.com/2024/02/16/moffatt-v-air-canada-a-misrepresentation-by-an-ai-chatbot/ ; https://en.wikipedia.org/wiki/Moffatt_v._Air_Canada ; https://www.aljazeera.com/economy/2025/4/24/deepseek-transferred-data-without-consent-south-korean-watchdog-says

**Chính sách mẫu để so sánh**
- https://www.thegioididong.com/chinh-sach-xu-ly-du-lieu-ca-nhan ; https://ghn.vn/pages/chinh-sach-bao-mat-1 ; https://www.fptshop.com.vn/ho-tro/chinh-sach-thu-thap-va-xu-ly-du-lieu-ca-nhan ; https://help.shopee.vn/portal/article/77244 ; https://doji.vn/chinh-sach-bao-mat/

[L91]: https://static3.luatvietnam.vn/uploaded/others/2025/08/21/luat-91-2025-qh15_2108094942.docx
[L91pdf]: https://khodulieu.sohoa.tuyenquang.gov.vn/congthongtin/media/a3a0a543e41f76745db2acd0fd744175.pdf
[ND356]: https://congbaocdn.chinhphu.vn/180507251028987904/2026/1/17/356signed-1768638052103952849513.pdf
[ND356nghean]: https://hcc.nghean.gov.vn/laws/detail/Nghi-dinh-so-356-2025-ND-CP-cua-Chinh-phu-Quy-dinh-chi-tiet-mot-so-dieu-va-bien-phap-thi-hanh-Luat-Bao-ve-du-lieu-ca-nhan-2058/
[ND330]: https://congbaocdn.chinhphu.vn/180507251028987904/2026/9/4/470339-1787824085_v1_1788483945_signed.pdf
[LV330]: https://luatvietnam.vn/tin-van-ban-moi/nghi-dinh-330-2026-vi-pham-ve-bao-ve-du-lieu-ca-nhan-co-the-bi-phat-den-3-ty-dong-186-111871-article.html
[EY356]: https://www.ey.com/content/dam/ey-unified-site/ey-com/vi-vn/technical/tax/documents/ey-vietnam-legal-alert-march-2026-decree-no356-2025-nd-cp-providing-detailed-guidance-for-implementation-of-personal-data-protection-law-viet.pdf
[VOA]: https://vo-associates.vn/danh-gia-tac-dong-xu-ly-du-lieu-ca-nhan-chuyen-du-lieu-ca-nhan-xuyen-bien-gioi-nghia-vu-bat-buoc-cua-doanh-nghiep-tu-nam-2026/
[LAI]: https://static3.luatvietnam.vn/uploaded/vietlawfile/2026/1/law_134_2025_qh15_090126160152.pdf
[ND142-9]: https://hethongphapluat.com/nghi-dinh-142-2026-nd-cp-huong-dan-luat-tri-tue-nhan-tao/dieu-9
[ND142-18]: https://hethongphapluat.com/nghi-dinh-142-2026-nd-cp-huong-dan-luat-tri-tue-nhan-tao/dieu-18
[L122]: https://congbao.chinhphu.vn/van-ban/luat-so-122-2025-qh15-468683.htm
[ND248]: https://static3.luatvietnam.vn/uploaded/vietlawfile/2026/07/10/248_2026_nd_cp_142107.pdf
[ND98]: https://luatvietnam.vn/tin-van-ban-moi/du-kien-nam-2026-sua-doi-nghi-dinh-ve-xu-phat-vi-pham-hanh-chinh-trong-hoat-dong-thuong-mai-186-116170-article.html
[MOITnd98]: https://moit.gov.vn/thuong-mai-dien-tu/mot-so-quy-dinh-moi-ve-xu-phat-vi-pham-hanh-chinh-trong-linh.html
[MOITold]: https://moit.gov.vn/tin-tuc/phap-luat-thuong-mai-dien-tu-canh-bao-vi-pham-va-muc-phat-nghiem-khac-cho-nguoi-ban.html
[BVQLNTD]: https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/12/180-vbhn-vpqh.signed.pdf
[BVQLNTD-8]: https://hethongphapluat.com/luat-bao-ve-quyen-loi-nguoi-tieu-dung-2023/dieu-8
[ND333]: https://phapluat.gov.vn/legal-documents/05c85440-c526-11f1-bca7-ed1ef8223cce
[ANM25]: https://hethongphapluat.com/luat-an-ninh-mang-2025/dieu-25
[GDDT11]: https://hethongphapluat.com/luat-giao-dich-dien-tu-2023/dieu-11
[GDDT13]: https://hethongphapluat.com/luat-giao-dich-dien-tu-2023/dieu-13
[ND91]: https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-91-2020-nd-cp-31908.htm
[ND91draft]: https://cand.vn/hoan-thien-co-so-phap-ly-ve-phong-chong-tin-nhan-thu-dien-tu-va-cuoc-goi-rac-post821966.html
[NQ22]: https://luatvietnam.vn/linh-vuc-khac/5-thu-tuc-ve-du-lieu-ca-nhan-duoc-rut-gon-ho-so-phan-cap-giai-quyet-cho-cong-an-tinh-tu-29-4-2026-883-108918-article.html
[QD778]: https://luatvietnam.vn/tin-van-ban-moi/bo-cong-an-ban-hanh-6-tthc-moi-cap-trung-uong-linh-vuc-bao-ve-du-lieu-ca-nhan-186-107311-article.html
[DPOVN]: https://dpo.vn/cach-nop-ho-so-danh-gia-tac-dong-xu-ly-du-lieu-ca-nhan-truc-tuyen/
[VNE80]: https://vneconomy.vn/chua-den-20-ho-so-danh-gia-tac-dong-chuyen-du-lieu-ca-nhan-xuyen-bien-gioi-dat-chuan.htm
[BLHS]: https://luatvietnam.vn/tin-van-ban-moi/hanh-vi-xam-pham-du-lieu-ca-nhan-co-the-bi-phat-tu-den-7-nam-tu-01-3-2027-186-117404-article.html
[ND363]: https://expertis.vn/van-ban/nghi-dinh-363-2026-nd-cp/
[GEM-T]: https://aistudio.google.com/docs/terms
[GEM-AB]: https://aistudio.google.com/docs/usage-policies
[GEM-LOG]: https://aistudio.google.com/docs/logs-policy
[GEM-ZDR]: https://aistudio.google.com/docs/zdr
[GEM-INT]: https://aistudio.google.com/docs/interactions-overview.md.txt
[GEM-BUG]: https://discuss.ai.google.dev/t/interactions-api-stores-requests-when-project-level-storage-is-disabled-in-ai-studio/209587
[GDPA]: https://business.safety.google/processorterms/
[GSVC]: https://business.safety.google/services/
[VTX-DG]: https://docs.cloud.google.com/vertex-ai/generative-ai/docs/data-governance
[VTX-DR]: https://docs.cloud.google.com/vertex-ai/generative-ai/docs/learn/data-residency
[VC-T]: https://vercel.com/legal/terms
[VC-DPA]: https://vercel.com/legal/dpa
[VC-LOG]: https://vercel.com/docs/observability/runtime-logs
[VC-REG]: https://vercel.com/docs/functions/configuring-functions/region
[VC-PRIV]: https://vercel.com/legal/privacy-policy
[VC-HOBBY]: https://vercel.com/docs/plans/hobby
[VC-WA]: https://vercel.com/docs/analytics/privacy-policy
[META-MME]: https://developers.facebook.com/docs/messenger-platform/discovery/m-me-links/
[META-REF]: https://developers.facebook.com/docs/messenger-platform/reference/webhook-events/messaging_referrals/
[MSG-HELP]: https://www.messenger.com/help/5027636907313972
[META-ADD]: https://web.facebook.com/legal/terms/page_controller_addendum?_rdc=1&_rdr
[META-BT]: https://web.facebook.com/legal/technology_terms
[META-POL]: https://developers.facebook.com/docs/messenger-platform/policy/policy-overview/
[SMT]: https://www.socialmediatoday.com/news/meta-adds-new-labels-to-business-chats-in-messenger/725299/
[C-NOCASE1]: https://www.aplawjapan.com/en/newsletter/20261124-1
[C-NOCASE2]: https://lvlaw.com.vn/vietnam-pdpl-fines/
[C-LD]: https://bocongan.gov.vn/chinh-sach-phap-luat/bai-viet/cong-an-tinh-lam-dong-canh-bao-nguy-co-vi-pham-phap-luat-ve-an-ninh-mang-va-bao-ve-du-lieu-ca-nhan-doi-voi-doanh-nghiep-ho-kinh-doanh-1796636431
[C-GL]: https://congan.gialai.gov.vn/vi/news/cao-diem-tan-cong-tran-ap-toi-pham/phong-an-ninh-mang-va-phong-chong-toi-pham-su-dung-cong-nghe-cao-xu-phat-vi-pham-hanh-chinh-doi-tuong-co-hanh-vi-thu-thap-trai-phep-du-lieu-ca-nhan-tren-khong-gian-mang-9929.html
[C-GL2]: https://bocongan.gov.vn/bai-viet/gia-lai-xu-phat-nam-thanh-nien-thu-thap-thong-tin-ca-nhan-cua-nguoi-dung-facebook-1774949750
[C-ND]: https://nguoiquansat.vn/tu-y-gan-gio-hang-2-co-so-kinh-doanh-truc-tuyen-bi-phat-30-trieu-dong-139532.html
[C-TH]: https://thanhtra.com.vn/dau-tu-72A9E3223/thanh-hoa-kiem-tra-xu-ly-vi-pham-ve-thuong-mai-dien-tu-023987873.html
[C-CB]: https://thanhnien.vn/bi-phat-30-trieu-khi-ban-hang-online-khong-thong-bao-website-thuong-mai-dien-tu-18525122611202705.htm
[C-LCD]: https://baolaocai.vn/ban-hon-53-trieu-du-lieu-ca-nhan-cho-moi-gioi-bat-dong-san-dich-vu-tai-chinh-thu-gan-ti-dong-post879494.html
[C-ONE]: https://vnexpress.net/danh-cap-mua-ban-hang-trieu-du-lieu-nguoi-mua-dien-thong-tin-phu-huynh-4946688.html
[C-ONE2]: https://tienphong.vn/cuu-nhan-vien-cty-thuoc-evn-sao-chep-du-lieu-khach-hang-dua-cho-em-vo-ban-kiem-loi-post1781877.tpo
[C-MB]: https://lsvn.vn/nhan-vien-mb-bank-co-the-phai-doi-dien-voi-muc-an-cao-nhat-den-7-nam-tu1622247106-a104530.html
[C-TC]: https://tuoitre.vn/doanh-nghiep-ca-nhan-dau-tien-bi-xu-phat-vi-cuoc-goi-tin-nhan-rac-20201029154844314.htm
[C-SMBC]: https://vneconomy.vn/hai-doanh-nghiep-dung-ten-dinh-danh-phat-tan-tin-nhan-cuoc-goi-rac-bi-phat-250-trieu-dong.htm
[C-HN21]: https://baodautu.vn/ha-noi-xu-phat-183-trieu-dong-hanh-vi-thuc-hien-nhan-goi-quang-cao-sai-quy-dinh-d147270.html
[C-HUY]: https://vneconomy.vn/ha-noi-triet-pha-nhom-doi-tuong-mua-ban-du-lieu-ca-nhan-giao-dich-hon-400-ty-dong.htm
[C-HUY2]: https://vov.vn/phap-luat/triet-pha-duong-day-mua-ban-du-lieu-ca-nhan-giao-dich-hon-400-ty-dong-post1314949.vov
[C-NA]: https://thanhnien.vn/rao-ban-20-trieu-du-lieu-ca-nhan-hoc-sinh-lop-10-bi-khoi-to-185260610182908891.htm
[C-DL]: https://baolaocai.vn/hai-anh-em-bi-khoi-to-vi-mua-ban-120-trieu-du-lieu-ca-nhan-post910025.html
[C-VNA]: https://vnbusiness.vn/nghi-ro-ri-du-lieu-cua-vietnam-airlines-nhung-thong-tin-nao-cua-khach-hang-co-nguy-co-bi-lo.html
[C-BKAV]: https://viettimes.vn/bkav-thua-nhan-de-lo-du-lieu-khach-hang-do-cau-hinh-he-thong-cloud-amazon-post153131.html
[C-SJC]: https://nongnghiepmoitruong.vn/bao-tin-minh-chau-sjc-bi-xu-phat-vi-canh-tranh-khong-lanh-manh-d774656.html
[C-VL]: https://tienphong.vn/phat-tiem-vang-ban-vong-deo-tay-phong-thuy-post1788381.html
[C-SGGP]: https://www.sggp.org.vn/muon-danh-phi-thuy-moc-tui-nguoi-tieu-dung-post862969.html
[C-BD]: https://vov.vn/phap-luat/kinh-doanh-bua-phep-nu-facebooker-o-binh-duong-bi-phat-post997069.vov
[C-HUE]: https://baovanhoa.vn/dang-bai-boc-phot-spa-sau-khi-dieu-tri-mun-nguoi-phu-nu-o-hue-bi-phat.html
[C-THUY]: https://anninhthudo.vn/ban-hang-online-tung-anh-boc-phot-khach-bung-tien-co-pham-luat-post537887.antd
[I-OAI]: https://www.garanteprivacy.it/home/docweb/-/docweb-display/print/10085432
[I-OAI3]: https://www.roedl.it/en-gb/it/insights/pages/tech-data-bites/6-26/generative-ai-gdpr-chatgpt-fine-annulled-grounds-competence.aspx
[I-OAI-LS]: https://www.lewissilkin.com/en/insights/2025/01/14/openai-faces-15-million-fine-as-the-italian-garante-strikes-again-102jtqc
[I-REP]: https://www.edpb.europa.eu/news/ai-the-italian-supervisory-authority-fines-company-behind-chatbot-replika_en
[I-EDPB]: https://edpb.europa.eu/system/files/2024-05/edpb_20240523_report_chatgpt_taskforce_en.pdf
[I-CNIL-CB]: https://cnil.fr/fr/chatbots-les-conseils-de-la-cnil-pour-respecter-les-droits-des-personnes
[I-SHEIN]: https://www.cnil.fr/en/cookies-placed-without-consent-shein-fined-150-million-euros-cnil
[I-SPA]: https://www.enforcementtracker.com/ETid-362
[I-CJEU]: https://curia.europa.eu/jcms/upload/docs/application/pdf/2018-06/cp180081en.pdf
[I-APO]: https://imy.se/globalassets/dokument/beslut/2024/beslut-tillsyn-apoteket-ab.pdf
[I-GRX]: https://consumer.ftc.gov/consumer-alerts/2023/02/goodrxs-not-so-good-privacy-practices-come-light
[I-AA]: https://natlawreview.com/article/advocate-aurora-health-122m-pixel-litigation-settlement-approved-court
[I-SEPH]: https://oag.ca.gov/news/press-releases/attorney-general-bonta-announces-settlement-sephora-part-ongoing-enforcement
[I-BAR]: https://iapp.org/news/a/first-gdpr-fine-in-portugal-issued-against-hospital-for-three-violations
[I-INT]: https://en.ilsole24ore.com/art/privacy-guarantor-fines-intesa-sanpaolo-data-breach-318-million-AIPAWeFC
[I-INT2]: https://www.lewissilkin.com/insights/2026/04/15/insider-threat-in-focus-a-31-8m-lesson-in-breach-transparency-and-risk-102mpq0
[I-ISY]: https://www.ilpost.it/2026/03/13/garante-privacy-sanziona-intesa-sanpaolo-isybank/
[I-ENT]: https://cy.ico.org.uk/about-the-ico/media-centre/news-and-blogs/2024/05/car-rental-manager-fined-after-unlawfully-obtaining-customer-data
[I-TAXA]: https://gdpr.eu/data-anonymization-taxa-4x35/
[I-TAXA2]: https://www.danskerhverv.dk/presse-og-nyheder/nyheder/2023/marts/oversigt-domstolene-skyder-datatilsynets-bodeanbefalinger-ned/
[I-AEPD1]: https://www.enforcementtracker.com/ETid-1156
[I-AEPD2]: https://www.enforcementtracker.com/ETid-1560
[I-AEPD3]: https://www.enforcementtracker.com/ETid-865
[I-AEPD4]: https://www.enforcementtracker.com/ETid-959
[I-DOC]: https://www.caducee.net/actualite-medicale/15272/securite-informatique-la-cnil-sanctionne-deux-medecins-liberaux-de-3000-et-6000-d-amende.html
[I-KNU]: https://www.lto.de/recht/nachrichten/n/knuddels-datenschutz-hacker-bussgeld-kooperation
[I-KOL]: https://www.enforcementtracker.com/ETid-26
[I-AC]: https://barrysookman.com/2024/02/16/moffatt-v-air-canada-a-misrepresentation-by-an-ai-chatbot/
[I-AC2]: https://en.wikipedia.org/wiki/Moffatt_v._Air_Canada
[I-DS]: https://www.aljazeera.com/economy/2025/4/24/deepseek-transferred-data-without-consent-south-korean-watchdog-says
[B-JUR]: https://jurion.com.vn/bao-ve-du-lieu-ca-nhan/soan-chinh-sach-bao-mat
[B-FPT]: https://www.fptshop.com.vn/ho-tro/chinh-sach-thu-thap-va-xu-ly-du-lieu-ca-nhan
[B-GHN]: https://ghn.vn/pages/chinh-sach-bao-mat-1