# Case Study 1: Kế hoạch và Thiết lập Thực nghiệm Rò rỉ Dữ liệu

## 1. Thông tin chung

**Bảng 1:** Thông tin chung và cấu hình môi trường thực nghiệm Case Study 1.

| Thuộc tính | Nội dung |
| :--- | :--- |
| Mã tình huống | Case Study 1 |
| Chủ đề thực nghiệm | Phát hiện rò rỉ dữ liệu mô phỏng và liên kết tài khoản |
| Thời gian triển khai | `01/11/2026 – 11/11/2026` |
| Múi giờ chuẩn lưu trữ log | `UTC` |
| Môi trường thực thi | Kali Linux VM và Whonix Gateway, khôi phục snapshot `clean-baseline` theo `cai-dat-lab.md` |

## 2. Kịch bản và Thiết kế Dữ liệu Mồi

### 2.1. Bối cảnh và mô hình tổng quan

Tình huống mô phỏng sự cố một lập trình viên vô tình công khai tệp cấu hình `.env` chứa thông tin xác thực nội bộ lên hai nền tảng chia sẻ là Pastebin và GitHub Gist. Hai bản đặt mồi được tạo khác nhau ở dòng khóa API để kiểm tra khả năng bắt mẫu của Gitleaks và phản ứng của trình quét tự động:

1. **Bản Pastebin (`lab.env`):** Sử dụng chuỗi khóa giữ chỗ `AKIA_FAKE_LAB_KEY_01` nhằm kiểm tra khả năng phát hiện của công cụ tìm kiếm thụ động và bẫy DNS Canarytoken đối với chuỗi không khớp quy tắc nhận diện bí mật của Gitleaks.
2. **Bản GitHub Gist (`config.env`):** Sử dụng chuỗi khóa giả khớp chuẩn định dạng AWS `AKIA1234567890ABCDEF` tại dòng `8` nhằm kiểm chứng khả năng quét tĩnh lịch sử commit Git bằng Gitleaks và trích xuất metadata tác giả để thực hiện Pivot.

```mermaid
graph LR
    Lab["Danh tính Lab: osintlab123@protonmail.com / osinlab353"] --> Paste["Pastebin: lab.env"]
    Lab --> Gist["GitHub Gist: config.env"]
    Infra["DuckDNS và DNS Canarytoken"] --> Paste
    Infra --> Gist
    Paste --> Detect["Thu thập thụ động và Theo dõi DNS"]
    Gist --> Detect
```

**Hình 1.1a:** Luồng phân bổ danh tính lab, hạ tầng bẫy và hai kênh công khai dữ liệu mồi.

Sơ đồ trên minh họa cách hai kênh phát tán (`Pastebin` và `GitHub Gist`) cùng sử dụng chung một nhóm danh tính lab và bẫy `DNS Canarytoken`, giúp đối chiếu độc lập khả năng phát hiện của các công cụ thu thập thụ động.

### 2.2. Bản rõ dữ liệu mồi và vai trò từng thành phần

Nội dung bản rõ của tệp cấu hình mồi `lab.env` đăng trên Pastebin:

```ini
# FAKE DATA - ACADEMIC LAB - OSINT-LAB-CS1
# DO NOT USE - SANDBOX CREDENTIALS ONLY
DB_HOST=db-sandbox.osint-lab.duckdns.org
DB_USER=svc_backend
DB_PASS=LabTest!2025_Case01
SMTP_USER=osintlab123@protonmail.com
SMTP_PASS=LabTest!2025_Case01
API_KEY=AKIA_FAKE_LAB_KEY_01
CANARY_DNS=eey9unjzh3rvce4lqafzhpt0x.canarytokens.com
```

Bản `config.env` đẩy lên GitHub Gist giữ nguyên cấu trúc `09` dòng trên, chỉ thay dòng `8` thành `API_KEY=AKIA1234567890ABCDEF`. Ý nghĩa của từng thành phần trong hai tệp mồi:

- **`DB_HOST` (`osint-lab.duckdns.org`):** Tên miền giả lập máy chủ cơ sở dữ liệu nội bộ, đóng vai trò từ khóa tìm kiếm duy nhất cho công cụ Dork trên web bề mặt và không phát sinh cảnh báo khi bị truy vấn.
- **`CANARY_DNS` (`eey9unjzh3rvce4lqafzhpt0x.canarytokens.com`):** Tên miền bẫy thụ động có phát sinh cảnh báo; mỗi khi có hệ thống bên ngoài phân giải tên miền này, máy chủ Canarytokens ghi log kèm IP của DNS Resolver và gửi email cảnh báo về hộp thư lab.
- **`API_KEY` (`AKIA_FAKE_LAB_KEY_01` so với `AKIA1234567890ABCDEF`):** Khác biệt duy nhất giữa hai tệp mồi dùng để kiểm chứng bộ lọc Regex và Entropy của Gitleaks; chuỗi trên Pastebin không khớp mẫu chuẩn AWS, còn chuỗi trên GitHub Gist khớp đúng định dạng khóa AWS.
- **`DB_PASS` và `SMTP_PASS`:** Mật khẩu giả dạng gán biến thông thường dùng để kiểm tra giới hạn độ phủ của các quy tắc quét bí mật mặc định.

## 3. Phạm vi và Quy tắc An toàn

### 3.1. Tài sản trong phạm vi

**Bảng 2:** Danh mục tài sản giả lập và giới hạn phạm vi cho phép trong Case Study 1.

| Thành phần tài sản | Định danh mô phỏng | Vai trò trong kịch bản | Phạm vi cho phép |
| :--- | :--- | :--- | :--- |
| Hộp thư định danh lab | `osintlab123@protonmail.com` | Nhận cảnh báo Canarytoken và đăng ký tài khoản | Chỉ phục vụ kịch bản lab |
| Tài khoản Pastebin | `osinlab353` | Đăng tải tệp `lab.env` | Chỉ đăng và đọc bài công khai của lab |
| Tài khoản GitHub Gist | `<LAB_GITHUB_USER>` | Đẩy tệp `config.env` qua Git | Chỉ quét repository thuộc phạm vi |
| Tên miền mồi | `osint-lab.duckdns.org` | Giả lập máy chủ cơ sở dữ liệu nội bộ | Chỉ kiểm tra phân giải DNS thụ động |
| DNS Canarytoken | `eey9unjzh3rvce4lqafzhpt0x.canarytokens.com` | Ghi nhận lượt truy vấn DNS tự động | Chỉ thu thập log cảnh báo do lab tạo |

### 3.2. Quy tắc tuân thủ và bảo vệ dữ liệu

- Toàn bộ tệp cấu hình mồi phải gắn banner cảnh báo dữ liệu giả ở hai dòng đầu tiên và không chứa bất kỳ khóa truy cập, mật khẩu hay tên miền thật nào của tổ chức bên ngoài.
- Quá trình thu thập chỉ sử dụng kỹ thuật Tình báo nguồn mở (OSINT) thụ động trên nguồn công khai, không thử đăng nhập bằng thông tin thu được và không rà quét chủ động vào hạ tầng ngoài danh mục tại mục 3.1.
- Toàn bộ thực nghiệm Case Study 1 tuân thủ bản Quy tắc Giao ước Phạm vi chung tại `deliverables/pham-vi-roe/roe-va-pham-vi.md`.

## 4. Quy trình Thiết lập Môi trường Thực nghiệm

Toàn bộ hoạt động thiết lập được thực hiện trên mô hình máy ảo cô lập cài đặt theo `cai-dat-lab.md`:

**Bảng 3:** Cấu hình môi trường phòng lab cô lập áp dụng cho Case Study 1.

| Thành phần môi trường | Cấu hình vận hành | Mục đích cô lập |
| :--- | :--- | :--- |
| Máy Host | Windows 11, Proton VPN giao thức `WireGuard` bật `Kill Switch` | Ẩn IP thật ở lớp mạng ngoài |
| Cổng định tuyến | Whonix Gateway CLI, `1280 MB RAM`, `1 vCPU` | Ép toàn bộ TCP và DNS đi qua Tor |
| Máy trạm thực thi | Kali Linux VM, `3584 MB RAM`, `2 vCPU`, `Internal Network: Whonix` | Chạy công cụ OSINT tách biệt khỏi Host |
| Trạng thái và trình duyệt | Snapshot `clean-baseline`; Firefox ESR dùng `Container CS1`, tắt WebRTC | Chống nhiễu chéo và cô lập cookie |

Dòng thời gian thiết lập và đặt dữ liệu mồi:

**Bảng 4:** Dòng thời gian thiết lập dữ liệu mồi và kích hoạt bẫy thụ động.

| Thời điểm ghi nhận | Múi giờ nguồn | Hoạt động thiết lập |
| :--- | :--- | :--- |
| `01/11/2026 09:47` | Giờ hiển thị dịch vụ | Tạo hộp thư ProtonMail và tài khoản Pastebin `osinlab353` |
| `01/11/2026 09:58:42` | Giờ hiển thị dịch vụ | Tạo tên miền `osint-lab.duckdns.org` và kiểm tra bản ghi `A` |
| `01/11/2026` | Không ghi giờ | Tạo DNS Canarytoken, nhận cảnh báo thử và đăng `lab.env` lên Pastebin |
| `07/11/2026 14:26:31Z` | `UTC` | Đẩy tệp `config.env` lên GitHub Gist ở commit `b94dae7` |

### 4.1. Khởi tạo danh tính lab và tên miền mồi

Bước này thiết lập bộ tài khoản dùng chung cho toàn bộ kịch bản (`osintlab123@protonmail.com` và `osinlab353` trên Pastebin, GitHub), chứng minh tài khoản Pastebin sạch trước khi đặt mồi và dựng tên miền mục tiêu giả `osint-lab.duckdns.org` phục vụ bước Dork:

1. Mở Firefox ESR trong container `CS1`, đăng ký hộp thư `osintlab123@protonmail.com` trên ProtonMail.
2. Dùng hộp thư trên đăng ký tài khoản `osinlab353` trên Pastebin và GitHub, mở email xác minh lúc `09:47` và kiểm tra trang hồ sơ Pastebin ở trạng thái chưa có bài đăng.
3. Đăng nhập portal DuckDNS, nhập subdomain `osint-lab` và bấm `add domain` để gán DNS record `A` về địa chỉ `45.87.213.227`.
4. Kiểm tra phân giải tên miền từ terminal Kali Linux bằng lệnh `dig`, đồng thời tra cứu lặp lại sau thời gian quan sát lúc `12/11/2026 07:47:55 UTC` để xác nhận bản ghi `A` vẫn giữ nguyên với `TTL 60 giây`:

![Hình 1.1: Hộp thư ProtonMail nhận liên kết xác minh đăng ký tài khoản Pastebin lúc 09:47](../../../data/cs1/assets/account-proton-email.png)

*Hình 1.1 (`account-proton-email.png`)*

Ảnh chụp hộp thư xác nhận thời điểm khởi tạo `09:47` ngày `01/11/2026` và luồng xác thực email từ `noreply@pastebin.com` tới `osintlab123@protonmail.com`, xác nhận thời điểm tạo tài khoản trước khi đặt mồi.

![Hình 1.2: Hồ sơ tài khoản Pastebin ở trạng thái đã xác minh và chưa có bài đăng](../../../data/cs1/assets/account-pastebin.png)

*Hình 1.2 (`account-pastebin.png`)*

Trường `Email Status: Verified!` xác nhận tài khoản đã kích hoạt hợp lệ, còn mục `My Pastes: Nothing here yet...` ở cột bên phải cho thấy tài khoản chưa có bài đăng nào trước khi đặt mồi.

![Hình 1.3: Cấu hình tên miền mồi trên DuckDNS đã che thông tin tài khoản và token](../../../data/cs1/assets/duck-dns.png)

*Hình 1.3 (`duck-dns.png`)*

Giao diện DuckDNS ghi nhận tên miền `osint-lab.duckdns.org` được khởi tạo lúc `09:58:42` ngày `01/11/2026` và trỏ bản ghi `A` về địa chỉ `45.87.213.227`. Tài khoản quản trị và DuckDNS token được che trên bản ảnh nộp để tuân thủ OPSEC. Sau khi cấu hình, thực hiện kiểm tra phân giải tên miền bằng lệnh `dig`, đồng thời tra cứu lặp lại sau thời gian quan sát lúc `12/11/2026 07:47:55 UTC` cho thấy bản ghi `A` vẫn giữ nguyên với `TTL 60 giây`:

```bash
dig osint-lab.duckdns.org A +noall +answer | tee ~/osint-cases/case-01/raw/duckdns_dig.txt
```

![Hình 1.4: Kiểm tra phân giải tên miền DuckDNS bằng lệnh dig](../../../data/cs1/assets/01-setup-duckdns-dig.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Hiện mới có tệp kết quả chữ `duckdns_dig.txt` ghi nhận IP `45.87.213.227`. Cần chụp ảnh terminal chạy lệnh `dig osint-lab.duckdns.org` hiển thị đầy đủ phần `QUESTION SECTION` và `ANSWER SECTION` trả về bản ghi `A`. Lưu tệp tại `data/cs1/assets/01-setup-duckdns-dig.png`.

```mermaid
sequenceDiagram
    participant VM as Kali Linux VM
    participant DNS as DNS Resolver qua Tor
    VM->>DNS: dig osint-lab.duckdns.org A
    DNS-->>VM: ANSWER SECTION: 45.87.213.227
```

**Hình 1.4a:** Luồng phân giải tên miền DuckDNS qua DNS Resolver của mạng Tor.

Kết quả phân giải cho thấy truy vấn `A record` đi qua bộ phân giải của Whonix Gateway vẫn nhận đúng địa chỉ IP điểm thoát đã đăng ký mà không làm lộ DNS nội địa của máy Host.

### 4.2. Cấu hình DNS Canarytoken và dữ liệu mồi

Bước này khởi tạo bẫy thụ động `CANARY_DNS`, kiểm thử xác nhận hệ thống gửi email cảnh báo hoạt động bình thường, sau đó tạo hai tệp `lab.env` và `config.env` theo cấu trúc ở mục `2.2` và băm `SHA-256` gốc trước khi công khai:

1. Truy cập `canarytokens.org`, chọn loại token `DNS token`, nhập email nhận cảnh báo `osintlab123@protonmail.com` cùng nhãn gợi nhớ `OSINT-LAB-CS1`, rồi tạo token để nhận hostname `eey9unjzh3rvce4lqafzhpt0x.canarytokens.com`.
2. Chạy thử một lượt `dig eey9unjzh3rvce4lqafzhpt0x.canarytokens.com` để kiểm tra luồng gửi email cảnh báo và đánh dấu loại trừ email thử này khỏi tập `50` cảnh báo phân tích sau này.
3. Tạo hai tệp `lab.env` và `config.env` theo đúng nội dung tại mục `2.2`, sau đó chạy lệnh `sha256sum` để lưu hash `SHA-256` gốc.

![Hình 1.5: Khởi tạo DNS Canarytoken và cảnh báo kỹ thuật về địa chỉ IP của DNS server](../../../data/cs1/assets/create_token_canary.png)

*Hình 1.5 (`create_token_canary.png`)*

Giao diện khởi tạo Canarytoken hiển thị cảnh báo kỹ thuật quan trọng: địa chỉ IP nguồn ghi nhận trong cảnh báo là **IP của máy chủ DNS**, không phải địa chỉ IP của người dùng cuối. Do đó khi phân tích cảnh báo, IP ghi nhận được chỉ là IP của DNS Resolver chứ không phải IP của người chạy công cụ quét.

![Hình 1.6: Cảnh báo kiểm thử DNS Canarytoken tại thời điểm thiết lập](../../../data/cs1/assets/alert-Canary.png)

*Hình 1.6 (`alert-Canary.png`)*

Thư cảnh báo từ `noreply@canarytokens.org` xác nhận đường gửi cảnh báo về hộp thư hoạt động bình thường với `Reminder: OSINT-LAB-CS1` và `Source IP 45.87.213.228`. Do phát sinh trong quá trình kiểm thử thiết lập, cảnh báo này được đánh dấu để loại trừ khỏi tập `50` cảnh báo phân tích sau khi rò rỉ.

![Hình 1.7: Nội dung tệp cấu hình dữ liệu mồi lab.env](../../../data/cs1/assets/fake-data.png)

*Hình 1.7 (`fake-data.png`)*

Ảnh chụp màn hình lệnh `cat lab.env` trên Kali Linux xác nhận đầy đủ `09` dòng cấu hình giả lập đã thiết kế ở mục `2.2`. Sau khi hoàn tất soạn tệp mồi, tính hash `SHA-256` gốc để đối chiếu toàn vẹn:

```bash
sha256sum lab.env config.env > ~/osint-cases/case-01/raw/seed-files.sha256
```

> **[SỐ LIỆU CẦN XÁC NHẬN KHI CHẠY THẬT]:** Giá trị chuỗi băm `SHA-256` của `lab.env` và `config.env` trong tệp `seed-files.sha256` cần được đối chiếu và điền vào bảng Evidence Index khi tái lập vòng chạy mới có đủ hai tệp gốc.

### 4.3. Đăng tải dữ liệu mồi lên nền tảng công khai

Bước này đưa hai bản mồi lên Pastebin và GitHub Gist ở chế độ công khai để bắt đầu giai đoạn thu thập OSINT và theo dõi lưu lượng truy vấn tự động từ Internet.

1. **Kênh Pastebin:** Đăng tải nội dung tệp `lab.env` ở chế độ công khai, không đặt thời hạn hết hạn, bằng tài khoản `osinlab353` vào ngày `01/11/2026`.

![Hình 1.8: Bài đăng chứa tệp cấu hình giả OSINT-LAB-CS1-env trên Pastebin](../../../data/cs1/assets/post-pastebin.png)

*Hình 1.8 (`post-pastebin.png`)*

Ảnh chụp xác nhận bài đăng mang tiêu đề `OSINT-LAB-CS1-env`, dung lượng `0.32 KB`, thời hạn `NEVER`, và hiển thị ngay trong mục `My Pastes` ở trạng thái công khai.

2. **Kênh GitHub Gist:** Đẩy tệp `config.env` chứa khóa giả định dạng AWS ở dòng `8` lên GitHub Gist công khai lúc `07/11/2026 14:26:31Z`:

```bash
mkdir -p ~/osint-cases/case-01/raw/gist_repo
cd ~/osint-cases/case-01/raw/gist_repo
git init
git config user.name "<LAB_GITHUB_USER>"
git config user.email "osintlab123@protonmail.com"
cp ../config.env .
git add config.env
git commit -m "Add initial lab config"
git remote add origin <GIST_REMOTE_URL>
git push -u origin main
git log -1 --format=fuller > ~/osint-cases/case-01/logs/gist_commit_metadata.txt
```

![Hình 1.9: Commit tệp config.env lên GitHub Gist](../../../data/cs1/assets/01-seeding-gist-commit.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp màn hình giao diện web của GitHub Gist công khai hoặc cửa sổ terminal chạy `git log -1 --format=fuller` hiển thị rõ tên tệp `config.env`, mã commit `b94dae7...`, tên tác giả lab và dấu thời gian đăng tải. Lưu tệp tại `data/cs1/assets/01-seeding-gist-commit.png`.

```mermaid
flowchart LR
    Local["config.env trên Kali VM"] -->|"git commit và push"| Gist["GitHub Gist công khai"]
    Gist -->|"Lộ metadata commit và dòng 8"| Target["Đối tượng thu thập OSINT"]
```

**Hình 1.9a:** Chuỗi đẩy dữ liệu mồi `config.env` lên GitHub Gist công khai.

Thao tác `git push` công khai tệp cấu hình giả kèm siêu dữ liệu commit, tạo điểm khởi đầu hợp pháp cho bước quét bí mật bằng Gitleaks và phân tích liên kết từ địa chỉ email tác giả.

## 5. Kế hoạch Công cụ và Dữ liệu Dự kiến

**Bảng 5:** Kế hoạch phân bổ công cụ OSINT và đầu ra dự kiến cho Case Study 1.

| Công cụ | Nhóm nhiệm vụ | Mục đích thực hiện | Đầu ra dự kiến |
| :--- | :--- | :--- | :--- |
| `gitleaks` | Phát hiện bí mật | Quét lịch sử commit Gist tìm chuỗi khớp rule bí mật | `raw/gitleaks_report.json` |
| Dork qua `scan_lab.py` | Thu thập thụ động | Tìm bài đăng rò rỉ theo tên miền và email lab | `raw/scan_log.json` |
| `sherlock` | Pivot tài khoản | Tìm kiếm tài khoản theo username từ metadata Git | `raw/sherlock.txt` |
| HaveIBeenPwned | Kiểm tra rò rỉ email | Tra cứu lịch sử rò rỉ của hộp thư lab | `logs/hibp_status.log` |
| Canarytoken Portal | Bẫy thụ động | Xuất lịch sử truy vấn DNS trong `48–72 giờ` quan sát | `raw/canary_alerts.csv` |
