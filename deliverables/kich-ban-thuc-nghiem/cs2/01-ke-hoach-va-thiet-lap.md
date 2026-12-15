# Case Study 2: Kế hoạch và Thiết lập Thực nghiệm Đánh giá External Attack Surface

## 1. Thông tin chung

**Bảng 1:** Thông tin chung và cấu hình mục tiêu thực nghiệm Case Study 2.

| Thuộc tính | Nội dung |
| :--- | :--- |
| Mã tình huống | Case Study 2 |
| Chủ đề thực nghiệm | Đánh giá External Attack Surface (EASM) và đo lường độ phủ công cụ OSINT |
| Thời gian triển khai dự kiến | `Ngày D` đến `Ngày D+7` |
| Múi giờ chuẩn lưu trữ log | `UTC` |
| Môi trường thực thi | Kali Linux VM và Whonix Gateway, khôi phục snapshot `clean-baseline` theo `cai-dat-lab.md` |

## 2. Kịch bản và Thiết kế Hạ tầng Mục tiêu

### 2.1. Bối cảnh và mô hình tổng quan

Nhóm tự dựng một hạ tầng mục tiêu hoàn chỉnh đóng vai tổ chức giả lập sở hữu tên miền `osint-lab-cs2.tech` và máy chủ đám mây `203.0.113.10`. Sau khi hạ tầng đi vào hoạt động và được các hệ thống công khai trên Internet lập chỉ mục, nhóm chuyển sang vai trò chuyên viên phân tích để đánh giá bề mặt tấn công từ bên ngoài mà không dùng công cụ dò quét chủ động xâm nhập sâu. Thực nghiệm kiểm chứng bốn năng lực cốt lõi: tổng hợp `subdomain` từ nhiều nguồn thụ động, phân biệt dịch vụ đang chạy với `DNS record` cũ đã ngừng hoạt động, phát hiện `port` dịch vụ mở thừa và trích xuất `metadata` nhạy cảm từ tài liệu công khai.

```mermaid
flowchart TD
    subgraph L1["Tầng 1: Tên miền và DNS tại tenten.vn"]
        D0["Tên miền gốc: osint-lab-cs2.tech"]
        D1["5 A record sống: @, www, admin, dev, staging"]
        D2["1 A record tạo bẫy chết: old-test"]
        D3["Email DNS: MX mail và TXT SPF"]
    end

    subgraph L2["Tầng 2: Cloud VM 203.0.113.10"]
        FW["Firewall mở 4 port: 22, 80, 443, 8080"]
        NG["Nginx điều hướng theo Host header"]
        W1["/var/www/www: company_profile.pdf và robots.txt"]
        W2["/var/www/admin và /var/www/staging"]
        W3["/var/www/dev: chạy thêm ở port 8080"]
    end

    subgraph L3["Tầng 3: Dấu vết công khai cho OSINT"]
        CT["crt.sh lưu lịch sử 5 SSL/TLS certificate"]
        SH["Shodan lập chỉ mục IP và 4 port mở"]
        EX["Tệp công khai để curl và exiftool đọc metadata"]
    end

    D0 --> D1 & D2 & D3
    D1 --> FW
    FW --> NG
    NG --> W1 & W2 & W3
    W1 --> EX
    D1 & D2 --> CT
    FW --> SH
```

**Hình 2.1a:** Kiến trúc hạ tầng giả lập ba tầng phục vụ kiểm chứng bề mặt tấn công bên ngoài.

Giải thích kiến trúc ba tầng từ gốc đến ngọn:

- **Tầng 1** là phần danh bạ tên miền do quản trị viên tổ chức cấu hình tại `tenten.vn`, nơi các `A record` cùng trỏ về một địa chỉ IP `203.0.113.10`. Riêng `old-test.` ban đầu được trỏ về máy chủ để xin chứng chỉ, sau đó bị xóa `A record` nhằm tạo tình huống hệ thống cũ đã tắt nhưng dấu vết lịch sử vẫn còn.
- **Tầng 2** là máy chủ đám mây duy nhất tiếp nhận toàn bộ lưu lượng mạng. Tường lửa mở `04` `port` gồm `22`, `80`, `443` và `port` thừa `8080`. Bên trong máy chủ, `Nginx` đọc `HTTP header` trường `Host` của từng yêu cầu gửi đến để dẫn vào đúng thư mục web tương ứng là `/var/www/www/`, `/var/www/admin/`, `/var/www/dev/` và `/var/www/staging/`.
- **Tầng 3** là các dấu vết phát sinh tự nhiên trên Internet để công cụ OSINT thu thập thụ động: `crt.sh` lưu `CT log` của `SSL/TLS certificate` thuộc cả `05` `subdomain` từng được cấp phát, `Shodan` quét định kỳ để ghi nhận các `port` đang mở trên `203.0.113.10`, còn `www.` phơi bày `robots.txt` và `company_profile.pdf` chứa `metadata` giả lập.

> **[SỐ LIỆU MÔ PHỎNG — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Tên miền `osint-lab-cs2.tech` và địa chỉ IP `203.0.113.10` trong tài liệu này là giá trị mô phỏng đại diện; thay bằng tên miền đã mua trên `tenten.vn` và địa chỉ IP Public thật của Cloud VM sau khi khởi tạo.

### 2.2. Danh sách tài sản mục tiêu làm chuẩn đối chiếu

Để đo lường chính xác tỷ lệ phát hiện đúng và tỷ lệ bỏ sót của từng công cụ ở File `02`, nhóm thiết lập `06` `subdomain` và `04` `port` dịch vụ chuẩn trên `osint-lab-cs2.tech` và `203.0.113.10`:

**Bảng 2:** Danh mục tài sản giả lập và mục đích kiểm chứng OSINT trong Case Study 2.

| Tài sản giả lập | Vai trò trong tổ chức | Trạng thái và cấu hình chính | Mục đích kiểm chứng OSINT |
| :--- | :--- | :--- | :--- |
| `osint-lab-cs2.tech` | Tên miền gốc của tổ chức | Hoạt động, trỏ `A record` về `203.0.113.10` | Kiểm tra thông tin đăng ký qua `whois`, `dig`, `httpx-toolkit`, `shodan` |
| `www.`, `admin.`, `dev.`, `staging.` | Bốn trang web chính, quản trị, phát triển và thử nghiệm | Hoạt động `HTTP`/`HTTPS` qua `Nginx`; `www.` nhúng `Bootstrap 5`, `dev.` gắn `X-Powered-By: PHP/8.2.10` | Kiểm chứng độ phủ `subfinder`, `amass`, `crt.sh`, trạng thái sống và công nghệ qua `httpx-toolkit`, `curl`, `URLScan`, `BuiltWith` |
| `mail.` | Máy chủ thư tín nội bộ | Chỉ cấu hình `MX` và `TXT` record SPF | Kiểm chứng khả năng phân giải bản ghi thư và cấu hình bảo mật tên miền |
| `old-test.` | Hệ thống thử nghiệm cũ đã ngừng vận hành | Đã chết sau khi xóa `A record` hậu cấp chứng chỉ | Kiểm chứng khả năng loại bỏ dữ liệu lịch sử chết từ `crt.sh` bằng `httpx-toolkit` |
| `port` `22`, `80`, `443`, `8080` | `Port` quản trị, web chuẩn và `port` phát triển mở thừa | Đang mở trên tường lửa; `8080` trỏ vào `/var/www/dev/` kèm `X-Powered-By: PHP/8.2.10` | Kiểm chứng phát hiện dịch vụ phơi lộ và `port` thừa trên `shodan` |
| `robots.txt` và `company_profile.pdf` | Tệp cấu hình tìm kiếm và hồ sơ giới thiệu công ty | Công khai trên `www.`; PDF nhúng `Author: Nguyen Van Lab - CS2`, `Creator: LibreOffice 7.5` và tọa độ giả `10.7562 N, 106.6622 E` | Kiểm chứng khả năng đọc đường dẫn ẩn (`/backup/`, `/internal-api/`) và trích xuất `metadata` bằng `curl`, `exiftool` |

## 3. Phạm vi và Quy tắc An toàn

Toàn bộ thực nghiệm Case Study 2 tuân thủ bản Quy tắc Giao ước Phạm vi chung tại `deliverables/pham-vi-roe/roe-va-pham-vi.md`.

### 3.1. Tài sản trong phạm vi

- **Tên miền thuộc sở hữu nhóm:** `osint-lab-cs2.tech` đăng ký tại `tenten.vn`, kèm ảnh chụp hóa đơn đã che thông tin thanh toán làm bằng chứng sở hữu.
- **Máy chủ thuộc sở hữu nhóm:** Cloud VM trên AWS EC2 hoặc GCP Compute Engine có địa chỉ IP `203.0.113.10`.

### 3.2. Quy tắc tuân thủ và bảo vệ dữ liệu

- Mọi lệnh thu thập chỉ nhắm vào `osint-lab-cs2.tech` và `203.0.113.10`; tuyệt đối không mở rộng phạm vi quét sang các tên miền hoặc địa chỉ IP lân cận của nhà cung cấp đám mây.
- Ưu tiên kỹ thuật thu thập thụ động như `subfinder`, `amass -passive`, `crt.sh` và `shodan`; chỉ gửi yêu cầu `HTTP GET` kiểm tra trạng thái sống qua `httpx-toolkit` và tải tệp công khai bằng `curl` trên chính hạ tầng do nhóm sở hữu.
- Không nhúng thông tin cá nhân thật vào tệp `company_profile.pdf`; sử dụng tên tác giả giả và tọa độ địa lý giả lập.

## 4. Quy trình Thiết lập Hạ tầng Mục tiêu

Quá trình chuẩn bị máy trạm phân tích tuân thủ mô hình cô lập tại `cai-dat-lab.md`, kết hợp dựng hạ tầng mục tiêu trên đám mây:

**Bảng 3:** Cấu hình môi trường phòng lab cô lập áp dụng cho Case Study 2.

| Thành phần môi trường | Cấu hình vận hành | Mục đích sử dụng |
| :--- | :--- | :--- |
| Máy Host | Windows 11, Proton VPN giao thức `WireGuard` bật `Kill Switch` | Ẩn IP thật khi thao tác quản trị |
| Cổng định tuyến | Whonix Gateway CLI, `1280 MB RAM`, `1 vCPU` | Định tuyến lưu lượng OSINT qua Tor |
| Máy trạm phân tích | Kali Linux VM, `3584 MB RAM`, `2 vCPU`, `Internal Network: Whonix` | Chạy công cụ thu thập Case Study 2 |
| Trạng thái và trình duyệt | Snapshot `clean-baseline`; Firefox ESR dùng `Container CS2`, tắt WebRTC | Cô lập cookie và chống nhiễu |
| Hạ tầng mục tiêu | Cloud VM Ubuntu (`203.0.113.10`) và tên miền `osint-lab-cs2.tech` | Đóng vai hạ tầng tổ chức giả lập |

Lộ trình thời gian thiết lập dự kiến trước khi chạy thu thập:

**Bảng 4:** Dòng thời gian thiết lập hạ tầng giả lập Case Study 2 theo chuẩn UTC.

| Mốc thời gian (`UTC`) | Hoạt động thiết lập | Kết quả cần đạt |
| :--- | :--- | :--- |
| `Ngày D (00:00–02:00)` | Tạo Cloud VM, mở port Firewall, trỏ DNS tại `tenten.vn`, cài Nginx, tạo PDF giả và chạy `certbot` | Hạ tầng web và SSL hoạt động đầy đủ |
| `Ngày D+1` | Kiểm tra `old-test.` đã lên `crt.sh`, sau đó xóa `A` record của `old-test.` tại `tenten.vn` | Tạo xong `5` subdomain sống và `1` subdomain chết |
| `Ngày D+3` đến `D+7` | Theo dõi `shodan.io` đến khi crawler lập chỉ mục xong `203.0.113.10` | Sẵn sàng chạy quy trình thu thập ở File `02` |

### 4.1. Khởi tạo Cloud VM và cấu hình DNS record

Bước này dựng máy chủ ảo Ubuntu trên đám mây, mở các port mạng theo thiết kế và trỏ DNS record từ `tenten.vn` về `203.0.113.10`:

1. Khởi tạo máy ảo Ubuntu Server gói miễn phí trên AWS EC2 hoặc GCP Compute Engine, ghi nhận địa chỉ IP công cộng `203.0.113.10`.
2. Trong mục **Security Group** trên AWS hoặc **VPC Firewall** trên GCP, mở kết nối `Inbound TCP` cho các port `22`, `80`, `443` và `8080`.
3. Đăng nhập trang quản trị DNS của `tenten.vn`, khai báo đầy đủ các `DNS record` theo bảng chuẩn sau:

**Bảng 5:** Cấu hình bản ghi DNS của tên miền `osint-lab-cs2.tech` trước khi thu thập.

| Loại `record` | Tên bản ghi (`Host`) | Giá trị trỏ về (`Value`) | `TTL` (giây) |
| :--- | :--- | :--- | :--- |
| `A` | `@`, `www`, `admin`, `dev`, `staging`, `old-test` | `203.0.113.10` | `300` |
| `MX` | `@` (độ ưu tiên `10`) | `mail.osint-lab-cs2.tech` | `300` |
| `TXT` | `@` | `"v=spf1 ~all"` | `300` |

Sau khi lưu `DNS record`, lưu ảnh chụp màn hình bảng quản trị DNS tại `tenten.vn` làm bằng chứng sở hữu và đối chiếu cấu hình, đảm bảo đã che email đăng nhập, số điện thoại và mã tài khoản cá nhân.

![Hình 1.1: Cấu hình DNS record của tên miền mục tiêu trên trang quản trị tenten.vn](../../../data/cs2/assets/01-domain-dns-setup.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp bảng cấu hình các `A`, `MX`, `TXT` record của tên miền thật trên `tenten.vn` sau khi đã che email và thông tin cá nhân. Lưu tệp tại `data/cs2/assets/01-domain-dns-setup.png`.

### 4.2. Cài đặt Nginx, tài liệu chứa metadata và SSL/TLS certificate

Bước này triển khai dịch vụ web trên Cloud VM, tạo tệp tài liệu chứa metadata giả lập và xin `SSL/TLS certificate` Let's Encrypt cho từng subdomain nhằm ghi nhận dấu vết lên `CT log` của `crt.sh`:

1. Kết nối SSH vào Cloud VM, cập nhật hệ thống, cài đặt `nginx`, `certbot`, `libimage-exiftool-perl` và `python3`:

```bash
sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx libimage-exiftool-perl python3
```

2. Tạo thư mục gốc và tệp `index.html` phân biệt cho từng subdomain gồm `www`, `admin`, `dev`, `staging` và `old-test`, đồng thời tạo `robots.txt` lộ đường dẫn giả lập:

```bash
sudo mkdir -p /var/www/{www/docs,admin,dev,staging,old-test}
for sub in www admin dev staging old-test; do
    echo "<html><head><title>CS2 - $sub</title></head><body><h1>$sub.osint-lab-cs2.tech</h1></body></html>" | sudo tee /var/www/$sub/index.html > /dev/null
done
echo '<html><head><title>CS2 - www</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"></head><body><h1>www.osint-lab-cs2.tech</h1></body></html>' | sudo tee /var/www/www/index.html > /dev/null
printf "User-agent: *\nDisallow: /backup/\nDisallow: /internal-api/\n" | sudo tee /var/www/www/robots.txt
```

3. Tạo tệp `company_profile.pdf` hợp lệ bằng Python và nhúng trực tiếp metadata giả gồm `Author`, `Creator` và tọa độ GPS giả bằng `exiftool`:

```bash
python3 -c "open('/tmp/company_profile.pdf','wb').write(b'%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R>>endobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000052 00000 n \n0000000101 00000 n \ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n169\n%%EOF\n')"
exiftool -overwrite_original -Author="Nguyen Van Lab - CS2" -Creator="LibreOffice 7.5" -XMP:GPSLatitude="10.7562 N" -XMP:GPSLongitude="106.6622 E" /tmp/company_profile.pdf
sudo mv /tmp/company_profile.pdf /var/www/www/docs/company_profile.pdf
```

4. Tạo tệp cấu hình Virtual Host tại `/etc/nginx/sites-available/cs2.conf` phục vụ từng subdomain trên port `80` và mở port thừa `8080`, sau đó kích hoạt và tải lại Nginx:

```bash
sudo tee /etc/nginx/sites-available/cs2.conf > /dev/null << 'EOF'
server {
    listen 80;
    server_name osint-lab-cs2.tech www.osint-lab-cs2.tech;
    root /var/www/www;
    index index.html;
}
server {
    listen 80;
    server_name admin.osint-lab-cs2.tech;
    root /var/www/admin;
    index index.html;
}
server {
    listen 80;
    server_name dev.osint-lab-cs2.tech;
    root /var/www/dev;
    index index.html;
    add_header X-Powered-By "PHP/8.2.10";
}
server {
    listen 80;
    server_name staging.osint-lab-cs2.tech;
    root /var/www/staging;
    index index.html;
}
server {
    listen 80;
    server_name old-test.osint-lab-cs2.tech;
    root /var/www/old-test;
    index index.html;
}
server {
    listen 8080;
    server_name _;
    root /var/www/dev;
    index index.html;
    add_header X-Powered-By "PHP/8.2.10";
}
EOF
sudo ln -sf /etc/nginx/sites-available/cs2.conf /etc/nginx/sites-enabled/cs2.conf
sudo nginx -t && sudo systemctl reload nginx
```

5. Cấp `SSL/TLS certificate` miễn phí của Let's Encrypt riêng lẻ cho từng subdomain để các subdomain được ghi nhận vào `CT log` công khai trên `crt.sh`:

```bash
sudo certbot --nginx -d osint-lab-cs2.tech -d www.osint-lab-cs2.tech -d admin.osint-lab-cs2.tech -d dev.osint-lab-cs2.tech -d staging.osint-lab-cs2.tech -d old-test.osint-lab-cs2.tech
```

6. Sau khi kiểm tra `SSL/TLS certificate` của `old-test.osint-lab-cs2.tech` đã xuất hiện trên `https://crt.sh/?q=%25.osint-lab-cs2.tech`, quay lại trang quản trị `tenten.vn` xóa `A` record của `old-test` để tạo tình huống subdomain cũ đã ngừng hoạt động.

![Hình 1.2: Trạng thái dịch vụ Nginx và các port đang lắng nghe trên Cloud VM](../../../data/cs2/assets/02-vps-nginx-ssl-setup.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ terminal trên Cloud VM hiển thị kết quả `sudo nginx -t` thành công và lệnh `ss -tulpn` cho thấy port `22`, `80`, `443`, `8080` đang lắng nghe. Lưu tệp tại `data/cs2/assets/02-vps-nginx-ssl-setup.png`.

![Hình 1.3: SSL/TLS certificate của các subdomain đã được ghi nhận trên crt.sh](../../../data/cs2/assets/03-crtsh-ct-indexed.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp giao diện trình duyệt truy cập `https://crt.sh/?q=%25.osint-lab-cs2.tech` hiển thị danh sách `SSL/TLS certificate` đã cấp cho các subdomain bao gồm cả `old-test.`. Lưu tệp tại `data/cs2/assets/03-crtsh-ct-indexed.png`.

```mermaid
flowchart LR
    Certbot["certbot --nginx"] -->|"Cấp SSL/TLS certificate từng subdomain"| CT["CT log (crt.sh)"]
    CT -->|"Xác nhận có old-test"| DeleteDNS["Xóa A record của old-test tại tenten.vn"]
    DeleteDNS --> GroundTruth["Tạo xong 5 subdomain sống và 1 subdomain chết"]
```

**Hình 2.3a:** Quy trình tạo lập 5 subdomain hoạt động và 1 subdomain ngưng trỏ DNS.

Việc xóa bản ghi `A` của `old-test.` sau khi chứng chỉ SSL/TLS đã được ghi nhận vào nhật ký minh bạch chứng chỉ (`crt.sh`) tạo ra đối chứng rõ ràng để phân biệt khả năng phát hiện tài sản lịch sử với công cụ kiểm tra trạng thái sống.

## 5. Kế hoạch Công cụ và Dữ liệu Dự kiến

**Bảng 6:** Kế hoạch phân bổ công cụ OSINT và đầu ra dự kiến cho Case Study 2.

| Công cụ | Nhóm nhiệm vụ | Mục đích thực hiện | Đầu ra dự kiến |
| :--- | :--- | :--- | :--- |
| `subfinder` | Liệt kê `subdomain` | Thu thập thụ động từ các nguồn API công cộng | `raw/subfinder.txt` |
| `amass` | Liệt kê `subdomain` | Thu thập thụ động sâu (`amass enum -passive`) để đối chiếu | `raw/amass.txt` |
| `crt.sh` (`curl` + `jq`) | `SSL/TLS certificate` | Truy vấn trực tiếp `CT log` | `raw/crtsh.txt` |
| `dig` và `whois` | Hạ tầng DNS | Lấy `A`, `MX`, `TXT`, `NS` record và thông tin đăng ký | `raw/dns_records.txt`, `raw/whois.txt` |
| `httpx-toolkit` và `curl` | Kiểm tra web sống và header | Phân biệt `subdomain` sống/chết, lấy `status code`, `HTTP header` và công nghệ | `raw/httpx_live.json`, `raw/headers.txt` |
| `URLScan` và `BuiltWith` | Phát hiện công nghệ | Nhận diện thụ động ngăn xếp công nghệ web, ASN và chứng chỉ | `raw/urlscan_tech.txt`, `raw/builtwith_tech.txt` |
| `shodan` | Dịch vụ phơi lộ | Tra cứu thụ động các `port` và banner đã index trên `203.0.113.10` | `raw/shodan_host.txt` |
| `exiftool` | `Metadata` tài liệu | Trích xuất tác giả, phần mềm và tọa độ GPS từ `company_profile.pdf` | `raw/exiftool_pdf.txt` |
