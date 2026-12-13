# Nhóm 02: Công cụ tìm kiếm dịch vụ phơi lộ

Nhóm công cụ tìm kiếm dịch vụ phơi lộ cho phép nhà phân tích OSINT quan sát toàn bộ bề mặt mạng đang mở trên Internet gồm địa chỉ IP, `port`, banner dịch vụ, `SSL/TLS certificate`, cấu hình sai và dấu vết nhiễu quét thông qua cơ sở dữ liệu đã được các hệ thống quét toàn cầu thu thập sẵn. Nhờ truy vấn gián tiếp vào các kho dữ liệu này, quá trình đánh giá hạ tầng đích đạt độ chính xác cao mà không gửi gói tin quét `port` trực tiếp tới hệ thống mục tiêu.

## 1. Bảng so sánh tổng quan

| Công cụ | Hình thức | Trọng tâm dữ liệu | Hạn mức miễn phí | Yêu cầu khóa API |
| -- | -- | -- | -- | -- |
| Shodan | Web, CLI, REST API | Banner dịch vụ, port mở, IoT/ICS, CVE | Giới hạn tìm kiếm web, CLI cần khóa | Yêu cầu cho CLI và API |
| Censys | Web, CLI, REST API | Chứng chỉ TLS, IPv4/IPv6, dịch vụ đa giao thức | 250 truy vấn mỗi tháng ở gói miễn phí | Yêu cầu `API ID` và `Secret` |
| FOFA | Web và REST API | Tài sản không gian mạng, dấu vân tay ứng dụng web | Hạn chế số kết quả hiển thị trên web | Yêu cầu `email` và `key` cho API |
| GreyNoise | Web, CLI, REST API | Phân loại IP quét nền `benign` và `malicious` | Community API giới hạn theo ngày | Tùy chọn nâng hạn mức |
| LeakIX | Web, CLI, REST API | Dịch vụ cấu hình sai, cơ sở dữ liệu mở, tệp cấu hình lộ | Hạn mức truy vấn web và API cơ bản | Tùy chọn tăng hạn mức |

## 2. Shodan

### 2.1. Giới thiệu và cơ chế hoạt động

Shodan là công cụ tìm kiếm chuyên biệt cho các thiết bị và dịch vụ kết nối Internet. Thay vì lập chỉ mục nội dung trang web như Google, mạng lưới máy chủ thu thập toàn cầu của Shodan liên tục quét không gian địa chỉ IPv4/IPv6 công khai trên các `port` phổ biến, thu về banner giao thức gồm HTTP, SSH, FTP, SMTP, RDP, SNMP và Modbus cùng chuỗi `HTTP header`, thông tin `SSL/TLS certificate`, vị trí địa lý và số hiệu ASN.

Từ phiên bản phần mềm trích xuất trong banner theo định danh CPE, Shodan tự động đối chiếu với cơ sở dữ liệu lỗ hổng đã công bố để gắn nhãn nguy cơ tiềm ẩn cho từng máy chủ.

### 2.2. Cài đặt và điều kiện vận hành

Truy cập giao diện web tại `https://www.shodan.io/` và cài đặt tiện ích dòng lệnh `shodan` trên Kali Linux:

```bash
sudo apt update && sudo apt install -y python3-shodan
shodan init <SHODAN_API_KEY>
```

Tài khoản miễn phí cho phép tra cứu trực tiếp theo địa chỉ IP bằng lệnh `shodan host` và thực hiện số lượng giới hạn truy vấn tìm kiếm; các bộ lọc nâng cao như `vuln:` và `ssl.cert.subject.cn:` yêu cầu gói Membership cùng khóa API tương ứng.

### 2.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản khi khai thác Shodan CLI theo từng tình huống điều tra hạ tầng:

```bash
# Tra cứu toàn bộ port mở, banner dịch vụ, ASN và CVE ước tính của một địa chỉ IP
shodan host 203.0.113.10

# Tìm kiếm các máy chủ gắn với tên miền mục tiêu và chỉ in các trường cần thiết
shodan search --fields ip_str,port,org,hostnames "hostname:osint-lab-cs2.tech"

# Đếm nhanh tổng số máy chủ phơi lộ trong dải mạng CIDR mà không tiêu tốn hạn mức hiển thị
shodan count "net:203.0.113.0/24"

# Tải kết quả tìm kiếm thành tệp JSON nén cục bộ phục vụ lưu vết và phân tích ngoại tuyến
shodan download shodan_lab_hosts "hostname:osint-lab-cs2.tech"

# Trích xuất danh sách IP, port và tên dịch vụ từ tệp dữ liệu đã tải bằng lệnh parse
shodan parse --fields ip_str,port,product --separator , shodan_lab_hosts.json.gz
```

| Tham số và bộ lọc | Chức năng |
| -- | -- |
| `host <ip>` | Trả về danh sách `port` mở, banner dịch vụ, ASN và danh sách CVE ước tính của IP. |
| `search "<query>"` | Tìm kiếm tài sản khớp biểu thức lọc trên toàn bộ chỉ mục Shodan. |
| `count "<query>"` | Đếm số bản ghi khớp điều kiện truy vấn trên toàn bộ chỉ mục. |
| `download <file> "<query>"` | Tải tập kết quả dạng `.json.gz` về máy trạm để xử lý bằng `parse`. |
| `parse <file.json.gz>` | Đọc và trích xuất trường dữ liệu từ tệp đã tải mà không tốn thêm truy vấn API. |
| `--fields <list>` | Chỉ định chính xác các trường dữ liệu cần in gồm `ip_str`, `port`, `org` và `product`. |
| `hostname:<domain>` | Lọc các máy chủ có bản ghi phân giải gắn với tên miền chỉ định. |
| `net:<CIDR>` | Giới hạn phạm vi tìm kiếm trong một dải mạng CIDR hợp pháp. |
| `ssl.cert.subject.cn:<cn>` | Tìm máy chủ dùng chứng chỉ TLS mang tên miền mục tiêu để phát hiện IP gốc sau CDN. |

### 2.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi tra cứu hồ sơ dịch vụ phơi lộ đối với địa chỉ IP kiểm thử `203.0.113.10` thuộc hạ tầng `osint-lab-cs2.tech`, thay bằng địa chỉ IP hợp pháp thuộc phạm vi được phép của nhóm khi vận hành:

```bash
shodan host 203.0.113.10
```

Mẫu đầu ra dạng văn bản ghi nhận:

```text
203.0.113.10
Hostnames:               osint-lab-cs2.tech
Country:                 Vietnam
Organization:            Example Lab Hosting
ASN:                     AS64512
Last Update:             2026-03-18T11:42:10

Ports:
     22/tcp   OpenSSH 8.9p1 Ubuntu 3ubuntu0.6
     80/tcp   Nginx 1.24.0 (Ubuntu)
    443/tcp   Nginx 1.24.0 (Ubuntu)
   8080/tcp   Jetty 10.0.15
```

Kết quả đo kiểm thực nghiệm và độ chính xác của công cụ được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 2.5. Phân tích kết quả

Danh sách `port` và banner cho thấy máy chủ công khai đồng thời dịch vụ quản trị `22/tcp` chạy OpenSSH, dịch vụ web `80/tcp` và `443/tcp` chạy Nginx, cùng dịch vụ ứng dụng `8080/tcp` chạy Jetty. Thông tin phiên bản cụ thể như `OpenSSH 8.9p1`, `Nginx 1.24.0` và `Jetty 10.0.15` giúp đánh giá mức độ lỗi thời phần mềm mà không cần thực hiện quét chủ động bằng `nmap -sV`. Tiếp theo, nhà phân tích đối chiếu chéo IP này trên Censys để kiểm tra chuỗi `SSL/TLS certificate` và trên GreyNoise để xác định liệu IP có phát sinh hành vi quét ra ngoài không.

### 2.6. Hạn chế và lưu ý đạo đức

Dữ liệu Shodan mang tính thời điểm theo chu kỳ quét với độ trễ từ vài ngày đến vài tuần, do đó một `port` mới đóng vẫn có thể hiển thị trên Shodan và gây ra `False Positive`. Ngoài ra, danh sách CVE gắn tự động theo chuỗi banner chưa tính đến các bản vá bảo mật chuyển ngược của bản phân phối Linux như Ubuntu và Debian.

Người phân tích chỉ tra cứu các IP và dải mạng nằm trong ROE, tuân thủ hạn mức truy vấn và ToS của Shodan, đồng thời không lợi dụng thông tin dịch vụ phơi lộ để thử đăng nhập trái phép và khai thác lỗ hổng. Dữ liệu tổ chức thu được cần được bảo vệ theo nguyên tắc an toàn thông tin và Nghị định 13/2023/NĐ-CP.

## 3. Censys

### 3.1. Giới thiệu và cơ chế hoạt động

Censys là nền tảng tìm kiếm tài sản Internet phát triển từ dự án nghiên cứu học thuật ZMap và ZGrab tại Đại học Michigan. Hệ thống liên tục quét không gian IPv4 và thu thập kho `SSL/TLS certificate` toàn cầu với mức độ phân rã sâu, tách biệt dữ liệu ở hai chỉ mục riêng gồm `Hosts` chứa máy chủ, `port`, giao thức, banner, vị trí và `Certificates` chứa chuỗi chứng chỉ, khóa công khai, trường SAN và lịch sử thu hồi.

Censys đặc biệt hiệu quả trong việc tìm kiếm địa chỉ IP gốc ẩn phía sau các lớp proxy và CDN bằng cách truy vấn theo mã băm chứng chỉ TLS và tiêu đề dịch vụ đặc trưng.

### 3.2. Cài đặt và điều kiện vận hành

Truy cập giao diện web tại `https://search.censys.io/` và cài đặt gói CLI chính thức `censys` trên Kali Linux:

```bash
pipx install censys
censys config
```

Lệnh `censys config` yêu cầu nhập cặp `API ID` và `API Secret` lấy từ tài khoản Censys Search; gói miễn phí cung cấp hạn mức 250 truy vấn mỗi tháng.

### 3.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản khi sử dụng Censys CLI trên chỉ mục `Hosts` và `Certificates`:

```bash
# Lấy toàn bộ hồ sơ JSON của một địa chỉ IP và lưu thẳng ra tệp cục bộ
censys view 203.0.113.10 -o censys_host.json

# Xem lịch sử trạng thái dịch vụ của địa chỉ IP tại một thời điểm trước đó theo chuẩn RFC3339
censys view 203.0.113.10 --at-time 2026-01-15T00:00:00Z

# Tìm kiếm các máy chủ đang trình ra chứng chỉ TLS chứa tên miền mục tiêu
censys search "services.tls.certificates.leaf_data.names: osint-lab-cs2.tech" --pages 1

# Lọc các máy chủ trong một ASN cụ thể có mở cổng HTTPS 443
censys search "autonomous_system.asn: 64512 and services.port: 443" --index-type hosts --pages 1

# Tìm kiếm theo tiêu đề trang web và xuất kết quả ra tệp JSON để xử lý bằng jq
censys search "services.http.response.html_title: 'OSINT Lab'" -o censys_search.json
```

| Tham số và trường lọc | Chức năng |
| -- | -- |
| `view <ip>` | Lấy toàn bộ hồ sơ JSON đầy đủ của một địa chỉ IP. |
| `--at-time <timestamp>` | Truy xuất ảnh chụp lịch sử cấu hình của máy chủ tại thời điểm chỉ định. |
| `search "<query>"` | Tìm kiếm trên chỉ mục Hosts theo ngôn ngữ truy vấn CenQL. |
| `--index-type <type>` | Chỉ định chỉ mục truy vấn gồm `hosts` và `certificates`. |
| `services.port:<n>` | Lọc máy chủ mở đúng số hiệu `port` chỉ định. |
| `services.http.response.html_title:"<text>"` | Tìm các máy chủ web trả về tiêu đề HTML khớp chuỗi. |
| `services.tls.certificates.leaf_data.names:<domain>` | Truy tìm các IP đang trình ra `SSL/TLS certificate` chứa tên miền mục tiêu. |
| `autonomous_system.asn:<number>` | Giới hạn kết quả trong một hệ thống tự trị ASN cụ thể. |

### 3.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi truy vấn thông tin dịch vụ của địa chỉ IP kiểm thử `203.0.113.10` đại diện cho máy chủ `osint-lab-cs2.tech`, thay bằng địa chỉ IP hợp pháp thuộc phạm vi được phép của nhóm khi triển khai:

```bash
censys view 203.0.113.10 | jq '{ip, autonomous_system: .autonomous_system.asn, services: [.services[] | {port, service_name}]}'
```

Mẫu đầu ra JSON ghi nhận:

```json
{
  "ip": "203.0.113.10",
  "autonomous_system": 64512,
  "services": [
    {"port": 22, "service_name": "SSH"},
    {"port": 80, "service_name": "HTTP"},
    {"port": 443, "service_name": "HTTPS"}
  ]
}
```

Kết quả đo kiểm thực nghiệm và độ chính xác của công cụ được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 3.5. Phân tích kết quả

Censys nhận diện dịch vụ theo hành vi giao thức thực thi thay vì chỉ dựa vào số hiệu `port` mặc định, giúp phát hiện cả những dịch vụ SSH và HTTP chạy trên `port` không chuẩn. Việc đối chiếu danh sách `services` giữa Shodan và Censys giúp giảm thiểu điểm mù và xác nhận tính nhất quán của bề mặt phơi lộ.

### 3.6. Hạn chế và lưu ý đạo đức

Tài khoản miễn phí bị giới hạn chặt ở mức 250 truy vấn mỗi tháng và chỉ trả về số lượng bản ghi giới hạn cho mỗi truy vấn, nên nhà phân tích cần tối ưu biểu thức CenQL trước khi chạy. Dữ liệu trên Censys cũng có thể chứa máy chủ bẫy honeypot gây `False Positive` nếu không kiểm tra kỹ trường nhãn hệ thống.

Hoạt động truy vấn tuân thủ ToS của Censys, chỉ thực hiện trong phạm vi ROE và không lưu trữ dữ liệu định danh cá nhân ngoài mục đích nghiên cứu học thuật theo Nghị định 13/2023/NĐ-CP.

## 4. FOFA

### 4.1. Giới thiệu và cơ chế hoạt động

FOFA tại `en.fofa.info` là công cụ tìm kiếm tài sản không gian mạng do Baimaohui phát triển, nổi bật với bộ quy tắc nhận diện dấu vân tay ứng dụng web phong phú tại khu vực châu Á và toàn cầu. Hệ thống thu thập dữ liệu từ tầng mạng gồm IP, `port`, giao thức, chứng chỉ đến tầng ứng dụng gồm `HTTP header`, nội dung phần thân trang web, mã băm biểu tượng `icon_hash` và tiêu đề trang.

FOFA hỗ trợ tổ hợp toán tử logic linh hoạt gồm `&&`, `||` và `!=`, cho phép khoanh vùng nhanh các máy chủ dùng chung khung ứng dụng, bảng điều khiển quản trị và cấu trúc URL đặc thù.

### 4.2. Cài đặt và điều kiện vận hành

Truy cập trực tiếp giao diện web tại `https://en.fofa.info/`. Khi dùng REST API trên Kali Linux, yêu cầu tài khoản có cặp thông tin xác thực `email` và `key`, đồng thời mã hóa chuỗi truy vấn bằng Base64:

```bash
QUERY_B64=$(printf 'domain="osint-lab-cs2.tech"' | base64 -w 0)
curl -s "https://fofa.info/api/v1/search/all?email=${FOFA_EMAIL}&key=${FOFA_KEY}&qbase64=${QUERY_B64}&size=10" | jq '.'
```

### 4.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu truy vấn web và tra cứu API theo từng tình huống trên FOFA; ba mẫu đầu nhập trực tiếp vào thanh tìm kiếm web và mẫu thứ tư gọi qua REST API:

```bash
# Lọc tài sản thuộc tên miền mục tiêu đang phản hồi HTTP 200 tại Việt Nam
domain="osint-lab-cs2.tech" && status_code="200" && country="VN"

# Truy tìm máy chủ dùng chung favicon theo mã băm MurmurHash3 và loại trừ máy chủ đứng sau Cloudflare
icon_hash="-123456789" && server!="cloudflare"

# Khoanh vùng các dịch vụ mang chứng chỉ SSL/TLS của tên miền đang mở cổng quản trị thay thế
cert="osint-lab-cs2.tech" && (port="8080" || port="8443")

# Gọi FOFA REST API bằng curl sau khi mã hóa Base64 biểu thức lọc
QUERY_B64=$(printf 'host="osint-lab-cs2.tech"' | base64 -w 0) && curl -s "https://fofa.info/api/v1/search/all?email=${FOFA_EMAIL}&key=${FOFA_KEY}&qbase64=${QUERY_B64}&size=10" | jq '.'
```

| Bộ lọc và tham số | Chức năng |
| -- | -- |
| `domain="<domain>"` | Tìm toàn bộ tài sản gắn với tên miền gốc và các `subdomain`. |
| `ip="<ip>"` | Tra cứu các dịch vụ và tên miền từng trỏ về một địa chỉ IP cụ thể. |
| `title="<text>"` | Lọc theo tiêu đề trang web hiển thị. |
| `header="<text>"` | Tìm chuỗi xuất hiện trong phản hồi `HTTP header` như tên máy chủ và cookie. |
| `icon_hash="<hash>"` | Truy tìm các máy chủ sử dụng cùng tệp favicon tính theo thuật toán MurmurHash3. |
| `cert="<text>"` | Lọc các máy chủ có chứa chuỗi mục tiêu trong `SSL/TLS certificate`. |

### 4.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi truy vấn tìm kiếm tài sản trên FOFA đối với mục tiêu kiểm thử hợp pháp `osint-lab-cs2.tech`, thay bằng tên miền thuộc phạm vi được phép của nhóm khi triển khai:

```text
host="osint-lab-cs2.tech"
```

Mẫu đầu ra JSON từ FOFA API ghi nhận:

```json
{
  "error": false,
  "size": 2,
  "results": [
    ["https://osint-lab-cs2.tech", "203.0.113.10", "443", "https"],
    ["osint-lab-cs2.tech:22", "203.0.113.10", "22", "ssh"]
  ]
}
```

### 4.5. Phân tích kết quả

Mỗi phần tử trong mảng `results` gom gọn chuỗi kết nối, địa chỉ IP, `port` và giao thức nhận diện. Khi kết hợp bộ lọc `icon_hash` trên FOFA với kết quả `hash` từ URLScan ở Nhóm 01, nhà phân tích có thể phát hiện nhanh các máy chủ thử nghiệm và hạ tầng vệ tinh thuộc cùng tổ chức dù không sử dụng chung tên miền gốc.

### 4.6. Hạn chế và lưu ý đạo đức

Tài khoản miễn phí trên FOFA chỉ xem được số lượng bản ghi hạn chế trên giao diện web và không hỗ trợ tải xuất hàng loạt; tốc độ truy vấn API bị kiểm soát chặt theo hạng tài khoản. Một số dấu vân tay ứng dụng web có thể nhận diện nhầm gây `False Positive` khi nhiều phần mềm dùng chung thư viện giao diện chuẩn.

Việc sử dụng FOFA cần tuân thủ ToS của nền tảng, không chia sẻ khóa API công khai, chỉ thu thập dữ liệu trong phạm vi ROE đã phê duyệt và đảm bảo nguyên tắc bảo vệ dữ liệu theo Nghị định 13/2023/NĐ-CP.

## 5. GreyNoise

### 5.1. Giới thiệu và cơ chế hoạt động

GreyNoise là nền tảng tình báo mối đe dọa chuyên thu thập và phân loại nhiễu nền Internet. Hệ thống vận hành mạng lưới hàng nghìn cảm biến thụ động dạng honeypot phân tán đặt tại nhiều quốc gia để ghi nhận những địa chỉ IP đang thực hiện quét hàng loạt trên Internet.

Thay vì liệt kê dịch vụ mục tiêu đang mở như Shodan, GreyNoise trả lời câu hỏi ngược lại: một địa chỉ IP có đang chủ động đi quét Internet hay không, và hoạt động đó thuộc nhóm vô hại `benign` như bot của Google, Shodan, Censys hay độc hại `malicious` như máy chủ bị chiếm quyền và botnet phát tán mã khai thác.

### 5.2. Cài đặt và điều kiện vận hành

Truy cập giao diện web tại `https://viz.greynoise.io/` và sử dụng Community API trực tiếp bằng `curl` trên Kali Linux:

```bash
curl -s "https://api.greynoise.io/v3/community/203.0.113.10" | jq '.'
```

Community API cho phép tra cứu miễn phí theo địa chỉ IP đơn lẻ với hạn mức hàng ngày; gói trả phí và khóa API cung cấp thêm ngôn ngữ truy vấn GNQL và lịch sử hành vi.

### 5.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu tra cứu Community API bằng `curl` và truy vấn ngôn ngữ GNQL trên giao diện GreyNoise Visualizer:

```bash
# Tra cứu nhanh tình trạng quét nền của một IP qua Community API không cần khóa
curl -s "https://api.greynoise.io/v3/community/203.0.113.10" | jq '.'

# Gửi yêu cầu Community API kèm khóa cá nhân và lọc các trường phân loại chính
curl -s -H "key: ${GREYNOISE_API_KEY}" "https://api.greynoise.io/v3/community/203.0.113.10" | jq '{ip, noise, riot, classification, last_seen}'

# Truy vấn trên GreyNoise Visualizer theo cú pháp GNQL để tìm IP quét độc hại trong dải mạng
classification:malicious ip:203.0.113.0/24

# Lọc trên GreyNoise Visualizer các máy chủ quét gắn nhãn khai thác một mã lỗ hổng CVE cụ thể
classification:malicious cve:CVE-2024-0001
```

| Trường đầu ra và tham số | Chức năng |
| -- | -- |
| `/v3/community/<ip>` | Điểm cuối tra cứu nhanh tình trạng quét nền của một IPv4. |
| `noise` | Giá trị `true` khi IP có hành vi quét hàng loạt được cảm biến GreyNoise ghi nhận. |
| `riot` | Giá trị `true` khi IP thuộc dịch vụ phổ biến tin cậy như CDN, DNS công cộng và đám mây lớn. |
| `classification` | Phân loại uy tín hành vi gồm `benign`, `malicious` và `unknown`. |
| `last_seen` | Ngày gần nhất cảm biến ghi nhận lưu lượng từ địa chỉ IP. |

### 5.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi kiểm tra hồ sơ GreyNoise Community API đối với địa chỉ IP kiểm thử `203.0.113.10`, thay bằng địa chỉ IP hợp pháp thuộc phạm vi được phép của nhóm khi vận hành:

```bash
curl -s "https://api.greynoise.io/v3/community/203.0.113.10" | jq '.'
```

Mẫu đầu ra JSON ghi nhận:

```json
{
  "ip": "203.0.113.10",
  "noise": false,
  "riot": false,
  "message": "IP not observed scanning the internet or contained in RIOT data set."
}
```

### 5.5. Phân tích kết quả

Khi điều tra hạ tầng tổ chức, nếu một địa chỉ IP máy chủ web thuộc mục tiêu bất ngờ có `noise: true` và `classification: malicious`, đây là chỉ báo mạnh cho thấy máy chủ có dấu hiệu bị xâm nhập và biến thành bàn đạp đi quét các hệ thống khác. Ngược lại, trong phân tích `log` phòng thủ, giá trị `riot: true` giúp đội ngũ loại bỏ nhanh cảnh báo giả từ các dịch vụ hợp pháp.

### 5.6. Hạn chế và lưu ý đạo đức

GreyNoise chỉ quan sát được các IP thực hiện quét diện rộng chạm vào mạng cảm biến; các cuộc tấn công có chủ đích nhắm vào riêng một tổ chức sẽ không xuất hiện trong tập dữ liệu `noise`. Địa chỉ IP động cấp phát qua NAT của nhà mạng có thể mang nhãn lịch sử của người dùng trước đó, dẫn đến `False Positive`.

Quá trình tra cứu diễn ra thụ động qua API của GreyNoise, cần tuân thủ hạn mức truy vấn theo ToS, không gán nhãn kết luận xâm nhập chỉ từ một nguồn đơn lẻ mà không có xác minh kỹ thuật bổ sung, và bảo vệ thông tin hệ thống mục tiêu theo ROE cùng Nghị định 13/2023/NĐ-CP.

## 6. LeakIX

### 6.1. Giới thiệu và cơ chế hoạt động

LeakIX tại `leakix.net` kết hợp tính năng lập chỉ mục dịch vụ mạng tương tự Shodan với một hệ thống plugin tự động phát hiện sai sót cấu hình nghiêm trọng. Dữ liệu trên LeakIX được chia rõ thành hai luồng: luồng `service` chứa danh sách `port`, banner, dịch vụ công khai và luồng `leak` chứa cơ sở dữ liệu mở không xác thực như Elasticsearch, MongoDB, Redis cùng thư mục `.git` phơi lộ và tệp `.env` công khai chứa chuỗi cấu hình.

Trong đánh giá OSINT phòng thủ, LeakIX giúp phát hiện sớm các điểm rò rỉ cấu hình đã bị lập chỉ mục công khai trên Internet để tổ chức kịp thời khắc phục trước khi bị khai thác.

### 6.2. Cài đặt và điều kiện vận hành

Truy cập giao diện web tại `https://leakix.net/` và gọi REST API bằng `curl` trên Kali Linux:

```bash
curl -s -H "Accept: application/json" "https://leakix.net/host/203.0.113.10" | jq '.'
```

Tài khoản miễn phí đăng ký trên LeakIX cung cấp khóa `api-key` dùng trong `HTTP header` để tra cứu theo tên miền `/domain/<domain>` và thực hiện tìm kiếm nâng cao với hạn mức theo ngày.

### 6.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu tra cứu LeakIX qua REST API và biểu thức tìm kiếm web theo từng tình huống:

```bash
# Tra cứu danh sách dịch vụ và sự kiện rò rỉ theo địa chỉ IP qua REST API
curl -s -H "Accept: application/json" -H "api-key: ${LEAKIX_API_KEY}" "https://leakix.net/host/203.0.113.10" | jq '.'

# Truy vấn tổng hợp dịch vụ và cảnh báo rò rỉ của tên miền cùng mọi subdomain
curl -s -H "Accept: application/json" -H "api-key: ${LEAKIX_API_KEY}" "https://leakix.net/domain/osint-lab-cs2.tech" | jq '.'

# Tìm kiếm trên luồng rò rỉ cấu hình với scope=leak và bộ lọc tên miền chính xác
curl -s -G -H "Accept: application/json" -H "api-key: ${LEAKIX_API_KEY}" --data-urlencode 'q=+host:"osint-lab-cs2.tech"' --data-urlencode "scope=leak" "https://leakix.net/search" | jq '.'

# Biểu thức tìm kiếm trên giao diện web LeakIX để lọc sự kiện theo dải CIDR và plugin cụ thể
+ip:"203.0.113.0/24" +plugin:ElasticSearchOpenPlugin
```

| Điểm cuối và bộ lọc | Chức năng |
| -- | -- |
| `/host/<ip>` | Trả về danh sách dịch vụ `Services` và sự kiện rò rỉ `Leaks` gắn với địa chỉ IP. |
| `/domain/<domain>` | Truy vấn tập hợp dịch vụ và sự kiện liên quan đến toàn bộ tên miền và `subdomain`. |
| `/search?scope=service&q=...` | Tìm kiếm trên luồng chỉ mục dịch vụ công khai. |
| `/search?scope=leak&q=...` | Tìm kiếm trên luồng phát hiện cấu hình sai và dữ liệu mở. |
| `+host:"<domain>"` | Bộ lọc bắt khớp chính xác tên miền trong biểu thức truy vấn. |

### 6.4. Ví dụ câu lệnh và đầu ra minh họa

Thực thi truy vấn trạng thái dịch vụ và kiểm tra rò rỉ cấu hình trên IP kiểm thử `203.0.113.10`, thay bằng địa chỉ IP hợp pháp thuộc phạm vi được phép của nhóm khi triển khai:

```bash
curl -s -H "Accept: application/json" "https://leakix.net/host/203.0.113.10" | jq '{Services_count: (.Services | length), Leaks_count: (.Leaks | length)}'
```

Mẫu đầu ra JSON ghi nhận:

```json
{
  "Services_count": 2,
  "Leaks_count": 0
}
```

### 6.5. Phân tích kết quả

Giá trị `Leaks_count: 0` cho thấy tại thời điểm lập chỉ mục gần nhất, hệ thống LeakIX không ghi nhận tệp cấu hình nhạy cảm và cơ sở dữ liệu mở công khai trên IP mục tiêu. Trường hợp phát sinh bản ghi trong mảng `Leaks`, nhà phân tích kiểm tra trường `event_source` biểu thị tên plugin phát hiện và trường `time` biểu thị thời điểm ghi nhận để ưu tiên lập báo cáo cảnh báo khắc phục ngay cho đơn vị quản trị hạ tầng.

### 6.6. Hạn chế và lưu ý đạo đức

LeakIX có thể phát sinh `False Positive` từ các môi trường bẫy honeypot cố tình công khai tệp `.env` giả và cơ sở dữ liệu giả. Ngược lại, nền tảng không thể thay thế kiểm thử an toàn cấu hình nội bộ vì chỉ phát hiện các mẫu lỗi nằm trong bộ plugin công khai.

Về đạo đức và pháp luật, nếu phát hiện dữ liệu rò rỉ thật trong phạm vi ROE, nhà phân tích chỉ ghi nhận `metadata` chứng minh sự tồn tại của lỗi để báo cáo khắc phục, không tải xuống hàng loạt dữ liệu nhạy cảm và không truy cập trái phép vào cơ sở dữ liệu đang mở. Mọi thông tin cá nhân vô tình xuất hiện trong mẫu kiểm chứng đều phải được che mờ và xử lý tuân thủ Nghị định 13/2023/NĐ-CP.
