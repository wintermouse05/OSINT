# Nhóm 08: Trực quan hóa và tổng hợp liên kết

Nhóm công cụ này giữ vai trò điều phối, tự động hóa thu thập đa nguồn và xây dựng đồ thị quan hệ giữa các thực thể kỹ thuật đã phát hiện gồm tên miền, `subdomain`, địa chỉ IP, `DNS record`, `SSL/TLS certificate`, tài khoản và tài liệu. Thay vì thao tác rời rạc từng tiện ích đơn lẻ, các nền tảng trong nhóm giúp hợp nhất dữ liệu vào cơ sở dữ liệu tập trung, phát hiện mối liên hệ bắc cầu ẩn giấu giữa nhiều mảnh thông tin và xuất đồ thị trực quan phục vụ lập báo cáo đánh giá tổng thể.

## 1. Bảng so sánh tổng quan

| Công cụ | Loại nguồn dữ liệu | Giao diện | Nhu cầu khóa API | Trường hợp sử dụng tiêu biểu |
| :--- | :--- | :--- | :--- | :--- |
| SpiderFoot | Hơn 200 module DNS, WHOIS, CT log, nguồn rò rỉ, IP | Web UI và CLI | Tùy chọn theo module | Tự động quét tổng hợp đa nguồn và vẽ biểu đồ tương quan |
| Maltego CE | Thực thể mạng, tổ chức, định danh qua Transform Hub | Desktop GUI | Tùy chọn theo Transform | Phân tích đồ thị liên kết trực quan giữa nhiều nhóm thực thể |
| Recon-ng | Module trinh sát web, DNS, danh bạ và kho dữ liệu SQLite | CLI tương tác | Tùy chọn theo module | Tự động hóa thu thập theo kịch bản và quản lý `workspace` có cấu trúc |
| OSINT Framework | Danh mục web phân loại cây công cụ OSINT theo chủ đề | Web UI | Không | Tra cứu nhanh công cụ nguồn mở phù hợp theo từng loại thực thể đầu vào |

## 2. SpiderFoot

### 2.1. Giới thiệu và cơ chế hoạt động

SpiderFoot là nền tảng tự động hóa thu thập OSINT viết bằng Python với kiến trúc `event-driven`. Khi người dùng cung cấp một thực thể hạt giống như tên miền, dải IP, địa chỉ email cùng tên người dùng, SpiderFoot kích hoạt chuỗi module đăng ký nhận `event type` tương ứng; kết quả đầu ra của module này lập tức trở thành đầu vào cho module kế tiếp, chẳng hạn từ tên miền sang `DNS record`, địa chỉ IP, danh sách `port` mở từ dữ liệu thụ động và `SSL/TLS certificate`. Toàn bộ phát hiện được lưu trong cơ sở dữ liệu SQLite nội bộ và hiển thị dưới dạng bảng, biểu đồ tương quan cùng đồ thị nút-cạnh trên giao diện web cục bộ.

### 2.2. Cài đặt và điều kiện vận hành

SpiderFoot có sẵn trên kho gói Kali Linux, hỗ trợ chạy trực tiếp dưới dạng dịch vụ web cục bộ tại cổng `5001` và qua dòng lệnh `spiderfoot` thông qua tệp thực thi `sf.py`. Nhiều module cơ bản như DNS, WHOIS, `CT log` và phân tích `HTTP header` hoạt động không cần khóa API; các module mở rộng như Shodan, VirusTotal, SecurityTrails và Have I Been Pwned yêu cầu khai báo khóa API riêng trong mục Settings.

```bash
sudo apt update
sudo apt install -y spiderfoot
spiderfoot -l 127.0.0.1:5001
```

Cần giới hạn địa chỉ lắng nghe ở `127.0.0.1` để tránh mở giao diện quản trị ra mạng LAN không mong muốn.

### 2.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh cơ bản theo từng tình huống khi khởi chạy Web UI, kiểm tra danh mục module và quét mục tiêu bằng SpiderFoot:

```bash
# Khởi chạy dịch vụ Web UI cục bộ lắng nghe trên địa chỉ loopback cổng 5001
spiderfoot -l 127.0.0.1:5001

# Liệt kê danh sách module và danh sách event type được SpiderFoot hỗ trợ
spiderfoot -M && spiderfoot -T

# Chạy phiên quét thụ động trên tên miền mục tiêu và xuất kết quả JSON
spiderfoot -s osint-lab-cs2.tech -u passive -o json -q > sf_osint_lab.json

# Quét chọn lọc ba module DNS, CT log, WHOIS và xuất kết quả định dạng CSV
spiderfoot -s osint-lab-cs2.tech -m sfp_dnsresolve,sfp_crt,sfp_whois -o csv -q > sf_targeted.csv

# Thu thập riêng các event type tên miền Internet và địa chỉ IP từ mục tiêu
spiderfoot -s osint-lab-cs2.tech -t INTERNET_NAME,IP_ADDRESS -o json -q > sf_events.json
```

| Tham số | Chức năng chính |
| :--- | :--- |
| `-l` | Địa chỉ IP và cổng lắng nghe cho giao diện Web UI cục bộ |
| `-M` | Liệt kê toàn bộ danh sách module khả dụng rồi thoát |
| `-T` | Liệt kê toàn bộ danh sách `event type` khả dụng rồi thoát |
| `-s` | Thực thể mục tiêu đầu vào cho phiên quét dòng lệnh |
| `-u` | Chọn bộ cấu hình quét theo mục đích gồm `all`, `footprint`, `investigate`, `passive` |
| `-m` | Chỉ định danh sách module cụ thể cần kích hoạt, phân cách bằng dấu phẩy |
| `-t` | Lọc chỉ thu thập các `event type` mong muốn |
| `-o` | Định dạng xuất dữ liệu gồm `tab`, `csv`, `json` |
| `-q` | Giảm mức độ in thông báo trạng thái ra màn hình, thuận tiện chuyển hướng tệp |

### 2.4. Ví dụ câu lệnh và đầu ra minh họa

Đoạn lệnh dưới đây minh họa cấu trúc bản ghi sự kiện JSON khi chạy ba module thụ động gồm `sfp_whois`, `sfp_crt` và `sfp_dnsresolve` trên tên miền phòng lab `osint-lab-cs2.tech`; khi tiến hành kiểm thử, người vận hành thay thế bằng tên miền mục tiêu hợp pháp thuộc phạm vi đánh giá của nhóm.

```bash
spiderfoot -s osint-lab-cs2.tech -m sfp_whois,sfp_crt,sfp_dnsresolve -o json -q
```

```json
[
  {
    "module": "sfp_crt",
    "type": "INTERNET_NAME",
    "data": "portal.osint-lab-cs2.tech",
    "source": "osint-lab-cs2.tech"
  },
  {
    "module": "sfp_dnsresolve",
    "type": "IP_ADDRESS",
    "data": "203.0.113.45",
    "source": "portal.osint-lab-cs2.tech"
  },
  {
    "module": "sfp_whois",
    "type": "DOMAIN_REGISTRAR",
    "data": "Example Lab Registrar LLC",
    "source": "osint-lab-cs2.tech"
  }
]
```

Số liệu thực nghiệm về thời gian quét cùng số lượng sự kiện thu thập của SpiderFoot được ghi nhận tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md), đồng thời cấu hình tích hợp khóa API cho module tự động hóa được trình bày tại [dorking-va-tu-dong-hoa.md](../dorking-va-tu-dong-hoa.md).

### 2.5. Phân tích kết quả

Chuỗi sự kiện cho thấy cơ chế liên kết tự động giữa các lớp dữ liệu: `sfp_crt` khai thác `CT log` phát hiện `subdomain` `portal.osint-lab-cs2.tech`, sau đó `sfp_dnsresolve` tự động phân giải `subdomain` này sang địa chỉ IP `203.0.113.45`. Từ địa chỉ IP và `subdomain` mới, nhà phân tích có thể chuyển tiếp sang kiểm tra dịch vụ web thụ động, đối chiếu `SSL/TLS certificate` và lọc trùng trên đồ thị tổng hợp để xác định tài sản thuộc phạm vi đánh giá.

### 2.6. Hạn chế và lưu ý đạo đức

Chế độ quét `-u all` dễ sinh ra lượng lớn dữ liệu nhiễu và `False Positive`, đặc biệt khi các module liên kết sang hạ tầng dùng chung như CDN và máy chủ lưu trữ chia sẻ ngoài phạm vi mục tiêu. Ngoài ra, một số module SpiderFoot gửi yêu cầu kết nối trực tiếp tới máy chủ mục tiêu như kiểm tra `HTTP header` và dò đường dẫn; do đó người vận hành cần chọn chế độ `-u passive` khi ROE chỉ cho phép thu thập thụ động, tuân thủ hạn mức API của nhà cung cấp và loại bỏ dữ liệu cá nhân không liên quan theo Nghị định 13/2023/NĐ-CP.

## 3. Maltego CE

### 3.1. Giới thiệu và cơ chế hoạt động

Maltego CE là nền tảng phân tích liên kết dạng đồ thị do Paterva phát triển. Công cụ biểu diễn mỗi mảnh thông tin dưới dạng một `Entity` như `Domain`, `DNS Name`, `IPv4 Address`, `Email Address`, `Person`, `Organization` và sử dụng các phép biến đổi gọi là `Transform` để mở rộng một thực thể thành tập thực thể liên quan thông qua API đám mây `Transform Hub` và máy chủ cục bộ. Điểm mạnh của Maltego CE là khả năng trực quan hóa đồ thị quan hệ phức tạp, giúp phát hiện các `hub node` kết nối nhiều nhánh hạ tầng và định danh khác nhau.

### 3.2. Cài đặt và điều kiện vận hành

Maltego có sẵn trong kho gói Kali Linux và gói cài đặt chính thức từ nhà phát triển, chạy trên môi trường Java Runtime Environment. Phiên bản CE miễn phí yêu cầu đăng ký tài khoản cá nhân trên trang chủ Maltego để kích hoạt phiên làm việc, đồng thời giới hạn tối đa `12` thực thể trả về trên mỗi lượt chạy `Transform` và hạn chế tính năng xuất đồ thị quy mô lớn.

```bash
sudo apt update
sudo apt install -y maltego
maltego
```

Cần kết nối Internet ổn định để đồng bộ danh mục `Standard Transforms` trên `Transform Hub`.

### 3.3. Cú pháp cơ bản và tham số quan trọng

Maltego CE vận hành trên giao diện đồ thị trực quan với bốn quy trình thao tác chuẩn theo từng tình huống:

1. Khảo sát hạ tầng từ tên miền gốc: mở `Entity Palette > Infrastructure > Domain`, kéo thực thể vào khung đồ thị, nhấp chuột phải chọn `Run Transform > Standard Transforms > To DNS Name - NS` rồi chạy tiếp `To IP Address` và `To Netblock`.
2. Mở rộng dấu vết thư điện tử và dịch vụ web: trên nút `Domain`, chạy `Standard Transforms > To DNS Name - MX` cùng `To Website` để liên kết máy chủ thư điện tử với giao diện web tương ứng.
3. Chuẩn hóa bố cục và kiểm chứng nguồn gốc nút: chuyển chế độ sắp xếp tại `Layout > Hierarchical` kết hợp `Layout > Organic`, chọn nút trọng yếu để đối chiếu thuộc tính trong khung `Detail View` và `Property View`.
4. Tích hợp `Local Transform` viết bằng Python cho nguồn nội bộ: truy cập `Transforms > New Local Transform`, khai báo kiểu thực thể đầu vào, đường dẫn trình thông dịch `python3` và tập lệnh xử lý cục bộ.

| Thành phần thao tác | Chức năng chính |
| :--- | :--- |
| `Entity Palette` | Kéo thả thực thể hạt giống như `Domain`, `IPv4`, `Email`, `Website` vào khung đồ thị |
| `Standard Transforms` | Tập truy vấn có sẵn cho `DNS record`, WHOIS, `MX`, `NS` và chuyển đổi IP sang Netblock |
| `Transform Hub` | Kho tích hợp mở rộng cho Shodan, VirusTotal, Have I Been Pwned và dữ liệu mối đe dọa |
| `Layout Modes` | Sắp xếp đồ thị theo bố cục `Hierarchical`, `Circular` và `Organic` |
| `Detail View` và `Property View` | Xem đầy đủ thuộc tính kỹ thuật và ghi chú nguồn gốc của từng nút được chọn |

### 3.4. Ví dụ câu lệnh và đầu ra minh họa

Ví dụ dưới đây minh họa chuỗi biến đổi `Transform` trên mục tiêu học thuật hợp pháp `scanme.nmap.org`; khi thực hành đánh giá, người phân tích thay bằng tên miền hợp pháp thuộc phạm vi kiểm thử của nhóm, chụp ảnh màn hình đồ thị trực tiếp từ Maltego CE và lưu tệp `.mtgx` làm bằng chứng.

```text
[Graph: scanme_lab.mtgx]
Seed Entity: Domain ("scanme.nmap.org")
  ├─ Transform: To IP Address [DNS]
  │    └─ IPv4Address: "45.33.32.156"
  ├─ Transform: To Netblock [Using natural boundaries]
  │    └─ Netblock: "45.33.32.0-45.33.32.255" (ASN: AS63949 - Akamai Connected Cloud)
  └─ Transform: To Website [Quick lookup]
       └─ Website: "http://scanme.nmap.org" (Server header: Apache)
```

### 3.5. Phân tích kết quả

Đồ thị Maltego giúp trực quan hóa nhanh mối quan hệ phân cấp từ tên miền `scanme.nmap.org` sang địa chỉ IPv4 `45.33.32.156` và dải mạng thuộc hạ tầng đám mây `AS63949`. Khi áp dụng trên nhiều tên miền cùng thuộc một tổ chức, đồ thị cho thấy ngay các tên miền nào dùng chung cùng một máy chủ `NS`, cùng một địa chỉ IP hay cùng một dải mạng, từ đó khoanh vùng ranh giới hạ tầng chính xác trước khi chuyển sang bước kiểm tra sâu từng dịch vụ.

### 3.6. Hạn chế và lưu ý đạo đức

Phiên bản Maltego CE áp đặt giới hạn tối đa `12` nút kết quả cho mỗi lượt `Transform`, dễ gây bỏ sót thực thể khi phân tích các tổ chức lớn có hàng trăm `subdomain`. Ngoài ra, các truy vấn `Standard Transforms` đi qua máy chủ trung gian của nhà cung cấp Maltego, nên không phù hợp khi cần giữ bí mật truy vấn nhạy cảm của khách hàng chưa được phép chia sẻ ra máy chủ bên thứ ba. Người dùng cần đọc kỹ ToS, tuân thủ giới hạn ROE và không lưu trữ dữ liệu cá nhân vào tệp đồ thị `.mtgx` chia sẻ công khai theo Nghị định 13/2023/NĐ-CP.

## 4. Recon-ng

### 4.1. Giới thiệu và cơ chế hoạt động

Recon-ng là khung công tác trinh sát web mã nguồn mở viết bằng Python, mang phong cách giao diện dòng lệnh dạng module tương tự Metasploit. Kiến trúc của Recon-ng tách biệt rõ giữa nhân điều khiển, kho module mở rộng `Marketplace` và cơ sở dữ liệu SQLite độc lập cho từng `workspace`. Mỗi module thu thập như truy vấn `CT log`, phân giải `DNS record` và tìm kiếm máy chủ tự động đọc đầu vào từ các bảng dữ liệu chuẩn gồm `domains`, `hosts`, `contacts`, `ports` rồi ghi kết quả trở lại cơ sở dữ liệu, tạo thành dây chuyền xử lý thống nhất và dễ tái lập bằng tệp kịch bản `.rc`.

### 4.2. Cài đặt và điều kiện vận hành

Recon-ng có sẵn trên kho gói Kali Linux và GitHub. Kể từ phiên bản v5, kho module không cài sẵn cùng nhân chương trình nên người dùng cần kết nối Internet để cài module từ `Marketplace` và cấu hình khóa API qua lệnh `keys add` cho các module cần xác thực như Shodan, VirusTotal và BuiltWith.

```bash
sudo apt update
sudo apt install -y recon-ng
recon-ng --version
```

### 4.3. Cú pháp cơ bản và tham số quan trọng

Các mẫu lệnh khởi chạy dòng lệnh và kịch bản tự động của Recon-ng theo từng tình huống áp dụng:

```bash
# Kiểm tra phiên bản Recon-ng đã cài đặt trên máy trạm phân tích
recon-ng --version

# Khởi chạy vỏ tương tác Recon-ng và bỏ qua bước kiểm tra cập nhật trực tuyến
recon-ng --no-check

# Tạo mới và mở ngay workspace cô lập cho một chiến dịch đánh giá
recon-ng -w lab_osint_cs2 --no-check

# Thực thi tự động tệp kịch bản tài nguyên trên workspace chỉ định
recon-ng -w lab_osint_cs2 -r thu_thap_domain.rc --no-check

# Tạo tệp kịch bản tài nguyên tối giản để cài đặt và chạy module chứng chỉ số
printf "marketplace install recon/domains-hosts/certificate_transparency\nmodules load recon/domains-hosts/certificate_transparency\noptions set SOURCE osint-lab-cs2.tech\nrun\nexit\n" > thu_thap_domain.rc
```

Quy trình lệnh tương tác chuẩn bên trong vỏ `recon-ng` để nạp module, thêm mục tiêu và xuất báo cáo:

```text
workspaces create lab_osint_cs2
marketplace refresh
marketplace install recon/domains-hosts/certificate_transparency
marketplace install recon/hosts-hosts/resolve
marketplace install reporting/json
db insert domains
modules load recon/domains-hosts/certificate_transparency
options set SOURCE osint-lab-cs2.tech
run
```

| Tham số / Lệnh | Chức năng chính |
| :--- | :--- |
| `-w <ten>` | Khởi tạo và mở trực tiếp `workspace` từ dòng lệnh |
| `-r <file.rc>` | Nạp và chạy tự động chuỗi lệnh từ tệp kịch bản tài nguyên |
| `--no-check` | Tắt bước kiểm tra phiên bản trực tuyến khi khởi động `recon-ng` |
| `workspaces create <ten>` | Khởi tạo cơ sở dữ liệu SQLite tách biệt cho từng dự án đánh giá |
| `marketplace search <tu_khoa>` | Tìm kiếm module theo loại dữ liệu đầu vào và đầu ra |
| `marketplace install <module>` | Tải và cài đặt module từ kho chính thức |
| `keys add <service> <key>` | Lưu khóa API vào kho quản lý tập trung của Recon-ng |
| `db schema` và `show hosts` | Xem cấu trúc bảng cơ sở dữ liệu và liệt kê các máy chủ đã thu thập |
| `modules load <module>` | Nạp module để cấu hình tùy chọn qua `options set` và thực thi bằng `run` |

### 4.4. Ví dụ câu lệnh và đầu ra minh họa

Ví dụ sau minh họa phiên truy vấn chứng chỉ số và liệt kê bảng `hosts` trong `workspace` `lab_osint_cs2` đối với tên miền phòng lab `osint-lab-cs2.tech`; khi thực hành kiểm thử, người vận hành thay thế bằng tên miền mục tiêu hợp pháp thuộc phạm vi đánh giá của nhóm và xuất kết quả trực tiếp từ bảng SQLite qua module `reporting/json`.

```text
[recon-ng][lab_osint_cs2][certificate_transparency] > options set SOURCE osint-lab-cs2.tech
SOURCE => osint-lab-cs2.tech
[recon-ng][lab_osint_cs2][certificate_transparency] > run
[*] osint-lab-cs2.tech
[*] [host] api.osint-lab-cs2.tech
[*] [host] portal.osint-lab-cs2.tech
[*] [host] staging.osint-lab-cs2.tech
-------
SUMMARY
-------
[*] 3 total (3 new) hosts found.

[recon-ng][lab_osint_cs2] > show hosts
+----------------------------------------------------------------------+
| rowid | host                       | ip_address   | module           |
+----------------------------------------------------------------------+
| 1     | api.osint-lab-cs2.tech     | 203.0.113.44 | certificate_t... |
| 2     | portal.osint-lab-cs2.tech  | 203.0.113.45 | certificate_t... |
| 3     | staging.osint-lab-cs2.tech | 203.0.113.46 | certificate_t... |
+----------------------------------------------------------------------+
```

Số liệu đo kiểm thời gian chạy, tỷ lệ phát hiện và lý do phân tầng tích hợp đối với Recon-ng được trình bày tại [danh-gia-15-cong-cu.md](../danh-gia-15-cong-cu.md).

### 4.5. Phân tích kết quả

Việc lưu kết quả vào bảng `hosts` chuẩn hóa giúp loại bỏ trùng lặp ngay trong quá trình thu thập và cho phép nạp thẳng toàn bộ danh sách `host` sang các module kế tiếp như `recon/hosts-hosts/resolve`, `reporting/html` và `reporting/json`. Phát hiện `staging.osint-lab-cs2.tech` là dấu hiệu đáng lưu ý trong đánh giá bề mặt tấn công vì môi trường thử nghiệm thường có cấu hình bảo mật lỏng lẻo hơn máy chủ chính thức, cần được ghi nhận để chuyển sang nhóm đánh giá dịch vụ web thụ động.

### 4.6. Hạn chế và lưu ý đạo đức

Nhiều module trên `Marketplace` của Recon-ng phụ thuộc vào API bên thứ ba thay đổi cấu trúc thường xuyên và có thể lỗi thời nếu cộng đồng chưa cập nhật kịp, dẫn tới lỗi thu thập và trả về kết quả rỗng. Người thực hiện cần kiểm tra mô tả từng module trước khi chạy để tránh vô tình kích hoạt module gửi lưu lượng chủ động vượt phạm vi ROE, quản lý bảo mật tệp khóa API cá nhân và dọn sạch dữ liệu bảng `contacts` chứa thông tin cá nhân sau khi hoàn tất báo cáo theo Nghị định 13/2023/NĐ-CP.

## 5. OSINT Framework

### 5.1. Giới thiệu và cơ chế hoạt động

OSINT Framework là thư mục tra cứu trực tuyến mã nguồn mở do Justin Nordine xây dựng trên nền thư viện D3.js, tổ chức hàng trăm công cụ và nguồn dữ liệu mở theo sơ đồ cây phân cấp tương tác. Khác với SpiderFoot và Recon-ng, OSINT Framework không trực tiếp thực thi truy vấn thu thập dữ liệu mà đóng vai trò bản đồ định hướng quy trình: người phân tích bắt đầu từ loại manh mối hiện có gồm `Username`, `Email Address`, `Domain Name`, `IP Address`, `Images/Videos`, `Public Records` và `Dark Web`, rồi mở rộng từng nhánh con để chọn công cụ phù hợp nhất.

### 5.2. Cài đặt và điều kiện vận hành

OSINT Framework được truy cập trực tiếp qua trình duyệt web tại địa chỉ công khai `https://osintframework.com/` mà không cần cài đặt phần mềm, không yêu cầu đăng nhập và không cần khóa API. Đối với môi trường cô lập, người dùng có thể sao chép kho mã nguồn tĩnh từ GitHub về chạy cục bộ trên máy trạm phân tích:

```bash
git clone https://github.com/lockfale/OSINT-Framework.git
cd OSINT-Framework/public
python3 -m http.server 8080 --bind 127.0.0.1
```

### 5.3. Cú pháp cơ bản và tham số quan trọng

OSINT Framework áp dụng bốn quy trình tra cứu chuẩn theo loại đầu mối hiện có và sử dụng hệ thống ký hiệu phân loại ngay sau tên từng nút tài nguyên:

1. Khảo sát theo đầu mối tên miền: mở nhánh `Domain Name > Whois Records`, `Domain Name > Subdomains` và `Domain Name > DNS Records` để chọn công cụ tra cứu chứng chỉ số cùng lịch sử phân giải.
2. Điều tra theo địa chỉ IP hạ tầng: duyệt nhánh `IP Address > Geolocation`, `IP Address > Ports / Services` và `IP Address > Blacklist` nhằm đối chiếu vị trí địa lý và dịch vụ phơi lộ.
3. Mở rộng định danh người dùng và thư điện tử: truy cập `Email Address > Email Verification`, `Email Address > Breach Data` và `Username > Username Search Engines`.
4. Kiểm tra tài liệu và hình ảnh thu thập được: mở nhánh `Metadata` kết hợp `Images / Videos / Docs`, kiểm tra ký hiệu phân loại trước khi chuyển sang công cụ cục bộ.

| Ký hiệu phân loại | Ý nghĩa kỹ thuật |
| :--- | :--- |
| `(T)` | Công cụ dạng `Tool`, yêu cầu cài đặt và vận hành cục bộ trên máy trạm |
| `(D)` | Nguồn dữ liệu áp dụng kỹ thuật truy vấn `Google Dork` |
| `(R)` | Nguồn dữ liệu thuộc nhóm `Registration required`, yêu cầu đăng ký tài khoản trước khi tra cứu |
| `(M)` | Liên kết thuộc nhóm `Manual URL edit`, yêu cầu tự chỉnh sửa tham số trực tiếp trên URL |

### 5.4. Ví dụ câu lệnh và đầu ra minh họa

Kịch bản dưới đây minh họa luồng rẽ nhánh lập danh mục kiểm tra từ đầu vào tên miền đơn lẻ `osint-lab-cs2.tech`; khi triển khai thu thập, người phân tích thay bằng tên miền mục tiêu hợp pháp thuộc phạm vi kiểm thử của nhóm và ghi nhận các nguồn còn hoạt động vào nhật ký đánh giá.

```text
Root: OSINT Framework
  ├─ Domain Name
  │    ├─ Whois Records > chọn WHOIS lookup và Historical WHOIS
  │    ├─ Subdomains > chọn Certificate Transparency (crt.sh), Passive DNS
  │    └─ DNS Records > chọn kiểm tra bản ghi A, MX, TXT, SPF, DMARC
  └─ Metadata (khi tìm thấy tệp PDF từ bước trước)
       └─ chọn ExifTool (T), Metagoofil (T)
```

### 5.5. Phân tích kết quả

Việc đi theo cây phân cấp của OSINT Framework giúp quy trình thu thập không bỏ sót các nhóm nguồn dữ liệu quan trọng như lịch sử `DNS record`, `CT log`, bản ghi cấu hình email SPF, DMARC và tài liệu công khai. Kết quả đầu ra của bước này là một kế hoạch chọn công cụ có cấu trúc rõ ràng, liên kết trực tiếp sang các công cụ thực thi tự động như SpiderFoot, Recon-ng và nhóm công cụ tìm kiếm chuyên sâu.

### 5.6. Hạn chế và lưu ý đạo đức

Vì OSINT Framework là danh mục tổng hợp liên kết cộng đồng, nhiều liên kết bên thứ ba có thể ngừng hoạt động, chuyển sang thu phí, thậm chí bị chiếm đoạt tên miền cũ; người phân tích cần kiểm tra uy tín trang đích trước khi nhập thông tin mục tiêu nhằm tránh rò rỉ dữ liệu truy vấn. Không nhập thông tin mật của tổ chức lên các trang web tra cứu công khai chưa được thẩm định, đồng thời luôn giữ toàn bộ hoạt động trong giới hạn ROE và quy định bảo vệ dữ liệu cá nhân tại Nghị định 13/2023/NĐ-CP.
