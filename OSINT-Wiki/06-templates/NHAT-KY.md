# Mẫu nhật ký và chuỗi bàn giao bằng chứng

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

> **Bản biểu mẫu chuẩn:** [mau-nhat-trinh-dieu-tra.md](../../deliverables/bieu-mau/mau-nhat-trinh-dieu-tra.md)

Dùng [CSV trống](NHAT-KY.csv) để ghi thao tác; tạo record theo hành động thực tế, giữ thời gian gốc và chỉ chuẩn hóa khi có căn cứ timezone.

| Trường | Ý nghĩa |
| --- | --- |
| timestamp_original / timezone | Thời điểm do nguồn ghi và múi giờ đã xác minh; nếu chưa biết ghi unknown |
| timestamp_normalized | Chỉ điền khi chuyển đổi có căn cứ; không ghi đè thời gian gốc |
| case_id / scan_id / actor | Case, lần chạy và người/hệ thống thực hiện |
| action / source | Hành động và nguồn thu, gồm cả self-test/lookup của nhóm |
| artifact_id / path / sha256 | Định danh, nơi lưu bản gốc và hash tại thời điểm nhận |
| result / reviewer / notes | Thành công/lỗi/skip, người kiểm tra, giới hạn |

## Nhật ký bàn giao

| Thời điểm có timezone | Artifact ID/hash | Bên giao | Bên nhận | Mục đích | Vị trí trước/sau | Xác nhận |
| --- | --- | --- | --- | --- | --- | --- |
| … | … | … | … | … | … | … |

Hash chứng minh đối chiếu nội dung với giá trị đã lưu; không tự chứng minh ngày thu, chủ thể hay tính đúng của kết luận. Giữ cả log tác nghiệp và log bàn giao nếu cần trace đầy đủ.
