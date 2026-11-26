# Roadmap 09/2026–03/2027

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

Kế hoạch gốc ở [S01 §2.6](../90-nguon/trich-xuat/S01-de-cuong.md). Tại ngày 21/11/2026, tháng 9–10 là các mốc cần rà lại bằng chứng; không tự đánh dấu quá hạn hoặc đã xong. Tháng 11 còn mục MVP và so sánh CS1 chưa có bằng chứng trong export. Chưa có deadline theo ngày cho từng task.

| Tháng theo S01 | Công việc / đầu ra gốc | Phụ trách chính theo đề cương | Nhận định từ export |
| --- | --- | --- | --- |
| 09/2026 | Lý thuyết/pháp lý, ROE, lab Tor/VPN, Chương 1 | Lương Văn Dũng; Đỗ Duy Đông | Có đề cương/OPSEC; chưa thấy ROE duyệt, cấu hình lab đầy đủ hoặc Chương 1 hoàn chỉnh |
| 10/2026 | Domain/VPS/website honeypot, catalog >40, chọn 15, Chương 2 | Nguyễn Phan Hùng Linh; Trần Hữu Nghĩa | Có DuckDNS và dữ liệu mồi; thiếu chứng từ/VPS/catalog/bản Chương 2 |
| 11/2026 | Đánh giá 15, MVP 2–3 tools + DB, CS1 thủ công vs MVP, Chương 3 | Lương Văn Dũng; Trần Hữu Nghĩa | CS1 công cụ rời và báo cáo đã có; chưa thấy MVP/benchmark/đối chiếu |
| 12/2026 | CS2/CS3, hoàn thiện platform, dữ liệu ban đầu, Chương 4–5 | Đỗ Duy Đông; Nguyễn Phan Hùng Linh | Chưa thấy kết quả; phụ thuộc scope và MVP |
| 01/2027 | Admiralty Code, scheduler, chạy lại case lấy số liệu chính thức | Lương Văn Dũng; Nguyễn Phan Hùng Linh | Kế hoạch, chưa có implementation |
| 02/2027 | Bộ KPI, hoàn thiện 6 chương, slide | Đỗ Duy Đông; Trần Hữu Nghĩa | Kế hoạch |
| 03/2027 | Sửa theo góp ý, diễn tập, bản cuối và bảo vệ | Nguyễn Phan Hùng Linh; Trần Hữu Nghĩa | Kế hoạch |

Tên trên là phân công theo tháng trong đề cương, không tự gán `owner` cho từng task. Từng người nhận việc cần cập nhật trực tiếp file task.

## Thứ tự xử lý đề xuất từ mốc kiểm kê

1. **Chốt và bảo toàn:** T001–T003, T017–T020; sửa graph ở T016. Chốt baseline và raw trước khi mở rộng kết luận.
2. **Đường chạy nhỏ nhất:** T028, T030–T034, T038 → T029 → T039. Có 2–3 adapter, một database, raw/provenance và demo tái lập.
3. **Đo CS1:** T021, T022 và T040. Hoàn thiện hồ sơ hiện có rồi so sánh thủ công/MVP.
4. **Hai case còn lại:** T041/T042, T035–T037 và T048 để có dữ liệu báo cáo.
5. **Hoàn thiện theo scope:** T043–T047, SOP T053 và các sản phẩm D01–D09.
6. **Review và bàn giao:** T054–T057 sau khi có số liệu và artifact đủ.

## Các mốc kiểm chứng

- **G0 phạm vi:** có baseline/ROE/ownership hoặc quyết định điều chỉnh rõ.
- **G1 MVP:** có source chạy end-to-end, DB/raw/log, demo từ máy sạch và đối chiếu CS1.
- **G2 thực nghiệm:** đủ ba case, kiểm chứng mẫu, số liệu có thể tính lại.
- **G3 sản phẩm:** đủ chín deliverable theo baseline, mọi số liệu/hình có nguồn, dữ liệu đã rà.
- **G4 bàn giao:** đã xử lý góp ý, diễn tập, phiên bản cuối và xác nhận người nhận.

Các mốc là đề xuất quản lý mới, không thay thế thời hạn được trường/GVHD giao.
