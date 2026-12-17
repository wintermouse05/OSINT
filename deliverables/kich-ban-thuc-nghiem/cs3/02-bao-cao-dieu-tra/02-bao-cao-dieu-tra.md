# Case Study 3: Báo cáo phát hiện, phân tích hạ tầng và cảnh báo sớm phishing

## 1. Tóm tắt kết quả

Thực nghiệm Case Study 3 được triển khai theo phương thức thu thập thụ động trên dữ liệu công khai để giám sát các tên miền giả mạo thương hiệu `paypal.com` qua hai chu kỳ đối chứng `T1` (`2026-12-15T18:19:48Z`) và `T2` (`2026-12-15T18:23:24Z`). Sau khi loại trừ `23` tên miền chính thức, hệ thống hợp nhất được `3.008` ứng viên từ `dnstwist`, `crt.sh`, `OpenPhish` và `Phishing.Database`, phát sinh `1.260` cảnh báo vượt ngưỡng `Risk Score >= 60` tại phiên `T1` (`1.259` mức `CRITICAL`, `01` mức `HIGH`) và ghi nhận `0` cảnh báo mới tại phiên `T2` nhờ cơ chế khử trùng lặp trạng thái. Trên tập `30` mẫu đối chứng kiểm tra qua `VirusTotal v3`, `urlscan.io` và thăm dò trạng thái HTTP, kết quả xác nhận `08` tên miền `True Positive` (`01` `TP_LIVE`, `07` `TP_DEAD`), `05` tên miền `False Positive` thuộc nhóm phòng vệ thương hiệu `MarkMonitor` (`FP_MARKMONITOR`) và `17` tên miền `Needs Review` (`01` `LIVE_REVIEW`, `16` `DEAD_NO_WEB`), đạt `Precision = 61,54%` và `False Positive Rate = 38,46%`. Phân tích hạ tầng thụ động `5` lớp trên `50` mục tiêu phát hiện `08` tên miền đang phân giải `IPv4`, bóc tách `01` cụm dùng chung `IPv4` `99.83.176.46` (`AS16509 Amazon.com, Inc.`) cùng `02` máy chủ `Dedicated/VPS Origin` tại `AS214036 UltaHost Inc` và `AS24940 Hetzner Online GmbH`.

## 2. Quy trình thực thi, công cụ và kết quả thu thập

### 2.1. Môi trường thực thi, danh mục công cụ và dòng thời gian

Quá trình thu thập thụ động, kiểm chứng sandbox và phân tích hạ tầng được vận hành trong môi trường cô lập theo cấu hình tại Bảng 1.

**Bảng 1:** Cấu hình môi trường phòng lab cô lập khi điều tra Case Study 3.

| Thành phần môi trường | Cấu hình vận hành | Mục đích cô lập |
| :--- | :--- | :--- |
| Máy Host | Windows 11, Proton VPN giao thức `WireGuard` bật `Kill Switch` | Ẩn địa chỉ IP thật ở lớp mạng ngoài |
| Cổng định tuyến | Whonix Gateway CLI, `1280 MB RAM`, `1 vCPU` | Định tuyến toàn bộ lưu lượng qua Tor (`TorExit=45.66.35.20`) |
| Máy trạm thực thi | Kali Linux VM, `3584 MB RAM`, `2 vCPU`, `Internal Network: Whonix` | Chạy bộ kịch bản thu thập, chấm điểm và phân tích hạ tầng |
| Trạng thái và trình duyệt | Snapshot `clean-baseline`; Firefox ESR dùng `Container CS3`, tắt WebRTC | Xem sandbox `urlscan.io` tách biệt cookie và phiên mạng |

Danh mục công cụ và kịch bản sử dụng trong Case Study 3 được tổng hợp tại Bảng 2.

**Bảng 2:** Bộ công cụ thu thập, kiểm chứng, thời điểm thực thi và đầu ra lưu trữ trong Case Study 3.

| Công cụ / Kịch bản | Thời điểm (`UTC`) | Chức năng chính | Đầu ra lưu trữ | Ghi chú thực thi |
| :--- | :--- | :--- | :--- | :--- |
| `dnstwist` | `18:19:48Z` – `18:28:24Z` | Sinh biến thể gõ nhầm và ghép từ điển của `paypal.com` | `raw/dnstwist_paypal.json`, `raw/dnstwist_dict.json` | Dùng cache `TTL 24 giờ` cho fuzzing |
| `crt.sh` | `18:19:48Z` – `18:28:24Z` | Truy vấn `CT log` của `SSL/TLS certificate` còn hiệu lực | `raw/crtsh_paypal.json`, `raw/crtsh_targeted.json` | Giới hạn `HTTP 429` trên vòng lặp mục tiêu |
| `OpenPhish`, `Phishing.Database` | `18:19:48Z` – `18:28:24Z` | Thu thập danh sách URL lừa đảo công khai | `raw/openphish_all.txt`, `raw/phishing_db_active.txt` | Lọc khớp trên toàn bộ đường dẫn URL |
| `phishing_monitor.py` | `18:23:04Z` và `18:28:24Z` | Chuẩn hóa `IDNA/NFKC`, chấm điểm hai lớp và lọc trùng | `alerts/candidates_scored.json`, `alerts/alerts_all.json` | Trích `30` mẫu đối chứng sang `sample_12_domains.txt` |
| `VirusTotal v3`, `urlscan.io` | `18:28:51Z` – `19:13:10Z` | Kiểm chứng `30` mẫu và tổng hợp `evaluation_summary.json` | `enriched/vt_checks.json`, `enriched/urlscan_12_checks.json` | Tuân thủ `sleep 16` cho `VirusTotal` |
| `infra_analyzer.py` | `19:13:10Z` | Phân tích hạ tầng thụ động `5` lớp trên `50` mục tiêu và gom cụm | `enriched/infra_pivot.txt`, `enriched/infra_report.json` | Dùng `dig`, `ipinfo.io`, `ipwho.is`, `Shodan InternetDB`, `RDAP` |
| `sha256sum` và `tar` | `19:48:20Z` | Tạo `hash SHA-256` và đóng gói bằng chứng theo phiên | `manifest.sha256`, `case-03-...-evidence.tar.gz` | Khóa toàn vẹn `26` tệp kết quả trong phiên |

Dòng thời gian thực thi thu thập và kiểm chứng theo chuẩn `UTC` được ghi nhận tại Bảng 3.

**Bảng 3:** Nhật trình thực hiện thu thập và kiểm chứng Case Study 3 theo chuẩn UTC.

| Phiên chạy (`UTC`) | Hoạt động thực hiện | Tệp bằng chứng |
| :--- | :--- | :--- |
| `2026-12-15T18:19:48Z` – `18:23:04Z` | Phiên `T1`: chạy `cs3_step1_collect.sh` với `RESET_STATE=1` (`Elapsed: 214s`) | `collection.log`, `monitor.log`, `alerts_all.json` |
| `2026-12-15T18:23:24Z` – `18:28:24Z` | Phiên `T2`: chạy `cs3_step1_collect.sh` giữ nguyên `seen_alerts.json` (`Elapsed: 309s`) | `02-candidates-collection.png`, `05-early-warning-alerts.png` |
| `2026-12-15T18:28:51Z` – `19:48:20Z` | Chạy `cs3_step2_verify.sh`: kiểm chứng `30` mẫu, phân tích `50` mục tiêu và đóng gói (`Elapsed: 4772s`) | `03a-virustotal-checks.png`, `03b-urlscan-sandbox.png`, `04-infra-pivot.png`, `manifest.sha256` |

### 2.2. Kết quả và phân tích theo từng giai đoạn

#### 2.2.1. Thu thập đa nguồn, chấm điểm và đối chứng khử trùng lặp `T1` sang `T2`

Kịch bản `cs3_step1_collect.sh` được thực thi hai lần liên tiếp để vừa thu thập dữ liệu thô, vừa kiểm chứng cơ chế khử trùng lặp cảnh báo:

```bash
RESET_STATE=1 bash cs3_step1_collect.sh
bash cs3_step1_collect.sh
```

Thống kê khối lượng dữ liệu thô thu thập từ các nguồn và đóng góp sau bước hợp nhất được trình bày tại Bảng 4.

**Bảng 4:** Thống kê bản ghi thô và trạng thái phản hồi từ các nguồn thu thập.

| Nguồn thu thập | Trạng thái HTTP / Cache | Số bản ghi thô | Ghi chú kỹ thuật |
| :--- | :--- | :---: | :--- |
| `dnstwist` (`fuzzing`) | `CACHE HIT` (`age=197m`) | `1.369` | Phát hiện tên miền biến thể ký tự đã đăng ký DNS |
| `dnstwist` (`dictionary`) | `CACHE HIT` | `240` | Sinh từ `60` từ khóa dụ dỗ chuẩn hóa |
| `crt.sh` (tổng quát) | `HTTP 200` | `1.332` | Chứng chỉ còn hiệu lực; truy vấn mục tiêu dừng sớm do `HTTP 429` |
| `OpenPhish` | `HTTP 200` | `300` | Đóng góp `01` URL khớp trực tiếp thương hiệu (`paypal-support-portal.com`) |
| `Phishing.Database` | `HTTP 200` | `393.248` | Đóng góp `1.259` cảnh báo sau bước lọc toàn đường dẫn URL |
| `PhishTank` / `URLhaus` | `HTTP 403` / `HTTP 410` | `0` | `PhishTank` chặn truy cập ẩn danh; `URLhaus` ngừng đầu nối `text_online` |

Sau bước loại trừ `23` tên miền chính thức của PayPal, `phishing_monitor.py` ghi nhận tổng cộng `3.008` ứng viên, phân bổ thành `2.940` thực thể nhóm `attacker_domain` và `68` thực thể nhóm `abused_paas`, không có URL dùng địa chỉ `IPv4` trần (`IP_URLs=0`). Tại phiên `T1` (`2026-12-15T18:19:48Z`, hoàn tất chấm điểm lúc `18:23:04Z` sau `214` giây), hệ thống phát `1.260` cảnh báo vượt ngưỡng `Risk Score >= 60` (`1.259` mức `CRITICAL`, `01` mức `HIGH`), lưu toàn bộ vào `state/seen_alerts.json` và trích `30` mẫu đối chứng gồm `15` tên miền vượt ngưỡng cùng `15` tên miền dưới ngưỡng vào `alerts/sample_12_domains.txt`.

![Hình 2.1: Thống kê nguồn thu thập và danh sách 30 mẫu đối chứng trên Kali Linux](../../../../data/cs3/assets/02-candidates-collection.png)

**Hình 2.1:** Thống kê nguồn thu thập và danh sách `30` mẫu đối chứng trên Kali Linux.

Sau khoảng nghỉ `20` giây kể từ khi `T1` kết thúc, phiên `T2` khởi chạy lúc `2026-12-15T18:23:24Z` và hoàn tất chấm điểm lúc `18:28:24Z` sau `309` giây (cách nhau `3 phút 36 giây` giữa hai mốc khởi chạy và `5 phút 20 giây` giữa hai mốc hoàn tất). Kết quả `T2` vẫn quét đủ `3.008` ứng viên nhưng xuất `Alerts_New=0`, xác nhận cơ chế khử trùng lặp hoạt động ổn định. Riêng với trường hợp `paypal-support-portal.com`, khoảng cách giữa thời điểm phát hiện (`2026-12-15T18:23:24Z`) và mốc lưu trữ trên feed `OpenPhish` là `4.386,47` giờ do feed cộng đồng vẫn giữ lại các URL từ đợt phát tán trước, tách biệt với thời gian xử lý thực tế của kịch bản (`214–309` giây).

![Hình 2.2: Đầu ra cảnh báo sớm và trạng thái khử trùng lặp T1 sang T2](../../../../data/cs3/assets/05-early-warning-alerts.png)

**Hình 2.2:** Đầu ra cảnh báo sớm và trạng thái khử trùng lặp `T1` sang `T2`.

#### 2.2.2. Kiểm chứng độc hại và phân loại `30` mẫu đối chứng

Kịch bản `cs3_step2_verify.sh` thực hiện truy vấn `VirusTotal v3`, `urlscan.io` và thăm dò trạng thái HTTP trực tiếp trên tập `30` mẫu, đồng thời xuất báo cáo tổng hợp vào `enriched/evaluation_summary.json`. Kết quả phân loại `30` mẫu được tổng hợp tại Bảng 5.

**Bảng 5:** Kết quả kiểm chứng `30` mẫu đối chứng trên `VirusTotal v3`, `urlscan.io` và trạng thái HTTP.

| Nhóm nhãn | Số lượng | Đại diện tiêu biểu | `VirusTotal` | Trạng thái HTTP / IPv4 | Ghi chú phân loại |
| :--- | :---: | :--- | :---: | :--- | :--- |
| `TP_LIVE` | `01` | `paypalrecovery.com` | `9` | `UNREACHABLE` / `159.100.17.236` | Còn bản ghi `A` tại `UltaHost`, nhưng cổng web `80/443` ngừng phản hồi nên không tải được giao diện |
| `TP_DEAD` | `07` | `myaccountpaypal.com`, `paypal-recovery.com`, `confirmation-paypal.com` | `3–10` | `DEAD_NXDOMAIN` | Đã bị thu hồi hoặc gỡ bản ghi DNS |
| `FP_MARKMONITOR` | `05` | `paypal-profile.com`, `paypal-checkout.com`, `paypal-confirmation.com` | `0–3` | `HTTP 200` / `99.83.176.46` | Tên miền phòng vệ do `MarkMonitor Inc.` quản lý |
| `LIVE_REVIEW` | `01` | `paypal-support-portal.com` | `0` | `HTTP 303` / `104.21.73.177` | `OpenPhish` báo động; kiểm tra tay thấy `Malicious` |
| `DEAD_NO_WEB` | `16` | `account.paypal.com.accountverification.xyz`, `checkoutpaypal.com` | `0–2` | `DEAD_NXDOMAIN` | Chưa có bản ghi DNS hoặc đã ngừng hoạt động |

Trên `13` mẫu đã xác định kết luận (`08` `True Positive` và `05` `False Positive`), độ chính xác đạt `Precision = 8 / 13 = 61,54%` và tỷ lệ cảnh báo giả đạt `FPR = 5 / 13 = 38,46%`. Toàn bộ `05` trường hợp `False Positive` đều bắt nguồn từ các tên miền phòng vệ do `MarkMonitor Inc.` đăng ký cho PayPal nhưng nằm ngoài danh sách `23` tên miền chính thức ban đầu.

![Hình 2.3: Bảng tổng hợp kiểm chứng 30 mẫu đối chứng trong evaluation_summary.json](../../../../data/cs3/assets/03a-virustotal-checks.png)

**Hình 2.3:** Bảng tổng hợp kiểm chứng `30` mẫu đối chứng trong `enriched/evaluation_summary.json`.

Đối với trường hợp `LIVE_REVIEW` là `paypal-support-portal.com`, trong bước chạy tự động `VirusTotal` trả `0` và đầu nối `urlscan.io` trả `SKIP` nên hệ thống xếp vào hàng đợi cần rà soát. Khi điều tra viên kiểm tra thủ công kết quả quét lưu sẵn `01a27a76-bc42-750b-bf95-b08180f83f68` trên `urlscan.io`, ảnh chụp xác nhận Google Safe Browsing gắn cờ `Malicious`, chuỗi chuyển hướng đi từ `https://luffypiece.com/` (`HTTP 301`) qua `https://paypal-support-portal.com/` (`HTTP 303`) và `/login.php` (`HTTP 303`) tới `/login_up.php` qua `Cloudflare, Inc.` (`104.21.73.177`), trong khi giao diện đích tại thời điểm chụp hiển thị màn hình đăng nhập quản trị `Plesk Obsidian 18.0.81`.

![Hình 2.4: Toàn cảnh kết quả kiểm chứng gián tiếp paypal-support-portal trên urlscan.io](../../../../data/cs3/assets/03b-urlscan-sandbox.png)

**Hình 2.4:** Toàn cảnh kết quả kiểm chứng gián tiếp `paypal-support-portal.com` trên `urlscan.io`.

Để đối chiếu thêm trạng thái thực tế của liên kết chuyển hướng đích, điều tra viên mở đường dẫn trong tab cô lập `Firefox Container CS3` trên Kali Linux (Hình 2.5), xác nhận trang `/login_up.php` trả về giao diện đăng nhập `Plesk Obsidian 18.0.81` khớp với ảnh chụp sandbox của `urlscan.io`.

![Hình 2.5: Kiểm chứng giao diện đích của paypal-support-portal trong Firefox Container CS3](../../../../data/cs3/assets/03b-2-live-support-portal.png)

**Hình 2.5:** Kiểm chứng giao diện đích của `paypal-support-portal.com` trong `Firefox Container CS3`.

#### 2.2.3. Phân tích hạ tầng thụ động `5` lớp và gom cụm

Do `VirusTotal v3` bị giới hạn `4` yêu cầu/phút nên bước kiểm chứng chỉ lấy `30` mẫu (`Hình 2.3`). Sang bước phân tích hạ tầng, `infra_analyzer.py` mở rộng lên `PIVOT_LIMIT=50` mục tiêu trong `enriched/pivot_targets.txt` bằng cách giữ toàn bộ `30` mẫu đối chứng cộng thêm `20` tên miền gốc đa dạng từ `1.260` cảnh báo trong `alerts_all.json`. Hệ thống không chạy hết toàn bộ `1.260` cảnh báo vì khoảng `80–85%` miền từ `Phishing.Database` đã chuyển sang `DEAD_NXDOMAIN` (sẽ mất `3–5` giờ chờ timeout `dig`/`HTTP` qua Tor) và truy vấn dồn dập qua nút thoát Tor sẽ kích hoạt giới hạn `HTTP 429` của `ipinfo.io` cùng `RDAP`. Trong `50` mục tiêu, có `42` tên miền `DEAD_NXDOMAIN` và `08` tên miền đang phân giải bản ghi `A` (`06` miền thuộc tập `30` mẫu và `02` miền thuộc nhóm `20` miền mở rộng), tổng hợp tại Bảng 6.

**Bảng 6:** Chi tiết `08` tên miền phân giải `IPv4` trong phân tích hạ tầng `5` lớp (`06` miền từ `30` mẫu và `02` miền mở rộng).

| Tên miền | Nguồn chọn mẫu | `IPv4` | Trạng thái HTTP | Nhà cung cấp / ASN | Nhà đăng ký và tuổi miền |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `paypal-support-portal.com` | Tập `30` mẫu | `104.21.73.177` | `303` | `AS13335 Cloudflare, Inc.` (`CDN/WAF`) | `Cloudflare, Inc.` (`17` ngày) |
| `paypalrecovery.com` | Tập `30` mẫu | `159.100.17.236` | `UNREACHABLE` | `AS214036 UltaHost Inc` (`VPS`) | `Wild West Domains, LLC` (`468` ngày) |
| `paypal-profile.com`, `paypal-checkout.com`, `paypal-confirmation.com`, `paypalcheckout.com` | Tập `30` mẫu | `99.83.176.46` | `200` | `AS16509 Amazon.com, Inc.` (`CDN/WAF`) | `MarkMonitor Inc.` (`2.897–6.856` ngày) |
| `paypal-account.c1w.xyz` | Mở rộng (`alerts_all`) | `166.117.53.61` | `200` | `AS16509 Amazon.com, Inc.` (`CDN/WAF`) | Chưa trích xuất được RDAP |
| `paypal-secure-login-authentication.loophole.site` | Mở rộng (`alerts_all`) | `138.201.126.72` | `302` | `AS24940 Hetzner Online GmbH` (`VPS`) | Không tra cứu RDAP cho miền PaaS |

Kết quả gom cụm ở Lớp 5 ghi nhận `01` cụm `IPv4` (`99.83.176.46`) gồm `04` tên miền phòng vệ của `MarkMonitor Inc.` và `01` cụm `ASN` (`AS16509 Amazon.com, Inc.`) gồm `05` tên miền. Do `99.83.176.46` thuộc hạ tầng `CDN/WAF`, báo cáo giữ mức tin cậy `A2` và phân biệt rõ đây là hạ tầng phòng vệ thương hiệu chứ không phải máy chủ của kẻ tấn công.

![Hình 2.6: Bảng phân tích hạ tầng 5 lớp của 08 miền sống và kết quả gom cụm IP/ASN](../../../../data/cs3/assets/04-infra-pivot.png)

**Hình 2.6:** Bảng phân tích hạ tầng `5` lớp của `08` miền sống và kết quả gom cụm IP/ASN.

### 2.3. Đóng gói toàn vẹn bằng chứng

Toàn bộ `26` tệp dữ liệu trong phiên `2026-12-15T18-23-24Z` được băm kiểm tra bằng `sha256sum` vào `manifest.sha256` và nén thành gói lưu trữ `case-03-2026-12-15T18-23-24Z-evidence.tar.gz` có mã băm `954ad6e79dd197611a909ab5d9b915a0377e3827ad332749a21abb120259cc7f`.

## 3. Tổng hợp phân tích hạ tầng, đánh giá tác động và Admiralty Code

### 3.1. Sơ đồ pivot hạ tầng

Mối liên kết giữa thương hiệu mục tiêu, các nhóm tên miền phát hiện và hạ tầng lưu trữ được minh họa trên Hình 3.1.

```mermaid
flowchart TD
    Brand["paypal.com (Thương hiệu mục tiêu)"] -->|"OpenPhish và urlscan.io [EV-02, EV-03]"| L1["paypal-support-portal.com (LIVE_REVIEW)"]
    Brand -->|"dnstwist và VirusTotal 9 [EV-03]"| TP1["paypalrecovery.com (TP_LIVE)"]
    Brand -->|"Phishing.Database [EV-02]"| TP2["paypal-account.c1w.xyz (HTTP 200)"]
    Brand -->|"Phishing.Database [EV-02]"| TP3["paypal-secure-login-authentication.loophole.site (HTTP 302)"]
    Brand -.->|"dnstwist và RDAP MarkMonitor [EV-03, EV-04]"| FP1["Cụm 4 miền MarkMonitor (FP_MARKMONITOR)"]
    L1 -->|"dig A và ipinfo [EV-04]"| IP1["104.21.73.177 (Cloudflare CDN)"]
    TP1 -->|"dig A và ipinfo [EV-04]"| IP2["159.100.17.236 (UltaHost VPS)"]
    TP3 -->|"dig A và ipinfo [EV-04]"| IP3["138.201.126.72 (Hetzner VPS)"]
    FP1 -->|"IP Cluster [EV-04]"| IP4["99.83.176.46 (AS16509 Amazon)"]
```

**Hình 3.1:** Sơ đồ liên kết hạ tầng giữa các tên miền giám sát và máy chủ lưu trữ.

### 3.2. Tổng hợp chiến dịch và các trang giả mạo đã xác nhận

Từ `1.260` cảnh báo thu được trong `alerts/alerts_all.json`, kết quả `30` mẫu kiểm chứng và phân tích hạ tầng `50` mục tiêu, hệ thống xác định rõ `08` tên miền `True Positive` qua `VirusTotal` (`3–10` engine), `01` tên miền giả mạo đang hoạt động chuyển hướng (`paypal-support-portal.com`, được `OpenPhish` và `Google Safe Browsing` gắn cờ `Malicious`) cùng `03` mô hình chiến dịch tấn công chính tổng hợp tại Bảng 7.

**Bảng 7:** Tổng hợp các mô hình chiến dịch lừa đảo nhắm vào thương hiệu `paypal.com`.

| Nhóm chiến dịch | Quy mô trong `1.260` cảnh báo | Đại diện đã xác nhận | Hạ tầng và thủ đoạn đặc trưng |
| :--- | :---: | :--- | :--- |
| Mạo danh `subdomain` đa tầng | `826` cảnh báo (`65,6%`) | `account.paypal.com.accountverification.xyz`, `account.paypai.com.mpprestoreapp.xyz` | Đặt giả chuỗi `account.paypal.com` ở phần `subdomain` trên tên miền giá rẻ `.xyz` |
| Lạm dụng nền tảng PaaS miễn phí | `68` cảnh báo (`5,4%`) | `11infopaypal-update05.duckdns.org`, `bluering-web-shop-paypal.pages.dev` | Tận dụng `SSL/TLS` wildcard hợp lệ của `duckdns`, `pages.dev`, `vercel`, `000webhostapp` |
| `Typosquatting`, `VPS` riêng và chuyển hướng | `366` cảnh báo (`29,0%`) | `08` `TP` (`paypalrecovery.com` trên `159.100.17.236`) và `01` miền sống `paypal-support-portal.com` (`104.21.73.177`) | Dùng tên miền ghép từ khóa, hầm nối `loophole.site` (`Hetzner`) hoặc chuyển hướng `301/303` qua `Cloudflare` |

### 3.3. Bảng phát hiện và đánh giá Admiralty Code

Tổng hợp các phát hiện chính kèm bằng chứng đối chiếu, độ tin cậy `Admiralty Code` và giới hạn suy luận được trình bày tại Bảng 8.

**Bảng 8:** Tổng hợp phát hiện và đánh giá độ tin cậy `Admiralty Code`.

| Mã phát hiện | Quan sát thực tế | Bằng chứng đối chiếu | Mức rủi ro | `Admiralty Code` | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `F-01` | Phát hiện `08` tên miền `True Positive` giả mạo `PayPal` trên tập `30` mẫu | `vt_checks.json`, `evaluation_summary.json` | Cao | `A1` | `07/08` tên miền đã chuyển sang trạng thái `DEAD_NXDOMAIN` |
| `F-02` | `paypal-support-portal.com` chuyển hướng chuỗi `301/303` qua `Cloudflare` và bị Google Safe Browsing gắn cờ `Malicious` | `03b-urlscan-sandbox.png`, `infra_report.json` | Cao | `A1` | IP đích ẩn sau `CDN/WAF` nên chưa lộ IP máy chủ nguồn |
| `F-03` | `02` tên miền `TP` và `Phishing.Database` đặt trên `VPS` riêng (`159.100.17.236` và `138.201.126.72`) | `infra_pivot.txt`, `04-infra-pivot.png` | Trung bình | `A2` | Miền `loophole.site` thuộc nền tảng hầm nối dùng chung |
| `F-04` | Cụm `04` tên miền trỏ `99.83.176.46` là tên miền phòng vệ do `MarkMonitor Inc.` quản lý | `evaluation_summary.json`, `infra_report.json` | Thấp | `A1` | Cần bổ sung danh sách `MarkMonitor` vào tập loại trừ để giảm `FPR` |

### 3.4. Đánh giá tác động

- **Tác động lên người dùng cuối:** Các trang lừa đảo hoạt động qua chuỗi chuyển hướng nhiều chặng như `paypal-support-portal.com` có thể đánh cắp thông tin đăng nhập và thẻ thanh toán trước khi bị thu hồi tên miền.
- **Tác động lên công tác vận hành SOC:** Việc chưa đưa các tên miền phòng vệ của `MarkMonitor Inc.` vào danh sách loại trừ làm tăng `False Positive Rate` lên `38,46%` trong tập đối chứng, gây tốn lượt truy vấn kiểm tra thủ công.

## 4. Đóng góp của Case Study 3 cho hệ thống Automated OSINT Platform

Từ kết quả thực nghiệm, ba yêu cầu kỹ thuật được xác định để tích hợp vào nền tảng `platform/`:

- **Bộ lọc loại trừ theo thông tin đăng ký (`Registrar Allowlist`):** Bổ sung cơ chế tự động giảm điểm hoặc loại trừ các tên miền có `registrar` thuộc `MarkMonitor Inc.` hoặc `NS` thuộc `ns*-pchnet.paypal.com` nhằm hạ tỷ lệ báo động giả.
- **Phân tách ngữ cảnh hạ tầng (`abused_paas` vs `attacker_domain`):** Tự động phân biệt tên miền kẻ tấn công tự mua với tên miền con trên `23` nền tảng PaaS miễn phí để tránh tra cứu nhầm tuổi tên miền của nhà cung cấp dịch vụ.
- **Lưu trữ trạng thái khử trùng lặp:** Duy trì bảng trạng thái cảnh báo tương tự `seen_alerts.json` giữa các chu kỳ quét định kỳ để chỉ đẩy thông báo cho cảnh báo mới phát sinh.

## 5. Kết luận, hạn chế, khuyến nghị và danh mục bằng chứng

### 5.1. Kết luận

Thực nghiệm Case Study 3 đã vận hành thành công quy trình thu thập đa nguồn, chấm điểm hai lớp, khử trùng lặp `T1` sang `T2` và phân tích hạ tầng thụ động `5` lớp cho thương hiệu `paypal.com`. Trên `3.008` ứng viên và `1.260` cảnh báo, hệ thống xác nhận `08` tên miền `True Positive` qua `VirusTotal` (`Precision = 61,54%`) cùng `01` tên miền giả mạo đang hoạt động chuyển hướng (`paypal-support-portal.com` bị `OpenPhish` và `Google Safe Browsing` gắn cờ `Malicious`), bóc tách rõ `03` mô hình chiến dịch tấn công (`826` cảnh báo mạo danh `subdomain`, `68` cảnh báo lạm dụng PaaS, `366` cảnh báo `typosquatting`/chuyển hướng), phát hiện `01` cụm `IPv4` phòng vệ thương hiệu và `02` máy chủ VPS độc lập, đồng thời đóng gói chuỗi bằng chứng khóa mã băm `SHA-256` gồm `26` tệp.

### 5.2. Hạn chế thực nghiệm

- Truy vấn mục tiêu trên `crt.sh` gặp giới hạn tốc độ `HTTP 429` qua nút thoát Tor nên vòng lặp mục tiêu phải ngắt sớm để bảo vệ kết nối.
- Dịch vụ `urlscan.io` trả về `SKIP` trong phiên thu thập tự động và `PhishTank` trả `HTTP 403` khi không có khóa API riêng, làm giảm nguồn ảnh chụp tự động hàng loạt.
- Danh sách `23` tên miền chính thức chưa bao phủ hết các tên miền phòng vệ do `MarkMonitor Inc.` đăng ký, dẫn tới `05` cảnh báo `False Positive` trong tập `30` mẫu.

### 5.3. Khuyến nghị quy trình cảnh báo sớm

- **Cập nhật tập loại trừ:** Bổ sung ngay `05` tên miền phòng vệ của `MarkMonitor Inc.` vào `official_paypal_domains.txt` và tích hợp quy tắc kiểm tra `registrar` tự động.
- **Giám sát định kỳ:** Thiết lập lịch chạy `cs3_step1_collect.sh` theo chu kỳ `15–30` phút kết hợp `seen_alerts.json` để theo dõi chỉ các cảnh báo mới (`Alerts_New > 0`).
- **Xử lý gỡ bỏ:** Chuyển thông tin `abuse_email` trích từ `RDAP` của `paypalrecovery.com` (`Wild West Domains, LLC`) và `paypal-support-portal.com` (`Cloudflare, Inc.`) sang quy trình yêu cầu gỡ bỏ.

### 5.4. Danh mục bằng chứng

Các tệp bằng chứng chính và mã băm `SHA-256` đối chiếu từ `manifest.sha256` của phiên `2026-12-15T18-23-24Z` được liệt kê tại Bảng 9.

**Bảng 9:** Danh mục bằng chứng và mã băm kiểm chứng toàn vẹn `SHA-256`.

| Mã bằng chứng | Tên tệp | Giai đoạn | `SHA-256` (8 ký tự đầu hoặc đầy đủ) | Nội dung minh chứng |
| :--- | :--- | :--- | :--- | :--- |
| `EV-01` | `01-cs3-monitor-setup.png`, `logs/collection.log` | Thiết lập và thu thập | `ea0e7e72` (`collection.log`) | Kiểm tra cú pháp, từ điển `60` từ và log thu thập |
| `EV-02` | `02-candidates-collection.png`, `raw/openphish_all.txt`, `raw/phishing_db_active.txt` | Thu thập | `d3c039ef`, `3e9ed442` | Dữ liệu thô từ các nguồn thụ động |
| `EV-03` | `03a-virustotal-checks.png`, `03b-urlscan-sandbox.png`, `03b-2-live-support-portal.png`, `enriched/evaluation_summary.json` | Kiểm chứng | `2d1de849` (`evaluation_summary.json`) | Kết quả kiểm chứng `30` mẫu, sandbox `urlscan.io` và giao diện Firefox `CS3` |
| `EV-04` | `04-infra-pivot.png`, `enriched/infra_report.json` | Phân tích hạ tầng | `1856e621` (`infra_report.json`) | Phân tích `5` lớp trên `50` mục tiêu (`8` sống, `42` chết) và gom cụm IP/ASN |
| `EV-05` | `05-early-warning-alerts.png`, `alerts/alerts_all.json`, `logs/monitor.log` | Cảnh báo sớm | `22c2755d`, `403780c3` | Cảnh báo `1.260` tên miền và đối chứng `T1` sang `T2` |
| `EV-06` | `case-03-2026-12-15T18-23-24Z-evidence.tar.gz` | Đóng gói | `954ad6e79dd197611a909ab5d9b915a0377e3827ad332749a21abb120259cc7f` | Gói nén toàn bộ `26` tệp bằng chứng trong phiên |
