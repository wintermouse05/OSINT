# Quy trình Giám sát OSINT Phòng thủ và Bộ Chỉ số `KPI` cho Doanh nghiệp

## 1. Mục tiêu và Kiến trúc Vận hành Dựa trên `platform/`

Tài liệu này đề xuất quy trình giám sát OSINT phòng thủ tự động và bộ chỉ số đo lường hiệu quả (`KPI`) dành cho tổ chức, doanh nghiệp tại Việt Nam, tuân thủ khung phạm vi tại `deliverables/pham-vi-roe/roe-va-pham-vi.md`. Quy trình được xây dựng từ kết quả nghiên cứu thực nghiệm các kịch bản rò rỉ dữ liệu, đánh giá bề mặt tấn công bên ngoài và giám sát phishing thương hiệu, sử dụng nền tảng **`platform/`** làm bộ điều phối trung tâm để thu thập định kỳ, phát hiện thay đổi, tính `KPI` và xuất chuẩn dữ liệu mở (`JSON`, `HTML`, `Webhook`).

```mermaid
flowchart TD
    Cfg["1. Khai báo Tài sản & Từ khóa trên platform/"] --> Core["2. platform/ Điều phối 3 Cụm Module Theo Lịch"]
    Core --> Diff["3. Chuẩn hóa JSON, So sánh Diff, Băm SHA-256 & Tính KPI"]
    Diff -->|"Doanh nghiệp vừa và nhỏ"| Out1["Xuất Báo cáo HTML/JSON & Cảnh báo Webhook/Email"]
    Diff -->|"Doanh nghiệp lớn"| Out2["Đẩy Feed JSON vào SIEM, SOAR/Ticket & Proxy/Gateway"]
    Out1 & Out2 --> Resp["4. Xác minh thủ công, Ứng phó Sự cố & Cập nhật Tập tài sản gốc"]
```

**Hình 1:** Kiến trúc vận hành giám sát OSINT phòng thủ tự động dựa trên nền tảng `platform/`.

Mô hình trên Hình 1 kết hợp thu thập định kỳ, so sánh biến động và kiểm chứng thủ công thành một vòng lặp khép kín, hỗ trợ xuất cảnh báo linh hoạt cho cả doanh nghiệp vừa và nhỏ lẫn tổ chức có trung tâm `SOC`.

## 2. Quy trình Vận hành `platform/` và Phân công Trách nhiệm

### 2.1. Ba luồng giám sát tự động trong `platform/`

**Bảng 1:** Ba luồng giám sát tự động và chu kỳ khuyến nghị trên nền tảng `platform/`.

| Cụm module trên `platform/` | Nguồn dữ liệu điều phối | Chu kỳ khuyến nghị | Đầu ra tự động |
| :--- | :--- | :--- | :--- |
| **Giám sát Rò rỉ Bí mật** | Quét mã nguồn công khai (`Gitleaks`) và bẫy DNS thụ động (`Canarytoken`) | Tại `pre-commit` và hàng ngày | Cảnh báo khóa lộ lọt kèm commit và `entropy` |
| **Quản lý Bề mặt Tấn công (`EASM`)** | `subfinder`, `amass -passive`, `crt.sh`, `httpx-toolkit`, `shodan`, `exiftool` | Hàng tuần; hoặc trước khi xuất bản tài liệu PDF | Danh sách tài sản thay đổi, `port` mở thừa và `Security Header` |
| **Giám sát Phishing Thương hiệu** | `dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish`, `phishing_monitor.py` | Mỗi `15 phút` với `CT log`; hàng ngày với `dnstwist` | Cảnh báo `Risk Score >= 60` kèm mốc thời gian `UTC` |

### 2.2. Hai mô hình tích hợp theo quy mô doanh nghiệp

**Bảng 2:** Hai mô hình tích hợp theo quy mô hạ tầng doanh nghiệp.

| Mô hình triển khai | Đối tượng phù hợp | Cách tích hợp với hạ tầng sẵn có |
| :--- | :--- | :--- |
| **Mô hình doanh nghiệp vừa và nhỏ** | Tổ chức chưa có đội trực `SOC` riêng | Cài đặt `platform/` chạy định kỳ qua `Cron`, tự xuất báo cáo `HTML/JSON` và gửi cảnh báo qua `Webhook` hoặc `Email` |
| **Mô hình doanh nghiệp lớn** | Ngân hàng, tổ chức tài chính, doanh nghiệp có `SOC` | Đẩy luồng cảnh báo `JSON` từ `platform/` vào `SIEM` (`Wazuh`, `Splunk`), hệ thống xử lý phiếu (`Jira`, `TheHive`) và danh sách chặn tại `Proxy`/`Email Gateway` |

### 2.3. Phân công trách nhiệm và nguyên tắc xác minh

**Bảng 3:** Phân công trách nhiệm vận hành giữa các bộ phận trong doanh nghiệp.

| Bộ phận | Trách nhiệm chính trong quy trình |
| :--- | :--- |
| **Nhân sự An toàn thông tin** | Khai báo tập tài sản gốc, rà soát xác minh bằng chứng thủ công (`True Positive` vs `False Positive`), lập yêu cầu gỡ bỏ tên miền giả mạo |
| **Đội Hạ tầng và Hệ thống** | Đóng `port` mở thừa, cấu hình lại tường lửa, bổ sung `Security Header` và cập nhật bản ghi `DNS` |
| **Đội Phát triển Phần mềm** | Thu hồi và xoay vòng khóa `API` bị lộ, làm sạch lịch sử Git và duy trì kiểm tra `pre-commit` |
| **Quản lý và Vận hành** | Theo dõi bảng `KPI` định kỳ hàng tháng và điều phối nguồn lực khi phát sinh sự cố mức Cao |

## 3. Bộ Chỉ số Đo lường Hiệu quả (`KPI`)

**Bảng 4:** Bộ bảy chỉ số đo lường hiệu quả (`KPI`) cho hoạt động OSINT phòng thủ.

| Mã `KPI` | Tên chỉ số | Công thức hoặc cách đo | Ngưỡng mục tiêu | Ý nghĩa vận hành và hành động khi vượt ngưỡng |
| :--- | :--- | :--- | :--- | :--- |
| `KPI-01` | **Thời gian phát hiện trung bình** | Hiệu giữa thời điểm nguồn công khai ghi nhận và thời điểm `platform/` cảnh báo (`t1 - t0`) | `<= 15 phút` với `CT log`; `<= 24 giờ` với rò rỉ Git | Đo tốc độ cảnh báo sớm; nếu vượt ngưỡng cần rút ngắn chu kỳ `Cron` hoặc dùng luồng `CertStream` |
| `KPI-02` | **Thời gian ứng phó khẩn cấp** | Thời gian từ lúc xác nhận cảnh báo đến khi thu hồi khóa, đóng `port` hoặc chặn tên miền | `<= 1 giờ` với khóa bí mật và `port` rủi ro cao | Đo tốc độ phản ứng nội bộ; nếu vượt ngưỡng cần tự động hóa đẩy cảnh báo sang kênh trực tức thời |
| `KPI-03` | **Tỷ lệ cảnh báo giả** | Số cảnh báo sai trên tổng số cảnh báo phát ra nhân `100%` | `<= 20%` sau bộ chấm điểm `Risk Score` | Đo độ tinh của bộ lọc; nếu vượt ngưỡng cần bổ sung danh sách loại trừ và tinh chỉnh trọng số điểm |
| `KPI-04` | **Độ phủ kiểm kê tài sản** | Số tài sản phát hiện được trên tổng số tài sản thật của tổ chức nhân `100%` | `>= 95%` | Đo khả năng phát hiện tài sản phơi lộ; nếu thấp cần bổ sung nguồn API thụ động vào `platform/` |
| `KPI-05` | **Tỷ lệ trùng lặp nguồn** | Tỷ lệ giao trên hợp giữa hai nguồn thu thập độc lập | Theo dõi định kỳ hàng quý | Giúp tối ưu chi phí và thời gian quét bằng cách loại bỏ nguồn trùng lặp quá cao |
| `KPI-06` | **Tỷ lệ tài liệu sạch `metadata`** | Số tệp PDF/DOCX công khai không lộ tác giả và `GPS` trên tổng số tệp đăng tải | `100%` sạch trước khi công khai | Ngăn rò rỉ thông tin nhân sự và vị trí; tích hợp bước kiểm tra `exiftool` trước khi đăng tải |
| `KPI-07` | **Tỷ lệ xử lý điểm yếu bề mặt tấn công** | Số `port` thừa, `subdomain` thử nghiệm và `HTTP header` thiếu được xử lý đúng `SLA` | `100%` với mức rủi ro Cao trong `24 giờ` | Đo hiệu quả thu hẹp bề mặt tấn công thực tế sau mỗi đợt quét định kỳ |

## 4. Vận hành Kiểm tra Định kỳ và Ví dụ Tính `KPI` Cuối tháng

Trong vận hành thực tế, doanh nghiệp thiết lập tập tài sản gốc ở chu kỳ đầu tiên (`baseline.json`), sau đó để `platform/` quét định kỳ so sánh sai khác (`Diff`) nhằm phát hiện kịp thời các `port` mở thừa, tên miền mới hoặc bí mật lộ lọt.

### 4.1. Ví dụ bảng tổng hợp `KPI` cuối tháng tại một doanh nghiệp mẫu

Dựa trên giả lập `01` tháng vận hành tại một doanh nghiệp thương mại điện tử gồm `15` cảnh báo phát ra (`12` `True Positive`, `03` `False Positive`), bảng kết quả xuất ra từ `platform/` như sau:

**Bảng 5:** Ví dụ bảng tổng hợp chỉ số `KPI` cuối tháng tại doanh nghiệp mẫu.

| Mã `KPI` | Số liệu ghi nhận trong tháng | Kết quả tính toán | Đánh giá so với ngưỡng mục tiêu |
| :--- | :--- | :--- | :--- |
| `KPI-01` | `10` cảnh báo `CT log` (`8–12 phút`); `02` rò rỉ Git (`12 phút`) | Trung bình `10,4 phút` | Đạt (`<= 15 phút`) |
| `KPI-02` | Thời gian xử lý `02` sự cố Cao là `25 phút` và `40 phút` | Trung bình `32,5 phút` | Đạt (`<= 1 giờ`) |
| `KPI-03` | `03` cảnh báo sai trên `15` cảnh báo | `3 / 15 * 100% = 20%` | Đạt ngưỡng trần (`<= 20%`) |
| `KPI-04` | Phát hiện `24 / 25` tài sản công khai | `24 / 25 * 100% = 96%` | Đạt (`>= 95%`) |
| `KPI-06` | `18 / 20` tài liệu PDF đăng tải sạch | `18 / 20 * 100% = 90%` | Chưa đạt (`100%`), cần quét `exiftool` trước khi đăng |

## 5. Lộ trình Triển khai Cho Doanh nghiệp Theo `3` Giai đoạn

1. **Giai đoạn 1 (`Tháng 1` — Kiểm kê và Thiết lập Tập tài sản gốc):** Áp dụng `ROE` và biểu mẫu tại `deliverables/bieu-mau/`, chạy `platform/` thiết lập tập tài sản gốc và xử lý ngay các `port` thừa, bí mật lộ lọt và `metadata`.
2. **Giai đoạn 2 (`Tháng 2` — Tự động hóa và Kết nối Cảnh báo):** Kích hoạt lịch chạy định kỳ trên `platform/`, kết nối cảnh báo `JSON`/`Webhook` vào kênh trực vận hành hoặc `SIEM`/`SOAR`.
3. **Giai đoạn 3 (`Tháng 3 trở đi` — Tối ưu `KPI`):** Theo dõi bảng `07` chỉ số `KPI` hàng tháng, tinh chỉnh trọng số `Risk Score` để giảm `False Positive Rate` và chuẩn hóa quy trình gỡ bỏ tên miền giả mạo.
