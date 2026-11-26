# Bảng việc và TODO

[Trang chủ](../README.md) · [Hướng dẫn](../00-dieu-hanh/HUONG-DAN.md) · [Nguồn](../90-nguon/README.md)

> Bảng tự sinh bằng `python3 scripts/refresh_hub.py`; sửa task/requirements, sau đó chạy lại.

Trạng thái ban đầu theo export ngày 21/11/2026. `todo` nghĩa là cần bổ sung bằng chứng/sản phẩm trong hub, không khẳng định nhóm chưa làm ở nơi khác. Mỗi task có tiêu chí đóng, nguồn và phụ thuộc.

**Cần làm: 45** | **Đang làm: 0** | **Cần xác minh: 7** | **Đang chờ: 0** | **Đã làm theo report / sản phẩm: 7** | **Đã hoãn: 0**

Chỉnh trạng thái, owner, planned_month và checklist trong file task. `done` ghi nhận việc đã thực hiện theo kết quả trong report hoặc sản phẩm hiện có; việc bổ sung raw, kiểm chứng lại và sửa báo cáo được theo dõi riêng. Bảng không phải tỷ lệ hoàn thành đề tài.

## Đã hoàn thành theo report CS1

Mục 10 của S07/S08/S09/S10 xác nhận sáu nhóm việc dưới đây. Chi tiết kết quả, số liệu và phần tiếp nối ở [Việc đã hoàn thành](../04-bao-cao/DA-HOAN-THANH.md).

| Nhóm việc trong report | Trạng thái được ghi | Task đã làm |
| --- | --- | --- |
| Môi trường Kali/VPN, danh tính và dữ liệu mồi | Done | [T010](../08-tasks/T010.md) |
| Đặt mồi Pastebin và Gist | Done | [T011](../08-tasks/T011.md) |
| Gitleaks, dork, Sherlock và pivot danh tính | Done | [T012](../08-tasks/T012.md), [T058](../08-tasks/T058.md) |
| Thu dữ liệu Canarytoken | Done đến 11/11/2026 | [T014](../08-tasks/T014.md) |
| Sơ đồ phân tích liên kết | Done | [T059](../08-tasks/T059.md) |
| Báo cáo CS1 | Complete | [T015](../08-tasks/T015.md) |

Các task T004–T006, T013, T016–T021 là phần kiểm tra/bổ sung/chỉnh sửa; không làm mất mốc hoạt động đã hoàn thành theo report. Script scan_lab.py đã chạy theo S07; chưa có report xác nhận platform MVP có DB/dashboard đã xong.

## Việc nên xử lý trước

- [ ] [T001](../08-tasks/T001.md) — Chốt đề cương và phạm vi bàn giao (Cần xác minh, P0).
- [ ] [T002](../08-tasks/T002.md) — Hoàn thiện ROE và ghi nhận phê duyệt (Cần làm, P0).
- [ ] [T003](../08-tasks/T003.md) — Bổ sung bằng chứng sở hữu domain/VPS và phạm vi mục tiêu (Cần xác minh, P0).
- [ ] [T017](../08-tasks/T017.md) — CS1: khôi phục raw JSON, script và repo Gist còn thiếu (Cần làm, P0).
- [ ] [T018](../08-tasks/T018.md) — CS1: giải quyết hai mục hash không khớp và mục thiếu (Cần làm, P0).
- [ ] [T019](../08-tasks/T019.md) — CS1: kiểm tra token và ảnh trước khi chia sẻ (Cần làm, P0).
- [ ] [T016](../08-tasks/T016.md) — CS1: sửa sơ đồ liên kết theo bằng chứng (Cần xác minh, P0).
- [ ] [T020](../08-tasks/T020.md) — CS1: thống nhất identity, graph và bản báo cáo chính thức (Cần làm, P0).
- [ ] [T028](../08-tasks/T028.md) — Chốt kiến trúc Orchestrator và hợp đồng dữ liệu (Cần làm, P1).
- [ ] [T029](../08-tasks/T029.md) — Xây MVP chạy 2–3 adapter và lưu một database (Cần làm, P1).
- [ ] [T040](../08-tasks/T040.md) — Chạy CS1 thủ công và qua MVP để đối chiếu (Cần làm, P1).

## Phụ thuộc chính

```mermaid
flowchart LR
    Scope[T001–T003: phạm vi và ROE] --> Design[T028/T038: thiết kế và an toàn]
    Design --> MVP[T029–T034: MVP và dữ liệu]
    Raw[T017–T021: raw, hash và timeline] --> CS1[T040: CS1 qua MVP]
    MVP --> CS1
    MVP --> Cases[T041/T042: CS2 và CS3]
    CS1 --> KPI[T048: KPI]
    Cases --> KPI
    KPI --> Delivery[T049–T057: tài liệu, review và bàn giao]
```

## Cần làm (45)

| ID | Việc | Ưu tiên | Owner | Tháng chốt | Yêu cầu | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [T002](../08-tasks/T002.md) | Hoàn thiện ROE và ghi nhận phê duyệt | P0 | Chưa chốt | Chưa chốt | R02 | — |
| [T017](../08-tasks/T017.md) | CS1: khôi phục raw JSON, script và repo Gist còn thiếu | P0 | Chưa chốt | Chưa chốt | R06, R11, R12, R31 | — |
| [T018](../08-tasks/T018.md) | CS1: giải quyết hai mục hash không khớp và mục thiếu | P0 | Chưa chốt | Chưa chốt | R06 | [T017](../08-tasks/T017.md) |
| [T019](../08-tasks/T019.md) | CS1: kiểm tra token và ảnh trước khi chia sẻ | P0 | Chưa chốt | Chưa chốt | R05, R14 | — |
| [T020](../08-tasks/T020.md) | CS1: thống nhất identity, graph và bản báo cáo chính thức | P0 | Chưa chốt | Chưa chốt | R09, R14 | [T016](../08-tasks/T016.md) |
| [T007](../08-tasks/T007.md) | Chuẩn hóa nhật ký bằng chứng và chain of custody | P1 | Chưa chốt | Chưa chốt | R06 | [T017](../08-tasks/T017.md), [T018](../08-tasks/T018.md) |
| [T008](../08-tasks/T008.md) | Viết Chương 1: cơ sở lý thuyết và phương pháp nghiên cứu | P1 | Chưa chốt | Chưa chốt | R01 | [T001](../08-tasks/T001.md) |
| [T009](../08-tasks/T009.md) | Rà tài liệu tham khảo và nội dung pháp lý/OPSEC | P1 | Chưa chốt | Chưa chốt | R01, R02, R47 | — |
| [T021](../08-tasks/T021.md) | CS1: chuẩn hóa timestamp và nhật ký thao tác của nhóm | P1 | Chưa chốt | Chưa chốt | R06, R13, R31 | [T017](../08-tasks/T017.md) |
| [T022](../08-tasks/T022.md) | CS1: quét bản raw Pastebin và ghi kết quả âm/dương | P1 | Chưa chốt | Chưa chốt | R12 | [T002](../08-tasks/T002.md), [T017](../08-tasks/T017.md) |
| [T026](../08-tasks/T026.md) | Lập danh mục hơn 40 công cụ thuộc 9 nhóm | P1 | Chưa chốt | Chưa chốt | R07 | [T001](../08-tasks/T001.md) |
| [T027](../08-tasks/T027.md) | Đánh giá khoảng 15 công cụ bằng cùng biểu mẫu | P1 | Chưa chốt | Chưa chốt | R08 | [T026](../08-tasks/T026.md) |
| [T028](../08-tasks/T028.md) | Chốt kiến trúc Orchestrator và hợp đồng dữ liệu | P1 | Chưa chốt | Chưa chốt | R17, R18, R28 | [T001](../08-tasks/T001.md) |
| [T029](../08-tasks/T029.md) | Xây MVP chạy 2–3 adapter và lưu một database | P1 | Chưa chốt | Chưa chốt | R17, R18, R29 | [T028](../08-tasks/T028.md), [T038](../08-tasks/T038.md) |
| [T030](../08-tasks/T030.md) | FR-01: tạo project/case và lưu phạm vi | P1 | Chưa chốt | Chưa chốt | R19 | [T028](../08-tasks/T028.md) |
| [T031](../08-tasks/T031.md) | FR-02/03: quản lý scan, tool run, lỗi và thời lượng | P1 | Chưa chốt | Chưa chốt | R20, R21 | [T028](../08-tasks/T028.md), [T030](../08-tasks/T030.md) |
| [T032](../08-tasks/T032.md) | Lưu output thô, metadata và SHA-256 theo case/scan | P1 | Chưa chốt | Chưa chốt | R06, R22 | [T028](../08-tasks/T028.md), [T031](../08-tasks/T031.md) |
| [T033](../08-tasks/T033.md) | FR-04: chuẩn hóa, lọc scope và gộp trùng giữ nguồn | P1 | Chưa chốt | Chưa chốt | R23 | [T028](../08-tasks/T028.md) |
| [T034](../08-tasks/T034.md) | Thiết kế schema và migration database | P1 | Chưa chốt | Chưa chốt | R28 | [T028](../08-tasks/T028.md) |
| [T035](../08-tasks/T035.md) | FR-05: Overview, Assets và Scan History | P1 | Chưa chốt | Chưa chốt | R24 | [T031](../08-tasks/T031.md), [T033](../08-tasks/T033.md), [T034](../08-tasks/T034.md) |
| [T036](../08-tasks/T036.md) | FR-06: bảng và biểu đồ so sánh công cụ | P1 | Chưa chốt | Chưa chốt | R25 | [T031](../08-tasks/T031.md), [T033](../08-tasks/T033.md) |
| [T037](../08-tasks/T037.md) | FR-07: xuất báo cáo có scope, nguồn và hạn chế | P1 | Chưa chốt | Chưa chốt | R26 | [T032](../08-tasks/T032.md), [T035](../08-tasks/T035.md), [T036](../08-tasks/T036.md) |
| [T038](../08-tasks/T038.md) | Bảo vệ đầu vào, thực thi công cụ và dữ liệu nhạy cảm | P1 | Chưa chốt | Chưa chốt | R30 | — |
| [T039](../08-tasks/T039.md) | Đóng gói triển khai và kiểm tra tái lập trên máy mục tiêu | P1 | Chưa chốt | Chưa chốt | R31, R32, R43 | [T029](../08-tasks/T029.md), [T034](../08-tasks/T034.md), [T038](../08-tasks/T038.md) |
| [T040](../08-tasks/T040.md) | Chạy CS1 thủ công và qua MVP để đối chiếu | P1 | Chưa chốt | Chưa chốt | R12, R37 | [T017](../08-tasks/T017.md), [T021](../08-tasks/T021.md), [T029](../08-tasks/T029.md), [T032](../08-tasks/T032.md), [T033](../08-tasks/T033.md) |
| [T041](../08-tasks/T041.md) | Thực hiện CS2: đánh giá bề mặt tấn công | P1 | Chưa chốt | Chưa chốt | R15, R37 | [T002](../08-tasks/T002.md), [T003](../08-tasks/T003.md), [T029](../08-tasks/T029.md), [T032](../08-tasks/T032.md), [T033](../08-tasks/T033.md) |
| [T042](../08-tasks/T042.md) | Thực hiện CS3: phân tích phishing trong lab | P1 | Chưa chốt | Chưa chốt | R16, R37 | [T002](../08-tasks/T002.md), [T003](../08-tasks/T003.md), [T029](../08-tasks/T029.md), [T032](../08-tasks/T032.md) |
| [T048](../08-tasks/T048.md) | Xây bộ KPI và chạy bộ đo so sánh chính thức | P1 | Chưa chốt | Chưa chốt | R36, R37 | [T040](../08-tasks/T040.md), [T041](../08-tasks/T041.md), [T042](../08-tasks/T042.md) |
| [T049](../08-tasks/T049.md) | Hoàn thiện hướng dẫn Lab OSINT và runbook khôi phục | P1 | Chưa chốt | Chưa chốt | R39 | [T004](../08-tasks/T004.md), [T005](../08-tasks/T005.md), [T006](../08-tasks/T006.md), [T007](../08-tasks/T007.md) |
| [T050](../08-tasks/T050.md) | Xuất cheatsheet bộ công cụ có ví dụ đã kiểm chứng | P1 | Chưa chốt | Chưa chốt | R40 | [T026](../08-tasks/T026.md), [T027](../08-tasks/T027.md) |
| [T051](../08-tasks/T051.md) | Đóng gói đủ ba playbook kèm evidence index | P1 | Chưa chốt | Chưa chốt | R41 | [T020](../08-tasks/T020.md), [T040](../08-tasks/T040.md), [T041](../08-tasks/T041.md), [T042](../08-tasks/T042.md) |
| [T052](../08-tasks/T052.md) | Hoàn thiện mẫu báo cáo, nhật ký và sơ đồ pivot | P1 | Chưa chốt | Chưa chốt | R42 | [T007](../08-tasks/T007.md), [T016](../08-tasks/T016.md) |
| [T054](../08-tasks/T054.md) | Hoàn thiện báo cáo sáu chương khoảng 80–100 trang | P1 | Chưa chốt | Chưa chốt | R38 | [T008](../08-tasks/T008.md), [T009](../08-tasks/T009.md), [T039](../08-tasks/T039.md), [T048](../08-tasks/T048.md), [T049](../08-tasks/T049.md), [T050](../08-tasks/T050.md), [T051](../08-tasks/T051.md), [T052](../08-tasks/T052.md), [T053](../08-tasks/T053.md) |
| [T023](../08-tasks/T023.md) | CS1: thiết kế lần đo có token riêng từng kênh và token đối chứng | P2 | Chưa chốt | Chưa chốt | R13, R37 | [T002](../08-tasks/T002.md), [T021](../08-tasks/T021.md) |
| [T024](../08-tasks/T024.md) | CS1: kéo dài quan sát và kiểm tra chu kỳ alert | P2 | Chưa chốt | Chưa chốt | R13, R37 | [T023](../08-tasks/T023.md) |
| [T025](../08-tasks/T025.md) | CS1: so sánh Gitleaks và TruffleHog trên dữ liệu giả | P2 | Chưa chốt | Chưa chốt | R08, R12, R37 | [T002](../08-tasks/T002.md), [T027](../08-tasks/T027.md) |
| [T043](../08-tasks/T043.md) | Mở rộng bộ tích hợp lên 5–15 công cụ cốt lõi | P2 | Chưa chốt | Chưa chốt | R29 | [T027](../08-tasks/T027.md), [T029](../08-tasks/T029.md), [T041](../08-tasks/T041.md), [T042](../08-tasks/T042.md) |
| [T044](../08-tasks/T044.md) | Tích hợp Admiralty Code và bước analyst review | P2 | Chưa chốt | Chưa chốt | R09, R35 | [T028](../08-tasks/T028.md), [T040](../08-tasks/T040.md) |
| [T045](../08-tasks/T045.md) | Lập lịch chạy và lưu lịch sử job | P2 | Chưa chốt | Chưa chốt | R33 | [T039](../08-tasks/T039.md) |
| [T046](../08-tasks/T046.md) | FR-08: diff giữa hai scan | P2 | Chưa chốt | Chưa chốt | R27 | [T033](../08-tasks/T033.md), [T034](../08-tasks/T034.md) |
| [T047](../08-tasks/T047.md) | Thử cảnh báo trên kênh lab và ghi phản hồi analyst | P2 | Chưa chốt | Chưa chốt | R34 | [T044](../08-tasks/T044.md), [T045](../08-tasks/T045.md), [T046](../08-tasks/T046.md) |
| [T053](../08-tasks/T053.md) | Viết SOP giám sát doanh nghiệp gắn với KPI thực đo | P2 | Chưa chốt | Chưa chốt | R44 | [T044](../08-tasks/T044.md), [T045](../08-tasks/T045.md), [T046](../08-tasks/T046.md), [T047](../08-tasks/T047.md), [T048](../08-tasks/T048.md) |
| [T055](../08-tasks/T055.md) | Làm slide bảo vệ 25–30 trang và kịch bản demo | P2 | Chưa chốt | Chưa chốt | R45 | [T039](../08-tasks/T039.md), [T048](../08-tasks/T048.md), [T054](../08-tasks/T054.md) |
| [T056](../08-tasks/T056.md) | Xin góp ý GVHD và diễn tập bảo vệ | P2 | Chưa chốt | Chưa chốt | R46 | [T054](../08-tasks/T054.md), [T055](../08-tasks/T055.md) |
| [T057](../08-tasks/T057.md) | Kiểm tra và bàn giao phiên bản cuối | P2 | Chưa chốt | Chưa chốt | R43, R46 | [T056](../08-tasks/T056.md) |

## Đang làm (0)

Chưa có task ở trạng thái này.

## Cần xác minh (7)

| ID | Việc | Ưu tiên | Owner | Tháng chốt | Yêu cầu | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [T001](../08-tasks/T001.md) | Chốt đề cương và phạm vi bàn giao | P0 | Chưa chốt | Chưa chốt | R48 | — |
| [T003](../08-tasks/T003.md) | Bổ sung bằng chứng sở hữu domain/VPS và phạm vi mục tiêu | P0 | Chưa chốt | Chưa chốt | R03 | [T002](../08-tasks/T002.md) |
| [T016](../08-tasks/T016.md) | CS1: sửa sơ đồ liên kết theo bằng chứng | P0 | Chưa chốt | Chưa chốt | R09, R14 | [T013](../08-tasks/T013.md), [T059](../08-tasks/T059.md) |
| [T004](../08-tasks/T004.md) | Xác minh lab cô lập và cấu hình máy ảo | P1 | Chưa chốt | Chưa chốt | R04 | — |
| [T005](../08-tasks/T005.md) | Kiểm chứng OPSEC bằng cấu hình và log thực tế | P1 | Chưa chốt | Chưa chốt | R05 | [T004](../08-tasks/T004.md) |
| [T006](../08-tasks/T006.md) | Tái lập lab từ snapshot sạch | P1 | Chưa chốt | Chưa chốt | R04, R31 | [T004](../08-tasks/T004.md) |
| [T013](../08-tasks/T013.md) | CS1: xác minh hai hồ sơ đúng và cách gọi 42 kết quả còn lại | P1 | Chưa chốt | Chưa chốt | R09, R12 | [T058](../08-tasks/T058.md) |

## Đang chờ (0)

Chưa có task ở trạng thái này.

## Đã làm theo report / sản phẩm (7)

| ID | Việc | Ưu tiên | Owner | Tháng chốt | Yêu cầu | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [T010](../08-tasks/T010.md) | CS1: đã thiết lập Kali/VPN, danh tính và dữ liệu mồi | P1 | Chưa chốt | Chưa chốt | R04, R05, R10 | — |
| [T011](../08-tasks/T011.md) | CS1: đã đặt mồi Pastebin và Gist theo báo cáo | P1 | Chưa chốt | Chưa chốt | R11 | [T010](../08-tasks/T010.md) |
| [T012](../08-tasks/T012.md) | CS1: đã chạy Gitleaks, dork và Sherlock | P1 | Chưa chốt | Chưa chốt | R12 | [T011](../08-tasks/T011.md) |
| [T014](../08-tasks/T014.md) | CS1: đã thu 50 alert Canarytoken và transcript 44 hit | P1 | Chưa chốt | Chưa chốt | R13 | — |
| [T015](../08-tasks/T015.md) | CS1: đã có báo cáo tiếng Anh và bản tiếng Việt | P1 | Chưa chốt | Chưa chốt | R14 | [T012](../08-tasks/T012.md), [T014](../08-tasks/T014.md) |
| [T058](../08-tasks/T058.md) | CS1: đã pivot email → username và đối chiếu tài khoản lab | P1 | Chưa chốt | Chưa chốt | R09, R12 | [T012](../08-tasks/T012.md) |
| [T059](../08-tasks/T059.md) | CS1: đã tạo sơ đồ phân tích liên kết | P1 | Chưa chốt | Chưa chốt | R09, R14 | [T058](../08-tasks/T058.md), [T014](../08-tasks/T014.md) |

## Đã hoãn (0)

Chưa có task ở trạng thái này.
