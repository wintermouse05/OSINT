# Chương 6: Quy trình giám sát doanh nghiệp và bộ chỉ số KPI

## 6.1. Đề xuất quy trình giám sát OSINT phòng thủ cho doanh nghiệp

### 6.1.1. Kiến trúc vận hành và ba luồng giám sát định kỳ

Từ kết quả thiết kế công cụ điều phối Orchestrator và ba nghiên cứu tình huống, đề tài đề xuất quy trình giám sát OSINT phòng thủ định kỳ dành cho doanh nghiệp tại Việt Nam tuân thủ Luật An ninh mạng năm 2018 [3] và Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân [4]. Quy trình lấy công cụ đơn khối tại thư mục `platform/` (FastAPI kết hợp SQLite) làm hạt nhân thu thập EASM, quét rò rỉ Git và so sánh biến động, kết hợp cùng tập lệnh giám sát thương hiệu và bẫy DNS thụ động để tính toán chỉ số hiệu quả và xuất báo cáo định kỳ (Hình 6.1 và Bảng 6.1).

```mermaid
flowchart TD
    S1["1. Khai báo tài sản gốc và phạm vi ROE"] --> S2["2. FastAPI/SQLite chạy quét qua Web hoặc cron"]
    S2 --> S3["3. Chuẩn hóa, Diff, SHA-256 và tính KPI"]
    S3 --> O1["Doanh nghiệp vừa/nhỏ: Web Dashboard, HTML/JSON"]
    S3 --> O2["Doanh nghiệp có SOC: Nạp JSON sang SIEM, Ticket"]
    O1 --> S4["4. Xác minh thủ công và cập nhật tập tài sản gốc"]
    O2 --> S4
```

**Hình 6.1:** Kiến trúc vận hành quy trình giám sát OSINT phòng thủ cho doanh nghiệp.

Mô hình tại Hình 6.1 vận hành theo vòng lặp khép kín bốn bước, bảo đảm mọi biến động phát hiện tự động đều trải qua khâu xác minh thủ công để loại trừ cảnh báo giả trước khi cập nhật lại tập tài sản gốc cho chu kỳ kế tiếp. Nhờ tách đầu ra theo hai nhánh quy mô tổ chức, cùng một kiến trúc đơn khối có thể triển khai linh hoạt từ môi trường doanh nghiệp nhỏ đến trung tâm giám sát an toàn thông tin tập trung.

**Bảng 6.1:** Ba luồng giám sát định kỳ và chu kỳ khuyến nghị trên nền tảng `platform/`.

| Luồng giám sát | Thành phần và nguồn thực thi | Chu kỳ quét | Đầu ra cảnh báo |
| :--- | :--- | :--- | :--- |
| Giám sát rò rỉ bí mật | Adapter `gitleaks` trên kho Git và bẫy DNS Canarytoken | Tại `pre-commit` và hằng ngày | Khóa bí mật đã che kèm mã commit và entropy |
| Quản lý bề mặt tấn công (EASM) | Orchestrator (`subfinder`, `amass`, `crtsh`, `httpx`, `shodan`, `exiftool`) | Hằng tuần và trước khi đăng PDF | Tài sản mới, cổng mở thừa và HTTP header thiếu |
| Giám sát lừa đảo thương hiệu | Tập lệnh phụ trợ (`dnstwist`, `crt.sh`, `urlscan.io`, OpenPhish) | Mỗi 15 phút (chứng chỉ), hằng ngày (`dnstwist`) | Cảnh báo điểm rủi ro $\ge 60$ chuẩn UTC dạng JSON |

Việc phân tách chu kỳ tại Bảng 6.1 cân đối giữa tốc độ xuất hiện của từng mối đe dọa với hạn mức truy vấn miễn phí của nguồn công khai. Trong đó, luồng EASM và quét bí mật Git chạy trực tiếp qua 10 Adapter của Orchestrator, còn luồng giám sát lừa đảo thương hiệu và bẫy DNS thụ động vận hành qua tác vụ lịch hệ điều hành rồi nạp kết quả chuẩn JSON về cùng kênh tổng hợp.

### 6.1.2. Mô hình tích hợp theo quy mô và phân công trách nhiệm

Để phù hợp với điều kiện hạ tầng và nhân sự tại Việt Nam, quy trình hỗ trợ hai mô hình triển khai trên nền kiến trúc Mức 2:
1. **Doanh nghiệp vừa và nhỏ chưa có đội trực SOC:** Cài đặt trực tiếp ứng dụng đơn khối FastAPI và SQLite trên một máy chủ Linux nội bộ, kích hoạt quét định kỳ qua giao diện Web hoặc tác vụ `cron` gọi API cục bộ để xem cảnh báo biến động trên Web Dashboard và xuất báo cáo HTML/JSON gửi quản trị viên.
2. **Doanh nghiệp lớn có trung tâm SOC:** Cấu hình bộ thu thập định kỳ lấy dữ liệu JSON từ các điểm cuối `/api/scans/{id}/diff` và `/api/scans/{id}/report` để nạp vào hệ thống SIEM (như Wazuh hoặc Splunk), tự động mở phiếu xử lý sự cố (Jira hoặc TheHive) và cập nhật danh sách chặn tên miền giả mạo lên tường lửa hoặc cổng thư tín.

Trách nhiệm vận hành được phân định rõ giữa bốn nhóm nhân sự: đội an toàn thông tin khai báo phạm vi ROE, xác minh thủ công loại bỏ cảnh báo giả và gửi hồ sơ gỡ bỏ tên miền lừa đảo; đội hạ tầng và hệ thống đóng cổng mở thừa, bổ sung HTTP header bảo mật và cấu hình bản ghi DNS; đội phát triển phần mềm xoay vòng khóa bí mật, làm sạch lịch sử Git và duy trì kiểm tra `pre-commit`; cấp quản lý theo dõi bảng KPI hằng tháng và điều phối ứng phó khi phát sinh sự cố mức cao.

### 6.1.3. Quy trình ứng phó chuẩn hóa theo loại cảnh báo

Để chuẩn hóa phản ứng vận hành từ lúc phát sinh cảnh báo tới khi nghiệm thu đóng sự cố, Bảng 6.2 quy định ngưỡng kích hoạt, hạn mức thời gian ưu tiên, kênh thông báo và điều kiện nghiệm thu cho năm loại cảnh báo trọng tâm.

**Bảng 6.2:** Ma trận ngưỡng kích hoạt và quy trình ứng phó theo loại cảnh báo.

| Loại cảnh báo | Ngưỡng kích hoạt | Ưu tiên / Kênh | Hành động xử lý và đóng sự cố |
| :--- | :--- | :--- | :--- |
| Rò rỉ bí mật Git / Pastebin | `gitleaks` phát hiện khóa hoặc token khớp quy tắc | P0 ($\le$ 1 giờ), Web / SIEM JSON | Xoay vòng ngay toàn bộ khóa, làm sạch lịch sử bằng `git filter-repo`, rà nhật ký |
| Biến động EASM (`NEW_ASSET`) | Cổng lạ (`8080/tcp`) hoặc `admin.`/`dev.` sống mới | P0 ($\le$ 24 giờ), Web / Ticket | Đóng cổng tường lửa, đưa trang quản trị sau VPN, chạy đối chiếu lại xác nhận đóng |
| Lừa đảo thương hiệu | Điểm rủi ro $\ge 60$ từ nhật ký chứng chỉ và feed | P0 (0–2 giờ), JSON / Proxy SOC | Xác minh qua sandbox `urlscan.io`, chặn tại proxy/email và gửi yêu cầu gỡ bỏ |
| Tài liệu lộ siêu dữ liệu | `exiftool` phát hiện tác giả nội bộ hoặc tọa độ GPS | P1 ($\le$ 7 ngày), Báo cáo HTML | Gỡ bản cũ, làm sạch bằng `mat2` trước khi tái phát hành và kiểm tra lại |
| Lỗi phạm vi ROE / Phòng lab | Mục tiêu lệch phạm vi hoặc truy cập lạ trên máy ảo | P0 ($\le$ 30 phút), Khẩn / GVHD | Ngắt kết nối TCP, dừng hàng đợi tác vụ, giữ nguyên nhật ký và khôi phục snapshot |

Ma trận tại Bảng 6.2 liên kết trực tiếp từng ngưỡng kỹ thuật từ công cụ điều phối sang hành động khắc phục cụ thể và điều kiện đóng phiếu kiểm chứng lại. Cách quy định này bảo đảm sự cố chỉ được tính là đã xử lý khi có kết quả quét lại xác nhận tài sản vi phạm không còn phơi lộ.

## 6.2. Bộ chỉ số KPI và lộ trình áp dụng

### 6.2.1. Định nghĩa bảy chỉ số đo lường hiệu quả

Đề tài xây dựng bộ 07 chỉ số đo lường hiệu quả (KPI) định lượng nhằm đánh giá tốc độ phát hiện, độ chính xác cảnh báo và hiệu quả thu hẹp bề mặt tấn công tại Bảng 6.3.

**Bảng 6.3:** Bộ bảy chỉ số đo lường hiệu quả (KPI) hoạt động OSINT phòng thủ.

| Mã | Tên chỉ số | Cách đo | Ngưỡng | Hành động vượt ngưỡng |
| :--- | :--- | :--- | :--- | :--- |
| KPI-01 | Thời gian phát hiện trung bình | Hiệu mốc nguồn công khai và mốc cảnh báo | $\le$ 15 phút (chứng chỉ), $\le$ 24 giờ (Git) | Rút ngắn chu kỳ lịch `cron` hoặc bổ sung nguồn thời gian thực |
| KPI-02 | Thời gian ứng phó khẩn cấp | Từ lúc xác nhận tới lúc thu hồi khóa hoặc đóng cổng | $\le$ 1 giờ với rủi ro Cao | Đẩy cảnh báo JSON trực tiếp sang kênh trực khẩn cấp |
| KPI-03 | Tỷ lệ cảnh báo giả | Cảnh báo sai / Tổng cảnh báo $\times$ 100% | $\le$ 20% sau chấm điểm | Bổ sung danh sách loại trừ và chỉnh trọng số |
| KPI-04 | Độ phủ kiểm kê tài sản | Tài sản phát hiện / Tổng tài sản thật $\times$ 100% | $\ge$ 95% | Bổ sung nguồn API thụ động vào lớp Adapter |
| KPI-05 | Tỷ lệ trùng lặp nguồn | Giao trên hợp giữa hai nguồn độc lập | Theo dõi theo quý | Loại bỏ nguồn trùng lặp cao để tối ưu tài nguyên |
| KPI-06 | Tỷ lệ tài liệu sạch siêu dữ liệu | Tệp PDF/DOCX không lộ tác giả và GPS | 100% sạch trước đăng | Tích hợp bước kiểm tra `exiftool` tự động |
| KPI-07 | Tỷ lệ xử lý điểm yếu bề mặt | Cổng thừa và header thiếu xử lý đúng hạn | 100% Cao trong 24 giờ | Rà soát lại phối hợp với đội Hạ tầng |

Bộ chỉ số trong Bảng 6.3 cân bằng giữa hai nhóm mục tiêu thường xung đột là tốc độ phản ứng (KPI-01, KPI-02) và chất lượng lọc nhiễu (KPI-03, KPI-04). Việc theo dõi đồng thời tỷ lệ trùng lặp (KPI-05) hỗ trợ đội ngũ kỹ thuật tối ưu danh mục nguồn thu thập trả phí theo từng quý.

### 6.2.2. Ví dụ đánh giá một tháng vận hành và lộ trình ba giai đoạn

Bảng 6.4 minh họa kết quả tổng hợp KPI trong mô phỏng 01 tháng vận hành tại một doanh nghiệp thương mại điện tử phát sinh 15 cảnh báo (12 phát hiện đúng và 03 cảnh báo giả).

**Bảng 6.4:** Kết quả đánh giá mô phỏng bộ chỉ số KPI trong chu kỳ 01 tháng.

| Mã KPI | Số liệu ghi nhận trong tháng | Kết quả tính | Đánh giá ngưỡng |
| :--- | :--- | :--- | :--- |
| KPI-01 | 10 cảnh báo chứng chỉ (8–12 phút), 02 rò rỉ Git (12 phút) | Trung bình 10,4 phút | Đạt ($\le$ 15 phút) |
| KPI-02 | Xử lý 02 sự cố mức Cao mất 25 phút và 40 phút | Trung bình 32,5 phút | Đạt ($\le$ 1 giờ) |
| KPI-03 | 03 cảnh báo giả trên 15 cảnh báo phát ra | 20% | Đạt ngưỡng trần ($\le$ 20%) |
| KPI-04 | Phát hiện 24/25 tài sản công khai | 96% | Đạt ($\ge$ 95%) |
| KPI-06 | 18/20 tài liệu PDF đăng tải sạch siêu dữ liệu | 90% | Chưa đạt (100%), cần quét trước đăng |

Kết quả tại Bảng 6.4 chỉ ra rằng mặc dù thời gian phát hiện và ứng phó đạt ngưỡng mục tiêu, tỷ lệ tài liệu PDF sạch siêu dữ liệu mới đạt 90% (chỉ tiêu KPI-06 không đạt). Điều này đòi hỏi tổ chức phải cưỡng chế bước kiểm tra `exiftool` và làm sạch bằng `mat2` trước khi đăng tải tài liệu lên cổng thông tin.

> **[SỐ LIỆU ƯỚC TÍNH — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Các số liệu KPI trong Bảng 6.4 là giá trị mô phỏng cho 01 tháng vận hành giả định; cần cập nhật theo kết quả đo đạc thực tế khi chạy kiểm chứng `platform/` trong chu kỳ T1 đến T2.

Doanh nghiệp có thể áp dụng quy trình theo lộ trình ba giai đoạn: **Tháng 1** thiết lập quy tắc tác nghiệp ROE, cài đặt công cụ đơn khối tại `platform/` để tạo tập tài sản gốc và xử lý ngay cổng thừa cùng siêu dữ liệu nhạy cảm; **Tháng 2** kích hoạt lịch quét định kỳ qua `cron` và kết nối nguồn JSON từ API báo cáo cùng biến động về kênh trực vận hành; **từ Tháng 3** duy trì bảng 07 chỉ số KPI hằng tháng, hiệu chỉnh trọng số giảm cảnh báo giả và chuẩn hóa quy trình yêu cầu gỡ bỏ tên miền giả mạo.

# Kết luận và Hướng phát triển

## Kết luận

**Kết quả đạt được:** Trong phạm vi đề tài, nhóm nghiên cứu đã hoàn thành sáu nội dung trọng tâm đúng với mục tiêu đề ra:
1. Hệ thống hóa cơ sở lý thuyết OSINT theo vòng đời 6 giai đoạn của NATO, khảo sát các công trình nghiên cứu và nền tảng liên quan, đồng thời đối chiếu Luật An ninh mạng năm 2018, Điều 288 Bộ luật Hình sự năm 2015, Nghị định 13/2023/NĐ-CP và GDPR để thiết lập bộ quy tắc tác nghiệp (ROE).
2. Thiết lập phòng lab OSINT cô lập hai máy ảo (Whonix Gateway 1280 MB RAM và Kali Linux 3584 MB RAM) trên nền Proton VPN có cơ chế khôi phục snapshot sạch, đồng bộ dấu thời gian UTC và bảo toàn chuỗi bằng chứng bằng mã băm SHA-256.
3. Phân loại 44 công cụ OSINT theo 9 nhóm chức năng, xây dựng khung đánh giá định lượng 15 công cụ dòng lệnh/API và lựa chọn 10 công cụ ổn định (`subfinder`, `amass`, `theharvester`, `crtsh`, `httpx`, `shodan`, `maigret`, `holehe`, `gitleaks`, `exiftool`) đưa vào lớp tích hợp tự động hóa.
4. Chuẩn hóa kỹ thuật phân tích liên kết Pivot, mô hình đánh giá độ tin cậy Admiralty Code, bộ ba biểu mẫu báo cáo và thiết kế hoàn chỉnh công cụ điều phối Orchestrator theo kiến trúc đơn khối FastAPI, SQLite và giao diện Web Jinja2/HTMX kèm lớp Scope Guard hỗ trợ sáu loại `target_type`.
5. Thực nghiệm kịch bản điều tra rò rỉ dữ liệu (Case Study 1) ghi nhận 01 phát hiện khóa giả bằng Gitleaks, xác nhận 02 tài khoản lab trên 44 kết quả Sherlock và thu nhận 50 cảnh báo DNS Canarytoken từ 41 IP máy chủ phân giải trong 63 giờ chuẩn UTC; đồng thời hoàn thiện kịch bản đánh giá EASM (Case Study 2), giám sát lừa đảo thương hiệu (Case Study 3) và bộ 12 kịch bản kiểm thử chấp nhận (`TC-01` đến `TC-12`).
6. Đề xuất quy trình giám sát OSINT phòng thủ định kỳ theo hai quy mô doanh nghiệp kèm ma trận ứng phó và bộ 07 chỉ số KPI định lượng.

**Đóng góp chính:** Đề tài gắn kết trực tiếp thực hành OSINT kỹ thuật với khung pháp lý bảo vệ dữ liệu cá nhân tại Việt Nam; đề xuất cơ chế kiểm soát phạm vi theo `target_type`, nguyên tắc lưu thô trước phân tích kèm mã băm SHA-256 và quy tắc chống nâng điểm tin cậy ảo trong công cụ điều phối gọn nhẹ; đồng thời cung cấp bộ kịch bản thực nghiệm mẫu và chỉ số định lượng phục vụ đối chiếu độ phủ công cụ.

**Hạn chế còn tồn tại:** Một là, số liệu thực nghiệm thật mới hoàn tất trọn vẹn ở Case Study 1, trong khi Case Study 2, Case Study 3, bảng đo kiểm 15 công cụ và số liệu đối chứng thời gian của Orchestrator vẫn đang ở trạng thái bộ số liệu thiết kế chờ chạy bổ sung trên hạ tầng thật của nhóm. Hai là, các nguồn API miễn phí (VirusTotal giới hạn 4 yêu cầu/phút, Shodan trễ lập chỉ mục 24–72 giờ, HaveIBeenPwned yêu cầu khóa trả phí) giới hạn mức độ tự động hóa trên quy mô lớn. Ba là, phương pháp thu thập thụ động không phát hiện được tên miền phụ nội bộ chưa từng phát hành chứng chỉ TLS hay chưa từng xuất hiện trên chỉ mục công khai.

## Hướng phát triển

Từ nền tảng kết quả đạt được, đề tài xác định bốn hướng mở rộng kỹ thuật trong giai đoạn tiếp theo:
1. **Mở rộng lớp Adapter cho bài toán lừa đảo và giám sát thời gian thực:** Tích hợp bổ sung các bộ kết nối cho `dnstwist`, `urlscan.io`, OpenPhish và luồng chứng chỉ thời gian thực CertStream kết hợp so khớp mã băm biểu tượng trang web trên Shodan nhằm rút ngắn độ trễ phát hiện tên miền giả mạo.
2. **Ứng dụng mô hình ngôn ngữ cục bộ hỗ trợ phân loại cảnh báo:** Triển khai mô hình ngôn ngữ chạy hoàn toàn nội bộ để tóm tắt ngữ cảnh từ bằng chứng thô và gợi ý phân loại cảnh báo đúng hoặc cảnh báo giả mà không gửi dữ liệu ra máy chủ bên thứ ba.
3. **Phát triển phân hệ đánh giá dấu vết ngược (Counter-OSINT):** Xây dựng bộ công cụ kiểm tra định kỳ mức độ phơi lộ thông tin của chính hạ tầng phân tích và tài khoản doanh nghiệp để hỗ trợ làm sạch dấu vết chủ động.
4. **Tích hợp hai chiều với hệ thống điều phối an ninh:** Xây dựng bộ kết nối chuẩn hóa cho phép tự động đồng bộ sự cố từ API JSON sang Wazuh hoặc TheHive và tự động cập nhật tập tài sản gốc ngay sau khi đội hạ tầng xác nhận hoàn tất khắc phục.
