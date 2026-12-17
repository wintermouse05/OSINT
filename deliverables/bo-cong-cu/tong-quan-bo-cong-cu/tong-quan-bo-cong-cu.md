# Tổng quan Bộ Công cụ OSINT và Bảng Tra cứu Nhanh

Tài liệu triển khai Chương `3.1` của dự án tốt nghiệp, trình bày mô hình phân tầng `44` công cụ thuộc `9` nhóm chức năng, ma trận phối hợp liên nhóm theo từng loại đầu mối, bảng tra cứu nhanh cho toàn bộ `44` công cụ theo hai hình thức tương tác (`CLI/API` và `Web/Dork/GUI`) cùng bảng ràng buộc môi trường vận hành.

## 1. Mô hình Phân tầng Bộ Công cụ

Bộ công cụ được phân thành ba tầng lọc: khảo sát `44` công cụ theo `9` nhóm chức năng, đo kiểm `15` công cụ CLI và API trên mục tiêu thử nghiệm, và tích hợp `10` công cụ ổn định vào `platform/`.

```mermaid
flowchart LR
    T1["Tầng 1: Danh mục 44 công cụ (9 nhóm)"] --> T2["Tầng 2: Đánh giá 15 công cụ CLI và API"]
    T2 --> T3["Tầng 3: Tích hợp 10 công cụ vào platform/"]
```

**Hình 1:** Mô hình phân tầng sàng lọc 44 công cụ OSINT vào nền tảng tự động hóa.

**Bảng 1:** Tổng hợp số lượng công cụ và mục tiêu của ba tầng phân loại.

| Tầng | Số lượng | Mục đích | Tài liệu tương ứng |
| :--- | :--- | :--- | :--- |
| Tầng 1: Danh mục | `44` công cụ (`9` nhóm) | Bao quát cơ chế, cú pháp và giới hạn từng công cụ | `tong-quan-bo-cong-cu.md`, `thuc-hanh-nhom/nhom-01..09` |
| Tầng 2: Đánh giá | `15` công cụ | Đo kiểm thời gian chạy, độ phủ và cảnh báo sai | `danh-gia-15-cong-cu.md` |
| Tầng 3: Tích hợp | `10` công cụ | Lựa chọn CLI và API ổn định đưa vào `platform/` | `quyet-dinh-tich-hop-nen-tang.md` |

## 2. Phân loại 44 Công cụ theo 9 Nhóm Chức năng

Bảng 2 phân loại `44` công cụ theo `9` nhóm chức năng tác nghiệp; mỗi công cụ được xếp vào một nhóm chính theo chức năng trọng tâm để bảo đảm không trùng lặp khi thống kê.

**Bảng 2:** Phân loại `44` công cụ OSINT theo `9` nhóm chức năng tác nghiệp.

| Nhóm | Mục đích tác nghiệp | Danh sách công cụ | Số lượng | Tài liệu chi tiết |
| :--- | :--- | :--- | :--- | :--- |
| `01` | Trinh sát tên miền và hạ tầng | `Subfinder`, `Amass`, `theHarvester`, `httpx-toolkit`, `crt.sh`, `URLScan`, `BuiltWith`, `Wayback Machine` | `8` | [nhom-01-ten-mien-ha-tang.md](../thuc-hanh-nhom/nhom-01-ten-mien-ha-tang/nhom-01-ten-mien-ha-tang.md) |
| `02` | Quét `port` và dịch vụ phơi lộ | `Shodan`, `Censys`, `FOFA`, `GreyNoise`, `LeakIX` | `5` | [nhom-02-dich-vu-phoi-lo.md](../thuc-hanh-nhom/nhom-02-dich-vu-phoi-lo/nhom-02-dich-vu-phoi-lo.md) |
| `03` | Trinh sát email và username | `Maigret`, `Sherlock`, `Holehe`, `Hunter.io`, `EmailRep` | `5` | [nhom-03-email-username.md](../thuc-hanh-nhom/nhom-03-email-username/nhom-03-email-username.md) |
| `04` | Phân tích mạng xã hội | `Instaloader`, `Social Searcher`, `OSINT Industries`, `X Advanced Search` | `4` | [nhom-04-mang-xa-hoi.md](../thuc-hanh-nhom/nhom-04-mang-xa-hoi/nhom-04-mang-xa-hoi.md) |
| `05` | Phân tích hình ảnh và địa lý | `Google Lens`, `Yandex Images`, `TinEye`, `GeoSpy AI`, `SunCalc` | `5` | [nhom-05-hinh-anh-dia-ly.md](../thuc-hanh-nhom/nhom-05-hinh-anh-dia-ly/nhom-05-hinh-anh-dia-ly.md) |
| `06` | Tìm kiếm mã nguồn và rò rỉ | `Gitleaks`, `TruffleHog`, `GitHub Dorking`, `Grep.app`, `HaveIBeenPwned` | `5` | [nhom-06-ma-nguon-ro-ri.md](../thuc-hanh-nhom/nhom-06-ma-nguon-ro-ri/nhom-06-ma-nguon-ro-ri.md) |
| `07` | Phân tích `metadata` tài liệu | `ExifTool`, `MAT2`, `Metagoofil`, `pdfinfo` | `4` | [nhom-07-metadata-tai-lieu.md](../thuc-hanh-nhom/nhom-07-metadata-tai-lieu/nhom-07-metadata-tai-lieu.md) |
| `08` | Trực quan hóa và tự động hóa | `SpiderFoot`, `Maltego CE`, `Recon-ng`, `OSINT Framework` | `4` | [nhom-08-truc-quan-hoa-lien-ket.md](../thuc-hanh-nhom/nhom-08-truc-quan-hoa-lien-ket/nhom-08-truc-quan-hoa-lien-ket.md) |
| `09` | Tìm kiếm nâng cao và Dark Web | `Google Dorks`, `Ahmia`, `OnionScan`, `Intelligence X` | `4` | [nhom-09-tim-kiem-giam-sat.md](../thuc-hanh-nhom/nhom-09-tim-kiem-giam-sat/nhom-09-tim-kiem-giam-sat.md) |

Ghi chú phối hợp nghiệp vụ: trong bước phân tích hình ảnh (Nhóm `05`), công cụ `ExifTool` (xếp tại Nhóm `07`) được sử dụng kết hợp để trích xuất thông số EXIF trước khi tìm kiếm ảnh đảo ngược.

## 3. Ma trận Phối hợp Liên nhóm theo Loại Đầu mối

Trong quá trình điều tra, nhà phân tích không chạy rời rạc từng công cụ mà xâu chuỗi đầu ra của nhóm trước làm đầu mối chuyển tiếp cho nhóm kế tiếp, tạo cầu nối dữ liệu giữa nhánh hạ tầng và nhánh định danh.

```mermaid
flowchart TD
    D["Đầu mối Tên miền và IP"] -->|"domain gốc"| G1["Nhóm 01: Tên miền và Hạ tầng"]
    G1 -->|"IP máy chủ, subdomain sống"| G2["Nhóm 02: Port và Dịch vụ phơi lộ"]
    G1 -->|"tệp công khai, domain"| G6["Nhóm 06: Mã nguồn và Rò rỉ"]
    G1 -->|"tài liệu PDF, văn phòng"| G7["Nhóm 07: Metadata tài liệu"]
    G2 -->|"banner dịch vụ, SSL/TLS"| G8["Nhóm 08: Đồ thị liên kết"]
    G1 -->|"email tổ chức"| G3["Nhóm 03: Email và Username"]
    G6 -->|"email commit, secret"| G3
    G7 -->|"Author, tài khoản nội bộ"| G3
    E["Đầu mối Email và Username"] -->|"email, username"| G3
    G3 -->|"tài khoản đã xác nhận"| G4["Nhóm 04: Mạng xã hội"]
    G4 -->|"ảnh đại diện, ảnh đăng"| G5["Nhóm 05: Hình ảnh và Địa lý"]
    G3 & G5 & G6 --> G8
    G8 -->|"chỉ số tổng hợp, từ khóa"| G9["Nhóm 09: Giám sát mở rộng"]
```

**Hình 2:** Luồng phối hợp dữ liệu giữa 9 nhóm công cụ OSINT trong hệ thống.

**Bảng 3:** Ma trận phối hợp liên nhóm theo từng loại đầu mối ban đầu.

| Loại đầu mối ban đầu | Chuỗi nhóm phối hợp | Kết quả mục tiêu thu về |
| :--- | :--- | :--- |
| Tên miền tổ chức | Nhóm `01` → Nhóm `02` → Nhóm `06` → Nhóm `07` | Bản đồ `subdomain` sống, `port` mở, kho mã nguồn rò rỉ và `metadata` tài liệu |
| Địa chỉ IP máy chủ | Nhóm `02` → Nhóm `01` → Nhóm `08` | Danh sách dịch vụ, `SSL/TLS certificate`, tên miền trỏ chung và đồ thị ASN |
| Email và username | Nhóm `03` → Nhóm `04` → Nhóm `06` | Hồ sơ nền tảng đã đăng ký, dòng thời gian bài đăng và lịch sử rò rỉ |
| Hình ảnh và tài liệu | Nhóm `07` → Nhóm `05` → Nhóm `03` | Thông tin tác giả, phần mềm tạo tệp, tọa độ đối chiếu và tài khoản liên quan |

## 4. Bảng Tra cứu Nhanh Toàn bộ 44 Công cụ

Toàn bộ `44` công cụ được tách thành hai bảng tra cứu theo giao thức vận hành thực tế gồm nhóm `CLI/API` thực thi từ terminal (`22` công cụ) và nhóm `Web/Dork/GUI` thao tác qua trình duyệt và giao diện đồ họa (`22` công cụ).

### 4.1. Bảng Tra cứu Lệnh CLI và API (`22` công cụ)

Bảng 4 tổng hợp lệnh thực thi chuẩn và định dạng xuất của `22` công cụ giao diện dòng lệnh và API.

**Bảng 4:** Tra cứu nhanh lệnh thực thi chuẩn cho `22` công cụ CLI và API.

| Công cụ | Đầu vào | Lệnh thực thi chuẩn | Định dạng xuất |
| :--- | :--- | :--- | :--- |
| `Subfinder` | Tên miền | `subfinder -d nmap.org -silent -json -o subfinder.json` | JSONL |
| `Amass` | Tên miền | `amass enum -passive -d nmap.org -timeout 2` | TXT |
| `theHarvester` | Tên miền | `theHarvester -d nmap.org -b certspotter,rapiddns,urlscan,duckduckgo` | JSON, XML |
| `httpx-toolkit` | Danh sách host | `httpx-toolkit -l hosts.txt -silent -status-code -title -json` | JSONL |
| `crt.sh` | Tên miền | `curl -s "https://crt.sh/?q=%25.nmap.org&output=json"` | JSON |
| `URLScan` | URL, tên miền | `curl -s "https://urlscan.io/api/v1/search/?q=domain:nmap.org"` | JSON |
| `Wayback Machine` | Tên miền | `curl -s "https://web.archive.org/cdx/search/cdx?url=*.nmap.org&output=json"` | JSON |
| `Shodan` | Địa chỉ IP | `shodan host 45.33.32.156` | JSON, TXT |
| `Censys` | Địa chỉ IP | `curl -H "Authorization: Bearer <TOKEN>" https://api.platform.censys.io/v3/global/asset/host/45.33.32.156` | JSON |
| `Maigret` | Username | `maigret osinlab353 --top-sites 50 --timeout 10` | JSON |
| `Sherlock` | Username | `sherlock osinlab353 --timeout 10 --output sherlock.txt` | TXT, CSV |
| `Holehe` | Email | `holehe osintlab123@protonmail.com --no-color` | TXT, CSV |
| `Instaloader` | Username | `instaloader --no-videos --no-compress-json --count 20 osinlab353` | JSON |
| `Gitleaks` | Kho Git | `gitleaks detect --source ./repo-thu-nghiem-v2 -f json -r out.json` | JSON |
| `TruffleHog` | Kho Git | `trufflehog git file://./repo-thu-nghiem-v2 --no-verification --json > truffle.jsonl` | JSONL |
| `ExifTool` | Tệp tin | `exiftool -j -a -u company_profile.pdf > metadata.json` | JSON |
| `MAT2` | Tệp tin | `mat2 --show company_profile.pdf` | TXT |
| `Metagoofil` | Tên miền | `metagoofil -d nmap.org -t pdf -l 10 -n 2 -o ./docs` | HTML, TXT |
| `pdfinfo` | Tệp PDF | `pdfinfo company_profile.pdf` | TXT |
| `SpiderFoot` | Tên miền | `spiderfoot -s scanme.nmap.org -m sfp_dnsresolve,sfp_whois,sfp_crt -q` | JSON, TXT |
| `Recon-ng` | Tên miền | `recon-ng -r recon_bench.rc` | SQLite, CSV |
| `OnionScan` | Địa chỉ `.onion` | `onionscan --jsonReport <service>.onion > onionscan.json` | JSON |

### 4.2. Bảng Tra cứu Truy vấn Web, Dork và Giao diện (`22` công cụ)

Bảng 5 tổng hợp thao tác và truy vấn mẫu cho `22` công cụ nền web và giao diện đồ họa.

**Bảng 5:** Tra cứu nhanh truy vấn mẫu cho `22` công cụ Web, Dork và GUI.

| Công cụ | Đầu vào | Truy vấn mẫu và thao tác chuẩn | Dữ liệu thu về |
| :--- | :--- | :--- | :--- |
| `BuiltWith` | Tên miền | Tra cứu `https://builtwith.com/nmap.org` | Ngăn xếp công nghệ, máy chủ web |
| `FOFA` | Tên miền, IP | Truy vấn `ip="45.33.32.156" && port="80"` | Dịch vụ phơi lộ, `HTTP header` |
| `GreyNoise` | Địa chỉ IP | Truy vấn `https://viz.greynoise.io/ip/45.33.32.156` | Nhãn nhiễu quét Internet nền |
| `LeakIX` | Tên miền, IP | Truy vấn `ip:45.33.32.156` trên cổng Web | Dịch vụ cấu hình sai, tệp lộ |
| `Hunter.io` | Tên miền | Tìm kiếm `nmap.org` ở mục tìm kiếm theo tên miền | Mẫu đặt tên email doanh nghiệp |
| `EmailRep` | Email | Tra cứu `https://emailrep.io/osintlab123@protonmail.com` | Điểm uy tín và hồ sơ liên kết |
| `Social Searcher` | Từ khóa | Nhập từ khóa tại thanh tìm kiếm, chọn mạng nguồn | Bài đăng công khai và sắc thái |
| `OSINT Industries` | Email, SĐT | Nhập định danh vào thanh tìm kiếm Web Portal | Danh sách tài khoản liên kết MXH |
| `X Advanced Search` | Từ khóa, user | Truy vấn `from:osinlab353 since:2026-01-01` | Bài đăng theo mốc thời gian |
| `Google Lens` | Tệp ảnh | Tải ảnh cắt vùng mục tiêu lên giao diện Web | Thực thể tương đồng và nguồn gốc |
| `Yandex Images` | Tệp ảnh | Tải ảnh lên mục tìm kiếm bằng hình ảnh | Kiến trúc, địa điểm và ảnh tương tự |
| `TinEye` | Tệp ảnh, URL | Tải ảnh lên trang chủ để đối chiếu chỉ mục | Thời điểm xuất hiện và bản gốc ảnh |
| `GeoSpy AI` | Tệp ảnh | Tải ảnh ngoại cảnh đã che thông tin nhạy cảm | Tọa độ ước lượng và độ tin cậy |
| `SunCalc` | Tọa độ, ngày | Nhập tọa độ địa lý và ngày giờ chụp trên bản đồ | Góc phương vị và độ cao bóng nắng |
| `GitHub Dorking` | Từ khóa, org | Truy vấn `org:nmap filename:.env` | Tệp cấu hình và khóa bí mật lộ |
| `Grep.app` | Biểu thức mã | Tìm chuỗi mẫu trên khung tìm kiếm biểu thức chính quy | Kho mã nguồn công khai chứa mẫu |
| `HaveIBeenPwned` | Email | Kiểm tra địa chỉ email trên trang chủ dịch vụ | Danh sách sự cố rò rỉ đã ghi nhận |
| `Maltego CE` | Thực thể gốc | Chọn thực thể `Domain`, chạy bộ biến đổi chuẩn | Đồ thị quan hệ nút và cạnh |
| `OSINT Framework` | Chủ đề tìm | Mở cây thư mục phân loại theo loại đầu mối | Danh sách công cụ chuyên biệt theo nhánh |
| `Google Dorks` | Tên miền | Truy vấn `site:nmap.org (ext:pdf OR inurl:download)` | Tệp tài liệu và đường dẫn lập chỉ mục |
| `Ahmia` | Từ khóa | Tìm từ khóa an toàn trên `https://ahmia.fi` | Địa chỉ `.onion` đã lọc vi phạm |
| `Intelligence X` | Tên miền, email | Nhập đầu mối tra cứu kho lưu trữ đa nguồn | Tài liệu rò rỉ lịch sử và chỉ mục Dark Web |

## 5. Tình trạng Vận hành, Mức tương tác và Ràng buộc Môi trường

Bảng 6 phân bổ đầy đủ `44/44` công cụ theo môi trường thực thi, mức độ tương tác với mục tiêu và ràng buộc chi phí tại phòng lab.

**Bảng 6:** Phân bổ `44/44` công cụ theo môi trường vận hành, mức tương tác và chi phí.
| :--- | :--- | :--- | :--- |
| Thực thi cục bộ trên Kali Linux | `Subfinder`, `Amass`, `theHarvester`, `httpx-toolkit`, `Maigret`, `Sherlock`, `Holehe`, `Gitleaks`, `TruffleHog`, `ExifTool`, `MAT2`, `pdfinfo`, `Recon-ng` | Thụ động (`httpx-toolkit`, `Holehe` phát yêu cầu HTTP nhẹ) | Miễn phí; chạy ổn định qua `Whonix Gateway` khi giới hạn tốc độ hợp lý |
| Dịch vụ tra cứu Web mở | `crt.sh`, `Wayback Machine`, `Google Lens`, `Yandex Images`, `TinEye`, `GeoSpy AI`, `SunCalc`, `GitHub Dorking`, `Grep.app`, `Maltego CE`, `OSINT Framework` | Thụ động | Miễn phí bản tiêu chuẩn; `Maltego CE` giới hạn `12` thực thể mỗi lượt Transform |
| Giới hạn hạn mức API và gói phí | `URLScan`, `BuiltWith`, `Shodan`, `Censys`, `FOFA`, `GreyNoise`, `LeakIX`, `Hunter.io`, `EmailRep`, `Social Searcher`, `OSINT Industries`, `HaveIBeenPwned`, `SpiderFoot`, `Intelligence X` | Thụ động | Phân tầng `Freemium` và trả phí; nạp khóa API qua biến môi trường và cài cơ chế dự phòng |
| Phụ thuộc phiên đăng nhập và CAPTCHA | `Instaloader`, `X Advanced Search`, `Metagoofil`, `Google Dorks` | Thụ động qua tìm kiếm công khai | Miễn phí; chạy trong `Firefox Container` cô lập và giãn nhịp truy vấn tránh chặn Tor |
| Môi trường mạng ẩn danh Tor | `Ahmia`, `OnionScan` | Thụ động (`OnionScan` truy vấn dịch vụ ẩn) | Miễn phí; truy cập `.onion` bên trong `Whonix` kèm `snapshot` sạch |
