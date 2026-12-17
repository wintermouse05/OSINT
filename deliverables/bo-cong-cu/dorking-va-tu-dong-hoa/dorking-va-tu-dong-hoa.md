# Kỹ thuật Google Dorking Nâng cao và Tự động hóa OSINT

Tài liệu triển khai nội dung Chương `3.3` và Chương `3.4` của đề cương, gồm hệ thống toán tử tìm kiếm nâng cao phục vụ phát hiện rò rỉ thông tin trên chỉ mục công khai, quy trình cấu hình `SpiderFoot`, xây dựng Local Transform cho `Maltego CE` và kết nối giao diện lập trình ứng dụng (`API`) của `Shodan`, `VirusTotal`, `HaveIBeenPwned` (`HIBP`).

## 1. Kỹ thuật Google Dorking Nâng cao

### 1.1. Bảng toán tử tìm kiếm cơ bản

Google Dorking kết hợp các toán tử lọc chỉ mục nêu tại Bảng 1 để thu hẹp kết quả tới đúng tệp cấu hình, trang quản trị và dữ liệu nhạy cảm vô tình được máy tìm kiếm thu thập.

**Bảng 1:** Các toán tử tìm kiếm cơ bản dùng trong Google Dorking.

| Toán tử | Chức năng lọc | Ví dụ cú pháp |
| :--- | :--- | :--- |
| `site:` | Giới hạn phạm vi trong một tên miền và phần mở rộng | `site:nmap.org` |
| `filetype:` / `ext:` | Tìm chính xác phần mở rộng tệp tài liệu và cấu hình | `site:nmap.org filetype:pdf` |
| `inurl:` | Lọc chuỗi ký tự xuất hiện trong đường dẫn URL | `site:nmap.org inurl:download` |
| `intitle:` | Lọc chuỗi ký tự xuất hiện trong tiêu đề trang HTML | `intitle:"Index of /backup"` |
| `intext:` | Tìm chuỗi văn bản nằm bên trong nội dung trang | `intext:"DB_PASSWORD"` |
| `-` | Loại trừ tên miền phụ và từ khóa gây nhiễu | `site:nmap.org -site:svn.nmap.org` |

### 1.2. Bộ mẫu truy vấn cho kiểm thử mô phỏng và phòng thủ tổ chức

Bảng 2 tổng hợp các mẫu truy vấn thường dùng để tổ chức tự rà soát sớm thông tin bị lộ trên Internet trước khi đối tượng xấu khai thác.

**Bảng 2:** Bộ mẫu truy vấn phòng thủ định kỳ theo năm nhóm rủi ro.

| Mục tiêu rà soát | Mẫu truy vấn | Rủi ro phát hiện |
| :--- | :--- | :--- |
| Tệp cấu hình môi trường | `site:nmap.org (ext:env OR ext:yml OR ext:ini) intext:"PASSWORD"` | Lộ thông tin kết nối cơ sở dữ liệu và khóa API |
| Thư mục sao lưu mở công khai | `site:nmap.org intitle:"Index of /" (backup OR sql OR dump)` | Cho phép tải xuống bản sao lưu mã nguồn và dữ liệu |
| Tài liệu nội bộ gắn nhãn | `site:nmap.org filetype:pdf ("Confidential" OR "Nội bộ")` | Rò rỉ sơ đồ mạng, quy trình và thông tin nhân sự |
| Trang đăng nhập quản trị | `site:nmap.org (inurl:admin OR inurl:login OR inurl:dashboard)` | Xác định điểm vào hệ thống quản trị chưa giới hạn IP |
| Nhật ký lỗi máy chủ | `site:nmap.org ext:log ("Exception" OR "Fatal error")` | Lộ đường dẫn thư mục gốc và phiên bản phần mềm |

### 1.3. Quy trình kiểm tra phòng thủ định kỳ

```mermaid
flowchart LR
    Q1["Xác định danh sách tên miền tổ chức"] --> Q2["Chạy bộ 5 nhóm Dork định kỳ"]
    Q2 --> Q3["Ghi nhận URL và loại tệp phát hiện"]
    Q3 --> Q4["Thu hồi quyền truy cập trên máy chủ và xóa cache chỉ mục"]
```

**Hình 1:** Quy trình xử lý phòng thủ khi phát hiện tài liệu nhạy cảm qua Google Dorking.

Khi phát hiện tệp cấu hình và bản sao lưu xuất hiện trên kết quả tìm kiếm, quản trị viên cần cấu hình chặn truy cập trực tiếp tại máy chủ web (`Nginx` và `Apache`), xóa tệp khỏi thư mục công khai, xoay vòng khóa bí mật bị lộ và gửi yêu cầu xóa URL khỏi bộ nhớ đệm qua Google Search Console thay vì chỉ thêm quy tắc vào `robots.txt`.

**Kết quả kiểm chứng thực tế qua mạng Tor:** Khi gửi truy vấn `site:nmap.org filetype:pdf` tới Google qua Whonix Gateway, máy chủ trả về trang thử thách JavaScript `/httpservice/retry/enablejs` (`data/tools/raw/dorking/google_dork.html`). Ngược lại, truy vấn tương đương qua DuckDuckGo HTML (`html.duckduckgo.com`) thu được `10` liên kết duy nhất cho `site:nmap.org filetype:pdf` và `8` liên kết cho `site:nmap.org inurl:download` (`data/tools/raw/dorking/ddgs_dorks.txt`).

![Hình 2: Đối chiếu kết quả Dorking giữa Google và DuckDuckGo qua mạng Tor](../../../data/tools/10-dorking-ddg-google.png)

**Hình 2:** Đối chiếu kết quả truy vấn tìm kiếm nâng cao giữa Google và DuckDuckGo qua mạng Tor.

## 2. Tự động hóa với SpiderFoot

### 2.1. Kiến trúc module và chế độ vận hành

`SpiderFoot` tổ chức quá trình thu thập theo mô hình sự kiện dây chuyền: đầu ra của module trước (`DOMAIN_NAME`, `IP_ADDRESS`) trở thành đầu vào kích hoạt các module tiếp theo (`DNS_TEXT`, `SSL_CERTIFICATE_RAW`, `SHODAN_INFO`). Công cụ hỗ trợ hai chế độ:

- **Chế độ Web UI (`127.0.0.1:5001`):** Thuận tiện khi cấu hình khóa API cho từng module và quan sát đồ thị liên kết trực quan.
- **Chế độ CLI (`spiderfoot -s ...`):** Phù hợp để chạy tự động theo kịch bản, giới hạn danh sách module bằng cờ `-m` và xuất kết quả JSON phục vụ phân tích.

### 2.2. Cấu hình module và kết nối khóa API

Các nhóm module cần bật khi đánh giá bề mặt tấn công thụ động gồm `sfp_crt`, `sfp_dnsresolve`, `sfp_shodan`, `sfp_virustotal`, `sfp_haveibeenpwned` và `sfp_whois`. Thực thi quét có kiểm soát bằng CLI trên mục tiêu hợp pháp `scanme.nmap.org` để thu thập bản ghi DNS và WHOIS:

```bash
spiderfoot -s scanme.nmap.org \
  -m sfp_dnsresolve,sfp_whois,sfp_crt \
  -q > spiderfoot_scanme.txt
```

Khi tích hợp khóa API cho `Shodan`, `VirusTotal` và `HIBP` trong `SpiderFoot`, cấu hình qua giao diện `Settings` và tệp cấu hình cục bộ theo nguyên tắc phân quyền chỉ đọc, đồng thời đặt giới hạn tần suất truy vấn để không vượt hạn mức gói miễn phí. Thực nghiệm trên Kali Linux VM hoàn tất trong `57,89` giây với `34` dòng sự kiện (`IPv4 45.33.32.156`, `IPv6`, nhà đăng ký `Dynadot Inc`, cụm máy chủ tên miền `ns1..ns5.linode.com`), lưu tại `data/tools/raw/spiderfoot/spiderfoot_scanme.txt` và ảnh chụp `data/tools/06-spiderfoot-reconng.png`.

![Hình 3: Kết quả chạy thực tế SpiderFoot CLI trên scanme.nmap.org và Recon-ng trên nmap.org](../../../data/tools/06-spiderfoot-reconng.png)

**Hình 3:** Kết quả thu thập sự kiện thực tế của `SpiderFoot` CLI trên `scanme.nmap.org` và `Recon-ng` trên `nmap.org`.

## 3. Tự động hóa với Maltego CE và Xây dựng Biến đổi Cục bộ

### 3.1. Cơ chế biến đổi thực thể trong Maltego CE

`Maltego CE` biểu diễn dữ liệu điều tra dưới dạng đồ thị gồm các thực thể và phép biến đổi. Khi người phân tích chạy một phép biến đổi trên thực thể gốc như `Domain` và `IPv4Address`, Maltego gọi tới hàm xử lý bên ngoài để trả về các thực thể mới (`EmailAddress`, `Service`, `Port`) kèm cạnh nối quan hệ.

### 3.2. Xây dựng biến đổi cục bộ bằng Python kết nối API

Với môi trường phòng lab không dùng máy chủ biến đổi từ xa, nhóm xây dựng tập lệnh biến đổi cục bộ bằng Python đọc giá trị thực thể đầu vào từ tham số dòng lệnh `sys.argv[1]` và xuất chuẩn XML theo cấu trúc `<MaltegoMessage>` về `stdout`.

Cấu trúc tập lệnh Python truy vấn API `Shodan` từ thực thể `maltego.IPv4Address`:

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
        ket_qua = [(str(item.get("port")), item.get("product", "unknown")) for item in du_lieu.get("data", [])]
        print(tao_maltego_xml(ket_qua))
```

Để đăng ký vào `Maltego CE`, người dùng chọn `Transforms` → `New Local Transform`, chỉ định đường dẫn trình thông dịch `python3`, đường dẫn tập lệnh và kiểu thực thể đầu vào là `maltego.IPv4Address`.

### 3.3. Đặc tả kết nối ba API trọng tâm

Bảng 3 tổng hợp thông số kết nối, cơ chế xác thực và giới hạn gói miễn phí của ba API trọng tâm.

**Bảng 3:** Đặc tả kết nối và giới hạn gói miễn phí của ba API trọng tâm.

| Dịch vụ API | Điểm cuối chuẩn | Cơ chế xác thực | Giới hạn gói miễn phí | Dữ liệu thu về |
| :--- | :--- | :--- | :--- | :--- |
| `Shodan` | `https://api.shodan.io/shodan/host/{ip}` | Tham số truy vấn `key` | Giới hạn theo gói tài khoản | Danh sách `port`, `banner`, tổ chức ASN |
| `VirusTotal` | `https://www.virustotal.com/api/v3/domains/{domain}` | `HTTP header` trường `x-apikey` | `4` yêu cầu/phút, `500` yêu cầu/ngày | Uy tín tên miền, bản ghi DNS lịch sử |
| `HIBP` | `https://haveibeenpwned.com/api/v3/breachedaccount/{account}` | `HTTP header` trường `hibp-api-key` | Yêu cầu khóa trả phí theo tháng | Danh sách sự cố rò rỉ liên quan email |

## 4. Hạn chế Vận hành và Lựa chọn Tự động hóa

- `Maltego CE` giới hạn tối đa `12` thực thể trả về cho mỗi lần chạy Transform ở phiên bản cộng đồng, gây cản trở khi cần thu thập hàng trăm tên miền phụ và địa chỉ IP.
- `SpiderFoot` phù hợp để khảo sát tổng hợp ban đầu nhưng khó chuẩn hóa đồng nhất cấu trúc dữ liệu vào cơ sở dữ liệu quan hệ của đồ án.
- Do hai hạn chế trên, hướng kiến trúc cho `platform/` ở hạng mục `D07` sẽ gọi trực tiếp công cụ CLI và API chuẩn hóa qua lớp `Adapter` viết bằng Python thay vì phụ thuộc vào `Maltego CE` và `SpiderFoot`.
