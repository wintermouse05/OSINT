# SỔ TAY KỸ THUẬT CASE STUDY 3 — PHÁT HIỆN, PHÂN TÍCH HẠ TẦNG VÀ CẢNH BÁO SỚM PHISHING

## Lộ trình Triển khai Từng Bước, Bức Tranh Tổng Thể và Giải thích Từ Gốc Rễ

> **Cách dùng sổ tay này:** Tài liệu đi từ **Bức tranh tổng thể & gốc rễ chiến dịch phishing** $\rightarrow$ **Khái niệm & tiêu chí cốt lõi** $\rightarrow$ **Cầm tay chỉ việc chuẩn bị môi trường & kịch bản cảnh báo sớm** (`cs3/01`) $\rightarrow$ **Cầm tay chỉ việc thu thập, phân tích hạ tầng & đo lường** (`cs3/02`). Mỗi công cụ đều giải thích rõ **chức năng chính xác**, **cơ chế hoạt động bên dưới** và **từng tham số câu lệnh**.

---

## PHẦN 1: BỨC TRANH TỔNG THỂ, VÒNG ĐỜI PHISHING VÀ KHÁI NIỆM CỐT LÕI

### 1.1. Quy ước Dữ liệu & Phương pháp Triển khai (Hướng A)

* **Phương pháp:** **Hướng A — Thu thập thụ động 100% trên dữ liệu công khai ngoài thực tế**, tuyệt đối không tự dựng trang lừa đảo và không gửi gói tin tấn công (`nmap`, `nuclei`) vào máy chủ bên ngoài.
* **Thương hiệu mục tiêu bảo vệ giả lập:** `paypal.com` (từ khóa giám sát: `paypal`).
* **Nguồn feed dự phòng:** Dùng **`OpenPhish`** (`openphish.com/feed.txt`, miễn phí không cần API key như PhishTank).
* **Kênh cảnh báo sớm:** `phishing_monitor.py` xuất trực tiếp ra tệp `raw/alerts.json` và **log terminal** theo chuẩn `UTC`.
* **Quy ước ghi tên miền nghi ngờ:** Ghi **đầy đủ nguyên bản tên miền chuẩn** bên trong dấu backtick (ví dụ `` `secure-paypal-verify.xyz` ``) để giữ chính xác mọi thành phần khi đối chiếu hoặc đưa vào công cụ, **nhưng tuyệt đối không mở trực tiếp bằng trình duyệt thông thường**.

### 1.2. Gốc rễ vấn đề: Kẻ tấn công làm gì và tại sao OSINT bắt được?

Để một chiến dịch phishing lừa được nạn nhân ngoài đời, kẻ tấn công bắt buộc phải đi qua `4` bước kỹ thuật — và **mỗi bước đều tự động để lại dấu vết công khai** cho một công cụ OSINT tương ứng của ta:

1. **Bước 1 của kẻ tấn công — Mua tên miền nhái tên thương hiệu:** Kẻ tấn công chọn đuôi giá rẻ (`.xyz`, `.top`, `.cfd`, `.icu`) gắn với chữ `paypal` hoặc đổi `1` ký tự (`paypa1`). $\rightarrow$ **Lộ trên `dnstwist` và `WHOIS`** (`Creation Date` mới vài ngày).
2. **Bước 2 của kẻ tấn công — Trỏ DNS về máy chủ VPS ẩn danh & xin chứng chỉ SSL:** Trình duyệt hiện đại sẽ cảnh báo đỏ *"Not Secure"* nếu trang đăng nhập không có `HTTPS`. Kẻ tấn công buộc phải dùng `Certbot` / `Let's Encrypt` xin `SSL/TLS certificate` miễn phí. $\rightarrow$ **Ngay lập tức lộ trên sổ cái `CT Log` của `crt.sh`**, dù chưa hề gửi đi một email lừa đảo nào!
3. **Bước 3 của kẻ tấn công — Dựng giao diện đăng nhập giả & phát tán:** Kẻ tấn công tải giao diện giống `PayPal` lên máy chủ; ngay khi có người nghi ngờ hoặc hệ thống tự động đưa link đi quét thử, sandbox sẽ chụp lại trang web. $\rightarrow$ **Lộ trên `urlscan.io`, `OpenPhish` và `VirusTotal`.**
4. **Bước 4 của kẻ tấn công — Mở dịch vụ web trên VPS:** Máy chủ chứa web giả mở port `80/443/22` trên Internet. $\rightarrow$ **Lộ IP, ASN và banner dịch vụ trên `Shodan` & `dig`.**

### 1.3. Bảng Khái niệm, Tiêu chí & Cơ chế Cốt lõi

| Khái niệm / Tiêu chí | Bản chất thực tế & Lý do chọn ngưỡng | Ví dụ cụ thể trong CS3 |
| :--- | :--- | :--- |
| **`Typosquatting` & `Combosquatting`** | *Typosquatting* là cố ý gõ sai `1` ký tự (`paypa1`); *Combosquatting* là ghép thêm từ khóa tạo lòng tin (`paypal-verify`). | `dnstwist` tự động sinh hàng trăm biến thể rồi hỏi DNS xem biến thể nào đã có người mua (`--registered`). |
| **`CT Log` (`crt.sh`)** | Sổ cái công khai ghi lại mọi `SSL/TLS certificate` được cấp trên thế giới. Giúp phát hiện tên miền nhái **trước cả khi chiến dịch gửi thư**. | Truy vấn `crt.sh/?q=%25paypal%25&output=json` bắt được chứng chỉ vừa cấp vài phút trước. |
| **`VirusTotal` & Khái niệm `"Engine"`** | `VirusTotal` gửi tên miền/URL đó qua **`93` bộ máy quét (engine)** độc lập của các hãng bảo mật (Google Safe Browsing, Bitdefender, Kaspersky, Sophos, PhishTank...). **Tại sao chọn tối thiểu `03` engine (`>= 3/93`)?** Vì `1–2` engine nhỏ đôi lúc nhận diện nhầm (*False Positive*); từ `3` hãng độc lập cùng báo `malicious` mới đủ độ tin cậy kết luận `True Positive`. | `secure-paypal-verify.xyz` đạt `14 / 93` engine $\rightarrow$ chắc chắn là `True Positive`. |
| **`Sandbox` (`urlscan.io`)** | Trình duyệt ảo đặt trên máy chủ của `urlscan.io`: nó vào trang web thay mình, chụp ảnh màn hình, lưu lại mã HTML/DOM, IP, ASN và danh sách file tải về. | Xem ảnh chụp thấy form đòi nhập thẻ tín dụng & OTP giả PayPal mà máy Kali không cần chạm vào link. |
| **`True Positive` vs `False Positive` vs `Needs Review`** | **`True Positive`:** `>= 3` engine VT hoặc ảnh chụp `urlscan.io` xác nhận giả mạo.<br>**`False Positive`:** Trùng chữ `paypal` nhưng hợp pháp (blog, tài liệu lập trình) hoặc **`Parked Domain`** (trang đỗ tên miền chưa dựng nội dung, chỉ gắn quảng cáo).<br>**`Needs Review`:** Chứng chỉ vừa cấp vài phút, chưa kịp có trên `urlscan.io` và VT đang `0/93` $\rightarrow$ giữ lại kiểm tra sau `24 giờ`. | `my-paypal-integration.dev` là tài liệu dev hợp pháp (`False Positive`); `paypal-careers-blog.org` là *parked domain* (`False Positive`). |
| **Cách xác định bộ trọng số `Risk Score` (Ngưỡng `>= 60`)** | Cộng điểm từ `4` tiêu chí: khớp từ khóa (`+25`), từ dụ dỗ `login/verify` (`+20`), SSL mới `<= 7 ngày` (`+25`), có trên feed độc hại (`+30`). **Lý do chọn ngưỡng `60`:** Nếu chỉ có tên miền chứa `paypal` (`+25`) và SSL mới (`+25`) thì tổng `= 50 < 60` $\rightarrow$ chưa báo động ngay để tránh nhiễu blog/dev; nhưng nếu thêm từ dụ dỗ `verify` (`+20`) $\rightarrow$ `70 >= 60` $\rightarrow$ lập tức báo `[ALERT]`. | `secure-paypal-verify.xyz` đạt `25 + 20 + 25 + 30 = 100` điểm. |
| **`Shared Hosting` & `Admiralty Code A2`** | Khi `2` tên miền nhái trỏ về cùng `1` IP, nếu IP đó là *Shared Hosting* (nhiều khách hàng thuê chung IP) thì chưa thể khẳng định `100%` cùng một thủ phạm (chỉ chấm **`A2`** — nguồn tin cậy, thông tin có khả năng đúng). | `secure-paypal-verify.xyz` và `pp-verify-center.cfd` cùng trỏ về `198.51.100.45` và dùng chung chứng chỉ đa tên miền. |
| **`Detection Latency`** | Thời gian từ lúc nguồn công khai ghi nhận (`not_before` trên `CT Log`) đến lúc `phishing_monitor.py` phát hiện và in cảnh báo (`t1 - t0_nguồn`). | Trung bình `~8 phút` trong bài mẫu. |

### 1.4. Bốn Bẫy Kỹ thuật Thường gặp ở CS3

1. **Bẫy 1 — Bấm trực tiếp vào link phishing trên trình duyệt thường:** Có thể dính mã độc khai thác trình duyệt hoặc làm lộ thông tin máy thật. *Cách tránh:* Chỉ xem ảnh chụp trên `urlscan.io` qua Firefox `Container CS3`.
2. **Bẫy 2 — Chạy `Nmap` / `Nuclei` quét vào IP máy chủ phishing:** Vi phạm pháp lý vì ta không sở hữu IP đó. *Cách tránh:* Chỉ dùng `shodan host <IP>`, `whois`, `dig` (`100%` thụ động).
3. **Bẫy 3 — Vượt giới hạn API miễn phí `VirusTotal` (`4 req/phút`):** Vòng lặp gửi quá nhanh sẽ bị trả lỗi `429 Too Many Requests`. *Cách tránh:* Chèn `sleep 16` giây giữa mỗi lượt gọi (`60 / 4 = 15s` + `1s` an toàn).
4. **Bẫy 4 — Tin `100%` vào `1` nguồn duy nhất:** `crt.sh` có thể chứa tới `41,7%` tên miền hợp pháp trùng tên; `OpenPhish` lại có độ trễ sau khi chiến dịch đã phát tán. Phải kết hợp đa nguồn và bộ chấm điểm `Risk Score`.

---

## PHẦN 2: CẦM TAY CHỈ VIỆC — MÔI TRƯỜNG & KỊCH BẢN `phishing_monitor.py` (Song song `cs3/01`)

### Bước 1: Chuẩn bị Máy trạm Kali Linux và Biến môi trường API (Mục `4.1` File `01`)

Đưa **Whonix Gateway** và **Kali Linux** về snapshot `clean-baseline`, mở terminal trên Kali và chạy từng lệnh sau:

* **Tạo cấu trúc thư mục và cài công cụ:**
  ```bash
  mkdir -p ~/osint-cases/case-03/{raw,logs,scripts,screenshots}
  cd ~/osint-cases/case-03
  sudo apt update && sudo apt install -y dnstwist python3-requests jq whois dnsutils
  ```
  * **`dnstwist`:** Công cụ sinh biến thể tên miền gõ nhầm.
  * **`python3-requests`:** Thư viện Python gửi yêu cầu HTTP/HTTPS tới API `crt.sh` và `OpenPhish`.
  * **`jq`:** Công cụ đọc và lọc dữ liệu JSON trên terminal Linux.
  * **`whois` & `dnsutils`:** Cài lệnh `whois` và `dig`.
* **Nạp khóa API `VirusTotal` an toàn vào RAM:**
  ```bash
  export VT_API_KEY="<NHAP_KHOA_API_VIRUSTOTAL_TAI_DAY>"
  ```
  * *Tại sao dùng `export` thay vì dán thẳng vào code?* `export` chỉ lưu biến trong **RAM của phiên terminal hiện tại**. Khi tắt máy ảo hoặc đóng terminal, khóa API tự biến mất, tránh tuyệt đối việc vô tình đẩy khóa bí mật lên Git hoặc tệp báo cáo.

### Bước 2: Giải thích Từng Khối Code của `phishing_monitor.py` (Mục `4.2` File `01`)

**Chức năng trong tổng thể:** Hợp nhất dữ liệu từ `raw/dnstwist_paypal.json` + `crt.sh` + `OpenPhish`, chống trùng lặp tuyệt đối giữa các URL khác nhau trên cùng một tên miền, nhận diện biến thể bằng `Homoglyph` + `SequenceMatcher` mà không cần đoán tay từ khóa, rồi chấm điểm `Risk Score >= 60`.

* **Giải nghĩa chi tiết từng hàm trong script:**
  1. **Nhận diện thương hiệu thông minh (`normalize_domain`, `is_official_brand`, `match_brand_similarity`):**
     * `normalize_domain`: Đưa về chữ thường và cắt `*.` ở chứng chỉ Wildcard.
     * `is_official_brand`: Chỉ bỏ qua đúng `paypal.com` hoặc subdomain thật `*.paypal.com` (dùng `endswith(".paypal.com")` có dấu chấm ở đầu để **không bỏ sót nhầm** tên miền giả dạng `fake-paypal.com`).
     * `match_brand_similarity`: Tách tên miền theo dấu `.` và `-`, đổi các ký tự `Homoglyph` (`1->l`, `0->o`, `4->a`, `3->e`, `5->s`, `rn->m`), rồi dùng `difflib.SequenceMatcher` đo độ giống với `"paypal"`: chỉ cần $\ge 0{,}80$ là tự động cộng `+25` điểm.
  2. **Chống double & khớp nhầm URL (`fetch_openphish`, `load_dnstwist`, `load_urlscan`, `candidates`):**
     * `urlparse(line.strip()).hostname`: Bóc tách riêng phần tên miền từ URL đầy đủ của `OpenPhish`, loại bỏ hoàn toàn phần đường dẫn `/login?...` (tránh tình trạng `3` URL khác nhau cùng trỏ 1 domain gây double, hoặc khớp nhầm chuỗi `paypal.com` nằm ở tham số query).
     * `load_dnstwist()` và `load_urlscan()`: Đọc cả `raw/dnstwist_paypal.json` lẫn `raw/urlscan_results.json` để `phishing_monitor.py` tổng hợp đủ **4 nguồn** (`dnstwist`, `urlscan`, `crtsh`, `openphish`).
     * `candidates.setdefault(dom, {"sources": set(), "not_before": ""})`: Mỗi tên miền chỉ nằm ở **1 mục duy nhất** trong từ điển `candidates`, lưu tập nguồn đã phát hiện nó.
  3. **Hàm `score_candidate(domain, info)`:** Cộng `+25` (`brand_similarity`), `+20` (`suspicious_lure`), `+25` (`recent_ssl_7d` bằng `datetime.fromisoformat(...replace("Z", "+00:00"))`), `+30` (`phishing_feed_hit`).
  4. **Xuất bảng điểm và cảnh báo:** Toàn bộ ứng viên đã sắp xếp theo điểm giảm dần được lưu vào `raw/candidates_scored.json` (để chọn mẫu đối chứng `< 60` điểm), còn các ứng viên `score >= 60` được lưu vào `raw/alerts.json` và in `[ALERT]` chuẩn `UTC` ra terminal.
  5. **Hướng mở rộng nâng cao cho `platform/`:** Có thể thay truy vấn `crt.sh` định kỳ bằng luồng WebSocket **`CertStream`** (giảm độ trễ xuống `< 10 giây`) và kết hợp **`http.favicon.hash`** trên Shodan để bắt các trang giả dùng tên miền vô nghĩa.
* **Kiểm tra lỗi cú pháp trước khi chạy (chụp ảnh `01-cs3-monitor-setup.png`):**
  ```bash
  python3 -m py_compile scripts/phishing_monitor.py
  ```

---

## PHẦN 3: CẦM TAY CHỈ VIỆC — THU THẬP, PHÂN TÍCH HẠ TẦNG VÀ ĐO LƯỜNG (Song song `cs3/02`)

```mermaid
sequenceDiagram
    participant Kali as Kali Linux (Whonix/Tor)
    participant Sources as dnstwist / crt.sh / urlscan / OpenPhish
    participant Check as VirusTotal & urlscan Sandbox
    participant Infra as whois / dig / Shodan

    Kali->>Sources: Bước 3: Gom ứng viên tên miền nhái paypal
    Kali->>Check: Bước 4: Kiểm tra điểm độc hại & ảnh chụp (tách TP vs FP)
    Kali->>Infra: Bước 5: Pivot hạ tầng của nhóm True Positive
    Kali->>Kali: Bước 6: Chạy phishing_monitor.py -> đo FP Rate & Latency -> SHA-256
```

### Bước 3: Cầm tay chỉ việc Thu thập Ứng viên Đa nguồn (Mục `2.2.1` File `02`)

* **Chức năng chính xác, cơ chế hoạt động và từng câu lệnh:**
  1. **`dnstwist --registered --format json paypal.com > raw/dnstwist_paypal.json`:**
     * *Cơ chế bên dưới:* `dnstwist` áp dụng các thuật toán biến đổi chuỗi (*Homoglyph*: đổi `l` $\rightarrow$ `1`; *Omission*: bỏ `1` chữ; *Transposition*: đảo `2` chữ; *Insertion*: thêm chữ; *Combosquatting*: ghép từ điển) để tạo hàng trăm tên miền nhái, sau đó hỏi DNS từng tên miền.
     * *Giải nghĩa cờ:* `--registered` lọc chỉ giữ lại những tên miền **đã có người mua và đang phân giải DNS**; `--format json` xuất định dạng JSON.
  2. **`curl -s "https://crt.sh/?q=%25paypal%25&exclude=expired&output=json" > raw/crtsh_paypal.json`:**
     * *Cơ chế:* `%25paypal%25` là mã hóa URL của `%paypal%` (tìm mọi chứng chỉ có chuỗi `paypal` ở bất kỳ vị trí nào); tham số **`&exclude=expired`** yêu cầu `crt.sh` lọc bỏ chứng chỉ cũ đã hết hạn, nhờ vậy ta **quét toàn bộ 100% chứng chỉ còn hiệu lực** mà không phải cắt cứng số lượng hay tải rác lịch sử.
  3. **`curl -s "https://urlscan.io/api/v1/search/?q=domain:*paypal*+AND+NOT+domain:paypal.com&size=50" > raw/urlscan_results.json`:**
     * *Cơ chế:* Sử dụng cú pháp truy vấn tìm kiếm của `urlscan.io`: `domain:*paypal*` (tên miền chứa `paypal`) `AND NOT domain:paypal.com` (loại bỏ trang chính chủ); `&size=50` là **giới hạn phân trang mỗi lần gọi của API công khai `urlscan.io`** (không phải ta cố ý cắt bớt dữ liệu).
  4. **`curl -s "https://openphish.com/feed.txt" | grep -i "paypal" > raw/openphish_paypal.txt`:**
     * *Cơ chế:* Tải feed văn bản thuần từ `OpenPhish`, dùng `grep -i "paypal"` lọc mọi dòng chứa `paypal` không phân biệt chữ hoa/thường (`-i`: *ignore case*).
* **Hợp nhất bằng `phishing_monitor.py` và tạo `raw/sample_12_domains.txt` cho Bước 4:** Chạy `python3 scripts/phishing_monitor.py 2>&1 | tee logs/monitor.log` ngay sau khi gom 4 nguồn, rồi trích `6` ứng viên điểm cao (`>= 60` từ `alerts.json`) và `6` ứng viên dưới ngưỡng (`< 60` từ `candidates_scored.json`) đưa vào `raw/sample_12_domains.txt` để kiểm chứng công bằng cả hai nhóm trên `VirusTotal`.

### Bước 4: Kiểm chứng `VirusTotal` + `urlscan.io` & Tính `False Positive Rate` (Mục `2.2.2` File `02`)

* **Giải nghĩa lệnh vòng lặp kiểm tra `VirusTotal API v3`:**
  ```bash
  for d in $(cat raw/sample_12_domains.txt); do
      curl -s --header "x-apikey: $VT_API_KEY" "https://www.virustotal.com/api/v3/domains/$d" | jq -c '{domain: .data.id, stats: .data.attributes.last_analysis_stats}' >> raw/vt_checks.json
      sleep 16
  done
  ```
  * `--header "x-apikey: $VT_API_KEY"`: Đính kèm khóa API vào HTTP Header theo chuẩn xác thực của VirusTotal v3.
  * `jq -c '{domain: .data.id, stats: .data.attributes.last_analysis_stats}'`: Cờ `-c` (*compact*) nén mỗi kết quả JSON thành **1 dòng duy nhất** gồm tên miền và thống kê số engine (`malicious`, `suspicious`, `harmless`, `undetected`).
  * `sleep 16`: Tạm dừng `16 giây` sau mỗi tên miền (`12` tên miền $\approx$ `3,2 phút`) để không bị lỗi `429`.
* **Kiểm tra ảnh chụp sandbox trên `urlscan.io`:** Mở Firefox ESR (`Container CS3`) trên Kali, tìm kết quả của các tên miền nghi ngờ trên `urlscan.io` để xem ảnh chụp giao diện đăng nhập giả mà không bấm vào URL thật.
* **Cách tính `False Positive Rate` (so sánh trước và sau `Risk Scoring`):**
  * Khi lọc thô theo từ khóa `paypal` trên `12` ứng viên (`5` `True Positive`, `5` `False Positive`, `2` `Needs Review`):
    $$\text{False Positive Rate (lọc thô)} = \frac{5}{12} \times 100\% = 41{,}7\%$$
  * Khi chạy `phishing_monitor.py` (chỉ báo khi `Risk Score >= 60`), có `6` cảnh báo phát ra (`5` `True Positive` + `1` `False Positive`):
    $$\text{False Positive Rate (sau Risk Score)} = \frac{1}{6} \times 100\% = 16{,}7\%$$

### Bước 5: Cầm tay chỉ việc Pivot Hạ tầng Kẻ tấn công (`whois`, `dig`, `ipinfo.io`, `shodan` — Mục `2.2.3` File `02`)

Sau khi có kết quả `raw/vt_checks.json` ở Bước 4, lọc tự động `5` tên miền `True Positive` bằng lệnh `jq -r 'select(.stats.malicious >= 3) | .domain' raw/vt_checks.json | sort -u > raw/tp_domains.txt` rồi chạy vòng lặp:

```bash
for d in $(cat raw/tp_domains.txt); do
    echo "=== $d ===" >> raw/infra_pivot.txt
    whois "$d" | grep -iE "Registrar:|Creation|Created|Registered|Name Server" >> raw/infra_pivot.txt
    dig "$d" NS +short >> raw/infra_pivot.txt
    ip=$(dig "$d" A +short | head -n 1)
    echo "IP: $ip" >> raw/infra_pivot.txt
    [ -n "$ip" ] && curl -s "https://ipinfo.io/$ip/json" | jq -c '{ip, org, country}' >> raw/infra_pivot.txt
done
```

* `grep -iE "Registrar:|Creation|Created|Registered|Name Server"`: Mở rộng từ khóa ngày tạo (`Creation`, `Created`, `Registered`) vì mỗi Registry đuôi `.xyz`, `.top`, `.cfd` dùng tên trường khác nhau.
* `dig "$d" NS +short` & `dig "$d" A +short`: Lấy cả máy chủ DNS (`NS`) lẫn địa chỉ IPv4 (`A`).
* `curl -s "https://ipinfo.io/$ip/json"`: Kiểm tra `org` (ASN chủ quản) của IP để **phân biệt IP máy chủ VPS thật với IP của Cloudflare/CDN** trước khi chạy `shodan host <IP>`.

### Bước 6: Chạy Cảnh báo sớm, Đo Độ trễ, `Takedown` & Đóng góp `platform/` (Mục `2.2.4–5.4` File `02`)

* **Chạy script và lưu log đồng thời:**
  ```bash
  python3 scripts/phishing_monitor.py 2>&1 | tee logs/monitor.log
  ```
  * `2>&1 | tee logs/monitor.log`: Gộp cả luồng lỗi (`2`) vào luồng chuẩn (`1`) rồi vừa hiện trên màn hình vừa ghi xuống tệp `logs/monitor.log`.
* **Cách tính `Detection Latency`:** So sánh trường `detected_at_utc` và `source_timestamp` (`not_before` trên `crt.sh`) trong từng bản ghi của `raw/alerts.json`.
* **Đóng gói toàn vẹn & Khôi phục Lab:**
  ```bash
  find raw/ logs/ scripts/ screenshots/ -type f | sort | xargs sha256sum > evidence.sha256
  tar -czvf case-03-evidence.tar.gz raw/ logs/ scripts/ screenshots/ evidence.sha256
  ```
* **Quy trình `Takedown` (gỡ bỏ tên miền giả):** Tập hợp gói bằng chứng (`WHOIS` + `CT log` + ảnh chụp `urlscan.io` + điểm `VirusTotal`) gửi báo cáo lạm dụng (*Abuse Report*) tới đúng `Registrar` và nhà cung cấp hosting tìm được ở Bước 5.
* **Đóng góp cho `platform/`:** Adapter `PhishingWatch` đa nguồn tự trích xuất tên miền chuẩn, bộ máy `Risk Scoring` cấu hình được trọng số để giảm `False Positive`, và hàng đợi `Needs Review` tự động kiểm tra lại sau `24 giờ`.
