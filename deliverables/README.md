# Bộ Sản phẩm Bàn giao (`Deliverables`) — Dự án Tốt nghiệp OSINT

**Điều hướng nhanh:** [Trang chủ](../README.md) · [Bàn giao (`Deliverables`)](README.md) · [Bộ công cụ (`D04`)](bo-cong-cu/README.md) · [Dữ liệu & Bằng chứng](../data/README.md) · [OSINT WikiHub](../OSINT-Wiki/README.md)

Thư mục này lưu trữ các tài liệu chuẩn hóa phục vụ nghiên cứu, thực nghiệm và vận hành trong đề tài dự án tốt nghiệp, đặt tên thống nhất bằng tiếng Việt không dấu.

## 1. Cấu trúc Thư mục `deliverables/`

```text
deliverables/
├── README.md
├── bao-cao-tong-ket/ (main.tex, main.pdf, tex/, md/)
├── bieu-mau/
│   ├── mau-bao-cao-osint/ (.tex, .pdf, .docx)
│   ├── mau-nhat-trinh-dieu-tra/ (.tex, .pdf, .docx)
│   └── mau-so-do-pivot/ (.tex, .pdf, .docx)
├── bo-cong-cu/
│   ├── README.md
│   ├── tong-quan-bo-cong-cu/ (.tex, .pdf)
│   ├── dorking-va-tu-dong-hoa/ (.tex, .pdf)
│   ├── danh-gia-15-cong-cu/ (.tex, .pdf)
│   ├── quyet-dinh-tich-hop-nen-tang/ (.tex, .pdf)
│   └── thuc-hanh-nhom/ (nhom-01..09 mỗi mục gồm .tex, .pdf)
├── huong-dan-lab/ (cai-dat-lab.md, .tex, .pdf)
├── pham-vi-roe/ (roe-va-pham-vi.md, .tex, .pdf)
├── kich-ban-thuc-nghiem/
│   ├── cs1/ (01-ke-hoach-va-thiet-lap.md, 02-bao-cao-dieu-tra.md)
│   ├── cs2/ (01-ke-hoach-va-thiet-lap.md, 02-bao-cao-dieu-tra.md)
│   ├── cs3/ (01-ke-hoach-va-thiet-lap/, 02-bao-cao-dieu-tra/, scripts/)
│   └── mau-ap-dung/{cs1,cs2,cs3}/
└── van-hanh/quy-trinh-va-kpi-doanh-nghiep.md
```

## 2. Bản đồ Sản phẩm Bàn giao

| Mã SP | Tên sản phẩm | Trạng thái | Đường dẫn tài liệu chính |
| :--- | :--- | :--- | :--- |
| `D01` | Báo cáo Tổng kết Dự án Tốt nghiệp | Đang cập nhật | [main.pdf](bao-cao-tong-ket/main.pdf), [main.tex](bao-cao-tong-ket/main.tex) |
| `D02` | Quy tắc Phạm vi Thực nghiệm `ROE` và Cam kết An toàn | Chờ ngày thật `CS2` | [roe-va-pham-vi.pdf](pham-vi-roe/roe-va-pham-vi.pdf), [roe-va-pham-vi.md](pham-vi-roe/roe-va-pham-vi.md) |
| `D03` | Hướng dẫn Cài đặt và Cô lập Lab OSINT | **Hoàn thành** | [cai-dat-lab.pdf](huong-dan-lab/cai-dat-lab.pdf), [cai-dat-lab.md](huong-dan-lab/cai-dat-lab.md) |
| `D04` | Bộ Công cụ `44` công cụ (`9` nhóm) và Đánh giá `15` công cụ | **Hoàn thành** | [bo-cong-cu/README.md](bo-cong-cu/README.md) |
| `D05` | Kịch bản và Báo cáo Điều tra `3` Case Study (`CS1–CS3`) | `CS3` **Hoàn thành**; `CS1–CS2` chờ ảnh/số thật | [cs3/01](kich-ban-thuc-nghiem/cs3/01-ke-hoach-va-thiet-lap/01-ke-hoach-va-thiet-lap.pdf), [cs3/02](kich-ban-thuc-nghiem/cs3/02-bao-cao-dieu-tra/02-bao-cao-dieu-tra.pdf), [cs1/01](kich-ban-thuc-nghiem/cs1/01-ke-hoach-va-thiet-lap.md), [cs2/01](kich-ban-thuc-nghiem/cs2/01-ke-hoach-va-thiet-lap.md) |
| `D06` | Bộ Biểu mẫu Chuẩn (`3` mẫu) và Hồ sơ Áp dụng (`CS1–CS3`) | Mẫu trống & `CS3` **Hoàn thành** | [mau-bao-cao-osint.pdf](bieu-mau/mau-bao-cao-osint/mau-bao-cao-osint.pdf), [mau-nhat-trinh-dieu-tra.pdf](bieu-mau/mau-nhat-trinh-dieu-tra/mau-nhat-trinh-dieu-tra.pdf), [mau-so-do-pivot.pdf](bieu-mau/mau-so-do-pivot/mau-so-do-pivot.pdf), [mau-ap-dung/cs3](kich-ban-thuc-nghiem/mau-ap-dung/cs3/bao-cao-osint/bao-cao-osint.pdf) |
| `D08` | Quy trình Giám sát OSINT và Bộ Chỉ số `KPI` Doanh nghiệp | Chờ số liệu `platform/` (`D07`) | [quy-trinh-va-kpi-doanh-nghiep.md](van-hanh/quy-trinh-va-kpi-doanh-nghiep.md) |

Mã nguồn tự động hóa **`D07`** được lưu trữ tại thư mục `platform/`, còn bộ trình chiếu bảo vệ **`D09`** đặt tại `slide-bao-ve/`.

## 3. Quy chuẩn Biên soạn

Toàn bộ tài liệu trong `deliverables/` tuân thủ quy chuẩn tại [AGENTS.md](../AGENTS.md): sử dụng định dạng LaTeX/PDF cỡ chữ `13pt` khổ dọc thống nhất, múi giờ `UTC`, thuật ngữ kỹ thuật nhất quán và kiểm chứng toàn vẹn bằng chứng qua `hash SHA-256`.
