# Phạm vi và sổ quyết định

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

## Đề tài làm việc

**Nghiên cứu và Xây dựng Hệ thống Tự động hóa OSINT (Automated OSINT Platform) phục vụ Quản lý Bề mặt Tấn công và Điều tra Mối đe dọa.** Tên này theo [S01, trang 1](../90-nguon/trich-xuat/S01-de-cuong.md); chọn làm đường cơ sở tạm để tổ chức wiki, chờ nhóm/GVHD xác nhận ở [T001](../08-tasks/T001.md).

Đề tài kết hợp ba phần: phương pháp OSINT và OPSEC; nền tảng điều phối thu thập/lưu trữ/phân tích; thực nghiệm ba case có đánh giá. Wiki hiện tổ chức yêu cầu và tài liệu, chưa triển khai nền tảng điều tra được mô tả trong các nguồn.

## Các khác biệt cần quyết định

| ID | Khác biệt trong nguồn | Đề xuất làm việc | Việc chốt |
| --- | --- | --- | --- |
| DEC-01 | S03 mang tên nghiên cứu bộ công cụ; S02 đổi tiêu đề nhưng §6.2 vẫn ghi dashboard tùy chọn; S01 yêu cầu nền tảng là sản phẩm chính | Lấy S01 làm mốc bàn giao; giữ S02/S03 làm tài liệu nền | T001 |
| DEC-02 | S02 đề xuất 15–16 tuần; S06 có lịch 12 tuần; S01 có lịch 7 tháng | Roadmap theo S01, dùng S06 như thứ tự kỹ thuật, không tạo deadline mới | T001 |
| DEC-03 | S01 nói làm chủ hơn 40 công cụ; §2.5 phân biệt danh mục hơn 40, đánh giá khoảng 15, tích hợp 5–15 | Phân ba mức catalog/evaluate/integrate; MVP tháng 11 chỉ 2–3 | T001, T026–T029, T043 |
| DEC-04 | S06 ưu tiên domain/passive và ghi diff là mở rộng; S05 nhận domain/IP/organization, đa nhóm, diff/alert là lõi vận hành | MVP domain và 2–3 adapter; phạm vi cuối kỳ chờ quyết định | T001, T028, T046–T047 |
| DEC-05 | S02/S04 mô tả nhiều lớp Tor/VPN/Whonix; S07 chỉ nêu Kali VM và Proton VPN lúc setup | Chỉ ghi cấu hình có bằng chứng; bổ sung kiểm chứng nếu giữ yêu cầu nhiều lớp | T004–T006 |
| DEC-06 | S01 yêu cầu honeypot sở hữu kèm hóa đơn; CS1 thể hiện domain DuckDNS mồi | Xác minh website/VPS thật hoặc xin điều chỉnh deliverable | T003 |
| DEC-07 | S02 sáu chương thiên về toolkit; S06 bố cục thiết kế hệ thống khác | Giữ sáu chương nhưng chốt vị trí thiết kế/cài đặt/thực nghiệm với GVHD | T054 |
| DEC-08 | S09 nhắc Report_CS01.pdf; export có bốn biến thể khác tên, S07 bổ sung scan_lab.py | Giữ tất cả, chọn bản EN nội dung đầy hơn làm tham chiếu tạm; chưa đổi tên bản nộp | T020 |

Tất cả đề xuất trên có trạng thái **chờ xác nhận**, không phải quyết định đã được thông qua.

## Giới hạn điều tra theo tài liệu

S01/S02 đặt giới hạn dữ liệu lab, mục tiêu nhóm sở hữu hoặc được phép, ROE trước tác nghiệp, tối thiểu hóa dữ liệu và không gây hại. Từng case phải ghi scope cụ thể, bao gồm DNS/HTTP probing nếu thực hiện. Tài liệu wiki giữ các nội dung pháp lý trong nguồn dưới dạng trích lịch sử; việc rà hiệu lực và cách diễn đạt trước khi nộp nằm ở [T009](../08-tasks/T009.md).

## Ghi quyết định mới

Dùng mẫu: `Ngày | DEC-ID | nội dung chốt | người chốt | căn cứ/phê duyệt | yêu cầu và task bị ảnh hưởng`. Sau khi chốt, cập nhật task và ma trận thay vì xóa lịch sử khác biệt của nguồn.
