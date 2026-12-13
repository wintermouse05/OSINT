# Bộ Sản phẩm Bàn giao (`Deliverables`) — Dự án Tốt nghiệp OSINT

Thư mục này lưu trữ các tài liệu chuẩn hóa phục vụ nghiên cứu, thực nghiệm và vận hành trong đề tài dự án tốt nghiệp, đặt tên thống nhất bằng tiếng Việt không dấu.

## 1. Cấu trúc Thư mục `deliverables/`

```text
deliverables/
├── README.md
├── bo-cong-cu/
│   ├── README.md
│   ├── tong-quan-bo-cong-cu.md
│   ├── dorking-va-tu-dong-hoa.md
│   ├── danh-gia-15-cong-cu.md
│   ├── quyet-dinh-tich-hop-nen-tang.md
│   └── thuc-hanh-nhom/ (nhom-01..09)
├── pham-vi-roe/roe-va-pham-vi.md
├── huong-dan-lab/cai-dat-lab.md
├── bieu-mau/
│   ├── mau-bao-cao-osint.md
│   ├── mau-nhat-trinh-dieu-tra.md
│   └── mau-so-do-pivot.md
├── kich-ban-thuc-nghiem/
│   ├── cs1/ (01-ke-hoach-va-thiet-lap.md, 02-bao-cao-dieu-tra.md)
│   ├── cs2/ (01-ke-hoach-va-thiet-lap.md, 02-bao-cao-dieu-tra.md)
│   ├── cs3/ (01-ke-hoach-va-thiet-lap.md, 02-bao-cao-dieu-tra.md)
│   └── mau-ap-dung/{cs1,cs2,cs3}/ (bao-cao-osint.md, nhat-trinh-dieu-tra.md, so-do-pivot.md)
└── van-hanh/quy-trinh-va-kpi-doanh-nghiep.md
```

## 2. Bản đồ Sản phẩm Bàn giao

| Mã SP | Tên sản phẩm | Đường dẫn tài liệu |
| :--- | :--- | :--- |
| `D02` | Quy tắc Phạm vi Thực nghiệm `ROE` và Cam kết An toàn | [roe-va-pham-vi.md](pham-vi-roe/roe-va-pham-vi.md) |
| `D03` | Hướng dẫn Cài đặt và Cô lập Lab OSINT | [cai-dat-lab.md](huong-dan-lab/cai-dat-lab.md) |
| `D04` | Bộ Công cụ `>40` công cụ (`9` nhóm) và Đánh giá `~15` công cụ | [README.md](bo-cong-cu/README.md), [tong-quan-bo-cong-cu.md](bo-cong-cu/tong-quan-bo-cong-cu.md), `thuc-hanh-nhom/nhom-01..09`, [dorking-va-tu-dong-hoa.md](bo-cong-cu/dorking-va-tu-dong-hoa.md), [danh-gia-15-cong-cu.md](bo-cong-cu/danh-gia-15-cong-cu.md), [quyet-dinh-tich-hop-nen-tang.md](bo-cong-cu/quyet-dinh-tich-hop-nen-tang.md) |
| `D05` | Kịch bản và Báo cáo Điều tra `3` Case Study (`CS1`, `CS2`, `CS3`) | [cs1/01](kich-ban-thuc-nghiem/cs1/01-ke-hoach-va-thiet-lap.md), [cs1/02](kich-ban-thuc-nghiem/cs1/02-bao-cao-dieu-tra.md), [cs2/01](kich-ban-thuc-nghiem/cs2/01-ke-hoach-va-thiet-lap.md), [cs2/02](kich-ban-thuc-nghiem/cs2/02-bao-cao-dieu-tra.md), [cs3/01](kich-ban-thuc-nghiem/cs3/01-ke-hoach-va-thiet-lap.md), [cs3/02](kich-ban-thuc-nghiem/cs3/02-bao-cao-dieu-tra.md) |
| `D06` | Bộ Biểu mẫu Chuẩn OSINT (`3` mẫu) và Hồ sơ Áp dụng (`9` tệp cho `CS1–CS3`) | [mau-bao-cao-osint.md](bieu-mau/mau-bao-cao-osint.md), [mau-nhat-trinh-dieu-tra.md](bieu-mau/mau-nhat-trinh-dieu-tra.md), [mau-so-do-pivot.md](bieu-mau/mau-so-do-pivot.md), [mau-ap-dung/cs1](kich-ban-thuc-nghiem/mau-ap-dung/cs1/bao-cao-osint.md), [mau-ap-dung/cs2](kich-ban-thuc-nghiem/mau-ap-dung/cs2/bao-cao-osint.md), [mau-ap-dung/cs3](kich-ban-thuc-nghiem/mau-ap-dung/cs3/bao-cao-osint.md) |
| `D08` | Quy trình Giám sát OSINT và Bộ Chỉ số `KPI` Doanh nghiệp | [quy-trinh-va-kpi-doanh-nghiep.md](van-hanh/quy-trinh-va-kpi-doanh-nghiep.md) |

Mã nguồn tự động hóa **`D07`** được lưu trữ tại thư mục `platform/`, còn tài liệu tổng kết **`D01`** và bộ trình chiếu bảo vệ **`D09`** được tổ chức tại `bao-cao-tong-ket/` và `slide-bao-ve/`.

## 3. Quy chuẩn Biên soạn

Toàn bộ tài liệu trong `deliverables/` tuân thủ quy chuẩn tại `AGENTS.md`: sử dụng bảng biểu và sơ đồ `Mermaid` chuẩn, thống nhất múi giờ `UTC`, thuật ngữ kỹ thuật nhất quán và kiểm chứng tính toàn vẹn bằng chứng bằng `hash SHA-256`.
