# Báo cáo Tình hình Thực hiện Đề tài Thực tập Dự án Tốt nghiệp

Đơn vị: Trường Đại học Khoa học Tự nhiên, Khoa Công nghệ Thông tin
Đợt bảo vệ: Tháng 04/2027

## 1. Thông tin sinh viên và đề tài

| Trường thông tin | Nội dung |
| :--- | :--- |
| Sinh viên 1 | `23127081` - Nguyễn Phan Hùng Linh |
| Sinh viên 2 | `23127171` - Đỗ Duy Đông |
| Sinh viên 3 | `23127353` - Lương Văn Dũng |
| Sinh viên 4 | `23127437` - Trần Hữu Nghĩa |
| Hội đồng bảo vệ | Hội đồng Mạng máy tính và Viễn thông |
| Mã đề tài | `CLC_T327_3101` |
| Tên đề tài thực hiện | Nghiên cứu và Xây dựng Hệ thống Tự động hóa OSINT (Automated OSINT Platform) phục vụ Quản lý Bề mặt Tấn công và Điều tra Mối đe dọa |
| Giảng viên hướng dẫn | ThS. Đỗ Hoàng Cường; ThS. Huỳnh Thụy Bảo Trân |

## 2. Tình hình thực hiện và kết quả đạt được

### 2.1. Tiến độ và nội dung công việc đã thực hiện

| STT | Công việc | Nội dung và kết quả đạt được | Mức độ hoàn thành |
| :--- | :--- | :--- | :--- |
| 1 | Cơ sở lý thuyết, pháp lý và quy tắc tác nghiệp | - Đã tổng hợp cơ sở lý thuyết OSINT, vòng đời 6 giai đoạn của NATO và khung pháp lý gồm Luật An ninh mạng 2018, Nghị định 13/2023/NĐ-CP, Điều 288 Bộ luật Hình sự, GDPR. - Đã thiết lập bộ quy tắc tác nghiệp (ROE). | 100% |
| 2 | Môi trường lab OSINT, bộ biểu mẫu và quy trình giám sát | - Đã biên soạn tài liệu hướng dẫn xây dựng lab OSINT. - Đã thiết kế bộ biểu mẫu OSINT gồm mẫu báo cáo tổng hợp, nhật ký điều tra và sơ đồ Pivot. - Đã xây dựng bản thảo bộ quy trình và KPI giám sát OSINT cho doanh nghiệp; chưa có số liệu thực đo để hiệu chỉnh. | 85% |
| 3 | Danh mục và đánh giá bộ công cụ OSINT | - Đã lập bảng tra cứu nhanh 44 công cụ OSINT thuộc 9 nhóm mục tiêu kèm tài liệu thực hành từng nhóm và kỹ thuật Google Dorking. - Đã lập tài liệu đánh giá 15 công cụ CLI/API với số liệu ước tính và xác định 10 công cụ tích hợp vào nền tảng điều phối; cần chạy kiểm chứng thực tế. | 85% |
| 4 | Nền tảng điều phối Orchestrator | - Đã đặc tả yêu cầu, kiến trúc và kịch bản kiểm chứng vận hành cho mã nguồn nền tảng điều phối Orchestrator; chưa triển khai lập trình mã nguồn. | 25% |
| 5 | Thực nghiệm 3 kịch bản Case Study | - Case Study 1 đã thực nghiệm trên lab và có báo cáo hoàn chỉnh; đang rà soát bổ sung dữ liệu thô và mã băm SHA-256. - Case Study 2 và Case Study 3 đã có kịch bản và báo cáo hoàn chỉnh với số liệu ước tính; cần triển khai chạy thật trên hạ tầng lab để thu số liệu thực tế. | 55% |
| 6 | Báo cáo tổng kết và slide bảo vệ | - Báo cáo tổng kết 6 chương đang ở giai đoạn tổng hợp bản thảo từ các tài liệu thành phần. - Slide bảo vệ chưa thực hiện. | 25% |

### 2.2. Các hoạt động học thuật liên quan đến đề tài

- Tham dự seminar, hội thảo: Không có.
- Công bố bài báo: Không có.

## 3. Khó khăn gặp phải và hướng khắc phục

### 3.1. Khó khăn

- Các dịch vụ API công cộng như Shodan, HIBP, VirusTotal và crt.sh giới hạn tốc độ hoặc lượt truy vấn miễn phí, ảnh hưởng đến tiến độ thu thập dữ liệu tự động.
- Quá trình đồng bộ dữ liệu thô, múi giờ UTC và kiểm tra chéo mã băm SHA-256 giữa các thành viên trong Case Study 1 phát sinh một số sai lệch cần đối chiếu lại.
- Quỹ thời gian đến hạn nộp đơn đăng ký bảo vệ và báo cáo trước bảo vệ ngày 18/02/2027 khá gấp so với khối lượng lập trình nền tảng Orchestrator và chạy thật 2 Case Study còn lại.

### 3.2. Giải pháp đã thực hiện

- Kết hợp các công cụ mã nguồn mở miễn phí thay thế tương đương, thiết lập cơ chế giới hạn tần suất truy vấn và lưu dữ liệu thô kèm kiểm chứng mã băm SHA-256 theo múi giờ UTC.
- Tổ chức lại kho tài liệu theo cấu trúc thống nhất, rà soát và bổ sung nhật trình thao tác cùng dữ liệu thô của Case Study 1.
- Trao đổi và thống nhất với Giảng viên hướng dẫn về việc điều chỉnh tên đề tài, xác định rõ nền tảng điều phối Orchestrator là công cụ tự động hóa chuỗi công cụ phục vụ thực nghiệm và giám sát, đồng thời đẩy sớm tiến độ lập trình MVP trong tháng 12/2026.

## 4. Kế hoạch thực hiện trong thời gian tiếp theo

| TT | Công việc thực hiện | Thời điểm thực hiện |
| :--- | :--- | :--- |
| 1 | Hoàn thiện các sản phẩm và nội dung còn lại gồm: | 12/2026 - đầu 02/2027 |
| 1.1 | Rà soát dữ liệu thô, mã băm SHA-256 của Case Study 1; chạy thật Case Study 2, Case Study 3 và kiểm chứng 15 công cụ trên hạ tầng lab để thay thế số liệu ước tính | 12/2026 |
| 1.2 | Xây dựng mã nguồn nền tảng điều phối Orchestrator từ phiên bản MVP với 2-3 công cụ đến bản đầy đủ 10 công cụ, tích hợp Admiralty Code, Scheduler, so sánh biến động và cảnh báo | 12/2026 - 01/2027 |
| 1.3 | Chạy đối chiếu 3 Case Study qua Orchestrator; hoàn thiện bộ 3 playbook Case Study và bộ quy trình, KPI giám sát theo số liệu thực đo | 01/2027 - đầu 02/2027 |
| 2 | Nghiên cứu khoa học liên quan trực tiếp đến đề tài | Không có |
| 3 | Viết và chỉnh sửa báo cáo tổng kết 6 chương (80-100 trang) theo góp ý của Giảng viên hướng dẫn | 01/2027 - 15/02/2027 |
| 4 | Đóng gói toàn bộ sản phẩm bàn giao và bản thảo trước bảo vệ; chuẩn bị slide bảo vệ (25-30 slide) và diễn tập | Trước 18/02/2027 (diễn tập 02/2027 - đầu 03/2027) |
| 5 | Nộp đơn đăng ký bảo vệ (mẫu D36) và báo cáo trước bảo vệ | 18/02/2027 |
| 6 | Bảo vệ đề tài tốt nghiệp | 04/2027 |

## 5. Kiến nghị, đề xuất

- Thay đổi, điều chỉnh tên đề tài:
  - Tên đề tài thay đổi: Nghiên cứu bộ công cụ OSINT: Các kỹ thuật thu thập và phân tích thông tin nguồn mở phục vụ điều tra và phòng thủ an ninh mạng
  - Lý do điều chỉnh: Trong quá trình triển khai, nhóm thực hiện nhận thấy trọng tâm chuyên môn của đề tài là nghiên cứu, hệ thống hóa bộ công cụ OSINT, kỹ thuật phân tích Pivot và quy trình điều tra hợp pháp trên môi trường lab; trong đó nền tảng điều phối Orchestrator đóng vai trò công cụ tự động hóa chuỗi công cụ phục vụ thực nghiệm và giám sát, thay vì xây dựng một hệ thống phần mềm độc lập quy mô lớn. Trên cơ sở trao đổi và được sự đồng ý của Giảng viên hướng dẫn, nhóm đề xuất điều chỉnh tên đề tài để phản ánh chính xác phạm vi nghiên cứu và bộ sản phẩm bàn giao.
- Các đề xuất khác: Không có.

## 6. Nhận xét của giảng viên hướng dẫn (GVHD điền)

(Phần dành cho Giảng viên hướng dẫn ghi nhận xét trực tiếp trên bản in.)

- Giảng viên hướng dẫn: ThS. Đỗ Hoàng Cường; ThS. Huỳnh Thụy Bảo Trân
- TP.HCM, ngày 11 tháng 12 năm 2026
- Nhóm sinh viên: Nguyễn Phan Hùng Linh; Đỗ Duy Đông; Lương Văn Dũng; Trần Hữu Nghĩa
