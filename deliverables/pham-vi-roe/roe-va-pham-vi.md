# Quy tắc phạm vi thực nghiệm `ROE` và cam kết an toàn OSINT

## 1. Cơ sở pháp lý, thông tin chung và nguyên tắc miễn trừ

Tài liệu này quy định Quy tắc Phạm vi Thực nghiệm (`ROE`) và cam kết tuân thủ pháp lý cho hoạt động thu thập thông tin nguồn mở thuộc **Đề cương Thực tập Dự án Tốt nghiệp** tại **Khoa Công nghệ Thông tin, Trường Đại học Khoa học Tự nhiên**. Mọi kịch bản chỉ thực hiện trên hạ tầng do nhóm tự sở hữu hoặc qua truy vấn thụ động từ dữ liệu công khai hợp pháp, tuân thủ Luật An ninh mạng `2018` và Nghị định `13/2023/NĐ-CP` về bảo vệ dữ liệu cá nhân.

**Bảng 1:** Thông tin chung và chuẩn vận hành của đề tài.

| Thuộc tính | Nội dung quy định |
| :--- | :--- |
| Đề tài | Nghiên cứu bộ công cụ OSINT: các kỹ thuật thu thập và phân tích thông tin nguồn mở phục vụ điều tra và phòng thủ an ninh mạng |
| Thời gian thực hiện | Từ tháng `09/2026` đến tháng `03/2027` |
| Giảng viên hướng dẫn | `ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân` |
| Nhóm sinh viên thực hiện | `Nguyễn Phan Hùng Linh` (`23127081`), `Đỗ Duy Đông` (`23127171`), `Lương Văn Dũng` (`23127353`), `Trần Hữu Nghĩa` (`23127437`) |
| Môi trường vận hành | Kali Linux VM định tuyến qua Whonix Gateway và Proton VPN trên máy Host |
| Chuẩn lưu trữ `log` và toàn vẹn | Múi giờ `UTC` theo chuẩn `ISO 8601` kèm kiểm chứng `hash SHA-256` |

**Nguyên tắc giới hạn chung:** Nhóm thực hiện không vượt cơ chế xác thực hoặc tường trả phí, không gửi lưu lượng gây quá tải dịch vụ, và không thu thập, lưu trữ hoặc phát tán dữ liệu cá nhân thật của tổ chức, cá nhân bên ngoài.

## 2. Ma trận kỹ thuật, giới hạn tốc độ và chính sách che thông tin

### 2.1. Phân cấp kỹ thuật được phép và giới hạn truy vấn

**Bảng 2:** Phân cấp kỹ thuật thu thập được phép và giới hạn thực thi.

| Phân nhóm kỹ thuật | Công cụ áp dụng | Điều kiện và giới hạn thực thi |
| :--- | :--- | :--- |
| **Thu thập thụ động** | `crt.sh`, `shodan`, `whois`, `dig`, `subfinder`, `amass -passive`, `urlscan.io`, `OpenPhish`, `VirusTotal`, `ipinfo.io` | Chỉ đọc dữ liệu đã lập chỉ mục công khai; giữ mức truy vấn `<= 4 requests/phút` qua `sleep 16` đối với API miễn phí `VirusTotal` |
| **Thu thập bán chủ động có kiểm soát** | `httpx-toolkit`, `curl`, `exiftool` | Chỉ gửi yêu cầu `HTTP GET` hoặc `HEAD` tới tên miền và địa chỉ IP do chính nhóm sở hữu ở `Case Study 2` |
| **Kỹ thuật ngoài phạm vi** | `nmap`, `masscan`, `nuclei`, `hydra`, `sqlmap` | Không sử dụng lên máy chủ bên ngoài hoặc dải IP lân cận của nhà cung cấp đám mây |

### 2.2. Danh mục thông tin cần che trước khi lưu trữ

Trước khi đưa ảnh chụp màn hình hoặc tệp đầu ra vào thư mục `data/`, người thực hiện kiểm tra và che `05` nhóm thông tin sau:
1. Địa chỉ email đăng nhập cá nhân, số điện thoại và mã khách hàng trên `tenten.vn`, `ProtonMail`, `Pastebin`, `GitHub`.
2. Chi tiết thanh toán, số thẻ và hóa đơn mua tên miền hoặc thuê Cloud VM.
3. Khóa `API` bí mật (`VT_API_KEY`, `Shodan API Key`, `DuckDNS Token`), mật khẩu và `SSH private key`.
4. Địa chỉ IP thật của máy Host Windows 11 hoặc thông tin mạng nội bộ cá nhân.
5. Tên tài khoản hệ điều hành cá nhân xuất hiện trên đường dẫn thư mục.

## 3. Hồ sơ phạm vi và cam kết riêng cho từng Case Study

### 3.1. Case Study 1 — Điều tra rò rỉ dữ liệu giả lập

**Bảng 3:** Hồ sơ phạm vi và cam kết cho Case Study 1.

| Hạng mục | Quy định áp dụng cho `Case Study 1` |
| :--- | :--- |
| **Tài sản trong phạm vi** | Hộp thư `osintlab123@protonmail.com`, tài khoản `osinlab353` trên Pastebin, GitHub Gist lab, tên miền `osint-lab.duckdns.org` và `DNS Canarytoken` |
| **Công cụ được phép** | `dig`, `git`, `gitleaks`, `scan_lab.py` (DuckDuckGo), `sherlock`, `Canarytokens Portal` |
| **Hành vi ngoài phạm vi** | Không thử đăng nhập hoặc kiểm tra mật khẩu trên `42` tài khoản trùng tên ngoài lab do `Sherlock` trả về; không đưa khóa thật vào tệp `.env` mồi |
| **Thu hồi sau thực nghiệm** | Sau khi đóng gói `evidence.sha256`, vô hiệu hóa `DNS Canarytoken` và lưu bản sao chưa che riêng tại `_local/raw_unredacted/` |

### 3.2. Case Study 2 — Đánh giá bề mặt tấn công bên ngoài (`External Attack Surface`)

**Bảng 4:** Hồ sơ phạm vi và cam kết cho Case Study 2.

| Hạng mục | Quy định áp dụng cho `Case Study 2` |
| :--- | :--- |
| **Tài sản trong phạm vi** | Tên miền tự sở hữu `osint-lab-cs2.tech` đăng ký tại `tenten.vn` và Cloud VM `203.0.113.10` mở `04` `port` gồm `22`, `80`, `443`, `8080` |
| **Công cụ được phép** | `subfinder`, `amass -passive`, `crt.sh`, `dig`, `whois`, `httpx-toolkit`, `curl`, `URLScan`, `BuiltWith`, `shodan`, `exiftool` |
| **Hành vi ngoài phạm vi** | Không quét lan sang các IP khác cùng subnet trên AWS hoặc GCP; không nhúng tên thật hoặc tọa độ địa lý thật vào `company_profile.pdf` |
| **Thu hồi sau thực nghiệm** | Tắt Cloud VM và đóng `port` thử nghiệm `8080` sau khi hoàn tất thu thập và đối chiếu `Shodan` |

### 3.3. Case Study 3 — Giám sát phát hiện chiến dịch `phishing`

**Bảng 5:** Hồ sơ phạm vi và cam kết cho Case Study 3.

| Hạng mục | Quy định áp dụng cho `Case Study 3` |
| :--- | :--- |
| **Tài sản trong phạm vi** | Dữ liệu công khai xoay quanh thương hiệu mục tiêu `paypal.com` trên `dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish`, `Phishing.Database`, `VirusTotal`, `whois`, `dig`, `ipinfo.io`, `ipwho.is`, `Shodan InternetDB`, `RDAP` |
| **Công cụ được phép** | Toàn bộ công cụ truy vấn thụ động nêu trên và kịch bản `phishing_monitor.py` |
| **Hành vi ngoài phạm vi** | Không tự dựng trang giả mạo; không truy cập trực tiếp URL nghi ngờ bằng trình duyệt thường mà chỉ xem qua sandbox `urlscan.io`; không quét chủ động IP bên ngoài |
| **Thu hồi sau thực nghiệm** | Đóng phiên terminal chứa biến môi trường `VT_API_KEY`, khôi phục `Container CS3` và máy ảo về snapshot `clean-baseline` |

## 4. Phân cấp sự cố, dừng khẩn cấp và kênh báo cáo

Quy trình phân cấp sự cố và xử lý khẩn cấp trong quá trình thực nghiệm được minh họa trên Hình 1.

```mermaid
flowchart TD
    E0["Phát hiện bất thường khi chạy thực nghiệm"] --> E1{"Phân loại cấp độ sự cố"}
    E1 -->|"Cấp 1: Lỗi API 429 hoặc timeout"| A1["Tạm dừng 16–60 giây, đổi nguồn hoặc ghi log phiên"]
    E1 -->|"Cấp 2: Lệch phạm vi hoặc lộ thông tin cá nhân"| A2["Dừng tiến trình, ngắt mạng Kali VM và báo GVHD trong 30 phút"]
    E1 -->|"Cấp 3: Cloud VM CS2 có truy cập bất thường"| A3["Đóng tường lửa, thu hồi VM và báo GVHD trong 2 giờ"]
```

**Hình 1:** Lưu đồ phân cấp sự cố và quy trình xử lý khẩn cấp trong quá trình thực nghiệm.

Lưu đồ trên Hình 1 phân tách ba mức phản ứng tương ứng với mức độ rủi ro kỹ thuật và pháp lý, bảo đảm mọi sự cố vượt phạm vi hoặc nghi ngờ rò rỉ thông tin đều được ngắt kết nối ngay lập tức và báo cáo kịp thời.

**Bảng 6:** Chi tiết phân cấp sự cố, thời hạn báo cáo và đầu mối xử lý.

| Cấp độ | Tình huống điển hình | Thời hạn báo cáo | Đầu mối tiếp nhận và xử lý |
| :--- | :--- | :--- | :--- |
| **Cấp 1** | Máy chủ `crt.sh` trả lỗi `502` hoặc `VirusTotal` báo `429` | Ghi vào `log` phiên | Tăng thời gian chờ `sleep`, không gửi lặp liên tục |
| **Cấp 2** | Phát hiện lệnh chạy ngoài danh sách trong phạm vi hoặc ảnh chứa thông tin cá nhân chưa che | `<= 30 phút` | Dừng công cụ, ngắt mạng Kali VM, báo nhóm trưởng và giảng viên hướng dẫn |
| **Cấp 3** | Phát hiện truy cập lạ hoặc khai thác nhắm vào Cloud VM `Case Study 2` | `<= 2 giờ` | Đóng kết nối `Inbound TCP` trên tường lửa, tắt VM và lưu `log` |

## 5. Bảng kiểm trước phiên và xác nhận cam kết

### 5.1. Bảng kiểm trước mỗi phiên chạy lab

**Bảng 7:** Danh mục kiểm tra an toàn bắt buộc trước mỗi phiên chạy lab.

| STT | Hạng mục kiểm tra trước khi thực thi | Xác nhận |
| :--- | :--- | :--- |
| `01` | Máy Host đã bật Proton VPN giao thức `WireGuard` và kích hoạt `Kill Switch` | `[x]` |
| `02` | Whonix Gateway và Kali Linux VM đã khôi phục về snapshot `clean-baseline` | `[x]` |
| `03` | Trình duyệt Firefox ESR sử dụng đúng `Container` riêng cho Case Study và đã tắt WebRTC | `[x]` |
| `04` | Đồng hồ ghi `log` sử dụng chuẩn `UTC` qua lệnh `date -u` | `[x]` |
| `05` | Hồ sơ phạm vi tại mục `3` của Case Study tương ứng đã được kiểm tra và khớp mục tiêu | `[x]` |
| `06` | Không lưu cứng khóa `API` trong mã nguồn; đã chuẩn bị lệnh `sha256sum` đóng gói cuối phiên | `[x]` |

### 5.2. Xác nhận cam kết thực hiện theo từng Case Study

Nhóm sinh viên gồm `Nguyễn Phan Hùng Linh`, `Đỗ Duy Đông`, `Lương Văn Dũng` và `Trần Hữu Nghĩa` cam kết tuân thủ quy định về phạm vi, đạo đức nghiên cứu và bảo mật thông tin nêu trên trong suốt quá trình thực hiện dự án tốt nghiệp:

**Bảng 8:** Xác nhận trách nhiệm thực hiện theo từng Case Study.

| Case Study | Thành viên phụ trách chính | Thời gian thực hiện (`UTC`) | Bằng chứng sở hữu hoặc phạm vi | Trạng thái xác nhận |
| :--- | :--- | :--- | :--- | :--- |
| **Case Study 1** | `Nguyễn Phan Hùng Linh`, `Lương Văn Dũng` | `2026-11-01` đến `2026-11-11` | Tài khoản lab và tên miền `DuckDNS` riêng | `Đã xác nhận` (`ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân`) |
| **Case Study 2** | `Đỗ Duy Đông`, `Trần Hữu Nghĩa` | `Ngày D` đến `Ngày D+7` | Tên miền tại `tenten.vn` và Cloud VM đã che thanh toán | `Đã xác nhận` (`ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân`) |
| **Case Study 3** | `Đỗ Duy Đông`, `Nguyễn Phan Hùng Linh` | `Ngày D` đến `Ngày D+3` | Phạm vi thu thập thụ động theo mục `3.3` | `Đã xác nhận` (`ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân`) |
