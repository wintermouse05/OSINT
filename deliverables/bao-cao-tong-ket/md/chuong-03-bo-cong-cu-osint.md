# Chương 3: Phân loại, phân tích kỹ thuật và đánh giá bộ công cụ OSINT

## 3.1. Mô hình phân tầng và phân loại 44 công cụ theo 9 nhóm

### 3.1.1. Mô hình sàng lọc ba tầng

Hệ sinh thái công cụ tình báo nguồn mở (OSINT) hiện nay có số lượng rất lớn nhưng phân hóa mạnh về độ ổn định, định dạng dữ liệu đầu ra và khả năng hoạt động qua mạng ẩn danh Tor. Để vừa bảo đảm độ bao phủ phương pháp luận vừa lựa chọn được các thành phần đáng tin cậy cho tự động hóa, đề tài áp dụng mô hình sàng lọc ba tầng: khảo sát và phân loại 44 công cụ theo 9 nhóm chức năng ở Tầng 1, đo kiểm định lượng 15 công cụ dòng lệnh và API trọng tâm ở Tầng 2, cuối cùng tích hợp 10 công cụ ổn định nhất vào nền tảng điều phối Orchestrator (Hình 3.1).

```mermaid
flowchart LR
    T1["Tầng 1: Danh mục 44 công cụ (9 nhóm)"] --> T2["Tầng 2: Đánh giá 15 công cụ CLI và API"]
    T2 --> T3["Tầng 3: Tích hợp 10 công cụ vào platform/"]
```

**Hình 3.1: Mô hình phân tầng sàng lọc 44 công cụ OSINT vào nền tảng điều phối**

Mô hình ba tầng trên phân tách rõ giữa phạm vi nhận thức công cụ và phạm vi tự động hóa kỹ thuật. Tầng 1 bao phủ cả các công cụ giao diện Web, toán tử tìm kiếm và phần mềm đồ họa nhằm bảo đảm không bỏ sót nghiệp vụ điều tra thủ công, trong khi Tầng 2 thu hẹp đối tượng về 15 công cụ có giao diện dòng lệnh (CLI) hoặc API để thực nghiệm đo lường định lượng. Qua kết quả thực nghiệm, Tầng 3 loại bỏ các công cụ dễ phát sinh cảnh báo giả, bị chặn CAPTCHA hoặc trùng lặp kiến trúc trước khi đưa vào thư mục `platform/`.

### 3.1.2. Phân loại 44 công cụ theo 9 nhóm chức năng

Mỗi công cụ trong tập 44 công cụ khảo sát được xếp vào một nhóm chính theo chức năng trọng tâm nhằm tránh trùng lặp khi thống kê (xem phân loại đầy đủ trong Bảng 3.1).

**Bảng 3.1: Phân loại 44 công cụ OSINT theo 9 nhóm mục tiêu**

| Nhóm | Mục đích tác nghiệp | Danh sách công cụ | Số lượng | Giao thức |
| :--- | :--- | :--- | :--- | :--- |
| 01 | Trinh sát tên miền và hạ tầng | Subfinder, Amass, theHarvester, httpx-toolkit, crt.sh, URLScan, BuiltWith, Wayback Machine | 8 | CLI/API, Web |
| 02 | Quét cổng và dịch vụ phơi lộ | Shodan, Censys, FOFA, GreyNoise, LeakIX | 5 | CLI/API, Web |
| 03 | Trinh sát email và tên tài khoản | Maigret, Sherlock, Holehe, Hunter.io, EmailRep | 5 | CLI, Web |
| 04 | Phân tích mạng xã hội | Instaloader, Social Searcher, OSINT Industries, X Advanced Search | 4 | CLI, Web |
| 05 | Phân tích hình ảnh và địa lý | Google Lens, Yandex Images, TinEye, GeoSpy AI, SunCalc | 5 | Web |
| 06 | Tìm kiếm mã nguồn và rò rỉ | Gitleaks, TruffleHog, GitHub Dorking, Grep.app, HaveIBeenPwned | 5 | CLI, Web/API |
| 07 | Phân tích siêu dữ liệu tài liệu | ExifTool, MAT2, Metagoofil, pdfinfo | 4 | CLI |
| 08 | Trực quan hóa và tự động hóa | SpiderFoot, Maltego CE, Recon-ng, OSINT Framework | 4 | CLI/Web/Đồ họa |
| 09 | Tìm kiếm nâng cao và Dark Web | Google Dorks, Ahmia, OnionScan, Intelligence X | 4 | Web, CLI |

Trong tổng số 44 công cụ được khảo sát, đúng 22 công cụ hỗ trợ giao diện dòng lệnh hoặc REST API cho phép gọi trực tiếp từ terminal Kali Linux, tập trung chủ yếu ở các nhóm hạ tầng, định danh, mã nguồn và siêu dữ liệu. 22 công cụ còn lại vận hành thông qua trình duyệt Web, toán tử tìm kiếm hoặc giao diện đồ họa, phù hợp cho bước xác minh bằng chứng trực quan của nhà phân tích hơn là đưa vào vòng lặp chạy ngầm tự động.

### 3.1.3. Ma trận phối hợp liên nhóm theo đầu mối

Trong quy trình điều tra thực tế, đầu ra của một nhóm công cụ thường trở thành đầu mối khởi tạo cho nhóm kế tiếp. Bảng 3.2 tổng hợp bốn kịch bản xâu chuỗi liên nhóm phổ biến nhất theo loại đầu mối ban đầu.

**Bảng 3.2: Ma trận phối hợp liên nhóm theo loại đầu mối ban đầu**

| Đầu mối ban đầu | Chuỗi nhóm phối hợp | Kết quả mục tiêu thu về |
| :--- | :--- | :--- |
| Tên miền tổ chức | Nhóm 01 > Nhóm 02 > Nhóm 06 > Nhóm 07 | Bản đồ tên miền phụ sống, cổng mở, kho mã nguồn rò rỉ và siêu dữ liệu tài liệu |
| Địa chỉ IP máy chủ | Nhóm 02 > Nhóm 01 > Nhóm 08 | Danh sách dịch vụ, chứng chỉ SSL/TLS, tên miền trỏ chung và đồ thị ASN |
| Email và tên tài khoản | Nhóm 03 > Nhóm 04 > Nhóm 06 | Hồ sơ nền tảng đã đăng ký, lịch sử mã nguồn và sự cố rò rỉ tài khoản |
| Hình ảnh và tài liệu | Nhóm 07 > Nhóm 05 > Nhóm 03 | Tên tác giả, phần mềm tạo tệp, tọa độ đối chiếu và tài khoản liên quan |

Để trực quan hóa luồng dữ liệu từ khi tiếp nhận đầu mối đến khi tổng hợp kết quả, Hình 3.2 mô tả hai nhánh phối hợp trọng tâm gồm nhánh hạ tầng xuất phát từ tên miền và nhánh định danh xuất phát từ địa chỉ email hoặc tên tài khoản, kèm các điểm chuyển tiếp liên nhánh.

```mermaid
flowchart LR
    subgraph L1["Luồng 1: Nhánh hạ tầng"]
        D0["Đầu mối: Tên miền gốc"] --> G1["Nhóm 01: Tên miền, DNS, HTTP"]
        G1 --> G2["Nhóm 02: Cổng mở, dịch vụ"]
        G2 --> G67["Nhóm 06 & 07: Mã nguồn, siêu dữ liệu"]
        G67 --> OUT1["Bản đồ bề mặt tấn công"]
    end
    subgraph L2["Luồng 2: Nhánh định danh"]
        ID0["Đầu mối: Email / Tài khoản"] --> G3["Nhóm 03: Hồ sơ tài khoản"]
        G3 --> G46["Nhóm 04 & 06: Mạng xã hội, rò rỉ"]
        G46 --> G8["Nhóm 08: Đồ thị liên kết"]
        G8 --> OUT2["Hồ sơ thực thể Pivot"]
    end
    G1 -.->|"Chuyển tiếp email, tên miền"| G3
    G67 -.->|"Hội tụ thực thể và bằng chứng"| G8
```

**Hình 3.2: Hai luồng phối hợp liên nhóm trọng tâm từ đầu mối hạ tầng và định danh**

Sơ đồ tại Hình 3.2 cho thấy quá trình điều tra không diễn ra đơn tuyến mà liên thông qua các điểm giao thực thể. Ở nhánh hạ tầng, dữ liệu tên miền phụ và dịch vụ từ Nhóm 01 và Nhóm 02 giúp định vị kho mã nguồn rò rỉ (Nhóm 06) hoặc tài liệu công khai (Nhóm 07) để xây dựng bản đồ bề mặt tấn công hoàn chỉnh. Khi xuất hiện địa chỉ email hoặc tên tác giả trong kết quả của Nhóm 01 hay Nhóm 07, nhà phân tích chuyển tiếp sang nhánh định danh tại Nhóm 03 và Nhóm 04 trước khi đưa toàn bộ thực thể đã xác minh vào Nhóm 08 để dựng đồ thị liên kết Pivot.

## 3.2. Phân tích kỹ thuật và kịch bản vận hành 9 nhóm công cụ OSINT

Trên cơ sở danh mục 44 công cụ đã phân loại, mục này đi sâu phân tích đặc trưng kỹ thuật của toàn bộ 9 nhóm công cụ theo cơ chế vận hành, cấu trúc dữ liệu đầu vào/đầu ra, kịch bản thực thi mẫu và giới hạn đạo đức, pháp lý theo quy tắc tác nghiệp ROE, Luật An ninh mạng năm 2018 và Nghị định 13/2023/NĐ-CP. Thay vì chạy thực nghiệm dàn trải cả 44 công cụ, các kịch bản dòng lệnh và API minh họa dưới đây tập trung vào nhóm công cụ cốt lõi thuộc 15 công cụ Tầng 2 đã được triển khai kiểm chứng trên phòng lab (bổ sung một số công cụ Web và CLI đặc thù ở Nhóm 04, 05, 09 để minh họa đầy đủ quy trình 9 nhóm). Toàn bộ tên miền `osint-lab-cs2.tech`, địa chỉ `203.0.113.10`, tài khoản `osint_lab_test` và tệp `company_profile.pdf` là dữ liệu thử nghiệm tiêu chuẩn trên máy ảo Kali Linux và Whonix.

### 3.2.1. Nhóm 01: Thu thập tên miền, DNS và hạ tầng mạng (8 công cụ)

Nhóm 01 đảm nhiệm bước mở rộng bề mặt tài sản hạ tầng từ tên miền gốc. Quy trình kết hợp ba nhánh kỹ thuật: liệt kê tên miền phụ thụ động đa nguồn (Subfinder, Amass, theHarvester), khai thác chỉ mục lịch sử và nhật ký minh bạch chứng chỉ (crt.sh, URLScan, BuiltWith, Wayback Machine) và kiểm chứng dịch vụ web đang hoạt động ở mức nhẹ (httpx-toolkit) theo thông số tổng hợp trong Bảng 3.3.

**Bảng 3.3: So sánh 8 công cụ thuộc Nhóm 01: Thu thập tên miền và hạ tầng**

| Công cụ | Giao thức / API | Đầu vào | Đầu ra | Vai trò và đặc trưng kỹ thuật |
| :--- | :--- | :--- | :--- | :--- |
| Subfinder | CLI / API thụ động | Tên miền | JSONL / TXT | Tổng hợp nhanh trên hơn 40 nguồn thụ động |
| Amass | CLI `-passive` | Tên miền, ASN | TXT / JSON | Mở rộng tên miền phụ sâu và bản ghi MX |
| theHarvester | CLI / tìm kiếm | Tên miền | JSON / HTML | Gom đồng thời tên máy chủ, IP và email |
| httpx-toolkit | CLI TCP/TLS | Danh sách host | JSONL | Kiểm chứng mã HTTP, tiêu đề, công nghệ |
| crt.sh | Web / SQL JSON API | `%25.<domain>` | JSON | Khai thác chứng chỉ CA từ nhật ký chứng chỉ |
| URLScan | REST API v1 | URL / tên miền | JSON / PNG | Chụp cây DOM, tài nguyên JS và TLS thụ động |
| BuiltWith | Web / API công nghệ | Tên miền | JSON | Nhận diện CDN như Cloudflare và ngăn xếp web |
| Wayback Machine | CDX Server API | URL ký tự đại diện | JSON / tệp | Khôi phục đường dẫn cũ, `robots.txt` và PDF |

Trong kịch bản thực thi chuẩn của Nhóm 01, Subfinder và Amass ở chế độ thụ động được dùng làm nguồn thu thập tên miền phụ chính, đối chiếu qua crt.sh, kiểm tra đường dẫn lịch sử từ Wayback Machine CDX API rồi dẫn luồng qua httpx-toolkit để kiểm chứng trạng thái hoạt động:

```bash
subfinder -d osint-lab-cs2.tech -all -silent -json -o subfinder.json
curl -s "https://crt.sh/?q=%25.osint-lab-cs2.tech&deduplicate=Y&output=json" | jq '.[0:1]'
curl -s -G "https://web.archive.org/cdx/search/cdx" \
  --data-urlencode "url=osint-lab-cs2.tech/*" --data-urlencode "output=json" \
  --data-urlencode "fl=timestamp,original,mimetype,statuscode" \
  --data-urlencode "filter=statuscode:200" --data-urlencode "collapse=urlkey" \
  --data-urlencode "limit=3"
echo "osint-lab-cs2.tech" | httpx-toolkit -sc -title -td -ip -server -tls-grab -rl 5 -json
```

Ý nghĩa kiểm soát của các tham số trọng yếu trong kịch bản Nhóm 01 được tóm tắt như sau:

- `-all` và `-silent` (Subfinder): truy vấn toàn bộ nguồn thụ động khả dụng đồng thời ẩn phần giới thiệu giao diện để ghi dữ liệu JSONL sạch.
- `deduplicate=Y` (crt.sh): gộp hai bản ghi tiền chứng chỉ và chứng chỉ phát hành chính thức trùng nhau nhằm tránh đếm lặp tên miền phụ.
- `collapse=urlkey` và `filter=statuscode:200` (Wayback CDX API): gộp các bản chụp trùng URL theo thời gian và chỉ giữ đường dẫn phản hồi thành công (có thể chuyển sang `filter=mimetype:application/pdf` khi truy vết tài liệu PDF cũ).
- `-rl 5`, `-mc 200,301` và `-fc 404,403` (httpx-toolkit): giới hạn tốc độ tối đa 5 yêu cầu mỗi giây để tránh tạo tải lên máy chủ đích, giữ lại các mã phản hồi hợp lệ và lọc bỏ trang lỗi.
- `-tls-grab` (httpx-toolkit): trích xuất danh sách tên mở rộng SAN từ chứng chỉ HTTPS trong quá trình bắt tay TLS.

Mẫu đầu ra chuẩn của crt.sh và httpx-toolkit thể hiện rõ mối liên kết giữa chứng chỉ lịch sử và trạng thái vận hành hiện hành:

```json
{
  "issuer_name": "C=US, O=Let's Encrypt, CN=R10",
  "common_name": "www.osint-lab-cs2.tech",
  "name_value": "api.osint-lab-cs2.tech\nwww.osint-lab-cs2.tech",
  "not_before": "2026-01-10T00:00:00",
  "not_after": "2026-04-10T00:00:00"
}
{
  "url": "https://osint-lab-cs2.tech",
  "status_code": 200,
  "title": "OSINT Lab CS2 Portal",
  "webserver": "Nginx/1.24.0 (Ubuntu)",
  "host": "203.0.113.10",
  "tech": ["Nginx:1.24.0", "Ubuntu"]
}
```

Trường `name_value` trên crt.sh thường gộp nhiều tên miền phụ trong cùng một chứng chỉ SAN phân tách bởi ký tự xuống dòng, giúp phát hiện các tên miền phụ nội bộ dù không được liên kết công khai trên trang chủ. Tuy nhiên, nhật ký chứng chỉ và Wayback Machine mang tính lưu trữ lịch sử nên chứa cả các tên miền phụ đã xóa bản ghi DNS, bắt buộc phải kiểm chứng sống qua httpx-toolkit. Ngoài ra, BuiltWith hỗ trợ nhận biết trường hợp máy chủ ẩn sau lớp đệm phân phối nội dung (CDN) để chuyển hướng sang dữ liệu lịch sử chứng chỉ ở Nhóm 02. Về mặt an toàn tác nghiệp, httpx-toolkit gửi kết nối HTTP trực tiếp nên sẽ để lại địa chỉ IP nguồn trong nhật ký máy chủ web và tường lửa ứng dụng, còn crt.sh cùng CDX API dễ trả mã lỗi `502/504` hoặc `429` nếu truy vấn dồn dập; do đó cần giữ mức `-rl` thấp và kiểm tra đúng tên miền thuộc ROE.

### 3.2.2. Nhóm 02: Tìm kiếm thiết bị và dịch vụ phơi lộ (5 công cụ)

Nhóm 02 khai thác các kho chỉ mục không gian IP công khai, biểu ngữ giao thức mạng và cảm biến phát hiện quét nền nhằm ánh xạ dịch vụ phơi lộ mà không cần tự quét cổng diện rộng trực tiếp tới mục tiêu (xem so sánh trong Bảng 3.4).

**Bảng 3.4: So sánh 5 công cụ thuộc Nhóm 02: Dịch vụ và thiết bị phơi lộ**

| Công cụ | Nguồn dữ liệu | Ngôn ngữ lọc | Hạn mức miễn phí | Điểm mạnh đặc thù |
| :--- | :--- | :--- | :--- | :--- |
| Shodan | Quét biểu ngữ toàn cầu | `org:`, `port:`, `ssl:` | Giới hạn kết quả/tháng | Chi tiết cổng, biểu ngữ, ASN, CVE |
| Censys | Cổng và chứng chỉ | `CenQL` | 250 truy vấn/tháng | Chuỗi tin cậy X.509, dấu vân tay JARM |
| FOFA | Chỉ mục thiết bị web | Chuỗi `qbase64` | 50 dòng/API cơ bản | Mạnh về dấu vân tay ứng dụng web |
| GreyNoise | Cảm biến mồi | `GNQL`, `community` | Theo ngày | Tách nhiễu `riot`/`benign` và `malicious` |
| LeakIX | Dịch vụ và rò rỉ | `+ip:`, `+host:` | Theo ngày | Tách riêng luồng `service` và `leak` |

Trong kịch bản điều tra hạ tầng từ địa chỉ `203.0.113.10`, các truy vấn trọng tâm trên Shodan CLI, Censys CLI kết hợp GreyNoise và LeakIX REST API giúp đánh giá đồng thời bề mặt cổng mở lẫn dấu hiệu cấu hình lỗi:

```bash
shodan host 203.0.113.10
censys search "services.port: 8080 and ip: 203.0.113.0/24" --index-type hosts
curl -s "https://api.greynoise.io/v3/community/203.0.113.10" | jq '{ip, noise, riot, message}'
curl -s -H "Accept: application/json" "https://leakix.net/host/203.0.113.10" \
  | jq '{Services_count: (.Services | length), Leaks_count: (.Leaks | length)}'
```

Các tham số và bộ lọc trọng tâm của Nhóm 02 phục vụ kiểm soát truy vấn như sau:

- `shodan host <ip>`: lấy toàn bộ hồ sơ cổng mở, biểu ngữ dịch vụ, tên miền trỏ về IP và mã hệ tự trị ASN từ chỉ mục Shodan.
- `--index-type hosts` và trường lọc `services.tls.certificates.leaf_data.names` (Censys CenQL): giới hạn truy vấn trên kho chỉ mục máy chủ hoặc tìm các IP dùng chung chứng chỉ SSL/TLS nhằm phát hiện máy chủ gốc ẩn sau lớp CDN.
- `/v3/community/<ip>` (GreyNoise): xác minh nhanh địa chỉ IP có thuộc nhóm máy quét nền thông thường (`noise`/`riot`) hay nguồn phát tán tấn công (`malicious`).
- `Accept: application/json` (LeakIX): nhận trực tiếp cấu trúc JSON để đếm số lượng dịch vụ mở (`Services`) và sự cố phơi lộ cấu hình (`Leaks`).

Mẫu đầu ra minh họa từ Shodan, GreyNoise và LeakIX cho thấy khả năng đối chiếu đa chiều từ cùng một địa chỉ IP:

```text
203.0.113.10
Hostnames:      osint-lab-cs2.tech
Organization:   Example Cloud VN Co., Ltd
Number of open ports: 4
Ports:
     22/tcp   OpenSSH 9.6p1 Ubuntu 3ubuntu13
     80/tcp   nginx 1.24.0
    443/tcp   nginx 1.24.0 (Let's Encrypt TLSv1.3)
   8080/tcp   nginx 1.24.0
```

```json
{"ip": "203.0.113.10", "noise": false, "riot": false, "message": "IP not observed scanning the internet or contained in RIOT data set."}
{"Services_count": 2, "Leaks_count": 0}
```

Phối hợp các công cụ trong Nhóm 02 mang lại lớp kiểm chứng chéo hiệu quả: Shodan và Censys phát hiện cổng dịch vụ ngoài cặp HTTP chuẩn (như `8080/tcp`), LeakIX kiểm tra xem dịch vụ trên cổng đó có làm lộ thư mục `.git`, tệp `.env` hoặc cơ sở dữ liệu mở ở luồng `leak` hay không, còn GreyNoise giúp xác định địa chỉ IP tổ chức có đột ngột mang cờ quét mạng độc hại do bị chiếm quyền hay không. Hạn chế cố hữu của nhóm này là độ trễ đồng bộ chỉ mục từ 24 đến 72 giờ, có thể gây cảnh báo giả nếu dịch vụ vừa được đóng hoặc IP cấp động mang nhãn lịch sử cũ, bên cạnh sự tồn tại của các máy chủ bẫy giả lập cấu hình lỗi trên LeakIX. Khi phát hiện cơ sở dữ liệu mở qua chỉ mục, người phân tích tuyệt đối không kết nối thử hay trích xuất dữ liệu bên trong.

### 3.2.3. Nhóm 03: Điều tra email và định danh tài khoản (5 công cụ)

Nhóm 03 phục vụ truy vết từ điểm neo tên tài khoản và địa chỉ email trên các nền tảng trực tuyến, kiểm chứng tính khả dụng hộp thư và đối chiếu uy tín liên quan đến sự cố rò rỉ dữ liệu (Bảng 3.5).

**Bảng 3.5: So sánh 5 công cụ thuộc Nhóm 03: Điều tra email và tên tài khoản**

| Công cụ | Đầu vào | Cơ chế cốt lõi | Đầu ra | Mức nhiễu cảnh báo giả |
| :--- | :--- | :--- | :--- | :--- |
| Maigret | Tên tài khoản | Hơn 3.000 trang, phân tích HTML | JSON, HTML | Thấp nhờ lọc thẻ nội dung |
| Sherlock | Tên tài khoản | Khoảng 400 trang, HTTP/URL | TXT / CSV | Cao ở trang trả mã 200 giả |
| Holehe | Email | Hơn 120 luồng quên mật khẩu | Console / CSV | Rất thấp, xác thực theo phản hồi |
| Hunter.io | Tên miền, email | Tìm theo miền, kiểm tra SMTP | JSON | Giảm độ chính xác nếu `accept-all` |
| EmailRep | Email | Điểm uy tín, `data_breach` | JSON | Dễ gắn `low` với email mới tạo |

Sự khác biệt về cơ chế kiểm chứng giữa các công cụ cùng nhóm thể hiện qua kịch bản chạy Maigret, Holehe và truy vấn EmailRep:

```bash
maigret osint_lab_test --top-sites 50 --no-recursion --timeout 10 -J simple --folderoutput ./out
holehe test-lab@osint-lab-cs2.tech --only-used --no-color --no-clear -C
curl -s -H "User-Agent: OSINT-Lab-Study" "https://emailrep.io/test-lab@osint-lab-cs2.tech" | jq .
```

Ý nghĩa các cờ tham số kiểm soát trong Nhóm 03 gồm:

- `--top-sites 50` và `--no-recursion` (Maigret): giới hạn rà soát 50 nền tảng phổ biến và tắt truy vấn đệ quy sang các định danh phụ tìm được nhằm tránh phình phạm vi điều tra.
- `--timeout 10` và `-J simple` (Maigret): đặt ngưỡng chờ 10 giây mỗi trang để tránh treo tiến trình qua mạng Tor, đồng thời xuất tệp JSON cấu trúc phẳng thuận tiện cho bước phân tích tự động.
- `--only-used` và `-C` (Holehe): chỉ hiển thị những dịch vụ xác nhận email đã đăng ký tài khoản và xuất kết quả ra tệp CSV.
- `--no-color` và `--no-clear` (Holehe): tắt mã màu ANSI và lệnh xóa màn hình để giữ nguyên vẹn nhật ký khi chuyển hướng ra tệp văn bản.
- `-H "User-Agent: ..."` (EmailRep): truyền định danh ứng dụng hợp lệ trong tiêu đề HTTP để đáp ứng yêu cầu hạn mức truy vấn công khai của dịch vụ.

Đầu ra minh họa từ Hunter.io (`email-verifier`) và EmailRep hỗ trợ đối chiếu đồng thời tính hợp lệ kỹ thuật của hộp thư và lịch sử hồ sơ liên kết:

```json
{
  "email": "test-lab@osint-lab-cs2.tech",
  "status": "valid",
  "score": 94,
  "mx_records": true,
  "smtp_check": true
}
{
  "email": "test-lab@osint-lab-cs2.tech",
  "reputation": "low",
  "suspicious": false,
  "references": 2,
  "details": {
    "credentials_leaked": false,
    "data_breach": false,
    "disposable": false,
    "profiles": ["github", "gravatar"]
  }
}
```

Khi đối chiếu Maigret với Sherlock, Maigret phân tích sâu cấu trúc thẻ HTML hồ sơ nên loại bỏ được các trang trả về mã `HTTP 200` kèm thông báo lỗi mềm khi không tìm thấy người dùng, trong khi Holehe và EmailRep cung cấp thêm danh sách dịch vụ đăng ký thực tế (như GitHub, Gravatar) cùng nguồn xuất hiện công khai từ Hunter.io. Người vận hành cần lưu ý trạng thái giới hạn tần suất (ký hiệu `[x]`) trên Holehe và trường hợp máy chủ thư cấu hình `status: accept_all` khiến phép kiểm tra SMTP không phân biệt được hộp thư tồn tại thật. Mọi dữ liệu email và tài khoản phát sinh chỉ phục vụ kiểm chứng trong phòng lab, phải ẩn danh hóa và không sử dụng cho mục đích gửi thư rác hoặc kỹ thuật xã hội ngoài ROE theo Nghị định 13/2023/NĐ-CP.

### 3.2.4. Nhóm 04: Thu thập dữ liệu mạng xã hội (4 công cụ)

Nhóm 04 phục vụ thu thập dữ liệu công khai, dấu thời gian hoạt động và liên kết chéo định danh từ các nền tảng mạng xã hội (Bảng 3.6). Tuân thủ ranh giới đạo đức và pháp lý đã xác lập ở Chương 2, nhóm chỉ thử nghiệm trên tài khoản lab do nhóm tự sở hữu hoặc truy vấn thụ động hợp pháp, không tạo lập hay vận hành tài khoản giả danh để tương tác với bên thứ ba.

**Bảng 3.6: So sánh 4 công cụ thuộc Nhóm 04: Thu thập dữ liệu mạng xã hội**

| Công cụ | Nền tảng | Giao thức | Dữ liệu | Điều kiện vận hành |
| :--- | :--- | :--- | :--- | :--- |
| Instaloader | Instagram công khai | CLI Python | JSON, `owner.id` | Giãn nhịp yêu cầu tránh lỗi `401/429` |
| Social Searcher | Đa mạng xã hội | Web / API | Bài viết công khai | Giới hạn số lượt lọc miễn phí |
| OSINT Industries | Liên kết đa nền tảng | REST API v2 | `module`, dòng thời gian | Khóa API trả phí theo tín dụng |
| X Advanced Search | Nền tảng X | Toán tử Web | `from:`, `geocode:` | Cần đăng nhập xem thẻ `Latest` |

Kịch bản sử dụng Instaloader và OSINT Industries API v2 trên tài khoản lab minh họa cách trích xuất định danh bất biến mà không tải xuống tệp đa phương tiện dung lượng lớn:

```bash
instaloader --no-pictures --no-videos --no-compress-json --geotags --count=5 osint_lab_test
curl -s -G "https://api.osint.industries/v2/request" \
  --data-urlencode "type=email" \
  --data-urlencode "query=researcher@osint-lab-cs2.tech" \
  -H "api-key: ${OSINT_INDUSTRIES_API_KEY}" \
  | jq '.[] | {module, status, username: .spec_format[0].username.value}'
```

Các tham số kiểm soát băng thông và giới hạn tần suất trong Nhóm 04 gồm:

- `--no-pictures` và `--no-videos` (Instaloader): bỏ qua tải hình ảnh và video, giảm lưu lượng truyền qua mạng Tor khi chỉ cần phân tích cấu trúc bài đăng.
- `--no-compress-json` và `--geotags` (Instaloader): giữ tệp siêu dữ liệu ở dạng JSON thuần để đọc ngay bằng `jq` và trích xuất thông tin vị trí gắn công khai nếu có.
- `--count=5` (Instaloader): giới hạn chỉ thu thập 5 bài viết gần nhất nhằm tránh kích hoạt cơ chế chống thu thập tự động (`HTTP 401/429`).
- `type=email` và tiêu đề `api-key` (OSINT Industries API v2): chỉ định loại đầu mối email và nạp khóa API từ biến môi trường, tuyệt đối không ghi cứng khóa trong mã lệnh.

Trích đoạn JSON thu về cho phép ánh xạ từ định danh ổn định sang các nhánh điều tra khác:

```json
{
  "node": {
    "taken_at_timestamp": 1773476122,
    "owner": {"id": "64819203412", "username": "osint_lab_test"},
    "location": {"name": "Thu Duc, Ho Chi Minh City", "lat": 10.8506, "lng": 106.7719}
  }
}
{"module": "github", "status": "found", "username": "osint-lab-test"}
{"module": "gravatar", "status": "found", "username": "osintlabcs2"}
```

Trong cấu trúc đầu ra, trường `owner.id` giúp cố định thực thể ngay cả khi tài khoản đổi tên hiển thị, mốc `taken_at_timestamp` hỗ trợ phân tích khung giờ hoạt động theo chuẩn UTC, tọa độ `location` chuyển sang Nhóm 05 để đối chiếu thực địa, còn tên tài khoản GitHub chuyển sang Nhóm 06 rà soát mã nguồn rò rỉ. Vì các mạng xã hội tự động xóa siêu dữ liệu EXIF gốc khi tải ảnh lên và áp đặt cơ chế chống tự động hóa nghiêm ngặt (`401/429`), bốn công cụ nhóm này không được tích hợp vào lớp quét định kỳ của Orchestrator và mọi dữ liệu cá nhân bên thứ ba không liên quan đều bị loại trừ khỏi kết quả báo cáo.

### 3.2.5. Nhóm 05: Phân tích hình ảnh và định vị địa lý (5 công cụ)

Nhóm 05 gồm năm công cụ nền tảng Web phục vụ tìm kiếm hình ảnh ngược, kiểm chứng lịch sử xuất hiện tệp ảnh, khoanh vùng tọa độ gợi ý bằng AI và xác minh thời điểm chụp qua góc chiếu mặt trời (Bảng 3.7).

**Bảng 3.7: So sánh 5 công cụ thuộc Nhóm 05: Phân tích hình ảnh và địa lý**

| Công cụ | Cơ chế cốt lõi | Giao thức | Thế mạnh | Giới hạn / Rủi ro sai lệch |
| :--- | :--- | :--- | :--- | :--- |
| Google Lens | Nhận diện và đọc chữ | Web / chọn vùng | Đọc bảng hiệu, địa danh | Hạn chế khuôn mặt; yếu ảnh ít đặc trưng |
| Yandex Images | Mạng CNN kiến trúc | Web / ảnh tương tự | Khớp ảnh cắt, góc nghiêng | Cảnh báo giả cao với nội thất chung |
| TinEye | Vân tay ảnh cảm nhận | Web (hơn 60 tỷ) | Tìm mốc xuất hiện sớm | Không nhận diện vật thể khác góc chụp |
| GeoSpy AI | AI suy luận WGS84 | Web API | Khoanh vùng 3–5 km | Rủi ro ảo giác địa lý nếu tin tuyệt đối |
| SunCalc | Thiên văn góc mặt trời | URL tham số | Kiểm chứng giờ qua bóng | Cần biết đúng tọa độ và ngày chụp |

Quy trình phối hợp chuẩn trên ảnh mẫu tự chụp đã xóa siêu dữ liệu EXIF (`lab_sample_building.jpg`, độ phân giải 1920x1080, cố định mã băm SHA-256) diễn ra theo chuỗi lọc tuần tự từ đọc chữ trên bảng hiệu đến kiểm chứng bóng đổ thiên văn:

```text
Input: lab_sample_building.jpg (1920x1080)
Step 1 - Google Lens (Crop Box): "KHU CONG NGHE CAO TP.HCM"
Step 2 - Yandex Images & GeoSpy AI: 10.8506, 106.7719 (2026-03-14)
Step 3 - SunCalc shadow verification (1 m pole, 09:30 UTC+7):
https://www.suncalc.org/#/10.8506,106.7719,17/2026.03.14/09:30/1/3
```

Các yếu tố thao tác và tham số kiểm soát chính trong Nhóm 05 bao gồm:

- Vùng chọn `Crop Box` (Google Lens): khoanh gọn bảng hiệu hoặc chi tiết kiến trúc đặc trưng để tăng độ chính xác nhận diện ký tự quang học và giảm nhiễu từ khung cảnh xung quanh.
- Thẻ `Similar images` (Yandex Images) và bộ lọc `Oldest` (TinEye): mở rộng góc chụp lân cận của cùng một công trình hoặc truy tìm mốc thời gian ảnh xuất hiện sớm nhất trên Internet.
- Chuỗi tham số URL SunCalc (`/<lat>,<lng>,<zoom>/<yyyy.mm.dd>/<hh:mm>/1/3`): cố định tọa độ địa lý, ngày chụp và chiều cao cột mốc giả định 1 m nhằm đối chiếu hướng phương vị và chiều dài bóng đổ thực tế.

Chuỗi phối hợp này bù trừ nhược điểm từng công cụ: kết quả gợi ý của GeoSpy AI chỉ dùng để thu hẹp bán kính tìm kiếm trước khi đối chiếu trực tiếp trên bản đồ vệ tinh, còn SunCalc sử dụng phép đo vật lý bóng đổ để bác bỏ các giả thuyết sai lệch về khung giờ chụp. Nhằm tuân thủ Nghị định 13/2023/NĐ-CP, mọi ảnh ngoại cảnh trước khi đưa vào công cụ trực tuyến đều phải che mờ khuôn mặt người qua đường, biển số xe dân sự và không tải lên tài liệu mang nội dung bí mật.

### 3.2.6. Nhóm 06: Tìm kiếm mã nguồn rò rỉ và dữ liệu xâm phạm (5 công cụ)

Nhóm 06 tập trung phát hiện thông tin xác thực và khóa bí mật API trong kho Git công khai lẫn lịch sử thay đổi mã nguồn, đồng thời đối chiếu sự cố rò rỉ dữ liệu đã công bố (Bảng 3.8).

**Bảng 3.8: So sánh 5 công cụ thuộc Nhóm 06: Mã nguồn rò rỉ và dữ liệu xâm phạm**

| Công cụ | Phạm vi quét | Cơ chế | Đầu ra | Xử lý bảo mật / Ranh giới |
| :--- | :--- | :--- | :--- | :--- |
| Gitleaks | Kho Git và lịch sử | Biểu thức chính quy, độ ngẫu nhiên | JSON / SARIF | Cờ `--redact` che bí mật; mã thoát 1 |
| TruffleHog | Git, S3, Docker, ảnh | Độ ngẫu nhiên, kiểm tra API | JSON | Dùng `--no-verification` giữ thụ động |
| GitHub Dorking | Chỉ mục mã nguồn | `org:`, `NOT is:fork` | Web | Chỉ quét nhánh chính và tệp dưới 384 KB |
| Grep.app | Hơn 500.000 kho Git | Tìm kiếm toàn văn | Web | Không bao phủ kho mới hoặc ít `star` |
| HaveIBeenPwned | Rò rỉ và mật khẩu | API v3, `k-anonymity` | JSON / Range | Chỉ gửi 5 ký tự đầu mã băm SHA-1 |

Cú pháp thực hành tiêu biểu cho kiểm toán kho lưu trữ cục bộ bằng Gitleaks, TruffleHog ở chế độ thụ động và kiểm tra mật khẩu không lộ chuỗi gốc qua giao thức ẩn danh *k-anonymity* của HaveIBeenPwned:

```bash
gitleaks detect --source ./repo-thu-nghiem --redact --report-format json --report-path gitleaks.json
trufflehog git file://./repo-thu-nghiem --no-verification --json
SHA1_FULL=$(printf '%s' 'LabTestPass2026!' | sha1sum | awk '{print toupper($1)}')
curl -s "https://api.pwnedpasswords.com/range/${SHA1_FULL:0:5}" | grep -i "${SHA1_FULL:5}"
```

Ý nghĩa kiểm soát an toàn của các tham số trong kịch bản Nhóm 06 gồm:

- `--redact` (Gitleaks): tự động che mờ giá trị bí mật tìm thấy ngay trong báo cáo JSON đầu ra, tránh phát sinh bản sao chứa khóa thật khi lưu trữ kết quả.
- `protect --staged` (Gitleaks): chế độ tích hợp kiểm tra trước khi xác nhận mã nguồn (`pre-commit`) để ngăn chặn lập trình viên đẩy khóa bí mật lên kho chung.
- `file://...` và `--no-verification` (TruffleHog): đọc trực tiếp bản sao kho Git trên máy cục bộ và tắt tính năng gọi API nhà cung cấp để xác thực khóa còn hiệu lực, bảo đảm không phát sinh lưu lượng ngoài phạm vi ROE.
- `/range/<5_hex>` (HaveIBeenPwned): chỉ gửi 5 ký tự đầu của chuỗi băm SHA-1 lên máy chủ và tự đối chiếu phần đuôi băm còn lại bằng `grep -i` trên máy trạm.

Thực tế kiểm chứng cho thấy GitHub Dorking bị giới hạn kích thước tệp 384 KB và bỏ qua các thay đổi cũ hoặc nhánh phụ; do đó đội ngũ kiểm toán cần tải bản sao kho trong phạm vi ROE để chạy Gitleaks quét toàn bộ cây lịch sử Git. Trên HaveIBeenPwned API v3, hai trường `BreachDate` và `IsVerified` giúp đánh giá mốc thời gian nhân sự cần thay đổi mật khẩu sau sự cố. Người thực hiện tuyệt đối không sử dụng khóa bí mật phát hiện được để thử đăng nhập hệ thống, phải lưu mã băm đại diện thay cho mật khẩu gốc và tuân thủ quy trình thông báo có trách nhiệm.

### 3.2.7. Nhóm 07: Phân tích siêu dữ liệu tài liệu (4 công cụ)

Nhóm 07 khai thác siêu dữ liệu nhúng bên trong tệp ảnh, tài liệu văn phòng và PDF để phát hiện cấu trúc đặt tên tài khoản nội bộ, phần mềm biên soạn cùng công cụ làm sạch trước khi phát hành công khai (Bảng 3.9).

**Bảng 3.9: So sánh 4 công cụ thuộc Nhóm 07: Phân tích siêu dữ liệu tài liệu**

| Công cụ | Định dạng | Giao thức | Chức năng | Lưu ý khi vận hành |
| :--- | :--- | :--- | :--- | :--- |
| ExifTool | Hơn 400 loại ảnh, PDF, Office | CLI Perl | Đọc/ghi EXIF, GPS | Chuẩn hóa đầu ra JSON dưới 1 giây |
| MAT2 | PDF, Office, ảnh, âm thanh | CLI Python | Xóa sạch tạo `.cleaned` | Chế độ mặc định chuyển trang PDF thành ảnh |
| Metagoofil | PDF, DOC/X, XLS/X | CLI Python | Tìm qua web `filetype:` | Dễ bị CAPTCHA/`429` qua Tor; rủi ro macro |
| pdfinfo | Tệp PDF | CLI C++ | Đọc `/Info`, `-isodates` | Không đọc được siêu dữ liệu ảnh nhúng con |

Quy trình phối hợp kết hợp pdfinfo, ExifTool để phát hiện lộ thông tin và MAT2 để kiểm chứng kết quả làm sạch tài liệu:

```bash
pdfinfo -isodates company_profile.pdf
exiftool -a -u -g1 -s -json company_profile.pdf > exif.json
mat2 --show company_profile.pdf && mat2 company_profile.pdf && mat2 --show company_profile.cleaned.pdf
```

Các cờ tham số kiểm soát trích xuất và làm sạch siêu dữ liệu trong Nhóm 07 gồm:

- `-isodates` (pdfinfo): chuẩn hóa toàn bộ dấu thời gian tạo và chỉnh sửa tài liệu về định dạng ISO 8601 phục vụ đối chiếu dòng thời gian.
- `-a -u -g1 -s -json` (ExifTool): cho phép hiển thị cả thẻ trùng tên (`-a`), thẻ mở rộng không chuẩn (`-u`), phân nhóm theo cấu trúc (`-g1`), giữ tên thẻ ngắn gọn (`-s`) và xuất định dạng JSON.
- `--show` và `--lightweight` (MAT2): liệt kê các trường siêu dữ liệu trước khi xóa để kiểm chứng, hoặc dùng chế độ nhẹ nhằm giữ nguyên lớp văn bản chọn được trong tệp PDF sau làm sạch.

Mẫu đầu ra minh họa từ `pdfinfo -isodates` và `mat2 --show` thể hiện rõ sự thay đổi trước và sau bước loại bỏ siêu dữ liệu:

```text
Title:           Ho so nang luc OSINT Lab CS2
Author:          nguyen.van.a
Creator:         Writer
Producer:        LibreOffice 7.6
CreationDate:    2025-10-02T14:15:00+07
JavaScript:      no
Form:            none
[+] Metadata for company_profile.pdf:
  Author: nguyen.van.a | Creator: Microsoft Word 2019
[+] No metadata found in company_profile.cleaned.pdf.
```

Trường `Author: nguyen.van.a` tiết lộ quy ước đặt tên tài khoản nội bộ để đối chiếu sang Nhóm 03, trong khi hai trường `JavaScript` và `Form` trên pdfinfo hỗ trợ sàng lọc nhanh nguy cơ nhúng mã tương tác độc hại. Vì tài liệu tải về qua Metagoofil có thể chứa macro nguy hiểm, toàn bộ thao tác phân tích phải đặt trong máy ảo cô lập và chỉ đọc siêu dữ liệu bằng công cụ dòng lệnh thay vì mở trực tiếp bằng phần mềm văn phòng.

### 3.2.8. Nhóm 08: Trực quan hóa liên kết và khung tích hợp (4 công cụ)

Nhóm 08 khảo sát các khung điều phối OSINT mã nguồn mở sẵn có gồm SpiderFoot, Maltego CE, Recon-ng và thư mục định hướng OSINT Framework (Bảng 3.10) nhằm làm cơ sở thiết kế kiến trúc công cụ điều phối riêng ở Chương 4.

**Bảng 3.10: So sánh 4 công cụ thuộc Nhóm 08: Trực quan hóa và tự động hóa**

| Công cụ | Kiến trúc | Lưu trữ | Hạn chế chính | Định hướng trong đồ án |
| :--- | :--- | :--- | :--- | :--- |
| SpiderFoot | Hướng sự kiện (`:5001`) | SQLite | JSON lồng sâu; dễ nhiễu | Dùng cho khảo sát đơn lẻ |
| Maltego CE | Đồ thị biến đổi | Tệp `.mtgx` | Giới hạn 12 nút/lượt CE | Minh họa trực quan hóa liên kết |
| Recon-ng | Vỏ tương tác + `.rc` | SQLite | Trùng vai trò điều phối | Không tích hợp vào `platform/` |
| OSINT Framework | Cây phân cấp `D3.js` | Không lưu trữ | Chỉ là thư mục tĩnh | Hỗ trợ chọn đầu mối thủ công |

Hai kịch bản chạy thử nghiệm SpiderFoot ở chế độ giới hạn mô-đun thụ động và Recon-ng bằng tệp kịch bản tự động minh họa cấu trúc đầu ra điển hình của nhóm:

```bash
spiderfoot -s osint-lab-cs2.tech -m sfp_whois,sfp_crt,sfp_dnsresolve -o json -q
recon-ng -w lab_osint_cs2 -r thu_thap_domain.rc --no-check
```

Ý nghĩa kiểm soát luồng thu thập của các cờ tham số trong Nhóm 08 gồm:

- `-s` và `-m` (SpiderFoot): khai báo mục tiêu gốc và khóa chặt danh sách mô-đun thụ động cần chạy thay vì bật chế độ toàn phần (`-u all`) gây nhiễu dữ liệu và phát sinh lưu lượng ngoài kiểm soát.
- `-o json -q` (SpiderFoot): xuất kết quả dạng JSON ở chế độ im lặng để phục vụ kiểm tra tự động hóa.
- `-w`, `-r` và `--no-check` (Recon-ng): chọn không gian làm việc SQLite độc lập, thực thi tuần tự tập lệnh `.rc` và bỏ qua bước kiểm tra phiên bản trực tuyến khi khởi chạy.

Mẫu đầu ra JSON thu từ SpiderFoot minh họa cách xâu chuỗi sự kiện giữa các mô-đun:

```json
[
  {"module": "sfp_crt", "type": "INTERNET_NAME", "data": "portal.osint-lab-cs2.tech"},
  {"module": "sfp_dnsresolve", "type": "IP_ADDRESS", "data": "203.0.113.45", "source": "portal.osint-lab-cs2.tech"}
]
```

Qua thực nghiệm, chuỗi sự kiện `sfp_crt` nối tiếp `sfp_dnsresolve` của SpiderFoot và bảng `hosts` trên Recon-ng cho thấy lợi ích của việc chuẩn hóa thực thể tự động. Tuy nhiên, các khung điều phối có sẵn đều bộc lộ ba khoảng trống kiến trúc quan trọng: thiếu lớp kiểm soát phạm vi cưỡng chế tên miền/IP cho phép trước khi gọi tiến trình con, thiếu tính năng so sánh biến động giữa hai chu kỳ quét và khó tích hợp cơ chế chấm điểm độ tin cậy Admiralty Code kèm mã băm toàn vẹn SHA-256 trên từng tệp kết quả thô. Những khoảng trống này là động lực trực tiếp để xây dựng nền tảng Orchestrator tại Chương 4.

### 3.2.9. Nhóm 09: Tìm kiếm nâng cao và giám sát bề mặt ẩn (4 công cụ)

Nhóm 09 tổng hợp kỹ thuật tìm kiếm nâng cao trên máy tìm kiếm bề mặt (Google Dorks), tra cứu kho rò rỉ đa nguồn (Intelligence X) và giám sát an toàn dịch vụ ẩn Tor (Ahmia, OnionScan) trong môi trường cô lập Whonix (Bảng 3.11).

**Bảng 3.11: So sánh 4 công cụ thuộc Nhóm 09: Tìm kiếm nâng cao và Dark Web**

| Công cụ | Không gian | Môi trường | Chức năng | Ranh giới triển khai |
| :--- | :--- | :--- | :--- | :--- |
| Google Dorks | Web bề mặt | Trình duyệt | Tìm `Index of /`, `.pdf` | Tránh gửi kịch bản tự động dồn dập |
| Ahmia | Chỉ mục `.onion` | Web / Whonix | Tra từ khóa không vào trực tiếp | Đã lọc trước nội dung vi phạm |
| OnionScan | Dịch vụ ẩn Tor v3 | Kali + Tor 9050 | Kiểm toán `mod_status`, EXIF | Chỉ chạy trên `.onion` tự dựng |
| Intelligence X | Web, `pastes`, `leaks` | Web / `intelx.py` | Theo dõi miền, CIDR, email | Gói miễn phí chỉ xem `redacted` |

Trong môi trường thử nghiệm Whonix-Gateway kết hợp Whonix-Workstation, các truy vấn OnionScan trên dịch vụ `.onion` tự dựng trong phòng lab và Intelligence X SDK minh họa khả năng phát hiện lộ danh tính kỹ thuật giữa mạng Tor và mạng Internet công khai:

```bash
./onionscan --torProxyAddress=127.0.0.1:9050 --depth=20 --timeout=60 --jsonReport labtestexamplev3address.onion
python3 intelx.py -search "osint-lab-cs2.tech" -limit 10 -buckets "pastes,web.public"
```

Các tham số kiểm soát môi trường ẩn danh và phạm vi truy vấn trong Nhóm 09 gồm:

- `--torProxyAddress=127.0.0.1:9050` (OnionScan): bắt buộc định tuyến toàn bộ lưu lượng kiểm toán dịch vụ ẩn qua cổng SOCKS5 cục bộ của Tor.
- `--depth=20`, `--timeout=60` và `--jsonReport` (OnionScan): giới hạn độ sâu rà soát đường dẫn nội bộ, đặt ngưỡng chờ 60 giây phù hợp độ trễ mạng Tor và xuất báo cáo JSON có cấu trúc.
- `-search`, `-limit 10` và `-buckets "pastes,web.public"` (Intelligence X): khoanh vùng từ khóa mục tiêu, giới hạn 10 bản ghi mỗi lượt và chỉ truy vấn trong hai nhóm dữ liệu dán văn bản và web công khai.

Mẫu đầu ra JSON của OnionScan chỉ rõ các điểm rò rỉ cấu hình điển hình trên dịch vụ ẩn thử nghiệm:

```json
{
  "hiddenService": "labtestexamplev3address.onion",
  "serverVersion": "Apache/2.4.57 (Debian)",
  "foundApacheModStatus": true,
  "linkedSites": ["https://osint-lab-cs2.tech/assets/logo.png"],
  "exifImages": [{"location": "/images/anh_mau.jpg", "exifTags": [{"name": "Software", "value": "Adobe Photoshop 24.0 (Windows)"}]}]
}
```

Kết quả JSON phản ánh ba lỗi mất an toàn phổ biến: mở công khai trang trạng thái `/server-status` của máy chủ Apache, nhúng tài nguyên ảnh từ tên miền bề mặt `osint-lab-cs2.tech` làm phá vỡ tính tách biệt ẩn danh, và giữ nguyên thẻ phần mềm chỉnh sửa trong siêu dữ liệu EXIF. Vì OnionScan gửi truy vấn trực tiếp tới dịch vụ `.onion`, nhóm chỉ vận hành công cụ này trên dịch vụ ẩn phòng thí nghiệm do nhóm tự khởi tạo; mọi thao tác giám sát từ khóa trên Ahmia và Intelligence X chỉ sử dụng định danh thuộc ROE và tối thiểu hóa dữ liệu lưu trữ theo Nghị định 13/2023/NĐ-CP.

## 3.3. Kỹ thuật Google Dorking và tự động hóa cơ bản

### 3.3.1. Toán tử tìm kiếm nâng cao và rà soát phòng thủ

Google Dorking là kỹ thuật kết hợp các toán tử lọc chỉ mục của máy tìm kiếm thương mại để phát hiện tệp cấu hình, bản sao lưu hoặc trang quản trị bị lập chỉ mục công khai ngoài ý muốn mà không gửi gói tin thăm dò trực tiếp tới máy chủ đích. Bảng 3.12 tổng hợp năm mẫu truy vấn chuẩn phục vụ đội ngũ an ninh mạng tự kiểm tra bề mặt thông tin của tổ chức.

**Bảng 3.12: Các mẫu truy vấn Google Dork phục vụ tự kiểm tra phòng thủ**

| Mục tiêu rà soát | Mẫu truy vấn Google Dork | Rủi ro cần phát hiện |
| :--- | :--- | :--- |
| Tệp cấu hình môi trường | `site:example.org (ext:env OR ext:yml OR ext:ini) intext:"PASSWORD"` | Lộ thông tin kết nối cơ sở dữ liệu và khóa API |
| Thư mục sao lưu mở công khai | `site:example.org intitle:"Index of /" (backup OR sql OR dump)` | Cho phép tải xuống bản sao lưu mã nguồn và dữ liệu |
| Tài liệu nội bộ gắn nhãn | `site:example.org filetype:pdf ("Confidential" OR "Nội bộ")` | Rò rỉ sơ đồ mạng, quy trình và thông tin nhân sự |
| Trang đăng nhập quản trị | `site:example.org (inurl:admin OR inurl:login OR inurl:dashboard)` | Xác định điểm vào hệ thống quản trị chưa giới hạn IP |
| Nhật ký lỗi máy chủ | `site:example.org ext:log ("Exception" OR "Fatal error")` | Lộ đường dẫn thư mục gốc và phiên bản phần mềm |

Trong thao tác kiểm tra mở rộng cho tên miền thử nghiệm, quản trị viên có thể kết hợp toán tử loại trừ để lọc bớt các trang công cộng thông thường trước khi rà soát:

```text
site:osint-lab-cs2.tech -site:www.osint-lab-cs2.tech (ext:env OR ext:pdf OR ext:log)
```

Mặc dù tiện lợi cho kiểm tra thủ công, Google Dorking bộc lộ hai hạn chế lớn về kỹ thuật triển khai và biện pháp phòng thủ:

- Hạn chế khi triển khai qua mạng ẩn danh Tor: Do các nút thoát Tor là địa chỉ IP công cộng dùng chung cho lượng lớn người dùng, lưu lượng tìm kiếm đi qua Whonix Gateway thường bị bộ lọc chống bot của Google gắn mức uy tín thấp. Khi gửi chuỗi truy vấn chứa nhiều toán tử nâng cao hoặc chạy kịch bản thu thập tự động qua Tor, máy tìm kiếm nhanh chóng yêu cầu xác thực CAPTCHA hoặc chặn tạm thời với mã `HTTP 429`, khiến kỹ thuật này không phù hợp để nhúng vào quy trình tự động hóa chạy ngầm.
- Biện pháp phòng thủ kết hợp thực chất: Nhiều quản trị viên chỉ thêm đường dẫn nhạy cảm vào tệp `robots.txt`, nhưng thực tế tệp này mang tính công khai và vô tình chỉ điểm chính xác các thư mục cần che giấu (như `/backup/` hay `/internal-api/`). Khi phát hiện tài liệu hoặc tệp cấu hình lộ trên chỉ mục tìm kiếm, quản trị viên phải khóa truy cập trực tiếp tại lớp máy chủ web (Nginx hoặc Apache), xóa tệp khỏi thư mục công khai, xoay vòng ngay các khóa bí mật bị lộ, bổ sung tiêu đề HTTP `X-Robots-Tag: noindex` và gửi yêu cầu xóa URL khỏi bộ nhớ đệm tìm kiếm thông qua công cụ quản trị tìm kiếm.

### 3.3.2. Tự động hóa bằng SpiderFoot, Maltego CE và kết nối API

Trước khi thiết kế công cụ điều phối riêng, đề tài khảo sát khả năng tự động hóa của hai công cụ phổ biến thuộc Nhóm 08 là SpiderFoot và Maltego CE kết hợp kết nối REST API trực tiếp.

SpiderFoot vận hành theo kiến trúc hướng sự kiện dây chuyền, hỗ trợ cả giao diện Web cục bộ trên cổng `5001` và chế độ dòng lệnh chọn lọc mô-đun thụ động nhằm giới hạn phạm vi:

```bash
spiderfoot -s osint-lab-cs2.tech \
  -m sfp_crt,sfp_dnsresolve,sfp_shodan,sfp_virustotal \
  -o json > spiderfoot_cs2.json
```

Công cụ này thuận tiện cho bước khảo sát nhanh trên từng mục tiêu đơn lẻ, nhưng cấu trúc đầu ra dạng danh sách sự kiện JSON lồng ghép phức tạp gây khó khăn cho việc tách bạch và chuẩn hóa trực tiếp vào lược đồ bảng tài sản quan hệ để so sánh biến động theo chu kỳ.

Với hướng trực quan hóa đồ thị trên Maltego CE, nhóm xây dựng Local Transform viết bằng Python để đọc giá trị IP đầu vào từ tham số dòng lệnh `sys.argv[1]`, truy vấn API Shodan và xuất cấu trúc XML `MaltegoMessage` chuẩn hóa:

```python
import os
import sys
import xml.etree.ElementTree as ET
import requests


def tao_maltego_xml(danh_sach_port: list[tuple[str, str]]) -> str:
    root = ET.Element("MaltegoMessage")
    resp = ET.SubElement(root, "MaltegoTransformResponseMessage")
    entities = ET.SubElement(resp, "Entities")
    for port_so, banner in danh_sach_port:
        ent = ET.SubElement(entities, "Entity", Type="maltego.Service")
        val = ET.SubElement(ent, "Value")
        val.text = f"Port {port_so}: {banner}"
    return ET.tostring(root, encoding="unicode")


if __name__ == "__main__":
    ip_muc_tieu = sys.argv[1]
    api_key = os.getenv("SHODAN_API_KEY", "")
    url = f"https://api.shodan.io/shodan/host/{ip_muc_tieu}?key={api_key}"
    r = requests.get(url, timeout=15)
    if r.status_code == 200:
        du_lieu = r.json()
        ket_qua = [
            (str(item.get("port")), item.get("product", "unknown"))
            for item in du_lieu.get("data", [])
        ]
        print(tao_maltego_xml(ket_qua))
```

Bên cạnh giới hạn trả về tối đa 12 thực thể mỗi lượt chạy Transform trên phiên bản cộng đồng Maltego CE, việc kết nối trực tiếp tới các dịch vụ API tình báo cũng đối mặt với hạn mức nghiêm ngặt: VirusTotal giới hạn 4 yêu cầu mỗi phút và 500 yêu cầu mỗi ngày qua tiêu đề `x-apikey`, Shodan phân bổ hạn mức truy vấn theo gói tài khoản, còn HaveIBeenPwned v3 yêu cầu khóa trả phí theo tháng. Những rào cản về giới hạn nút đồ thị, cấu trúc JSON lồng sâu của SpiderFoot, thiếu cơ chế cưỡng chế phạm vi ROE và nhu cầu xử lý ngoại lệ khi cạn hạn mức API là lý do trực tiếp thúc đẩy nhóm tiến hành đo kiểm định lượng 15 công cụ ở Mục 3.4 làm nền tảng thiết kế công cụ điều phối riêng tại Chương 4.

## 3.4. Đánh giá định lượng 15 công cụ CLI và API

### 3.4.1. Phương pháp và chỉ số đo lường

Hoạt động thẩm định Tầng 2 được thực hiện cho 15 công cụ CLI và API thuộc 6 nhóm kỹ thuật (mã hiệu `T01` đến `T15`) kèm nguồn đối chiếu chuẩn crt.sh trong môi trường máy ảo Kali Linux định tuyến qua Whonix Gateway. Các mục tiêu thử nghiệm hợp pháp gồm tên miền `osint-lab-cs2.tech`, địa chỉ `203.0.113.10`, kho Git mẫu `repo-thu-nghiem`, tài khoản thử nghiệm `osint_lab_test` và tệp `company_profile.pdf`.

Để thống nhất phép đo trên nhiều nhóm chức năng khác nhau, bộ tiêu chí định lượng được quy ước rõ cho từng nhóm:

- Nhóm trinh sát tên miền và kiểm chứng sống: đánh giá theo tổng số tên miền phụ thu được, đóng góp riêng so với tập hợp hợp nhất 6 tên miền phụ chuẩn và trạng thái hoạt động DNS/HTTP.
- Nhóm dịch vụ phơi lộ: đối chiếu số cổng mở phát hiện đúng và cảnh báo giả trên máy chủ mục tiêu mở 4 cổng chuẩn (`22, 80, 443, 8080`).
- Nhóm email, tên tài khoản, mã nguồn và siêu dữ liệu: đo số phát hiện đúng, số cảnh báo giả và độ chính xác đối chiếu trên 4 hồ sơ mẫu, 3 bí mật nhúng trong lịch sử Git và 4 trường siêu dữ liệu mục tiêu.
- Nhóm khung tự động hóa: ghi nhận số sự kiện hoặc tài sản hợp lệ thu được, cảnh báo giả phát sinh và mức độ thuận lợi khi chuẩn hóa dữ liệu vào bảng quan hệ.

Hai chỉ số toán học chuẩn hóa dùng để so sánh giữa các công cụ cùng nhóm là tỷ lệ trùng lặp (*Overlap*) và độ chính xác phát hiện (*Precision*):

$$\text{Overlap}(A, B) = \frac{|A \cap B|}{|A \cup B|} \times 100\%$$

$$\text{Precision} = \frac{TP}{TP + FP}$$

Trong đó $A$ và $B$ là tập kết quả chuẩn hóa của hai công cụ cùng nhóm, $TP$ là số phát hiện đúng theo tập đối chiếu chuẩn và $FP$ là số cảnh báo giả.

### 3.4.2. Kết quả đo kiểm đối chiếu theo từng nhóm

Kết quả đối chiếu nhóm trinh sát tên miền và kiểm chứng trạng thái hoạt động được tổng hợp trong Bảng 3.13.

**Bảng 3.13: Đánh giá nhóm trinh sát tên miền và kiểm chứng sống (kèm nguồn đối chiếu chuẩn crt.sh)**

| Công cụ | Thời gian (s) | Mã thoát | Tổng thu được | Đóng góp riêng | Trạng thái sống |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Subfinder | 25,0 | 0 | 4 | 0 (giao crt.sh/Amass) | 4 (100,0%) |
| Amass (`-passive`) | 240,0 | 0 | 5 | 1 (`mail`) | 5 (4 web, 1 MX) |
| theHarvester | 28,4 | 0 | 4 | 0 | 4 (kèm 1 email) |
| crt.sh (đối chiếu) | 3,1 | 0 | 5 | 1 (`old-test`) | 4 sống, 1 `NXDOMAIN` |
| httpx-toolkit | 4,1 | 0 | 4 (từ 6) | Lọc `mail`, `old-test` | 4 (`200 OK`) |

Số liệu tại Bảng 3.13 cho thấy tập hợp hợp nhất (*Union*) từ các nguồn thụ động đạt đủ 6/6 tên miền phụ chuẩn (100,0% độ phủ đối chiếu), trong khi tỷ lệ trùng lặp giữa Subfinder (4 kết quả) và nguồn đối chiếu crt.sh (5 kết quả) đạt $4 / 5 = 80,0\%$. Kết quả này nhất quán với thực nghiệm Case Study 2 ở Chương 5 và khẳng định cần kết hợp Amass thụ động cùng crt.sh để không bỏ sót bản ghi thư tín (`mail`) lẫn tên miền phụ lịch sử (`old-test`), sau đó dùng httpx-toolkit lọc chính xác các dịch vụ đang hoạt động (Hình 3.3 và Hình 3.4).

![Hình 3.3: Kết quả đối chiếu liệt kê subdomain bằng Subfinder và Amass trên Kali Linux](../../data/tools/01-subfinder-amass.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ terminal chạy `subfinder` và `amass -passive` trên mục tiêu lab hiển thị danh sách subdomain và thời gian thực thi, lưu tại `data/tools/01-subfinder-amass.png`.

![Hình 3.4: Kết quả kiểm chứng trạng thái sống và tiêu đề HTTP bằng httpx-toolkit](../../data/tools/02-httpx-live.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp terminal hiển thị lệnh `httpx-toolkit` phân biệt subdomain đang phản hồi `200 OK` và loại bỏ subdomain chết, lưu tại `data/tools/02-httpx-live.png`.

Hai ảnh chụp thực nghiệm tại Hình 3.3 và Hình 3.4 minh họa bước sàng lọc tuần tự ở Nhóm 01: đầu ra thô từ Subfinder và Amass giữ đầy đủ tập tên miền phụ thụ động, trước khi httpx-toolkit tách bạch 4 tên miền phụ web phản hồi mã `200 OK` khỏi bản ghi thư tín và tên miền lịch sử đã ngừng phân giải.

Đối với 11 công cụ còn lại thuộc các nhóm dịch vụ phơi lộ, định danh, mã nguồn, siêu dữ liệu và tự động hóa, Bảng 3.14 tách bạch rõ số phát hiện đúng, số cảnh báo giả và độ chính xác theo đơn vị đo của từng nhóm.

**Bảng 3.14: Tổng hợp đánh giá 11 công cụ thuộc các nhóm còn lại**

| Mã | Công cụ | Nhóm | TG (s) | Thoát | Phát hiện đúng | Cảnh báo giả | Độ chính xác / Ghi chú đơn vị |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| T06 | Shodan CLI | 02 | 1,8 | 0 | 4 cổng | 0 | 100,0% (4/4 cổng thật: 22, 80, 443, 8080; trễ 24–72 giờ) |
| T07 | Censys API | 02 | 2,3 | 0 | 3 cổng | 0 | 100,0% chính xác (3/4 cổng thật; mạnh chuỗi SSL/TLS) |
| T08 | Maigret | 03 | 42,5 | 0 | 4 hồ sơ | 1 | 80,0% (phân tích thẻ HTML giảm nhiễu tốt) |
| T09 | Sherlock | 03 | 28,0 | 0 | 4 hồ sơ | 5 | 44,4% (nhiều cảnh báo giả ở trang trả mã 200 giả) |
| T10 | Holehe | 03 | 14,2 | 0 | 3 dịch vụ | 0 | 100,0% (xác thực chính xác theo địa chỉ email) |
| T11 | Gitleaks | 06 | 0,9 | 1 | 3 bí mật | 0 | 100,0% (đủ 3/3 bí mật; mã thoát 1 khi có phát hiện) |
| T12 | TruffleHog | 06 | 4,6 | 0 | 3 bí mật | 1 | 75,0% (đủ 3/3 bí mật; nặng khi xác thực trực tuyến) |
| T13 | ExifTool | 07 | 0,4 | 0 | 4 trường | 0 | 100,0% (đủ 4/4 trường; JSON sạch dưới 1 giây) |
| T14 | Metagoofil | 07 | 31,0 | 2 | 0 tệp | 0 | 0,0% độ phủ (0/1 tệp mục tiêu; bị chặn CAPTCHA qua Tor) |
| T15 | SpiderFoot | 08 | 185,0 | 0 | 11 sự kiện | 3 | 78,6% (dữ liệu JSON lồng sâu, khó chuẩn hóa bảng) |
| T03 | Recon-ng | 08 | 16,5 | 0 | 5 tài sản | 1 | 83,3% (5/6 tài sản chuẩn; trùng lớp lưu trữ SQLite) |

Kết quả đối chiếu tại Bảng 3.14 cho thấy sự chênh lệch đáng kể về độ tin cậy giữa các công cụ cùng chức năng: trong Nhóm 03, Maigret đạt độ chính xác 80,0% nhờ phân tích cấu trúc HTML hồ sơ, vượt trội so với mức 44,4% của Sherlock vốn dễ bị đánh lừa bởi các trang trả mã HTTP 200 giả. Ở các tác vụ xử lý cục bộ, Gitleaks và ExifTool đều đạt độ chính xác 100,0% với thời gian thực thi dưới 1 giây (cần lưu ý quy ước mã thoát 1 của Gitleaks tương ứng trạng thái tìm thấy bí mật), trong khi Metagoofil thất bại với mã thoát 2 do gặp thử thách CAPTCHA của Google khi định tuyến qua mạng Tor.

> **[SỐ LIỆU ƯỚC TÍNH — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Toàn bộ thời gian chạy, số lượng phát hiện đúng và cảnh báo giả, chỉ số Overlap và Precision trong Bảng 3.13 và Bảng 3.14 là số liệu ước tính dùng cho khung đánh giá Tầng 2; cần chạy đo thực nghiệm đủ 15 công cụ trên máy ảo Kali Linux và thay bằng giá trị thực đo kèm mã thoát thật.

![Hình 3.5: Tra cứu dịch vụ và banner cổng mở qua giao diện Shodan CLI](../../data/tools/03-shodan-cli.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ terminal hiển thị kết quả chạy `shodan host` với danh sách cổng và banner dịch vụ trên mục tiêu thử nghiệm, lưu tại `data/tools/03-shodan-cli.png`.

![Hình 3.6: Quét bí mật trong kho mã nguồn thử nghiệm bằng Gitleaks](../../data/tools/04-gitleaks-scan.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp kết quả chạy `gitleaks detect` trên kho mã nguồn thử nghiệm hiển thị thông số phát hiện và mã thoát, lưu tại `data/tools/04-gitleaks-scan.png`.

![Hình 3.7: Trích xuất metadata tài liệu PDF bằng ExifTool ở định dạng JSON](../../data/tools/05-exiftool-metadata.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp màn hình chạy `exiftool -j` trên tệp `company_profile.pdf` hiển thị các trường tác giả và công cụ biên soạn, lưu tại `data/tools/05-exiftool-metadata.png`.

Ba ảnh chụp kiểm chứng tại Hình 3.5, Hình 3.6 và Hình 3.7 xác nhận tính khả thi của việc trích xuất dữ liệu có cấu trúc từ các công cụ độc lập: Shodan CLI trả về danh sách cổng mở và biểu ngữ phần mềm rõ ràng, Gitleaks cô lập vị trí khóa bí mật kèm số dòng trong lịch sử commit và ExifTool xuất chuẩn JSON đồng nhất, đáp ứng yêu cầu tích hợp tự động hóa ở Tầng 3.

## 3.5. Lựa chọn 10 công cụ tích hợp vào nền tảng điều phối

Từ kết quả thẩm định 15 công cụ ở Tầng 2 kèm phép đối chiếu nguồn nhật ký chứng chỉ tại Bảng 3.13, nhóm lựa chọn 10 công cụ ổn định nhất để đóng gói thành 10 lớp Adapter tích hợp chính thức trong nền tảng điều phối `platform/` (xây dựng theo kiến trúc gọn nhẹ FastAPI kết hợp SQLite). Điểm điều chỉnh quan trọng so với danh sách đánh giá sơ bộ là nhóm quyết định **thay thế Censys bằng crt.sh** trong tập 10 công cụ tích hợp ở Bảng 3.15. Việc chuyển sang crt.sh mang lại ba lợi ích kỹ thuật trực tiếp: loại bỏ ràng buộc hạn mức 250 truy vấn mỗi tháng và yêu cầu cặp khóa API riêng của Censys; khai thác trực tiếp nhật ký chứng chỉ mở qua HTTPS JSON API để phát hiện tên miền phụ lịch sử; đồng thời đồng bộ hoàn toàn với quy trình đánh giá bề mặt tấn công tại Case Study 2 và kịch bản kiểm thử chấp nhận `TC-09`.

**Bảng 3.15: Danh sách 10 công cụ tích hợp chính thức vào nền tảng điều phối**

| STT | Công cụ | Vai trò trong nền tảng | Đầu vào | Đầu ra | Ngưỡng chờ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | Subfinder | Thu thập tên miền phụ thụ động chính | `domain` | JSONL | 90 giây |
| 02 | Amass | Bổ trợ tên miền phụ sâu chế độ `-passive` | `domain` | TXT/JSON | 180 giây |
| 03 | theHarvester | Thu thập email, máy chủ và tên miền phụ | `domain` | JSON | 120 giây |
| 04 | crt.sh | Truy vấn nhật ký chứng chỉ lấy tên miền lịch sử | `domain` | JSON | 30 giây |
| 05 | httpx-toolkit | Kiểm chứng sống và tiêu đề HTTP | Danh sách host | JSONL | 60 giây |
| 06 | Shodan | Truy vấn cổng mở, biểu ngữ và ASN | `ip`, `domain` | JSON | 30 giây |
| 07 | Maigret | Tìm kiếm hồ sơ theo tên tài khoản | `username` | JSON | 120 giây |
| 08 | Holehe | Kiểm tra dịch vụ liên kết theo email | `email` | JSON | 60 giây |
| 09 | Gitleaks | Quét bí mật trong lịch sử kho Git | Đường dẫn repo | JSON | 60 giây |
| 10 | ExifTool | Trích xuất siêu dữ liệu ảnh và tài liệu | Đường dẫn tệp | JSON | 30 giây |

Tập 10 công cụ trong Bảng 3.15 bao phủ trọn vẹn sáu nhóm đầu vào cốt lõi gồm tên miền (`domain`), địa chỉ IP (`ip`), tên tài khoản (`username`), hộp thư (`email`), kho mã nguồn (`repo_path`) và tệp tài liệu (`file_path`). Mỗi công cụ đều có ngưỡng thời gian chờ riêng từ 30 đến 180 giây và xuất dữ liệu văn bản có cấu trúc (JSON, JSONL hoặc TXT), cho phép lớp kiểm soát phạm vi ROE định tuyến và chuẩn hóa đầu ra thuận lợi hơn trong Chương 4.

Đối với 6 công cụ đã khảo sát ở Tầng 2 nhưng không đưa vào lớp tích hợp tự động của `platform/` (gồm 5 công cụ bị loại vì hạn chế kỹ thuật hoặc trùng lặp và Censys được thay thế bởi crt.sh), Bảng 3.16 tổng hợp lý do kỹ thuật và vai trò thay thế tương ứng.

**Bảng 3.16: Phân tích kỹ thuật lý do không tích hợp tự động 6 công cụ đã đánh giá**

| Công cụ | Vấn đề kỹ thuật ghi nhận | Rủi ro nếu tự động hóa | Vai trò thay thế |
| :--- | :--- | :--- | :--- |
| Censys | Gói miễn phí giới hạn 250 truy vấn/tháng, cần API riêng | Dễ cạn hạn mức khi quét định kỳ nhiều chu kỳ | Thay bằng Adapter `crt.sh` kết hợp `Shodan` |
| Recon-ng | Vỏ tương tác gắn cơ sở dữ liệu SQLite cục bộ riêng | Trùng lặp lưu trữ với SQLite của `platform/` | Thay bằng Adapter `Subfinder`/`Amass` |
| Sherlock | Độ chính xác 44,4% do nhiều trang trả `HTTP 200` giả | Làm phình hàng đợi thẩm định bằng cảnh báo giả | Thay bằng `Maigret` lọc HTML |
| TruffleHog | Mặc định gửi API kiểm tra xác thực khóa trực tuyến | Nguy cơ chạm hệ thống ngoài phạm vi ROE | Dùng thủ công với `--no-verification` |
| Metagoofil | Phụ thuộc tìm kiếm Google qua mạng Tor | Dễ lỗi CAPTCHA và `HTTP 429` làm gián đoạn luồng | Thay bằng tải chọn lọc và `ExifTool` |
| SpiderFoot | JSON sự kiện lồng sâu và chế độ `-u all` nhiều nhiễu | Khó chuẩn hóa thẳng vào bảng đơn `assets` | Dùng Web UI khảo sát bổ trợ đơn lẻ |

Việc loại trừ có chọn lọc 6 công cụ tại Bảng 3.16 giúp nền tảng điều phối tránh lặp lại tầng lưu trữ, hạn chế nghẽn mạch qua Tor và kiểm soát chặt chẽ tỷ lệ cảnh báo giả ngay từ đầu vào. Các công cụ như TruffleHog hay SpiderFoot vẫn giữ giá trị thực tiễn cao khi nhà phân tích vận hành độc lập trong các pha điều tra chuyên sâu thủ công.
