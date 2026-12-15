# Case Study 1: Báo cáo Điều tra và Kết quả Thực nghiệm

## 1. Tóm tắt Kết quả

Nhóm nghiên cứu mô phỏng sự cố lộ tệp cấu hình `.env` trên Pastebin (`01/11/2026`) và GitHub Gist (`07/11/2026`), kèm DNS Canarytoken làm bẫy thụ động. Kết quả thu thập ghi nhận `01` phát hiện khóa giả định dạng AWS trong lịch sử commit của GitHub Gist bằng Gitleaks, xác nhận `02` tài khoản thuộc danh tính lab trên tổng số `44` kết quả Sherlock từ metadata commit Git, và thu nhận `50` cảnh báo DNS từ `41` địa chỉ IP resolver khác nhau trong khoảng `63 giờ` quan sát. Dữ liệu thực nghiệm cho thấy quét tĩnh mã nguồn phát hiện ngay lập tức bí mật khớp định dạng đã biết, bẫy DNS thụ động ghi nhận nhịp truy vấn tự động theo chu kỳ `~5 giờ` từ hạ tầng đám mây AWS, đồng thời chỉ ra giới hạn suy luận khi dùng chung một Canarytoken cho nhiều kênh.

## 2. Quy trình Thực thi, Công cụ và Kết quả Thu thập

### 2.1. Môi trường thực thi, danh mục công cụ và dòng thời gian

Quá trình thu thập và đóng gói bằng chứng được vận hành trên hạ tầng máy ảo cô lập cài đặt theo `cai-dat-lab.md`:

**Bảng 1:** Cấu hình môi trường phòng lab cô lập khi điều tra Case Study 1.

| Thành phần môi trường | Cấu hình vận hành | Mục đích cô lập |
| :--- | :--- | :--- |
| Máy Host | Windows 11, Proton VPN giao thức `WireGuard` bật `Kill Switch` | Ẩn IP thật ở lớp mạng ngoài |
| Cổng định tuyến | Whonix Gateway CLI, `1280 MB RAM`, `1 vCPU` | Ép toàn bộ TCP và DNS đi qua Tor |
| Máy trạm thực thi | Kali Linux VM, `3584 MB RAM`, `2 vCPU`, `Internal Network: Whonix` | Chạy công cụ OSINT tách biệt khỏi Host |
| Trạng thái và trình duyệt | Snapshot `clean-baseline`; Firefox ESR dùng `Container CS1`, tắt WebRTC | Chống nhiễu chéo và cô lập cookie |

Danh mục đầy đủ các công cụ đã sử dụng trong Case Study 1:

**Bảng 2:** Bộ công cụ thu thập và đầu ra lưu trữ trong Case Study 1.

| Công cụ | Chức năng chính | Đầu ra lưu trữ | Ghi chú thực thi |
| :--- | :--- | :--- | :--- |
| `dig` | Kiểm tra phân giải bản ghi `A` của tên miền mồi | `duckdns_dig.txt` | Xác nhận IP `45.87.213.227`, `TTL 60 giây` |
| `git` | Đẩy tệp `config.env` lên GitHub Gist công khai | Commit `b94dae7` | Tạo nguồn dữ liệu đối chứng trên Gist |
| `gitleaks` | Quét bí mật và metadata commit Git | `gitleaks_report.json` | Phát hiện `01` khóa giả định dạng AWS |
| `scan_lab.py` (Dork) | Truy vấn tìm kiếm thụ động trên DuckDuckGo | `scan_log.json` | Không tìm thấy bài đăng mồi |
| `HaveIBeenPwned` | Tra cứu lịch sử rò rỉ email lab | `scan_log.json` (mục `hibp_check`) | Bỏ qua do API v3 kiểm tra email yêu cầu khóa trả phí |
| `sherlock` (`0.16.0`) | Tìm tài khoản theo username trên các nền tảng | `sherlock.txt` | Trả về `44` liên kết, xác nhận `02` tài khoản lab |
| Canarytoken Portal | Ghi nhận lượt phân giải DNS thụ động | `canary_alerts.csv` | Thu được `50` cảnh báo từ `41` IP resolver |
| `sha256sum` và `tar` | Tạo hash `SHA-256` toàn vẹn và nén gói bằng chứng | `evidence.sha256`, `case-01-evidence.tar.gz` | Đóng gói dữ liệu trước khi khôi phục snapshot |

Dòng thời gian giai đoạn thu thập và phân tích:

**Bảng 3:** Nhật trình thực hiện thu thập và quan sát Case Study 1.

| Thời điểm ghi nhận | Múi giờ nguồn | Hoạt động thực hiện | Tệp bằng chứng |
| :--- | :--- | :--- | :--- |
| `07/11/2026 14:26:31Z` | `UTC` | Công khai `config.env` trên GitHub Gist làm điểm mốc quét | Metadata commit `b94dae7` |
| `07/11/2026 14:27:22` | Giờ máy ảo Kali | Chạy `scan_lab.py` gồm Dork, Gitleaks, HIBP và chạy Sherlock | `scan_log.png`, `gitleaksRp.png`, `sherlock.png`, `sherlock` |
| `08–11/11/2026` | Giờ xuất Canarytokens | Thu nhận `50` cảnh báo DNS và xuất bản đồ phân bố IP | `canary_alerts.csv`, `canary_alerts_map.png` |

### 2.2. Kết quả và phân tích theo từng công cụ

#### 2.2.1. Quét bí mật và tìm kiếm bề mặt với `Gitleaks`, `Dork` và `HaveIBeenPwned`

Khởi tạo thư mục lưu trữ trên Kali Linux theo múi giờ chuẩn `UTC`, quét toàn bộ lịch sử commit của repository GitHub Gist bằng `gitleaks` và chạy kịch bản tổng hợp `scan_lab.py`:

```bash
mkdir -p ~/osint-cases/case-01/{raw,logs,screenshots}
cd ~/osint-cases/case-01/raw/gist_repo
date -u +"%Y-%m-%dT%H:%M:%SZ" | tee ~/osint-cases/case-01/logs/gitleaks_run.log
gitleaks detect --source . --report-path ~/osint-cases/case-01/raw/gitleaks_report.json --report-format json -v 2>&1 | tee -a ~/osint-cases/case-01/logs/gitleaks_run.log
cd ~/osint-cases/case-01
python3 scan_lab.py --target osint-lab.duckdns.org --out raw/scan_log.json 2>&1 | tee logs/scan_lab.log
```

Kết quả ghi nhận theo từng thành phần trong bước quét tự động:
1. **Gitleaks:** Phát hiện `01` trường hợp khớp rule `aws-access-token` đối với chuỗi khóa giả `AKIA1234567890ABCDEF` tại tệp `config.env` dòng `8`, cột `9–28`, giá trị `entropy 4.08`, trong commit `b94dae719c8ff948bbd8104d17c187325d256216` lúc `2026-11-07T14:26:31Z`. Lần quét cũng làm lộ metadata tác giả commit gồm `osinlab353` và `osintlab123@protonmail.com`. Về độ phủ, bản Pastebin dùng khóa giữ chỗ `AKIA_FAKE_LAB_KEY_01` chưa được quét bằng Gitleaks, còn các trường mật khẩu `DB_PASS` và `SMTP_PASS` không khớp rule mặc định nên không tạo cảnh báo.
2. **Dork trên DuckDuckGo:** Truy vấn thụ động theo tên miền mồi và email lab trên Pastebin không trả về kết quả dù bài đăng đã công khai `6 ngày`; truy vấn trên Gist chỉ trả về các trang Wikipedia không liên quan.
3. **HaveIBeenPwned:** Bỏ qua bước kiểm tra do API v3 kiểm tra email của HIBP yêu cầu khóa thương mại trả phí; do đó không thể kết luận hộp thư chưa từng bị lộ.

![Hình 2.1: Log chạy script tự động scan_lab.py gồm Dork, Gitleaks và HIBP](../../../data/cs1/assets/scan_log.png)

*Hình 2.1 (`scan_log.png`)*

Tệp `scan_log_2026-11-07_14-27-22.json` ghi nhận trường `hibp_check: "Skipped (No API Key)"`, mảng `dorks.pastebin` rỗng và mảng `dorks.gist` trả về `03` URL không liên quan thuộc `wikipedia.org`. Nền cửa sổ terminal cũng ghi nhận cảnh báo `RuntimeWarning` do gói `duckduckgo_search` đã đổi tên sang `ddgs`.

![Hình 2.2: Kết quả quét Gitleaks phát hiện khóa giả trong tệp config.env](../../../data/cs1/assets/gitleaksRp.png)

*Hình 2.2 (`gitleaksRp.png`)*

Tệp `gitleaks_report.json` ghi nhận đầy đủ chữ ký phát hiện `Fingerprint` gắn với commit `b94dae719c8ff948bbd8104d17c187325d256216`, giá trị `Entropy: 4.0841837` và cặp metadata định danh `Author: osinlab353` cùng `Email: osintlab123@protonmail.com`.

#### 2.2.2. Tìm kiếm tài khoản theo username với `Sherlock`

Sử dụng username `osinlab353` thu được từ metadata commit Git ở bước trên làm đầu vào cho công cụ `sherlock` phiên bản `0.16.0`:

```bash
date -u +"%Y-%m-%dT%H:%M:%SZ" | tee ~/osint-cases/case-01/logs/sherlock_run.log
sherlock osinlab353 --timeout 10 --output ~/osint-cases/case-01/raw/sherlock.txt 2>&1 | tee -a ~/osint-cases/case-01/logs/sherlock_run.log
```

Công cụ trả về `44` kết quả trên các nền tảng công khai. Đối chiếu thủ công xác nhận `02` tài khoản thuộc danh tính lab gồm Pastebin và GitHub, đạt tỷ lệ xác nhận `4,5%`; `42` kết quả còn lại chưa có Ground Truth nên không kết luận là False Positive và không điều tra tiếp các tài khoản ngoài lab.

![Hình 2.3: Kết quả tìm kiếm tài khoản theo username bằng Sherlock](../../../data/cs1/assets/sherlock.png)

*Hình 2.3 (`sherlock.png`)*

Ảnh kết quả dòng lệnh `sherlock osinlab353 --timeout 10` ở phiên bản `0.16.0` trả về `44` liên kết hồ sơ, trong đó có `GitHub` và `Pastebin` thuộc danh tính lab bên cạnh `42` nền tảng ngoài phạm vi như `YouTube`, `Roblox`, `LinkedIn` và `TryHackMe`.

#### 2.2.3. Theo dõi truy vấn DNS tự động qua `Canarytoken`

Sau khoảng `63 giờ` quan sát, xuất tệp `canary_alerts.csv` từ giao diện quản trị Canarytoken trong container `CS1` vào `~/osint-cases/case-01/raw/canary_alerts.csv`. Hệ thống ghi nhận `50` cảnh báo DNS từ `41` địa chỉ IP resolver khác nhau, toàn bộ đều không phải Tor relay và `50/50` thuộc dải mạng hosting:

**Bảng 4:** Thống kê tổng hợp cảnh báo DNS Canarytoken thu nhận được.

| Chỉ số thống kê | Giá trị ghi nhận |
| :--- | :--- |
| Tổng số cảnh báo | `50` trên kênh DNS, `0` Tor relay |
| Số IP resolver khác nhau | `41` |
| Khoảng thời gian quan sát | `2026-11-08 14:29:39` đến `2026-11-11 05:28:06` |
| Amazon AWS (`AS14618`) | `35` lượt chiếm `70%`, `28` IP tại Ashburn, VA |
| Google (`AS15169`) | `05` lượt |
| Cloudflare (`AS13335`) | `05` lượt |
| DigitalOcean (`AS14061`) | `02` lượt |
| `i3D.net`, `Packet Clearing House`, `WoodyNet` | Mỗi ASN `01` lượt |
| Phân bố địa lý và loại mạng | Hoa Kỳ `48`, Singapore `02`; `50/50` là mạng hosting |

Phân tích chuỗi thời gian tách `50` cảnh báo thành hai giai đoạn:
- **Giai đoạn A:** Gồm `08` cảnh báo xuất hiện từ `14:29:39` đến `14:29:41` ngày `08/11` từ `07` IP resolver thuộc Google, Cloudflare, Packet Clearing House, i3D và WoodyNet trong vòng `2 giây`, cách commit Gist khoảng `24 giờ`. Mẫu truy vấn đồng thời qua nhiều resolver công cộng phù hợp với thao tác kiểm tra thủ công nên được tách riêng là nhóm chưa xác định nguồn.
- **Giai đoạn B:** Gồm `42` cảnh báo từ `15:17` ngày `08/11` trở đi. Trong đó `35` cảnh báo thuộc Amazon AWS `AS14618` tập trung thành `14` cụm gồm `2–4` cảnh báo trong vòng `1 giây` theo chu kỳ đều từ `4 giờ 37 phút` đến `5 giờ 41 phút`, tương đương nhịp `~5 giờ`, kèm một cụm bổ sung lúc `08:34` ngày `09/11`.
- **Loại trừ nhiễu lúc thiết lập:** Cảnh báo thử nghiệm ghi nhận lúc thiết lập từ IP `45.87.213.228` cùng bản ghi `A` của tên miền mồi `45.87.213.227` đều thuộc nhà cung cấp hosting `M247` tại Tokyo, khớp với điểm thoát Proton VPN sử dụng khi khởi tạo lab, nên đã được loại khỏi tập `50` cảnh báo phân tích.

![Hình 2.4: Bản đồ phân bố địa lý các IP resolver từ dữ liệu Canarytoken](../../../data/cs1/assets/canary_alerts_map.png)

*Hình 2.4 (`canary_alerts_map.png`)*

Giao diện bản đồ của `DNS Canarytoken ID: eey9unjzh3rvce4lqafzhpt0x` phân cụm `50` lượt phân giải thành `39` lượt tại Bờ Đông Hoa Kỳ, `07` lượt tại khu vực Trung tâm Hoa Kỳ, `02` lượt tại Bờ Tây Hoa Kỳ và `02` lượt tại Singapore, khớp với tổng số liệu thống kê trong `canary_alerts.csv`.

### 2.3. Đóng gói toàn vẹn bằng chứng và khôi phục Lab

Sau khi hoàn tất thu thập, tính hash `SHA-256` cho toàn bộ tệp trong `raw/`, `logs/`, `screenshots/`, nén thành tệp lưu trữ `case-01-evidence.tar.gz`, đưa ra thư mục trao đổi `<VM_EXCHANGE_DIR>` khi đã ngắt mạng máy ảo và khôi phục cả Whonix Gateway lẫn Kali Linux về snapshot `clean-baseline`:

```bash
cd ~/osint-cases/case-01
find raw/ logs/ screenshots/ -type f | sort | xargs sha256sum > evidence.sha256
tar -czvf case-01-evidence.tar.gz raw/ logs/ screenshots/ evidence.sha256
```

## 3. Phân tích Liên kết và Đánh giá Độ tin cậy

### 3.1. Chuỗi Pivot đã xác minh

Chuỗi liên kết hợp lệ bắt đầu từ metadata của commit GitHub Gist làm lộ `email` và `username` của danh tính lab, sau đó dùng Sherlock để mở rộng sang các hồ sơ trực tuyến và đối chiếu thủ công với `02` tài khoản lab đã khởi tạo. Tên miền DuckDNS được quản lý tách biệt và không gắn liên kết trực tiếp với email lab.

```mermaid
flowchart LR
    Gist["GitHub Gist: config.env"] --> Gitleaks["Gitleaks: 01 phát hiện dòng 8"]
    Gist --> Commit["Metadata commit b94dae7: email và osinlab353"]
    Commit --> Sherlock["Sherlock: 44 kết quả"]
    Sherlock --> Confirmed["02 tài khoản xác nhận: GitHub và Pastebin"]
    Sherlock --> Unverified["42 kết quả chưa có Ground Truth"]
    Confirmed --> Paste["Pastebin: lab.env"]
    Gist --> Token["01 DNS Canarytoken chung"]
    Paste --> Token
    Token --> Alerts["50 cảnh báo DNS / 41 IP resolver khác nhau"]
```

![Hình 2.5: Sơ đồ phân tích liên kết chuẩn hóa của Case Study 1](../../../data/cs1/assets/02-dieu-tra-pivot-graph.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Ảnh `graph.png` cũ trong bộ dữ liệu gốc gộp nhầm nhãn `44` kết quả Sherlock và chưa tách rõ nhóm chưa có Ground Truth. Cần xuất lại sơ đồ mới theo đúng cấu trúc Mermaid tại mục 3.1 và lưu thành `data/cs1/assets/02-dieu-tra-pivot-graph.png`.

### 3.2. Bảng phát hiện và đánh giá Admiralty Code

**Bảng 5:** Tổng hợp phát hiện và đánh giá độ tin cậy Admiralty Code.

| Mã phát hiện | Quan sát thực tế | Bằng chứng đối chiếu | Admiralty Code | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- |
| `F-01` | Tệp `config.env` dòng 8 chứa chuỗi khớp định dạng AWS key với entropy `4,08` | `gitleaksRp.png`, `scan_log.png` | `A1` | Chứng minh khớp rule định dạng, không chứng minh khóa có hiệu lực truy cập |
| `F-02` | Username từ commit Git xuất hiện trên `02` nền tảng thuộc sở hữu lab | `sherlock.png`, `sherlock` | `B2` | `42` kết quả còn lại chưa có Ground Truth nên chưa loại trừ được trùng tên ngẫu nhiên |
| `F-03` | Hostname Canarytoken bị phân giải `50` lần từ `41` IP resolver theo nhịp `~5 giờ` | `canary_alerts.csv`, `canary_alerts_map.png` | `B3` | `41` là số IP resolver, không phải số người tấn công; không tách biệt được kênh Pastebin hay Gist |

Giải thích tiêu chí chấm điểm Admiralty Code:
- **`F-01` đạt `A1`:** Nguồn dữ liệu từ tệp cấu hình Gist do chính lab tạo và đầu ra Gitleaks được xác minh trực tiếp bằng mắt qua ảnh chụp màn hình và thông số commit.
- **`F-02` đạt `B2`:** Công cụ Sherlock có độ tin cậy tốt đối với các nền tảng lớn nhưng dễ sinh kết quả nhiễu ở các trang web trả về mã `200 OK` giả; `02` tài khoản lab đã được đối chiếu xác nhận thủ công.
- **`F-03` đạt `B3`:** Log CSV từ Canarytokens phản ánh chính xác sự kiện phân giải DNS ở tầng resolver, nhưng thông tin suy ra về hành vi quét tự động mới đạt mức có thể hợp lý do thiếu token đối chứng và dùng chung một token cho hai kênh.

### 3.3. Đánh giá Tác động và Mức độ Rủi ro

Dựa trên các phát hiện đã xác minh ở mục `3.2`, nếu sự cố lộ tệp cấu hình `.env` tương tự xảy ra trên hệ thống vận hành thật của một tổ chức, tác động trực tiếp lên tính bí mật, tính toàn vẹn và tính sẵn sàng được phân tích theo bốn nhóm tài sản sau:

**Bảng 6:** Đánh giá mức độ rủi ro và tác động của các dấu vết rò rỉ.

| Tài sản hoặc dấu vết rò rỉ | Kênh phát hiện và bằng chứng | Mức độ rủi ro | Tác động ước tính nếu xảy ra trên hệ thống thật |
| :--- | :--- | :--- | :--- |
| Khóa truy cập định dạng AWS (`AKIA...`) | `Gitleaks` phát hiện dòng `8` tệp `config.env` trong lịch sử commit Gist | Cao | Kẻ tấn công có thể chiếm quyền dịch vụ đám mây, trích xuất dữ liệu lưu trữ hoặc tạo tài nguyên gây thiệt hại chi phí |
| Biến mật khẩu `DB_PASS` và `SMTP_PASS` | Tồn tại trong tệp `config.env` và `lab.env` nhưng bị rule mặc định `Gitleaks` bỏ sót | Cao | Nguy cơ truy cập trái phép cơ sở dữ liệu nội bộ, đánh cắp dữ liệu khách hàng hoặc lạm dụng máy chủ thư gửi email giả mạo |
| Danh tính `osinlab353` và email `osintlab123@protonmail.com` | `metadata` commit Git kết hợp `Sherlock` xác nhận `02` tài khoản lab | Trung bình | Cho phép mở rộng điều tra chéo sang các nền tảng khác, phục vụ tấn công dò mật khẩu lặp lại hoặc lừa đảo có chủ đích |
| Tên miền mồi và tốc độ thu thập tự động | `50` cảnh báo DNS Canarytoken từ `41` IP resolver theo chu kỳ `~5 giờ` | Cao | Chứng minh mã độc và trình quét công khai thu thập dữ liệu chỉ sau vài giờ đăng tải, khiến việc xóa bài đăng muộn mất tác dụng |

Về mặt vận hành, khoảng trễ giữa thời điểm công khai bí mật và lúc trình quét tự động tiếp cận là rất ngắn; do đó tổ chức không thể chỉ dựa vào việc xóa tệp công khai mà bắt buộc phải coi toàn bộ khóa và mật khẩu trong tệp `.env` bị lộ là đã mất an toàn ngay tại thời điểm commit.

## 4. Đóng góp của Case Study 1 cho Automated OSINT Platform

Kết quả thực nghiệm của Case Study 1 xác định ba yêu cầu thiết kế trực tiếp cho các module trong `platform/`:
1. **Adapter phát hiện bí mật (`Gitleaks`):** Cần chạy quét đầy đủ lịch sử commit Git thay vì chỉ quét tệp hiện hành, đồng thời bổ sung rule tùy chỉnh cho các biến mật khẩu dạng `DB_PASS`, `SMTP_PASS` vốn bị rule mặc định bỏ sót.
2. **Module Pivot danh tính (`Sherlock`):** Không được tự động gắn nhãn chắc chắn cho toàn bộ kết quả `200 OK` trả về; hệ thống cần đánh dấu trạng thái chờ xác minh và lưu nguồn đối chứng trước khi vẽ cạnh liên kết trên đồ thị.
3. **Bộ lưu trữ bằng chứng (`Raw Store`):** Việc thất lạc `scan_lab.py`, `gitleaks_report.json` và `scan_log_2026-11-07_14-27-22.json` trong lần chạy thủ công chứng minh nền tảng phải tự động ghi raw output kèm `SHA-256` và múi giờ `UTC` ngay khi tác vụ kết thúc.

## 5. Kết luận, Hạn chế và Khuyến nghị

### 5.1. Kết luận

- **Phát hiện rò rỉ:** Gitleaks phát hiện chính xác khóa giả định dạng AWS trong lịch sử commit Gist; truy vấn Dork thụ động trên công cụ tìm kiếm không phát hiện được bài đăng Pastebin trong thời gian quan sát do độ trễ lập chỉ mục.
- **Kỹ thuật Pivot:** Metadata từ commit Git cho phép liên kết email với username và xác nhận được `02` tài khoản thuộc lab trên tổng số `44` kết quả Sherlock.
- **Giám sát Canarytoken:** Nhịp phân giải `42` lượt ở Giai đoạn B từ các cụm IP AWS theo chu kỳ `~5 giờ` cho thấy hostname mồi bị trình quét tự động thu thập theo lịch đều, nhưng không đủ cơ sở để xác định ai vận hành hay mục đích tấn công.

### 5.2. Hạn chế thực nghiệm

1. Thời gian quan sát ngắn trong khoảng `63 giờ` và chưa có Canarytoken đối chứng chưa từng đăng công khai để đo nhiễu nền.
2. Sử dụng chung một DNS Canarytoken cho cả Pastebin và GitHub Gist nên không phân định được kênh nào bị trình quét thu thập.
3. Địa chỉ IP ghi nhận bởi DNS Canarytoken là IP của DNS Resolver dùng chung trên hạ tầng đám mây, không phản ánh IP đầu cuối.
4. Cụm cảnh báo ở Giai đoạn A và cảnh báo thử lúc thiết lập được tách riêng bằng phân tích sau thu thập do thiếu log thao tác đồng bộ của nhóm.
5. Thư viện bọc tìm kiếm DuckDuckGo sử dụng trong script đã lỗi thời và công cụ tìm kiếm có độ trễ lập chỉ mục.
6. Gitleaks chỉ quét repository Gist và chỉ bắt các định dạng bí mật khớp rule mặc định; bản Pastebin chưa được quét và `DB_PASS`, `SMTP_PASS` không tạo cảnh báo.
7. Chưa kiểm tra được HaveIBeenPwned do thiếu khóa API thương mại.
8. Sherlock trả về lượng lớn kết quả chưa xác minh trong khi không có Ground Truth cho `42` tài khoản ngoài lab.
9. Mốc thời gian xuất từ Canarytokens chưa được chuẩn hóa đồng bộ với đồng hồ Kali VM và thời điểm commit Gist.

### 5.3. Khuyến nghị kỹ thuật và Lộ trình Khắc phục

Để xử lý triệt để sự cố rò rỉ bí mật tương tự trên hệ thống thật, quy trình ứng phó và phòng ngừa được chia thành ba pha theo thứ tự ưu tiên:

1. **Ứng phó khẩn cấp (`0–1 giờ` đầu):** Thu hồi và xoay vòng ngay lập tức toàn bộ khóa truy cập `AWS`, mật khẩu cơ sở dữ liệu `DB_PASS` và mật khẩu thư tín `SMTP_PASS` có trong tệp bị lộ trước khi tiến hành điều tra nguyên nhân; đồng thời rà soát `log` truy cập dịch vụ đám mây và cơ sở dữ liệu để phát hiện các phiên đăng nhập bất thường.
2. **Làm sạch và cô lập (`1–24 giờ` tiếp theo):** Xóa bài đăng trên nền tảng chia sẻ công khai và sử dụng công cụ viết lại lịch sử Git như `git filter-repo` để loại bỏ hoàn toàn tệp `.env` khỏi mọi commit cũ, sau đó ép đẩy lại kho lưu trữ và cập nhật thông báo thu hồi khóa cho đội vận hành.
3. **Phòng ngừa và phát hiện dài hạn:** Tích hợp `Gitleaks` hoặc `TruffleHog` kèm rule tùy chỉnh cho `DB_PASS`, `SMTP_PASS` vào pre-commit hook và pipeline CI/CD; nạp bí mật qua trình quản lý tập trung thay vì lưu cứng trong mã nguồn; khi giám sát bẫy thụ động cần tạo Canarytoken riêng cho từng kênh kèm token đối chứng nội bộ và đồng bộ toàn bộ `log` theo múi giờ `UTC`.

### 5.4. Danh mục Bằng chứng

**Bảng 7:** Danh mục bằng chứng và mã băm kiểm chứng toàn vẹn SHA-256.

| Mã bằng chứng | Tên tệp | Giai đoạn | SHA-256 | Nội dung minh chứng |
| :--- | :--- | :--- | :--- | :--- |
| `EV-01` | `account-proton-email.png` | Thiết lập | Chờ đối chiếu manifest mới | Hộp thư xác minh đăng ký Pastebin |
| `EV-02` | `account-pastebin.png` | Thiết lập | Chờ đối chiếu manifest mới | Hồ sơ Pastebin sạch trước đặt mồi |
| `EV-03` | `duck-dns.png`, `duckdns_dig.txt` | Thiết lập | Chờ đối chiếu manifest mới | Cấu hình DuckDNS đã che và bản ghi `A` |
| `EV-04` | `create_token_canary.png`, `alert-Canary.png` | Thiết lập | Chờ đối chiếu manifest mới | Tạo DNS Canarytoken và cảnh báo thử |
| `EV-05` | `fake-data.png`, `lab.env` | Thiết lập | Chờ đối chiếu manifest mới | Nội dung tệp cấu hình giả lập |
| `EV-06` | `post-pastebin.png` | Đặt mồi | Chờ đối chiếu manifest mới | Bài đăng `OSINT-LAB-CS1-env` trên Pastebin |
| `EV-07` | `scan_log.png` | Thu thập | Chờ đối chiếu manifest mới | Log chạy `scan_lab.py` |
| `EV-08` | `gitleaksRp.png` | Thu thập | Chờ đối chiếu manifest mới | Kết quả quét Gitleaks |
| `EV-09` | `sherlock.png`, `sherlock` | Thu thập | Chờ đối chiếu manifest mới | Kết quả Sherlock `44` liên kết |
| `EV-10` | `canary_alerts.csv`, `canary_alerts_map.png` | Phân tích | Chờ đối chiếu manifest mới | Dữ liệu `50` cảnh báo DNS và bản đồ |

> **[SỐ LIỆU CẦN XÁC NHẬN KHI CHẠY THẬT]:** Cột `SHA-256` sẽ được điền đầy đủ từ tệp `evidence.sha256` sau khi bổ sung đủ ảnh còn thiếu, khôi phục các tệp raw gốc gồm `scan_lab.py`, `gitleaks_report.json`, `scan_log_2026-11-07_14-27-22.json`, `gist_repo/` và đóng gói lại bộ bằng chứng Case Study 1.
