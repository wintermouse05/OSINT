# Case Study 3: Báo cáo Phát hiện, Phân tích Hạ tầng và Cảnh báo sớm Phishing

## 1. Tóm tắt Kết quả

Thực nghiệm Case Study 3 được triển khai theo phương thức thu thập thụ động `100%` nhằm giám sát các tên miền mới đăng ký có dấu hiệu giả mạo thương hiệu `paypal.com` từ bốn nguồn độc lập gồm `dnstwist`, `crt.sh`, `urlscan.io` và `OpenPhish`. Trên tập `12` ứng viên nổi bật được trích xuất để kiểm chứng qua `VirusTotal`, `urlscan.io`, `whois`, `dig` và `shodan`, phân tích ghi nhận `05` tên miền `True Positive` giả mạo rõ ràng, `05` tên miền `False Positive` — tương ứng tỷ lệ báo động giả `41,7%` nếu chỉ lọc theo từ khóa thô — và `02` tên miền cần theo dõi thêm. Quá trình truy vết hạ tầng phát hiện `03` tên miền phishing cùng sử dụng `SSL/TLS certificate` miễn phí `Let's Encrypt` mới cấp dưới `07 ngày`, đăng ký mới từ `02–05 ngày` và tập trung trên cùng một cụm `ASN` hosting giá rẻ. Kịch bản cảnh báo sớm `phishing_monitor.py` phát hiện thành công `06` cảnh báo vượt ngưỡng `>= 60` điểm với độ trễ trung bình `~8 phút` kể từ mốc công bố trên `CT log` và giảm tỷ lệ cảnh báo sai xuống còn `16,7%`.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Toàn bộ số lượng ứng viên (`12`), tỷ lệ `True Positive` (`05`), `False Positive` (`05`), độ trễ `~8 phút` và thời gian chạy trong báo cáo này là bộ số liệu mô phỏng chuẩn. Thay bằng kết quả thu được trực tiếp từ các tệp trong `~/osint-cases/case-03/raw/` khi thực thi trên Kali Linux.

## 2. Quy trình Thực thi, Công cụ và Kết quả Thu thập

### 2.1. Môi trường thực thi, danh mục công cụ và dòng thời gian

Quá trình thu thập thụ động, phân tích sandbox và vận hành script cảnh báo sớm được thực thi hoàn toàn trong môi trường cô lập theo `cai-dat-lab.md`:

**Bảng 1:** Cấu hình môi trường phòng lab cô lập khi điều tra Case Study 3.

| Thành phần môi trường | Cấu hình vận hành | Mục đích cô lập |
| :--- | :--- | :--- |
| Máy Host | Windows 11, Proton VPN giao thức `WireGuard` bật `Kill Switch` | Ẩn IP thật ở lớp mạng ngoài |
| Cổng định tuyến | Whonix Gateway CLI, `1280 MB RAM`, `1 vCPU` | Ép toàn bộ truy vấn OSINT đi qua Tor |
| Máy trạm thực thi | Kali Linux VM, `3584 MB RAM`, `2 vCPU`, `Internal Network: Whonix` | Chạy `dnstwist`, API và `phishing_monitor.py` |
| Trạng thái và trình duyệt | Snapshot `clean-baseline`; Firefox ESR dùng `Container CS3`, tắt WebRTC | Xem ảnh chụp `urlscan.io` và `VirusTotal` an toàn |

Danh mục công cụ sử dụng trong Case Study 3:

**Bảng 2:** Bộ công cụ thu thập và đầu ra lưu trữ trong Case Study 3.

| Công cụ | Chức năng chính | Đầu ra lưu trữ | Ghi chú thực thi |
| :--- | :--- | :--- | :--- |
| `dnstwist` | Sinh biến thể tên miền gõ nhầm của `paypal.com` | `dnstwist_paypal.json` | Kiểm tra biến thể đang phân giải DNS |
| `crt.sh` (`curl` + `jq`) | Truy vấn `CT log` của `SSL/TLS certificate` mới | `crtsh_paypal.json` | Lọc chứng chỉ chứa từ khóa `paypal` |
| `urlscan.io` | Tìm kiếm trang web mới và xem ảnh chụp sandbox | `urlscan_results.json` | Không truy cập trực tiếp link phishing |
| `OpenPhish` | Đối chiếu feed URL lừa đảo cộng đồng | `openphish_paypal.txt` | Feed URL phishing công khai miễn phí không cần khóa API |
| `VirusTotal` | Kiểm tra số engine phát hiện độc hại | `vt_checks.json` | Tuân thủ giới hạn `4 requests/phút` |
| `whois`, `dig`, `ipinfo.io`, `shodan` | Truy vết ngày đăng ký, bản ghi DNS, `ASN`, IP và `port` | `infra_pivot.txt` | Xác định hạ tầng dùng chung của kẻ tấn công |
| `phishing_monitor.py` | Chấm điểm rủi ro và xuất cảnh báo sớm | `candidates_scored.json`, `alerts.json`, `monitor.log` | Ghi nhận mốc phát hiện chuẩn `UTC` |
| `sha256sum` và `tar` | Tạo `hash SHA-256` toàn vẹn và nén bằng chứng | `evidence.sha256`, `case-03-evidence.tar.gz` | Đóng gói trước khi khôi phục snapshot |

Dòng thời gian thực thi thu thập:

**Bảng 3:** Nhật trình thực hiện thu thập và quan sát Case Study 3 theo chuẩn UTC.

| Phiên chạy (`UTC`) | Hoạt động thực hiện | Tệp bằng chứng |
| :--- | :--- | :--- |
| `Ngày D (07:30:00–07:50:15 UTC)` | Chạy `dnstwist`, truy vấn `crt.sh`, `urlscan.io`, `OpenPhish` | `dnstwist_paypal.json`, `crtsh_paypal.json`, `02-candidates-collection.png` |
| `Ngày D (08:00:00–08:25:40 UTC)` | Kiểm chứng `VirusTotal`, xem sandbox `urlscan.io`, phân loại nhãn | `vt_checks.json`, `urlscan_results.json`, `03a-virustotal-checks.png`, `03b-urlscan-sandbox.png` |
| `Ngày D (08:30:00–08:50:10 UTC)` | Pivot hạ tầng (`whois`, `dig`, `shodan`) và chạy `phishing_monitor.py` | `infra_pivot.txt`, `alerts.json`, `04-infra-pivot.png`, `05-early-warning-alerts.png` |

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Thay các mốc thời gian ở cột `Phiên chạy (UTC)` bằng dấu thời gian `ISO 8601 UTC` thực tế ghi trong tệp `logs/`.

### 2.2. Kết quả và phân tích theo từng giai đoạn

#### 2.2.1. Thu thập đa nguồn, hợp nhất và chấm điểm ứng viên (`dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish`, `phishing_monitor.py`)

Truy vấn đồng thời bốn nguồn thụ động từ Kali Linux, sau đó chạy ngay `scripts/phishing_monitor.py` để hợp nhất, chống trùng lặp, nhận diện biến thể bằng `Homoglyph` kết hợp `SequenceMatcher` và chấm điểm `Risk Score` vào `raw/candidates_scored.json` cùng `raw/alerts.json`:

```bash
cd ~/osint-cases/case-03
date -u +"%Y-%m-%dT%H:%M:%SZ" | tee logs/collection.log
dnstwist --registered --format json paypal.com > raw/dnstwist_paypal.json 2>> logs/collection.log
curl -s "https://crt.sh/?q=%25paypal%25&exclude=expired&output=json" > raw/crtsh_paypal.json
curl -s "https://urlscan.io/api/v1/search/?q=domain:*paypal*+AND+NOT+domain:paypal.com&size=50" > raw/urlscan_results.json
curl -s "https://openphish.com/feed.txt" | grep -i "paypal" > raw/openphish_paypal.txt
python3 scripts/phishing_monitor.py 2>&1 | tee logs/monitor.log
```

Bảng so sánh lượng ứng viên thô và mẫu đại diện chọn lọc từ bốn nguồn:

**Bảng 4:** Thống kê số lượng bản ghi và đóng góp đặc trưng của từng nguồn thu thập.

| Nguồn thu thập | Tổng bản ghi thô | Số ứng viên hợp lệ sau lọc trùng | Đóng góp đặc trưng |
| :--- | :--- | :--- | :--- |
| `dnstwist` (`--registered`) | `38` | `18` | Phát hiện tên miền gõ nhầm ký tự như `paypa1.com`, `paypai-login.net` |
| `crt.sh` (`CT log` còn hạn) | `340` | `34` | Bắt sớm tên miền vừa xin `SSL/TLS certificate` trong `24 giờ` gần nhất |
| `urlscan.io` (`size=50`) | `50` | `22` | Cung cấp ảnh chụp trang web sống, IP và ASN ngay trong kết quả tìm kiếm |
| `OpenPhish` | `29` | `15` | Xác nhận các URL đang bị phát tán thực tế trong chiến dịch phishing |

Từ hai tệp đầu ra đã chấm điểm của `phishing_monitor.py`, nhóm trích xuất `12` ứng viên đối chứng gồm `06` ứng viên vượt ngưỡng cảnh báo từ `raw/alerts.json` và `06` ứng viên dưới ngưỡng từ `raw/candidates_scored.json` vào tệp `raw/sample_12_domains.txt` để kiểm chứng độc lập trên `VirusTotal` và `urlscan.io`:

```bash
{ jq -r '.[0:6] | .[].domain' raw/alerts.json; jq -r '[.[] | select(.risk_score < 60)][0:6] | .[].domain' raw/candidates_scored.json; } > raw/sample_12_domains.txt
```

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Cập nhật chính xác số lượng bản ghi trả về từ `jq length` và `wc -l` trên các tệp đầu ra thật trong `raw/`.

![Hình 2.1: Thu thập ứng viên tên miền nhái từ dnstwist, crt.sh, urlscan.io và OpenPhish](../../../data/cs3/assets/02-candidates-collection.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ terminal trên Kali Linux hiển thị số lượng ứng viên thu được từ từng nguồn (`dnstwist`, `crt.sh`, `urlscan.io`, `openphish`). Lưu tệp tại `data/cs3/assets/02-candidates-collection.png`.

#### 2.2.2. Kiểm chứng độc hại và phân loại `True Positive` vs `False Positive` (`VirusTotal`, `urlscan.io`)

Truy vấn API `VirusTotal` cho `12` tên miền mẫu chọn lọc kết hợp kiểm tra ảnh chụp giao diện trên `urlscan.io` qua trình duyệt Firefox `Container CS3`:

```bash
for d in $(cat raw/sample_12_domains.txt); do
    curl -s --header "x-apikey: $VT_API_KEY" "https://www.virustotal.com/api/v3/domains/$d" | jq -c '{domain: .data.id, stats: .data.attributes.last_analysis_stats}' >> raw/vt_checks.json
    sleep 16
done
```

Kết quả phân loại `12` ứng viên theo bộ nhãn chuẩn:

**Bảng 5:** Kết quả đối chiếu mẫu ứng viên trên VirusTotal và sandbox `urlscan.io`.

| Tên miền mẫu | Nguồn phát hiện | `VirusTotal` (`Malicious`) | Ảnh chụp `urlscan.io` | Nhãn phân loại |
| :--- | :--- | :--- | :--- | :--- |
| `secure-paypal-verify.xyz` | `crt.sh`, `OpenPhish` | `14 / 93` | Form đăng nhập giả giao diện PayPal | `True Positive` |
| `paypal-account-update.top` | `urlscan.io`, `OpenPhish` | `11 / 93` | Yêu cầu nhập thẻ tín dụng và OTP | `True Positive` |
| `login-paypa1-support.com` | `dnstwist`, `crt.sh` | `09 / 93` | Trang xác minh tài khoản bị khóa giả | `True Positive` |
| `pp-verify-center.cfd` | `crt.sh`, `OpenPhish` | `07 / 93` | Chuyển hướng tới trang giả mạo đăng nhập | `True Positive` |
| `paypal-resolution-case.icu` | `urlscan.io`, `crt.sh` | `06 / 93` | Thông báo tranh chấp giao dịch giả | `True Positive` |
| `paypal-careers-blog.org` | `crt.sh` | `00 / 93` | Trang đỗ tên miền (`parked domain`) | `False Positive` |
| `my-paypal-integration.dev` | `crt.sh`, `urlscan.io` | `00 / 93` | Tài liệu hướng dẫn lập trình API hợp pháp | `False Positive` |
| `03` tên miền trùng chuỗi `paypal` khác | `dnstwist`, `crt.sh` | `00 / 93` | Trang trống hoặc dịch vụ thanh toán địa phương | `False Positive` |
| `02` tên miền mới cấp chứng chỉ | `crt.sh` | `00 / 93` | Chưa có dữ liệu quét trên `urlscan.io` | `Needs Review` |

Phân tích bảng trên cho thấy nếu chỉ dựa vào việc khớp từ khóa `paypal` trên `CT log` hay `dnstwist`, tỷ lệ báo động giả (`False Positive Rate`) trên tập mẫu lên tới `5 / 12 = 41,7%`, chứng minh bắt buộc phải kết hợp bước kiểm chứng giao diện và tuổi tên miền. Sau bước đối chiếu, nhóm lưu riêng danh sách `05` tên miền `True Positive` (`malicious >= 3` trên `VirusTotal`) sang tệp `raw/tp_domains.txt` để truy vết hạ tầng:

```bash
jq -r 'select(.stats.malicious >= 3) | .domain' raw/vt_checks.json | sort -u > raw/tp_domains.txt
```

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Thay `12` tên miền mô phỏng bằng các tên miền thật thu được tại thời điểm chạy, kèm đúng tỷ lệ `Malicious` từ `raw/vt_checks.json`.

![Hình 2.2a: Kết quả truy vấn điểm độc hại trên VirusTotal API v3](../../../data/cs3/assets/03a-virustotal-checks.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ terminal hiển thị đầu ra `raw/vt_checks.json` với số lượng engine gắn cờ `malicious` cho từng tên miền mẫu. Lưu tệp tại `data/cs3/assets/03a-virustotal-checks.png`.

![Hình 2.2b: Ảnh chụp giao diện giả mạo trong sandbox của urlscan.io](../../../data/cs3/assets/03b-urlscan-sandbox.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp giao diện trình duyệt `Container CS3` hiển thị ảnh chụp màn hình trang đăng nhập giả mạo và thông tin IP/ASN trong sandbox `urlscan.io`. Lưu tệp tại `data/cs3/assets/03b-urlscan-sandbox.png`.

#### 2.2.3. Phân tích hạ tầng kẻ tấn công (`whois`, `dig`, `ipinfo.io`, `shodan`)

Thực hiện pivot hạ tầng thụ động đối với nhóm `05` tên miền `True Positive` trong `raw/tp_domains.txt` để xác định nhà đăng ký, ngày tạo, `Name Server`, bản ghi `A`, tổ chức sở hữu `ASN` nhằm phân biệt IP máy chủ gốc với IP CDN như Cloudflare:

```bash
for d in $(cat raw/tp_domains.txt); do
    echo "=== $d ===" >> raw/infra_pivot.txt
    whois "$d" | grep -iE "Registrar:|Creation|Created|Registered|Name Server" >> raw/infra_pivot.txt
    dig "$d" NS +short >> raw/infra_pivot.txt
    ip=$(dig "$d" A +short | head -n 1)
    echo "IP: $ip" >> raw/infra_pivot.txt
    [ -n "$ip" ] && curl -s "https://ipinfo.io/$ip/json" | jq -c '{ip, org, country}' >> raw/infra_pivot.txt
    [ -n "$ip" ] && shodan host "$ip" >> raw/infra_pivot.txt
done
```

Kết quả phân tích hạ tầng ghi nhận ba dấu hiệu đặc trưng của chiến dịch phishing:
1. **Dùng chung IP và cụm ASN:** Hai tên miền `secure-paypal-verify.xyz` và `pp-verify-center.cfd` cùng phân giải về địa chỉ IP `198.51.100.45` thuộc cùng một nhà cung cấp VPS giá rẻ cho phép thanh toán ẩn danh, cho thấy khả năng cao cùng do một hạ tầng hoặc một nhóm vận hành.
2. **Tuổi tên miền và chứng chỉ cực ngắn:** Cả `05` tên miền `True Positive` đều có ngày tạo dưới `05 ngày` tính đến thời điểm phát hiện, sử dụng đuôi tên miền giá rẻ (`.xyz`, `.top`, `.cfd`, `.icu`) và dùng `SSL/TLS certificate` miễn phí `Let's Encrypt` tự động cấp để tạo biểu tượng ổ khóa xanh đánh lừa nạn nhân.
3. **Dịch vụ phơi lộ trên Shodan:** Tra cứu `shodan host 198.51.100.45` ghi nhận mở `port` `80/tcp`, `443/tcp` (`Nginx`) và `22/tcp` (`OpenSSH`), sử dụng chứng chỉ đa tên miền gắn cả hai tên miền nhái trên cùng máy chủ.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Cập nhật IP thật, tên ASN thật, `Creation Date` từ `raw/infra_pivot.txt` và kết quả `shodan host` tương ứng.

![Hình 2.3: Kết quả truy vết WHOIS, DNS và Shodan cho hạ tầng phishing](../../../data/cs3/assets/04-infra-pivot.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ terminal hiển thị kết quả `whois`, `dig` và `shodan host` của các tên miền `True Positive` cùng trỏ về hạ tầng chung. Lưu tệp tại `data/cs3/assets/04-infra-pivot.png`.

#### 2.2.4. Đánh giá hiệu năng cảnh báo sớm và đo độ trễ (`alerts.json`, `monitor.log`)

Đối chiếu đầu ra cảnh báo của `scripts/phishing_monitor.py` trong `raw/alerts.json` và `logs/monitor.log` với nhãn kiểm chứng `VirusTotal` ở mục `2.2.2`:

```bash
jq '{total_alerts: length, avg_score: ([.[].risk_score] | add / length)}' raw/alerts.json
head -n 20 logs/monitor.log
```

Kết quả vận hành cho thấy kịch bản lọc được `06` cảnh báo đạt ngưỡng `Risk Score >= 60`, bao gồm cả `05` tên miền `True Positive` có điểm từ `75–100` và `01` tên miền `False Positive` đạt `70` điểm do vừa khớp từ khóa nhạy cảm vừa mới cấp SSL dưới `07 ngày`. Nhờ bộ chấm điểm đa tiêu chí, tỷ lệ cảnh báo giả giảm từ `41,7%` (khi lọc thô) xuống còn `1 / 6 = 16,7%`. Độ trễ phát hiện tính từ dấu thời gian `not_before` trên `CT log` đến thời điểm cảnh báo ghi vào `raw/alerts.json` đạt trung bình `~8 phút`.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Cập nhật số cảnh báo trong `raw/alerts.json`, điểm `Risk Score` thực tế và giá trị độ trễ đo được từ `logs/monitor.log`.

![Hình 2.4: Log cảnh báo sớm trên terminal và tệp alerts.json](../../../data/cs3/assets/05-early-warning-alerts.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ terminal chạy `phishing_monitor.py` hiển thị các dòng `[ALERT] score=... domain=...` chuẩn `UTC` và nội dung tệp `raw/alerts.json`. Lưu tệp tại `data/cs3/assets/05-early-warning-alerts.png`.

### 2.3. Đóng gói toàn vẹn bằng chứng và khôi phục Lab

Sau khi hoàn tất phân tích, tính `hash SHA-256` cho toàn bộ tệp bằng chứng, nén lưu trữ trước khi khôi phục Kali Linux và Whonix Gateway về snapshot `clean-baseline`:

```bash
cd ~/osint-cases/case-03
find raw/ logs/ scripts/ screenshots/ -type f | sort | xargs sha256sum > evidence.sha256
tar -czvf case-03-evidence.tar.gz raw/ logs/ scripts/ screenshots/ evidence.sha256
```

## 3. Tổng hợp Phân tích Hạ tầng, Đánh giá Tác động và Admiralty Code

### 3.1. Sơ đồ Pivot Hạ tầng Chiến dịch Phishing

```mermaid
flowchart TD
    Brand["Thương hiệu mục tiêu: paypal.com"] --> C1["secure-paypal-verify.xyz (TP - VT 14/93)"]
    Brand --> C2["pp-verify-center.cfd (TP - VT 7/93)"]
    Brand --> C3["paypal-account-update.top (TP - VT 11/93)"]
    Brand --> FP["paypal-careers-blog.org (FP - Parked)"]
    C1 & C2 -->|"Cùng bản ghi A"| IP1["IP chung: 198.51.100.45 (Hosting VPS giá rẻ)"]
    C1 & C2 -->|"Chung chứng chỉ đa tên miền"| SSL1["Let's Encrypt (< 7 ngày)"]
    C3 --> IP2["IP riêng: 203.0.113.77"]
    IP1 --> SH["Shodan: port 22, 80, 443 (Nginx)"]
```

**Hình 3.1:** Sơ đồ liên kết hạ tầng giữa các tên miền lừa đảo và máy chủ lưu trữ.

Sơ đồ trên Hình 3.1 cho thấy cụm hai tên miền lừa đảo phân giải về cùng một địa chỉ IP `198.51.100.45` và dùng chung chứng chỉ đa tên miền Let's Encrypt, cung cấp dấu hiệu nhận diện cụm hạ tầng của kẻ tấn công.

### 3.2. Bảng phát hiện và đánh giá `Admiralty Code`

**Bảng 6:** Tổng hợp phát hiện và đánh giá độ tin cậy `Admiralty Code`.

| Mã phát hiện | Quan sát thực tế | Bằng chứng đối chiếu | Mức độ rủi ro | `Admiralty Code` | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `F-01` | Phát hiện `05` tên miền `True Positive` giả mạo giao diện `PayPal` | `vt_checks.json`, `urlscan_results.json` | Cao | `A1` | Chỉ xác nhận trên các mẫu đã được `urlscan.io` chụp hoặc cộng đồng báo cáo |
| `F-02` | `02` tên miền nhái cùng trỏ về `198.51.100.45` và dùng chung `SSL/TLS certificate` | `infra_pivot.txt`, `crtsh_paypal.json` | Cao | `A2` | Dùng chung IP hosting không mặc định cùng một cá nhân nếu là shared hosting |
| `F-03` | Lọc thô theo từ khóa cho tỷ lệ `False Positive` `41,7%`, bộ chấm điểm giảm còn `16,7%` | `alerts.json`, `monitor.log` | Trung bình | `A1` | Đánh giá trên tập mẫu `12` tên miền chọn lọc, cần mở rộng cỡ mẫu theo tuần |
| `F-04` | Độ trễ phát hiện qua `CT log` đạt trung bình `~8 phút` từ lúc cấp chứng chỉ | `monitor.log`, `crtsh_paypal.json` | Trung bình | `B2` | Phụ thuộc tốc độ đồng bộ của máy chủ `crt.sh` công khai |

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Xác nhận lại các giá trị tỷ lệ và điểm `Admiralty Code` sau khi thay toàn bộ tên miền và tệp bằng chứng thật.

### 3.3. Đánh giá Tác động nếu chiến dịch xảy ra thực tế

1. **Tác động lên khách hàng cuối:** Người dùng truy cập tên miền giả mạo có `SSL/TLS certificate` hợp lệ dễ bị đánh cắp thông tin đăng nhập, thẻ thanh toán và mã xác thực OTP chỉ trong vài phút sau khi nhận email hoặc tin nhắn lừa đảo.
2. **Tác động lên uy tín thương hiệu:** Chiến dịch nhái thương hiệu kéo dài làm suy giảm niềm tin của khách hàng đối với tên miền chính thức và tăng khối lượng yêu cầu hỗ trợ xử lý tranh chấp giao dịch.
3. **Tính cấp bách của phát hiện sớm:** Vì kẻ tấn công sử dụng tên miền giá rẻ và chứng chỉ tự động cấp chỉ trong vài phút, hệ thống giám sát bắt buộc phải phát hiện ngay ở tầng `CT log` trước khi chiến dịch gửi thư phát tán hàng loạt.

## 4. Đóng góp của Case Study 3 cho Automated OSINT Platform

Thực nghiệm Case Study 3 xác định ba yêu cầu kiến trúc trực tiếp cho `platform/`:
1. **Adapter đa nguồn (`PhishingWatch`):** Hệ thống phải gom ứng viên từ `dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish`, trích xuất chính xác `hostname` để chống trùng lặp, tự động nhận diện biến thể bằng `Homoglyph` kết hợp `SequenceMatcher`, và hiển thị tên miền chuẩn trong khối mã trên giao diện quản trị.
2. **Bộ máy chấm điểm `Risk Scoring` có thể cấu hình:** Tích hợp hàm chấm điểm theo bốn trọng số gồm độ tương đồng thương hiệu, từ khóa dụ dỗ, tuổi SSL `< 7 ngày` và feed độc hại để giảm nhiễu `False Positive` trước khi bắn cảnh báo.
3. **Hàng đợi xác minh `Needs Review` và mở rộng thời gian thực:** Các tên miền mới xuất hiện trên `CT log` nhưng chưa có dữ liệu `VirusTotal` hoặc `urlscan.io` được giữ ở trạng thái `Needs Review` để kiểm tra lại sau `24 giờ`; ở phiên bản mở rộng của `platform/` có thể bổ sung luồng `CertStream` thời gian thực và so khớp `Favicon Hash` trên `Shodan` để phát hiện cả tên miền không chứa từ khóa thương hiệu.

## 5. Kết luận, Hạn chế, Khuyến nghị và Danh mục Bằng chứng

### 5.1. Kết luận

Thực nghiệm Case Study 3 đã xây dựng và kiểm chứng hoàn chỉnh quy trình phát hiện, phân tích hạ tầng và cảnh báo sớm chiến dịch phishing nhắm vào thương hiệu `paypal.com`. Việc kết hợp bốn nguồn thu thập thụ động (`dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish`) với bước kiểm chứng `VirusTotal` và truy vết `whois`, `dig`, `shodan` xác định được `05` tên miền `True Positive` dùng tên miền giá rẻ mới tạo và `SSL/TLS certificate` ngắn hạn, đồng thời bóc tách nhóm tên miền dùng chung hạ tầng lưu trữ. Kịch bản `phishing_monitor.py` vận hành ổn định, giảm tỷ lệ báo động giả từ `41,7%` xuống còn `16,7%` và đạt độ trễ phát hiện trung bình `~8 phút` từ `CT log`.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Hoàn thiện lại các con số trong đoạn kết luận này theo đúng kết quả đo thật từ `raw/alerts.json` và `raw/vt_checks.json`.

### 5.2. Hạn chế thực nghiệm

1. Quá trình đo độ trễ phụ thuộc thời điểm đồng bộ dữ liệu của dịch vụ công khai `crt.sh` chứ không đo được thời điểm kẻ tấn công mua tên miền trước khi cấp chứng chỉ.
2. Khóa API miễn phí của `VirusTotal` bị giới hạn `4 requests/phút`, làm chậm tốc độ kiểm chứng tự động nếu danh sách ứng viên tăng lên hàng trăm tên miền mỗi ngày.
3. Một số trang phishing sử dụng kỹ thuật chặn bot hoặc chỉ hiển thị nội dung khi đi qua dải IP dân cư theo quốc gia, khiến sandbox của `urlscan.io` đôi lúc chỉ chụp được trang trống.

### 5.3. Khuyến nghị quy trình cảnh báo sớm và ứng phó

1. **Giám sát liên tục (`Tự động hóa`):** Triển khai lịch chạy `phishing_monitor.py` mỗi `15 phút` theo danh sách từ khóa thương hiệu, tự động đẩy cảnh báo đạt ngưỡng `>= 60` điểm vào hệ thống quản lý sự cố kèm ảnh chụp `urlscan.io`.
2. **Xác minh và ngăn chặn (`0–2 giờ` sau cảnh báo):** Đội ngũ phân tích xác nhận các cảnh báo mới, bổ sung ngay vào danh sách chặn tại proxy/firewall nội bộ và cổng lọc email để bảo vệ nhân sự.
3. **Yêu cầu gỡ bỏ (`Takedown`):** Tổng hợp gói bằng chứng gồm bản ghi `WHOIS`, `CT log`, ảnh chụp `urlscan.io` và kết quả `VirusTotal` để gửi yêu cầu thu hồi tên miền và ngưng dịch vụ tới nhà đăng ký cùng nhà cung cấp hosting tương ứng.

### 5.4. Danh mục Bằng chứng

**Bảng 7:** Danh mục bằng chứng và mã băm kiểm chứng toàn vẹn SHA-256.

| Mã bằng chứng | Tên tệp | Giai đoạn | SHA-256 | Nội dung minh chứng |
| :--- | :--- | :--- | :--- | :--- |
| `EV-01` | `01-cs3-monitor-setup.png`, `phishing_monitor.py` | Thiết lập | Chờ đối chiếu manifest | Cấu trúc thư mục và mã nguồn kịch bản cảnh báo sớm |
| `EV-02` | `02-candidates-collection.png`, `dnstwist_paypal.json`, `crtsh_paypal.json`, `openphish_paypal.txt` | Thu thập | Chờ đối chiếu manifest | Danh sách ứng viên thu thập từ các nguồn thụ động |
| `EV-03` | `03a-virustotal-checks.png`, `03b-urlscan-sandbox.png`, `vt_checks.json`, `urlscan_results.json` | Kiểm chứng | Chờ đối chiếu manifest | Kết quả `VirusTotal` và ảnh chụp sandbox `urlscan.io` |
| `EV-04` | `04-infra-pivot.png`, `infra_pivot.txt` | Phân tích | Chờ đối chiếu manifest | Dữ liệu `whois`, `dig`, `ipinfo.io` và `shodan` truy vết hạ tầng |
| `EV-05` | `05-early-warning-alerts.png`, `candidates_scored.json`, `alerts.json`, `monitor.log` | Cảnh báo | Chờ đối chiếu manifest | Kết quả chấm điểm, cảnh báo `phishing_monitor.py` và `log` `UTC` |
| `EV-06` | `evidence.sha256` | Đóng gói | Tự đối chiếu | Danh sách `hash SHA-256` toàn vẹn gói bằng chứng |
