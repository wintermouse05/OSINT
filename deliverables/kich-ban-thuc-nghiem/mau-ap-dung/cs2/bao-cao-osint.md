# Biểu mẫu Báo cáo Điều tra và Đánh giá OSINT — Case Study 2

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Tên miền `osint-lab-cs2.tech`, IP `203.0.113.10` và các số đo dưới đây là bộ số liệu mô phỏng chuẩn; cập nhật lại sau khi chạy trên hạ tầng thật.

## 1. Thông tin Hồ sơ

| Trường thông tin | Nội dung |
| :--- | :--- |
| Mã báo cáo | `OSINT-RPT-2026-CS2` |
| Đơn vị mục tiêu | Hạ tầng tổ chức giả lập `osint-lab-cs2.tech` (`203.0.113.10`) |
| Phiên bản | `v1.0` |
| Người lập | `Đỗ Duy Đông`, `Trần Hữu Nghĩa` |
| Người rà soát | `ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân` |
| Mốc chốt dữ liệu (`UTC`) | `Ngày D+7 (09:20:30 UTC)` |
| Phân loại chia sẻ (`TLP`) | `TLP:GREEN` |
| Tham chiếu `ROE` | `deliverables/pham-vi-roe/roe-va-pham-vi.md` (Mục `3.2`) |

## 2. Tóm tắt Điều hành

- **Bối cảnh và mục tiêu:** Đánh giá External Attack Surface (`EASM`) trên tên miền `osint-lab-cs2.tech` và máy chủ `203.0.113.10` bằng công cụ thụ động và kiểm tra trạng thái sống.
- **Kết quả chính:** Tổng hợp `06` `subdomain` không trùng (`Union`), gồm `04` `subdomain` web sống, `01` `mail.` chỉ có DNS và `01` `old-test.` đã chết trên `crt.sh`; `Overlap` giữa `subfinder` và `crt.sh` đạt `80%`; phát hiện `04` `port` mở gồm `port` thừa `8080`, `X-Powered-By: PHP/8.2.10`, thiếu `Security Header` và `metadata` PDF chứa tác giả cùng tọa độ GPS giả.
- **Tác động trọng yếu:** Mở `port` `8080` công khai và lộ trang `admin.`, `dev.` làm tăng bề mặt tấn công; tệp PDF và `robots.txt` làm lộ thông tin nội bộ.
- **Hành động ưu tiên:** Đóng `port` `8080`, đưa `admin.`/`dev.`/`staging.` vào sau VPN, tắt `server_tokens` và làm sạch `metadata` PDF.

| Mức độ rủi ro tổng thể | Phát hiện mức Cao | Phát hiện mức Trung bình | Phát hiện mức Thấp |
| :--- | :--- | :--- | :--- |
| `Cao` | `02` | `02` | `02` |

## 3. Phạm vi, Phương pháp và Công cụ Thu thập

### 3.1. Câu hỏi điều tra và phạm vi

| Hạng mục | Nội dung |
| :--- | :--- |
| Câu hỏi điều tra | Kết hợp đa nguồn thụ động có phát hiện đủ `06` `subdomain`, phân biệt được `old-test.` đã chết và nhận diện `port` thừa `8080`, công nghệ cùng `metadata` PDF không? |
| Tài sản trong phạm vi | `osint-lab-cs2.tech`, `203.0.113.10` (`port` `22`, `80`, `443`, `8080`), `www.`, `admin.`, `dev.`, `staging.`, `mail.`, `old-test.`, `company_profile.pdf` |
| Hành vi ngoài phạm vi | Không quét lan sang IP lân cận trên AWS/GCP; không nhúng thông tin thật vào PDF |
| Môi trường thực thi | Windows 11 (Proton VPN), Whonix Gateway, Kali Linux VM (`clean-baseline`), `Container CS2`, đồng bộ `UTC` |

### 3.2. Danh mục công cụ sử dụng

| Công cụ | Phiên bản | Mục đích | Giới hạn kỹ thuật | Tệp đầu ra |
| :--- | :--- | :--- | :--- | :--- |
| `subfinder`, `amass`, `crt.sh` | Chuẩn Kali | Liệt kê `subdomain` thụ động | Bỏ sót `subdomain` nội bộ chưa có SSL | `raw/all_subdomains.txt` |
| `dig`, `whois`, `httpx-toolkit`, `curl` | Chuẩn Kali | Phân giải DNS, kiểm tra sống và `HTTP header` | Phụ thuộc phản hồi thực tế tại thời điểm quét | `raw/httpx_live.json`, `raw/headers.txt` |
| `URLScan`, `BuiltWith` | Web | Nhận diện công nghệ web và ASN thụ động | `BuiltWith` có thể trễ với tên miền mới | `raw/urlscan_tech.txt`, `raw/builtwith_tech.txt` |
| `shodan`, `exiftool` | Chuẩn Kali | Tra cứu `port` phơi lộ và `metadata` PDF | Dữ liệu `Shodan` phụ thuộc chu kỳ crawler | `raw/shodan_host.txt`, `raw/exiftool_pdf.txt` |

## 4. Chi tiết Phát hiện, Sơ đồ Liên kết và Tác động

### 4.1. Sơ đồ liên kết thực thể

Chi tiết sơ đồ và bảng cạnh liên kết xem tại `so-do-pivot.md`.

### 4.2. Bảng phát hiện chi tiết

| Mã phát hiện | Quan sát thực tế | Bằng chứng đối chiếu | Mức rủi ro | `Admiralty Code` | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `F-01` | `Union` `06` `subdomain`, gồm `04` web sống (`admin.`, `dev.` công khai) | `all_subdomains.txt`, `httpx_live.json` | `Cao` | `A1` | Bỏ sót `subdomain` nội bộ chưa từng công khai |
| `F-02` | `old-test.` còn trên `crt.sh` nhưng `dig` trả `NXDOMAIN` | `crtsh.txt`, `dns_records.txt` | `Thấp` | `A1` | Chứng minh chứng chỉ lịch sử, không đang chạy |
| `F-03` | `Shodan` ghi nhận `04` `port` mở gồm `port` thừa `8080` và `22` | `shodan_host.txt`, `06-shodan-ports.png` | `Cao` | `B2` | Dữ liệu `Shodan` có độ trễ theo chu kỳ quét |
| `F-04` | `company_profile.pdf` lộ `Author`, `Creator`, GPS; `robots.txt` lộ đường dẫn ẩn | `exiftool_pdf.txt`, `robots.txt` | `Trung bình` | `A1` | Phản ánh chính xác `metadata` nhúng trong tệp |
| `F-05` | `dev.` lộ `X-Powered-By: PHP/8.2.10`, banner `Nginx`, thiếu `Security Header` | `headers.txt`, `05b-urlscan-tech.png` | `Trung bình` | `A1` | `BuiltWith` có thể trễ với tên miền mới |
| `F-06` | Bản ghi `SPF` dùng chính sách mềm `~all` thay vì `-all` | `dns_records.txt`, `builtwith_tech.txt` | `Thấp` | `A1` | Chưa kiểm chứng thêm `DKIM` và `DMARC` |

### 4.3. Đánh giá tác động nghiệp vụ

| Khía cạnh | Đánh giá tác động |
| :--- | :--- |
| Tính bí mật | Lộ cấu trúc thư mục qua `robots.txt`, thông tin nhân sự và vị trí qua `metadata` PDF |
| Tính toàn vẹn và sẵn sàng | Nguy cơ khai thác môi trường `dev.` qua `port` `8080` và trang `admin.` công khai |
| Tài chính | Thiệt hại nếu máy chủ bị chiếm quyền hoặc gián đoạn dịch vụ web |
| Uy tín thương hiệu | Giảm độ tin cậy của đối tác do lộ phiên bản phần mềm và thiếu `Security Header` |

## 5. Chỉ số Định lượng và Hạn chế

### 5.1. Bảng chỉ số đo lường

| Chỉ số | Tử số / Mẫu số | Kết quả |
| :--- | :--- | :--- |
| Độ phủ tập chuẩn (`Coverage`) | `6` phát hiện / `6` `subdomain` chuẩn | `100%` |
| Tỷ lệ trùng lặp (`Overlap` giữa `subfinder` và `crt.sh`) | `4` phần tử chung / `5` phần tử hợp | `80%` |
| Tỷ lệ đóng góp riêng (`Unique`) | `amass` (`1`: `mail.`), `crt.sh` (`1`: `old-test.`) | `100%` khi kết hợp |

### 5.2. Hạn chế và kết quả âm

- `Shodan` có độ trễ lập chỉ mục `3–7 ngày` đối với Cloud VM mới khởi tạo; `BuiltWith` có thể chưa lập chỉ mục kịp lớp frontend của tên miền mới.

## 6. Khuyến nghị Khắc phục và Kết luận

| Mã phát hiện | Hành động khắc phục | Bộ phận phụ trách | Mức ưu tiên | Thời hạn `SLA` |
| :--- | :--- | :--- | :--- | :--- |
| `F-01`, `F-03` | Đóng `port` `8080`, giới hạn `SSH` `22` theo IP, đưa `admin.`/`dev.`/`staging.` vào VPN | Đội Hạ tầng | `Khẩn cấp` | `<= 1 giờ` |
| `F-04`, `F-05` | Xóa `metadata` PDF, tắt `server_tokens off;`, gỡ `X-Powered-By`, thêm `Security Header` | Đội Phát triển Web | `Cao` | `<= 24 giờ` |
| `F-06` | Nâng cấp `SPF` từ `~all` lên `-all` kèm `DMARC` | Đội Hệ thống | `Thấp` | `<= 7 ngày` |

**Kết luận:** Việc kết hợp đa nguồn thụ động kèm xác minh sống qua `httpx-toolkit` giúp đạt độ phủ `100%` tập chuẩn, loại bỏ chính xác tài sản lịch sử đã chết và phát hiện đầy đủ điểm yếu về `port`, công nghệ và `metadata`.

## 7. Phụ lục Bằng chứng

### 7.1. Danh mục bằng chứng

| Mã bằng chứng | Đường dẫn tệp | Thời điểm (`UTC`) | `Hash SHA-256` | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `EV-01` | `data/cs2/assets/04-subdomain-enum.png` | `Ngày D+3 (08:19:44 UTC)` | `Chờ đối chiếu manifest` | Kết quả gộp `subdomain` từ `3` nguồn |
| `EV-02` | `data/cs2/assets/05a-dns-httpx-headers.png` | `Ngày D+3 (08:37:05 UTC)` | `Chờ đối chiếu manifest` | Kết quả `dig`, `httpx-toolkit` và `curl -sI` |
| `EV-03` | `data/cs2/assets/06-shodan-ports.png` | `Ngày D+7 (09:20:30 UTC)` | `Chờ đối chiếu manifest` | Kết quả `port` mở trên `Shodan` |

### 7.2. Bảng kiểm trước phát hành

| STT | Hạng mục kiểm tra | Trạng thái |
| :--- | :--- | :--- |
| `01` | Đã che thông tin cá nhân, khóa bí mật và thông tin thanh toán trên ảnh và bảng | `[ ]` |
| `02` | Toàn bộ dấu thời gian thống nhất theo múi giờ `UTC` | `[x]` |
| `03` | Mỗi phát hiện đều gắn mã bằng chứng, `Admiralty Code` và giới hạn suy luận | `[x]` |
| `04` | Danh sách `hash SHA-256` khớp với gói lưu trữ `evidence.sha256` | `[ ]` |
