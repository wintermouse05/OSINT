# Cấu trúc Chuẩn Toàn bộ Dự án OSINT

[Trang chủ](../README.md) · [Hướng dẫn](HUONG-DAN.md) · [Phạm vi và quyết định](PHAM-VI-VA-QUYET-DINH.md) · [Đề cương chính thức](DE-CUONG-CHINH-THUC.md) · [Đề bài gốc](DE-BAI-GOC.md)

Tài liệu này quy định cấu trúc thư mục thống nhất trên **máy cục bộ / Git (`osint/`)** và trên **Google Drive (`OSINT-KhoaLuan-2026-2027/`)** cho toàn bộ nhóm thực hiện.

---

## 1. Nguyên tắc tổ chức cốt lõi

1. **Một nguồn sự thật (Single Source of Truth):** Toàn bộ tài liệu nộp trường (`D01`–`D06`, `D08`, `D09`) viết tại `deliverables/`. `OSINT-Wiki/` chỉ giữ trạng thái, kiểm chứng và đường dẫn trỏ sang `deliverables/`, `lab/`, `platform/`.
2. **Tách bạch Git và Google Drive:**
   - **GitHub** chỉ lưu **mã nguồn** (`platform/`, `lab/`) và **văn bản chữ** (`.md`, `.tex` trong `OSINT-Wiki/`, `deliverables/`).
   - **Google Drive** lưu toàn bộ **ảnh gốc không che**, **dữ liệu thô nặng** (raw JSON, CSV, log) và **giấy tờ nhạy cảm** (ROE đã ký, hóa đơn domain/VPS, `.env` chia sẻ nhóm).
3. **Biên soạn `.md` → Đóng gói `.tex`:** Tài liệu trong `deliverables/` viết bằng Markdown thuần theo [AGENTS.md](../../AGENTS.md) Mục 4 để chuyển sang LaTeX (`.tex`) xuất PDF nộp Hội đồng.

---

## 2. Cây thư mục chuẩn trên Máy & Git (`osint/`)

```text
osint/
├── AGENTS.md                            # Quy chuẩn cho AI Agent (code, văn phong, .md -> .tex)
├── README.md                            # Trang giới thiệu gốc của repository
├── OSINT-Wiki/                          # [TRÊN GIT] Trung tâm quản lý tiến độ, yêu cầu, quyết định
│
├── platform/                            # [TRÊN GIT] Sản phẩm D07: Mã nguồn Automated OSINT Platform
│   ├── .env.example                     # Mẫu biến môi trường (không chứa key thật)
│   ├── .env                             # [IGNORE] Chứa API key và mật khẩu DB thật
│   ├── docker-compose.yml / Dockerfile
│   ├── backend/                         # FastAPI, API routers, DB models & migrations
│   ├── orchestrator/                    # Router, runner, raw_store, normalizer, deduplicator, admiralty, diffing
│   ├── plugins/                         # BasePlugin + adapters (gitleaks, sherlock, subfinder, amass, dnstwist...)
│   ├── frontend/                        # Giao diện Web Dashboard
│   ├── tests/                           # Unit test & integration test
│   └── runtime/                         # [IGNORE] Dữ liệu raw/log/DB tạm sinh ra khi chạy thử
│
├── lab/                                 # [TRÊN GIT] Hạ tầng & kỹ thuật dựng Lab, OPSEC, Honeypot
│   ├── honeypot/                        # Docker/config web giả, dữ liệu mồi placeholder
│   ├── opsec/                           # Script cấu hình mạng VPN/Whonix/Tor, runbook thao tác
│   └── scripts/                         # Script dựng/reset lab hoặc thu thập thủ công
│
├── deliverables/                        # [TRÊN GIT] Toàn bộ bản thảo chữ (.md -> .tex) để xuất bản nộp
│   ├── README.md                        # Mục lục điều hướng sản phẩm D02–D08
│   ├── bao-cao-tong-ket/                # Báo cáo dự án tốt nghiệp 6 chương (80–100 trang) + main.tex + build/ [IGNORE]
│   ├── pham-vi-roe/                     # Văn bản ROE và cam kết phạm vi (roe-va-pham-vi.md)
│   ├── huong-dan-lab/                   # Tài liệu hướng dẫn Lab OSINT (cai-dat-lab.md)
│   ├── bo-cong-cu/                      # Cheatsheet >40 tool & đánh giá ~15 tool
│   ├── kich-ban-thuc-nghiem/            # Hồ sơ 3 Case Study (cs1/, cs2/, cs3/) và mau-ap-dung/
│   │   ├── cs1/                         # (01-ke-hoach-va-thiet-lap.md, 02-bao-cao-dieu-tra.md)
│   │   ├── cs2/                         # (01-ke-hoach-va-thiet-lap.md, 02-bao-cao-dieu-tra.md)
│   │   ├── cs3/                         # (01-ke-hoach-va-thiet-lap.md, 02-bao-cao-dieu-tra.md)
│   │   └── mau-ap-dung/                 # Hồ sơ điền theo 3 biểu mẫu chuẩn cho CS1, CS2, CS3
│   ├── bieu-mau/                        # Bộ 3 biểu mẫu chuẩn (Report, Log, Pivot)
│   ├── van-hanh/                        # Quy trình vận hành doanh nghiệp & bảng KPI
│   └── slides/                          # Nguồn slide bảo vệ & kịch bản demo
│
└── data/                                # [CỤC BỘ - TẢI TỪ DRIVE - IGNORE KHỎI GIT]
    ├── README.md                        # [TRÊN GIT] Cấu trúc kho dữ liệu & danh mục ảnh
    ├── manifests/                       # [TRÊN GIT] File cs1.sha256, cs2.sha256, cs3.sha256
    ├── cs1/                             # assets/ (ảnh đã che thông tin cá nhân) + raw/ (JSON, CSV, logs)
    ├── cs2/                             # assets/ + raw/
    ├── cs3/                             # assets/ + raw/
    ├── lab/                             # Ảnh chứng minh Kali/VPN/Tor/Snapshot/Honeypot
    ├── tools/                           # Ảnh chụp test 15–40 công cụ
    ├── bao-cao/                         # Hình kiến trúc, biểu đồ KPI cho D01
    ├── slides/                          # Ảnh & video demo cho D09
    └── phap-ly-va-secrets/              # Bản scan ROE có chữ ký, hóa đơn domain/VPS, .env chia sẻ nhóm
```

*(Các thư mục con bên trong `platform/`, `lab/`, `deliverables/`, `data/` chỉ được tạo khi bắt đầu triển khai đúng phần việc đó).*

---

## 3. Cây thư mục chuẩn trên Google Drive (`OSINT-KhoaLuan-2026-2027/`)

```text
OSINT-KhoaLuan-2026-2027/
├── OSINT-Data/                          # [TẢI 1 CỤM NÀY -> GIẢI NÉN ĐÈ VÀO osint/data/]
│   ├── cs1/ (assets/, raw/)
│   ├── cs2/ (assets/, raw/)
│   ├── cs3/ (assets/, raw/)
│   ├── lab/
│   ├── tools/
│   ├── bao-cao/
│   ├── slides/
│   └── phap-ly-va-secrets/
│
├── Thanh-Pham-Ban-Nop/                  # [CÁC FILE PDF/PPTX ĐÃ RENDER XONG ĐỂ NỘP TRƯỜNG]
│   ├── D01_Bao_Cao_Tong_Ket.pdf
│   ├── D02_ROE_Da_Ky.pdf
│   ├── D03_Huong_Dan_Lab_OSINT.pdf
│   ├── D04_Cheatsheet_Va_Danh_Gia_Tools.pdf
│   ├── D05_Playbook_CS1.pdf / CS2.pdf / CS3.pdf
│   ├── D06_Bo_Bieu_Mau.pdf
│   ├── D08_Quy_Trinh_SOP_Va_KPI.pdf
│   └── D09_Slide_Bao_Ve.pptx
│
└── Lab-VM-Backup/                       # [TÙY CHỌN] Snapshot / file .ova máy ảo Kali sạch
```

---

## 4. Quy ước làm việc nhóm trên Git
- Đặt tên file/thư mục không dấu, không khoảng trắng, dùng dấu gạch ngang (`-`).
- Mỗi thành viên làm việc trên nhánh riêng (`feat/...`), không push trực tiếp file nhạy cảm (`data/`, `.env`, `platform/runtime/`).
- Chỉ chạy `python scripts/refresh_hub.py` khi gộp vào nhánh chính để tránh xung đột 6 file tự sinh của Wiki.
