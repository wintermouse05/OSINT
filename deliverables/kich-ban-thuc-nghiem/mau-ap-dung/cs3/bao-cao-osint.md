# Biểu mẫu Báo cáo Điều tra và Đánh giá OSINT — Case Study 3

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Các tên miền mẫu, số lượng ứng viên (`12`), tỷ lệ `True Positive` (`05`), `False Positive` (`05`) và độ trễ `~8 phút` dưới đây là giá trị mô phỏng chuẩn; cập nhật lại theo kết quả chạy thật trên Kali Linux.

## 1. Thông tin Hồ sơ

| Trường thông tin | Nội dung |
| :--- | :--- |
| Mã báo cáo | `OSINT-RPT-2026-CS3` |
| Đơn vị mục tiêu | Thương hiệu mục tiêu giả lập `paypal.com` |
| Phiên bản | `v1.0` |
| Người lập | `Đỗ Duy Đông`, `Nguyễn Phan Hùng Linh` |
| Người rà soát | `ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân` |
| Mốc chốt dữ liệu (`UTC`) | `Ngày D (08:50:10 UTC)` |
| Phân loại chia sẻ (`TLP`) | `TLP:AMBER` |
| Tham chiếu `ROE` | `deliverables/pham-vi-roe/roe-va-pham-vi.md` (Mục `3.3`) |

## 2. Tóm tắt Điều hành

- **Bối cảnh và mục tiêu:** Theo dõi thụ động `100%` các tên miền mới đăng ký có dấu hiệu giả mạo thương hiệu `paypal.com`, phân tích hạ tầng phát tán và vận hành kịch bản cảnh báo sớm `phishing_monitor.py`.
- **Kết quả chính:** Kiểm chứng `12` ứng viên qua `VirusTotal` và sandbox `urlscan.io` xác nhận `05` tên miền `True Positive`, `05` `False Positive` và `02` `Needs Review`; phát hiện `02` tên miền nhái cùng trỏ về IP `198.51.100.45` và dùng chung chứng chỉ `Let's Encrypt`; bộ chấm điểm `Risk Score >= 60` giảm tỷ lệ báo động giả từ `41,7%` xuống `16,7%` với độ trễ trung bình `~8 phút` từ `CT log`.
- **Tác động trọng yếu:** Tên miền giả mạo có `SSL/TLS certificate` hợp lệ gây nguy cơ đánh cắp thông tin đăng nhập, thẻ thanh toán và mã OTP của khách hàng cuối.
- **Hành động ưu tiên:** Vận hành `phishing_monitor.py` mỗi `15 phút`, chặn ngay các tên miền `True Positive` tại proxy/email gateway và gửi yêu cầu gỡ bỏ tới nhà đăng ký.

| Mức độ rủi ro tổng thể | Phát hiện mức Cao | Phát hiện mức Trung bình | Phát hiện mức Thấp |
| :--- | :--- | :--- | :--- |
| `Cao` | `02` | `02` | `0` |

## 3. Phạm vi, Phương pháp và Công cụ Thu thập

### 3.1. Câu hỏi điều tra và phạm vi

| Hạng mục | Nội dung |
| :--- | :--- |
| Câu hỏi điều tra | Kết hợp `dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish` cùng bộ chấm điểm `Risk Score` có giảm được `False Positive` và phát hiện sớm hạ tầng dùng chung không? |
| Tài sản trong phạm vi | Dữ liệu công khai liên quan từ khóa `paypal` trên `dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish`, `VirusTotal`, `whois`, `dig`, `ipinfo.io`, `shodan` |
| Hành vi ngoài phạm vi | Không tự dựng trang giả mạo; không truy cập trực tiếp URL nghi ngờ bằng trình duyệt thường; không quét chủ động IP bên ngoài |
| Môi trường thực thi | Windows 11 (Proton VPN), Whonix Gateway, Kali Linux VM (`clean-baseline`), `Container CS3`, đồng bộ `UTC` |

### 3.2. Danh mục công cụ sử dụng

| Công cụ | Phiên bản | Mục đích | Giới hạn kỹ thuật | Tệp đầu ra |
| :--- | :--- | :--- | :--- | :--- |
| `dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish` | Chuẩn Kali / API | Thu thập ứng viên tên miền nhái thụ động | `urlscan.io` phân trang tối đa `50` bản ghi/lần | `raw/dnstwist_paypal.json`, `raw/crtsh_paypal.json` |
| `phishing_monitor.py` | Script nhóm | Hợp nhất `4` nguồn, chống trùng lặp và chấm điểm `Risk Score` | Dùng `Homoglyph` + `SequenceMatcher >= 0,80` | `raw/candidates_scored.json`, `raw/alerts.json` |
| `VirusTotal` | API v3 | Kiểm chứng số lượng engine phát hiện độc hại | Giới hạn miễn phí `4 requests/phút` (`sleep 16`) | `raw/vt_checks.json` |
| `whois`, `dig`, `ipinfo.io`, `shodan` | Chuẩn Kali / API | Pivot ngày tạo, `NS`, `ASN`, IP và `port` máy chủ | Khó lộ IP gốc nếu trang nằm sau `Cloudflare CDN` | `raw/infra_pivot.txt` |

## 4. Chi tiết Phát hiện, Sơ đồ Liên kết và Tác động

### 4.1. Sơ đồ liên kết thực thể

Chi tiết sơ đồ và bảng cạnh liên kết xem tại `so-do-pivot.md`.

### 4.2. Bảng phát hiện chi tiết

| Mã phát hiện | Quan sát thực tế | Bằng chứng đối chiếu | Mức rủi ro | `Admiralty Code` | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `F-01` | Phát hiện `05` tên miền `True Positive` giả giao diện `PayPal` | `vt_checks.json`, `03b-urlscan-sandbox.png` | `Cao` | `A1` | Chỉ xác nhận trên mẫu đã được `urlscan.io` chụp |
| `F-02` | `02` tên miền nhái cùng trỏ `198.51.100.45` và dùng chung chứng chỉ | `infra_pivot.txt`, `crtsh_paypal.json` | `Cao` | `A2` | Dùng chung IP không khẳng định cùng chủ thể nếu là `Shared Hosting` |
| `F-03` | Lọc thô có `False Positive Rate` `41,7%`, bộ chấm điểm giảm còn `16,7%` | `alerts.json`, `monitor.log` | `Trung bình` | `A1` | Đánh giá trên tập mẫu `12` tên miền chọn lọc |
| `F-04` | Độ trễ phát hiện qua `CT log` đạt trung bình `~8 phút` | `monitor.log`, `crtsh_paypal.json` | `Trung bình` | `B2` | Phụ thuộc tốc độ đồng bộ của máy chủ `crt.sh` |

### 4.3. Đánh giá tác động nghiệp vụ

| Khía cạnh | Đánh giá tác động |
| :--- | :--- |
| Tính bí mật | Nguy cơ đánh cắp thông tin đăng nhập, thẻ thanh toán và OTP của khách hàng cuối |
| Tính toàn vẹn và sẵn sàng | Nguy cơ lạm dụng tài khoản người dùng bị chiếm đoạt để thực hiện giao dịch trái phép |
| Tài chính | Tăng chi phí hỗ trợ xử lý tranh chấp giao dịch và gỡ bỏ tên miền |
| Uy tín thương hiệu | Suy giảm lòng tin của người dùng đối với tên miền chính thức `paypal.com` |

## 5. Chỉ số Định lượng và Hạn chế

### 5.1. Bảng chỉ số đo lường

| Chỉ số | Tử số / Mẫu số | Kết quả |
| :--- | :--- | :--- |
| Tỷ lệ cảnh báo giả lọc thô | `5` `False Positive` / `12` ứng viên mẫu | `41,7%` |
| Tỷ lệ cảnh báo giả sau `Risk Score` | `1` `False Positive` / `6` cảnh báo phát ra | `16,7%` |
| Độ trễ phát hiện (`CT log`) | Trung bình `detected_at_utc - source_timestamp` | `~8 phút` |

### 5.2. Hạn chế và kết quả âm

- API miễn phí `VirusTotal` giới hạn `4 requests/phút`; `urlscan.io` đôi lúc chụp trang trống nếu trang phishing chặn bot hoặc lọc theo IP dân cư.

## 6. Khuyến nghị Khắc phục và Kết luận

| Mã phát hiện | Hành động khắc phục | Bộ phận phụ trách | Mức ưu tiên | Thời hạn `SLA` |
| :--- | :--- | :--- | :--- | :--- |
| `F-01`, `F-02` | Chặn tên miền tại proxy/email gateway và gửi hồ sơ gỡ bỏ tới Registrar/Hosting | Đội An toàn thông tin | `Khẩn cấp` | `<= 2 giờ` |
| `F-03`, `F-04` | Chạy `phishing_monitor.py` mỗi `15 phút` và giữ `Needs Review` kiểm tra lại sau `24 giờ` | Đội Vận hành SOC | `Cao` | `<= 24 giờ` |

**Kết luận:** Quy trình kết hợp `4` nguồn thụ động với bộ chấm điểm `Homoglyph` + `SequenceMatcher` giảm tỷ lệ cảnh báo giả xuống `16,7%`, phát hiện sớm qua `CT log` trong `~8 phút` và bóc tách chính xác cụm hạ tầng dùng chung.

## 7. Phụ lục Bằng chứng

### 7.1. Danh mục bằng chứng

| Mã bằng chứng | Đường dẫn tệp | Thời điểm (`UTC`) | `Hash SHA-256` | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `EV-01` | `data/cs3/assets/02-candidates-collection.png` | `Ngày D (07:50:15 UTC)` | `Chờ đối chiếu manifest` | Tổng hợp ứng viên từ `4` nguồn thụ động |
| `EV-02` | `data/cs3/assets/03a-virustotal-checks.png`, `03b-urlscan-sandbox.png` | `Ngày D (08:25:40 UTC)` | `Chờ đối chiếu manifest` | Kiểm chứng `VirusTotal` và ảnh chụp `urlscan.io` |
| `EV-03` | `data/cs3/assets/04-infra-pivot.png`, `05-early-warning-alerts.png` | `Ngày D (08:50:10 UTC)` | `Chờ đối chiếu manifest` | Pivot hạ tầng và `log` cảnh báo `phishing_monitor.py` |

### 7.2. Bảng kiểm trước phát hành

| STT | Hạng mục kiểm tra | Trạng thái |
| :--- | :--- | :--- |
| `01` | Đã che thông tin cá nhân, khóa bí mật (`VT_API_KEY`) và thông tin thanh toán trên ảnh và bảng | `[x]` |
| `02` | Toàn bộ dấu thời gian thống nhất theo múi giờ `UTC` | `[x]` |
| `03` | Mỗi phát hiện đều gắn mã bằng chứng, `Admiralty Code` và giới hạn suy luận | `[x]` |
| `04` | Danh sách `hash SHA-256` khớp với gói lưu trữ `evidence.sha256` | `[ ]` |
