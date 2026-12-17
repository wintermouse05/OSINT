# Biểu mẫu báo cáo điều tra và đánh giá OSINT

## 1. Thông tin hồ sơ

Thông tin định danh hồ sơ và phạm vi phân loại cho Case Study 3 được ghi nhận tại Bảng 1.

**Bảng 1:** Thông tin định danh và phân loại hồ sơ báo cáo OSINT.

| Trường thông tin | Nội dung |
| :--- | :--- |
| Mã báo cáo | `OSINT-RPT-2026-CS3` |
| Đơn vị mục tiêu | Thương hiệu mục tiêu giả lập `paypal.com` |
| Phiên bản | `v2.0` |
| Người lập | `Đỗ Duy Đông`, `Nguyễn Phan Hùng Linh` |
| Người rà soát | `ThS. Đỗ Hoàng Cường`, `ThS. Huỳnh Thụy Bảo Trân` |
| Mốc chốt dữ liệu (`UTC`) | `2026-12-15T19:48:20Z` |
| Phân loại chia sẻ (`TLP`) | `TLP:AMBER` |
| Tham chiếu `ROE` | `deliverables/pham-vi-roe/roe-va-pham-vi.md` |

## 2. Tóm tắt kết quả

Phần tóm tắt nêu kết quả tổng hợp từ hai chu kỳ thu thập đối chứng `T1`, `T2` và mức độ rủi ro chung tại Bảng 2.

- **Bối cảnh và mục tiêu:** Theo dõi thụ động các tên miền giả mạo thương hiệu `paypal.com`, phân tích hạ tầng lưu trữ `5` lớp và kiểm chứng cơ chế cảnh báo sớm khử trùng lặp qua phiên `T1` (`18:19:48Z`) và `T2` (`18:23:24Z`).
- **Kết quả chính:** Tổng hợp `3.008` ứng viên, phát sinh `1.260` cảnh báo vượt ngưỡng tại `T1` (`826` mạo danh `subdomain`, `68` lạm dụng PaaS, `366` `typosquatting`/chuyển hướng) và `0` cảnh báo mới tại `T2`; kiểm chứng `30` mẫu xác nhận `08` `True Positive`, `01` tên miền đang hoạt động bị gắn cờ `Malicious` (`paypal-support-portal.com`), `05` `False Positive` thuộc nhóm `MarkMonitor Inc.` và `17` `Needs Review`, đạt `Precision = 61,54%` và `FPR = 38,46%`.
- **Tác động trọng yếu:** Các tên miền đang hoạt động như `paypal-support-portal.com` chuyển hướng nhiều chặng qua `Cloudflare` tới trang thu thập thông tin xác thực, trong khi `paypalrecovery.com` và `paypal-secure-login-authentication.loophole.site` đặt trên máy chủ VPS riêng.
- **Hành động ưu tiên:** Bổ sung `05` tên miền phòng vệ của `MarkMonitor Inc.` vào tập loại trừ, duy trì lịch chạy `cs3_step1_collect.sh` theo chu kỳ `15–30` phút và gửi yêu cầu gỡ bỏ tới `Wild West Domains, LLC` cùng `Cloudflare, Inc.`.

**Bảng 2:** Tổng hợp mức độ rủi ro và số lượng phát hiện theo cấp độ.

| Mức độ rủi ro tổng thể | Phát hiện mức cao | Phát hiện mức trung bình | Phát hiện mức thấp |
| :--- | :---: | :---: | :---: |
| `cao` | `02` | `01` | `01` |

## 3. Phạm vi, phương pháp và công cụ thu thập

### 3.1. Câu hỏi điều tra và phạm vi

Phạm vi tài sản, câu hỏi điều tra và điều kiện môi trường được tổng hợp tại Bảng 3.

**Bảng 3:** Câu hỏi điều tra và giới hạn phạm vi thực hiện.

| Hạng mục | Nội dung |
| :--- | :--- |
| Câu hỏi điều tra | Mô hình phễu `3` tầng kết hợp chấm điểm hai lớp và phân tích hạ tầng `5` lớp có khử trùng lặp cảnh báo và tách bạch được hạ tầng kẻ tấn công với `CDN/WAF` không? |
| Tài sản trong phạm vi | Dữ liệu công khai liên quan từ khóa `paypal` trên `dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish`, `Phishing.Database`, `VirusTotal`, `ipinfo.io`, `ipwho.is`, `Shodan InternetDB`, `RDAP` |
| Hành vi ngoài phạm vi | Không tự dựng trang lừa đảo; không quét chủ động `nmap`, `nuclei`, `gobuster` vào IP bên ngoài; không mở URL ngoài `Container CS3` |
| Môi trường thực thi | Windows 11 với Proton VPN, Whonix Gateway (`TorExit=45.66.35.20`), Kali Linux VM (`clean-baseline`), đồng bộ `UTC` |

### 3.2. Danh mục công cụ sử dụng

Các công cụ đã sử dụng, giới hạn kỹ thuật và tệp đầu ra tương ứng được liệt kê tại Bảng 4.

**Bảng 4:** Danh mục công cụ thu thập, xác minh và tệp đầu ra.

| Công cụ | Phiên bản | Mục đích | Giới hạn kỹ thuật | Tệp đầu ra |
| :--- | :--- | :--- | :--- | :--- |
| `dnstwist`, `crt.sh`, `OpenPhish`, `Phishing.Database` | Chuẩn Kali / API | Thu thập ứng viên thụ động | `crt.sh` gặp `HTTP 429` trên vòng lặp mục tiêu; `PhishTank` trả `HTTP 403` | `raw/dnstwist_paypal.json`, `raw/crtsh_paypal.json`, `raw/phishing_db_active.txt` |
| `phishing_monitor.py` | Script nhóm `v2` | Chuẩn hóa `IDNA/NFKC`, chấm điểm hai lớp và lọc trùng | Đọc từ điển `60` từ, loại trừ `23` miền PayPal chính thức | `alerts/candidates_scored.json`, `alerts/alerts_all.json`, `alerts/sample_12_domains.txt` |
| `VirusTotal`, `urlscan.io` | API v3 / Sandbox | Kiểm chứng `30` mẫu và xuất tổng hợp | `VirusTotal` miễn phí giới hạn `4` yêu cầu/phút (`sleep 16`) | `enriched/vt_checks.json`, `enriched/evaluation_summary.json` |
| `infra_analyzer.py` | Script nhóm `v2` | Phân tích hạ tầng `5` lớp và gom cụm | `dig` `25s`, `HTTP` `30s`, `RDAP` `40s`; IP sau `CDN/WAF` ẩn IP nguồn | `enriched/infra_pivot.txt`, `enriched/infra_report.json` |

## 4. Chi tiết phát hiện, sơ đồ liên kết và tác động

### 4.1. Sơ đồ liên kết thực thể

Mối quan hệ giữa thương hiệu mục tiêu, các tên miền phát hiện và hạ tầng lưu trữ được minh họa trên Hình 1 và chi tiết tại `so-do-pivot.md`.

```mermaid
flowchart TD
    Root["paypal.com"] -->|"OpenPhish và urlscan.io [EV-02, EV-03]"| NodeA["paypal-support-portal.com (LIVE_REVIEW)"]
    Root -->|"dnstwist và VirusTotal 9 [EV-03]"| NodeB["paypalrecovery.com (TP_LIVE)"]
    Root -.->|"dnstwist và RDAP MarkMonitor [EV-03, EV-04]"| NodeC["Cụm 4 miền MarkMonitor (99.83.176.46)"]
    NodeA -->|"dig A và ipinfo [EV-04]"| InfraA["104.21.73.177 (Cloudflare CDN)"]
    NodeB -->|"dig A và ipinfo [EV-04]"| InfraB["159.100.17.236 (UltaHost VPS)"]
```

**Hình 1:** Sơ đồ liên kết thực thể và trạng thái kiểm chứng bằng chứng trong Case Study 3.

### 4.2. Bảng phát hiện chi tiết

Chi tiết từng phát hiện kèm mức độ rủi ro và `Admiralty Code` được trình bày tại Bảng 5.

**Bảng 5:** Chi tiết các phát hiện, bằng chứng đối chiếu và giới hạn suy luận.

| Mã phát hiện | Quan sát thực tế | Bằng chứng đối chiếu | Mức rủi ro | `Admiralty Code` | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `F-01` | Phát hiện `08` tên miền `True Positive` giả mạo `PayPal` trên `30` mẫu đối chứng | `vt_checks.json`, `03a-virustotal-checks.png` | `cao` | `A1` | `07/08` tên miền đã ở trạng thái `DEAD_NXDOMAIN` |
| `F-02` | `paypal-support-portal.com` chuyển hướng chuỗi `301/303` qua `Cloudflare` và bị gắn cờ `Malicious` | `03b-urlscan-sandbox.png`, `infra_report.json` | `cao` | `A1` | IP đích nằm sau `CDN/WAF` nên chưa lộ máy chủ nguồn |
| `F-03` | `paypalrecovery.com` (`159.100.17.236`) và `loophole.site` (`138.201.126.72`) đặt trên `VPS` riêng | `04-infra-pivot.png`, `infra_pivot.txt` | `trung bình` | `A2` | Tên miền `loophole.site` là dịch vụ hầm nối dùng chung |
| `F-04` | Cụm `04` tên miền trỏ `99.83.176.46` là tên miền phòng vệ do `MarkMonitor Inc.` quản lý | `evaluation_summary.json`, `infra_report.json` | `thấp` | `A1` | Cần bổ sung vào tập loại trừ để hạ `False Positive Rate` |

### 4.3. Đánh giá tác động nghiệp vụ

Tác động tiềm ẩn đối với tổ chức mục tiêu được phân tích tại Bảng 6.

**Bảng 6:** Đánh giá tác động nghiệp vụ theo bốn khía cạnh.

| Khía cạnh | Đánh giá tác động |
| :--- | :--- |
| Tính bí mật | Nguy cơ đánh cắp thông tin đăng nhập, thẻ thanh toán và mã OTP của khách hàng |
| Tính toàn vẹn và sẵn sàng | Nguy cơ lạm dụng tài khoản bị chiếm đoạt để thực hiện giao dịch trái phép |
| Tài chính | Tăng chi phí xử lý tranh chấp giao dịch và chi phí điều tra, yêu cầu gỡ bỏ |
| Uy tín thương hiệu | Suy giảm lòng tin của khách hàng đối với tên miền chính thức `paypal.com` |

## 5. Chỉ số định lượng và hạn chế

### 5.1. Bảng chỉ số đo lường

Các chỉ số định lượng thu thập và xác minh trên phiên `2026-12-15T18-23-24Z` được ghi nhận tại Bảng 7.

**Bảng 7:** Chỉ số định lượng đánh giá hiệu quả điều tra.

| Chỉ số | Tử số / Mẫu số | Kết quả |
| :--- | :--- | :--- |
| Độ chính xác kiểm chứng | `08` `True Positive` / `13` mẫu xác định kết luận | `61,54%` |
| Tỷ lệ cảnh báo giả | `05` `False Positive` / `13` mẫu xác định kết luận | `38,46%` |
| Tỷ lệ cảnh báo mới chu kỳ `T2` | `0` cảnh báo mới / `1.260` cảnh báo tại `T1` | `0%` |

### 5.2. Hạn chế và kết quả âm

- Giới hạn `VirusTotal` miễn phí (`4` yêu cầu/phút, `500` yêu cầu/ngày) buộc tập kiểm chứng giới hạn ở `30` mẫu; bước phân tích hạ tầng mở rộng lên `50` mục tiêu thay vì toàn bộ `1.260` cảnh báo để tránh `3–5` giờ chờ timeout `dig`/`HTTP` cho `~80–85%` miền đã chết và tránh kích hoạt `HTTP 429` từ `ipinfo.io` cùng `RDAP` qua nút thoát Tor.
- Truy vấn mục tiêu trên `crt.sh` gặp `HTTP 429` qua nút thoát Tor nên vòng lặp từ khóa mục tiêu phải dừng sớm; `urlscan.io` trả `SKIP` ở bước thu thập tự động và `PhishTank` trả `HTTP 403`.
- Tên miền `TP_LIVE` duy nhất là `paypalrecovery.com` còn bản ghi DNS `159.100.17.236` nhưng cổng web `80/443` ngừng phản hồi (`UNREACHABLE`); độ trễ `4.386,47` giờ của `paypal-support-portal.com` là tuổi URL cũ lưu trong `OpenPhish`.

## 6. Khuyến nghị khắc phục và kết luận

Các biện pháp xử lý, đơn vị phụ trách và thời hạn `SLA` được tổng hợp tại Bảng 8.

**Bảng 8:** Kế hoạch khuyến nghị khắc phục và thời hạn `SLA`.

| Mã phát hiện | Hành động khắc phục | Bộ phận phụ trách | Mức ưu tiên | Thời hạn `SLA` |
| :--- | :--- | :--- | :--- | :--- |
| `F-01`, `F-02` | Chặn tên miền độc hại tại proxy/email gateway và gửi hồ sơ gỡ bỏ tới `Cloudflare, Inc.`, `Wild West Domains, LLC` | Đội An toàn thông tin | `khẩn cấp` | `<= 2 giờ` |
| `F-03`, `F-04` | Bổ sung nhóm miền `MarkMonitor Inc.` vào tập loại trừ và duy trì quét chu kỳ `15–30` phút | Đội Vận hành SOC | `cao` | `<= 24 giờ` |

**Kết luận:** Hệ thống phễu `3` tầng đã thu thập `3.008` ứng viên, khử trùng lặp `1.260` cảnh báo qua hai phiên `T1` và `T2`, xác minh `08` tên miền `True Positive` cùng `01` trang giả mạo đang hoạt động chuyển hướng (`paypal-support-portal.com`), nhận diện `03` mô hình chiến dịch tấn công và phân tách rõ hạ tầng `VPS` độc lập với cụm `CDN/WAF` phòng vệ của `MarkMonitor Inc.`.

## 7. Phụ lục bằng chứng

### 7.1. Danh mục bằng chứng

Toàn bộ tệp bằng chứng chính và ảnh chụp đối chiếu được kê khai tại Bảng 9 theo mã băm trong `manifest.sha256`.

**Bảng 9:** Danh mục tệp bằng chứng và mã băm toàn vẹn `SHA-256`.

| Mã bằng chứng | Đường dẫn tệp | Thời điểm (`UTC`) | `Hash SHA-256` | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `EV-01` | `data/cs3/assets/01-cs3-monitor-setup.png`, `logs/collection.log` | `2026-12-15T18:23:24Z` | `ea0e7e720669267771a67e64a735bca52e1c9dd566100f2694c0690bcf586c7d` | Thiết lập và log thu thập |
| `EV-02` | `data/cs3/assets/02-candidates-collection.png`, `raw/phishing_db_active.txt` | `2026-12-15T18:28:24Z` | `3e9ed4421128e8e39a69e809ac48e3bbf6451b0b908c22248ff8b1f7cb7bfc25` | Dữ liệu thu thập đa nguồn |
| `EV-03` | `data/cs3/assets/03a-virustotal-checks.png`, `enriched/evaluation_summary.json` | `2026-12-15T19:48:20Z` | `2d1de8490b3655d85a7f9398b62a71c26b93fe5b15841faa00a80909b0abc677` | Kiểm chứng `30` mẫu đối chứng |
| `EV-04` | `data/cs3/assets/04-infra-pivot.png`, `enriched/infra_report.json` | `2026-12-15T19:13:10Z` | `1856e621e24d1943d5309cd13725dee097fa05c0934a0363014963026c4ebb93` | Phân tích hạ tầng `5` lớp và gom cụm |
| `EV-05` | `data/cs3/assets/05-early-warning-alerts.png`, `alerts/alerts_all.json` | `2026-12-15T18:28:24Z` | `22c2755df436d4304c94d268c4a23853610a391e412fe7bf141d6561e5cc22c0` | Danh sách `1.260` cảnh báo sớm |

### 7.2. Bảng kiểm trước phát hành

Các điều kiện kiểm tra trước khi phát hành báo cáo được đối chiếu tại Bảng 10.

**Bảng 10:** Bảng kiểm hoàn thiện hồ sơ trước phát hành.

| STT | Hạng mục kiểm tra | Trạng thái |
| :--- | :--- | :---: |
| `01` | Đã che thông tin cá nhân, khóa bí mật và thông tin thanh toán trên ảnh và bảng | `[x]` |
| `02` | Toàn bộ dấu thời gian thống nhất theo múi giờ `UTC` | `[x]` |
| `03` | Mỗi phát hiện đều gắn mã bằng chứng, `Admiralty Code` và giới hạn suy luận | `[x]` |
| `04` | Danh sách `hash SHA-256` khớp với gói lưu trữ `manifest.sha256` và gói `.tar.gz` | `[x]` |
