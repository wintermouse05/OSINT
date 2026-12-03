# Bộ Sản phẩm Bàn giao (`Deliverables`) — Dự án Tốt nghiệp OSINT

Thư mục này lưu trữ các tài liệu chuẩn hóa phục vụ nghiên cứu, thực nghiệm và vận hành trong đề tài dự án tốt nghiệp, đặt tên thống nhất bằng tiếng Việt không dấu.

## 1. Cấu trúc Thư mục `deliverables/`

```text
deliverables/
├── README.md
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

| Mã SP | Tên sản phẩm | Đường dẫn tài liệu | Tình trạng |
| :--- | :--- | :--- | :--- |
| `D02` | Quy tắc Phạm vi Thực nghiệm `ROE` và Cam kết An toàn | [roe-va-pham-vi.md](pham-vi-roe/roe-va-pham-vi.md) | Đã hoàn thiện |
| `D03` | Hướng dẫn Cài đặt và Cô lập Lab OSINT | [cai-dat-lab.md](huong-dan-lab/cai-dat-lab.md) | Đã hoàn thiện |
| `D04` | Cheatsheet `>40` công cụ (`9` nhóm) và Đánh giá `~15` công cụ | Chưa khởi tạo | Đang chờ thực hiện |
| `D05` | Kịch bản và Báo cáo Điều tra `3` Case Study (`CS1`, `CS2`, `CS3`) | [cs1/01](kich-ban-thuc-nghiem/cs1/01-ke-hoach-va-thiet-lap.md), [cs1/02](kich-ban-thuc-nghiem/cs1/02-bao-cao-dieu-tra.md), [cs2/01](kich-ban-thuc-nghiem/cs2/01-ke-hoach-va-thiet-lap.md), [cs2/02](kich-ban-thuc-nghiem/cs2/02-bao-cao-dieu-tra.md), [cs3/01](kich-ban-thuc-nghiem/cs3/01-ke-hoach-va-thiet-lap.md), [cs3/02](kich-ban-thuc-nghiem/cs3/02-bao-cao-dieu-tra.md) | CS1 xong; CS2 và CS3 chờ số liệu chạy thật |
| `D06` | Bộ Biểu mẫu Chuẩn OSINT (`3` mẫu) và Hồ sơ Áp dụng (`9` tệp cho `CS1–CS3`) | [mau-bao-cao-osint.md](bieu-mau/mau-bao-cao-osint.md), [mau-nhat-trinh-dieu-tra.md](bieu-mau/mau-nhat-trinh-dieu-tra.md), [mau-so-do-pivot.md](bieu-mau/mau-so-do-pivot.md), [mau-ap-dung/cs1](kich-ban-thuc-nghiem/mau-ap-dung/cs1/bao-cao-osint.md), [mau-ap-dung/cs2](kich-ban-thuc-nghiem/mau-ap-dung/cs2/bao-cao-osint.md), [mau-ap-dung/cs3](kich-ban-thuc-nghiem/mau-ap-dung/cs3/bao-cao-osint.md) | Đã hoàn thiện |
| `D08` | Quy trình Giám sát OSINT và Bộ Chỉ số `KPI` Doanh nghiệp | [quy-trinh-va-kpi-doanh-nghiep.md](van-hanh/quy-trinh-va-kpi-doanh-nghiep.md) | Đã hoàn thiện |

Các sản phẩm còn lại gồm **`D07`** (mã nguồn tại `platform/`), **`D01`** (báo cáo tổng kết `6` chương) và **`D09`** (slide bảo vệ) sẽ được hoàn thiện sau khi có `D04` và kết quả chạy thực nghiệm đầy đủ.

## 3. Quy chuẩn Biên soạn

Toàn bộ tài liệu trong `deliverables/` tuân thủ quy chuẩn tại `AGENTS.md`: sử dụng bảng biểu và sơ đồ `Mermaid` chuẩn, thống nhất múi giờ `UTC`, thuật ngữ kỹ thuật nhất quán và kiểm chứng tính toàn vẹn bằng chứng bằng `hash SHA-256`.
