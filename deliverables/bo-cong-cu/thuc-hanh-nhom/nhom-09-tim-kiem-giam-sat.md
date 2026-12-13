# Nhóm 09: Tìm kiếm nâng cao và giám sát bề mặt mở rộng

Nhóm công cụ này mở rộng khả năng phát hiện tài nguyên công khai và giám sát dấu hiệu rò rỉ thông tin của tổ chức trên cả Surface Web, chỉ mục lưu trữ lịch sử và mạng ẩn danh Tor. Trong quy trình phòng thủ chủ động, các công cụ này hỗ trợ phát hiện sớm trang quản trị lộ ra công cụ tìm kiếm, tệp cấu hình bị lập chỉ mục nhầm, dịch vụ `.onion` phát sinh lỗi cấu hình ẩn danh, cùng dấu hiệu tên miền doanh nghiệp xuất hiện trong các kho lưu trữ công khai để đội ngũ an toàn thông tin kịp thời xử lý.

## 1. Bảng so sánh tổng quan

| Công cụ | Loại nguồn dữ liệu | Giao diện | Nhu cầu khóa API | Trường hợp sử dụng tiêu biểu |
| :--- | :--- | :--- | :--- | :--- |
| Google Dorks | Chỉ mục Surface Web của công cụ tìm kiếm Google | Trình duyệt Web | Không | Phát hiện tài liệu công khai, trang đăng nhập và thư mục lộ chỉ mục |
| Ahmia | Chỉ mục công khai các dịch vụ ẩn `.onion` hợp pháp trên Tor | Surface Web và Tor | Không | Tra cứu từ khóa tên miền, thương hiệu trên chỉ mục dịch vụ ẩn Tor |
| OnionScan | Dịch vụ ẩn `.onion` qua SOCKS5 proxy của mạng Tor | CLI | Không | Kiểm toán rò rỉ cấu hình, `HTTP header` và `SSL/TLS certificate` của dịch vụ ẩn |
| Intelligence X | Kho lưu trữ dữ liệu công khai, paste, bản lưu web, dữ liệu rò rỉ | Web UI và API | Có, gói miễn phí có giới hạn | Giám sát sớm dấu hiệu rò rỉ tên miền, địa chỉ IP và email tổ chức |

## 2. Google Dorks

### 2.1. Giới thiệu và cơ chế hoạt động

Google Dorks, còn gọi là kỹ thuật Google Hacking, sử dụng các toán tử tìm kiếm nâng cao do Google hỗ trợ để lọc chính xác nội dung đã được `crawler` của Google lập chỉ mục công khai. Về bản chất, kỹ thuật này vận hành thụ động dựa trên cơ sở dữ liệu chỉ mục sẵn có của máy tìm kiếm, không gửi lưu lượng quét trực tiếp tới máy chủ mục tiêu. Trong đánh giá an toàn thông tin, Google Dorks giúp rà soát các `subdomain` đã lập chỉ mục, tệp tài liệu công khai như `pdf`, `docx`, `xlsx`, thông báo lỗi ứng dụng và trang quản trị vô tình không chặn thu thập bằng tệp `robots.txt`.

### 2.2. Cài đặt và điều kiện vận hành

Google Dorks không yêu cầu cài đặt phần mềm, hoạt động trực tiếp trên mọi trình duyệt web chuẩn thông qua `https://www.google.com`. Công cụ không cần khóa API cho thao tác thủ công, song Google áp dụng cơ chế chống tự động hóa gồm CAPTCHA và giới hạn tần suất truy vấn khi gửi nhiều câu lệnh phức tạp liên tiếp từ cùng một địa chỉ IP. Khi đánh giá chuyên sâu, nên kết hợp ghi chép có hệ thống các truy vấn đã dùng cùng số lượng kết quả vào nhật ký kiểm thử.

### 2.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu truy vấn cơ bản theo từng tình huống kiểm tra mức độ rò rỉ tài nguyên trên tên miền mục tiêu `osint-lab-cs2.tech`:

```text
# Tìm kiếm các tệp tài liệu PDF và văn phòng đã lập chỉ mục trên tên miền mục tiêu
site:osint-lab-cs2.tech (filetype:pdf OR filetype:docx OR filetype:xlsx)

# Liệt kê các subdomain công khai khác ngoài máy chủ web chính www
site:osint-lab-cs2.tech -site:www.osint-lab-cs2.tech

# Rà soát trang đăng nhập và đường dẫn quản trị không bị chặn lập chỉ mục
site:osint-lab-cs2.tech (inurl:admin OR inurl:login)

# Kiểm tra thư mục máy chủ web đang bật tính năng liệt kê tệp công khai
site:osint-lab-cs2.tech intitle:"index of"
```

| Toán tử truy vấn | Chức năng chính |
| :--- | :--- |
| `site:` | Giới hạn kết quả chỉ trong một tên miền và `subdomain` cụ thể |
| `filetype:` và `ext:` | Lọc kết quả theo phần mở rộng tệp như `pdf`, `docx`, `xlsx`, `txt`, `xml` |
| `inurl:` | Yêu cầu chuỗi từ khóa xuất hiện trong đường dẫn URL |
| `intitle:` | Yêu cầu chuỗi từ khóa xuất hiện trong thẻ tiêu đề trang HTML |
| `intext:` | Tìm chuỗi văn bản xuất hiện trong phần thân nội dung trang web |
| `-` | Toán tử dấu trừ loại trừ từ khóa và `subdomain` không mong muốn như `-www` nhằm giảm nhiễu |

### 2.4. Ví dụ câu lệnh và đầu ra minh họa

Hai truy vấn dưới đây minh họa cách kiểm tra `subdomain` ngoài `www` và tệp PDF đã lập chỉ mục trên tên miền phòng lab `osint-lab-cs2.tech`; khi rà soát định kỳ, người thực hiện thay thế bằng tên miền mục tiêu hợp pháp thuộc phạm vi kiểm thử của nhóm, ghi nhận đúng URL trả về từ trình duyệt và chụp ảnh bằng chứng có hiển thị thời gian.

```text
Query 1: site:osint-lab-cs2.tech -www
Query 2: site:osint-lab-cs2.tech filetype:pdf
```

```text
[Google Dorks Manual Audit Log - osint-lab-cs2.tech]
Query 1: site:osint-lab-cs2.tech -www
  -> Result 1: https://portal.osint-lab-cs2.tech/login (Title: Cong thong tin noi bo)
  -> Result 2: https://docs.osint-lab-cs2.tech/public/ (Title: Tai lieu cong khai)

Query 2: site:osint-lab-cs2.tech filetype:pdf
  -> Result 1: https://osint-lab-cs2.tech/docs/company_profile.pdf (Indexed: 2025-10-05)
```

Hệ thống toán tử nâng cao, bộ mẫu truy vấn rà soát định kỳ và quy trình xử lý chỉ mục của Google Dorks được mở rộng tại [dorking-va-tu-dong-hoa.md](../dorking-va-tu-dong-hoa.md).

### 2.5. Phân tích kết quả

Truy vấn loại trừ `-www` giúp phát hiện nhanh `subdomain` `portal.osint-lab-cs2.tech` chứa trang đăng nhập nội bộ và `docs.osint-lab-cs2.tech` lưu trữ tài liệu. Kết quả từ toán tử `filetype:pdf` cung cấp danh sách tệp PDF công khai để chuyển tiếp sang Nhóm `07` với `ExifTool` và `pdfinfo` trích xuất `metadata`. Nếu phát hiện tiêu đề `Index of /`, quản trị viên cần tắt tính năng `Directory Listing` trên máy chủ web và bổ sung quy tắc kiểm soát truy cập phù hợp.

### 2.6. Hạn chế và lưu ý đạo đức

Chỉ mục của Google không cập nhật tức thời theo thời gian thực và chịu ảnh hưởng bởi cấu hình `robots.txt`, dẫn tới khả năng xuất hiện kết quả cũ đã bị xóa và tạo ra `False Positive`, đồng thời bỏ sót các trang mới chưa được thu thập. Người thực hiện cần tuân thủ ToS của Google bằng cách không dùng kịch bản tự động gửi truy vấn ồ ạt, chỉ áp dụng trên phạm vi tên miền nằm trong ROE, không truy cập vào vùng dữ liệu nhạy cảm nếu vô tình thấy lộ ra công khai mà cần lập tức ghi nhận báo cáo khắc phục theo Nghị định 13/2023/NĐ-CP.

## 3. Ahmia

### 3.1. Giới thiệu và cơ chế hoạt động

Ahmia tại địa chỉ `ahmia.fi` là công cụ tìm kiếm mã nguồn mở chuyên lập chỉ mục các dịch vụ ẩn `.onion` trên mạng Tor với bộ lọc nội dung chặt chẽ nhằm loại bỏ các nội dung vi phạm pháp luật và lạm dụng. Về cơ chế, `crawler` của Ahmia duyệt các dịch vụ `.onion` công khai, kiểm tra danh sách `blacklist` theo mã băm và lập chỉ mục văn bản vào hệ thống Elasticsearch. Trong bối cảnh giám sát OSINT phòng thủ, Ahmia cho phép đội ngũ an toàn thông tin tra cứu tên miền, thương hiệu và chỉ dấu tổ chức trên chỉ mục Tor một cách an toàn mà không cần truy cập trực tiếp vào các trang `.onion` không rõ nguồn gốc.

### 3.2. Cài đặt và điều kiện vận hành

Ahmia hỗ trợ hai phương thức truy cập không cần cài đặt phần mềm và không cần khóa API:
1. Cổng Surface Web tại `https://ahmia.fi/` dùng để tra cứu chỉ mục nhanh.
2. Dịch vụ ẩn chính thức trên Tor Browser trong môi trường máy ảo cô lập `Whonix` gồm `Whonix-Gateway` kết hợp `Whonix-Workstation` để tách biệt địa chỉ IP thật và hệ điều hành máy chủ.

```text
Môi trường khuyến nghị:
Host OS > VirtualBox/KVM > Whonix-Gateway (Tor) > Whonix-Workstation (Tor Browser > ahmia.fi)
```

### 3.3. Cú pháp cơ bản và tham số quan trọng

Ahmia hỗ trợ tìm kiếm cụm từ khóa chính xác, kết hợp toán tử logic, lọc thời gian lập chỉ mục và loại trừ từ khóa nhiễu ngay trên thanh tìm kiếm web:

```text
# Tra cứu khớp chính xác tên miền tổ chức trên chỉ mục dịch vụ ẩn Tor
"osint-lab-cs2.tech"

# Tìm tên miền mục tiêu đồng thời loại bỏ kết quả từ trang gương sao chép
"osint-lab-cs2.tech" -mirror

# Kết hợp tên dự án với từ khóa cấu hình nhạy cảm trên chỉ mục Elasticsearch
"osint-lab-cs2" (backup OR config)

# Tìm kiếm đồng thời tên miền đầy đủ và tên viết tắt tổ chức để phát hiện giả mạo
"osint-lab-cs2.tech" OR "osint-lab-cs2"
```

| Thành phần lọc | Chức năng chính |
| :--- | :--- |
| `"tu_khoa"` | Tìm khớp chính xác cụm từ khóa như tên miền, mã dự án và tên tổ chức |
| `-tu_khoa` | Loại trừ kết quả chứa từ khóa nhiễu phổ biến |
| `OR` | Mở rộng truy vấn cho nhiều biến thể định danh cùng lúc |
| Bộ lọc thời gian `Last Day`, `Last Week`, `Last Month` | Thu hẹp kết quả theo mốc thời gian `crawler` Ahmia ghi nhận gần nhất |
| Nút `Onion address` và `Last seen` | Xem địa chỉ `.onion` gốc và thời điểm dịch vụ còn hoạt động lần cuối |

### 3.4. Ví dụ câu lệnh và đầu ra minh họa

Ví dụ sau minh họa truy vấn giám sát thương hiệu trên cổng Ahmia trong môi trường cô lập `Whonix` đối với từ khóa `"osint-lab-cs2.tech"`; khi vận hành đánh giá, người thực hiện thay bằng tên miền cùng từ khóa định danh hợp pháp thuộc phạm vi kiểm thử của nhóm và lưu lại ảnh chụp màn hình kèm nhật ký tra cứu.

```text
[Ahmia Search Log - Whonix Workstation]
Query: "osint-lab-cs2.tech"
Time Filter: Last Month
Results Found: 1

Result #1:
  Title: OSINT Lab CS2 - Test Onion Mirror Documentation
  Onion URL: labtestexamplev3address56charsaaaaaaaaaaaaaaaaaaaaaaaaaa.onion/status
  Snippet: "Authorized lab hidden service mirror for osint-lab-cs2.tech monitoring test..."
  Last Seen: 2025-11-18
```

### 3.5. Phân tích kết quả

Trường `Last Seen` cho biết dịch vụ `.onion` vẫn còn phản hồi trong khung thời gian gần đây, giúp phân biệt giữa dịch vụ đang hoạt động và liên kết cũ đã ngừng vận hành. Trường `Snippet` cho phép đánh giá sơ bộ ngữ cảnh đề cập tới `osint-lab-cs2.tech` nhằm phân biệt trang thử nghiệm chính thức với dấu hiệu giả mạo thương hiệu mà chưa cần mở trực tiếp trang đích. Nếu cần kiểm toán kỹ thuật sâu hơn đối với dịch vụ `.onion` thuộc sở hữu hợp pháp của phòng thí nghiệm, địa chỉ `.onion` này sẽ được chuyển tiếp sang công cụ OnionScan.

### 3.6. Hạn chế và lưu ý đạo đức

Ahmia chỉ lập chỉ mục một phần rất nhỏ mạng Tor công khai và không thể tiếp cận các diễn đàn đóng yêu cầu xác thực, do đó kết quả bằng 0 không đồng nghĩa tổ chức an toàn trước nguy cơ rò rỉ dữ liệu. Mọi thao tác liên quan tới mạng Tor phải thực hiện trong môi trường cô lập `Whonix`, thiết lập bảo mật mức `Safest` trên Tor Browser để tắt JavaScript, không tải tệp tin lạ, tuân thủ nghiêm quy tắc ROE và các quy định pháp luật hiện hành cùng Nghị định 13/2023/NĐ-CP khi ghi nhận bằng chứng.

## 4. OnionScan

### 4.1. Giới thiệu và cơ chế hoạt động

OnionScan là công cụ mã nguồn mở viết bằng ngôn ngữ Go do Sarah Jamie Lewis phát triển, chuyên kiểm toán cấu hình an toàn và phát hiện lỗi rò rỉ thông tin vận hành `OPSEC` của các dịch vụ ẩn `.onion`. Cơ chế hoạt động của OnionScan là gửi các yêu cầu kiểm tra qua cổng SOCKS5 proxy `127.0.0.1:9050` của tiến trình Tor cục bộ tới dịch vụ `.onion` mục tiêu nhằm phân tích `HTTP header` như `Server` và `X-Powered-By`, trạng thái trang `/server-status` của Apache, khóa công khai SSH, `SSL/TLS certificate`, liên kết trỏ ra Clearnet và `metadata` ảnh nhúng. Công cụ hỗ trợ quản trị viên tự kiểm toán dịch vụ `.onion` do đơn vị vận hành để vá các lỗ hổng rò rỉ định danh hạ tầng.

### 4.2. Cài đặt và điều kiện vận hành

OnionScan chạy trên Linux trong máy ảo `Whonix-Workstation` kết nối qua `Whonix-Gateway` và yêu cầu môi trường Go để biên dịch từ mã nguồn cùng tiến trình Tor đang lắng nghe tại cổng SOCKS5 `9050` trên Kali và `9150` trên Tor Browser. Công cụ không cần khóa API.

```bash
sudo apt update
sudo apt install -y golang-go tor
git clone https://github.com/s-rah/onionscan.git
cd onionscan
go build
```

Cần xác minh dịch vụ Tor hoạt động ổn định trước khi chạy và chỉ chỉ định dịch vụ `.onion` thử nghiệm thuộc quyền sở hữu hợp pháp trong phòng thí nghiệm.

### 4.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản theo từng tình huống khi kiểm toán dịch vụ `.onion` thử nghiệm bằng OnionScan:

```bash
# Quét dịch vụ ẩn qua SOCKS5 proxy của Tor daemon và in báo cáo tóm tắt ra màn hình
./onionscan --torProxyAddress=127.0.0.1:9050 --simpleReport labtestexamplev3address.onion

# Kiểm toán đầy đủ cấu hình dịch vụ ẩn, ghi nhật ký sâu và xuất báo cáo JSON
./onionscan --torProxyAddress=127.0.0.1:9050 --jsonReport --verbose labtestexamplev3address.onion > onionscan_lab.json

# Định tuyến kiểm tra qua cổng SOCKS5 của Tor Browser trên máy trạm Whonix
./onionscan --torProxyAddress=127.0.0.1:9150 --simpleReport labtestexamplev3address.onion

# Giới hạn độ sâu thu thập liên kết nội bộ và thời gian chờ tối đa khi mạng Tor chậm
./onionscan --torProxyAddress=127.0.0.1:9050 --depth=20 --timeout=60 --jsonReport labtestexamplev3address.onion > onionscan_gioi_han.json

# Lọc nhanh trạng thái Apache mod_status và liên kết Clearnet từ tệp JSON bằng jq
jq '{hiddenService, foundApacheModStatus, linkedSites}' onionscan_lab.json
```

| Tham số | Chức năng chính |
| :--- | :--- |
| `--torProxyAddress` | Chỉ định địa chỉ IP và cổng SOCKS5 proxy của Tor như `127.0.0.1:9050` |
| `--jsonReport` | Xuất toàn bộ kết quả kiểm toán dưới dạng JSON có cấu trúc |
| `--simpleReport` | In báo cáo tóm tắt dễ đọc trên màn hình dòng lệnh |
| `--verbose` | Hiển thị đầy đủ từng bài kiểm tra giao thức và lỗi kết nối vào `log` |
| `--depth` | Giới hạn độ sâu thu thập liên kết nội bộ trên dịch vụ ẩn mục tiêu |
| `--timeout` | Thiết lập thời gian chờ tối đa tính bằng giây để tránh treo tiến trình khi mạng Tor chậm |

### 4.4. Ví dụ câu lệnh và đầu ra minh họa

Đoạn lệnh dưới đây minh họa thao tác kiểm toán cấu hình trên dịch vụ `.onion` thử nghiệm `labtestexamplev3address.onion` do nhóm dựng riêng trong môi trường cô lập `Whonix`; khi triển khai đánh giá, người thực hiện thay bằng địa chỉ dịch vụ ẩn thử nghiệm hợp pháp thuộc phạm vi kiểm thử của nhóm.

```bash
./onionscan --torProxyAddress=127.0.0.1:9050 --jsonReport labtestexamplev3address.onion
```

```json
{
  "hiddenService": "labtestexamplev3address.onion",
  "dateScanned": "2025-11-20T10:15:30+07:00",
  "webDetected": true,
  "sshDetected": false,
  "serverPoweredBy": "PHP/8.1.2",
  "serverVersion": "Apache/2.4.57 (Debian)",
  "foundApacheModStatus": true,
  "linkedSites": [
    "https://osint-lab-cs2.tech/assets/logo.png"
  ],
  "exifImages": [
    {
      "location": "/images/anh_mau.jpg",
      "exifTags": [
        { "name": "Software", "value": "Adobe Photoshop 24.0 (Windows)" }
      ]
    }
  ]
}
```

### 4.5. Phân tích kết quả

Báo cáo phát hiện ba rủi ro cấu hình quan trọng trên dịch vụ thử nghiệm: thứ nhất, `foundApacheModStatus: true` cho thấy trang `/server-status` của Apache đang mở công khai, có thể lộ thông tin cấu hình máy chủ; thứ hai, `linkedSites` chứa tài nguyên tải từ tên miền Clearnet `osint-lab-cs2.tech`, tạo mối liên kết trực tiếp giữa dịch vụ ẩn và máy chủ bề mặt; thứ ba, trường `exifImages` phát hiện ảnh `/images/anh_mau.jpg` vẫn còn `metadata`. Kết quả này hướng dẫn quản trị viên tắt `mod_status`, gỡ bỏ liên kết chéo và dùng MAT2 thuộc Nhóm `07` làm sạch ảnh.

### 4.6. Hạn chế và lưu ý đạo đức

Bản gốc OnionScan cũ chỉ hỗ trợ đầy đủ địa chỉ Tor v2 nên cần dùng bản vá cộng đồng tương thích địa chỉ Tor v3 dài `56` ký tự cùng phiên bản Go mới. Vì OnionScan gửi nhiều yêu cầu kiểm tra chủ động tới dịch vụ đích gồm truy vấn `HTTP header`, kiểm tra đường dẫn `/server-status` và quét cổng dịch vụ ẩn, công cụ này chỉ được phép chạy trên dịch vụ `.onion` tự dựng trong phòng thí nghiệm `Whonix` và tài sản có văn bản cho phép ROE rõ ràng, không quét các dịch vụ ẩn của bên thứ ba chưa được ủy quyền.

## 5. Intelligence X

### 5.1. Giới thiệu và cơ chế hoạt động

Intelligence X tại địa chỉ `intelx.io` là nền tảng tìm kiếm và lưu trữ dữ liệu phục vụ an toàn thông tin và OSINT. Hệ thống thu thập, lập chỉ mục lâu dài nhiều nguồn dữ liệu công khai đa dạng gồm bản lưu lịch sử trang web, tệp tài liệu công khai, `paste site`, dữ liệu WHOIS, kho dữ liệu rò rỉ công khai và chỉ mục dịch vụ ẩn. Cơ chế tìm kiếm của Intelligence X hỗ trợ các `selector` chuẩn hóa như tên miền, địa chỉ email, địa chỉ IP, CIDR, URL và mã hash, giúp đội ngũ phòng thủ phát hiện sớm các sự cố rò rỉ thông tin liên quan đến tài sản của tổ chức.

### 5.2. Cài đặt và điều kiện vận hành

Intelligence X vận hành chính qua giao diện web tại `https://intelx.io/` và cung cấp kho mã nguồn SDK Python cùng tiện ích dòng lệnh `intelx.py` kết nối API. Tài khoản miễn phí cho phép thực hiện truy vấn tìm kiếm cơ bản và xem trước một phần nội dung qua chế độ `redacted preview` với hạn mức số lượt tìm kiếm theo ngày; để tải toàn bộ tệp dữ liệu và tăng hạn mức API, tổ chức cần đăng ký gói bản quyền phù hợp.

```bash
git clone https://github.com/IntelligenceX/SDK.git
cd SDK/Python
pip3 install -e .
export INTELX_KEY="<INTELX_API_KEY>"
```

### 5.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu truy vấn cơ bản theo từng tình huống khi tra cứu trên giao diện Web UI và qua tiện ích `intelx.py`:

```text
# Tra cứu tên miền mục tiêu qua intelx.py trong hai nhóm nguồn pastes và web.public
python3 intelx.py -search "osint-lab-cs2.tech" -limit 10 -buckets "pastes,web.public"

# Giám sát dải IPv4 CIDR hợp pháp trên kho lưu trữ rò rỉ công khai và paste site
python3 intelx.py -search "203.0.113.0/24" -limit 20 -buckets "leaks.public,pastes"

# Tra cứu subdomain bằng ký tự đại diện trên thanh tìm kiếm Web UI kết hợp Date From và Media Type
*.osint-lab-cs2.tech

# Kiểm tra địa chỉ email vận hành trên Web UI nhằm rà soát lịch sử xuất hiện trong leaks.public
admin@osint-lab-cs2.tech
```

| Tham số và Bộ lọc | Chức năng chính |
| :--- | :--- |
| `-search` | Bộ chọn mục tiêu cần tra cứu như tên miền, IP, CIDR, email và URL |
| `-limit` | Giới hạn số bản ghi trả về trong mỗi lượt truy vấn API |
| `-buckets` | Lọc nhóm nguồn dữ liệu gồm `pastes`, `web.public`, `whois`, `leaks.public` |
| `Date From` và `Date To` | Khoanh vùng mốc thời gian xuất hiện dữ liệu để theo dõi xu hướng |
| `Media Type` | Lọc theo định dạng tệp tin lưu trữ gồm `Text`, `HTML`, `PDF`, `CSV` |

### 5.4. Ví dụ câu lệnh và đầu ra minh họa

Ví dụ sau minh họa cấu trúc phản hồi JSON khi truy vấn giám sát tên miền phòng lab `osint-lab-cs2.tech` trong hai nhóm nguồn `pastes` và `web.public`; khi triển khai giám sát vận hành, người thực hiện thay bằng tên miền, dải IP cùng địa chỉ email hợp pháp thuộc phạm vi kiểm thử của nhóm và che mờ mọi thông tin nhạy cảm trước khi đưa vào báo cáo.

```json
{
  "query": "osint-lab-cs2.tech",
  "buckets": ["pastes", "web.public"],
  "total_records": 2,
  "records": [
    {
      "systemid": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "name": "osint-lab-cs2.tech_snapshot_2025-09.html",
      "bucket": "web.public",
      "date": "2025-09-12T08:30:00Z",
      "size": 18420,
      "mediah": "HTML Document"
    },
    {
      "systemid": "9c858901-8a57-4791-81fe-4c455b099bc9",
      "name": "public_dns_notes_lab.txt",
      "bucket": "pastes",
      "date": "2025-10-19T16:05:11Z",
      "size": 1240,
      "mediah": "Text File"
    }
  ]
}
```

### 5.5. Phân tích kết quả

Bản ghi trong nhóm `web.public` cung cấp bản lưu lịch sử HTML giúp đối chiếu sự thay đổi giao diện và cấu hình theo thời gian của `osint-lab-cs2.tech`. Bản ghi trong nhóm `pastes` cảnh báo việc tên miền xuất hiện trên trang chia sẻ văn bản công khai vào ngày 19/10/2025; nhà phân tích cần kiểm tra ngữ cảnh bản ghi này để xác định xem có chứa khóa API, cấu hình nội bộ hay chỉ là ghi chú kỹ thuật vô hại, từ đó phân loại mức độ ưu tiên cảnh báo cho đội ngũ ứng cứu sự cố.

### 5.6. Hạn chế và lưu ý đạo đức

Tài khoản miễn phí của Intelligence X giới hạn chặt số lượng truy vấn và che mờ nội dung bản ghi, dễ dẫn tới đánh giá thiếu đầy đủ nếu không xác minh chéo với nguồn khác. Đặc biệt, khi làm việc với các kho dữ liệu rò rỉ công khai, người thực hiện phải tuân thủ chặt chẽ phạm vi ROE, chỉ kiểm tra sự tồn tại của tên miền và tài sản được ủy quyền, không tải về hay phát tán dữ liệu cá nhân, mật khẩu của người dùng cuối theo quy định tại Nghị định 13/2023/NĐ-CP và báo cáo ngay cho chủ sở hữu hệ thống để đặt lại thông tin xác thực.
