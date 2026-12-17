# Đánh giá Định lượng 15 Công cụ OSINT Trọng tâm

Tài liệu thực hiện thẩm định Tầng `2` đối với `15` công cụ CLI và API thuộc `6` nhóm kỹ thuật có khả năng tự động hóa cao, làm cơ sở lựa chọn bộ công cụ tích hợp vào `platform/`.

## 1. Phương pháp và Chỉ số Đo lường

Mỗi công cụ được đánh giá trong môi trường Kali Linux VM định tuyến qua Whonix Gateway (kèm đối chiếu trực tiếp từ máy chủ vật lý đối với các API chặn nút thoát Tor) trên các tập mục tiêu hợp pháp gồm `nmap.org`, `scanme.nmap.org` (`45.33.32.156`), `hackerone.com`, kho Git thử nghiệm `repo-thu-nghiem-v2`, danh tính thử nghiệm `osinlab353` / `osintlab123@protonmail.com` và tệp mẫu `company_profile.pdf`. Dữ liệu thô được lưu theo từng thư mục công cụ tại `data/tools/raw/` kèm mã băm `SHA-256` trước khi chuẩn hóa.

Hai chỉ số định lượng chính dùng để so sánh các công cụ cùng nhóm gồm tỷ lệ trùng lặp và độ chính xác phát hiện:

$$\text{Overlap}(A, B) = \frac{|A \cap B|}{|A \cup B|} \times 100\%$$

$$\text{Precision} = \frac{TP}{TP + FP}$$

Trong đó $A, B$ là tập kết quả chuẩn hóa của hai công cụ cùng nhóm, $TP$ là số phát hiện đúng theo tập đối chiếu chuẩn và $FP$ là số cảnh báo sai.

## 2. Hồ sơ Kỹ thuật 15 Công cụ Đánh giá

Bảng 1 tổng hợp phiên bản thực tế kiểm chứng trên Kali Linux `2026.3`, giấy phép, giao thức đầu ra và yêu cầu khóa API của `15` công cụ trọng tâm.

**Bảng 1:** Hồ sơ kỹ thuật `15` công cụ OSINT đánh giá ở Tầng `2`.

| Mã | Công cụ | Nhóm | Phiên bản / Giấy phép | Giao thức / Đầu ra | Yêu cầu khóa API |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `T01` | `Subfinder` | `01` | `v2.6.x` / MIT | CLI / JSONL | Tùy chọn |
| `T02` | `Amass` | `01` | `v5.1.3` / Apache-2.0 | CLI / TXT, DB | Tùy chọn |
| `T03` | `Recon-ng` | `08` | `v5.1.2` / GPL-3.0 | CLI và SQLite / CSV, JSON | Tùy chọn |
| `T04` | `theHarvester` | `01` | `v4.6.x` / GPL-2.0 | CLI / JSON, XML | Tùy chọn |
| `T05` | `httpx-toolkit` | `01` | `v1.6.x` / MIT | CLI / JSONL | Không |
| `T06` | `Shodan` | `02` | `v1.31.x` / MIT | CLI và API / JSON | Có |
| `T07` | `Censys` | `02` | API nền tảng `v3` / Apache-2.0 | REST API / JSON | Có |
| `T08` | `Maigret` | `03` | `v0.6.7` / MIT | CLI / JSON, TXT | Không |
| `T09` | `Sherlock` | `03` | `v0.16.0` / MIT | CLI / TXT, CSV | Không |
| `T10` | `Holehe` | `03` | `v1.61` / GPL-3.0 | CLI / TXT, CSV | Không |
| `T11` | `Gitleaks` | `06` | `v8.18.x` / MIT | CLI / JSON | Không |
| `T12` | `TruffleHog` | `06` | `v3.100.1` / AGPL-3.0 | CLI / JSONL | Không |
| `T13` | `ExifTool` | `07` | `v12.76` / Artistic-1.0 | CLI / JSON | Không |
| `T14` | `Metagoofil` | `07` | `v1.2.0` / GPL-2.0 | CLI / HTML, TXT | Không |
| `T15` | `SpiderFoot` | `08` | `v4.0` / MIT | CLI và Web / JSON, TXT | Tùy chọn |

## 3. Kết quả Đo đạc và So sánh Đối đầu theo Nhóm

### 3.1. Nhóm Trinh sát Tên miền và Kiểm chứng Sống (`T01`, `T02`, `T04`, `T05`)

Mục tiêu đối chiếu chính là tên miền hợp pháp `nmap.org` (kèm đối chiếu bổ sung trên `hackerone.com` cho `httpx-toolkit`), định tuyến qua Whonix Gateway trên mạng Tor như tổng hợp tại Bảng 2.

**Bảng 2:** Kết quả đo kiểm nhóm trinh sát tên miền và kiểm chứng sống.

| Công cụ | Thời gian (s) | Mã thoát | Tổng thu được | Ghi chú thực nghiệm | Đường dẫn lưu thô |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Subfinder` | `89,42` | `0` | `37` tên miền phụ | Ổn định qua Tor (trên `hackerone.com` thu `530` tên miền trong `89,31s`) | `data/tools/raw/subfinder/subfinder_nmap.txt` |
| `Amass` (`v5.1.3`) | `180,03` | `124` | `1` tên miền gốc | Quá thời gian `180s` qua Tor ở chế độ `-passive -timeout 2` | `data/tools/01-subfinder-amass.png` |
| `theHarvester` | `32,23` | `0` | `119` dòng xuất | Dùng nguồn `certspotter,rapiddns,urlscan,duckduckgo` | `data/tools/raw/theharvester/harvester_nmap.txt` |
| `crt.sh` (đối chiếu) | `10,73` | `0` | `5` tên miền | `issues.nmap.org`, `nmap.org`, `svn.nmap.org`, `www.nmap.org`, `www.svn.nmap.org` | `data/tools/raw/crtsh/crtsh_nmap2.txt` |
| `httpx-toolkit` | `~8,0` | `0` | `3 / 4` sống | Kiểm chứng `live_4.txt`: `docs` (`302`), `hackerone.com` (`302`), `api` (`200`) | `data/tools/raw/httpx/httpx_live4.txt` |

**Phân tích kỹ thuật:**

- Tập hợp hợp nhất từ `Subfinder` (`37`), `crt.sh` (`5`), `theHarvester` (`84` tên miền trích xuất) và `Recon-ng` (`13`) trên `nmap.org` đạt `115` tên miền duy nhất. Tỷ lệ trùng lặp $\text{Overlap}(\text{Subfinder}, \text{crt.sh}) = 4 / 38 = 10{,}5\%$ và $\text{Overlap}(\text{Subfinder}, \text{theHarvester}) = 7 / 114 = 6{,}1\%$, chứng minh không có công cụ đơn lẻ nào đạt độ phủ hoàn chỉnh.
- `Subfinder` và `theHarvester` hoạt động ổn định nhất qua Tor, trong khi `Amass v5.1.3` chạm ngưỡng `180,03s` (mã thoát `124`) do độ trễ truy vấn đồ thị qua mạng Tor và giới hạn `3,4 GiB` RAM của máy ảo.
- `crt.sh` phản hồi nhanh (`10,73s`) với `5` tên miền duy nhất khi ổn định, nhưng có thể gặp lỗi `502 Bad Gateway` lúc máy chủ quá tải nên cần cơ chế thử lại trong đường ống tự động.
- `httpx-toolkit` lọc chính xác các dịch vụ web đang phản hồi HTTP (`200`/`302`) khỏi danh sách tên miền thụ động.

![Hình 1: Đối chiếu kết quả liệt kê tên miền phụ bằng Subfinder, crt.sh, theHarvester và Amass trên nmap.org](../../../data/tools/01-subfinder-amass.png)

*Hình 1: Đối chiếu kết quả liệt kê tên miền phụ bằng `Subfinder`, `crt.sh`, `theHarvester` và `Amass` trên `nmap.org`.*

![Hình 2: Kết quả kiểm chứng trạng thái sống và tiêu đề HTTP bằng httpx-toolkit](../../../data/tools/02-httpx-live.png)

*Hình 2: Kết quả kiểm chứng trạng thái sống và tiêu đề HTTP bằng `httpx-toolkit`.*

### 3.2. Nhóm Dịch vụ Phơi lộ (`T06`–`T07`)

Mục tiêu đối chiếu là máy chủ thử nghiệm hợp pháp `45.33.32.156` (`scanme.nmap.org`). Thực nghiệm tách làm hai môi trường tại Bảng 3 để đánh giá ảnh hưởng của nút thoát Tor.

**Bảng 3:** Kết quả đối chiếu `Shodan` và `Censys` qua Tor và truy vấn trực tiếp trên `45.33.32.156`.

| Công cụ | Môi trường | Thời gian / Trạng thái | Mã thoát | Kết quả thu được | Đường dẫn lưu thô |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Shodan` CLI | Kali qua Tor (`185.220.101.57`) | `14,48s` / `HTTP 403` | `1` | Bị WAF chặn `Access denied (403 Forbidden)` | `data/tools/03-shodan-cli.png` |
| `Shodan` API | Host trực tiếp | `HTTP 200` | `0` | `5` cổng (`22, 80, 123, 9929, 31337`), `AS63949` (`Linode`), `138` CVE | `data/tools/raw/shodan/shodan_45.33.32.156.json` |
| `Censys` v3 API | Kali qua Tor (`185.220.101.57`) | `4,63s` / `HTTP 403` | `0` | Bị chặn `{"error":"Forbidden"}` qua nút thoát Tor | `data/tools/03-shodan-cli.png` |
| `Censys` v3 API | Host trực tiếp | `HTTP 200` | `0` | `AS63949`, WHOIS `LINODE`, reverse DNS `scanme.nmap.org`, `8` forward DNS | `data/tools/raw/censys/censys_45.33.32.156.json` |

**Phân tích kỹ thuật:** Cả `Shodan` và `Censys Platform v3` (dùng Personal Access Token qua header `Authorization: Bearer`) đều từ chối yêu cầu từ nút thoát Tor bằng mã `403 Forbidden`. Khi truy vấn từ đường truyền hợp lệ ngoài Tor, `Shodan` cung cấp chi tiết danh sách cổng mở và CVE tham chiếu, còn `Censys` bổ sung thông tin WHOIS tổ chức và bản ghi DNS xuôi/ngược.

![Hình 3: Đối chiếu truy vấn Shodan CLI và Censys Platform v3 qua Tor và trực tiếp trên 45.33.32.156](../../../data/tools/03-shodan-cli.png)

*Hình 3: Đối chiếu truy vấn `Shodan` CLI và `Censys` API v3 qua Tor và trực tiếp trên `45.33.32.156`.*

### 3.3. Nhóm Email và Username (`T08`–`T10`)

Mục tiêu đối chiếu là danh tính thử nghiệm của lab `osinlab353` và địa chỉ `osintlab123@protonmail.com` (có `02` tài khoản lab xác nhận trên `GitHub` và `Pastebin`) như trình bày tại Bảng 4.

**Bảng 4:** Kết quả đo kiểm nhóm điều tra email và định danh tài khoản.

| Công cụ | Thời gian (s) | Mã thoát | Tổng cảnh báo | Chi tiết thực nghiệm | Đường dẫn lưu thô |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Maigret` (`v0.6.7`) | `32,96` | `0` | `1` (`GitHubGist`) | Quét `59` trang đầu; ghi nhận `30,51%` lỗi mạng, `10,17%` từ chối truy cập qua Tor | `data/tools/raw/maigret/maigret_v2.txt` |
| `Sherlock` | `82,16` | `0` | `14` | Khớp `GitHub`, `Pastebin` và `12` nền tảng khác chưa có đối chiếu chuẩn | `data/tools/raw/sherlock/sherlock_v2.log` |
| `Holehe` | `28,89` | `0` | `121` trang kiểm tra | Qua Tor ghi nhận `0` `[+]`, `1` `[-]` (`blip.fm`) và `121` `[x]` giới hạn tốc độ | `data/tools/raw/holehe/holehe_full.txt` |

**Phân tích kỹ thuật:** `Sherlock` trả về nhiều liên kết hơn (`14` kết quả) nhưng dễ bao gồm các nền tảng trùng tên người dùng hoặc phản hồi `HTTP 200` mềm, đòi hỏi đối chiếu thủ công. `Maigret` kiểm tra chặt chẽ hơn nhưng nhạy cảm với lỗi mạng và tường lửa chống bot khi chạy qua Tor (`30,51% Request failed`, `6,78% Bot protection`). Đối với `Holehe`, thực nghiệm cho thấy phần lớn biểu mẫu quên mật khẩu giới hạn tốc độ đối với IP thoát Tor, do đó cần chạy từ IP sạch khi điều tra email.

![Hình 4: Kết quả truy vấn username osinlab353 bằng Sherlock và Maigret qua Tor](../../../data/tools/07-sherlock-maigret.png)

*Hình 4: Kết quả truy vấn tên tài khoản `osinlab353` bằng `Sherlock` và `Maigret` qua Tor.*

![Hình 5: Kết quả kiểm tra email osintlab123@protonmail.com bằng Holehe và tỷ lệ giới hạn tốc độ qua Tor](../../../data/tools/08-holehe-email.png)

*Hình 5: Kết quả kiểm tra email `osintlab123@protonmail.com` bằng `Holehe` và tỷ lệ giới hạn tốc độ qua Tor.*

### 3.4. Nhóm Mã nguồn, Metadata và Tự động hóa (`T03`, `T11`–`T15`)

Thực nghiệm trên kho Git thử nghiệm `repo-thu-nghiem-v2` (chứa `04` bí mật giả lập: AWS, GitHub PAT, Stripe và khóa riêng `test_rsa.pem`), tệp `company_profile.pdf` (`21` trường siêu dữ liệu) và mục tiêu `scanme.nmap.org` / `nmap.org` được tổng hợp tại Bảng 5.

**Bảng 5:** Kết quả đo kiểm nhóm quét mã nguồn, siêu dữ liệu và tự động hóa.

| Công cụ | Thời gian (s) | Mã thoát | Phát hiện thực tế | Đánh giá khả năng tích hợp | Đường dẫn lưu thô |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Gitleaks` | `0,36` | `1` | `4 / 4` bí mật | Cao (JSON chuẩn, dưới `1s`; lọc chuỗi chứa `EXAMPLE` theo allowlist) | `data/tools/raw/gitleaks/gitleaks_v3.json` |
| `TruffleHog` (`v3.100.1`) | `28,19` (`0,96s` lõi) | `0` | `1 / 4` (`PrivateKey`) | Trung bình (bộ kiểm tra checksum chặt bỏ qua `3` khóa giả lập tổng hợp) | `data/tools/raw/trufflehog/trufflehog_git.json` |
| `ExifTool` | `0,60` | `0` | `21` trường siêu dữ liệu | Cao (chuẩn công nghiệp, xuất JSON trực tiếp, trích được `Keywords` GPS) | `data/tools/raw/exiftool/exiftool.json` |
| `Metagoofil` (`v1.2.0`) | `13,34` | `0` | `0` tệp `.pdf` | Thấp (phụ thuộc `python3-googlesearch`, bị hạn chế khi đi qua Tor) | `data/tools/raw/metagoofil/metagoofil_v2.log` |
| `SpiderFoot` CLI | `57,89` | `0` | `34` dòng sự kiện | Trung bình (thu được IPv4/IPv6 và WHOIS `Dynadot Inc`, đầu ra rời rạc) | `data/tools/raw/spiderfoot/spiderfoot_scanme.txt` |
| `Recon-ng` (`v5.1.2`) | `17,56` | `0` | `13` host kèm IP | Trung bình (cần cài module marketplace; quản lý qua workspace SQLite) | `data/tools/raw/recon-ng/reconng_nmap2.txt` |

**Phân tích kỹ thuật:** `Gitleaks` trả về mã thoát `1` khi phát hiện bí mật (quy ước chuẩn của công cụ kiểm tra CI/CD), do đó lớp tích hợp trong `platform/` cần phân biệt mã thoát `1` với lỗi thực thi. `Metagoofil` và các công cụ phụ thuộc tìm kiếm Google trực tiếp không ổn định qua mạng Tor. `Recon-ng` và `SpiderFoot` cho kết quả tốt khi cấu hình đúng module (`hackertarget`, `sfp_dnsresolve`, `sfp_whois`), nhưng cấu trúc lưu trữ riêng không đồng nhất với kiến trúc `BasePlugin`.

![Hình 6: Đối chiếu kết quả quét bí mật giữa Gitleaks và TruffleHog trên repo-thu-nghiem-v2](../../../data/tools/04-gitleaks-scan.png)

*Hình 6: Đối chiếu kết quả quét bí mật giữa `Gitleaks` và `TruffleHog` trên `repo-thu-nghiem-v2`.*

![Hình 7: Trích xuất 21 trường siêu dữ liệu JSON từ tệp PDF bằng ExifTool](../../../data/tools/05-exiftool-metadata.png)

*Hình 7: Trích xuất `21` trường siêu dữ liệu JSON từ tệp `company_profile.pdf` bằng `ExifTool`.*

![Hình 8: Kết quả chạy Metagoofil trên nmap.org qua Tor so với trích xuất cục bộ bằng ExifTool](../../../data/tools/09-metagoofil-pdf.png)

*Hình 8: Kết quả chạy `Metagoofil` trên `nmap.org` qua Tor so với trích xuất cục bộ bằng `ExifTool`.*

![Hình 9: Kết quả thu thập sự kiện bằng SpiderFoot CLI và Recon-ng trên nmap.org](../../../data/tools/06-spiderfoot-reconng.png)

*Hình 9: Kết quả thu thập sự kiện bằng `SpiderFoot` CLI và `Recon-ng` trên `nmap.org`.*

### 3.5. Tổng hợp Tác động Định tuyến Tor và Mức Độ tin cậy Admiralty

Bảng 6 tổng hợp ảnh hưởng thực nghiệm của mạng Tor (`Whonix-Gateway`) lên từng nhóm công cụ cùng mức độ tin cậy `Admiralty` tham chiếu làm cơ sở thiết kế cơ chế dự phòng trong `platform/`.

**Bảng 6:** Tác động của định tuyến Tor lên từng nhóm công cụ và mức độ tin cậy `Admiralty` tham chiếu.

| Nhóm công cụ | Tác động thực nghiệm qua Tor | Mức `Admiralty` tham chiếu | Khuyến nghị vận hành trong `platform/` |
| :--- | :--- | :--- | :--- |
| Trinh sát tên miền (`Subfinder`, `theHarvester`, `crt.sh`, `httpx-toolkit`) | Hoạt động ổn định; `Amass v5.1.3` dễ quá `180s` trên mục tiêu lớn | `B2` | Chạy `Subfinder` + `theHarvester` mặc định qua Tor; đặt `timeout 180s` cho `Amass` |
| Dịch vụ phơi lộ (`Shodan`, `Censys` API v3) | Bị chặn `HTTP 403` từ nút thoát Tor; truy vấn trực tiếp đạt `HTTP 200` | `A2` (ngoài Tor) | Cho phép chạy qua kênh VPN sạch hoặc bổ trợ bằng `httpx-toolkit` khi chạy qua Tor |
| Định danh tài khoản (`Sherlock`, `Maigret`, `Holehe`) | `Holehe` bị giới hạn tốc độ `121/121` trang qua Tor; `Maigret` lỗi mạng `30,51%` | `B2`–`C3` | Cần đối chiếu thủ công với `Sherlock`; chuyển `Holehe` sang IP sạch khi điều tra email |
| Phân tích cục bộ (`Gitleaks`, `TruffleHog`, `ExifTool`) | Không phụ thuộc mạng, tốc độ dưới `1s` và ổn định tuyệt đối | `A1` | Thực thi trực tiếp trong sandbox cô lập, lưu tệp JSON kèm mã băm `SHA-256` |
| Phụ thuộc tìm kiếm Google (`Metagoofil`, `Google Dorks`) | Bị chặn bởi thử thách JavaScript `/enablejs` hoặc trả về `0` kết quả | `C4` (qua Tor) | Loại khỏi đường ống tự động qua Tor; dùng DuckDuckGo hoặc tra cứu thủ công |

## 4. Tổng hợp Quyết định Chọn và Loại

Bảng 7 tổng hợp quyết định chọn tích hợp `10` công cụ vào `platform/` và loại `5` công cụ còn lại dựa trên kết quả đo kiểm Tầng `2`.

**Bảng 7:** Tổng hợp quyết định chọn và loại `15` công cụ ở Tầng `2`.

| Mã | Công cụ | Quyết định | Lý do kỹ thuật |
| :--- | :--- | :--- | :--- |
| `T01` | `Subfinder` | **Chọn tích hợp** | Nhanh, ổn định, xuất JSONL chuẩn |
| `T02` | `Amass` | **Chọn tích hợp** | Đóng góp bản ghi riêng cao ở chế độ thụ động |
| `T03` | `Recon-ng` | Loại khỏi nền tảng | Vỏ tương tác theo workspace SQLite trùng lặp với kiến trúc `BasePlugin` |
| `T04` | `theHarvester` | **Chọn tích hợp** | Tổng hợp đa dạng cả email và host từ nguồn thụ động |
| `T05` | `httpx-toolkit` | **Chọn tích hợp** | Xác thực sống chính xác, loại bỏ dấu vết lịch sử chết |
| `T06` | `Shodan` | **Chọn tích hợp** | API ổn định, dữ liệu `port` và `banner` phong phú |
| `T07` | `Censys` | **Chọn tích hợp** | Bổ trợ đối chiếu chứng chỉ `SSL/TLS` cho Shodan |
| `T08` | `Maigret` | **Chọn tích hợp** | Tỷ lệ `FP` thấp hơn `Sherlock`, xuất JSON có cấu trúc |
| `T09` | `Sherlock` | Loại khỏi nền tảng | Tỷ lệ `FP` cao, trùng chức năng với `Maigret` |
| `T10` | `Holehe` | **Chọn tích hợp** | Độ chính xác cao khi kiểm chứng tài khoản theo email |
| `T11` | `Gitleaks` | **Chọn tích hợp** | Tốc độ rất nhanh, phù hợp quét kho mã nguồn tự động |
| `T12` | `TruffleHog` | Loại khỏi nền tảng | Trùng chức năng với `Gitleaks`, rủi ro gửi yêu cầu xác thực ngoài phạm vi |
| `T13` | `ExifTool` | **Chọn tích hợp** | Hỗ trợ đa định dạng, xuất JSON sạch |
| `T14` | `Metagoofil` | Loại khỏi nền tảng | Phụ thuộc tìm kiếm Google, dễ hỏng do CAPTCHA |
| `T15` | `SpiderFoot` | Loại khỏi nền tảng | Dùng cho khảo sát độc lập; cấu trúc dữ liệu khó chuẩn hóa vào `Adapter` |
