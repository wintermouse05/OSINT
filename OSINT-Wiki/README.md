# OSINT WikiHub

**Điều hướng nhanh:** [Trang chủ](../README.md) · [Bàn giao (`Deliverables`)](../deliverables/README.md) · [Bộ công cụ (`D04`)](../deliverables/bo-cong-cu/README.md) · [Dữ liệu & Bằng chứng](../data/README.md) · [OSINT WikiHub](README.md)

**Nghiên cứu Bộ công cụ OSINT: Các kỹ thuật Thu thập và Phân tích Thông tin Nguồn mở phục vụ Điều tra và Phòng thủ An ninh mạng.**

Từ 36 tệp nguồn: 10 tài liệu/biến thể chuyển Markdown, 48 yêu cầu và 59 đầu việc. Mốc kiểm kê ban đầu 21/11/2026; đường cơ sở tạm theo đề cương S01 (09/2026–03/2027), chờ nhóm/GVHD xác nhận.

**Bảng việc hiện tại:** 8 đã làm theo report/sản phẩm · 10 cần xác minh · 41 cần làm · 0 đang làm · 0 đang chờ · 0 đã hoãn. Đây là số task, không phải tỷ lệ hoàn thành khóa luận.

[Mở bảng việc / TODO](05-ke-hoach/TASKS.md) · [Ma trận yêu cầu](01-yeu-cau/MA-TRAN.md) · [Roadmap](05-ke-hoach/ROADMAP.md) · [Giải thích nội bộ](09-giai-thich-noi-bo/README.md) · [Cách cập nhật](00-dieu-hanh/HUONG-DAN.md) · [Gói WikiLM](WIKILM.md)

## Đã hoàn thành theo report CS1

Mục 10 của các report ghi xong: **môi trường/danh tính/mồi → đặt mồi → phát hiện → thu Canary → graph → báo cáo**. Pivot danh tính cũng đã thực hiện theo §5.2. [Mở bảng chi tiết đã làm và nguồn dẫn](04-bao-cao/DA-HOAN-THANH.md). Các việc kiểm tra/bổ sung hồ sơ được theo dõi riêng.

## Tình trạng project từ bộ tài liệu

| Nhánh | Đã có | Còn cần / Đang chờ |
| --- | --- | --- |
| Phạm vi và kế hoạch (`D02`) | Đề cương, lịch, phân công; `roe-va-pham-vi.md` & `.pdf` | Chốt ngày thực hiện thật thay `Ngày D` cho `CS2` và bằng chứng sở hữu |
| Lab/OPSEC (`D03`) | **Hoàn thành:** `cai-dat-lab.md` & `.pdf` (đủ 6/6 ảnh thật, đo độ trễ/snapshot) | Duy trì sử dụng làm chuẩn tái lập cho `CS1–CS3` |
| Bộ công cụ (`D04`) | **Hoàn thành:** 13 tài liệu `.tex` và `.pdf` (`13pt`), số liệu thực đo `15` công cụ và 10 ảnh đối chiếu | Đồng bộ và bảo trì định kỳ nếu bổ sung công cụ |
| `CS1` (`D05`) | Có dữ liệu nền, `01-ke-hoach`, `02-bao-cao` và `mau-ap-dung/cs1/` | Chụp bổ sung ảnh thực nghiệm, đồng bộ số liệu thật và rà văn phong mẫu áp dụng |
| `CS2` (`D05`) | Có kịch bản, kế hoạch và bộ `mau-ap-dung/cs2/` | Chạy thực nghiệm thật trên Cloud VM CS2, chụp ảnh còn thiếu và cập nhật số liệu |
| `CS3` (`D05`) | **Hoàn thành (Mức 1):** kịch bản `scripts/`, `01`, `02`, `mau-ap-dung/cs3/` (`.tex`, `.pdf`) và ảnh chứng cứ | Giữ đồng bộ bảng băm `manifests/cs3.sha256` |
| Platform (`D07`) | Tài liệu thiết kế kiến trúc (`platform/docs/`) | Chờ lập trình mã nguồn (`FastAPI`, `Adapter`, `SQLite`, `Dashboard`) và chạy kiểm thử `TC-01..TC-12` |
| Quy trình doanh nghiệp (`D08`) | Có bản thảo `quy-trinh-va-kpi-doanh-nghiep.md` | Chờ số liệu hiệu năng từ `platform/` để hiệu chỉnh ngưỡng `KPI` và xuất PDF |
| Biểu mẫu chuẩn (`D06`) | **Hoàn thành mẫu trống:** đủ `.tex`, `.pdf` (`13pt`), `.docx` cho 3 biểu mẫu | Điền/cập nhật lại bộ `mau-ap-dung/` cho `CS1`, `CS2` sau khi có dữ liệu |
| Báo cáo tổng kết & Slide (`D01`, `D09`) | `main.pdf` đã cập nhật Chương 2 (Lab), Mục 3.4 (15 công cụ) và Mục 5.3 (CS3) | Chờ ảnh và số liệu thật từ `CS1`, `CS2`, `D07`; sau đó hoàn thiện `slide-bao-ve/` |

## Ưu tiên bắt đầu

- [ ] [T001](08-tasks/T001.md) — Chốt đề cương và phạm vi bàn giao.
- [ ] [T003](08-tasks/T003.md) — Bổ sung bằng chứng sở hữu domain/VPS và phạm vi mục tiêu.
- [ ] [T017](08-tasks/T017.md) — CS1: khôi phục raw JSON, script và repo Gist còn thiếu.
- [ ] [T018](08-tasks/T018.md) — CS1: giải quyết hai mục hash không khớp và mục thiếu.
- [ ] [T019](08-tasks/T019.md) — CS1: kiểm tra token và ảnh trước khi chia sẻ.
- [ ] [T016](08-tasks/T016.md) — CS1: sửa sơ đồ liên kết theo bằng chứng.
- [ ] [T020](08-tasks/T020.md) — CS1: thống nhất identity, graph và bản báo cáo chính thức.
- [ ] [T028](08-tasks/T028.md) — Chốt kiến trúc Orchestrator và hợp đồng dữ liệu.
- [ ] [T029](08-tasks/T029.md) — Xây MVP chạy 2–3 adapter và lưu một database.

## Bản đồ wiki

| Khu vực | Trang chính |
| --- | --- |
| Điều hành | [Hướng dẫn](00-dieu-hanh/HUONG-DAN.md), [Phạm vi/quyết định](00-dieu-hanh/PHAM-VI-VA-QUYET-DINH.md), [Chất lượng dữ liệu](00-dieu-hanh/CHAT-LUONG-DU-LIEU.md) |
| Yêu cầu | [48 yêu cầu và liên kết task](01-yeu-cau/MA-TRAN.md) |
| Kiến thức | [OSINT/phương pháp](02-kien-thuc/OSINT-VA-PHUONG-PHAP.md), [Lab/OPSEC](02-kien-thuc/LAB-OPSEC-VA-BANG-CHUNG.md), [Toolkit](02-kien-thuc/BO-CONG-CU.md), [Pivot](02-kien-thuc/PIVOT-VA-DO-TIN-CAY.md), [Kiến trúc](02-kien-thuc/KIEN-TRUC-PLATFORM.md), [KPI](02-kien-thuc/KPI-VA-THUC-NGHIEM.md), [Vận hành](02-kien-thuc/VAN-HANH-DOANH-NGHIEP.md) |
| Case study | [CS1](03-case-studies/CS1.md), [CS1 evidence](03-case-studies/CS1-EVIDENCE.md), [CS2](03-case-studies/CS2.md), [CS3](03-case-studies/CS3.md) |
| Báo cáo | [Phiên bản](04-bao-cao/PHIEN-BAN.md), [9 sản phẩm bàn giao](04-bao-cao/SAN-PHAM-BAN-GIAO.md) |
| Kế hoạch | [Task board](05-ke-hoach/TASKS.md), [Roadmap](05-ke-hoach/ROADMAP.md), [CSV](05-ke-hoach/tasks.csv), [JSON](05-ke-hoach/tasks.json) |
| Mẫu | [Task](06-templates/TASK.md), [ROE](06-templates/ROE.md), [Case](06-templates/CASE-STUDY.md), [Đánh giá tool](06-templates/DANH-GIA-CONG-CU.md), [Báo cáo](06-templates/BAO-CAO.md), [Nhật ký](06-templates/NHAT-KY.md) |
| Nhật ký | [Đợt hệ thống hóa 21/11](07-nhat-ky/2026-11-21-KHOI-TAO.md) |
| Nguồn | [36 tệp + 10 bản Markdown](90-nguon/README.md), [Hash audit](90-nguon/KIEM-TRA-HASH.md) |

## Cập nhật hằng ngày

Mở task trong `08-tasks/`, nhận owner, chuyển `status`, đánh dấu tiêu chí và ghi artifact. Sau đó chạy:

```bash
python3 scripts/refresh_hub.py
python3 scripts/validate_hub.py
```

Các nguồn gốc chứa token/tài khoản; dùng wiki biên tập và WIKILM cho đọc/chia sẻ ngữ cảnh, rà lại trước khi công bố. [Hướng dẫn](00-dieu-hanh/HUONG-DAN.md) giải thích trạng thái và cách xác minh.
