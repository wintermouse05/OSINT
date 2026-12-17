# Case Study 3: Kế hoạch và thiết lập giám sát phát hiện chiến dịch phishing

## 1. Thông tin chung

Thông tin cấu hình mục tiêu và phạm vi giám sát cho Case Study 3 được tổng hợp tại Bảng 1.

**Bảng 1:** Thông tin chung và cấu hình giám sát mục tiêu Case Study 3.

| Thuộc tính | Nội dung |
| :--- | :--- |
| Mã tình huống | Case Study 3 |
| Chủ đề thực nghiệm | Phát hiện tên miền giả mạo thương hiệu, phân tích hạ tầng và cảnh báo sớm phishing |
| Thương hiệu mục tiêu | `paypal.com` với từ khóa giám sát `paypal` |
| Chu kỳ thực nghiệm | Phiên `T1` (`2026-12-15T18:19:48Z`) đối chứng phiên `T2` (`2026-12-15T18:23:24Z`), cách nhau `3 phút 36 giây` khởi chạy và `5 phút 20 giây` hoàn tất |
| Múi giờ chuẩn lưu trữ `log` | `UTC` |
| Môi trường thực thi | Kali Linux VM và Whonix Gateway khôi phục snapshot `clean-baseline` |

## 2. Kịch bản, kiến trúc phễu ba tầng và quy chuẩn phân loại

### 2.1. Bối cảnh và kiến trúc xử lý ba tầng

Khác với Case Study 1 và Case Study 2 do nhóm tự dựng hạ tầng mồi, Case Study 3 áp dụng phương pháp thu thập thụ động trên dữ liệu công khai ngoài Internet để bảo vệ thương hiệu mục tiêu `paypal.com`. Quy trình xử lý được tổ chức theo mô hình phễu ba tầng nối tiếp nhằm cân bằng giữa độ phủ thu thập và giới hạn tần suất của các giao diện lập trình ứng dụng miễn phí. Luồng xử lý ba tầng được minh họa trên Hình 1.

```mermaid
flowchart TD
    subgraph P0["Tiền kiểm OPSEC"]
        PF["py_compile và check.torproject.org xác nhận IsTor=true"]
    end

    subgraph S1["Tầng 1: Thu thập đa nguồn"]
        T1["dnstwist: fuzzing TTL 24 giờ và từ điển 60 từ"]
        T2["crt.sh: truy vấn tổng quát, top 10 từ khóa và paypa1"]
        T3["urlscan.io, OpenPhish, Phishing.Database và probe PhishTank"]
        T4["Loại trừ 23 tên miền PayPal chính thức"]
    end

    subgraph S2["Tầng 2: Chấm điểm và cảnh báo sớm"]
        N1["Giải mã IDNA/NFKC và tách URL dùng IPv4 trần"]
        N2["Chấm điểm hai lớp Hard-Trigger và Heuristic 0–100"]
        N3["Khử trùng lặp trạng thái T1 sang T2 và trích 30 mẫu đối chứng"]
    end

    subgraph S3["Tầng 3: Kiểm chứng và phân tích hạ tầng"]
        O1["VirusTotal v3 và urlscan.io xác thực TP/FP/Needs_Review"]
        O2["infra_analyzer.py: phân tích 5 lớp thụ động và gom cụm"]
        O3["Đóng gói chuỗi SHA-256 ba tầng"]
    end

    PF --> T1 & T2 & T3 --> T4 --> N1 --> N2 --> N3 --> O1 --> O2 --> O3
```

**Hình 1:** Kiến trúc phễu ba tầng của hệ thống phát hiện và phân tích hạ tầng phishing.

Cơ chế vận hành của từng tầng xử lý được phân tách như sau:

- **Tiền kiểm OPSEC:** Kịch bản kiểm tra cú pháp mã nguồn Python bằng `py_compile`, đồng thời truy vấn `check.torproject.org/api/ip` tối đa 3 lần để xác nhận lưu lượng đi qua mạng Tor trước khi tạo thư mục phiên chạy và cập nhật liên kết `latest`.
- **Tầng 1:** Tập hợp ứng viên từ `dnstwist` hai chế độ (`--registered` cho fuzzing có bộ đệm `TTL 24 giờ` và từ điển `60` từ khóa), `crt.sh` truy vấn chứng chỉ chưa hết hạn kết hợp khử trùng lặp theo trường `.id`, `urlscan.io`, `OpenPhish`, `Phishing.Database` và kiểm tra đầu nối `PhishTank`. Đầu nối `URLhaus` bị loại bỏ sau khi ghi nhận mã phản hồi `HTTP 410`. Tập `23` tên miền chính thức của PayPal được loại trừ trước khi đưa vào chấm điểm.
- **Tầng 2:** Kịch bản `phishing_monitor.py` chuẩn hóa chuỗi `IDNA/Punycode` theo chuẩn `NFKC`, quy đổi ký tự đồng dạng, tách các URL dùng địa chỉ `IPv4` trần ra tệp `alerts/ip_based_urls.txt`, phân loại ngữ cảnh hạ tầng (`abused_paas`, `compromised_host`, `attacker_domain`), tính `Risk Score` theo hai lớp, lưu trạng thái vào `state/seen_alerts.json` để lọc trùng từ phiên `T1` sang `T2` và trích xuất `30` mẫu đối chứng vào `alerts/sample_12_domains.txt` (giới hạn `SAMPLE_LIMIT=30` do `VirusTotal` miễn phí chỉ cho phép `4` yêu cầu/phút và `500` yêu cầu/ngày).
- **Tầng 3:** Kịch bản `cs3_step2_verify.sh` kiểm chứng `30` mẫu trên `VirusTotal v3` và `urlscan.io`, tự động tổng hợp `enriched/evaluation_summary.json`, chạy `infra_analyzer.py` trên `50` mục tiêu theo `5` lớp thụ động và đóng gói chuỗi bằng chứng `SHA-256`. Giới hạn `PIVOT_LIMIT=50` được chọn để vừa mở rộng tìm cụm hạ tầng ra ngoài `30` mẫu, vừa tránh chạy hàng nghìn miền chết gây `3–5` giờ chờ timeout `dig`/`HTTP` và tránh làm cạn hạn mức `HTTP 429` của `ipinfo.io` cùng `RDAP` qua nút thoát Tor.

### 2.2. Bộ nhãn chuẩn và mô hình chấm điểm rủi ro hai lớp

Mỗi tên miền trong tập `30` mẫu đối chứng được phân loại theo nhóm nhãn chuẩn tại Bảng 2 để tính chỉ số `Precision` và `False Positive Rate`.

**Bảng 2:** Quy tắc phân loại nhãn ứng viên tên miền theo bằng chứng kiểm chứng.

| Nhãn chính | Nhãn chi tiết | Điều kiện xác nhận bằng chứng | Cách xử lý |
| :--- | :--- | :--- | :--- |
| `True Positive` | `TP_LIVE` / `TP_DEAD` | `VirusTotal` có từ `03` engine trở lên gắn cờ độc hại hoặc `urlscan.io` xác nhận độc hại | Đưa vào nhóm phân tích hạ tầng |
| `False Positive` | `FP_MARKMONITOR` / `FP_CLEAN` | Tên miền phòng vệ do `MarkMonitor` quản lý, sử dụng `NS` của PayPal hoặc sạch trên cả hai nguồn | Đưa vào mẫu số tính `False Positive Rate` |
| `Needs Review` | `LIVE_REVIEW` / `DEAD_NO_WEB` | `VirusTotal` dưới `03` engine và chưa có kết luận độc hại từ `urlscan.io` | Tách riêng miền đang hoạt động để rà soát thủ công |

Công thức tính `Risk Score` trên thang điểm `0–100` trong `phishing_monitor.py` được xác định như sau:

$$
\text{Risk Score} = \min\Big(100,\; w_{\text{hard-trigger}} + w_{\text{brand}} + w_{\text{subdomain}} + w_{\text{lure}} + w_{\text{ssl}} + w_{\text{tld}}\Big)
$$

Chi tiết trọng số từng tín hiệu được quy định tại Bảng 3, với ngưỡng phát cảnh báo sớm đặt tại `risk_score >= 60` tương ứng mức `HIGH` (`60–84`) và `CRITICAL` (`85–100`).

**Bảng 3:** Trọng số chấm điểm rủi ro hai lớp trong `phishing_monitor.py`.

| Lớp | Tín hiệu | Điều kiện kích hoạt | Trọng số |
| :---: | :--- | :--- | :---: |
| Lớp 1 | `confirmed_phishing_feed` | Xuất hiện trong `OpenPhish`, `Phishing.Database` hoặc `URLhaus` khi khớp trên toàn bộ URL | `+90` |
| Lớp 2 | `brand_similarity` | Thu từ `dnstwist`, khớp ký tự đồng dạng hoặc khoảng cách `Damerau-Levenshtein <= 1` | `+25` |
| Lớp 2 | `subdomain_brand_spoof` | Chuỗi thương hiệu nằm ở phần `subdomain` của một tên miền gốc khác | `+15` |
| Lớp 2 | `single_lure_word` / `multi_lure_words` | Khớp `01` từ (`+20`) hoặc từ `02` từ trở lên (`+30`) trong từ điển `60` từ khóa dụ dỗ | `+20` / `+30` |
| Lớp 2 | `recent_ssl_7d` / `recent_ssl_30d` | Chứng chỉ trên `crt.sh` có tuổi tối đa `07` ngày (`+25`) hoặc `08–30` ngày (`+15`) | `+25` / `+15` |
| Lớp 2 | `high_risk_tld` | Sử dụng đuôi tên miền giá rẻ có tỷ lệ lạm dụng cao như `.xyz`, `.top`, `.cfd`, `.icu`, `.tk`, `.online` | `+15` |

## 3. Phạm vi và quy tắc an toàn OPSEC

Toàn bộ thực nghiệm Case Study 3 tuân thủ quy ước phạm vi chung tại `deliverables/pham-vi-roe/roe-va-pham-vi.md`.

### 3.1. Tài sản và nguồn dữ liệu trong phạm vi

- **Thương hiệu mục tiêu giả lập:** `paypal.com`, chỉ thu thập dữ liệu công khai liên quan đến các tên miền nghi ngờ giả mạo thương hiệu.
- **Nguồn dữ liệu hợp lệ:** Chỉ truy vấn thụ động thông qua API và kho dữ liệu công khai của `dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish`, `Phishing.Database`, `VirusTotal`, `ipinfo.io`, `ipwho.is`, `Shodan InternetDB`, `RDAP` và `whois`.

### 3.2. Quy tắc bảo vệ an toàn khi xử lý liên kết độc hại

- **Thu thập thụ động:** Không sử dụng `nmap`, `nuclei`, `gobuster` hay các công cụ quét chủ động hướng tới địa chỉ IP đích vì nhiều URL lừa đảo nằm trên máy chủ hợp pháp bị xâm nhập.
- **Quy tắc quan sát gián tiếp:** Giao diện trang nghi ngờ được ưu tiên thu thập qua ảnh chụp sandbox của `urlscan.io`. Nếu cần kiểm tra trực tiếp khi máy chủ đích chặn bot, chỉ mở trong tab cô lập của `Firefox Container CS3` trên máy ảo Kali Linux rồi khôi phục thủ công về snapshot `clean-baseline`.
- **Quản lý khóa API và định dạng báo cáo:** Bộ mã nguồn thực thi và tệp mẫu `.env.example` được lưu tại `deliverables/kich-ban-thuc-nghiem/cs3/scripts/`, còn khóa `VT_API_KEY` thật được nạp qua tệp `.env` đặt ngoài kho mã nguồn (hoặc gắn chỉ đọc sang `/media/sf_osint_scripts/.env`). Mọi tên miền và URL nghi ngờ khi đưa vào báo cáo được đặt nguyên bản trong dấu backtick để giữ chính xác thông tin đối chiếu nhưng không mở trực tiếp ngoài `Container CS3`.

## 4. Quy trình thiết lập môi trường và cấu trúc lưu trữ theo phiên

Cấu hình môi trường phòng lab cô lập áp dụng cho Case Study 3 được trình bày tại Bảng 4.

**Bảng 4:** Cấu hình môi trường phòng lab cô lập áp dụng cho Case Study 3.

| Thành phần môi trường | Cấu hình vận hành | Mục đích sử dụng |
| :--- | :--- | :--- |
| Máy Host | Windows 11, Proton VPN giao thức `WireGuard` bật `Kill Switch` | Ẩn địa chỉ IP thật ở lớp mạng ngoài |
| Cổng định tuyến | Whonix Gateway CLI, `1280 MB RAM`, `1 vCPU` | Định tuyến toàn bộ lưu lượng qua mạng Tor |
| Máy trạm phân tích | Kali Linux VM, `3584 MB RAM`, `2 vCPU`, `Internal Network: Whonix` | Thực thi bộ kịch bản thu thập, chấm điểm và phân tích hạ tầng |
| Trạng thái và trình duyệt | Snapshot `clean-baseline`; Firefox ESR dùng `Container CS3`, tắt WebRTC | Cô lập phiên làm việc với `urlscan.io` và `VirusTotal` |

### 4.1. Cấu trúc lưu trữ độc lập theo phiên

Dữ liệu thực nghiệm trên Kali Linux được lưu tại `~/osint-cases/case-03/` theo từng phiên độc lập `runs/<UTC_RUN_ID>/`, tách riêng khỏi thư mục trạng thái dài hạn `state/`:

```text
~/osint-cases/case-03/
├── latest -> runs/<UTC_RUN_ID>
├── case-03-evidence.tar.gz -> case-03-<UTC_RUN_ID>-evidence.tar.gz
├── scripts/
│   ├── phishing_monitor.py
│   ├── infra_analyzer.py
│   ├── paypal_lure_dictionary.txt
│   └── official_paypal_domains.txt
├── state/
│   ├── seen_alerts.json
│   ├── dnstwist_fuzz_cache.json
│   └── master_manifest.sha256
└── runs/<UTC_RUN_ID>/
    ├── raw/
    ├── alerts/
    ├── enriched/
    ├── screenshots/
    ├── logs/
    └── manifest.sha256
```

### 4.2. Gắn thư mục kịch bản và kiểm tra tiền điều kiện

Từ máy Host, gắn thư mục chứa bộ kịch bản chỉ đọc vào máy ảo Kali Linux trước khi khởi chạy thu thập:

```powershell
$vbox = "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe"
& $vbox sharedfolder add "kali-linux-2026.3-virtualbox-amd64" --name "osint_scripts" --hostpath "<VM_SCRIPTS_DIR>" --transient --readonly --automount
```

Trong Terminal Kali Linux, kiểm tra cú pháp các tệp Python và Bash trước khi chạy phiên `T1`:

```bash
python3 -m py_compile /media/sf_osint_scripts/*.py && bash -n /media/sf_osint_scripts/cs3_step*.sh
wc -l /media/sf_osint_scripts/paypal_lure_dictionary.txt /media/sf_osint_scripts/official_paypal_domains.txt
```

![Hình 1.1: Kiểm tra cú pháp mã nguồn, từ điển và cấu trúc lưu trữ theo phiên trên Kali Linux](../../../../data/cs3/assets/01-cs3-monitor-setup.png)

**Hình 1.1:** Kiểm tra cú pháp mã nguồn, từ điển và cấu trúc lưu trữ theo phiên trên Kali Linux.

## 5. Kế hoạch phân bổ công cụ và tham số thực thi

Các công cụ thu thập, kiểm chứng và phân tích hạ tầng cùng tham số giới hạn thời gian qua mạng Tor được tổng hợp tại Bảng 5.

**Bảng 5:** Kế hoạch phân bổ công cụ OSINT, thời gian thực thi và tham số vận hành cho Case Study 3.

| Công cụ | Nhiệm vụ | Thời gian chạy (`UTC`) | Tham số vận hành | Đầu ra chính |
| :--- | :--- | :--- | :--- | :--- |
| `dnstwist` | Sinh biến thể miền | `18:19:48Z` – `18:28:24Z` | `timeout 900` fuzz, `timeout 300` dict, `TTL 1440` phút | `dnstwist_paypal.json`, `dnstwist_dict.json` |
| `crt.sh` | Truy vấn `CT log` | `18:19:48Z` – `18:28:24Z` | `150s` tổng quát, `90s` cho `CRTSH_TOP_N=10` | `crtsh_paypal.json`, `crtsh_targeted.json` |
| `OpenPhish`, `Phishing.Database` | Gom feed lừa đảo | `18:19:48Z` – `18:28:24Z` | `Phishing.Database` `150s` retry `2` lần | `openphish_all.txt`, `phishing_db_active.txt` |
| `phishing_monitor.py` | Chấm điểm, lọc trùng | `18:23:04Z` và `18:28:24Z` | `SAMPLE_LIMIT=30`, `Damerau-Levenshtein <= 1` | `alerts_all.json`, `sample_12_domains.txt` |
| `VirusTotal v3`, `urlscan.io` | Kiểm chứng `30` mẫu | `18:28:51Z` – `19:13:10Z` | `sleep 16` cho `VT`, `45s` retry `3` lần | `vt_checks.json`, `evaluation_summary.json` |
| `infra_analyzer.py` | Pivot hạ tầng `5` lớp | `19:13:10Z` | `PIVOT_LIMIT=50`, `dig 25s`, `HTTP 30s`, `RDAP 40s` | `infra_pivot.txt`, `infra_report.json` |
| `sha256sum`, `tar` | Đóng gói toàn vẹn | `19:48:20Z` | `manifest.sha256`, `.tar.gz.sha256`, `master_manifest` | `case-03-...-evidence.tar.gz` |
