# Đề cương Chính thức (Thực tập Dự án Tốt nghiệp)

[Trang chủ](../README.md) · [Phạm vi và quyết định](PHAM-VI-VA-QUYET-DINH.md) · [Đề bài gốc](DE-BAI-GOC.md) · [Bảng việc](../05-ke-hoach/TASKS.md)

> **Nguồn chuẩn:** Chuyển từ `OSINT_DeCuong.pdf` (ký hiệu `S01` trong [90-nguon/README.md](../90-nguon/README.md)), giữ nguyên văn nội dung học thuật và mốc kế hoạch 7 tháng (`09/2026–03/2027`).

TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN
KHOA CÔNG NGHỆ THÔNG TIN

# ĐỀ CƯƠNG THỰC TẬP DỰ ÁN TỐT NGHIỆP

**Nghiên cứu Bộ công cụ OSINT: Các kỹ thuật Thu thập và Phân tích Thông tin Nguồn mở phục vụ Điều tra và Phòng thủ An ninh mạng**

*Research on OSINT Toolkits: Open Source Information Collection and Analysis Techniques for Cybersecurity Investigation and Defense*

## 1. THÔNG TIN CHUNG

**Người hướng dẫn:**
- ThS. Đỗ Hoàng Cường (Khoa Công nghệ Thông tin)
- ThS. Huỳnh Thụy Bảo Trân (Khoa Công nghệ Thông tin)

**Nhóm sinh viên thực hiện:**

| STT | Họ và tên | MSSV |
| :--- | :--- | :--- |
| 1 | Nguyễn Phan Hùng Linh | 23127081 |
| 2 | Đỗ Duy Đông | 23127171 |
| 3 | Lương Văn Dũng | 23127353 |
| 4 | Trần Hữu Nghĩa | 23127437 |

- **Loại đề tài:** Ứng dụng
- **Thời gian thực hiện:** Từ tháng 09/2026 đến tháng 03/2027

## 2. NỘI DUNG THỰC HIỆN

### 2.1 Giới thiệu về đề tài

Trong kỷ nguyên số, sự phát triển của mạng lưới Internet đã làm gia tăng đáng kể khối lượng dữ liệu công khai, biến Tình báo nguồn mở (OSINT) trở thành năng lực cốt lõi trong an ninh mạng. Đối với các chiến dịch tấn công, OSINT là bước trinh sát then chốt; trong khi với đội phòng thủ, OSINT giúp phát hiện rò rỉ dữ liệu và giám sát mối đe dọa tiềm tàng. Tuy nhiên, ranh giới giữa điều tra hợp pháp và xâm phạm quyền riêng tư là vô cùng mong manh. Tại Việt Nam, hoạt động thu thập thông tin chịu sự điều chỉnh khắt khe của Luật An ninh mạng 2018, Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân [3][4], cũng như các quy định hình sự và quốc tế [8][9]. Việc thiếu một quy trình thực hành OSINT chuẩn hóa, tuân thủ pháp luật đang là một rào cản lớn đối với sinh viên và người làm an ninh mạng tại Việt Nam.

Để giải quyết bài toán trên, đề tài tiến hành nghiên cứu một cách hệ thống bộ công cụ OSINT mã nguồn mở và xây dựng quy trình thu thập tình báo chuẩn hóa dựa trên vòng đời sáu giai đoạn của NATO [1]. Thay vì nhắm vào các mục tiêu thực tế tiềm ẩn rủi ro pháp lý, phương pháp giải quyết của đề tài là xây dựng một môi trường tác nghiệp ẩn danh nhiều lớp và tiến hành thực nghiệm trên các hệ thống honeypot do chính nhóm tự triển khai.

Đề tài cũng mang lại giá trị thực tiễn trong việc nâng cao năng lực phòng thủ chủ động thể hiện qua việc đề tài xây dựng một nền tảng tự động hóa chuỗi công cụ OSINT, kết hợp từ quy trình thu thập nói trên với bộ chỉ số đo lường (KPI). Trong khuôn khổ đồ án tốt nghiệp, hệ thống này vẫn sẽ được kiểm thử an toàn trên hạ tầng honeypot; trong thực tiễn doanh nghiệp, nền tảng này có thể được ứng dụng như một giải pháp Quản lý bề mặt tấn công bên ngoài - EASM nhằm quét định kỳ, tự động phát hiện và cảnh báo sớm các nguy cơ rò rỉ dữ liệu trước khi bị khai thác.

### 2.2 Mục tiêu đề tài

Hiện nay, phần lớn tài liệu về OSINT được biên soạn trong bối cảnh phương Tây, tiêu biểu là NATO OSINT Handbook [1], khóa học SEC487 của SANS Institute [5] và các nghiên cứu của cộng đồng Bellingcat [6]. Tại Việt Nam, chưa có nhiều nghiên cứu hệ thống gắn liền OSINT với khuôn khổ pháp luật trong nước, tạo ra khoảng trống cần được lấp đầy. Đề tài này hướng đến việc thu hẹp khoảng trống đó thông qua các mục tiêu cụ thể sau:

- Hệ thống hóa kiến thức về OSINT, vòng đời chiến dịch tình báo và các mô hình OPSEC trong bối cảnh pháp luật Việt Nam.
- Xây dựng môi trường phòng Lab ẩn danh, an toàn trên nền tảng ảo hóa, đảm bảo khả năng tái lập và cô lập.
- Làm chủ hơn 40 công cụ OSINT mã nguồn mở, phân loại theo 9 nhóm mục tiêu.
- Phát triển tư duy phân tích thông qua kỹ thuật Pivot và đánh giá độ tin cậy theo mô hình Admiralty Code của NATO.
- Áp dụng toàn bộ quy trình vào ba kịch bản điều tra thực tế để minh chứng tính khả thi và hiệu quả.
- Đề xuất quy trình giám sát OSINT phòng thủ định kỳ cho doanh nghiệp, bao gồm kịch bản tự động hóa phục vụ trinh sát, điều tra và bộ chỉ số đo lường KPI đánh giá hiệu quả.

Kết quả đề tài hướng tới việc hoàn thiện một nền tảng OSINT tự động hóa, đi kèm với các tài liệu hướng dẫn và quy trình vận hành chuẩn, cung cấp một giải pháp kỹ thuật thiết thực cho công tác quản lý bề mặt tấn công và điều tra an ninh mạng.

### 2.3 Phạm vi của đề tài

Đề tài tập trung vào OSINT phục vụ mục đích phòng thủ và điều tra hợp pháp. Đối tượng nghiên cứu bao gồm: các khái niệm, mô hình và phương pháp luận về OSINT; các công cụ OSINT mã nguồn mở phổ biến (hơn 40 công cụ, phân thành 9 nhóm); và các quy định pháp luật Việt Nam và trên thế giới liên quan đến thu thập thông tin.

Các giới hạn và ràng buộc:
- Mọi nghiên cứu trên các mục tiêu tình huống sử dụng dữ liệu giả từ honeypot do nhóm tự dựng trên hạ tầng do nhóm sở hữu, có đính kèm các hóa đơn mua domain và VPS làm bằng chứng.
- Không thực hiện các hoạt động xâm nhập trái phép, không thu thập dữ liệu cá nhân của đối tượng ngoài nhóm.
- Các mục tiêu bên ngoài chỉ giới hạn ở những target công khai cho phép kiểm thử như `scanme.nmap.org` hoặc cơ sở dữ liệu công khai như PhishTank.

Nhóm nghiên cứu tuân thủ ba nguyên tắc đạo đức xuyên suốt quá trình thực hiện: thiết lập Rules of Engagement và được giảng viên hướng dẫn phê duyệt trước khi tác nghiệp, thu thập dữ liệu ở mức tối thiểu cần thiết, và không gây hại cho bất kỳ bên thứ ba nào. Mọi hoạt động đều cân nhắc rủi ro footprinting ngược, tức khả năng đối tượng nhận diện được người đang điều tra mình thông qua các dấu vết kỹ thuật như địa chỉ IP, User-Agent, tần suất truy vấn,...

### 2.4 Cách tiếp cận dự kiến

Về các nghiên cứu liên quan, trong những năm gần đây, yêu cầu chuyển đổi từ thu thập thông tin thủ công sang tự động hóa (OSINT Automation) đã được nhiều công trình khẳng định là xu hướng tất yếu, tiêu biểu như nghiên cứu của S. Pastor-Galindo [13]. Trên thế giới, đã có các công trình nghiên cứu thiết kế thành công các nền tảng OSINT tự động nhằm phục vụ trinh sát an ninh mạng [14]. Tuy nhiên, phần lớn các nền tảng học thuật này được thiết kế trong bối cảnh pháp lý phương Tây, hoặc tập trung vào mô hình lý thuyết thay vì khả năng triển khai thực tiễn. Về khía cạnh công cụ kỹ thuật, công trình "OSINT Techniques" của M. Bazzell [2] hay nghiên cứu của N. A. Hassan [7] cung cấp phương pháp luận rất chi tiết, nhưng chủ yếu mang tính chất thao tác thủ công, rời rạc. Trên thực tế thương mại, các nền tảng như Cortex Xpanse [10], Maltego CE [11], SpiderFoot [12] mang lại khả năng xâu chuỗi dữ liệu mạnh mẽ nhưng thường hoạt động như một black-box với chi phí vận hành cao, khó tinh chỉnh để tuân thủ các quy định bảo mật dữ liệu nội địa.

Kế thừa nền tảng lý thuyết từ các nghiên cứu đi trước, đề tài không tập trung phát minh công cụ thu thập mới mà hướng tới việc giải quyết bài toán ứng dụng và tuân thủ pháp luật. Đề tài đề xuất xây dựng một quy trình giám sát bán tự động thông qua nền tảng điều phối Orchestrator mã nguồn mở. Quy trình này được triển khai qua bốn bước cốt lõi. Bước thứ nhất là thiết lập môi trường an toàn bằng cách xây dựng mạng ẩn danh nhiều lớp Tor, VPN và hệ thống mục tiêu giả Honeypot. Cấu trúc này đảm bảo mọi hành động điều tra đều hợp pháp và tuân thủ chặt chẽ Luật An ninh mạng 2018 [3]. Bước thứ hai là thu thập dữ liệu tự động, nền tảng điều phối sẽ nhận seed data và tự động kích hoạt chuỗi công cụ OSINT để thu thập và lưu trữ tập trung. Bước thứ ba là phân tích chuyên sâu, kết hợp phương pháp phân tích Pivot và mô hình Admiralty Code [1] để chấm điểm độ tin cậy của nguồn dữ liệu nhằm loại bỏ cảnh báo giả. Cuối cùng, quy trình được thực chứng thông qua ba kịch bản điều tra thực tế, từ đó đúc kết thành bộ chỉ số đo lường hiệu quả (KPI) phục vụ công tác giám sát định kỳ tại doanh nghiệp.

### 2.5 Kết quả dự kiến của đề tài

Bên cạnh các sản phẩm đầu ra, đề tài dự kiến đạt được các chỉ số định lượng sau:
- **Quy mô thực nghiệm:** lập danh mục tra cứu cho hơn 40 công cụ, thực hiện đánh giá khoảng 15 công cụ OSINT mã nguồn mở để chọn lọc và tích hợp 5-15 công cụ cốt lõi (hỗ trợ CLI/API) vào nền tảng tự động hóa Orchestrator.
- **Tính ứng dụng:** Triển khai thành công 03 kịch bản Case study, minh chứng hiệu quả của kỹ thuật phân tích Pivot.
- **Hiệu năng tự động hóa:** Nền tảng Orchestrator kỳ vọng tối ưu hóa thời gian thu thập dữ liệu và giảm thiểu tỷ lệ cảnh báo giả nhờ mô hình Admiralty Code.

**Bảng 1: Sản phẩm đầu ra dự kiến**

| STT | Sản phẩm | Mô tả |
| :--- | :--- | :--- |
| 1 | Báo cáo tổng kết | Nội dung 6 chương kèm phụ lục, khoảng 80-100 trang |
| 2 | Bộ Quy tắc tác nghiệp (Rules of Engagement - ROE) | Văn bản cam kết đạo đức và giới hạn phạm vi điều tra hợp pháp |
| 3 | Tài liệu hướng dẫn xây dựng Lab OSINT | Hướng dẫn thiết lập môi trường tác nghiệp ẩn danh và cô lập an toàn |
| 4 | Bảng tra cứu nhanh công cụ OSINT | Phân loại hơn 40 công cụ theo 9 nhóm mục tiêu, kèm cú pháp và ví dụ |
| 5 | Ba playbook nghiên cứu case study | Mỗi playbook gồm kịch bản, quy trình thực hiện, kết quả và bằng chứng có mã băm SHA-256 |
| 6 | Bộ biểu mẫu OSINT chuyên nghiệp | Bao gồm mẫu Báo cáo tổng hợp, Nhật ký điều tra (Log) và Sơ đồ Pivot |
| 7 | Mã nguồn nền tảng điều phối - Orchestrator | Chương trình phần mềm tự động hóa chuỗi công cụ, đóng vai trò như lõi Quản lý bề mặt tấn công bên ngoài EASM |
| 8 | Bộ quy trình và KPI giám sát OSINT | Đề xuất quy trình vận hành định kỳ và bộ chỉ số đo lường hiệu quả cho doanh nghiệp |
| 9 | Slide bảo vệ | 25-30 slide trình bày trước hội đồng |

### 2.6 Kế hoạch thực hiện

Kế hoạch thực hiện đề tài được thiết kế trong 7 tháng (từ tháng 09/2026 đến tháng 03/2027). Các hạng mục công việc được phân bổ cho các thành viên ứng với mã số sinh viên được đề cập ở phần tiêu đề, sẽ chịu trách nhiệm chính gồm: Lương Văn Dũng, Đỗ Duy Đông, Nguyễn Phan Hùng Linh và Trần Hữu Nghĩa.

**Bảng 2: Kế hoạch thực hiện và phân công công việc**

| Thời gian | Nhiệm vụ | Kết quả dự kiến | Phụ trách chính |
| :--- | :--- | :--- | :--- |
| 09/2026 | Nghiên cứu lý thuyết OSINT, Intelligence Cycle và cơ sở pháp lý (Luật ANM 2018 [3], Nghị định 13/2023/NĐ-CP [4], Điều 288 BLHS [8], GDPR [9]). Thiết lập mạng ảo hóa, Tor và VPN nhằm tạo môi trường tác nghiệp cô lập. | Hoàn tất văn bản cam kết đạo đức (ROE). Xây dựng thành công hệ thống OSINT Lab ẩn danh. Hoàn thành bản thảo Chương 1. | Văn Dũng, Duy Đông |
| 10/2026 | Mua tên miền, thiết lập máy chủ ảo VPS, tạo website honeypot và giả lập rò rỉ dữ liệu. Cài đặt và tìm hiểu sơ bộ hơn 40 công cụ OSINT mã nguồn mở, lọc ra 15 công cụ cốt lõi. | Hệ thống mục tiêu giả lập Honeypot đi vào hoạt động. Lập được bảng tra cứu công cụ. Hoàn thành bản thảo Chương 2. | Hùng Linh, Hữu Nghĩa |
| 11/2026 | Đánh giá sâu 15 công cụ cốt lõi. Lập trình phiên bản thử nghiệm (MVP) của nền tảng Orchestrator, tích hợp 2-3 công cụ, lưu 1 cơ sở dữ liệu. Thực hiện Case Study 1 (Điều tra dữ liệu rò rỉ từ honeypot) trên công cụ rời rạc và trên MVP để đối chiếu. | Biểu mẫu đánh giá 15 công cụ. MVP Orchestrator vận hành cơ bản. Hoàn thành bản thảo Chương 3. | Văn Dũng, Hữu Nghĩa |
| 12/2026 | Triển khai Case Study 2 (Đánh giá bề mặt tấn công) và Case Study 3 (Phân tích mạng lưới lừa đảo) song song với việc hoàn thiện Orchestrator. Sử dụng các kịch bản này làm test case cho hệ thống. | Thực thi toàn bộ 03 kịch bản điều tra, thu thập số liệu ban đầu. Hoàn thành bản thảo Chương 4 và Chương 5. | Duy Đông, Hùng Linh |
| 01/2027 | Nâng cấp nền tảng Orchestrator: tích hợp mô hình đánh giá độ tin cậy Admiralty Code và bộ lập lịch Scheduler. Chạy lại các Case Study bằng Orchestrator để lấy số liệu chính thức. | Nền tảng Orchestrator hoàn chỉnh với đầy đủ tính năng. | Văn Dũng, Hùng Linh |
| 02/2027 | Xây dựng bộ chỉ số đo lường hiệu quả (KPI). Tổng hợp toàn bộ tài liệu, hoàn thiện 6 chương báo cáo và thiết kế slide bảo vệ. | Quyển báo cáo hoàn chỉnh và slide trình bày. Hoàn thành bản thảo Chương 6. | Duy Đông, Hữu Nghĩa |
| 03/2027 | Tiếp nhận ý kiến, chỉnh sửa báo cáo theo góp ý của giảng viên hướng dẫn. Tổ chức diễn tập bảo vệ thử. | Bản in báo cáo hoàn chỉnh, sẵn sàng bảo vệ chính thức trước Hội đồng. | Hùng Linh, Hữu Nghĩa |

## Tài liệu tham khảo

1. NATO, "NATO Open Source Intelligence Handbook," 2001. [Online]. Available: https://archive.org/details/nato-osint-handbook.
2. M. Bazzell, *OSINT Techniques: Resources for Searching and Analyzing Online Information*, 10th ed. Intel Techniques, 2023.
3. Quốc hội Việt Nam, "Luật An ninh mạng số 24/2018/QH14," 2018. [Online]. Available: https://thuvienphapluat.vn/van-ban/Cong-nghe-thong-tin/Luat-an-ninh-mang-2018-351416.aspx.
4. Chính phủ Việt Nam, "Nghị định 13/2023/NĐ-CP về Bảo vệ Dữ liệu Cá nhân," 2023. [Online]. Available: https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-13-2023-nd-cp-bao-ve-du-lieu-ca-nhan-119230516104357809.htm.
5. SANS Institute, "SEC487: Open-Source Intelligence (OSINT) Gathering and Analysis." [Online]. Available: https://www.sans.org/cyber-security-courses/open-source-intelligence-gathering/.
6. Bellingcat, "Online Investigation Toolkit." [Online]. Available: https://docs.google.com/spreadsheets/d/18rtqh8EG2q1xBo2cLNyhIDuK9jrPGwYr9DI2UncoqJQ.
7. N. A. Hassan and R. Hijazi, *Open Source Intelligence Methods and Tools*. New York, NY: Apress, 2018.
8. Quốc hội Việt Nam, "Bộ Luật Hình sự số 100/2015/QH13 (sửa đổi, bổ sung 2017), Điều 288," 2015. [Online]. Available: https://thuvienphapluat.vn/van-ban/Trach-nhiem-hinh-su/Bo-luat-hinh-su-2015-296661.aspx.
9. European Parliament, "General Data Protection Regulation (GDPR), Regulation (EU) 2016/679," 2016. [Online]. Available: https://gdpr-info.eu/.
10. Palo Alto Networks, "Cortex Xpanse: Active Attack Surface Management." [Online]. Available: https://www.paloaltonetworks.com/cortex/cortex-xpanse.
11. Maltego Technologies, "Maltego Basic (formerly Community Edition)." [Online]. Available: https://www.maltego.com/pricing/.
12. S. Micallef, "SpiderFoot: Open Source Intelligence Automation," GitHub Repository. [Online]. Available: https://github.com/smicallef/spiderfoot.
13. S. Pastor-Galindo, P. Nespoli, F. G. Mármol, and G. M. Pérez, "The Not Yet Exploited Goldmine of OSINT: Opportunities, Open Challenges and Future Trends," *IEEE Access*, vol. 8, pp. 10282-10304, 2020. [Online]. Available: https://www.researchgate.net/publication/338495014_The_Not_Yet_Exploited_Goldmine_of_OSINT_Opportunities_Open_Challenges_and_Future_Trends.
14. R. Azevedo, I. Medeiros, and A. Bessani, "PURE: Generating Quality Threat Intelligence by Clustering and Correlating OSINT," in *2019 18th IEEE International Conference on Trust, Security and Privacy in Computing and Communications (TrustCom)*, 2019. [Online]. Available: https://www.researchgate.net/publication/334288293_PURE_Generating_Quality_Threat_Intelligence_by_Clustering_and_Correlating_OSINT.

**XÁC NHẬN CỦA NGƯỜI HƯỚNG DẪN**
- ThS. Đỗ Hoàng Cường
- ThS. Huỳnh Thụy Bảo Trân

*TP. Hồ Chí Minh, ngày 01 tháng 10 năm 2026*
**NHÓM SINH VIÊN THỰC HIỆN:** Nguyễn Phan Hùng Linh, Đỗ Duy Đông, Lương Văn Dũng, Trần Hữu Nghĩa
