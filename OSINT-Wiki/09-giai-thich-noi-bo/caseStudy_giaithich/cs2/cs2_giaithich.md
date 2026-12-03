# SỔ TAY KỸ THUẬT CASE STUDY 2 — ĐÁNH GIÁ EXTERNAL ATTACK SURFACE (EASM)
## Lộ trình Triển khai Từng Bước, Bức Tranh Tổng Thể và Giải thích Từ Gốc Rễ

> **Cách sử dụng:** Đọc song song với `deliverables/playbooks/cs2/01-ke-hoach-va-thiet-lap.md` (Phần 2) và `02-bao-cao-dieu-tra.md` (Phần 3). Tài liệu đi từ **Bức tranh tổng thể & Bảng khái niệm cốt lõi (Phần 1)** xuống **Từng bước thiết lập hạ tầng (Phần 2)** và **Từng bước khảo sát OSINT (Phần 3)**. Tại mỗi bước, mọi khái niệm, luồng dữ liệu và câu lệnh liên quan được giải thích liền mạch theo mạch nhân – quả.

> **[QUY ƯỚC GIÁ TRỊ MẪU TRONG TOÀN BỘ TÀI LIỆU CS2]:**
> - **`osint-lab-cs2.tech`:** Giá trị mẫu thay thế cho **tên miền chính thức** nhóm đã đăng ký trên `tenten.vn` (cùng các subdomain mẫu `www.`, `admin.`, `dev.`, `staging.`, `mail.`, `old-test.`).
> - **`203.0.113.10`:** Giá trị mẫu thay thế cho **địa chỉ IP Public thật của Cloud VM** (thuê trên AWS EC2 hoặc GCP Compute Engine).
> - **`Nguyen Van Lab - CS2` và tọa độ `10.7562 N, 106.6622 E`:** Dữ liệu giả nhúng vào `company_profile.pdf` phục vụ `ExifTool`.
> - **Các số liệu `4`, `5`, `5`, `6` subdomain và `Overlap = 33,3%`:** Giá trị minh họa kỳ vọng, sẽ được thay bằng số đo thật sau khi chạy thực nghiệm.

---

## PHẦN 1: BỨC TRANH TỔNG THỂ VÀ CÁC KHÁI NIỆM CỐT LÕI

### 1.1 Định vị Case Study 2 trong Kiến trúc EASM

Khác với Case Study 1 (tập trung vào một tệp `.env` rò rỉ), **Case Study 2 (External Attack Surface — EASM)** mô phỏng công việc kiểm toán toàn bộ tài sản kỹ thuật của một tổ chức đang phơi bày ra ngoài Internet công cộng. Vì không được phép quét trái phép tên miền của doanh nghiệp hay trường học thật, nhóm tự đóng cả **hai vai**:
1. **Vai Chủ hạ tầng (`cs2/01`):** Mua tên miền trên `tenten.vn`, dựng một máy chủ **Cloud VM** trên AWS/GCP, dùng phần mềm **Nginx** chia thành nhiều trang web giả lập (`www.`, `admin.`, `dev.`, `staging.`), cố ý mở thừa **port `8080`**, đặt tệp PDF chứa metadata giả, rồi xin chứng chỉ **SSL/TLS** để tên các subdomain được ghi lên sổ cái công khai **`crt.sh`** (và xóa một subdomain `old-test.` để tạo tình huống tài sản đã chết).
2. **Vai Kiểm toán viên OSINT (`cs2/02`):** Đứng từ máy **Kali Linux (Whonix/Tor)** ở nhà, dùng bộ công cụ thụ động và bán thụ động (`Subfinder`, `Amass`, `crt.sh`, `dig`, `whois`, `httpx-toolkit`, `Shodan`, `ExifTool`) để tái dựng lại toàn bộ bề mặt tấn công đó, đo độ phủ giữa các công cụ và đối chiếu với danh sách tài sản chuẩn (`Ground Truth`) đã tạo ở bước 1.

```mermaid
flowchart LR
    B1["Bước 1–2: Tạo Cloud VM + Firewall\n& Trỏ DNS tại tenten.vn"] --> B2["Bước 3: Cài Nginx + /var/www/\n+ cs2.conf + PDF giả GPS"]
    B2 --> B3["Bước 4: Xin SSL Let's Encrypt\n(Lên crt.sh) & Xóa A record old-test."]
    B3 --> B4["Bước 5: Kali Lab chạy\nSubfinder + Amass + crt.sh"]
    B4 --> B5["Bước 6: Lọc sống/chết & Công nghệ\n(dig + whois + httpx-toolkit)"]
    B5 --> B6["Bước 7–8: Quét Shodan + ExifTool\n& Đóng gói SHA-256"]
```

### 1.2 Bảng Tổng hợp Khái niệm và Thuật ngữ Cốt lõi

Trước khi đi vào từng bước, cần nắm rõ bản chất và vai trò của toàn bộ các khái niệm xuyên suốt Case Study 2:

| Khái niệm / Thuật ngữ | Bản chất Kỹ thuật (Under the Hood) | Vai trò trong Case Study 2 |
| :--- | :--- | :--- |
| **`Attack Surface` (`EASM`)** | Tổng hợp mọi điểm tiếp xúc kỹ thuật của tổ chức lộ ra Internet công cộng (`domain`, `subdomain`, `IP`, `port`, `SSL`, tài liệu). | Đối tượng khảo sát chính để lập báo cáo thu hẹp bề mặt tấn công. |
| **`Subdomain`** | Nhánh tên miền đứng trước tên miền gốc (ví dụ `admin.osint-lab-cs2.tech`), trỏ tới dịch vụ hoặc máy chủ riêng. | Mô phỏng các cổng vào nhạy cảm bị quên mở công khai (`admin.`, `dev.`, `staging.`). |
| **`Stale / Dead Subdomain`** | Subdomain từng có `SSL/TLS certificate` trên `crt.sh` nhưng DNS `A` record hiện đã bị xóa (`NXDOMAIN`) và không phản hồi HTTP. | Tạo bằng `old-test.` để kiểm chứng khả năng phân biệt tài sản sống/chết. |
| **`Port` & `Security Group`** | `Port` (`0–65535`) là số hiệu phân biệt từng dịch vụ trên cùng một IP; `Security Group`/`VPC Firewall` là tường lửa đám mây lọc kết nối `Inbound TCP`. | Mở `22`, `80`, `443` và cố ý mở thừa `8080` để `Shodan` phát hiện. |
| **`DNS Record` (`A/MX/TXT/NS`)** | Các bản ghi lưu trên máy chủ DNS của `tenten.vn` để ánh xạ tên miền -> IP (`A`), mail server (`MX`), chính sách SPF (`TXT`) và máy chủ quản lý (`NS`). | Nối `osint-lab-cs2.tech` về `203.0.113.10` và phục vụ bước `dig`. |
| **`Nginx` & `Virtual Host`** | Phần mềm web server duy nhất lắng nghe ở port `80`/`443`/`8080`, đọc dòng `Host:` trong `HTTP header` để chia lưu lượng vào từng thư mục `/var/www/...`. | Cho phép `1` Cloud VM / `1` IP phục vụ cùng lúc `5` trang web khác nhau. |
| **`CT Log` & `crt.sh`** | Sổ cái minh bạch công khai toàn cầu ghi lại mọi `SSL/TLS certificate` từng được cấp; `crt.sh` là trang web tra cứu các sổ cái này. | Nguồn dữ liệu quan trọng giúp `crt.sh`, `Subfinder`, `Amass` thấy các subdomain mới. |
| **`HTTP Status` & `Header`** | Mã `3` chữ số báo kết quả xử lý (`200`, `301`, `403`, `404`) kèm thông tin kỹ thuật (`Server: nginx`) trong phản hồi web. | Giúp `httpx-toolkit` phân biệt web sống/chết và nhận diện công nghệ. |
| **`Shodan` & `Banner`** | Hệ thống crawler quét IPv4 toàn cầu, đọc chuỗi chào dịch vụ (`OpenSSH 8.9`, `Nginx`) trên các port mở và lưu vào cơ sở dữ liệu. | Tra cứu thụ động cổng mở của `203.0.113.10` mà không quét trực tiếp vào VM. |
| **`Metadata` (`EXIF`/`XMP`)** | Thông tin ẩn đính kèm trong tệp PDF/ảnh (`Author`, `Creator`, tọa độ `GPS`) không hiển thị trên mặt chữ văn bản. | Nhúng vào `company_profile.pdf` để kiểm chứng rò rỉ dữ liệu qua `ExifTool`. |
| **`Union`, `Unique`, `Overlap`** | Các phép đo tập hợp: tổng không trùng ($|A \cup B|$), đóng góp riêng ($|A \setminus B|$) và tỷ lệ trùng lặp ($|A \cap B| / |A \cup B|$). | Định lượng hiệu quả bổ sung khi kết hợp `Subfinder`, `Amass` và `crt.sh`. |

### 1.3 Bốn Bẫy Kỹ thuật Dễ Gây Lỗi Nhất Khi Triển khai CS2

> [!IMPORTANT]
> 1. **Không viết `listen 443 ssl;` trong `cs2.conf` trước khi chạy `certbot`:** Lúc mới tạo `cs2.conf`, trên máy chưa có tệp chứng chỉ SSL; viết sẵn `443 ssl` sẽ làm `nginx -t` báo lỗi. Chỉ viết `listen 80;` trước để Let's Encrypt xác minh tên miền, sau đó `certbot --nginx` tự mở `cs2.conf` chèn `listen 443 ssl;`.
> 2. **Tuyệt đối không xin Wildcard SSL (`*.osint-lab-cs2.tech`):** Nếu dùng Wildcard `*`, sổ cái `crt.sh` chỉ ghi `*.osint-lab-cs2.tech` và giấu mất tên `admin.`, `dev.`, `staging.`. Phải truyền từng `-d <subdomain>` riêng lẻ cho `certbot`.
> 3. **Dùng đúng `httpx-toolkit` và bỏ `dig ANY`:** Trên Kali Linux cài từ `apt`, tên lệnh chuẩn là `httpx-toolkit` (không phải `httpx`). Đồng thời nhiều máy chủ DNS từ chối `dig ANY` theo `RFC 8482`, nên phải lặp truy vấn riêng `A`, `MX`, `TXT`, `NS`.
> 4. **Độ trễ lập chỉ mục của `Shodan`:** Cloud VM vừa tạo có thể mất `3–7 ngày` mới được crawler của Shodan quét tới, nên phải dựng VM sớm trước khi chạy File `02`.

---

## PHẦN 2: GIAI ĐOẠN THIẾT LẬP HẠ TẦNG MỤC TIÊU (Song song `cs2/01`)

Toàn bộ giai đoạn thiết lập nhằm tạo ra `Ground Truth` (danh sách tài sản thật do nhóm kiểm soát 100%) trước khi đứng từ Kali Lab quét ngược lại.

```mermaid
sequenceDiagram
    participant Admin as Quản trị viên Lab
    participant Cloud as Cloud VM (203.0.113.10)
    participant DNS as Portal tenten.vn
    participant LE as Let's Encrypt / crt.sh

    Admin->>Cloud: Bước 1: Tạo VM Ubuntu & mở Firewall TCP 22, 80, 443, 8080
    Admin->>DNS: Bước 2: Khai báo A record (www, admin, dev, staging, old-test) & MX/TXT
    Admin->>Cloud: Bước 3: Cài Nginx, tạo /var/www/, robots.txt, PDF giả GPS & cs2.conf
    Admin->>LE: Bước 4a: Chạy certbot --nginx xin SSL từng subdomain (ghi lên crt.sh)
    Admin->>DNS: Bước 4b: Xóa A record của old-test. để tạo 1 subdomain chết
```

### Bước 1: Khởi tạo Cloud VM và Mở Tường lửa (`Port 22, 80, 443, 8080`)

**Chức năng trong tổng thể:** Tạo máy chủ thật chạy 24/24 trên Internet để gán địa chỉ IP `203.0.113.10` và quyết định những cổng mạng nào được phép đi qua lớp tường lửa đám mây.

* **Các khái niệm xuất hiện tại bước này:**
  * **`Port` (Cổng dịch vụ):** Nếu IP `203.0.113.10` là địa chỉ của một tòa nhà, thì `Port` (số từ `0` đến `65535`) là số phòng bên trong để phân biệt từng dịch vụ trên cùng một máy: `22/tcp` (OpenSSH điều khiển VM từ xa), `80/tcp` (HTTP), `443/tcp` (HTTPS), và `8080/tcp` (port web phụ cố ý mở thừa để `Shodan` phát hiện).
  * **`Security Group` (AWS) / `VPC Firewall` (GCP):** Bức tường lửa ảo bao quanh Cloud VM. Mặc định nó chặn toàn bộ kết nối `Inbound TCP` (từ Internet đi vào), nên bắt buộc phải khai báo mở `22, 80, 443, 8080` ở đây thì bên ngoài mới kết nối vào được.

### Bước 2: Khai báo Bảng quản trị DNS tại `tenten.vn`

**Chức năng trong tổng thể:** Nối tên miền mua ở `tenten.vn` vào địa chỉ IP `203.0.113.10` của Cloud VM để bất kỳ công cụ nào gõ tên miền đều tìm đúng tới máy chủ của nhóm.

* **Các khái niệm và bản ghi xuất hiện tại bước này:**
  * **Vị trí Bảng quản trị DNS:** Nằm trong tài khoản quản lý tên miền trên web `tenten.vn`; khi lưu, dữ liệu được đồng bộ lên các máy chủ DNS (`Name Server`, ví dụ `ns1.tenten.vn`).
  * **`A` Record (`Address Record`):** Ánh xạ tên miền sang IPv4. Ví dụ: `admin.osint-lab-cs2.tech. 300 IN A 203.0.113.10` (trong đó `300` là thời gian lưu cache TTL `300 giây`).
  * **`MX` Record (`Mail Exchange`):** Chỉ định máy chủ nhận email kèm độ ưu tiên (`10`). Ví dụ: `osint-lab-cs2.tech. 300 IN MX 10 mail.osint-lab-cs2.tech.`.
  * **`TXT` Record (SPF):** Lưu chính sách chống giả mạo email *Sender Policy Framework*. Ví dụ: `osint-lab-cs2.tech. 300 IN TXT "v=spf1 ~all"`.
  * **`NS` Record (`Name Server`):** Cho biết máy chủ DNS nào đang quản lý tên miền.

### Bước 3: Cài `Nginx`, Tạo `/var/www/`, `robots.txt`, PDF Giả & Cấu hình `cs2.conf`

**Chức năng trong tổng thể:** Thiết lập **1 phần mềm Nginx duy nhất** trên Cloud VM để tiếp nhận lưu lượng từ các port `80`, `443`, `8080` và phân phối chính xác vào `5` thư mục web riêng biệt.

* **Thứ tự bao trùm 5 lớp (Từ ngoài vào trong):**
  ```text
  [1] Cloud VM (IP: 203.0.113.10)
   └── [2] Tường lửa Cloud (Security Group / VPC Firewall: lọc gói tin từ Internet)
        └── [3] Port mạng đang mở (22, 80, 443, 8080)
             ├── Port 22  --> Phần mềm OpenSSH (sshd) để quản trị viên điều khiển VM từ xa
             └── Port 80, 443, 8080 --> Phần mềm Nginx (1 tiến trình duy nhất giữ cả 3 port)
                  └── [4] Virtual Host (server { ... } trong cs2.conf: lọc theo Port + Host header)
                       ├── Port 80/443 + Host: www.*     --> [5] /var/www/www/ (index.html, robots.txt, pdf)
                       ├── Port 80/443 + Host: admin.*   --> [5] /var/www/admin/ (index.html)
                       ├── Port 80/443 + Host: dev.*     --> [5] /var/www/dev/ (index.html)
                       ├── Port 80/443 + Host: staging.* --> [5] /var/www/staging/ (index.html)
                       └── Port 8080   + server_name _   --> [5] /var/www/dev/ (truy cập thẳng bằng IP:8080)
  ```
* **Các khái niệm và cơ chế vận hành tại bước này:**
  * **1 Port chỉ thuộc 1 phần mềm, nhưng 1 phần mềm `Nginx` giữ nhiều Port:** Không thể chạy hai phần mềm khác nhau cùng giữ port `80`, nhưng một tiến trình `Nginx` duy nhất có thể lắng nghe cùng lúc `80`, `443` và `8080`. Toàn bộ các thư mục con trong `/var/www/` không chạy phần mềm riêng mà chỉ là các thư mục chứa tệp tĩnh trên ổ cứng.
  * **`site`, thư mục `/var/www/`, và cách ánh xạ ra URL đầy đủ trên web:**
    * Trong Nginx, `site` là từng trang web đặt trên máy chủ của ta; `/var/www/` là thư mục gốc trên ổ cứng Linux. Nginx **không tự tạo** sẵn các thư mục con mà chỉ tạo sẵn `/var/www/html/`. Ở Bước 3, ta phải tự tạo bằng `mkdir -p` (`www/docs`, `admin`, `dev`, `staging`, `old-test`) rồi tự chép `index.html`, `robots.txt` và `company_profile.pdf` vào.
    * Khi khai báo `root /var/www/www;` cho `www.osint-lab-cs2.tech`, Nginx ánh xạ gốc thư mục `/var/www/www/` tương ứng với gốc `/` trên trình duyệt:
      * `/var/www/www/index.html` → `https://www.osint-lab-cs2.tech/`
      * `/var/www/www/robots.txt` → `https://www.osint-lab-cs2.tech/robots.txt`
      * `/var/www/www/docs/company_profile.pdf` → `https://www.osint-lab-cs2.tech/docs/company_profile.pdf`
      * `/var/www/admin/index.html` → `https://admin.osint-lab-cs2.tech/`
      * `/var/www/dev/index.html` → `https://dev.osint-lab-cs2.tech/` (và `http://203.0.113.10:8080/`)
    * **Các site tĩnh này mang lại 4 giá trị thực nghiệm:** (1) Tạo phản hồi `200 OK` thật cho `httpx-toolkit` phân biệt sống/chết với `old-test.`; (2) Mô phỏng cấu trúc tổ chức tách biệt (`www`, `admin`, `dev`, `staging`) trên 1 IP; (3) Làm chỗ đặt mồi `robots.txt` + `company_profile.pdf` trên `www.`; (4) Là điều kiện để `certbot` xác thực HTTP-01 trên port `80` và ghi 5 subdomain lên `crt.sh`.
  * **Cách `Nginx` nhận yêu cầu (`Host:` header) và trả kết quả:** Khi trình duyệt gửi `HTTP GET` tới `203.0.113.10:80` kèm dòng `Host: admin.osint-lab-cs2.tech`, Nginx đối chiếu với `server_name` trong `cs2.conf` -> tìm thấy `root /var/www/admin;` -> đọc tệp `/var/www/admin/index.html` trả về mã `200 OK` (với web động ngoài thực tế, Nginx đóng vai *Reverse Proxy* chuyển tiếp nội bộ qua `proxy_pass` tới ứng dụng Python/Node.js ở `127.0.0.1:8000`).
  * **Ý nghĩa thực sự của `server_name _;`** (không phải "không kèm `Host:`"): Mọi HTTP request hợp lệ (HTTP/1.1+) **luôn có dòng `Host:`** (khi mở `http://203.0.113.10:8080`, trình duyệt gửi `Host: 203.0.113.10:8080`). Trong Nginx, dấu gạch dưới `_` là **một tên giả không bao giờ trùng tên miền thật**, dùng để làm khối mặc định (*catch-all*). Trên port `8080`, ta bắt buộc dùng `_` thay vì ghi cứng `dev.osint-lab-cs2.tech` vì bot của **Shodan** không biết tên miền — nó chỉ quét thẳng vào IP `203.0.113.10:8080`, và nhờ `_` mà Nginx vẫn trả về trang `/var/www/dev/` để Shodan lập chỉ mục port thừa này.
  * **Bản rõ cấu trúc khối `server {}` trong `cs2.conf`:**
    ```nginx
    server {
        listen 80;                               # Port khối này lắng nghe (80 = HTTP)
        server_name admin.osint-lab-cs2.tech;    # Khớp với dòng Host: của trình duyệt
        root /var/www/admin;                     # Thư mục trên ổ cứng chứa tệp của trang này
        index index.html;                        # Tệp mặc định trả về khi gõ tên miền
    }
    server {
        listen 8080;                             # Port thừa 8080
        server_name _;                           # "_" nhận mọi tên miền hoặc truy cập thẳng bằng IP
        root /var/www/dev;                       # Mở http://203.0.113.10:8080 sẽ vào thẳng dev
        index index.html;
    }
    ```
  * **Quy trình kích hoạt `.conf` (`sites-available` vs `sites-enabled`):** Đặt bản thiết kế ở `/etc/nginx/sites-available/cs2.conf`, dùng `ln -sf` tạo đường dẫn tắt (*Symlink*) sang `/etc/nginx/sites-enabled/` để bật trang web, kiểm tra cú pháp bằng `nginx -t` rồi chạy `systemctl reload nginx`.
  * **Cơ chế `robots.txt` và 2 dấu vết công nghệ giả lập (`Bootstrap 5` & `X-Powered-By`):**
    * `robots.txt` đặt tại `https://www.osint-lab-cs2.tech/robots.txt`, dùng `Disallow: /backup/` để dặn bot Google không lập chỉ mục, nhưng vô tình chỉ điểm đường dẫn nhạy cảm cho OSINT.
    * Nhúng link CDN `Bootstrap 5` vào `/var/www/www/index.html` giúp các tool nhận diện công nghệ bắt được lớp *Frontend* mà không cần dựng web nặng.
    * Gắn `add_header X-Powered-By "PHP/8.2.10";` trong khối `server` của `dev.` và port `8080` giúp giả lập lỗi lộ phiên bản *Backend* trong HTTP Response Header mà không cần cài PHP thật.
* **Giải nghĩa mọi câu lệnh ở Bước 3:**
  * `sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx libimage-exiftool-perl python3`: Cập nhật danh mục gói và cài đặt Nginx, Certbot, plugin Nginx của Certbot, ExifTool, Python 3.
  * `sudo mkdir -p /var/www/{www/docs,admin,dev,staging,old-test}`: Tạo cùng lúc `5` thư mục web bằng quyền `sudo`.
  * `for sub in www admin dev staging old-test; do ...; done`: Vòng lặp tạo tệp `index.html` có `<title>CS2 - $sub</title>` riêng cho từng subdomain.
  * `printf "User-agent: *\nDisallow: /backup/\n..." | sudo tee /var/www/www/robots.txt`: In nhiều dòng có ký tự xuống dòng `\n` ghi thành `robots.txt`.
  * `python3 -c "..."` và `exiftool -overwrite_original -Author="Nguyen Van Lab - CS2" ...`: Tạo tệp PDF tối giản và ghi đè trực tiếp metadata giả (`-overwrite_original` không tạo tệp sao lưu `_original`) trước khi chuyển vào `/var/www/www/docs/`.
  * `sudo ln -sf /etc/nginx/sites-available/cs2.conf /etc/nginx/sites-enabled/cs2.conf`: Tạo symlink (`-s`), ghi đè nếu đã có (`-f`).
  * `sudo nginx -t && sudo systemctl reload nginx`: Kiểm tra lỗi cú pháp (`-t`) trước khi tải lại cấu hình (`reload`).
  * `ss -tulpn`: Kiểm tra các port đang mở trên VM (`-t`: TCP, `-u`: UDP, `-l`: listening, `-p`: tên tiến trình, `-n`: hiện số port).

### Bước 4: Xin Chứng chỉ SSL (`Certbot`) và Tạo Subdomain Chết (`old-test.`)

**Chức năng trong tổng thể:** Kích hoạt `HTTPS` (port `443`), ép hệ thống ghi danh sách subdomain lên sổ cái `crt.sh` và tạo ra đúng `1` subdomain đã chết (`old-test.`) làm bài test phân biệt sống/chết.

* **Tại sao `cs2.conf` chỉ mở `listen 80;` trước rồi `certbot` tự mở thêm port `443`?**
  * Ở Bước 1, Firewall Cloud đã mở sẵn cả `80` và `443`. Tuy nhiên ở Bước 3, máy chủ chưa có tệp chứng chỉ nên không thể viết `listen 443 ssl;`. Ta chạy `listen 80;` trước để máy chủ `Let's Encrypt` xác minh tên miền (*HTTP-01 challenge*). Khi chạy `sudo certbot --nginx -d ...` ở Bước 4, **chính `certbot` tự động mở `cs2.conf`, chèn thêm `listen 443 ssl;` và đường dẫn chứng chỉ vào từng khối `server {}`**, rồi tự reload Nginx.
* **`Certificate Transparency (CT Log)` trên `crt.sh` và Lý do không dùng Wildcard (`*`):**
  * Mọi chứng chỉ SSL hợp lệ do `Let's Encrypt` cấp đều bắt buộc ghi công khai lên sổ cái `CT Log` (tra cứu tại `https://crt.sh/?q=%25.osint-lab-cs2.tech&output=json`, trường `"name_value"`).
  * Xin riêng từng `-d <subdomain>` thay vì dùng Wildcard `*.osint-lab-cs2.tech` giúp `crt.sh` ghi rõ từng cái tên (`admin.`, `dev.`, `staging.`, `old-test.`).
* **Cách tạo `Stale / Dead Subdomain`:** Vì `crt.sh` chỉ ghi thêm chứ không bao giờ xóa lịch sử chứng chỉ, sau khi thấy `old-test.` xuất hiện trên `crt.sh`, ta quay lại `tenten.vn` xóa `A` record của `old-test.`. Kết quả: `crt.sh` vẫn liệt kê `old-test.`, nhưng `dig` trả về `NXDOMAIN` và `httpx-toolkit` không truy cập được.

---

## PHẦN 3: GIAI ĐOẠN KHẢO SÁT BỀ MẶT TẤN CÔNG (Song song `cs2/02`)

Đứng từ máy **Kali Linux (Whonix/Tor)** ở trạng thái `clean-baseline`, thực thi lần lượt `4` bước khảo sát nhắm vào `osint-lab-cs2.tech` và `203.0.113.10`:

```mermaid
sequenceDiagram
    participant Kali as Kali Linux (Whonix/Tor)
    participant API as Subfinder / Amass / crt.sh
    participant Target as osint-lab-cs2.tech (203.0.113.10)
    participant Shodan as Cơ sở dữ liệu Shodan

    Kali->>API: Bước 5: Thu thập thụ động từ 3 nguồn -> gộp all_subdomains.txt
    Kali->>Target: Bước 6: Kiểm tra DNS (dig) & Web sống (httpx-toolkit)
    Kali->>Shodan: Bước 7a: Tra cứu thụ động port mở trên 203.0.113.10
    Kali->>Target: Bước 7b: Tải robots.txt & PDF -> chạy exiftool
    Kali->>Kali: Bước 8: Băm SHA-256 -> đóng gói -> revert clean-baseline
```

### Bước 5: Liệt kê Subdomain từ 3 Nguồn Độc lập (`Subfinder`, `Amass`, `crt.sh` — Mục `2.2.1` File `02`)

**Chức năng trong tổng thể:** Thu thập tối đa danh sách subdomain bằng `3` nguồn độc lập rồi tính toán độ phủ bổ sung và tỷ lệ trùng lặp.

* **Chức năng chính xác và cách hoạt động bên dưới của từng công cụ:**
  * **`subfinder`:**
    * *Chức năng:* Liệt kê subdomain thụ động siêu nhanh.
    * *Cách hoạt động:* Không gửi bất kỳ gói tin nào tới máy chủ mục tiêu `203.0.113.10`. Thay vào đó, `subfinder` gọi song song hàng chục nguồn dữ liệu công khai và API bên thứ ba (như `crt.sh`, `VirusTotal`, `AlienVault OTX`, `HackerTarget`, `ThreatCrowd`, `Wayback Machine`...), gom tên miền con từ bộ nhớ đệm công cộng rồi lọc trùng xuất ra danh sách.
  * **`amass enum -passive`:**
    * *Chức năng:* Liệt kê subdomain thụ động đa nguồn chuyên sâu (của OWASP).
    * *Cách hoạt động:* Cờ `-passive` **khóa tính năng dò đoán brute-force DNS và quét mạng chủ động**. `Amass` thu thập dữ liệu từ kho lưu trữ DNS lịch sử, kho lưu trữ web, API chứng chỉ và nguồn ASN, sau đó tự xây dựng đồ thị quan hệ nội bộ (*Asset Graph*) để suy luận thêm các tên miền liên quan trước khi in ra kết quả.
  * **`crt.sh` (`curl` + `jq`):**
    * *Chức năng:* Truy vấn trực tiếp sổ cái công khai *Certificate Transparency (CT Log)* chứa mọi chứng chỉ SSL/TLS từng được cấp.
    * *Cách hoạt động:* `curl` gọi API `https://crt.sh/?q=%25.osint-lab-cs2.tech&output=json` để tải về mảng JSON (trong đó `%25.` là ký tự đại diện `%.` đã mã hóa URL). Sau đó `jq -r '.[].name_value'` trích xuất trường tên miền, `sed 's/^\*\.//'` bỏ dấu `*.` nếu có, và `sort -u` sắp xếp, xóa trùng.

* **Giải nghĩa các lệnh tổng hợp và đo lường:**
  * `subfinder -d osint-lab-cs2.tech -silent -o raw/subfinder.txt`: `-d` chỉ định tên miền; `-silent` tắt banner; `-o` lưu tệp.
  * `cat ... | sort -u > raw/all_subdomains.txt`: Gộp 3 tệp thành tập **Union**.
  * `wc -l`: Đếm số dòng (`Total` và `Union`).
  * `comm -12 fileA fileB`: Tìm phần giao $|A \cap B|$ giữa hai tệp đã sắp xếp.
  * `comm -23 fileA <(cat fileB fileC | sort -u)`: Tìm phần **chỉ có ở `fileA`** (`Unique Contribution`).
* **Công thức đo lường kèm ví dụ con số cụ thể:**
  Giả sử `Subfinder` tìm được `4` tên miền `{www, admin, dev, mail}` và `crt.sh` tìm được `4` tên miền `{www, admin, staging, old-test}`:
  * **`Union`:** $|A \cup B| = 6$ subdomain (`www, admin, dev, mail, staging, old-test`).
  * **`Unique Contribution`:** `Subfinder` đóng góp riêng `2` (`dev, mail`); `crt.sh` đóng góp riêng `2` (`staging, old-test`).
  * **`Overlap`:** Phần giao là `2` (`www, admin`), nên:
    $$\text{Overlap}(A, B) = \frac{|A \cap B|}{|A \cup B|} \times 100\% = \frac{2}{6} \times 100\% = 33{,}3\%$$

### Bước 6: Kiểm tra DNS, WHOIS, Web sống và Công nghệ (`dig`, `whois`, `httpx-toolkit`, `curl`, `URLScan`, `BuiltWith` — Mục `2.2.2` File `02`)

**Chức năng trong tổng thể:** Phân biệt trong tập `Union` đâu là subdomain đang chạy (`live`), đâu là chỉ có DNS (`mail.`), đâu là đã chết (`old-test.`), đồng thời nhận diện toàn bộ ngăn xếp công nghệ và lỗi thiếu `Security Header`.

* **Chức năng chính xác và cách hoạt động bên dưới của từng công cụ:**
  * **`whois`:**
    * *Chức năng:* Tra cứu thông tin đăng ký sở hữu tên miền (nhà đăng ký `tenten.vn`, ngày tạo/hết hạn, `Name Server`, trạng thái khóa tên miền).
    * *Cách hoạt động:* Kết nối TCP tới **port `43`** của máy chủ WHOIS quản lý đuôi `.tech`, gửi tên miền `osint-lab-cs2.tech` và nhận về bản ghi văn bản đăng ký công khai.
  * **`dig`:**
    * *Chức năng:* Truy vấn trực tiếp các bản ghi DNS (`A`, `MX`, `TXT`, `NS`) để kiểm chứng cấu hình phân giải tên miền hiện tại.
    * *Cách hoạt động:* Gửi gói tin UDP/TCP tới **port `53`** của DNS Resolver. Ta tách riêng `for rtype in A MX TXT NS` thay cho `dig ANY` vì theo chuẩn `RFC 8482`, nhiều máy chủ DNS từ chối trả lời `ANY` để chống tấn công khuếch đại DDoS. Với `old-test.` đã xóa `A record`, `dig` trả về `NXDOMAIN` (*Non-Existent Domain*).
  * **`httpx-toolkit` (`-title -tech-detect -status-code -follow-redirects -json`):**
    * *Chức năng:* Kiểm tra hàng loạt xem danh sách `all_subdomains.txt` có dịch vụ HTTP/HTTPS đang chạy thật không, lấy mã trạng thái, tiêu đề và công nghệ.
    * *Cách hoạt động:* Lần lượt kết nối tới từng tên miền trên `80`/`443` (đi theo chuyển hướng `301/302` nhờ `-follow-redirects`), đọc mã phản hồi (`200`, `403`, `404`), phân tích thẻ `<title>`, so khớp chữ ký trong `HTTP header` + mã HTML + chứng chỉ TLS (giống cơ chế Wappalyzer) để gắn nhãn công nghệ (`Nginx`, `Bootstrap`, `PHP:8.2.10`, `Let's Encrypt`), rồi xuất chuẩn JSON để `jq` trích thành bảng.
  * **`curl -sI`:**
    * *Chức năng:* Đọc thô toàn bộ phần đầu phản hồi (*HTTP Response Headers*) của máy chủ.
    * *Cách hoạt động:* Cờ `-I` gửi yêu cầu `HTTP HEAD` (chỉ xin phần tiêu đề, không tải thân HTML). Kết quả lộ ra `Server: nginx/1.24.0 (Ubuntu)`, `X-Powered-By: PHP/8.2.10` (trên `dev.`), và cho thấy máy chủ **thiếu các `Security Header`** quan trọng (`Strict-Transport-Security`, `X-Frame-Options`, `Content-Security-Policy`).
  * **`URLScan` (`urlscan.io`):**
    * *Chức năng:* Phân tích trang web toàn diện thụ động từ góc nhìn bên ngoài (chụp ảnh màn hình, công nghệ, IP/ASN, chứng chỉ SSL).
    * *Cách hoạt động:* Máy chủ của `urlscan.io` mở `https://www.osint-lab-cs2.tech` bằng trình duyệt headless thật, ghi lại mọi request mạng, tài nguyên tải về (CDN `Bootstrap`), thông số mạng (`203.0.113.10`, ASN Cloud) và đối chiếu chữ ký công nghệ mà máy Kali không cần chạm trực tiếp thêm vào mục tiêu.
  * **`BuiltWith` (`builtwith.com`):**
    * *Chức năng:* Tra cứu hồ sơ công nghệ hạ tầng, DNS, email và SSL của tên miền từ kho dữ liệu thu thập sẵn.
    * *Cách hoạt động:* Đọc dữ liệu đã được crawler của BuiltWith lập chỉ mục theo tên miền (rất mạnh ở mảng DNS `SPF`, nhà cung cấp `tenten.vn`, chứng chỉ `Let's Encrypt`; lưu ý tên miền mới mua vài ngày có thể chưa được crawl hết lớp frontend).

### Bước 7: Tra cứu Port Thụ động (`Shodan`) và Trích xuất Metadata (`ExifTool` — Mục `2.2.3–2.2.4` File `02`)

**Chức năng trong tổng thể:** Phát hiện `port` dịch vụ phơi lộ (`8080`, `22`) và kiểm chứng rủi ro lộ `metadata` trong tài liệu công khai.

* **Chức năng chính xác và cách hoạt động bên dưới của từng công cụ:**
  * **`shodan` (`shodan host 203.0.113.10`):**
    * *Chức năng:* Tra cứu thụ động toàn bộ `port` đang mở, dịch vụ, phiên bản phần mềm và thông tin chứng chỉ trên địa chỉ IP mục tiêu.
    * *Cách hoạt động:* Máy Kali gọi API tới cơ sở dữ liệu của **Shodan** (hoàn toàn không gửi gói tin quét `Nmap` tới `203.0.113.10`). Trước đó, mạng lưới crawler toàn cầu của Shodan tự quét định kỳ các IPv4 trên Internet, thực hiện *Banner Grabbing* (gửi kết nối chào tới `22`, `80`, `443`, `8080` để ghi lại chuỗi trả về như `OpenSSH 9.6p1 Ubuntu`, `nginx/1.24.0`) và lưu vào kho. Vì phụ thuộc chu kỳ quét của crawler, độ tin cậy được đánh giá **`B2`** (`Admiralty Code`).
  * **`curl -sL` / `curl -sLO`:**
    * *Chức năng:* Tải tệp `robots.txt` và `company_profile.pdf` từ `https://www.osint-lab-cs2.tech`.
    * *Cách hoạt động:* Cờ `-s` ẩn thanh tiến trình, `-L` (*Location*) tự đi theo chuyển hướng `301` từ HTTP sang HTTPS, `-O` giữ nguyên tên tệp gốc `company_profile.pdf` khi lưu xuống đĩa.
  * **`exiftool` (`exiftool raw/company_profile.pdf`):**
    * *Chức năng:* Đọc toàn bộ siêu dữ liệu ẩn (*Metadata*) bên trong tệp PDF/ảnh/Office.
    * *Cách hoạt động:* `ExifTool` không chỉ đọc phần chữ hiển thị mà phân tích thẳng cấu trúc nhị phân/đối tượng bên trong tệp PDF (`PDF Info Dictionary` và luồng `XMP XML`) để bóc tách các trường bị nhúng ngầm:
    ```text
    Author          : Nguyen Van Lab - CS2
    Creator         : LibreOffice 7.5
    GPS Latitude    : 10 deg 45' 22.32" N
    GPS Longitude   : 106 deg 39' 43.92" E
    ```

### Bước 8: Tổng hợp *Attack Surface Report*, Đóng gói Toàn vẹn và Đóng góp cho `platform/`

**Chức năng trong tổng thể:** Hợp nhất toàn bộ phát hiện thành báo cáo **Attack Surface Report** `4` phần (`3.1` Sơ đồ tổng thể -> `3.2` Bảng kiểm kê tài sản -> `3.3` Ma trận công nghệ & lỗi cấu hình -> `3.4` Đánh giá Rủi ro `Cao/Trung bình/Thấp` + `Admiralty Code` cho `F-01..F-06`), kèm lộ trình khắc phục ưu tiên ở `5.3`.

* **Chức năng và cơ chế đóng gói bằng chứng:**
  * **`sha256sum` (`find raw/ logs/ screenshots/ -type f | sort | xargs sha256sum > evidence.sha256`):** Đọc từng byte của mỗi tệp bằng chứng, chạy hàm băm mật mã `SHA-256` tạo ra chuỗi mã kiểm tra duy nhất dài `64` ký tự hex; chỉ cần sửa `1` ký tự trong tệp, mã băm sẽ đổi hoàn toàn, giúp chứng minh bằng chứng không bị chỉnh sửa sau khi thu thập.
  * **`tar -czvf case-02-evidence.tar.gz ...`:** Gom toàn bộ thư mục bằng chứng (`-c`: tạo mới, `-z`: nén `gzip`, `-v`: liệt kê tệp, `-f`: xuất ra tệp) trước khi khôi phục VM về snapshot `clean-baseline`.
* **Đóng góp cho `platform/`:** Bộ `Deduplicator` phải giữ danh sách nguồn (`asset_sources`) để tính `Overlap`, bắt buộc chạy `httpx-toolkit` để gắn cờ `is_live` loại subdomain chết, và chuẩn hóa mọi adapter ra JSON.
