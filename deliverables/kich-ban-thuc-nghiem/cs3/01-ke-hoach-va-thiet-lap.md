# Case Study 3: Kế hoạch và Thiết lập Giám sát Phát hiện Chiến dịch Phishing

## 1. Thông tin chung

**Bảng 1:** Thông tin chung và cấu hình giám sát mục tiêu Case Study 3.

| Thuộc tính | Nội dung |
| :--- | :--- |
| Mã tình huống | Case Study 3 |
| Chủ đề thực nghiệm | Phát hiện tên miền nhái thương hiệu, phân tích hạ tầng và cảnh báo sớm Phishing |
| Thương hiệu mục tiêu theo dõi | `paypal.com` (từ khóa giám sát `paypal`) |
| Thời gian triển khai dự kiến | `Ngày D` đến `Ngày D+3` |
| Múi giờ chuẩn lưu trữ `log` | `UTC` |
| Môi trường thực thi | Kali Linux VM và Whonix Gateway, khôi phục snapshot `clean-baseline` theo `cai-dat-lab.md` |

## 2. Kịch bản, Mô hình Giám sát và Quy chuẩn Phân loại

### 2.1. Bối cảnh và kiến trúc quy trình cảnh báo sớm

Khác với Case Study 1 và Case Study 2 do nhóm tự dựng hạ tầng mồi, Case Study 3 áp dụng phương pháp quan sát thụ động `100%` trên dữ liệu công khai ngoài thực tế để bảo vệ thương hiệu mục tiêu `paypal.com`. Nhóm đóng vai đội ngũ Threat Intelligence xây dựng quy trình thu thập đa nguồn gồm `dnstwist`, `crt.sh`, `urlscan.io`, `OpenPhish`, kết hợp `VirusTotal` để kiểm chứng mức độ độc hại, phân tích hạ tầng kẻ tấn công và vận hành kịch bản cảnh báo sớm `phishing_monitor.py` xuất `alerts.json` cùng `log` terminal.

```mermaid
flowchart TD
    subgraph S1["Tầng 1: Nguồn thu thập ứng viên thụ động"]
        T1["dnstwist: sinh biến thể typosquatting"]
        T2["crt.sh: truy vấn CT log chứng chỉ mới"]
        T3["urlscan.io: tìm trang chụp mới chứa từ khóa paypal"]
        T4["OpenPhish: feed URL phishing công khai"]
    end

    subgraph S2["Tầng 2: Chuẩn hóa, làm giàu và chấm điểm rủi ro"]
        N1["Gộp danh sách và loại trùng ứng viên"]
        N2["VirusTotal, WHOIS, dig, Shodan: làm giàu hạ tầng"]
        N3["phishing_monitor.py: chấm điểm Risk Score từ 0 đến 100"]
    end

    subgraph S3["Tầng 3: Phân loại và cảnh báo sớm"]
        O1["True Positive: Phishing thật kèm bằng chứng hạ tầng"]
        O2["False Positive: Tên miền hợp pháp hoặc parked domain"]
        O3["Cảnh báo sớm: alerts.json và log terminal theo chuẩn UTC"]
    end

    T1 & T2 & T3 & T4 --> N1
    N1 --> N2 --> N3
    N3 --> O1 & O2
    N3 --> O3
```

**Hình 3.1a:** Luồng xử lý ba tầng của hệ thống phát hiện và phân loại tên miền lừa đảo.

Giải thích kiến trúc ba tầng từ đầu vào đến đầu ra:

- **Tầng 1** thu nhận đồng thời các tên miền nghi ngờ từ bốn nguồn độc lập: `dnstwist` tạo biến thể gõ nhầm theo từ điển, `crt.sh` bắt các `SSL/TLS certificate` mới cấp chứa chuỗi `paypal`, `urlscan.io` cung cấp ảnh chụp trang web mới xuất hiện, còn `OpenPhish` cung cấp danh sách URL đã được cộng đồng báo cáo.
- **Tầng 2** chuẩn hóa toàn bộ URL về tên miền gốc, loại bỏ các bản ghi trùng lặp và làm giàu thông tin qua `VirusTotal`, `whois`, `dig`, `shodan`. Dữ liệu sau đó đi qua bộ chấm điểm định lượng trong `phishing_monitor.py` để tính `Risk Score`.
- **Tầng 3** tách rõ hai nhóm kết quả nhằm tránh báo động giả: nhóm `True Positive` có bằng chứng hạ tầng và giao diện giả mạo rõ ràng, nhóm `False Positive` gồm các tên miền trùng tên hợp pháp hoặc trang đỗ tên miền, đồng thời xuất cảnh báo sớm ra `alerts.json` và `log` terminal kèm dấu thời gian `UTC`.

### 2.2. Bộ nhãn chuẩn và tiêu chí chấm điểm rủi ro (`Risk Scoring`)

Mọi ứng viên thu thập được đều được phân loại theo ba nhãn chuẩn trước khi tính toán chỉ số `False Positive Rate`:

**Bảng 2:** Quy tắc phân loại nhãn ứng viên tên miền lừa đảo theo bằng chứng.

| Nhãn phân loại | Điều kiện xác nhận bằng chứng | Cách xử lý trong báo cáo |
| :--- | :--- | :--- |
| `True Positive` | `VirusTotal` có tối thiểu `03` engine gắn cờ độc hại hoặc ảnh chụp `urlscan.io` xác nhận giao diện giả mạo `PayPal` | Đưa vào nhóm phân tích hạ tầng kẻ tấn công |
| `False Positive` | Tên miền trùng chuỗi `paypal` thuộc dịch vụ hợp pháp khác hoặc trang `parked domain` không có nội dung lừa đảo | Ghi nhận vào mẫu số tính `False Positive Rate` và đề xuất rule loại trừ |
| `Needs Review` | Tên miền mới cấp `SSL/TLS certificate` chưa có ảnh chụp `urlscan.io` và `0` cảnh báo trên `VirusTotal` | Đưa vào hàng đợi theo dõi bổ sung sau `24 giờ` |

Bộ quy tắc chấm điểm `Risk Score` theo thang `0–100`, phát cảnh báo sớm khi đạt từ `60` điểm trở lên trong `phishing_monitor.py`:

**Bảng 3:** Trọng số chấm điểm rủi ro đa tiêu chí cho ứng viên tên miền.

| Tiêu chí đánh giá | Trọng số điểm | Cơ sở kỹ thuật |
| :--- | :--- | :--- |
| Khớp biến thể `dnstwist` hoặc tương đồng thương hiệu (`Homoglyph` và `SequenceMatcher >= 0,80`) | `+25` | Phát hiện cả tên miền đổi ký tự lẫn biến thể ghép từ khóa nhái `paypal` |
| Chứa từ khóa dụ dỗ đi kèm (`login`, `verify`, `secure`, `update`, `account`, `support`) | `+20` | Nhận diện chủ đích tạo trang xác thực giả gây nhầm lẫn cho người dùng |
| `SSL/TLS certificate` mới cấp trong vòng `07 ngày` trên `crt.sh` | `+25` | Chiến dịch phishing thường dùng chứng chỉ miễn phí ngắn hạn mới tạo |
| Có mặt trong feed `OpenPhish` | `+30` | Xác nhận từ nguồn tình báo cộng đồng và hệ thống phát hiện lừa đảo |

## 3. Phạm vi và Quy tắc An toàn (`OPSEC`)

Toàn bộ thực nghiệm Case Study 3 tuân thủ bản Quy tắc Giao ước Phạm vi chung tại `deliverables/pham-vi-roe/roe-va-pham-vi.md`.

### 3.1. Tài sản và nguồn dữ liệu trong phạm vi

- **Thương hiệu mục tiêu bảo vệ giả lập:** `paypal.com`, chỉ thu thập dữ liệu công khai liên quan đến các tên miền nghi ngờ nhái thương hiệu.
- **Nguồn dữ liệu cho phép:** Chỉ truy vấn thụ động thông qua API và giao diện web của `crt.sh`, `urlscan.io`, `OpenPhish`, `VirusTotal`, `whois`, `dig` và `shodan`.

### 3.2. Quy tắc bảo vệ an toàn khi xử lý liên kết độc hại

- **Nguyên tắc quan sát gián tiếp:** Ghi tên miền nghi ngờ ở dạng chuẩn bên trong khối mã hoặc dấu backtick để giữ nguyên đầy đủ mọi thành phần khi đối chiếu, không mở trực tiếp bằng trình duyệt trên máy Host hoặc Kali Linux; mọi thao tác kiểm tra giao diện thực hiện qua ảnh chụp và mã DOM lưu sẵn trong sandbox của `urlscan.io`.
- **Giới hạn thu thập thụ động:** Chỉ thực hiện truy vấn thụ động qua các nền tảng công khai, không sử dụng `nmap`, `nuclei` hoặc công cụ dò quét thư mục lên địa chỉ IP của tên miền nghi ngờ nhằm bảo đảm tuân thủ phạm vi nghiên cứu phòng thủ.
- **Quản lý khóa API an toàn:** Khóa `VT_API_KEY` của `VirusTotal` chỉ nạp qua biến môi trường phiên làm việc trên Kali Linux, không lưu cứng trong mã nguồn script hay tệp báo cáo.

## 4. Quy trình Thiết lập Môi trường và Pipeline Cảnh báo Sớm

**Bảng 4:** Cấu hình môi trường phòng lab cô lập áp dụng cho Case Study 3.

| Thành phần môi trường | Cấu hình vận hành | Mục đích sử dụng |
| :--- | :--- | :--- |
| Máy Host | Windows 11, Proton VPN giao thức `WireGuard` bật `Kill Switch` | Bảo vệ IP thật ở lớp mạng ngoài |
| Cổng định tuyến | Whonix Gateway CLI, `1280 MB RAM`, `1 vCPU` | Ép toàn bộ truy vấn OSINT đi qua Tor |
| Máy trạm phân tích | Kali Linux VM, `3584 MB RAM`, `2 vCPU`, `Internal Network: Whonix` | Chạy `dnstwist`, truy vấn API và vận hành `phishing_monitor.py` |
| Trạng thái và trình duyệt | Snapshot `clean-baseline`; Firefox ESR dùng `Container CS3`, tắt WebRTC | Cô lập phiên làm việc với `urlscan.io` và `VirusTotal` |

### 4.1. Cài đặt công cụ và cấu trúc thư mục lưu trữ

Khởi tạo thư mục làm việc chuẩn theo múi giờ `UTC` trên Kali Linux và cài đặt `dnstwist` cùng thư viện Python cần thiết:

```bash
mkdir -p ~/osint-cases/case-03/{raw,logs,scripts,screenshots}
cd ~/osint-cases/case-03
sudo apt update && sudo apt install -y dnstwist python3-requests jq whois dnsutils
```

Nạp khóa API miễn phí của `VirusTotal` vào biến môi trường tạm thời trong terminal trước khi thực thi:

```bash
export VT_API_KEY="<NHAP_KHOA_API_VIRUSTOTAL_TAI_DAY>"
```

### 4.2. Thiết lập kịch bản cảnh báo sớm `phishing_monitor.py`

Tạo tệp `scripts/phishing_monitor.py` thực hiện năm nhiệm vụ: đọc bổ sung biến thể từ `raw/dnstwist_paypal.json` và `raw/urlscan_results.json` nếu có, tải `CT log` từ `crt.sh` và feed `OpenPhish`, tách `hostname` bằng `urlparse` và gom vào từ điển `candidates` nhằm chống trùng lặp tên miền, nhận diện biến thể bằng chuẩn hóa `Homoglyph` kết hợp `SequenceMatcher`, cuối cùng tính `Risk Score` theo bảng mục `2.2` và xuất toàn bộ bảng điểm ra `raw/candidates_scored.json` cùng cảnh báo vượt ngưỡng `>= 60` điểm ra `raw/alerts.json` và `log` terminal chuẩn `UTC`:

```bash
cat << 'EOF' > ~/osint-cases/case-03/scripts/phishing_monitor.py
import difflib
import json
import os
import re
import sys
from datetime import datetime, timezone
from urllib.parse import urlparse
import requests

BRAND = "paypal"
HOMOGLYPH_MAP = str.maketrans({"1": "l", "0": "o", "4": "a", "3": "e", "5": "s"})
HIGH_RISK_WORDS = ("login", "verify", "secure", "update", "account", "support")

def normalize_domain(name: str) -> str:
    return name.lower().strip().lstrip("*.")

def is_official_brand(domain: str) -> bool:
    return domain == "paypal.com" or domain.endswith(".paypal.com")

def match_brand_similarity(domain: str) -> bool:
    tokens = re.split(r"[.-]+", domain)
    for token in tokens:
        cleaned = token.translate(HOMOGLYPH_MAP).replace("rn", "m")
        if BRAND in cleaned:
            return True
        if len(cleaned) >= 4 and difflib.SequenceMatcher(None, cleaned, BRAND).ratio() >= 0.80:
            return True
    return False

def fetch_crtsh(keyword: str) -> list[dict]:
    url = f"https://crt.sh/?q=%25{keyword}%25&exclude=expired&output=json"
    resp = requests.get(url, timeout=60)
    resp.raise_for_status()
    return resp.json()

def fetch_openphish() -> set[str]:
    resp = requests.get("https://openphish.com/feed.txt", timeout=20)
    resp.raise_for_status()
    domains = set()
    for line in resp.text.splitlines():
        host = urlparse(line.strip()).hostname
        if host:
            domains.add(normalize_domain(host))
    return domains

def load_dnstwist(path: str = "raw/dnstwist_paypal.json") -> set[str]:
    if not os.path.exists(path):
        return set()
    with open(path, encoding="utf-8") as f:
        items = json.load(f)
    return {normalize_domain(x["domain"]) for x in items if x.get("domain")}

def load_urlscan(path: str = "raw/urlscan_results.json") -> list[tuple[str, str]]:
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    out = []
    for r in data.get("results", []):
        dom = r.get("page", {}).get("domain", "")
        ts = r.get("task", {}).get("time", "")
        if dom:
            out.append((normalize_domain(dom), ts))
    return out

def score_candidate(domain: str, info: dict) -> tuple[int, list[str]]:
    score = 0
    reasons = []
    if "dnstwist" in info["sources"] or match_brand_similarity(domain):
        score += 25
        reasons.append("brand_similarity(+25)")
    if any(w in domain for w in HIGH_RISK_WORDS):
        score += 20
        reasons.append("suspicious_lure(+20)")
    not_before = info.get("not_before", "")
    if not_before:
        try:
            issued = datetime.fromisoformat(not_before.replace("Z", "+00:00"))
            if (datetime.now(timezone.utc) - issued).days <= 7:
                score += 25
                reasons.append("recent_ssl_7d(+25)")
        except ValueError:
            pass
    if "openphish" in info["sources"]:
        score += 30
        reasons.append("phishing_feed_hit(+30)")
    return score, reasons

def main() -> None:
    now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    print(f"[{now_utc}] Starting phishing_monitor for brand={BRAND}")
    candidates: dict[str, dict] = {}

    def add_candidate(raw_domain: str, source: str, ts: str = "") -> None:
        dom = normalize_domain(raw_domain)
        if not dom or is_official_brand(dom):
            return
        entry = candidates.setdefault(dom, {"sources": set(), "not_before": ""})
        entry["sources"].add(source)
        if ts and not entry["not_before"]:
            entry["not_before"] = ts

    for dom in load_dnstwist():
        add_candidate(dom, "dnstwist")
    for dom, ts in load_urlscan():
        add_candidate(dom, "urlscan", ts)
    for item in fetch_crtsh(BRAND):
        add_candidate(item.get("common_name", ""), "crtsh", item.get("not_before", ""))
    openphish_domains = fetch_openphish()
    for dom in openphish_domains:
        if match_brand_similarity(dom):
            add_candidate(dom, "openphish")

    scored_all = []
    alerts = []
    for dom, info in candidates.items():
        score, reasons = score_candidate(dom, info)
        record = {
            "detected_at_utc": now_utc,
            "domain": dom,
            "sources": sorted(info["sources"]),
            "risk_score": score,
            "reasons": reasons,
            "source_timestamp": info["not_before"],
        }
        scored_all.append(record)
        if score >= 60:
            alerts.append(record)
            print(f"[ALERT] score={score} domain={dom} sources={','.join(record['sources'])} reasons={','.join(reasons)}")

    scored_all.sort(key=lambda x: (-x["risk_score"], x["domain"]))
    alerts.sort(key=lambda x: (-x["risk_score"], x["domain"]))
    os.makedirs("raw", exist_ok=True)
    with open("raw/candidates_scored.json", "w", encoding="utf-8") as f:
        json.dump(scored_all, f, indent=2, ensure_ascii=False)
    with open("raw/alerts.json", "w", encoding="utf-8") as f:
        json.dump(alerts, f, indent=2, ensure_ascii=False)
    print(f"[{now_utc}] Completed. Candidates={len(candidates)}, Alerts={len(alerts)}")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        sys.exit(1)
EOF
```

![Hình 1.1: Thiết lập thư mục và mã nguồn kịch bản cảnh báo sớm trên Kali Linux](../../../data/cs3/assets/01-cs3-monitor-setup.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ terminal trên Kali Linux hiển thị cấu trúc thư mục `~/osint-cases/case-03` và kiểm tra cú pháp `python3 -m py_compile scripts/phishing_monitor.py` thành công. Lưu tệp tại `data/cs3/assets/01-cs3-monitor-setup.png`.

## 5. Kế hoạch Công cụ và Dữ liệu Dự kiến

**Bảng 5:** Kế hoạch phân bổ công cụ OSINT và đầu ra dự kiến cho Case Study 3.

| Công cụ | Nhóm nhiệm vụ | Mục đích thực hiện | Đầu ra dự kiến |
| :--- | :--- | :--- | :--- |
| `dnstwist` | Sinh biến thể tên miền | Tìm tên miền gõ nhầm của `paypal.com` đang có DNS hoạt động | `raw/dnstwist_paypal.json` |
| `crt.sh` (`curl` + `jq`) | `SSL/TLS certificate` | Lọc chứng chỉ mới cấp có chứa từ khóa `paypal` | `raw/crtsh_paypal.json` |
| `OpenPhish` | Feed phishing công khai | Đối chiếu URL lừa đảo đang hoạt động | `raw/openphish_paypal.txt` |
| `urlscan.io` | Phân tích giao diện thụ động | Xem ảnh chụp trang, DOM và ASN của ứng viên nghi ngờ | `raw/urlscan_results.json` |
| `VirusTotal` | Kiểm tra uy tín | Đối chiếu số lượng engine phát hiện độc hại trên mỗi tên miền | `raw/vt_checks.json` |
| `whois`, `dig`, `ipinfo.io`, `shodan` | Phân tích hạ tầng | Truy vết ngày đăng ký, bản ghi DNS, `ASN` và `port` máy chủ | `raw/infra_pivot.txt` |
| `phishing_monitor.py` | Cảnh báo sớm | Chấm điểm `Risk Score`, lọc trùng và xuất cảnh báo chuẩn `UTC` | `raw/candidates_scored.json`, `raw/alerts.json`, `logs/monitor.log` |
