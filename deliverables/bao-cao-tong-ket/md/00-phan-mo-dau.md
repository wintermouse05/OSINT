# Báo cáo Thực tập Dự án Tốt nghiệp

**Đơn vị:** Trường Đại học Khoa học Tự nhiên, Khoa Công nghệ Thông tin, Chương trình Chất lượng cao

**Tên đề tài:** Nghiên cứu bộ công cụ OSINT: Các kỹ thuật thu thập và phân tích thông tin nguồn mở phục vụ điều tra và phòng thủ an ninh mạng

**Hội đồng bảo vệ:** Hội đồng Mạng máy tính và Viễn thông

**Giảng viên hướng dẫn:** ThS. Đỗ Hoàng Cường; ThS. Huỳnh Thụy Bảo Trân

**Nhóm sinh viên thực hiện:**
- Nguyễn Phan Hùng Linh, MSSV 23127081
- Đỗ Duy Đông, MSSV 23127171
- Lương Văn Dũng, MSSV 23127353
- Trần Hữu Nghĩa, MSSV 23127437

**Thời gian thực hiện:** Từ tháng 09/2026 đến tháng 03/2027

**Địa điểm và thời gian nộp:** TP. Hồ Chí Minh, tháng 03/2027

## Lời cảm ơn

Để hoàn thành báo cáo Thực tập Dự án Tốt nghiệp này, nhóm thực hiện đã nhận được nhiều sự hướng dẫn tận tâm, góp ý chuyên môn và hỗ trợ thiết thực từ nhà trường, quý thầy cô cùng gia đình và bạn bè.

Trước hết, nhóm xin gửi lời cảm ơn chân thành đến Ban Giám hiệu Trường Đại học Khoa học Tự nhiên, Ban Chủ nhiệm Khoa Công nghệ Thông tin cùng toàn thể quý thầy cô Bộ môn Mạng máy tính và Viễn thông đã truyền đạt nền tảng kiến thức vững chắc về hệ thống mạng, an toàn thông tin và phương pháp nghiên cứu khoa học trong suốt thời gian theo học tại trường.

Đặc biệt, nhóm xin bày tỏ lòng biết ơn sâu sắc đến ThS. Đỗ Hoàng Cường và ThS. Huỳnh Thụy Bảo Trân. Hai thầy cô không chỉ trực tiếp định hướng nội dung đề tài, gợi mở phương pháp đánh giá định lượng bộ công cụ mà còn luôn theo sát từng mốc tiến độ, nghiêm túc kiểm duyệt ranh giới pháp lý và quy tắc tác nghiệp cho mọi kịch bản thực nghiệm của nhóm. Những nhận xét thẳng thắn và kịp thời của quý thầy cô là cơ sở quan trọng giúp nhóm nâng cao chất lượng học thuật và tính thực tiễn của báo cáo.

Nhóm cũng xin cảm ơn quý thầy cô trong Hội đồng Mạng máy tính và Viễn thông đã dành thời gian đọc duyệt và đóng góp những ý kiến quý báu để đề tài được hoàn thiện hơn. Cuối cùng, nhóm xin gửi lời tri ân tới gia đình và bạn bè đã luôn động viên, đồng hành, cũng như ghi nhận tinh thần hợp tác và trách nhiệm của từng thành viên trong suốt quá trình triển khai dự án.

Mặc dù đã nỗ lực nghiên cứu và kiểm chứng cẩn trọng, báo cáo khó tránh khỏi những thiếu sót nhất định. Nhóm rất mong tiếp tục nhận được sự chỉ dẫn và góp ý của quý thầy cô.

## Danh mục các chữ viết tắt

| Chữ viết tắt | Nghĩa đầy đủ | Giải thích |
| :--- | :--- | :--- |
| API | Application Programming Interface | Giao diện lập trình ứng dụng |
| ASN | Autonomous System Number | Số hiệu hệ tự trị định tuyến mạng |
| CLI | Command-Line Interface | Giao diện dòng lệnh |
| DNS | Domain Name System | Hệ thống phân giải tên miền |
| EASM | External Attack Surface Management | Quản lý bề mặt tấn công bên ngoài |
| EXIF | Exchangeable Image File Format | Siêu dữ liệu nhúng trong tệp ảnh |
| GDPR | General Data Protection Regulation | Quy định bảo vệ dữ liệu chung châu Âu |
| HTTP | Hypertext Transfer Protocol | Giao thức truyền tải siêu văn bản |
| IP | Internet Protocol | Giao thức liên mạng |
| KPI | Key Performance Indicator | Chỉ số đo lường hiệu quả vận hành |
| OPSEC | Operational Security | An toàn tác nghiệp |
| OSINT | Open Source Intelligence | Tình báo nguồn mở |
| ROE | Rules of Engagement | Quy tắc tác nghiệp và giới hạn phạm vi |
| SHA-256 | Secure Hash Algorithm 256-bit | Giải thuật băm mật mã 256-bit |
| SOC | Security Operations Center | Trung tâm giám sát an toàn thông tin |
| SSL/TLS | Secure Sockets Layer / Transport Layer Security | Giao thức mã hóa kênh truyền mạng |
| UTC | Coordinated Universal Time | Giờ phối hợp quốc tế |
| VPN | Virtual Private Network | Mạng riêng ảo |

## Tóm tắt

Trong bối cảnh dữ liệu công khai trên Internet gia tăng nhanh chóng, tình báo nguồn mở (OSINT) trở thành năng lực thiết yếu cho cả hoạt động kiểm thử phòng thủ lẫn điều tra an ninh mạng. Tuy nhiên, việc thực hành thu thập dữ liệu tại Việt Nam hiện đối mặt với khoảng trống về quy trình chuẩn hóa gắn với khuôn khổ pháp lý trong nước, nguy cơ rò rỉ định danh khi thao tác rời rạc và gánh nặng tổng hợp dữ liệu thủ công từ nhiều công cụ độc lập. Đề tài hướng tới nghiên cứu có hệ thống bộ công cụ OSINT mã nguồn mở, xây dựng môi trường phòng lab ẩn danh cô lập, chuẩn hóa phương pháp phân tích liên kết và phát triển công cụ điều phối hỗ trợ tự động hóa thu thập dữ liệu thụ động. Nhóm áp dụng vòng đời tình báo 6 giai đoạn của NATO kết hợp mô hình an toàn tác nghiệp trên máy ảo Kali Linux định tuyến qua Whonix Gateway và Proton VPN, tiến hành khảo sát và phân loại 44 công cụ theo 9 nhóm chức năng, đánh giá định lượng 15 công cụ trọng tâm và lựa chọn tập công cụ ổn định tích hợp vào công cụ điều phối có lưu trữ bằng chứng kèm mã băm SHA-256 và chấm điểm theo mô hình Admiralty Code. Quy trình được kiểm chứng qua ba nghiên cứu tình huống hợp pháp gồm điều tra rò rỉ dữ liệu giả lập, đánh giá bề mặt tấn công bên ngoài và giám sát chiến dịch lừa đảo tên miền. Kết quả thực nghiệm trên kịch bản rò rỉ dữ liệu ghi nhận 01 phát hiện khóa giả bằng Gitleaks, xác nhận 02 tài khoản thuộc phạm vi lab trên 44 liên kết Sherlock và thu nhận 50 cảnh báo DNS Canarytoken từ 41 địa chỉ IP máy chủ phân giải, đồng thời công cụ điều phối giúp chuẩn hóa chuỗi thu thập và rút ngắn đáng kể thời gian tổng hợp so với thao tác thủ công. Đề tài cung cấp bộ quy chuẩn tác nghiệp, quy trình giám sát định kỳ và bộ 07 chỉ số KPI làm tài liệu tham khảo thực tiễn cho sinh viên an ninh mạng và doanh nghiệp tại Việt Nam.

## Mở đầu

### Lý do chọn đề tài

Sự mở rộng mạnh mẽ của hạ tầng điện toán đám mây, kho mã nguồn mở và dịch vụ trực tuyến khiến khối lượng thông tin công khai về tổ chức, hệ thống mạng và cá nhân trên Internet ngày càng lớn. Trong an ninh mạng, hơn 80% dữ liệu đầu vào phục vụ hoạt động trinh sát, đánh giá mối đe dọa và điều tra số đến từ các nguồn thông tin mở theo báo cáo của NATO [1] và SANS Institute [5]. Khi các tài nguyên công khai như tệp cấu hình, tên miền phụ thử nghiệm, cổng dịch vụ mở thừa hoặc siêu dữ liệu trong tài liệu không được kiểm soát chặt chẽ, kẻ tấn công có thể xâu chuỗi chúng thành bản đồ bề mặt tấn công hoàn chỉnh trước khi tiến hành khai thác kỹ thuật.

Ở chiều ngược lại, đội ngũ phòng thủ hoàn toàn có thể sử dụng chính các kỹ thuật tình báo nguồn mở (OSINT) để chủ động rà soát dấu vết rò rỉ, phát hiện sớm tên miền giả mạo thương hiệu và thu hẹp bề mặt tấn công bên ngoài. Tuy nhiên, phần lớn tài liệu hướng dẫn chuyên sâu hiện nay được biên soạn theo bối cảnh pháp lý phương Tây [1, 2, 5], trong khi tại Việt Nam hoạt động thu thập và xử lý thông tin công khai chịu sự điều chỉnh trực tiếp của Luật An ninh mạng năm 2018 [3], Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân [4] và Điều 288 Bộ luật Hình sự [8]. Bên cạnh khoảng trống về khuôn khổ pháp lý nội địa, việc vận hành thủ công nhiều công cụ rời rạc cũng dễ dẫn đến sai lệch định dạng đầu ra, thất lạc bằng chứng thô và phát sinh tỷ lệ cảnh báo giả cao.

Xuất phát từ bài toán thực tiễn đó, nhóm lựa chọn đề tài **Nghiên cứu bộ công cụ OSINT: Các kỹ thuật thu thập và phân tích thông tin nguồn mở phục vụ điều tra và phòng thủ an ninh mạng** nhằm chuẩn hóa đồng thời bốn trụ cột: cơ sở pháp lý và an toàn tác nghiệp, môi trường phòng lab cô lập, hệ thống hóa bộ công cụ kèm công cụ điều phối hỗ trợ, và thực chứng thông qua các kịch bản điều tra hợp pháp. Trong quá trình triển khai từ tên đăng ký ban đầu là *Nghiên cứu và xây dựng hệ thống tự động hóa OSINT (Automated OSINT Platform) phục vụ quản lý bề mặt tấn công và điều tra mối đe dọa*, nhóm đã trao đổi và thống nhất cùng giảng viên hướng dẫn điều chỉnh tên đề tài về đúng trọng tâm nghiên cứu bộ công cụ hiện tại, đồng thời xác định thành phần điều phối đóng vai trò công cụ kỹ thuật hỗ trợ tự động hóa chuỗi thu thập và kiểm chứng thực nghiệm.

### Mục tiêu đề tài

Đề tài hướng tới giải quyết sáu mục tiêu cụ thể sau:
1. Hệ thống hóa cơ sở lý thuyết OSINT, vòng đời chiến dịch tình báo 6 giai đoạn của NATO và mô hình an toàn tác nghiệp trong khuôn khổ pháp lý Việt Nam và quốc tế, đồng thời đánh giá các công trình nghiên cứu liên quan.
2. Thiết kế và triển khai phòng lab OSINT cô lập, ẩn danh hai tầng, bảo đảm khả năng khôi phục trạng thái sạch và bảo toàn tính toàn vẹn bằng chứng bằng mã băm SHA-256.
3. Khảo sát và phân loại 44 công cụ OSINT mã nguồn mở theo 9 nhóm chức năng, thực nghiệm đánh giá định lượng 15 công cụ dòng lệnh và API trọng tâm để lựa chọn tập công cụ ổn định cho lớp tích hợp tự động hóa.
4. Chuẩn hóa phương pháp phân tích liên kết Pivot, mô hình chấm điểm độ tin cậy Admiralty Code, bộ biểu mẫu báo cáo và thiết kế công cụ điều phối phục vụ chuẩn hóa, gộp trùng lặp và phát hiện biến động tài sản.
5. Kiểm chứng quy trình qua ba nghiên cứu tình huống hợp pháp gồm điều tra rò rỉ dữ liệu giả lập, đánh giá bề mặt tấn công bên ngoài và giám sát cảnh báo sớm chiến dịch lừa đảo tên miền.
6. Đề xuất quy trình giám sát OSINT phòng thủ định kỳ và bộ 07 chỉ số KPI phục vụ vận hành tại doanh nghiệp Việt Nam.

### Đối tượng và phạm vi nghiên cứu

**Đối tượng nghiên cứu:** Khái niệm, vòng đời và phương pháp luận OSINT; các văn bản pháp luật điều chỉnh hoạt động thu thập thông tin công khai; tập 44 công cụ OSINT mã nguồn mở theo 9 nhóm mục tiêu; kiến trúc công cụ điều phối thu thập dữ liệu thụ động và quy trình giám sát phòng thủ cho doanh nghiệp.

**Phạm vi và giới hạn thực nghiệm:**
- Đề tài chỉ nghiên cứu và áp dụng OSINT cho mục đích phòng thủ và điều tra hợp pháp, không thực hiện quét xâm nhập chủ động, dò tìm khai thác lỗ hổng hoặc vượt cơ chế xác thực hệ thống.
- Toàn bộ thực nghiệm chỉ thực hiện trên tài khoản, tệp dữ liệu và hạ tầng thử nghiệm do nhóm tự khởi tạo và sở hữu (Case Study 1 và Case Study 2), hoặc truy vấn hoàn toàn thụ động trên nguồn dữ liệu công khai được phép (Case Study 3 và máy chủ thử nghiệm `scanme.nmap.org`).
- Nhóm không thu thập, lưu trữ hay công bố dữ liệu cá nhân thật của bên thứ ba; mọi hoạt động đều tuân thủ Quy tắc tác nghiệp (ROE) đã được giảng viên hướng dẫn phê duyệt trước khi thực thi.

### Phương pháp nghiên cứu

Đề tài kết hợp bốn phương pháp nghiên cứu bổ trợ lẫn nhau. Phương pháp nghiên cứu tài liệu được dùng để tổng hợp và đối chiếu các chuẩn mực của NATO [1], Michael Bazzell [2], SANS Institute [5], OWASP cùng các văn bản pháp luật Việt Nam [3, 4, 8] và châu Âu [9]. Phương pháp thực nghiệm kỹ thuật được áp dụng để dựng phòng lab hai máy ảo, cài đặt và đo kiểm công cụ trên mục tiêu hợp pháp với nhật ký chuẩn UTC và mã băm SHA-256. Phương pháp phân tích định lượng giúp đối chiếu hiệu năng công cụ thông qua thời gian thực thi, độ phủ, tỷ lệ trùng lặp và độ chính xác, bảo đảm tách bạch rõ quan sát kỹ thuật với giới hạn suy luận. Cuối cùng, phương pháp nghiên cứu tình huống được sử dụng để kiểm chứng tính khả thi của toàn bộ quy trình trên ba bài toán an ninh mạng tiêu biểu.

### Bố cục báo cáo

Ngoài phần Mở đầu, Kết luận và Hướng phát triển, Danh mục tài liệu tham khảo và Phụ lục, nội dung chính của báo cáo được tổ chức thành sáu chương:
- **Chương 1:** Trình bày cơ sở lý thuyết về OSINT, vòng đời tình báo, khuôn khổ pháp lý, nguyên tắc đạo đức, mô hình OPSEC và tổng quan các nghiên cứu liên quan.
- **Chương 2:** Trình bày kiến trúc, quy trình thiết lập phòng lab OSINT ẩn danh nhiều lớp và quy chuẩn quản lý chuỗi bằng chứng.
- **Chương 3:** Hệ thống hóa 44 công cụ theo 9 nhóm mục tiêu, phân tích kỹ thuật vận hành, kỹ thuật tìm kiếm nâng cao và kết quả đánh giá định lượng 15 công cụ trọng tâm.
- **Chương 4:** Trình bày kỹ thuật phân tích liên kết Pivot, mô hình đánh giá độ tin cậy Admiralty Code, bộ biểu mẫu báo cáo chuẩn và hồ sơ thiết kế công cụ điều phối.
- **Chương 5:** Trình bày kết quả thực nghiệm ba nghiên cứu tình huống hợp pháp và kết quả kiểm chứng hiệu năng của công cụ điều phối.
- **Chương 6:** Đề xuất quy trình giám sát OSINT phòng thủ định kỳ và bộ 07 chỉ số KPI cho doanh nghiệp tại Việt Nam.
- **Kết luận và Hướng phát triển:** Tổng kết các kết quả đạt được, phân tích hạn chế còn tồn tại và đề xuất hướng mở rộng nghiên cứu.
