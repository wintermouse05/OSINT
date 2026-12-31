# 04. Triển khai Môi trường Lab, Đóng gói Docker và Doanh nghiệp

[Mục lục tài liệu](README.md) · [Trước: 03. An toàn, ROE và Mở rộng](03-an-toan-roe-va-mo-rong.md) · [Tiếp theo: 05. Chấm điểm và KPI](05-cham-diem-va-kpi.md)

## 1. Mức độ cần thiết của việc tách bạch hai phương thức khởi động

Cùng một bộ mã nguồn trong `osint/platform/` cần đáp ứng hai bối cảnh vận hành khác nhau:

- **Môi trường Lab nghiên cứu (Kali Linux + Whonix Gateway):** Máy ảo Kali đã cài sẵn tập công cụ OSINT và định tuyến toàn bộ lưu lượng qua Tor. Chạy trực tiếp bằng môi trường ảo Python (`venv` + `uvicorn`) giữ mức tiêu thụ RAM thấp nhất (~150–250 MB) và bảo toàn kiến trúc cô lập OPSEC của Chương 2.
- **Môi trường doanh nghiệp SME (máy chủ Linux hoặc máy sạch):** Máy đích không cài sẵn Kali Linux hay các công cụ OSINT. Đóng gói bằng `Dockerfile` và `docker-compose.yml` (~600 MB–1,2 GB) cho phép triển khai toàn bộ hệ thống bằng một lệnh duy nhất thay vì phân phối ảnh máy ảo `.ova` nặng 10–15 GB.

## 2. Triển khai trên môi trường Lab Kali + Whonix (Thực nghiệm chính Chương 5)

### 2.1. Quy tắc ranh giới truy cập và đồng bộ mã nguồn

- **Ranh giới truy cập mạng:** Không mở cổng từ Windows Host vào Kali Linux (không gắn card mạng thứ hai `Host-Only`). Giao diện Web chỉ lắng nghe trên giao diện cục bộ `127.0.0.1:8000` và truy cập trực tiếp bằng trình duyệt Firefox bên trong máy ảo Kali.
- **Quy trình đưa mã nguồn vào Kali (VirtualBox Shared Folder):**
  1. Gắn thư mục `osint/platform/` từ Windows Host vào Kali ở chế độ **Read-Only**.
  2. Sao chép mã nguồn vào ổ đĩa Linux cục bộ: `cp -r /media/sf_platform /home/kali/osint/platform` (không chạy trực tiếp trên thư mục chia sẻ để tránh lỗi phân quyền `chmod` và lỗi khóa tệp `SQLite`).
  3. **Ngắt gắn (tắt) Shared Folder** trước khi tiến hành các phiên thu thập dữ liệu thực nghiệm thật để bảo toàn tính cô lập OPSEC.

```mermaid
flowchart TB
    subgraph KALI["Máy ảo Kali Linux (3584 MB RAM / 2 vCPU)"]
        FF["Firefox trong Kali<br/>http://127.0.0.1:8000"]
        API["FastAPI + Scope Guard + APScheduler<br/>(venv + uvicorn)"]
        TOOLS["Tập công cụ OSINT CLI/API<br/>(shell=False)"]
        DB["storage/raw/ (SHA-256) + osint.db"]
        FF --> API
        API --> TOOLS
        TOOLS --> DB
        DB --> API
    end

    subgraph WHONIX["Máy ảo Whonix Gateway (1280 MB RAM)"]
        TOR["Định tuyến mạng Tor (DNS 10.152.152.10)"]
    end

    TOOLS --> TOR
    TOR --> NET(("Internet / Mục tiêu Honeypot"))
```

### 2.2. Các bước khởi động trong Kali Linux

```bash
cd /home/kali/osint/platform
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
chmod 600 .env
uvicorn app:app --host 127.0.0.1 --port 8000
```

Sau khi khởi động, truy cập `http://127.0.0.1:8000` cho giao diện Web Dashboard hoặc `http://127.0.0.1:8000/docs` để kiểm thử trực tiếp API. Kịch bản kiểm chứng 2 chu kỳ $T_1 \rightarrow T_2$ được đặc tả chi tiết tại [kiem-chung-van-hanh.md](kiem-chung-van-hanh.md).

## 3. Quy chuẩn quản lý tệp cấu hình `.env` và `config.yaml`

### 3.1. Vị trí lưu trữ, phân quyền và mẫu tệp `.env`

- **Vị trí lưu trữ:** `platform/.env` khi chạy trên Lab Kali hoặc Docker cục bộ; `/etc/osint-orchestrator/.env` chỉ dùng khi doanh nghiệp tự cài trực tiếp trên Ubuntu dưới dạng dịch vụ nền **`systemd`** (trình quản lý dịch vụ tự khởi động cùng hệ điều hành Linux).
- **Phân quyền Linux:** Thiết lập `chmod 600 .env` để chỉ đúng tài khoản hệ điều hành Linux chạy tiến trình Backend (`analyst` — tài khoản người dùng thường không có quyền `root`, được `Dockerfile` tự tạo tự động, không phải tài khoản đăng nhập Web) được quyền đọc/ghi.
- **Quy tắc quản lý mã nguồn:** Tuyệt đối không commit tệp `.env` thật hoặc `data/api_keys.env` lên kho Git (bắt buộc khai báo trong `.gitignore`). Chỉ commit tệp mẫu `platform/.env.example`:

```env
APP_HOST=127.0.0.1
APP_PORT=8000
AUTH_ENABLED=false
ADMIN_USER=analyst
ADMIN_PASSWORD=thay_bang_mat_khau_manh
SESSION_SECRET=thay_bang_chuoi_ngau_nhien_32_ky_tu
ALLOW_PRIVATE_IP=false
SHODAN_API_KEY=
VT_API_KEY=
SOCKS5_PROXY=
WEBHOOK_URL=
SQLITE_PATH=./storage/osint.db
```

*(Quy ước xác thực: sử dụng **Trang Login HTML + Cookie Session**; đặt `AUTH_ENABLED=false` trên Lab Kali cục bộ `127.0.0.1` để thao tác nhanh và bắt buộc `AUTH_ENABLED=true` khi triển khai Docker cho doanh nghiệp.)*

### 3.2. Mẫu tệp cấu hình nghiệp vụ `platform/config.yaml`

Khác với `.env` (chứa bí mật riêng từng máy và **không commit** lên Git), tệp `config.yaml` chứa các ngưỡng và luật nghiệp vụ (**có commit** lên Git) để doanh nghiệp tự điều chỉnh số luồng, thời gian chờ và luật cảnh báo mà không sửa mã nguồn Python:

```yaml
# platform/config.yaml
runner:
  max_concurrency: 4
  httpx_rate_limit_per_sec: 5
  retry_http_codes: [429, 502, 504]
  max_retries: 3
  timeouts_sec:
    subfinder: 90
    amass: 180
    theharvester: 120
    crtsh: 30
    httpx: 60
    shodan: 30
    maigret: 120
    holehe: 60
    gitleaks: 60
    exiftool: 30
    phishing_monitor: 180

diff_rules:
  p0_ports: ["8080/tcp", "3306/tcp", "5432/tcp", "6379/tcp", "27017/tcp"]
  p0_subdomain_prefixes: ["admin.", "internal.", "staging.", "dev."]
  required_security_headers:
    - "Strict-Transport-Security"
    - "Content-Security-Policy"
    - "X-Frame-Options"
  tls_expiry_warning_days: 30
  domain_expiry_warning_days: 30
  check_spf_dmarc: true
  phishing_risk_threshold: 50   # Hiệu chỉnh từ bằng chứng scripts/results/cs3_threshold_sweep.json

admiralty_source_ratings:
  httpx: "A"
  gitleaks: "A"
  exiftool: "A"
  subfinder: "B"
  amass: "B"
  crtsh: "B"
  shodan: "B"
  maigret: "B"
  holehe: "B"
  phishing_monitor: "B"
  theharvester: "C"

kpi_targets:
  mttd_ctlog_minutes: 15
  mttr_p0_minutes: 60
  fp_rate_max_pct: 20
  coverage_min_pct: 95
  clean_docs_min_pct: 100
  p0_sla_hours: 24

upload:
  max_file_size_mb: 50
  allowed_extensions: [".pdf", ".docx", ".jpg", ".png"]
  storage_subdir: "raw/uploads"
```

## 4. Đóng gói Docker và kiểm chứng trên Windows Host (Chương 6)

### 4.1. Cấu trúc 4 lớp của Docker Image

Ảnh Docker đóng gói một môi trường Debian Linux tối giản không kèm giao diện đồ họa, gồm 4 lớp xếp chồng: (1) lớp nền `python:3.11-slim` (~130 MB); (2) đúng các công cụ CLI trong tập Adapter v1 (tệp nhị phân Go như `subfinder`, `amass`, `httpx`, `gitleaks`, gói hệ thống `exiftool` và `dnsutils` cho `SPF`/`DMARC`, gói Python `theHarvester`/`maigret`/`holehe`/`dnstwist`); (3) thư viện Web Python (`fastapi`, `uvicorn`, `jinja2`, `apscheduler`, `httpx`, `pydantic`); (4) mã nguồn `osint/platform/`.

### 4.2. Mẫu `Dockerfile` và `docker-compose.yml`

```dockerfile
# platform/Dockerfile
FROM python:3.11-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl git dnsutils libimage-exiftool-perl && rm -rf /var/lib/apt/lists/*
# Cài đặt các tệp nhị phân CLI của tập Adapter v1 vào /usr/local/bin/
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd -m analyst && chown -R analyst:analyst /app
USER analyst
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
```

```yaml
# platform/docker-compose.yml
services:
  osint-orchestrator:
    build: .
    ports:
      - "127.0.0.1:8000:8000"
    env_file:
      - .env
    volumes:
      - ./storage:/app/storage  # Giữ bền osint.db và raw/ khi cập nhật container
    mem_limit: 2g               # Giới hạn cứng RAM qua cgroups
    restart: unless-stopped

  # Dịch vụ tùy chọn khi muốn ẩn danh lưu lượng ngoài Whonix (kích hoạt với --profile tor)
  # Dùng nền alpine chính chủ + gói tor thay cho các ảnh cộng đồng cũ
  tor-proxy:
    image: alpine:3.20
    profiles: ["tor"]
    command: >
      sh -c "apk add --no-cache tor &&
             printf 'SocksPort 0.0.0.0:9050\n' > /etc/tor/torrc &&
             exec tor -f /etc/tor/torrc"
    restart: unless-stopped
```

### 4.3. Đánh giá môi trường kiểm chứng Docker: Windows Host so với máy ảo Kali

Về mặt kỹ thuật, Docker sử dụng `namespace`/`cgroups` của nhân Linux (không đòi ảo hóa lồng nhau VT-x) nên vẫn chạy được trong máy ảo Kali. Tuy nhiên, do máy ảo Kali chỉ có `3584 MB RAM`, việc chạy đồng thời Kali Desktop, Firefox, Docker daemon và 4 tiến trình OSINT dễ tiệm cận trần RAM và tốn thêm 2–4 GB ổ đĩa ảo, đồng thời cần cấu hình chuyển tiếp DNS từ `127.0.0.11` sang `10.152.152.10` của Whonix.

Do đó, quá trình kiểm chứng đóng gói Docker được thực hiện trên **Windows Host (Docker Desktop / WSL2)**:

```powershell
cd D:\Project_tot_nghiep\osint\platform
copy .env.example .env
docker compose up -d --build
```

- **An toàn máy trạm:** Container cô lập hoàn toàn khỏi hệ thống tệp Windows ngoại trừ thư mục `./storage`.
- **An toàn mạng (OPSEC):** Khi kiểm chứng trên Windows Host, chỉ quét mục tiêu Honeypot thuộc ROE hoặc bật VPN / profile `tor` (`SOCKS5_PROXY=socks5h://tor-proxy:9050`) để tránh lộ địa chỉ IP mạng cá nhân.

## 5. Ba cấp độ triển khai an toàn cho doanh nghiệp (Defense-in-Depth)

Lấy mô hình Lab của đồ án làm mức nền an toàn tối thiểu (Cấp 1), các cấp triển khai cho doanh nghiệp bổ sung dần lớp phòng vệ chặt hơn:

| Cấp độ | Kiến trúc vận hành | Lớp bảo mật tăng cường | Quy mô phù hợp |
| :--- | :--- | :--- | :--- |
| **Cấp 1 — Cấp nền** *(tương đương Lab nhóm)* | Máy ảo Kali Linux + Whonix Gateway (hoặc VPN có Kill-Switch); `uvicorn` cục bộ `127.0.0.1:8000`; tắt máy là ngắt hoàn toàn. | Cô lập máy ảo, ẩn danh IP qua Tor/VPN, không mở cổng ra mạng LAN/Internet. | 1–2 nhà phân tích, điều tra theo vụ việc. |
| **Cấp 2 — Vận hành nội bộ SME** | Máy chủ Linux nội bộ đặt trong phân mạng riêng (VLAN/DMZ); chạy `docker compose up -d` (`non-root`, `mem_limit`, Volume `./storage`) phía sau **Reverse Proxy Nginx**. Cổng `8000` khóa kín khỏi mạng ngoài; nhiều nhân viên IT ngồi máy trạm văn phòng (hoặc bật VPN công ty) cùng mở `https://osint-internal.corp.local` dùng chung 1 cơ sở dữ liệu `osint.db` (tên miền `.local` chỉ tồn tại trong mạng công ty, không mở ra Internet công cộng). | (1) Tường lửa VLAN, (2) Nginx nhận HTTPS cổng `443`, giải mã TLS rồi chuyển nội bộ vào cổng `8000`, (3) trang đăng nhập Session, (4) cô lập container `non-root`, (5) đường ra Internet tách biệt IP văn phòng và sao lưu mã hóa định kỳ. | Doanh nghiệp vừa và nhỏ (SME) giám sát EASM 24/7. |
| **Cấp 3 — Doanh nghiệp lớn** *(hướng mở rộng)* | Kế thừa Cấp 2; thay SQLite bằng **PostgreSQL mã hóa lưu trữ**, thay `.env` tĩnh bằng **HashiCorp Vault/KMS**, đăng nhập **SSO/LDAP** có nhật ký kiểm toán và đẩy JSON cảnh báo `P0` một chiều sang **SIEM (Wazuh/ELK/Splunk)**. | Loại bỏ bí mật tĩnh trên đĩa, chống sửa đổi nhật ký kiểm toán, chịu tải ghi đồng thời từ nhiều nhóm SOC. | Tổ chức lớn có trung tâm SOC tập trung. |

### Mẫu cấu hình Reverse Proxy Nginx HTTPS cho Cấp 2

```nginx
server {
    listen 443 ssl http2;
    server_name osint-internal.corp.local;

    ssl_certificate     /etc/nginx/certs/osint.crt;
    ssl_certificate_key /etc/nginx/certs/osint.key;
    ssl_protocols       TLSv1.2 TLSv1.3;

    location / {
        proxy_pass         http://127.0.0.1:8000;
        proxy_set_header   Host $host;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
        proxy_read_timeout 120s;
    }
}
```

## 6. Lưu ý bản quyền mã nguồn mở và dự phòng trình diễn trước Hội đồng

- **Tuân thủ giấy phép:** Khi đóng gói Docker phân phối nội bộ, liệt kê rõ giấy phép gốc (MIT/Apache/GPL) của từng công cụ CLI/Python trong tệp `README` của `platform/`.
- **Phương án dự phòng khi bảo vệ:** Mạng Wi-Fi phòng bảo vệ hoặc mạch Tor có thể mất ổn định đúng thời điểm trình diễn. Cần chuẩn bị sẵn: (1) một tệp `storage/osint.db` đã lưu kết quả thực nghiệm thật $T_1$ và $T_2$ để trình bày ngay các màn hình `Assets`, `Comparison`, `Diff` và `Report`; (2) chế độ tick chọn nhanh 2–3 Adapter tốc độ cao (`crtsh`, `httpx`, `exiftool`, thời lượng ~15–20 giây) để chạy minh họa trực tiếp.
