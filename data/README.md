# Kho Dữ liệu và Bằng chứng (`data/`)

**Điều hướng nhanh:** [Trang chủ](../README.md) · [Bàn giao (`Deliverables`)](../deliverables/README.md) · [Bộ công cụ (`D04`)](../deliverables/bo-cong-cu/README.md) · [Dữ liệu & Bằng chứng](README.md) · [OSINT WikiHub](../OSINT-Wiki/README.md)

Thư mục này lưu trữ **ảnh bằng chứng đã che thông tin cá nhân (`redacted`)**, **dữ liệu thu thập thô** (`raw/`, `logs/`, `CSV`, `JSON`) và **bảng băm toàn vẹn `manifests/*.sha256`** phục vụ đối chiếu kết quả cho toàn bộ dự án tốt nghiệp.

- **Không đẩy lên Git:** Toàn bộ ảnh và dữ liệu thô trong `lab/`, `tools/`, `cs1/`, `cs2/`, `cs3/` được loại trừ khỏi Git (chia sẻ qua Google Drive) để tránh đẩy tệp nhị phân nặng và khóa cấu hình riêng tư lên kho lưu trữ.
- **Ảnh gốc chưa che:** Luôn lưu riêng tại `_local/raw_unredacted/`, tuyệt đối không đưa vào `data/`.
- **Giữ trên Git:** Chỉ theo dõi `data/README.md` (và các tệp kiểm chứng không chứa bí mật nếu được chỉ định).

## 1. Cấu trúc Thư mục Chuẩn của `data/`

```text
data/
├── README.md
├── lab/                          <- Ảnh cấu hình môi trường Host, Whonix, Kali (D03)
├── tools/                        <- 10 ảnh đối chiếu và dữ liệu thô raw/ của 15 công cụ (D04)
├── cs1/assets/                   <- Ảnh và dữ liệu bằng chứng Case Study 1
├── cs2/assets/                   <- Ảnh và dữ liệu bằng chứng Case Study 2
├── cs3/                          <- Ảnh bằng chứng (assets/) và dữ liệu thực nghiệm Mức 1 (raw/, alerts/)
└── manifests/                    <- Tệp *.sha256 kiểm chứng toàn vẹn từng gói bằng chứng
```

## 2. Danh mục Bằng chứng Theo Từng Hạng mục

- **`data/lab/`:** `01-protonvpn-killswitch.png`, `02-whonix-gateway-check.png`, `03-kali-vm-isolation.png`, `04-kali-ip-dns-leak.png`, `05-firefox-webrtc-profile.png`, `06-clean-snapshot.png`.
- **`data/tools/`:** `01-subfinder-amass.png` đến `10-google-dork-tor.png` cùng dữ liệu đầu ra nguyên bản trong `data/tools/raw/<tên-công-cụ>/`.
- **`data/cs1/assets/`:** Bộ tệp bằng chứng đã che thông tin cá nhân của Case Study 1 (`12` ảnh hiện có và `3` ảnh bổ sung).
- **`data/cs2/assets/`:** `01-domain-dns-setup.png` đến `07-exiftool-metadata.png`.
- **`data/cs3/assets/`:** `01-cs3-monitor-setup.png`, `02-candidates-collection.png`, `03a-virustotal-checks.png`, `03b-urlscan-sandbox.png`, `03b-2..03b-5` (các tên miền kiểm chứng sống), `04-infra-pivot.png`, `05-early-warning-alerts.png`.

Xem cấu trúc tổng thể của toàn dự án tại [CAU-TRUC-DU-AN.md](../OSINT-Wiki/00-dieu-hanh/CAU-TRUC-DU-AN.md).
