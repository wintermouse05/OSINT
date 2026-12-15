# Case Study 2: Báo cáo Đánh giá External Attack Surface

## 1. Tóm tắt Kết quả

Thực nghiệm đánh giá External Attack Surface (EASM) được tiến hành trên tên miền `osint-lab-cs2.tech` và máy chủ `203.0.113.10` do nhóm sở hữu, đối chiếu hiệu năng thu thập giữa ba nguồn liệt kê `subdomain` độc lập gồm `subfinder`, `amass -passive` và `crt.sh`, kiểm chứng trạng thái hoạt động qua `dig`, `httpx-toolkit` và `curl -sI`, nhận diện công nghệ thụ động qua `URLScan` và `BuiltWith`, tra cứu `port` phơi lộ qua `shodan` và phân tích `metadata` tài liệu bằng `exiftool`. Kết quả thực nghiệm ghi nhận tổng hợp `06` `subdomain` không trùng lặp gồm `04` `subdomain` web đang hoạt động, `01` `subdomain` thư tín chỉ có DNS và `01` `subdomain` đã ngừng chạy (`Overlap` giữa `subfinder` và `crt.sh` đạt `80%`), phát hiện `04` `port` dịch vụ mở gồm `port` thừa `8080`, nhận diện công nghệ `nginx/1.24.0`, `OpenSSH 9.6p1`, `Bootstrap 5.3.3`, `Let's Encrypt` kèm lỗi lộ `X-Powered-By: PHP/8.2.10` trên `dev.` và thiếu `Security Header`, đồng thời trích xuất được thông tin tác giả cùng tọa độ GPS giả từ tệp `company_profile.pdf`.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Tên miền `osint-lab-cs2.tech`, IP `203.0.113.10` và toàn bộ số liệu tổng hợp ở đoạn này là giá trị mô phỏng kỳ vọng; cập nhật lại theo kết quả đo thực tế sau khi chạy trên hạ tầng thật của nhóm.

## 2. Quy trình Thực thi, Công cụ và Kết quả Thu thập

### 2.1. Môi trường thực thi, danh mục công cụ và dòng thời gian

Quá trình thu thập và đóng gói bằng chứng được vận hành trên hạ tầng máy ảo cô lập cài đặt theo `cai-dat-lab.md`:

**Bảng 1:** Cấu hình môi trường phòng lab cô lập khi điều tra Case Study 2.

| Thành phần môi trường | Cấu hình vận hành | Mục đích cô lập |
| :--- | :--- | :--- |
| Máy Host | Windows 11, Proton VPN giao thức `WireGuard` bật `Kill Switch` | Ẩn IP thật ở lớp mạng ngoài |
| Cổng định tuyến | Whonix Gateway CLI, `1280 MB RAM`, `1 vCPU` | Ép toàn bộ TCP và DNS đi qua Tor |
| Máy trạm thực thi | Kali Linux VM, `3584 MB RAM`, `2 vCPU`, `Internal Network: Whonix` | Chạy công cụ OSINT tách biệt khỏi Host |
| Trạng thái và trình duyệt | Snapshot `clean-baseline`; Firefox ESR dùng `Container CS2`, tắt WebRTC | Chống nhiễu chéo và cô lập cookie |

Danh mục công cụ sử dụng trong Case Study 2:

**Bảng 2:** Bộ công cụ thu thập và đầu ra lưu trữ trong Case Study 2.

| Công cụ | Chức năng chính | Đầu ra lưu trữ | Ghi chú thực thi |
| :--- | :--- | :--- | :--- |
| `subfinder` | Liệt kê subdomain thụ động qua API công cộng | `subfinder.txt` | Đo thời gian chạy và đóng góp riêng |
| `amass` (`-passive`) | Liệt kê subdomain thụ động đa nguồn | `amass.txt` | Chạy ở chế độ `-passive` |
| `crt.sh` (`curl` + `jq`) | Truy vấn `CT log` của `SSL/TLS certificate` | `crtsh.txt` | Bổ sung nguồn Certificate Transparency |
| `dig` và `whois` | Kiểm tra DNS record và đăng ký tên miền | `dns_records.txt`, `whois.txt` | Tách truy vấn `A`, `MX`, `TXT`, `NS` |
| `httpx-toolkit` và `curl` | Kiểm tra dịch vụ web sống, `HTTP header` và công nghệ | `httpx_live.json`, `headers.txt` | Phân biệt sống/chết và kiểm tra thiếu `Security Header` |
| `URLScan` và `BuiltWith` | Nhận diện công nghệ web, ASN và chứng chỉ | `urlscan_tech.txt`, `builtwith_tech.txt` | Đối chiếu thụ động ngăn xếp công nghệ |
| `shodan` | Tra cứu thụ động port dịch vụ đã index | `shodan_host.txt` | Phụ thuộc độ trễ crawler của Shodan |
| `curl` và `exiftool` | Tải tệp và trích xuất metadata PDF | `exiftool_pdf.txt` | Kiểm tra rò rỉ tác giả và tọa độ GPS |
| `sha256sum` và `tar` | Tạo hash `SHA-256` toàn vẹn và nén gói bằng chứng | `evidence.sha256`, `case-02-evidence.tar.gz` | Đóng gói dữ liệu trước khi khôi phục snapshot |

Dòng thời gian thực thi thu thập:

**Bảng 3:** Nhật trình thực hiện thu thập và quan sát Case Study 2 theo chuẩn UTC.

| Phiên chạy (`UTC`) | Hoạt động thực hiện | Tệp bằng chứng |
| :--- | :--- | :--- |
| `Phiên 1` tại `Ngày D+3 (08:05:12–08:19:44 UTC)` | Khởi tạo thư mục và chạy `subfinder`, `amass`, `crt.sh` | `subfinder.txt`, `amass.txt`, `crtsh.txt`, `04-subdomain-enum.png` |
| `Phiên 2` tại `Ngày D+3 (08:22:10–08:37:05 UTC)` | Kiểm tra DNS, WHOIS, `httpx-toolkit`, `curl` header và `URLScan`/`BuiltWith` | `dns_records.txt`, `httpx_live.json`, `headers.txt`, `05a-dns-httpx-headers.png`, `05b-urlscan-tech.png` |
| `Phiên 3` tại `Ngày D+7 (09:10:00–09:20:30 UTC)` | Tra cứu `port` phơi lộ trên Shodan, trích xuất `metadata` PDF và đóng gói | `shodan_host.txt`, `exiftool_pdf.txt`, `06-shodan-ports.png`, `07-exiftool-metadata.png` |

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Thay cột `Phiên chạy (UTC)` bằng dấu thời gian `ISO 8601 UTC` thực tế trích từ các tệp log sau khi chạy.

### 2.2. Kết quả và phân tích theo từng công cụ

#### 2.2.1. Liệt kê subdomain từ ba nguồn độc lập (`Subfinder`, `Amass`, `crt.sh`)

Khởi tạo thư mục lưu trữ trên Kali Linux, chạy lần lượt ba nguồn thu thập thụ động kèm tính toán tự động các chỉ số `Total`, `Union`, `Unique` và `Overlap`:

```bash
mkdir -p ~/osint-cases/case-02/{raw,logs,screenshots}
cd ~/osint-cases/case-02
date -u +"%Y-%m-%dT%H:%M:%SZ" | tee logs/subdomain_enum.log
subfinder -d osint-lab-cs2.tech -silent -o raw/subfinder.txt 2>&1 | tee -a logs/subdomain_enum.log
amass enum -passive -d osint-lab-cs2.tech -o raw/amass.txt 2>&1 | tee -a logs/subdomain_enum.log
curl -s "https://crt.sh/?q=%25.osint-lab-cs2.tech&output=json" | jq -r '.[].name_value' | sed 's/^\*\.//' | sort -u > raw/crtsh.txt
sort -u raw/subfinder.txt -o raw/subfinder.txt
sort -u raw/amass.txt -o raw/amass.txt
cat raw/subfinder.txt raw/amass.txt raw/crtsh.txt | sort -u > raw/all_subdomains.txt
wc -l raw/subfinder.txt raw/amass.txt raw/crtsh.txt raw/all_subdomains.txt
comm -12 raw/subfinder.txt raw/crtsh.txt | wc -l
comm -23 raw/crtsh.txt <(cat raw/subfinder.txt raw/amass.txt | sort -u) | wc -l
```

Bảng so sánh hiệu quả giữa ba nguồn thu thập:

**Bảng 4:** So sánh hiệu quả phát hiện subdomain giữa các công cụ độc lập.

| Công cụ | Tổng phát hiện (`Total`) | Đóng góp riêng (`Unique`) | Thời gian chạy (`Runtime`) | Lỗi ghi nhận (`Error`) |
| :--- | :--- | :--- | :--- | :--- |
| `subfinder` | `4` | `0` | `~25 giây` | `0` |
| `amass -passive` | `5` | `1` | `~4 phút` | `0` |
| `crt.sh` | `5` | `1` | `~3 giây` | `0` |
| **Tổng hợp không trùng (`Union`)** | **`6`** | **100%** | | |

Phân tích đối chiếu giữa ba nguồn cho thấy mức độ trùng lặp `Overlap` giữa `subfinder` (`4`) và `crt.sh` (`5`) đạt `80%` (`4/5` phần tử chung là `www.`, `admin.`, `dev.`, `staging.`). Nguồn `amass -passive` đóng góp riêng `01` bản ghi `mail.` nhờ truy vấn dữ liệu DNS thụ động, trong khi `crt.sh` bỏ sót `mail.` do bản ghi này không dùng `SSL/TLS certificate`. Ngược lại, `crt.sh` đóng góp riêng `01` `subdomain` đã ngừng chạy `old-test.` từ `CT log` lịch sử mà nguồn DNS thông thường không còn lưu.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Toàn bộ số liệu `4`, `5`, `5`, `6`, tỷ lệ `Overlap 80%` và thời gian chạy trong bảng trên là giá trị mô phỏng. Thay bằng kết quả từ lệnh `wc -l`, `comm -12`, `comm -23` và tính lại `Overlap = |A ∩ B| / |A ∪ B| * 100%` khi chạy thật.

![Hình 2.1: Kết quả thu thập và gộp danh sách subdomain từ ba nguồn độc lập](../../../data/cs2/assets/04-subdomain-enum.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ terminal trên Kali Linux hiển thị số dòng (`wc -l`) của `subfinder.txt`, `amass.txt`, `crtsh.txt` và nội dung tệp tổng hợp `all_subdomains.txt`. Lưu tệp tại `data/cs2/assets/04-subdomain-enum.png`.

#### 2.2.2. Kiểm tra DNS record, WHOIS, trạng thái sống và phát hiện công nghệ (`dig`, `whois`, `httpx-toolkit`, `curl`, `URLScan`, `BuiltWith`)

Truy vấn riêng từng loại `DNS record` gồm `A`, `MX`, `TXT`, `NS`, dùng `httpx-toolkit` kết hợp `curl -sI` kiểm tra `status code`, `HTTP header` và đối chiếu thêm trên `URLScan` cùng `BuiltWith`:

```bash
whois osint-lab-cs2.tech > raw/whois.txt
for rtype in A MX TXT NS; do
    dig osint-lab-cs2.tech $rtype +noall +answer >> raw/dns_records.txt
done
httpx-toolkit -l raw/all_subdomains.txt -title -tech-detect -status-code -follow-redirects -json -o raw/httpx_live.json 2>&1 | tee logs/httpx.log
jq -r '[.url, .status_code, .title, (.tech // [] | join(","))] | @tsv' raw/httpx_live.json
for host in www.osint-lab-cs2.tech dev.osint-lab-cs2.tech admin.osint-lab-cs2.tech staging.osint-lab-cs2.tech; do
    echo "=== $host ===" >> raw/headers.txt
    curl -sI "https://$host" >> raw/headers.txt
done
```

Bảng phân loại trạng thái hoạt động và công nghệ phát hiện được đối chiếu với `01-ke-hoach-va-thiet-lap.md`:

**Bảng 5:** Hồ sơ trạng thái DNS, HTTP và cấu hình kỹ thuật của từng subdomain.

| `Subdomain` | Trạng thái DNS | `HTTP status code` | Công nghệ và `HTTP header` ghi nhận | Phân loại |
| :--- | :--- | :--- | :--- | :--- |
| `osint-lab-cs2.tech`, `www.` | `A` trỏ về `203.0.113.10` | `200` | `nginx/1.24.0 (Ubuntu)`, `Bootstrap 5.3.3`, `Let's Encrypt`, thiếu `Security Header` | Hoạt động |
| `dev.` | `A` trỏ về `203.0.113.10` | `200` | `nginx/1.24.0 (Ubuntu)`, lộ `X-Powered-By: PHP/8.2.10` | Hoạt động |
| `admin.`, `staging.` | `A` trỏ về `203.0.113.10` | `200` | `nginx/1.24.0 (Ubuntu)`, thiếu `Security Header` | Hoạt động |
| `mail.` | `MX`, `TXT` (`SPF`) | Không mở HTTP | Không | Chỉ có DNS/MX |
| `old-test.` | `NXDOMAIN` | Không phản hồi | Không | Đã chết |

Kết quả đối chiếu đa nguồn xác nhận thêm từ `curl -sI` rằng cả `04` `subdomain` sống đều trả về banner `Server: nginx/1.24.0 (Ubuntu)` và thiếu ba `Security Header` cơ bản gồm `Strict-Transport-Security`, `X-Frame-Options` và `Content-Security-Policy`. Trên `URLScan` (`urlscan.io`), phiên quét `https://www.osint-lab-cs2.tech` ghi nhận địa chỉ IP `203.0.113.10`, ASN của nhà cung cấp đám mây, chứng chỉ `Let's Encrypt` (`TLSv1.3`) và thư viện `Bootstrap 5.3.3`. Trên `BuiltWith` (`builtwith.com`), hệ thống ghi nhận `DNS record` `SPF` và nhà đăng ký `tenten.vn`, nhưng lớp thư viện giao diện chưa được lập chỉ mục kịp do tên miền mới khởi tạo.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Cập nhật chính xác `HTTP status code`, chuỗi phiên bản `nginx`, `Bootstrap`, `HTTP header` từ `raw/httpx_live.json`, `raw/headers.txt` và kết quả thực tế từ `URLScan` / `BuiltWith`.

![Hình 2.2a: Kết quả kiểm tra DNS, httpx-toolkit và HTTP header bằng curl](../../../data/cs2/assets/05a-dns-httpx-headers.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp terminal hiển thị kết quả `dig` các `A/MX/TXT/NS` record, đầu ra `httpx-toolkit` và phản hồi `curl -sI` cho thấy banner `nginx/1.24.0`, `X-Powered-By: PHP/8.2.10` cùng tình trạng thiếu `Security Header`. Lưu tệp tại `data/cs2/assets/05a-dns-httpx-headers.png`.

![Hình 2.2b: Kết quả nhận diện công nghệ và ASN của www.osint-lab-cs2.tech trên URLScan](../../../data/cs2/assets/05b-urlscan-tech.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp giao diện trình duyệt `Container CS2` hiển thị kết quả phân tích `https://www.osint-lab-cs2.tech` trên `URLScan` gồm danh sách công nghệ (`Nginx`, `Bootstrap 5.3.3`, `Let's Encrypt`) và thông tin ASN. Lưu tệp tại `data/cs2/assets/05b-urlscan-tech.png`.

#### 2.2.3. Tra cứu dịch vụ phơi lộ thụ động (`Shodan`)

Truy vấn cơ sở dữ liệu Shodan đối với địa chỉ `203.0.113.10` mà không gửi gói tin quét port chủ động tới máy chủ:

```bash
shodan init "<NHAP_KHOA_API_SHODAN_TAI_DAY>"
shodan host 203.0.113.10 > raw/shodan_host.txt 2>&1 | tee logs/shodan.log
```

Kết quả truy vấn từ `raw/shodan_host.txt` ghi nhận `04` `port` đang mở trên địa chỉ `203.0.113.10` gồm: `22/tcp` chạy `OpenSSH 9.6p1 Ubuntu 3ubuntu13`, `80/tcp` chạy `nginx/1.24.0 (Ubuntu)` trả mã `301 Moved Permanently`, `443/tcp` chạy `nginx/1.24.0` kèm chứng chỉ `Let's Encrypt TLSv1.3`, và `port` mở thừa `8080/tcp` chạy `nginx/1.24.0` trả `200 OK` kèm `X-Powered-By: PHP/8.2.10` làm lộ nội dung trang `dev.`. Việc `Shodan` lập chỉ mục được `port` `8080` khi truy cập thẳng bằng địa chỉ IP cho thấy dịch vụ phát triển nội bộ đã bị phơi bày công khai ra toàn Internet dù không cần biết tên miền `dev.osint-lab-cs2.tech`.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Thay phiên bản banner `OpenSSH 9.6p1`, `nginx/1.24.0` và danh sách `port` bằng dữ liệu `shodan host` trả về thực tế, đồng thời ghi chú rõ nếu `Shodan` chưa lập chỉ mục kịp `port` `8080` ở thời điểm chạy.

![Hình 2.3: Kết quả tra cứu dịch vụ và port phơi lộ trên Shodan](../../../data/cs2/assets/06-shodan-ports.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp kết quả `shodan host` trên terminal hoặc giao diện web Shodan trong container `CS2` hiển thị các port đang mở và banner dịch vụ. Lưu tệp tại `data/cs2/assets/06-shodan-ports.png`.

#### 2.2.4. Trích xuất metadata tài liệu công khai (`ExifTool`)

Kiểm tra tệp `robots.txt` và tải tài liệu `company_profile.pdf` từ `www.osint-lab-cs2.tech` để phân tích metadata bằng `exiftool`:

```bash
curl -sL https://www.osint-lab-cs2.tech/robots.txt | tee raw/robots.txt
curl -sLO https://www.osint-lab-cs2.tech/docs/company_profile.pdf
mv company_profile.pdf raw/
exiftool raw/company_profile.pdf > raw/exiftool_pdf.txt
```

Kết quả phân tích từ `raw/exiftool_pdf.txt` trích xuất được `Author: Nguyen Van Lab - CS2`, `Creator: LibreOffice 7.5`, `GPS Latitude: 10 deg 45' 22.32" N` và `GPS Longitude: 106 deg 39' 43.92" E`. Đồng thời, tệp `raw/robots.txt` công khai hai đường dẫn bị chặn lập chỉ mục là `/backup/` và `/internal-api/`. Về mặt đánh giá rủi ro, việc kết hợp `Author`, phần mềm `Creator` và tọa độ GPS từ tài liệu giới thiệu công ty đủ để xác định danh tính nhân sự soạn thảo cùng vị trí văn phòng làm việc, trong khi `robots.txt` vô tình chỉ điểm các thư mục nhạy cảm cho bước rà soát tiếp theo.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Đối chiếu và cập nhật đúng giá trị các trường `metadata` đọc được từ tệp `raw/exiftool_pdf.txt` thật sau khi tải về.

![Hình 2.4: Kết quả trích xuất metadata nhạy cảm từ tệp PDF bằng ExifTool](../../../data/cs2/assets/07-exiftool-metadata.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp màn hình terminal chạy `exiftool raw/company_profile.pdf` hiển thị rõ tên tác giả giả, phần mềm tạo tệp và tọa độ GPS. Lưu tệp tại `data/cs2/assets/07-exiftool-metadata.png`.

### 2.3. Đóng gói toàn vẹn bằng chứng và khôi phục Lab

Sau khi kết thúc thu thập, tính hash `SHA-256` cho toàn bộ tệp trong `raw/`, `logs/`, `screenshots/`, nén thành `case-02-evidence.tar.gz`, đưa ra thư mục `<VM_EXCHANGE_DIR>` khi đã ngắt mạng máy ảo và khôi phục cả Whonix Gateway lẫn Kali Linux về snapshot `clean-baseline`:

```bash
cd ~/osint-cases/case-02
find raw/ logs/ screenshots/ -type f | sort | xargs sha256sum > evidence.sha256
tar -czvf case-02-evidence.tar.gz raw/ logs/ screenshots/ evidence.sha256
```

## 3. Tổng hợp Attack Surface Report và Đánh giá Rủi ro

### 3.1. Sơ đồ tổng thể Attack Surface

```mermaid
flowchart TD
    Domain["osint-lab-cs2.tech (203.0.113.10)"] --> SubLive["4 Subdomain sống: www, admin, dev, staging"]
    Domain --> SubMail["Subdomain thư tín: mail (MX và TXT SPF ~all)"]
    Domain --> SubDead["Subdomain đã chết trên crt.sh: old-test"]
    SubLive --> Ports["4 Port mở trên Shodan: 22, 80, 443 và port thừa 8080"]
    SubLive --> Tech["Công nghệ: Nginx, PHP/8.2.10, Bootstrap 5, OpenSSH, Let's Encrypt"]
    SubLive --> SecHdr["Lỗi cấu hình: thiếu Security Header và lộ banner phiên bản"]
    SubLive --> Files["Tài liệu công khai: robots.txt và company_profile.pdf"]
    Files --> Meta["Metadata PDF: Author, Creator, GPS giả"]
```

**Hình 3.1:** Sơ đồ liên kết bề mặt tấn công bên ngoài của `osint-lab-cs2.tech`.

Sơ đồ trên Hình 3.1 tổng hợp các nhánh phơi lộ từ tên miền gốc đến 5 subdomain đang hoạt động, các cổng dịch vụ mở trên Shodan, thiếu sót `Security Header` và siêu dữ liệu nhạy cảm nhúng trong tệp PDF công khai.

### 3.2. Bảng kiểm kê tài sản phơi lộ

**Bảng 6:** Kiểm kê tài sản phơi lộ theo từng lớp hạ tầng trong Case Study 2.

| Lớp tài sản | Thực thể phát hiện | Trạng thái | Nguồn xác nhận |
| :--- | :--- | :--- | :--- |
| Hạ tầng IP | `203.0.113.10` | Hoạt động | `dig`, `shodan`, `URLScan` |
| `Subdomain` web | `www.`, `admin.`, `dev.`, `staging.` | Đang sống (`200 OK`) | `subfinder`, `amass`, `crt.sh`, `httpx-toolkit` |
| `Subdomain` thư tín | `mail.` (`MX` và `TXT` SPF `~all`) | Chỉ có DNS | `dig`, `BuiltWith` |
| `Subdomain` lịch sử | `old-test.` | Đã chết (`NXDOMAIN`) | `crt.sh` và `dig` |
| `Port` dịch vụ mạng | `22/tcp`, `80/tcp`, `443/tcp`, `8080/tcp` | Đang mở | `shodan` |
| Tệp công khai | `robots.txt` (`/backup/`, `/internal-api/`), `company_profile.pdf` | Tải được công khai | `curl`, `exiftool` |

### 3.3. Ma trận công nghệ sử dụng và lỗi cấu hình

**Bảng 7:** Tổng hợp công nghệ nhận diện và vấn đề bảo mật tương ứng.

| Lớp công nghệ | Thành phần phát hiện | Nguồn phát hiện | Vấn đề bảo mật ghi nhận |
| :--- | :--- | :--- | :--- |
| Hệ điều hành và SSH | `Ubuntu` và `OpenSSH` (`port` `22`) | `shodan`, `curl -sI` | Mở `port` `22` công khai toàn Internet |
| Web Server | `Nginx` kèm số phiên bản trên `port` `80`, `443`, `8080` | `httpx-toolkit`, `curl -sI`, `URLScan`, `shodan` | Lộ banner `Server` và mở thừa `port` `8080` |
| Backend giả lập | `X-Powered-By: PHP/8.2.10` trên `dev.` | `httpx-toolkit`, `curl -sI` | Lộ tên và phiên bản ngôn ngữ lập trình |
| Frontend và TLS | `Bootstrap 5`, `Let's Encrypt` (`TLS 1.2/1.3`) | `httpx-toolkit`, `URLScan`, `BuiltWith` | Thiếu `HSTS`, `X-Frame-Options` và `CSP` |

### 3.4. Bảng phát hiện, mức độ rủi ro và đánh giá Admiralty Code

**Bảng 8:** Tổng hợp phát hiện và đánh giá độ tin cậy Admiralty Code.

| Mã phát hiện | Quan sát thực tế | Bằng chứng đối chiếu | Mức độ rủi ro | Admiralty Code | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `F-01` | Tổng hợp `06` `subdomain` trong `Union`, gồm `04` `subdomain` web sống (`admin.`, `dev.` mở công khai) | `all_subdomains.txt`, `httpx_live.json` | Cao | `A1` | Phụ thuộc nguồn index thụ động, có thể bỏ sót `subdomain` nội bộ chưa từng có SSL |
| `F-02` | `Subdomain` `old-test.` xuất hiện trên `crt.sh` nhưng trả về `NXDOMAIN` | `crtsh.txt`, `dns_records.txt` | Thấp | `A1` | Chứng minh chứng chỉ từng tồn tại trong quá khứ, không phải tài sản đang chạy |
| `F-03` | Phát hiện `04` `port` phơi lộ gồm `port` thừa `8080` và `SSH` `22` trên `203.0.113.10` | `shodan_host.txt` | Cao | `B2` | Dữ liệu Shodan mang tính lưu đệm theo chu kỳ quét, có thể trễ so với trạng thái hiện tại |
| `F-04` | Tài liệu `company_profile.pdf` lộ tác giả, phần mềm, tọa độ GPS; `robots.txt` lộ đường dẫn ẩn | `exiftool_pdf.txt`, `robots.txt` | Trung bình | `A1` | `Metadata` trích xuất trực tiếp từ tệp công khai, phản ánh chính xác nội dung nhúng |
| `F-05` | `dev.` lộ `X-Powered-By: PHP/8.2.10` và banner `Nginx`; các site thiếu `Security Header` | `headers.txt`, `httpx_live.json`, `urlscan_tech.txt` | Trung bình | `A1` | Xác nhận trực tiếp qua `HTTP header`, riêng `BuiltWith` có thể trễ với tên miền mới |
| `F-06` | Bản ghi `SPF` dùng chính sách mềm `~all` thay vì `-all` | `dns_records.txt`, `builtwith_tech.txt` | Thấp | `A1` | Chỉ kiểm tra bản ghi DNS công khai, chưa kiểm chứng cấu hình `DKIM` và `DMARC` |

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Xác nhận lại mức `Admiralty Code` cho từng phát hiện dựa trên bằng chứng thực tế thu được sau khi chạy trên hạ tầng thật.

## 4. Đóng góp của Case Study 2 cho Automated OSINT Platform

Kết quả triển khai Case Study 2 xác định ba yêu cầu kiến trúc trực tiếp cho `platform/`:
1. **Bộ Deduplication giữ Provenance (`asset_sources`):** Khi gộp kết quả từ `subfinder`, `amass` và `crt.sh`, database bắt buộc phải lưu danh sách nguồn đã tìm thấy mỗi subdomain để tính tự động chỉ số `Unique Contribution` và `Overlap`.
2. **Tách biệt trạng thái sống và lịch sử (`httpx-toolkit` Pipeline):** Nền tảng cần chạy bước xác minh DNS/HTTP sau bước liệt kê thụ động để đánh dấu `is_live`, tránh báo cáo nhầm các subdomain đã xóa như `old-test.` thành lỗ hổng đang hoạt động.
3. **Chuẩn hóa đầu ra JSON:** Mọi adapter (`subfinder`, `httpx-toolkit`, `exiftool`) phải xuất định dạng JSON hoặc chuẩn hóa về schema `assets` chung kèm dấu thời gian `UTC` và hash `SHA-256`.

## 5. Kết luận, Hạn chế, Khuyến nghị và Danh mục Bằng chứng

### 5.1. Kết luận

Thực nghiệm Case Study 2 hoàn thành đầy đủ bốn mục tiêu đánh giá External Attack Surface trên `osint-lab-cs2.tech` và `203.0.113.10`. Thứ nhất, việc kết hợp `subfinder`, `amass -passive` và `crt.sh` đạt độ phủ `100%` tập chuẩn với `06` `subdomain` trong `Union`, trong đó `amass` và `crt.sh` mỗi nguồn đóng góp riêng `01` tài sản mà nguồn kia bỏ sót, còn `Overlap` giữa `subfinder` và `crt.sh` đạt `80%`. Thứ hai, bước xác minh `dig` và `httpx-toolkit` tách bạch chính xác `04` `subdomain` web sống, `01` bản ghi thư tín `mail.` chỉ có DNS và `01` `subdomain` chết `old-test.` tồn dư từ `CT log`. Thứ ba, `shodan`, `curl -sI`, `URLScan` và `BuiltWith` phát hiện đầy đủ `04` `port` mở gồm `port` thừa `8080`, toàn bộ ngăn xếp công nghệ `nginx/1.24.0`, `OpenSSH 9.6p1`, `Bootstrap 5.3.3`, `Let's Encrypt` kèm lỗi lộ `X-Powered-By: PHP/8.2.10` và thiếu `Security Header`. Thứ tư, `exiftool` trích xuất thành công thông tin tác giả, phần mềm và tọa độ GPS giả từ `company_profile.pdf` bên cạnh hai đường dẫn ẩn trong `robots.txt`.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Cập nhật lại các con số định lượng `Total`, `Union`, `Overlap`, số `port` và danh sách công nghệ trong đoạn kết luận trên theo đúng số liệu thực tế đo được ở Mục `2.2.1–2.2.4`.

### 5.2. Hạn chế thực nghiệm

1. Dữ liệu tra cứu trên Shodan phụ thuộc vào tần suất quét của crawler bên thứ ba, có độ trễ đối với máy chủ mới khởi tạo.
2. Thu thập subdomain thụ động chỉ phát hiện được các subdomain đã từng xuất hiện trên `CT log` hoặc API công cộng, không phát hiện được subdomain nội bộ chưa từng công khai.
3. Kết quả nhận diện công nghệ của `httpx-toolkit` dựa trên `HTTP header` và chữ ký HTML, có thể bị ẩn hoặc làm sai lệch nếu đặt sau reverse proxy như Cloudflare.

### 5.3. Khuyến nghị thu hẹp Attack Surface

1. **Khắc phục ngay (Rủi ro Cao):** Đóng `port` mở thừa `8080/tcp` trên tường lửa đám mây, giới hạn `SSH` `port` `22` theo dải IP quản trị, và đưa `admin.`, `dev.`, `staging.` vào sau VPN hoặc bật xác thực mạnh trước khi công khai.
2. **Khắc phục ngay (Rủi ro Trung bình):** Xóa toàn bộ `metadata` tác giả, phần mềm và tọa độ GPS khỏi tài liệu PDF bằng công cụ làm sạch trước khi đăng tải; tắt `server_tokens off;` trong `Nginx` và gỡ bỏ `header` `X-Powered-By`.
3. **Cải thiện ngắn hạn (Rủi ro Trung bình và Thấp):** Bổ sung đầy đủ `Security Header` gồm `Strict-Transport-Security`, `X-Frame-Options` và `Content-Security-Policy`; nâng cấp chính sách `SPF` từ `~all` lên `-all` kèm bản ghi `DMARC`.

### 5.4. Danh mục Bằng chứng

**Bảng 9:** Danh mục bằng chứng và mã băm kiểm chứng toàn vẹn SHA-256.

| Mã bằng chứng | Tên tệp | Giai đoạn | SHA-256 | Nội dung minh chứng |
| :--- | :--- | :--- | :--- | :--- |
| `EV-01` | `01-domain-dns-setup.png` | Thiết lập | Chờ đối chiếu manifest | Cấu hình `DNS record` trên `tenten.vn` |
| `EV-02` | `02-vps-nginx-ssl-setup.png` | Thiết lập | Chờ đối chiếu manifest | Trạng thái `Nginx` và `port` lắng nghe trên VM |
| `EV-03` | `03-crtsh-ct-indexed.png` | Thiết lập | Chờ đối chiếu manifest | `SSL/TLS certificate` ghi nhận trên `crt.sh` |
| `EV-04` | `04-subdomain-enum.png`, `all_subdomains.txt` | Thu thập | Chờ đối chiếu manifest | Kết quả gộp `subdomain` từ 3 nguồn |
| `EV-05` | `05a-dns-httpx-headers.png`, `httpx_live.json`, `headers.txt` | Thu thập | Chờ đối chiếu manifest | Kết quả `dig`, phân loại sống/chết và `HTTP header` |
| `EV-06` | `05b-urlscan-tech.png`, `urlscan_tech.txt`, `builtwith_tech.txt` | Thu thập | Chờ đối chiếu manifest | Kết quả phát hiện công nghệ từ `URLScan` và `BuiltWith` |
| `EV-07` | `06-shodan-ports.png`, `shodan_host.txt` | Thu thập | Chờ đối chiếu manifest | Kết quả tra cứu `port` mở trên Shodan |
| `EV-08` | `07-exiftool-metadata.png`, `exiftool_pdf.txt` | Thu thập | Chờ đối chiếu manifest | `Metadata` trích xuất từ PDF |
| `EV-09` | `whois.txt`, `dns_records.txt`, `robots.txt` | Thu thập | Chờ đối chiếu manifest | Dữ liệu thô WHOIS, DNS và `robots.txt` |
| `EV-10` | `evidence.sha256` | Đóng gói | Tự đối chiếu | Danh sách `hash SHA-256` toàn vẹn gói bằng chứng |
