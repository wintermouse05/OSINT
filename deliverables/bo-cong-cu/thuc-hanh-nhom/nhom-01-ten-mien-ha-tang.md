# Nhóm 01: Thu thập tên miền và hạ tầng web

Nhóm công cụ thu thập tên miền và hạ tầng web đảm nhiệm giai đoạn trinh sát thụ động và kiểm chứng bề mặt tấn công ban đầu trong quy trình điều tra OSINT. Tập công cụ này khai thác dữ liệu công khai từ hệ thống phân giải tên miền, nhật ký minh bạch chứng chỉ `CT log`, kho lưu trữ web lịch sử và phản hồi HTTP để lập bản đồ `subdomain`, địa chỉ IP, công nghệ máy chủ và các điểm cuối đang hoạt động mà không cần can thiệp sâu vào hạ tầng đích.

## 1. Bảng so sánh tổng quan

| Công cụ | Hình thức | Nguồn dữ liệu chính | Mức độ tương tác | Yêu cầu khóa API |
| -- | -- | -- | -- | -- |
| Subfinder | CLI viết bằng Go | CT log, Passive DNS, API bên thứ ba | Thụ động | Tùy chọn mở rộng nguồn |
| Amass | CLI viết bằng Go | Passive DNS, ASN, BGP, CT log, brute-force | Thụ động và chủ động | Tùy chọn trong tệp cấu hình |
| theHarvester | CLI viết bằng Python | Công cụ tìm kiếm, CT log, API doanh nghiệp | Thụ động | Tùy chọn qua `api-keys.yaml` |
| httpx-toolkit | CLI viết bằng Go | Gửi yêu cầu HTTP và HTTPS trực tiếp | Chủ động nhẹ | Không yêu cầu |
| crt.sh | Web và JSON API | Nhật ký minh bạch chứng chỉ | Thụ động | Không yêu cầu |
| URLScan | Web và REST API | Sandbox trình duyệt, DOM, yêu cầu mạng | Thụ động qua máy chủ trung gian | Miễn phí có hạn mức |
| BuiltWith | Web và REST API | HTTP header, mã nguồn HTML, JavaScript | Thụ động qua cơ sở dữ liệu | Hạn mức miễn phí theo ngày |
| Wayback Machine | Web và CDX API | Kho lưu trữ trang web lịch sử Internet Archive | Thụ động | Không yêu cầu |

## 2. Subfinder

### 2.1. Giới thiệu và cơ chế hoạt động

Subfinder là công cụ dòng lệnh mã nguồn mở do ProjectDiscovery phát triển bằng ngôn ngữ Go, chuyên thực hiện liệt kê `subdomain` theo phương thức thụ động. Công cụ gửi truy vấn song song đến hàng chục nguồn dữ liệu công khai gồm `CT log` cùng các cơ sở dữ liệu Passive DNS như SecurityTrails, VirusTotal, AlienVault OTX, Shodan và Censys, sau đó hợp nhất và loại bỏ trùng lặp trước khi trả về danh sách tên miền con hợp lệ.

Vì không gửi gói tin phân giải trực tiếp tới máy chủ DNS thẩm quyền của mục tiêu ở chế độ mặc định, Subfinder đạt tốc độ xử lý cao, hạn chế phát sinh nhật ký bất thường trên tường lửa đích và phù hợp cho bước lập danh sách tài sản mở đầu.

### 2.2. Cài đặt và điều kiện vận hành

Trên Kali Linux, cài đặt trực tiếp từ kho gói chuẩn bằng lệnh sau:

```bash
sudo apt update && sudo apt install -y subfinder
subfinder -version
```

Để tăng độ phủ dữ liệu, người phân tích cấu hình khóa API miễn phí của các dịch vụ hỗ trợ như Shodan, Censys, VirusTotal, GitHub và Chaos trong tệp `~/.config/subfinder/provider-config.yaml`. Khi chưa khai báo khóa API, Subfinder vẫn vận hành bình thường thông qua các nguồn công khai không yêu cầu xác thực như `crtsh`, `hackertarget`, `anubis` và `rapiddns`.

### 2.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản theo từng tình huống thu thập `subdomain` bằng Subfinder:

```bash
# Thu thập subdomain thụ động mặc định trên một tên miền và in ra màn hình
subfinder -d osint-lab-cs2.tech

# Kích hoạt toàn bộ nguồn thụ động, ẩn banner và xuất định dạng JSON Lines
subfinder -d osint-lab-cs2.tech -all -silent -oJ -o subfinder_osint_lab.json

# Thu thập hàng loạt từ tệp danh sách chứa nhiều tên miền gốc
subfinder -dL domains.txt -silent -o subfinder_batch.txt

# Chỉ định nguồn dữ liệu cụ thể và bật chế độ truy vấn đệ quy theo cấp subdomain
subfinder -d osint-lab-cs2.tech -s crtsh,alienvault,hackertarget -recursive -silent

# Loại trừ nguồn phản hồi chậm và chuyển tiếp trực tiếp sang httpx-toolkit qua pipe
subfinder -d osint-lab-cs2.tech -es waybackarchive -silent | httpx-toolkit -sc -title -silent
```

| Tham số | Chức năng |
| -- | -- |
| `-d <domain>` | Chỉ định tên miền gốc cần thu thập `subdomain`. |
| `-dL <file>` | Đọc danh sách nhiều tên miền gốc từ tệp văn bản. |
| `-all` | Kích hoạt toàn bộ nguồn thụ động khả dụng để nâng cao độ phủ. |
| `-s <sources>` | Giới hạn thu thập chỉ trong danh sách nguồn được chỉ định. |
| `-es <sources>` | Loại trừ các nguồn dữ liệu không cần dùng trong phiên chạy. |
| `-recursive` | Chỉ sử dụng các nguồn hỗ trợ truy vấn đệ quy theo cấp `subdomain`. |
| `-oJ` | Xuất kết quả dạng JSON Lines gồm tên miền con, tên miền gốc và nguồn phát hiện. |
| `-o <file>` | Ghi đầu ra vào tệp phục vụ lưu vết bằng chứng và đối chiếu `hash SHA-256`. |
| `-silent` | Ẩn banner và thông báo phụ, chỉ in dữ liệu sạch ra đầu ra chuẩn. |

### 2.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi thu thập thụ động trên mục tiêu kiểm thử hợp pháp `osint-lab-cs2.tech`, thay bằng tên miền thuộc phạm vi được phép của nhóm khi vận hành, với định dạng xuất JSON Lines:

```bash
subfinder -d osint-lab-cs2.tech -all -oJ -o subfinder_osint_lab.json
cat subfinder_osint_lab.json
```

Mẫu đầu ra JSON Lines ghi nhận:

```json
{"host":"www.osint-lab-cs2.tech","input":"osint-lab-cs2.tech","source":"crtsh"}
{"host":"api.osint-lab-cs2.tech","input":"osint-lab-cs2.tech","source":"alienvault"}
{"host":"dev.osint-lab-cs2.tech","input":"osint-lab-cs2.tech","source":"hackertarget"}
{"host":"mail.osint-lab-cs2.tech","input":"osint-lab-cs2.tech","source":"rapiddns"}
```

Kết quả đo kiểm thực nghiệm và độ chính xác của công cụ được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 2.5. Phân tích kết quả

Trường `host` cung cấp danh sách `subdomain` ứng viên, trong khi trường `source` cho biết nguồn cung cấp dữ liệu để đánh giá độ tin cậy và tính thời sự. Những bản ghi chỉ xuất hiện từ nguồn lưu trữ cũ như chứng chỉ đã hết hạn trên `crtsh` có khả năng không còn trỏ tới máy chủ hoạt động. Do đó, bước tiếp theo là chuyển trực tiếp cột `host` sang `httpx-toolkit` để xác minh phân giải DNS và trạng thái HTTP, đồng thời lọc bỏ các tên miền đã ngừng hoạt động.

### 2.6. Hạn chế và lưu ý đạo đức

Subfinder chỉ phản ánh dữ liệu từng được các bên thứ ba lập chỉ mục, nên có thể bỏ sót `subdomain` nội bộ mới tạo chưa phát hành `SSL/TLS certificate` và chưa xuất hiện trong Passive DNS. Tỷ lệ `False Positive` thường phát sinh từ các miền có cấu hình wildcard DNS và dữ liệu lịch sử lỗi thời.

Về mặt đạo đức và pháp lý, người thực hiện chỉ truy vấn các tên miền nằm trong phạm vi ủy quyền bằng văn bản ROE, tuân thủ `rate-limit` theo điều khoản sử dụng ToS của từng nhà cung cấp API, đồng thời loại bỏ dữ liệu định danh cá nhân ngoài phạm vi nghiên cứu theo Nghị định 13/2023/NĐ-CP.

## 3. Amass

### 3.1. Giới thiệu và cơ chế hoạt động

OWASP Amass là bộ công cụ lập bản đồ bề mặt tấn công và khám phá tài sản mạng mã nguồn mở do cộng đồng OWASP duy trì. Khác với các công cụ chỉ liệt kê chuỗi tên miền đơn thuần, Amass xây dựng đồ thị `Asset Graph` liên kết giữa `subdomain`, `DNS record` gồm A, AAAA, CNAME, MX, NS, TXT, địa chỉ IP, dải mạng CIDR và hệ thống tự trị ASN.

Amass vận hành qua hai phân hệ chính gồm `amass intel` để truy tìm tên miền gốc từ tên tổ chức, số ASN, thông tin WHOIS và `amass enum` để liệt kê `subdomain` từ nguồn thụ động kết hợp kiểm chứng DNS.

### 3.2. Cài đặt và điều kiện vận hành

Cài đặt Amass trên Kali Linux thông qua kho gói APT:

```bash
sudo apt update && sudo apt install -y amass
amass -version
```

Amass sử dụng tệp cấu hình `~/.config/amass/datasources.yaml` để lưu khóa API của hơn 50 nguồn dữ liệu thụ động. Khi vận hành ở chế độ phân giải chủ động `-active`, hệ thống cần đường truyền ổn định và danh sách máy chủ DNS công khai tin cậy để tránh tắc nghẽn gói tin UDP.

### 3.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản cho hai phân hệ `enum` và `intel` của OWASP Amass:

```bash
# Liệt kê subdomain ở chế độ thụ động thuần túy và lưu ra tệp văn bản
amass enum -passive -d osint-lab-cs2.tech -o amass_passive.txt

# Liệt kê kèm địa chỉ IP phân giải và tên nguồn dữ liệu phát hiện
amass enum -passive -ip -src -d osint-lab-cs2.tech -o amass_ip_src.txt

# Đọc danh sách nhiều tên miền từ tệp và nạp cấu hình nguồn API tùy chỉnh
amass enum -passive -df domains.txt -config ~/.config/amass/datasources.yaml -o amass_batch.txt

# Truy tìm tên miền gốc liên kết theo số hiệu hệ thống tự trị ASN và WHOIS
amass intel -asn 64512 -whois

# Mở rộng điều tra từ dải mạng CIDR công bố để phát hiện tên miền cùng hạ tầng
amass intel -cidr 203.0.113.0/24
```

| Tham số | Chức năng |
| -- | -- |
| `enum` | Phân hệ liệt kê `subdomain` và bản ghi DNS. |
| `intel` | Phân hệ mở rộng điều tra theo tên tổ chức, dải CIDR và số ASN. |
| `-passive` | Khóa chế độ thụ động thuần túy, không gửi truy vấn DNS trực tiếp tới hạ tầng đích. |
| `-d <domain>` | Khai báo tên miền mục tiêu. |
| `-df <file>` | Đọc danh sách nhiều tên miền gốc từ tệp văn bản. |
| `-ip` | Hiển thị kèm địa chỉ IP đã phân giải cạnh mỗi `subdomain`. |
| `-src` | In thêm tên nguồn dữ liệu phát hiện từng thực thể. |
| `-config <file>` | Chỉ định tệp cấu hình nguồn dữ liệu tùy chỉnh. |
| `-o <file>` | Lưu toàn bộ kết quả ra tệp văn bản chuẩn. |

### 3.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi lệnh liệt kê thụ động `amass enum -passive` đối với tên miền kiểm thử hợp pháp `osint-lab-cs2.tech`, thay bằng tên miền thuộc phạm vi được phép của nhóm khi triển khai:

```bash
amass enum -passive -d osint-lab-cs2.tech -o amass_osint_lab.txt
head -n 10 amass_osint_lab.txt
```

Mẫu đầu ra ghi nhận:

```text
osint-lab-cs2.tech (FQDN) --> a_record --> 203.0.113.10 (IPAddress)
203.0.113.10 (IPAddress) --> managed_by --> AS64512 (ASN)
AS64512 (ASN) --> announces --> 203.0.113.0/24 (Netblock)
osint-lab-cs2.tech (FQDN) --> aaaa_record --> 2001:db8:1::10 (IPAddress)
```

Kết quả đo kiểm thực nghiệm và độ chính xác của công cụ được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 3.5. Phân tích kết quả

Kết quả của Amass cho thấy rõ chuỗi liên kết từ tên miền sang địa chỉ IPv4/IPv6, dải mạng công bố `Netblock` và nhà cung cấp hạ tầng `ASN`. Từ mã `AS64512` và địa chỉ IP `203.0.113.10`, nhà phân tích nhận diện dải hạ tầng công bố của tổ chức, từ đó chuyển sang Shodan và Censys ở Nhóm 02 để tra cứu các `port` và dịch vụ đang phơi lộ trên đúng IP đích mà không nhầm lẫn với các khách hàng khác dùng chung ASN.

### 3.6. Hạn chế và lưu ý đạo đức

Amass tiêu thụ nhiều RAM và thời gian xử lý khi chạy trên các miền doanh nghiệp lớn có hàng nghìn bản ghi lịch sử. Nếu kích hoạt chế độ brute-force DNS không kiểm soát, công cụ sẽ tạo lưu lượng truy vấn lớn dễ bị hệ thống phát hiện xâm nhập chặn IP.

Trong nghiên cứu OSINT học thuật, cần giữ cờ `-passive` khi chưa có văn bản cho phép kiểm thử chủ động theo ROE, tôn trọng `rate-limit` của các dịch vụ dữ liệu và xử lý thông tin WHOIS có chứa dữ liệu cá nhân đúng quy định của Nghị định 13/2023/NĐ-CP.

## 4. theHarvester

### 4.1. Giới thiệu và cơ chế hoạt động

theHarvester là công cụ thu thập thông tin tình báo nguồn mở viết bằng Python, được thiết kế để gom đồng thời nhiều loại thực thể hạ tầng và định danh tổ chức trong một lần chạy gồm `subdomain`, địa chỉ IP, URL và địa chỉ email gắn với tên miền mục tiêu. Công cụ gửi truy vấn HTTP đến các nguồn công khai như Bing, DuckDuckGo, `crtsh`, AlienVault OTX, HackerTarget, URLScan và các API thương mại có khóa.

Điểm mạnh của theHarvester là khả năng kết nối mượt giữa lớp hạ tầng gồm tên miền, IP và lớp con người gồm danh sách địa chỉ email theo quy ước đặt tên của doanh nghiệp, tạo đầu vào trực tiếp cho Nhóm 03.

### 4.2. Cài đặt và điều kiện vận hành

theHarvester được tích hợp sẵn trên Kali Linux; trường hợp cần cập nhật phiên bản mới nhất:

```bash
sudo apt update && sudo apt install -y theharvester
theHarvester -h
```

Các khóa API tùy chọn cho Hunter, Shodan, Censys, SecurityTrails và GitHub được khai báo trong tệp `/etc/theHarvester/api-keys.yaml`. Khi chạy bằng các nguồn miễn phí như `crtsh`, `anubis`, `hackertarget`, `rapiddns` và `urlscan`, công cụ không đòi hỏi đăng ký tài khoản.

### 4.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản khi thu thập đa nguồn bằng theHarvester:

```bash
# Thu thập thụ động từ các nguồn công khai không cần khóa API và lưu báo cáo JSON, XML
theHarvester -d osint-lab-cs2.tech -b crtsh,hackertarget,rapiddns,urlscan -f harvester_osint_lab

# Giới hạn tối đa 200 kết quả trên mỗi nguồn để rút ngắn thời gian khảo sát sơ bộ
theHarvester -d osint-lab-cs2.tech -b duckduckgo,crtsh -l 200 -f harvester_quick

# Bật tra cứu DNS ngược trên dải IP phát hiện được để tìm thêm tên máy chủ liên kết
theHarvester -d osint-lab-cs2.tech -b crtsh,urlscan -n -f harvester_rdns

# Kiểm tra khả năng tiếp quản tên miền trên tập subdomain thu thập được
theHarvester -d osint-lab-cs2.tech -b crtsh,anubis -r -f harvester_takeover

# Kích hoạt toàn bộ nguồn đã cấu hình khóa API trong tệp api-keys.yaml
theHarvester -d osint-lab-cs2.tech -b all -l 500 -f harvester_all
```

| Tham số | Chức năng |
| -- | -- |
| `-d <domain>` | Tên miền tổ chức cần thu thập thông tin. |
| `-b <sources>` | Danh sách nguồn dữ liệu phân tách bằng dấu phẩy như `crtsh,urlscan,duckduckgo`. |
| `-l <limit>` | Giới hạn số lượng kết quả tối đa trên mỗi nguồn tìm kiếm, mặc định là 500. |
| `-f <filename>` | Lưu báo cáo kết quả ra hai tệp `.json` và `.xml` có cấu trúc. |
| `-n` | Thực hiện truy vấn DNS ngược trên dải IP tìm thấy. |
| `-r` | Kiểm tra khả năng tiếp quản tên miền cơ bản. |

### 4.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi theHarvester với nhóm nguồn thụ động không cần khóa API trên tên miền kiểm thử `osint-lab-cs2.tech`, thay bằng tên miền hợp pháp thuộc phạm vi được phép của nhóm khi vận hành:

```bash
theHarvester -d osint-lab-cs2.tech -b crtsh,urlscan,hackertarget -f harvester_osint_lab
cat harvester_osint_lab.json
```

Mẫu đầu ra JSON rút gọn:

```json
{
  "asns": ["AS64512"],
  "emails": ["test-lab@osint-lab-cs2.tech", "admin@osint-lab-cs2.tech"],
  "hosts": [
    "www.osint-lab-cs2.tech:203.0.113.10",
    "mail.osint-lab-cs2.tech:203.0.113.10"
  ],
  "ips": ["203.0.113.10"]
}
```

Kết quả đo kiểm thực nghiệm và độ chính xác của công cụ được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 4.5. Phân tích kết quả

Mảng `hosts` và `ips` giúp đối chiếu chéo với danh sách từ Subfinder và Amass nhằm loại bỏ điểm mù nguồn dữ liệu. Mảng `emails` tiết lộ mẫu địa chỉ thư điện tử của tổ chức `test-lab@osint-lab-cs2.tech`, làm đầu vào để kiểm tra độ uy tín và dịch vụ đăng ký bằng EmailRep và Holehe ở Nhóm 03.

### 4.6. Hạn chế và lưu ý đạo đức

Một số nguồn tìm kiếm phổ thông như Google và Bing thường áp dụng cơ chế chống tự động hóa gồm CAPTCHA và chặn tạm thời theo IP, khiến kết quả trả về rỗng khi gửi nhiều yêu cầu liên tiếp. Ngoài ra, email thu thập được có thể chứa địa chỉ đã ngừng sử dụng, dẫn đến `False Positive`.

Người thực hiện cần tuân thủ ToS của các công cụ tìm kiếm, chỉ gom dữ liệu trong phạm vi ROE đã phê duyệt và không lưu trữ tràn lan danh sách email cá nhân chưa được ẩn danh theo yêu cầu bảo vệ dữ liệu cá nhân của Nghị định 13/2023/NĐ-CP.

## 5. httpx-toolkit

### 5.1. Giới thiệu và cơ chế hoạt động

`httpx-toolkit` là tên gói trên Debian và Kali Linux của công cụ thăm dò HTTP và HTTPS tốc độ cao ProjectDiscovery `httpx` viết bằng Go. Công cụ nhận đầu vào là danh sách tên miền và `subdomain` từ các bước thụ động, sau đó thực hiện bắt tay TCP/TLS và gửi yêu cầu HTTP chuẩn như GET và HEAD để xác định dịch vụ web nào đang thực sự lắng nghe.

Trong quá trình thăm dò, `httpx-toolkit` trích xuất đồng loạt `status code`, nội dung thẻ `<title>`, kích thước phản hồi, địa chỉ IP phân giải, chuỗi `HTTP header`, thông tin máy chủ `Server`, công nghệ web nền tảng và thông tin chứng chỉ TLS.

### 5.2. Cài đặt và điều kiện vận hành

Cài đặt trực tiếp trên Kali Linux:

```bash
sudo apt update && sudo apt install -y httpx-toolkit
httpx-toolkit -version
```

Công cụ không yêu cầu khóa API và vận hành trực tiếp từ máy trạm phân tích. Vì có phát sinh kết nối trực tiếp tới máy chủ đích, cần thiết lập giới hạn tốc độ `-rl` phù hợp với thỏa thuận ROE.

### 5.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản khi kiểm chứng dịch vụ web bằng `httpx-toolkit`:

```bash
# Kiểm chứng danh sách subdomain từ tệp với giới hạn 10 yêu cầu mỗi giây và xuất JSON Lines
httpx-toolkit -l subdomains.txt -sc -title -td -ip -server -rl 10 -json -o httpx_live.json

# Thăm dò nhanh một URL đơn lẻ và in dữ liệu sạch không kèm banner
httpx-toolkit -u https://osint-lab-cs2.tech -sc -title -server -ip -silent

# Chỉ giữ lại các điểm cuối trả về mã HTTP 200 và 301 hợp lệ
httpx-toolkit -l subdomains.txt -mc 200,301 -sc -title -rl 10 -o httpx_200_301.txt

# Loại bỏ các phản hồi lỗi 404 và chặn truy cập 403 để rút gọn tập phân tích
httpx-toolkit -l subdomains.txt -fc 404,403 -sc -title -rl 10

# Nhận danh sách từ Subfinder qua pipe và trích xuất thông tin chứng chỉ TLS
subfinder -d osint-lab-cs2.tech -silent | httpx-toolkit -sc -title -tls-grab -rl 5 -json
```

| Tham số | Chức năng |
| -- | -- |
| `-l <file>` | Đọc danh sách tên miền đích từ tệp văn bản, mỗi dòng một tên miền. |
| `-u <target>` | Thăm dò trực tiếp một URL và tên miền đơn lẻ. |
| `-sc` | Hiển thị `status code` HTTP phản hồi như 200, 301, 403 và 404. |
| `-title` | Trích xuất nội dung thẻ `<title>` của trang web. |
| `-td` | Kích hoạt nhận diện công nghệ web tích hợp dựa theo bộ chữ ký Wappalyzer. |
| `-ip` | Ghi nhận địa chỉ IP phân giải từ DNS của máy chủ phản hồi. |
| `-mc <codes>` | Chỉ hiển thị các kết quả khớp danh sách mã trạng thái HTTP chỉ định. |
| `-fc <codes>` | Loại bỏ khỏi đầu ra các phản hồi có mã trạng thái không mong muốn. |
| `-tls-grab` | Thu thập thông tin chứng chỉ TLS và các trường SAN trong quá trình bắt tay. |
| `-rl <n>` | Giới hạn tối đa `n` yêu cầu mỗi giây nhằm tránh gây tải cho mục tiêu. |
| `-json -o <file>` | Xuất kết quả dạng JSON Lines để lưu vết và phân tích tự động. |

### 5.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi kiểm chứng trạng thái dịch vụ web ở mức tốc độ kiểm soát trên mục tiêu kiểm thử hợp pháp `osint-lab-cs2.tech`, thay bằng tên miền thuộc phạm vi được phép của nhóm khi triển khai:

```bash
echo "osint-lab-cs2.tech" | httpx-toolkit -sc -title -td -ip -server -rl 5 -json
```

Mẫu đầu ra JSON Lines ghi nhận:

```json
{
  "url": "https://osint-lab-cs2.tech",
  "status_code": 200,
  "title": "OSINT Lab CS2 Portal",
  "webserver": "Nginx/1.24.0 (Ubuntu)",
  "host": "203.0.113.10",
  "tech": ["Nginx:1.24.0", "Ubuntu"]
}
```

Kết quả đo kiểm thực nghiệm và độ chính xác của công cụ được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 5.5. Phân tích kết quả

Trường `status_code` phân loại nhanh tài sản sống: mã `200` xác nhận trang công khai hoạt động, mã `301` và `302` chỉ hướng chuyển tiếp sang HTTPS, mã `401` và `403` gợi ý khu vực quản trị và API có kiểm soát truy cập. Trường `webserver` và `tech` cung cấp phiên bản phần mềm nền `Nginx/1.24.0`, làm cơ sở đối chiếu với dữ liệu lỗ hổng CVE đã công bố và kiểm tra chéo trên Shodan, LeakIX.

### 5.6. Hạn chế và lưu ý đạo đức

Khác với nhóm công cụ thụ động thuần túy, `httpx-toolkit` tạo kết nối trực tiếp đến máy chủ đích và để lại địa chỉ IP nguồn trong `log` máy chủ web và WAF. Cấu hình mặc định với số luồng lớn có thể bị hệ thống phòng thủ chặn IP và gây ảnh hưởng hiệu năng dịch vụ.

Do đó, chỉ sử dụng `httpx-toolkit` trên mục tiêu có giấy phép thực hành rõ ràng như hệ thống phòng thí nghiệm nội bộ, luôn gắn cờ `-rl` ở mức thấp và không tự ý quét mở rộng sang các máy chủ ngoài phạm vi ROE.

## 6. crt.sh

### 6.1. Giới thiệu và cơ chế hoạt động

`crt.sh` là cổng tìm kiếm công khai do Sectigo vận hành, cho phép truy vấn trực tiếp vào hệ thống nhật ký minh bạch chứng chỉ `CT log`. Theo quy chuẩn của các trình duyệt hiện đại, mọi tổ chức cấp phát chứng chỉ CA khi ký mới một `SSL/TLS certificate` công khai đều phải ghi nhận bản sao vào các máy chủ `CT log` chỉ cho phép nối thêm.

Nhờ cơ chế này, mọi tên miền con từng được cấp chứng chỉ HTTPS ghi trong trường `Common Name` và `Subject Alternative Name` đều xuất hiện trên `crt.sh`, giúp nhà phân tích phát hiện cả những `subdomain` ẩn chưa từng được liên kết công khai trên các trang web thông thường.

### 6.2. Cài đặt và điều kiện vận hành

`crt.sh` vận hành trực tiếp trên nền tảng web tại địa chỉ `https://crt.sh/` và hỗ trợ API trả về JSON qua giao thức HTTPS, không yêu cầu cài đặt phần mềm chuyên dụng và không cần đăng ký khóa API. Trên Kali Linux, có thể truy vấn trực tiếp bằng `curl` kết hợp `jq`:

```bash
sudo apt update && sudo apt install -y curl jq
```

### 6.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh `curl` truy vấn `crt.sh` API theo từng tình huống:

```bash
# Truy vấn toàn bộ bản ghi chứng chỉ của tên miền và mọi subdomain dạng JSON
curl -s "https://crt.sh/?q=%25.osint-lab-cs2.tech&output=json" | jq '.'

# Trích xuất danh sách subdomain duy nhất, tách dòng SAN và loại bỏ ký tự wildcard
curl -s "https://crt.sh/?q=%25.osint-lab-cs2.tech&output=json" | jq -r '.[].name_value' | sed 's/\*\.//g' | sort -u

# Lọc chỉ giữ lại các chứng chỉ còn hiệu lực bằng tham số exclude=expired
curl -s "https://crt.sh/?q=%25.osint-lab-cs2.tech&exclude=expired&output=json" | jq -r '.[].common_name' | sort -u

# Bật tham số deduplicate=Y để gộp các cặp pre-certificate và leaf certificate trùng lặp
curl -s "https://crt.sh/?q=%25.osint-lab-cs2.tech&deduplicate=Y&output=json" | jq 'length'

# Lưu toàn bộ dữ liệu chứng chỉ thô ra tệp và tạo mã băm SHA-256 kiểm chứng toàn vẹn
curl -s "https://crt.sh/?q=%25.osint-lab-cs2.tech&output=json" -o crtsh_raw.json && sha256sum crtsh_raw.json
```

| Tham số truy vấn | Chức năng |
| -- | -- |
| `q=%25.<domain>` | Ký tự `%25` mã hóa dấu `%` trong SQL `LIKE`, tìm toàn bộ `subdomain` kết thúc bằng `<domain>`. |
| `output=json` | Yêu cầu máy chủ trả về dữ liệu có cấu trúc JSON thay vì trang HTML. |
| `exclude=expired` | Lọc bỏ các chứng chỉ đã hết hạn để tập trung vào hạ tầng còn hiệu lực. |
| `deduplicate=Y` | Yêu cầu hệ thống loại bỏ các cặp pre-certificate và leaf certificate trùng lặp. |

### 6.4. Ví dụ câu lệnh và đầu ra minh họa

Truy vấn nhật ký minh bạch chứng chỉ trên `crt.sh` API đối với tên miền kiểm thử `osint-lab-cs2.tech`, thay bằng tên miền hợp pháp thuộc phạm vi được phép của nhóm khi vận hành:

```bash
curl -s "https://crt.sh/?q=%25.osint-lab-cs2.tech&output=json" | jq '.[0:1]'
```

Mẫu đầu ra JSON ghi nhận:

```json
[
  {
    "issuer_ca_id": 183267,
    "issuer_name": "C=US, O=Let's Encrypt, CN=R10",
    "common_name": "www.osint-lab-cs2.tech",
    "name_value": "api.osint-lab-cs2.tech\nwww.osint-lab-cs2.tech",
    "not_before": "2026-01-10T00:00:00",
    "not_after": "2026-04-10T00:00:00"
  }
]
```

### 6.5. Phân tích kết quả

Trường `name_value` thường chứa nhiều `subdomain` trong cùng một chứng chỉ SAN phân tách bởi ký tự xuống dòng `\n`, giúp mở rộng nhanh phạm vi tên miền liên quan. Trường `issuer_name` cùng cặp mốc thời gian `not_before` và `not_after` cho thấy chu kỳ gia hạn chứng chỉ, chẳng hạn 90 ngày với Let's Encrypt, hỗ trợ xác định xem dịch vụ có còn được vận hành tích cực hay đã ngừng sử dụng.

### 6.6. Hạn chế và lưu ý đạo đức

Cơ sở dữ liệu PostgreSQL phía sau `crt.sh` thường xuyên chịu tải lớn từ cộng đồng toàn cầu, dễ trả về mã lỗi HTTP `502` và `504` khi truy vấn các miền lớn có hàng chục nghìn chứng chỉ. Ngoài ra, `CT log` mang tính lịch sử vĩnh viễn nên chứa nhiều `subdomain` đã bị xóa bản ghi DNS, cần kiểm chứng lại bằng `httpx-toolkit`.

Việc truy vấn `crt.sh` mang tính thụ động, không chạm tới máy chủ đích. Tuy nhiên, người sử dụng cần thiết lập khoảng nghỉ giữa các yêu cầu tự động để tôn trọng tài nguyên miễn phí của nền tảng và tuân thủ phạm vi mục tiêu đã duyệt trong ROE.

## 7. URLScan

### 7.1. Giới thiệu và cơ chế hoạt động

URLScan tại `urlscan.io` là nền tảng phân tích trang web hoạt động như một môi trường sandbox trình duyệt đám mây. Khi người dùng gửi một URL để quét và tra cứu kho lưu trữ kết quả đã quét trước đó, hệ thống sẽ tải trang bằng trình duyệt từ hạ tầng của URLScan, ghi lại toàn bộ yêu cầu HTTP/HTTPS phát sinh, `HTTP header`, cây DOM, mã JavaScript thực thi, địa chỉ IP kết nối, `SSL/TLS certificate`, `hash SHA-256` của tài nguyên tải về và ảnh chụp màn hình hiển thị.

Trong OSINT, chế độ Search API của URLScan cho phép tra cứu thụ động toàn bộ lịch sử quét công khai của một tên miền và địa chỉ IP mà không cần trực tiếp truy cập trang đích từ máy cá nhân.

### 7.2. Cài đặt và điều kiện vận hành

Truy cập giao diện web tại `https://urlscan.io/` và sử dụng REST API công khai qua `curl`:

```bash
curl -s "https://urlscan.io/api/v1/search/?q=domain:osint-lab-cs2.tech&size=5" | jq '.'
```

Tra cứu tìm kiếm cơ bản không cần khóa API nhưng bị giới hạn tốc độ. Tài khoản miễn phí cung cấp khóa `API-Key` cho phép gửi tối đa 50 lượt quét công khai mỗi ngày và mở rộng hạn mức truy vấn tìm kiếm.

### 7.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh `curl` khai thác URLScan REST API theo từng tình huống điều tra:

```bash
# Tìm các phiên quét công khai của tên miền mục tiêu có mã phản hồi HTTP 200
curl -s "https://urlscan.io/api/v1/search/?q=domain:osint-lab-cs2.tech%20AND%20page.status:200&size=10" | jq '.results[] | {url: .page.url, ip: .page.ip, status: .page.status}'

# Truy tìm các tên miền khác cùng phân giải về một địa chỉ IP hạ tầng
curl -s "https://urlscan.io/api/v1/search/?q=page.ip:203.0.113.10&size=20" | jq -r '.results[].page.domain' | sort -u

# Lọc các phiên quét thuộc cùng hệ thống tự trị ASN của tổ chức
curl -s "https://urlscan.io/api/v1/search/?q=page.asn:AS64512&size=10" | jq '.results[] | {domain: .page.domain, title: .page.title}'

# Truy ngược các trang web cùng tải một tệp tài nguyên theo hash SHA-256
curl -s "https://urlscan.io/api/v1/search/?q=hash:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" | jq '.results[].page.domain'

# Tải hồ sơ JSON đầy đủ của một phiên quét cụ thể theo mã UUID
curl -s "https://urlscan.io/api/v1/result/<SCAN_UUID>/" | jq '{page, stats, lists: .lists.ips}'
```

| Biểu thức và điểm cuối | Chức năng |
| -- | -- |
| `domain:<domain>` | Lọc mọi phiên quét có kết nối tới tên miền và `subdomain` chỉ định. |
| `page.ip:<ip>` | Tìm các trang web từng trỏ về một địa chỉ IP cụ thể để điều tra hạ tầng dùng chung. |
| `page.asn:<ASN>` | Lọc các trang đặt trên cùng một hệ thống tự trị ASN. |
| `hash:<sha256>` | Truy tìm các trang web khác cùng tải một tệp kịch bản, ảnh và biểu tượng giống hệt nhau. |
| `page.title:"<text>"` | Tìm các trang có cùng tiêu đề hiển thị, hữu ích khi phát hiện trang giả mạo. |
| `/api/v1/result/<uuid>/` | Lấy toàn bộ hồ sơ JSON gồm cây yêu cầu mạng, tài nguyên và IP liên kết của phiên quét. |

### 7.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi truy vấn lịch sử quét thụ động qua URLScan Search API đối với tên miền kiểm thử `osint-lab-cs2.tech`, thay bằng tên miền hợp pháp thuộc phạm vi được phép của nhóm khi triển khai:

```bash
curl -s "https://urlscan.io/api/v1/search/?q=domain:osint-lab-cs2.tech&size=1" | jq '.results[0].page'
```

Mẫu đầu ra JSON ghi nhận:

```json
{
  "country": "VN",
  "server": "Nginx/1.24.0 (Ubuntu)",
  "ip": "203.0.113.10",
  "mimeType": "text/html",
  "title": "OSINT Lab CS2 Portal",
  "url": "https://osint-lab-cs2.tech/",
  "status": "200",
  "asn": "AS64512",
  "asnname": "EXAMPLE-LAB-AS Example Lab Hosting, VN"
}
```

### 7.5. Phân tích kết quả

Dữ liệu URLScan cung cấp đồng thời thông tin tầng mạng gồm `ip`, `asn`, `asnname` và tầng ứng dụng gồm `server`, `title`, `status`. Điểm giá trị nhất của URLScan là khả năng `Pivot` bằng mã băm biểu tượng trình duyệt `favicon hash` và `hash SHA-256` của tệp tĩnh để phát hiện các tên miền vệ tinh cùng thuộc một nhóm vận hành hạ tầng.

### 7.6. Hạn chế và lưu ý đạo đức

Chế độ quét công khai Public Scan sẽ hiển thị URL mục tiêu cho toàn bộ người dùng Internet xem, do đó không gửi các đường dẫn chứa chuỗi token bí mật, tham số nội bộ và thông tin nhạy cảm lên chế độ này. Khi nghiên cứu trong phạm vi học thuật, ưu tiên sử dụng Search API thụ động, tuân thủ giới hạn gọi API theo ToS của URLScan và che mờ dữ liệu cá nhân xuất hiện trong ảnh chụp màn hình theo Nghị định 13/2023/NĐ-CP.

## 8. BuiltWith

### 8.1. Giới thiệu và cơ chế hoạt động

BuiltWith là nền tảng lập hồ sơ công nghệ web lưu trữ cơ sở dữ liệu lịch sử về hàng chục nghìn thành phần kỹ thuật chạy trên các trang web toàn cầu. Hệ thống tự động thu thập và phân tích `HTTP header`, cookie, thẻ meta HTML, đường dẫn tệp JavaScript cùng các `DNS record` như MX, TXT, SPF và DKIM để nhận diện hệ quản trị nội dung CMS, thư viện giao diện, nhà cung cấp CDN, dịch vụ phân tích hành vi, nền tảng email và cổng thanh toán.

Điểm khác biệt của BuiltWith nằm ở tính năng theo dõi lịch sử thay đổi công nghệ theo thời gian và tìm mối liên kết hạ tầng thông qua mã theo dõi dùng chung như Google Analytics ID và Google AdSense ID.

### 8.2. Cài đặt và điều kiện vận hành

BuiltWith được sử dụng trực tiếp trên trình duyệt web tại `https://builtwith.com/` mà không cần cài đặt công cụ cục bộ. Tài khoản miễn phí cho phép tra cứu hồ sơ công nghệ và một phần lịch sử thay đổi của tên miền; việc xuất danh sách hàng loạt và gọi API chuyên sâu yêu cầu gói trả phí có khóa API riêng, trong khi Free API giới hạn ở tốc độ một yêu cầu mỗi giây.

### 8.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu tra cứu trên giao diện web và gọi BuiltWith Free API theo từng tình huống:

```bash
# Tra cứu hồ sơ công nghệ tổng hợp của tên miền trực tiếp trên giao diện web
https://builtwith.com/osint-lab-cs2.tech

# Truy tìm các tên miền khác dùng chung mã phân tích hay địa chỉ IP qua Relationships
https://builtwith.com/relationships/osint-lab-cs2.tech

# Kiểm tra chuỗi chuyển hướng tên miền vào và ra trên giao diện Redirects
https://builtwith.com/redirects/osint-lab-cs2.tech

# Gọi BuiltWith Free API bằng curl để lấy bản tóm tắt nhóm công nghệ dạng JSON
curl -s "https://api.builtwith.com/free1/api.json?KEY=${BUILTWITH_API_KEY}&LOOKUP=osint-lab-cs2.tech" | jq '.'
```

| Phân hệ và tham số | Chức năng |
| -- | -- |
| `Technology Profile` | Liệt kê toàn bộ công nghệ đang hoạt động phân nhóm theo máy chủ web, CMS, CDN, Email và SSL. |
| `Detailed Technology Profile` | Hiển thị mốc thời gian phát hiện đầu tiên `First Detected` và gần nhất `Last Detected`. |
| `Relationships` | Truy tìm các tên miền khác dùng chung mã phân tích, địa chỉ IP và bản ghi xác thực. |
| `DNS / TXT Records` | Trích xuất nhà cung cấp email doanh nghiệp như Google Workspace, Microsoft 365 và cấu hình SPF/DMARC. |
| `/free1/api.json` | Điểm cuối Free API trả về thống kê nhóm công nghệ theo tên miền ở tốc độ tối đa một yêu cầu mỗi giây. |

### 8.4. Ví dụ câu lệnh và đầu ra minh họa

Thực hiện tra cứu hồ sơ công nghệ trên BuiltWith đối với tên miền kiểm thử `osint-lab-cs2.tech`, thay bằng tên miền hợp pháp thuộc phạm vi được phép của nhóm khi triển khai:

```text
https://builtwith.com/osint-lab-cs2.tech
```

Mẫu dữ liệu tóm tắt hồ sơ công nghệ trích xuất dạng JSON:

```json
{
  "domain": "osint-lab-cs2.tech",
  "last_indexed": "2026-03-15",
  "technologies": [
    {"category": "Web Server", "name": "Nginx", "first_detected": "2025-11-01"},
    {"category": "SSL Certificate", "name": "Let's Encrypt", "first_detected": "2025-11-01"},
    {"category": "CDN & Proxy", "name": "Cloudflare", "first_detected": "2025-12-05"},
    {"category": "Email Hosting", "name": "Cloudflare Email Routing", "first_detected": "2025-12-05"}
  ]
}
```

### 8.5. Phân tích kết quả

Hồ sơ công nghệ cho thấy tổ chức đang sử dụng lớp đệm bảo vệ nào để che giấu IP gốc, chẳng hạn `Cloudflare`, và hạ tầng thư điện tử đặt tại đâu. Nếu mục tiêu mới chuyển sang dùng CDN gần đây theo cột `first_detected`, nhà phân tích có thể kết hợp dữ liệu lịch sử DNS và Censys ở Nhóm 02 để đối chiếu cấu hình hạ tầng trước thời điểm bật proxy.

### 8.6. Hạn chế và lưu ý đạo đức

BuiltWith cập nhật theo chu kỳ lập chỉ mục tự động, nên các công nghệ mới triển khai trong vài ngày gần nhất có thể chưa xuất hiện, đồng thời các thư viện đã gỡ bỏ đôi khi vẫn lưu lại trong báo cáo cho đến kỳ quét kế tiếp, tạo ra `False Positive` do độ trễ chỉ mục. Tài khoản miễn phí bị giới hạn số lần xem mỗi ngày theo địa chỉ IP.

Quá trình tra cứu trên BuiltWith diễn ra thụ động trên kho dữ liệu công khai, không gửi lưu lượng tới mục tiêu; người dùng cần tuân thủ ToS của BuiltWith bằng cách không dùng trình thu thập tự động cào giao diện web và chỉ thu thập thông tin phục vụ mục tiêu nằm trong ROE.

## 9. Wayback Machine

### 9.1. Giới thiệu và cơ chế hoạt động

Wayback Machine là kho lưu trữ kỹ thuật số thuộc tổ chức phi lợi nhuận Internet Archive tại `web.archive.org`, lưu giữ hàng trăm tỷ bản chụp trang web từ năm 1996 đến nay. Bên cạnh giao diện xem lại trang web theo lịch thời gian, nền tảng cung cấp giao diện lập trình CDX Server API cho phép liệt kê toàn bộ danh sách URL lịch sử của một tên miền cùng thời điểm lưu trữ, loại nội dung `mimetype` và `status code`.

Trong điều tra OSINT, Wayback Machine giúp phục hồi các trang giới thiệu, thông báo tuyển dụng, tệp tài liệu công khai như PDF và DOCX, đường dẫn API cũ và tập tin cấu hình từng tồn tại trong quá khứ nhưng hiện tại đã bị gỡ bỏ khỏi máy chủ chính.

### 9.2. Cài đặt và điều kiện vận hành

Truy cập trực tiếp tại `https://web.archive.org/` và sử dụng CDX API qua `curl` trên Kali Linux mà không cần cài đặt thêm công cụ và không yêu cầu khóa API:

```bash
curl -s "https://web.archive.org/cdx/search/cdx?url=osint-lab-cs2.tech/*&output=json&collapse=urlkey&limit=10"
```

### 9.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh `curl` truy vấn Wayback Machine CDX API và trích xuất tài nguyên lịch sử:

```bash
# Liệt kê danh sách URL duy nhất từng trả về HTTP 200 trên tên miền và mọi subdomain
curl -s "https://web.archive.org/cdx/search/cdx?url=*.osint-lab-cs2.tech/*&output=json&fl=timestamp,original,mimetype,statuscode&filter=statuscode:200&collapse=urlkey" | jq '.'

# Lọc các tệp tài liệu PDF từng được lưu trữ trên tên miền mục tiêu
curl -s "https://web.archive.org/cdx/search/cdx?url=osint-lab-cs2.tech/*&output=json&fl=timestamp,original,mimetype&filter=mimetype:application/pdf&collapse=urlkey" | jq '.'

# Thu hẹp khung thời gian tra cứu bằng cặp tham số from và to theo định dạng YYYYMMDD
curl -s "https://web.archive.org/cdx/search/cdx?url=osint-lab-cs2.tech/*&from=20240101&to=20251231&output=json&collapse=urlkey&limit=50" | jq '.'

# Trích xuất danh sách subdomain lịch sử duy nhất từ trường original trong kết quả JSON
curl -s "https://web.archive.org/cdx/search/cdx?url=*.osint-lab-cs2.tech/*&output=json&fl=original&collapse=urlkey" | jq -r '.[1:][][0]' | awk -F/ '{print $3}' | sort -u

# Tải nội dung nguyên bản của một tệp lịch sử theo dấu thời gian bằng cờ id_
curl -s "https://web.archive.org/web/20250118094503id_/https://osint-lab-cs2.tech/robots.txt"
```

| Tham số CDX API | Chức năng |
| -- | -- |
| `url=*.<domain>/*` | Truy vấn toàn bộ đường dẫn thuộc tên miền gốc và mọi `subdomain` lịch sử. |
| `output=json` | Trả về mảng JSON thuận tiện cho việc lọc tự động bằng `jq` và Python. |
| `fl=<fields>` | Chọn các cột dữ liệu cần xuất gồm `timestamp`, `original`, `mimetype`, `statuscode` và `digest`. |
| `filter=statuscode:200` | Chỉ giữ lại các bản chụp thu thập thành công mang mã HTTP 200. |
| `from=` và `to=` | Giới hạn khoảng thời gian bản chụp theo chuỗi ngày giờ. |
| `collapse=urlkey` | Gộp các bản chụp trùng lặp của cùng một URL để danh sách đầu ra gọn gàng. |
| `limit=<n>` | Giới hạn số lượng bản ghi trả về nhằm tránh quá tải đường truyền. |

### 9.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi truy vấn CDX API của Wayback Machine trên tên miền kiểm thử hợp pháp `osint-lab-cs2.tech`, thay bằng tên miền thuộc phạm vi được phép của nhóm khi vận hành:

```bash
curl -s "https://web.archive.org/cdx/search/cdx?url=osint-lab-cs2.tech/*&output=json&fl=timestamp,original,mimetype,statuscode&filter=statuscode:200&collapse=urlkey&limit=4" | jq '.'
```

Mẫu đầu ra JSON ghi nhận:

```json
[
  ["timestamp", "original", "mimetype", "statuscode"],
  ["20240512081522", "https://osint-lab-cs2.tech/", "text/html", "200"],
  ["20240601142010", "https://osint-lab-cs2.tech/assets/app.css", "text/css", "200"],
  ["20250118094503", "https://osint-lab-cs2.tech/robots.txt", "text/plain", "200"]
]
```

### 9.5. Phân tích kết quả

Danh sách URL lịch sử cho phép phát hiện các tệp `robots.txt` cũ vốn thường liệt kê thư mục không muốn công cụ tìm kiếm lập chỉ mục, các đường dẫn tài liệu `.pdf`, `.txt`, `.json` và các `subdomain` cũ không còn xuất hiện trong DNS hiện hành. Người phân tích có thể mở lại bản chụp cụ thể theo cú pháp `https://web.archive.org/web/<timestamp>/<original>` để đọc nội dung lịch sử và trích xuất `metadata` tài liệu bằng ExifTool ở bước tiếp theo.

### 9.6. Hạn chế và lưu ý đạo đức

Wayback Machine không lưu trữ các trang yêu cầu đăng nhập, nội dung tạo động phức tạp bằng JavaScript và các tên miền chặn bot lưu trữ trong lịch sử. Máy chủ CDX API thường giới hạn số lượng kết nối đồng thời, dễ trả về lỗi `429 Too Many Requests` khi gửi yêu cầu dồn dập.

Về đạo đức nghiên cứu, dù bản chụp cũ từng công khai trên Internet, thông tin cá nhân cũ như số điện thoại, địa chỉ liên hệ riêng và danh sách nhân sự cũ vẫn thuộc phạm vi bảo vệ của Nghị định 13/2023/NĐ-CP; nhà phân tích cần áp dụng nguyên tắc tối thiểu hóa dữ liệu, không tải và tái phát tán tài liệu nhạy cảm ngoài mục tiêu ROE đã xác định.
