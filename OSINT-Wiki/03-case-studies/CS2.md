# CS2 — Đánh giá External Attack Surface

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

**Trạng thái: Đã hoàn thiện bản thiết kế và hồ sơ áp dụng tại [CS2 Kế hoạch](../../deliverables/kich-ban-thuc-nghiem/cs2/01-ke-hoach-va-thiet-lap.md), [CS2 Báo cáo](../../deliverables/kich-ban-thuc-nghiem/cs2/02-bao-cao-dieu-tra.md) và [CS2 Hồ sơ Áp dụng](../../deliverables/kich-ban-thuc-nghiem/mau-ap-dung/cs2/bao-cao-osint.md); đang chờ chạy lab thật lấy số liệu và ảnh bổ sung.** Nguồn [S02 §5.2](../90-nguon/trich-xuat/S02-de-tai.md), [S01 kế hoạch tháng 12/2026](../90-nguon/trich-xuat/S01-de-cuong.md), [S06 quy trình thực nghiệm](../90-nguon/trich-xuat/S06-dashboard.md).

## Đầu ra và câu hỏi nghiên cứu

Attack Surface Report cho domain nhóm sở hữu/được phép, kèm subdomain, DNS/IP, dịch vụ phơi lộ, công nghệ và metadata tài liệu trong scope. Đánh giá từng nguồn và pipeline: độ phủ bổ sung, trùng lặp, kết quả còn hoạt động, thời lượng, lỗi và khả năng tái lập.

## Playbook nháp để triển khai

1. Điền [mẫu case](../06-templates/CASE-STUDY.md), chọn domain, ROE, căn cứ sở hữu và ground truth lab.
2. Chốt 2–3 nguồn đầu tiên và phiên bản; S06 gợi ý Subfinder, Amass passive, CT, DNS và HTTP với scope phù hợp.
3. Chạy từng nguồn và pipeline, lưu scan riêng, raw/hash/tool_runs; số lần lặp cần chốt trước.
4. Normalize/dedup, giữ nguồn phát hiện, phân biệt DNS/HTTP live và dữ liệu cũ.
5. Kiểm chứng mẫu, tính total/union/contribution/overlap/runtime/error; ghi nguồn không truy cập được hoặc hết quota.
6. Phân tích bề mặt tấn công và metadata theo dữ liệu thực; xuất báo cáo, bảng asset và hạn chế.

## Tiêu chí đóng

- [ ] Scope/ROE và ownership có bằng chứng.
- [ ] Có raw, normalized data, log, hash, phiên bản và thông số môi trường.
- [ ] Có phép so sánh độc lập/pipeline, dữ liệu nền cho biểu đồ và kiểm chứng mẫu.
- [ ] Báo cáo và evidence index đủ; rà dữ liệu trước khi đưa vào bộ nộp.

Các ảnh `pic-osint-tools_CS1` hiện thể hiện thử công cụ trên hcmus.edu.vn. Chưa có log, scope và bộ phép đo đủ để chuyển chúng thành kết quả CS2 hoàn chỉnh; không đổi tên ảnh để tạo cảm giác đã có case này.

Task chủ: [T041](../08-tasks/T041.md). Phụ thuộc: T002, T003, T029, T032, T033. Phụ trách chính theo tháng 12 trong S01: Đỗ Duy Đông và Nguyễn Phan Hùng Linh; nhóm cần xác nhận task cụ thể.
