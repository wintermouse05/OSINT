# 01. Tổng quan và Quyết định Kiến trúc Nền tảng (`platform/`)

[Mục lục tài liệu](README.md) · [Tiếp theo: 02. Đặc tả Chức năng và API](02-dac-ta-chuc-nang-va-api.md)

## 1. Mức độ cần thiết và bài toán nền tảng giải quyết

### 1.1. Tác dụng thực tế của Orchestrator

Trong quy trình thu thập tình báo nguồn mở (OSINT) thủ công, người điều tra phải thực thi rời rạc 5–10 công cụ dòng lệnh khác nhau (`subfinder`, `amass`, `httpx`, `gitleaks`, `exiftool`, ...), đối mặt với 4 hạn chế kỹ thuật trực tiếp:

1. **Định dạng đầu ra không đồng nhất:** Mỗi công cụ xuất một định dạng riêng (JSON, JSONL, văn bản thuần, CSV), tốn thời gian tổng hợp và dễ bỏ sót thực thể trùng lặp.
2. **Đứt gãy chuỗi bảo quản bằng chứng:** Khi thao tác tay trên nhiều cửa sổ dòng lệnh, dễ quên lưu tệp kết quả gốc hoặc quên tính mã băm SHA-256 theo múi giờ UTC.
3. **Không phát hiện được biến động theo thời gian:** Khó so sánh nhanh tập tài sản giữa lần quét tuần trước ($T_1$) và tuần này ($T_2$) để cảnh báo cổng mở mới hoặc bí mật rò rỉ mới.
4. **Rủi ro vượt phạm vi pháp lý (ROE):** Dễ nhập nhầm tên miền bên thứ ba hoặc dải IP nội bộ khi thao tác hàng loạt.

Nền tảng điều phối `platform/` giải quyết cả 4 hạn chế trên thông qua một tiến trình tự động hóa thống nhất: nhận đầu vào đã kiểm soát ROE, chạy song song các Adapter, lưu tệp thô kèm SHA-256, chuẩn hóa vào SQLite, so sánh biến động $T_1 \rightarrow T_2$ và xuất báo cáo HTML/JSON/CSV.

### 1.2. Phân định ranh giới sản phẩm: 5 khối nhóm thực hiện và 3 khối hạ tầng doanh nghiệp

Để bảo đảm tính khả thi trong khuôn khổ khóa luận (4 sinh viên, 7 tháng) đồng thời có thể bàn giao cho doanh nghiệp vừa và nhỏ (SME) sử dụng thực tế, phạm vi toàn hệ thống được phân tách thành 8 khối thuộc 2 nhóm trách nhiệm rõ ràng:

| Nhóm trách nhiệm                                                         | Khối                                                          | Thành phần cụ thể                                                                                                                                                                                                                                                                          | Mức độ hoàn thiện mục tiêu                                                  |
| :-------------------------------------------------------------------------- | :------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| **A. Nhóm thực hiện và kiểm chứng thật** (`osint/platform/`) | **Khối 1: Lõi an toàn & Điều phối** | `Scope Guard` (ROE 6 loại `target_type` + kiểm tra tệp tải lên), `runner.py` (**Pipeline 2 pha**, `asyncio.Semaphore(4)`, `timeout`, thu hồi tiến trình), `BasePlugin`, cờ `schedule_default` (tách định kỳ 24/7 vs vụ việc) và tập Adapter v1 đủ 3 cụm Chương 6 (EASM, Rò rỉ bí mật, Phishing thương hiệu). | Mã nguồn đầy đủ, kiểm thử thật trên Kali + Whonix. |
| | **Khối 2: Lưu trữ, Phân tích & KPI** | `Raw Store` (SHA-256), `Normalizer` (che bí mật, gộp trùng, kiểm tra Security Headers, hạn TLS, DNS `SPF`/`DMARC` và hạn tên miền `RDAP`), `Admiralty Engine`, `Allowlist/Suppress`, SQLite 6 bảng (`storage/`), `Diff Engine` ($T_1 \rightarrow T_2$), `audit.log` và `kpi_summary.json`. | Mã nguồn đầy đủ, kiểm thử qua dữ liệu thật CS2. |
| | **Khối 3: API & Giao diện Web** | 8 REST API lõi + 7 API vận hành (gồm `/kpi`, `/upload-scan`, `/bulk-review`, `/test-webhook`), Web Dashboard 6 khu vực (Jinja2 + Bootstrap 5 + HTMX), Trang Login HTML + Cookie Session (`AUTH_ENABLED`), xuất `HTML`/`JSON`/`CSV`. | Giao diện chạy thật, chụp 5 ảnh minh chứng Chương 4. |
| | **Khối 4: Tự động hóa & Đóng gói** | `APScheduler` (lịch định kỳ lưu DB), Discord Webhook cảnh báo `P0` + nút `Test Webhook`, `.env.example`, `config.yaml`, `Dockerfile` + `docker-compose.yml`. | Kiểm chứng chạy thật bằng 1 lệnh trên Windows Docker Desktop. |
| | **Khối 5: Tài liệu & Kiểm thử** | Bộ 7 tài liệu `platform/docs/` (`README`, `01`–`05`, `kiem-chung-van-hanh`) và kiểm thử chấp nhận 16 kịch bản `TC-01..TC-16`. | Đầy đủ nhật ký kiểm thử và bảng đối chiếu Thủ công vs Orchestrator. |
| **B. Doanh nghiệp tự cấu hình trên hạ tầng vận hành**        | **Khối 6: Hạ tầng mạng & Bảo mật biên**           | Cấp 1 máy chủ Linux (2–4 GB RAM) trong phân mạng VLAN/DMZ quản trị riêng, tường lửa khóa cổng `8000`, cấu hình Nginx HTTPS với chứng chỉ công ty và đường ra Internet riêng.                                                                                        | Cung cấp sẵn mẫu cấu hình Nginx và hướng dẫn triển khai 3 cấp độ.     |
|                                                                             | **Khối 7: Dữ liệu & Khóa thương mại**             | Tự khai báo `allowed_scope` chính chủ, nạp khóa API thương mại (Shodan/VirusTotal nếu cần), thiết lập lịch sao lưu mã hóa thư mục `storage/`.                                                                                                                           | Cung cấp sẵn tệp mẫu `.env.example` và `config.yaml`.                     |
|                                                                             | **Khối 8: Mở rộng cấp tập đoàn** *(tùy chọn)* | Chuyển kết nối tầng `storage/db.py` sang PostgreSQL, nạp khóa từ HashiCorp Vault/KMS, tích hợp SSO/LDAP và đẩy JSON sang SIEM (Wazuh/ELK/Splunk).                                                                                                                                | Thiết kế sẵn kiến trúc tách lớp và đầu ra JSON chuẩn hóa.              |

## 2. Quyết định kiến trúc Mức 2 (Web đơn khối gọn nhẹ)

### 2.1. Lý do lựa chọn kiến trúc Mức 2 thay cho Mức 1 và Mức 3

- **Không chọn Mức 1 (CLI + HTML tĩnh):** Thiếu REST API, không có lịch sử truy vấn động qua cơ sở dữ liệu và hạn chế khả năng trình diễn tương tác trước Hội đồng.
- **Không chọn Mức 3 (Microservices: React + PostgreSQL + Celery/Redis + Docker 5+ container):** Tiêu thụ 2,5–3,5 GB+ RAM, vượt ngưỡng an toàn của máy ảo Kali Linux (`3584 MB RAM / 2 vCPU`), tăng gấp 3–4 lần độ phức tạp vận hành và rủi ro sự cố cấu hình khi bảo vệ.
- **Lựa chọn Mức 2 (Web đơn khối: FastAPI + Jinja2/Bootstrap 5/HTMX + SQLite + `asyncio.Semaphore(4)` + `APScheduler`):** Chỉ chạy trong **1 tiến trình Python duy nhất**, tiêu thụ ~150–250 MB RAM, giữ 100% mã nguồn bằng Python + HTML cơ bản, đáp ứng trọn vẹn cả 8 API lõi, giao diện Web trực quan và khả năng đóng gói 1 container Docker cho doanh nghiệp SME. Dù triển khai trên một máy, hệ thống vẫn tách hai vai trò Frontend (trình duyệt hiển thị giao diện, không có quyền tự gọi lệnh Linux hay đọc SQLite) và Backend (tiến trình Python `uvicorn` thực thi công cụ và truy xuất dữ liệu) để vừa gọn trên 1 máy Kali vừa mở rộng ngay cho nhiều nhân viên dùng chung qua mạng công ty.

### 2.2. Bảng quyết định công nghệ theo 5 tầng

| Tầng                            | Công nghệ đã chọn                                                              | Phương án loại bỏ                        | Căn cứ kỹ thuật ngắn gọn                                                                                                                                                                                                    |
| :------------------------------- | :---------------------------------------------------------------------------------- | :-------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**               | Jinja2 + Bootstrap 5 + HTMX                                                         | React / Next.js SPA                           | Không cần Node.js hay bước biên dịch riêng; ảnh Docker nhỏ hơn ~200–300 MB; HTMX tự cập nhật trạng thái quét không cần F5; thiết kế API-First vẫn cho phép thay Frontend sau này mà không sửa Backend. |
| **Backend**                | Python FastAPI (ASGI)                                                               | Flask (WSGI), Django, Express                 | Hỗ trợ gốc `async/await` cho `subprocess`, kiểm tra kiểu dữ liệu đầu vào tự động bằng `Pydantic`, tự sinh Swagger UI (`/docs`), dùng chung 100% ngôn ngữ Python với hệ sinh thái phân tích OSINT.  |
| **Database**               | SQLite (chế độ WAL, 6 bảng)                                                     | JSON thuần, PostgreSQL                       | Chống ghi đè đồng thời và hỗ trợ chỉ mục B-Tree ($O(\log n)$), giao dịch ACID, tiêu thụ 0 MB RAM nền, sao lưu bằng 1 tệp `osint.db`; tách lớp `storage/` giúp nâng cấp lên PostgreSQL khi cần.     |
| **Song song & Lập lịch** | `asyncio.Semaphore(4)` + `APScheduler`                                          | Chạy tuần tự, Celery + Redis               | Tối ưu cho tác vụ I/O-bound (chờ mạng Tor/CLI), giới hạn 4 luồng tránh tràn RAM Kali; không cần cài thêm dịch vụ Redis/Worker riêng; `APScheduler` chạy nhất quán cả trên Kali và Docker.               |
| **Triển khai**            | `venv` + `uvicorn` (Lab Kali) và `Dockerfile` + `docker-compose.yml` (SME) | Đóng gói cả máy ảo `.ova` (10–15 GB) | Cùng 1 bộ mã nguồn; chạy trực tiếp trên Kali để tận dụng công cụ sẵn có và Whonix Gateway; đóng gói Docker (~600 MB–1,2 GB) để triển khai 1 lệnh trên máy Linux/Windows sạch.                         |

## 3. Sơ đồ kiến trúc phân lớp và cấu trúc thư mục mã nguồn

```mermaid
flowchart TB
    subgraph UI["Tầng Tiếp nhận (Web / API)"]
        WEB["Web Dashboard<br/>(Jinja2 + Bootstrap 5 + HTMX)"]
        REST["8 REST API lõi + 7 API vận hành<br/>(FastAPI + Pydantic + Login Session)"]
    end

    subgraph CORE["Tầng Kiểm soát và Điều phối"]
        SG["Scope Guard<br/>(ROE 6 target_type + Upload Guard)"]
        RUN["Async Runner — Pipeline 2 pha<br/>(Pha 1 Discovery -> Pha 2 Enrichment)"]
        SCH["APScheduler<br/>(Quét định kỳ T1 -> T2)"]
    end

    subgraph PLUGIN["Tầng Kết nối Công cụ (Mở rộng theo BasePlugin)"]
        ADP["Tập Adapter v1 (10 lõi + 1 Phishing CS3)<br/>CLI (shell=False) và HTTP API"]
    end

    subgraph DATA["Tầng Lưu trữ, Phân tích và Xuất"]
        RAW["Raw Store<br/>(raw/ + SHA-256)"]
        NORM["Normalizer + Headers/TLS/SPF/DMARC/RDAP<br/>+ Deduplicator + Admiralty Code"]
        DB["SQLite (osint.db — 6 bảng)"]
        DIFF["Diff Engine (T1 -> T2) + KPI<br/>+ Reporter (HTML/JSON/CSV) + Webhook P0"]
    end

    WEB --> REST
    REST --> SG
    SCH --> SG
    SG --> RUN
    RUN --> ADP
    ADP --> RAW
    RAW --> NORM
    NORM --> DB
    DB --> DIFF
    DIFF --> WEB
```

**Cấu trúc thư mục mã nguồn chuẩn trong `osint/platform/`:**

```text
osint/platform/
├── app.py                  # [Khối 3] Điểm khởi động FastAPI, gắn Web, API và APScheduler
├── auth.py                 # [Khối 3] Xác thực Trang Login HTML + Cookie Session (AUTH_ENABLED)
├── config.py               # [Khối 4] Nạp cấu hình từ os.environ, .env và config.yaml
├── routes_projects.py      # [Khối 3] Quản lý dự án, ROE, lịch quét, Upload, KPI, Test Webhook
├── routes_scans.py         # [Khối 3] Chạy quét, theo dõi, Assets, Review/Suppress, Comparison, Diff, Report
├── core/                   # [Khối 1] Lõi an toàn và điều phối
│   ├── scope_guard.py      # Kiểm tra ROE 6 loại target_type, chống SSRF/shell và lọc file upload
│   ├── runner.py           # Điều phối Pipeline 2 pha, asyncio.Semaphore(4), timeout và thu hồi tiến trình
│   └── redactor.py         # Lọc khóa bí mật ([REDACTED]) và che mật khẩu trước khi ghi DB
├── adapters/               # [Khối 1] Tầng kết nối công cụ mở rộng
│   ├── base.py             # Lớp trừu tượng BasePlugin, AdapterInput, AdapterResult
│   ├── registry.py         # Đăng ký Adapter, lọc theo target_type và gắn cờ schedule_default
│   ├── phishing_monitor.py # Adapter #11 tái sử dụng dnstwist + chấm điểm Risk Score (ngưỡng 50) từ CS3
│   └── *.py                # Các tệp Adapter riêng lẻ (mỗi công cụ 1 tệp độc lập)
├── normalizer/             # [Khối 2] Chuẩn hóa, kiểm tra thụ động bổ trợ và chấm điểm
│   ├── parser.py           # Chuẩn hóa FQDN, IP:port/proto, kiểm tra Security Headers, hạn TLS, SPF/DMARC và RDAP
│   └── admiralty.py        # Chấm điểm Admiralty Code theo tính độc lập nguồn phát hiện
├── diff_engine/            # [Khối 2 & 4] So sánh biến động và cảnh báo
│   ├── comparator.py       # Tách NEW_ASSET, REMOVED_ASSET, STATE_CHANGED (bỏ qua mục suppressed)
│   └── webhook.py          # Gửi cảnh báo P0 qua Discord Webhook (kèm Test Webhook) và ghi alerts.log
├── storage/                # [Khối 2] Lưu trữ bền vững, kiểm toán và báo cáo
│   ├── db.py               # Quản trị kết nối và lược đồ SQLite 6 bảng (tách lớp sẵn sàng đổi DB)
│   ├── raw_store.py        # Lưu nguyên bản đầu ra thô và tính mã băm SHA-256
│   ├── audit.py            # Ghi nhật ký kiểm toán thao tác quản trị (storage/audit.log dạng JSONL)
│   ├── kpi.py              # Tính tự động kpi_summary.json (MTTR, FP rate, tỷ lệ PDF sạch)
│   └── reporter.py         # Kết xuất báo cáo HTML, JSON và CSV (UTF-8 BOM) kèm danh mục bằng chứng
├── templates/              # [Khối 3] Giao diện Jinja2 + Bootstrap 5 + HTMX (autoescape=True)
├── docs/                   # [Khối 5] Bộ 7 tài liệu thiết kế và vận hành (README, 01..05, kiem-chung-van-hanh)
├── scripts/                # [Khối 5] Kịch bản phân tích ngoại tuyến (threshold_sweep.py + results/)
├── tests/                  # [Khối 5] Bộ kiểm thử tự động pytest (Unit Test + Integration Test)
├── .env.example            # [Khối 4] Mẫu biến môi trường (không commit tệp .env thật)
├── config.yaml             # [Khối 4] Cấu hình timeout, số luồng, luật P0 và ngưỡng kiểm tra
├── Dockerfile              # [Khối 4] Đóng gói 1 container Linux gồm Python + tập công cụ OSINT
└── docker-compose.yml      # [Khối 4] Cấu hình chạy 1 lệnh cho doanh nghiệp (Volume, non-root, mem_limit)
```

## 4. Định hướng mở rộng phiên bản v2 (Ngoài phạm vi lập trình v1)

Các tính năng dưới đây có giá trị ở quy mô vận hành dài hạn nhưng được xếp sang phiên bản mở rộng v2 nhằm bảo đảm tiến độ đồ án, giữ nguyên ranh giới ROE thụ động và bảo toàn nguyên vẹn kho bằng chứng SHA-256:

1. **Chính sách tự dọn tệp thô theo tuổi (`raw_retention_days`):** Chỉ cần khi doanh nghiệp chạy 24/7 trên 6 tháng; không bật ở v1 để bảo toàn 100% tệp `raw/` phục vụ đối chiếu SHA-256 khi nghiệm thu.
2. **Sơ đồ Pivot tương tác trên Web (`vis-network` JS):** Trực quan hóa đồ thị `Domain -> Subdomain -> IP -> Port -> Cert` khi quy mô tài sản lớn.
3. **Quét cổng và cấu hình hở chủ động (`naabu`, `nuclei`):** Chỉ tích hợp khi tổ chức có văn bản ROE cấp phép kiểm thử chủ động riêng.
4. **Lịch sử vòng đời tài sản đa tháng (Asset Timeline) và tìm kiếm toàn cục.**
5. **Phân quyền đa tài khoản (`RBAC`) và gửi cảnh báo qua `Email SMTP`.**
