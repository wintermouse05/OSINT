# Kho Dữ liệu và Bằng chứng (`data/`)

Thư mục này lưu trữ **ảnh bằng chứng đã che thông tin cá nhân (`redacted`)**, **dữ liệu thu thập thô** (`raw/`, `logs/`, `CSV`, `JSON`) và **bảng băm toàn vẹn `manifests/*.sha256`** phục vụ đối chiếu kết quả cho toàn bộ dự án tốt nghiệp.

- **Không đẩy lên Git:** Toàn bộ ảnh và dữ liệu thô trong `cs1/`, `cs2/`, `cs3/`, `lab/` được loại trừ qua `.git/info/exclude` để tránh đẩy tệp nhị phân nặng và dữ liệu chưa kiểm tra lên kho lưu trữ.
- **Ảnh gốc chưa che:** Luôn lưu riêng tại `_local/raw_unredacted/`, tuyệt đối không đưa vào `data/`.
- **Giữ trên Git:** Chỉ theo dõi `data/README.md` và thư mục `manifests/*.sha256`.

## 1. Cấu trúc Thư mục Chuẩn của `data/`

```text
data/
├── README.md
├── lab/                          <- Ảnh cấu hình môi trường Host, Whonix, Kali (D03)
├── cs1/assets/                   <- Ảnh và dữ liệu bằng chứng Case Study 1
├── cs2/assets/                   <- Ảnh và dữ liệu bằng chứng Case Study 2
├── cs3/assets/                   <- Ảnh và dữ liệu bằng chứng Case Study 3
└── manifests/                    <- Tệp *.sha256 kiểm chứng toàn vẹn từng gói bằng chứng
```

## 2. Danh mục Ảnh Cần Có Theo Từng Case Study

- **`data/cs1/assets/`:** Bộ tệp bằng chứng đã che thông tin cá nhân của Case Study 1 (`12` ảnh hiện có và `3` ảnh bổ sung: `01-setup-duckdns-dig.png`, `01-seeding-gist-commit.png`, `02-dieu-tra-pivot-graph.png`).
- **`data/cs2/assets/`:** `01-domain-dns-setup.png`, `02-vps-nginx-ssl-setup.png`, `03-crtsh-ct-indexed.png`, `04-subdomain-enum.png`, `05a-dns-httpx-headers.png`, `05b-urlscan-tech.png`, `06-shodan-ports.png`, `07-exiftool-metadata.png`.
- **`data/cs3/assets/`:** `01-cs3-monitor-setup.png`, `02-candidates-collection.png`, `03a-virustotal-checks.png`, `03b-urlscan-sandbox.png`, `04-infra-pivot.png`, `05-early-warning-alerts.png`.

Xem cấu trúc tổng thể của toàn dự án tại [CAU-TRUC-DU-AN.md](../OSINT-Wiki/00-dieu-hanh/CAU-TRUC-DU-AN.md).
