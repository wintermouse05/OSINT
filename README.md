# Dự án Tốt nghiệp OSINT — Nghiên cứu Bộ công cụ và Giám sát Phòng thủ

**Điều hướng nhanh:** [Trang chủ](README.md) · [Bàn giao (`Deliverables`)](deliverables/README.md) · [Bộ công cụ (`D04`)](deliverables/bo-cong-cu/README.md) · [Dữ liệu & Bằng chứng](data/README.md) · [OSINT WikiHub](OSINT-Wiki/README.md)

**Đề tài:** Nghiên cứu Bộ công cụ OSINT: Các kỹ thuật Thu thập và Phân tích Thông tin Nguồn mở phục vụ Điều tra và Phòng thủ An ninh mạng (`09/2026–03/2027`).

## 1. Cấu trúc Thư mục Chính

| Thư mục | Vai trò | Liên kết điều hướng |
| :--- | :--- | :--- |
| **`deliverables/`** | Bộ tài liệu bàn giao chính (`ROE`, hướng dẫn lab, bộ công cụ, `3` Case Study, biểu mẫu, báo cáo tổng kết) | [deliverables/README.md](deliverables/README.md) |
| **`platform/`** | Mã nguồn công cụ tổng hợp Python (`D07`) và tài liệu kiểm chứng vận hành | [platform/docs/kiem-chung-van-hanh.md](platform/docs/kiem-chung-van-hanh.md) |
| **`data/`** | Ảnh bằng chứng đã che thông tin cá nhân, dữ liệu thô và `manifests/*.sha256` | [data/README.md](data/README.md) |
| **`OSINT-Wiki/`** | Kho tài liệu đề bài, đề cương và ghi chú tham khảo nền tảng | [OSINT-Wiki/README.md](OSINT-Wiki/README.md) |

## 2. Tài liệu Điều hành Nhanh

- [Đề bài gốc của Giảng viên](OSINT-Wiki/00-dieu-hanh/DE-BAI-GOC.md)
- [Đề cương chính thức](OSINT-Wiki/00-dieu-hanh/DE-CUONG-CHINH-THUC.md)
- [Cấu trúc chuẩn dự án & Google Drive](OSINT-Wiki/00-dieu-hanh/CAU-TRUC-DU-AN.md)
- [Quy chuẩn biên soạn tài liệu](AGENTS.md)

## 3. Tình trạng Hoàn thiện Dự án

| Hạng mục | Trạng thái | Chi tiết / Nội dung hiện tại |
| :--- | :--- | :--- |
| **Hướng dẫn Lab (`D03`)** | **Đã hoàn thành** | Đủ [cai-dat-lab.md](deliverables/huong-dan-lab/cai-dat-lab.md), `.tex` và [cai-dat-lab.pdf](deliverables/huong-dan-lab/cai-dat-lab.pdf) (đủ 6/6 ảnh thật và số liệu đo thực tế). |
| **Bộ biểu mẫu chuẩn (`D06` — mẫu trống)** | **Đã hoàn thành** | Đủ `.tex`, `.pdf` (`13pt`, khổ dọc) và `.docx` cho `mau-bao-cao-osint`, `mau-nhat-trinh-dieu-tra`, `mau-so-do-pivot`. |
| **Bộ công cụ (`D04`)** | **Đã hoàn thành** | Đủ 13 tài liệu (`.tex`, `.pdf` `13pt`) kèm số liệu thực đo `15` công cụ và 10 ảnh đối chiếu trong `data/tools/`. |
| **Quy tắc phạm vi `ROE` (`D02`)** | **Chờ hoàn thiện** | Đã có bản `.md`, `.tex` và [roe-va-pham-vi.pdf](deliverables/pham-vi-roe/roe-va-pham-vi.pdf); còn chờ điền ngày thực hiện thật thay cho `Ngày D` của `CS2`. |
| **`Case Study 3` (`D05`, `D06`)** | **Đã hoàn thành (Mức 1)** | Đã chạy thực nghiệm `30` mẫu kiểm chứng & `50` mục tiêu hạ tầng; đủ `scripts/`, `01`, `02` và 3 hồ sơ `mau-ap-dung/cs3/` (`.tex`, `.pdf` `13pt`). |
| **`Case Study 1–2` (`D05`, `D06`)** | **Chờ hoàn thiện** | Đã có khung kế hoạch, báo cáo và mẫu áp dụng; còn chờ hoàn thiện ảnh thực nghiệm và đồng bộ số liệu đo thật. |
| **Nền tảng tự động hóa (`D07` — `platform/`)** | **Chưa hoàn thiện** | Hiện mới có tài liệu thiết kế (`platform/docs/`); chờ lập trình `FastAPI`, `Adapter`, `SQLite`, `Dashboard` và chạy kiểm thử `TC-01..TC-12`. |
| **Quy trình & `KPI` doanh nghiệp (`D08`)** | **Chờ hoàn thiện** | Phụ thuộc số liệu đo hiệu năng thật từ `platform/` (`D07`) để chốt ngưỡng `KPI` và xuất PDF. |
| **Báo cáo tổng kết (`D01` — [main.pdf](deliverables/bao-cao-tong-ket/main.pdf))** | **Đang cập nhật theo tiến độ** | Đã cập nhật số liệu thật Chương 2 (Lab), Mục 3.4 (15 công cụ) và Mục 5.3 (CS3); còn chờ dữ liệu thật `CS1`, `CS2` và `platform/`. |
| **Slide bảo vệ (`D09`)** | **Chưa hoàn thiện** | Chờ số liệu và ảnh kết quả cuối cùng từ `D01`, `D05`, `D07`. |
