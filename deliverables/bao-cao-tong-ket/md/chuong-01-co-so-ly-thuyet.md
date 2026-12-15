# Chương 1: Cơ sở lý thuyết, khuôn khổ pháp lý và mô hình OPSEC

## 1.1. Định nghĩa và phân loại OSINT

### 1.1.1. Khái niệm tình báo nguồn mở

Theo sổ tay của Tổ chức Hiệp ước Bắc Đại Tây Dương (NATO, 2001), tình báo nguồn mở (OSINT) là tri thức tình báo được hình thành từ những thông tin sẵn có công khai, được thu thập, khai thác và phổ biến kịp thời tới đúng đối tượng nhằm đáp ứng một yêu cầu nghiệp vụ cụ thể. Định nghĩa này đặt ra hai ràng buộc mang tính nền tảng: nguồn dữ liệu đầu vào phải là nguồn công khai hợp pháp, và dữ liệu thô chỉ trở thành tình báo khi đã trải qua quá trình lọc nhiễu, đối chiếu chéo, phân tích ngữ cảnh và kiểm chứng độ tin cậy.

Trong thực hành an ninh mạng, tri thức tình báo được chuyển hóa qua ba cấp độ kế tiếp nhau. Cấp độ thứ nhất là thông tin nguồn mở (OSIF), tức các mảnh dữ liệu thô chưa qua sàng lọc như bản ghi hệ thống phân giải tên miền (DNS), bài đăng trên diễn đàn công khai, tệp tài liệu PDF hoặc nhật ký minh bạch chứng chỉ số. Khi tập dữ liệu thô này được thu hẹp theo tên miền, từ khóa, dải địa chỉ IP hoặc khung thời gian cụ thể, dữ liệu đạt tới cấp độ dữ liệu nguồn mở đã chọn lọc (OSINF). Chỉ đến khi các bản ghi đã chọn lọc được xác minh tính xác thực, loại trừ cảnh báo giả, liên kết với nhau để trả lời một câu hỏi điều tra hoặc phòng thủ cụ thể thì kết quả mới được coi là tình báo nguồn mở (OSINT).

### 1.1.2. So sánh OSINT với các nhánh tình báo khác

Để định vị đúng ranh giới kỹ thuật và phạm vi hợp pháp của đề tài, Bảng 1.1 đối chiếu OSINT với bốn nhánh tình báo truyền thống trong lĩnh vực an ninh thông tin:

**Bảng 1.1:** So sánh OSINT với các nhánh tình báo truyền thống.

| Nhánh tình báo | Nguồn thu thập chính | Phương thức tiếp cận | Rào cản pháp lý và chi phí | Vai trò trong an ninh mạng |
| :--- | :--- | :--- | :--- | :--- |
| Tình báo nguồn mở (OSINT) | Trang web công khai, DNS, nhật ký chứng chỉ số, kho mã nguồn | Thu thập thụ động hoặc bán chủ động hợp pháp | Thấp nếu tuân thủ ROE và luật bảo vệ dữ liệu | Trinh sát bề mặt tấn công, phát hiện rò rỉ, giám sát thương hiệu |
| Tình báo con người (HUMINT) | Con người, phỏng vấn trực tiếp, nguồn tin nội bộ | Tương tác trực tiếp hoặc khai thác kỹ nghệ xã hội | Cao, phụ thuộc chặt vào thẩm quyền điều tra | Thu thập thông tin nội bộ không xuất hiện trên mạng công khai |
| Tình báo tín hiệu (SIGINT) | Tín hiệu điện tử, lưu lượng mạng truyền tải | Giám sát gói tin, giải mã và phân tích giao thức | Rất cao, chỉ áp dụng trên hạ tầng được quản trị | Phát hiện xâm nhập mạng, phân tích lưu lượng mã độc |
| Tình báo địa lý (GEOINT) | Ảnh vệ tinh, bản đồ địa lý, tọa độ không gian | Phân tích ảnh viễn thám và đối chiếu địa hình | Trung bình đến cao | Xác minh vị trí địa lý từ ảnh hiện trường hoặc hạ tầng vật lý |
| Tình báo hình ảnh (IMINT) | Hình ảnh, video số công khai trực tuyến | Tìm kiếm ảnh đảo ngược, trích xuất siêu dữ liệu EXIF | Trung bình, cần lưu ý quyền riêng tư cá nhân | Đối chiếu nhân vật, xác minh nguồn gốc ảnh và thời điểm chụp |

Qua Bảng 1.1, có thể thấy OSINT sở hữu rào cản pháp lý và chi phí vận hành thấp nhất nhờ dựa hoàn toàn trên nguồn dữ liệu công khai, cho phép triển khai thường xuyên tại doanh nghiệp cũng như trong khuôn khổ thực nghiệm học thuật. Tuy nhiên, đặc thù mở cũng khiến dữ liệu thu được dễ bị nhiễu hoặc lỗi thời, đòi hỏi người phân tích phải kết hợp quy trình kiểm chứng chéo trước khi đưa ra kết luận.

### 1.1.3. Phân loại nguồn dữ liệu OSINT theo phạm vi đề tài

Nguồn dữ liệu đầu vào của hoạt động tình báo nguồn mở trải rộng trên nhiều không gian lưu trữ khác nhau. Trong phạm vi kiểm thử phòng thủ hợp pháp, đề tài phân chia và tiếp cận sáu nhóm nguồn dữ liệu chính dưới đây:

1. Không gian Internet công khai, bao gồm trang thông tin doanh nghiệp, tài liệu kỹ thuật phát hành rộng rãi, bài viết diễn đàn và các kho lưu trữ mã nguồn mở như GitHub hay Pastebin.
2. Dữ liệu kỹ thuật hạ tầng mạng, gồm bản ghi DNS, dữ liệu đăng ký tên miền WHOIS, nhật ký minh bạch chứng chỉ số (qua các dịch vụ như crt.sh) cùng chỉ mục cổng dịch vụ công khai trên Shodan và Censys.
3. Tài liệu công khai có chứa siêu dữ liệu nhúng như tệp PDF, tài liệu văn phòng và hình ảnh số lưu giữ thông tin tác giả, phần mềm biên soạn hoặc tọa độ định vị toàn cầu.
4. Cơ sở dữ liệu cộng đồng về mối đe dọa an ninh mạng, tiêu biểu là nguồn cấp đường dẫn lừa đảo công khai như OpenPhish, PhishTank và nền tảng tra cứu mẫu như VirusTotal, urlscan.io.
5. Dữ liệu định danh kỹ thuật công khai, gồm tên người dùng và thư điện tử xuất hiện trong lịch sử ghi nhận mã nguồn hoặc hồ sơ nền tảng kỹ thuật trực tuyến.
6. Không gian web ẩn (Deep Web và Dark Web) không được máy tìm kiếm thông thường lập chỉ mục; đề tài chỉ khảo sát ở mức lý thuyết các công cụ chỉ mục như Ahmia, tuyệt đối không tương tác giao dịch hay truy cập nội dung vi phạm pháp luật.

## 1.2. Vòng đời chiến dịch OSINT

Mọi chiến dịch thu thập và phân tích trong đề tài được tổ chức theo vòng đời tình báo 6 giai đoạn của NATO (NATO, 2001), được minh họa tại Hình 1.1, nhằm bảo đảm tính lặp lại và khả năng truy vết trực tiếp từ kết luận phân tích về bằng chứng gốc.

```mermaid
flowchart LR
    P1["1. Lập kế hoạch và định hướng"] --> P2["2. Thu thập dữ liệu"]
    P2 --> P3["3. Xử lý và chuẩn hóa"]
    P3 --> P4["4. Phân tích và liên kết (Pivot)"]
    P4 --> P5["5. Phổ biến báo cáo"]
    P5 --> P6["6. Phản hồi và đánh giá"]
    P6 --> P1
```

**Hình 1.1:** Vòng đời chiến dịch tình báo nguồn mở 6 giai đoạn theo NATO.

Mô hình trên Hình 1.1 không vận hành như một tuyến tính một chiều mà tạo thành chu trình khép kín nhờ bước phản hồi ở giai đoạn 6 quay trở lại giai đoạn 1. Cơ chế phản hồi này cho phép cập nhật danh mục tài sản hợp lệ, điều chỉnh câu hỏi điều tra và loại bỏ dần các nguồn dữ liệu phát sinh nhiều cảnh báo giả trong các chu kỳ giám sát kế tiếp.

Để cụ thể hóa yêu cầu vận hành ở mức phương pháp luận chung cho từng giai đoạn, Bảng 1.2 khái quát đầu vào, đầu ra bắt buộc, nhóm công cụ hỗ trợ điển hình và các rủi ro cần kiểm soát xuyên suốt vòng đời:

**Bảng 1.2:** Đầu vào, đầu ra, công cụ và rủi ro qua 6 giai đoạn vòng đời OSINT.

| Giai đoạn | Đầu vào chính | Đầu ra bắt buộc | Nhóm công cụ và kỹ thuật hỗ trợ | Rủi ro cần kiểm soát |
| :--- | :--- | :--- | :--- | :--- |
| 1. Lập kế hoạch và định hướng | Yêu cầu điều tra, câu hỏi tình báo, bối cảnh mục tiêu... | Văn bản ROE, phạm vi tài sản được phép, kế hoạch triển khai... | Biểu mẫu xác định phạm vi, bảng kiểm pháp lý trước phiên, tài liệu phân rã mục tiêu... | Lệch phạm vi phê duyệt, thiếu căn cứ pháp lý, xác định sai trọng tâm... |
| 2. Thu thập dữ liệu | Hạt giống dữ liệu ban đầu như tên miền, địa chỉ IP, email, tên người dùng... | Dữ liệu thô nguyên bản, nhật ký thực thi, mã băm kiểm chứng toàn vẹn... | Công cụ liệt kê tên miền phụ, truy vấn DNS, rà soát kho mã nguồn và trích xuất siêu dữ liệu (như Subfinder, Amass, Gitleaks, ExifTool...) | Sai lệch mốc thời gian, mất tính toàn vẹn dữ liệu gốc, vượt giới hạn API hoặc lộ danh tính người thu thập... |
| 3. Xử lý và chuẩn hóa | Tập tệp thô đa định dạng (văn bản có cấu trúc, bảng biểu, nhật ký hệ thống...) | Tập bản ghi chuẩn hóa cấu trúc, đã lọc theo phạm vi và gộp trùng lặp... | Công cụ phân tích cú pháp dữ liệu, kịch bản tiền xử lý và chuẩn hóa thực thể (như jq, bộ chuẩn hóa dữ liệu...) | Thất lạc nguồn gốc phát hiện, sai lệch kiểu dữ liệu khi chuyển đổi, bỏ sót bản ghi lỗi... |
| 4. Phân tích và liên kết | Tập thực thể đã chuẩn hóa kết hợp bằng chứng thô đối chiếu... | Đồ thị liên kết thực thể, ma trận đánh giá độ tin cậy nguồn và thông tin... | Nền tảng trực quan hóa đồ thị, khung chấm điểm độ tin cậy, xác minh chéo thủ công (như Maltego CE, mô hình Admiralty Code...) | Nhầm lẫn tín hiệu giả là sự thật, thiên kiến xác nhận, suy diễn vượt quá dữ liệu hiện có... |
| 5. Phổ biến báo cáo | Nhận định kỹ thuật đã thẩm định và bằng chứng đi kèm... | Báo cáo phân tích, dòng thời gian sự kiện, khuyến nghị khắc phục... | Hệ thống mẫu báo cáo chuẩn, công cụ che thông tin nhạy cảm, trình xuất tài liệu (HTML, PDF, JSON...) | Để lộ thông tin nhạy cảm chưa che chắn, trình bày thiếu định lượng gây khó triển khai ứng phó... |
| 6. Phản hồi và đánh giá | Kết quả xử lý thực tế và ý kiến phản hồi từ đơn vị tiếp nhận... | Bảng chỉ số đo lường hiệu quả, danh mục cải tiến cho chu kỳ kế tiếp... | Hệ thống chỉ số KPI, nhật ký theo dõi đóng cảnh báo, rà soát quy trình định kỳ... | Không cập nhật tập tài sản gốc dẫn tới lặp lại cảnh báo giả ở chu kỳ sau... |

Điểm mấu chốt rút ra từ Bảng 1.2 là sự phân tách rành mạch giữa khâu thu thập nguyên bản ở giai đoạn 2 và khâu xử lý, phân tích ở giai đoạn 3 và 4. Việc giữ nguyên vẹn bản ghi thô kèm dấu thời gian và mã băm SHA-256 cho phép kiểm toán lại toàn bộ quá trình suy luận bất cứ lúc nào mà không cần lặp lại truy vấn lên hạ tầng bên ngoài.

## 1.3. Khuôn khổ pháp lý và nguyên tắc đạo đức

### 1.3.1. Các văn bản pháp lý chi phối tại Việt Nam và quốc tế

Hoạt động thu thập thông tin nguồn mở hợp pháp phải xác định rõ ranh giới giữa việc đọc dữ liệu công khai với hành vi xâm nhập trái phép hoặc xử lý dữ liệu cá nhân không có căn cứ pháp lý. Đề tài đối chiếu trực tiếp bốn khung quy định pháp luật hiện hành để thiết lập hàng rào kiểm soát thực nghiệm.

Trước hết, Luật An ninh mạng số 24/2018/QH14 (Quốc hội Việt Nam, 2018) nghiêm cấm hành vi chiếm đoạt, gây gián đoạn, tấn công hệ thống thông tin hoặc thu thập thông tin trái phép gây phương hại đến an ninh quốc gia, trật tự xã hội và quyền lợi hợp pháp của tổ chức, cá nhân. Từ quy định này, mọi công cụ quét xâm lấn gây tải hệ thống hoặc dò mật khẩu như `nmap` ở chế độ quét xâm nhập, `hydra` và `sqlmap` bị loại bỏ khỏi phạm vi thực nghiệm trên các mục tiêu ngoài quyền sở hữu của nhóm.

Tiếp theo, Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân (Chính phủ Việt Nam, 2023) đặt ra nguyên tắc chặt chẽ đối với việc xử lý dữ liệu cá nhân cơ bản và nhạy cảm, đòi hỏi sự đồng ý của chủ thể dữ liệu, giới hạn mục đích thu thập và áp dụng biện pháp bảo vệ lưu trữ. Để tuân thủ quy định này, nhóm chỉ sử dụng dữ liệu giả lập do chính nhóm khởi tạo và che chắn toàn bộ thông tin định danh thật trong mọi ảnh chụp màn hình cũng như tệp bằng chứng lưu trữ.

Bên cạnh đó, Điều 288 Bộ luật Hình sự năm 2015, được sửa đổi và bổ sung năm 2017 (Quốc hội Việt Nam, 2015), quy định trách nhiệm hình sự đối với tội đưa hoặc sử dụng trái phép thông tin mạng máy tính, mạng viễn thông. Điều luật này tạo thành ràng buộc tuyệt đối về việc không phát tán dữ liệu rò rỉ thu thập được và không truy cập trái phép vào kho dữ liệu đóng hoặc ngoài phạm vi cho phép.

Cuối cùng, khi truy vấn các cơ sở dữ liệu cộng đồng đặt máy chủ tại nước ngoài như crt.sh, urlscan.io hoặc OpenPhish, nhóm đối chiếu thêm Quy định bảo vệ dữ liệu chung (GDPR) của Liên minh châu Âu (European Parliament, 2016) và Đạo luật Quyền riêng tư Người tiêu dùng California (Hoa Kỳ). Mọi truy vấn chỉ dừng ở thông tin kỹ thuật phục vụ phân tích mối đe dọa theo nguyên tắc tối thiểu hóa dữ liệu và tôn trọng quyền riêng tư xuyên biên giới.

### 1.3.2. Nguyên tắc đạo đức và quy tắc tác nghiệp

Xuyên suốt quá trình nghiên cứu và kiểm chứng thực nghiệm, nhóm áp dụng nhất quán ba nguyên tắc đạo đức gắn với kiểm soát kỹ thuật. Nguyên tắc thứ nhất là phê duyệt phạm vi trước tác nghiệp: mỗi nghiên cứu tình huống đều phải lập Quy tắc tác nghiệp (ROE) xác định rõ tài sản được phép, ngưỡng dừng khẩn cấp và phải được giảng viên hướng dẫn thông qua trước khi thực thi câu lệnh đầu tiên. Nguyên tắc thứ hai là tối thiểu hóa dữ liệu, nghĩa là chỉ trích xuất những trường thông tin thực sự cần thiết cho câu hỏi nghiên cứu, tránh tải hàng loạt dữ liệu dư thừa. Nguyên tắc thứ ba là không gây hại cho hệ thống công cộng: nhóm tuân thủ nghiêm giới hạn tần suất truy vấn API như giữ dưới 4 yêu cầu/phút đối với dịch vụ VirusTotal, tuyệt đối không thử đăng nhập vào tài khoản ngoài phòng lab và thực hiện che 05 nhóm thông tin nhạy cảm trước khi lưu kết quả vào thư mục `data/`.

## 1.4. Mô hình an toàn tác nghiệp OPSEC

### 1.4.1. Nguy cơ footprinting ngược

Trong quá trình điều tra, nếu người thực hiện gửi truy vấn trực tiếp từ máy tính cá nhân hoặc trình duyệt sử dụng hằng ngày, máy chủ đích và các nền tảng trung gian có thể ghi lại địa chỉ IP thật, chuỗi nhận diện trình duyệt User-Agent, múi giờ hệ điều hành, cookie phiên cũ hoặc dấu vân tay thiết bị. Hiện tượng mục tiêu bị điều tra nhận diện ngược lại nguồn phát sinh truy vấn được gọi là footprinting ngược. Ngoài nguy cơ lộ danh tính, việc mở trực tiếp liên kết nghi ngờ lừa đảo hoặc tệp tài liệu công khai chưa kiểm chứng trên máy chủ vật lý còn tiềm ẩn rủi ro lây nhiễm mã độc ngược sang hệ thống cá nhân.

### 1.4.2. Quy trình 5 bước OPSEC áp dụng trong đề tài

Nhằm giảm thiểu rủi ro lộ lọt thông tin và nhiễm chéo, mô hình an toàn tác nghiệp (OPSEC) gồm năm bước được chuẩn hóa vào quy trình vận hành phòng lab của đề tài:

1. Bước nhận diện thông tin nhạy cảm cần bảo vệ tập trung vào địa chỉ IP thật của máy chủ vật lý, thư điện tử cá nhân, tài khoản thanh toán đăng ký tên miền thử nghiệm, khóa API bí mật và đường dẫn thư mục chứa tên người dùng hệ thống.
2. Bước phân tích mối đe dọa xác định các điểm có khả năng lưu giữ dấu vết truy vấn như nhật ký truy cập máy chủ web đích, máy chủ phân giải DNS, dịch vụ đếm lượt truy cập trên nền tảng chia sẻ tệp và trang web lừa đảo nhúng mã khai thác trình duyệt.
3. Bước phân tích lỗ hổng tác nghiệp rà soát các kênh rò rỉ phổ biến gồm rò rỉ WebRTC làm lộ địa chỉ IP nội bộ trên trình duyệt, rò rỉ truy vấn DNS ra ngoài đường hầm VPN, nhiễm chéo cookie giữa các kịch bản và quên vô hiệu hóa tính năng chia sẻ bộ nhớ tạm giữa máy ảo với máy chủ vật lý.
4. Bước đánh giá rủi ro phân tầng mức độ nghiêm trọng, trong đó xếp mức rủi ro cao nhất cho hành vi vượt phạm vi pháp lý hoặc lộ danh tính thật cùng khóa API, mức trung bình cho rủi ro nhiễm tệp mẫu và mức thấp cho tình huống gián đoạn tạm thời kết nối mạng Tor.
5. Bước áp dụng biện pháp bảo vệ triển khai kiến trúc mạng ẩn danh hai tầng gồm Proton VPN kèm cơ chế ngắt kết nối khẩn cấp (Kill Switch) kết hợp Whonix Gateway, cô lập máy trạm Kali Linux trong mạng nội bộ biệt lập, tách phiên duyệt web bằng Firefox Multi-Account Containers kèm tắt WebRTC và khôi phục trạng thái máy ảo sạch sau mỗi phiên thực nghiệm.

## 1.5. Tổng quan các nghiên cứu và công cụ liên quan

### 1.5.1. Các công trình học thuật và tài liệu phương pháp luận

Trong dòng chảy nghiên cứu học thuật về tình báo nguồn mở, bài báo tổng quan của Pastor-Galindo và cộng sự (2020) đã hệ thống hóa toàn diện vòng đời khai thác dữ liệu công khai và chỉ ra sự chuyển dịch tất yếu từ thu thập thủ công sang tự động hóa OSINT nhằm đối phó với tốc độ tăng trưởng dữ liệu lớn trên Internet. Công trình này phân tích sâu các thách thức về độ tin cậy nguồn tin, sự quá tải cảnh báo và rào cản pháp lý về quyền riêng tư; tuy nhiên, nghiên cứu dừng ở khảo sát định hướng vĩ mô mà chưa đề xuất một kiến trúc phòng lab thực nghiệm hay bộ quy chuẩn lưu trữ bằng chứng chi tiết.

Ở góc độ xây dựng hệ thống xử lý thông minh, mô hình PURE do Azevedo và cộng sự (2019) đề xuất chứng minh hiệu quả của việc tự động thu thập, làm giàu, phân cụm và tương quan dữ liệu OSINT từ nhiều nguồn cấp chỉ báo mối đe dọa nhằm nâng cao chất lượng tình báo đầu ra và giảm dữ liệu trùng lặp. Dù vậy, PURE tập trung chủ yếu vào luồng chỉ báo xâm nhập mạng quy mô lớn, chưa giải quyết bài toán kiểm soát phạm vi mục tiêu hợp pháp ngay tại cửa vào, chưa áp dụng cơ chế chấm điểm độ tin cậy nguồn và thông tin cho từng phát hiện rời rạc và chưa hướng đến bài toán trinh sát bề mặt tấn công hay điều tra rò rỉ dữ liệu nội bộ.

Về mặt chuẩn mực thực hành và phương pháp luận, sổ tay tình báo nguồn mở của NATO (2001) đặt nền móng chuẩn mực cho chu trình 6 giai đoạn và hệ thống phân loại độ tin cậy nguồn -- nội dung, nhưng được thiết kế cho bối cảnh tác nghiệp quân sự và tình báo chiến lược chứ không đi sâu vào kỹ thuật dòng lệnh an ninh mạng hiện đại. Khung đào tạo SEC487 của SANS Institute cùng các giáo trình thực hành chuyên sâu của Michael Bazzell (2023), Hassan và Hijazi (2018) và danh mục công cụ cộng đồng của Bellingcat cung cấp hệ thống kỹ thuật thu thập hết sức phong phú từ hạ tầng tên miền, siêu dữ liệu đến dựng máy ảo ẩn danh. Hạn chế chung của nhóm tài liệu thực hành này là trình bày thao tác từng công cụ một cách rời rạc theo bối cảnh pháp lý Âu -- Mỹ, thiếu gắn kết với quy định pháp luật tại Việt Nam và thiếu cơ chế tổng hợp tự động kèm bảo toàn bằng chứng thô bằng hàm băm mật mã.

### 1.5.2. Các nền tảng và công cụ điều phối hiện có

Ở nhóm giải pháp sẵn có phục vụ thu thập và quản lý bề mặt tấn công, có thể chia thành hai phân khúc là nền tảng thương mại và công cụ mã nguồn mở hoặc cộng đồng. Cortex Xpanse (Palo Alto Networks) là đại diện tiêu biểu ở phân khúc thương mại cho bài toán quản lý bề mặt tấn công bên ngoài (EASM), cung cấp khả năng quét liên tục trên quy mô toàn cầu và phát hiện sớm tài sản phơi nhiễm. Tuy nhiên, chi phí bản quyền cao và kiến trúc vận hành dạng hộp đen khép kín khiến giải pháp này khó tiếp cận đối với môi trường học thuật, sinh viên cũng như nhiều doanh nghiệp vừa và nhỏ muốn tự chủ quy trình kiểm chứng từng bước thu thập.

Ở phân khúc công cụ hỗ trợ phân tích trực quan, Maltego phiên bản cơ bản (Community Edition) nổi bật nhờ giao diện đồ thị liên kết thực thể và cơ chế phân tích liên kết trực tiếp thông qua các bộ chuyển đổi dữ liệu. Mặc dù vậy, phiên bản miễn phí giới hạn chặt số lượng thực thể trả về trên mỗi truy vấn, nhiều bộ chuyển đổi chuyên sâu phụ thuộc khóa API thương mại và công cụ không thuận tiện cho việc chạy lịch trình thu thập dòng lệnh hàng loạt kèm theo dõi biến động theo chu kỳ thời gian.

Với hướng tự động hóa hoàn toàn bằng mã nguồn mở, SpiderFoot (Micallef) tích hợp hàng trăm mô-đun thu thập từ bản ghi tên miền, địa chỉ IP đến thư điện tử và kho rò rỉ, trong khi Recon-ng cung cấp bộ khung trinh sát web dạng mô-đun quen thuộc với giao diện dòng lệnh tương tác và lưu trữ kết quả theo không gian làm việc. Nhược điểm thực tế của SpiderFoot là dễ phát sinh lượng lớn cảnh báo nhiễu khi kích hoạt mặc định nhiều mô-đun cùng lúc, đồng thời đóng gói dữ liệu trong cơ sở dữ liệu nội bộ riêng thay vì lưu tách biệt tệp bằng chứng thô kèm mã băm SHA-256 theo chuẩn kiểm chứng số. Đối với Recon-ng, quy trình thao tác vẫn phụ thuộc lớn vào tương tác dòng lệnh thủ công, nhiều mô-đun cộng đồng bị gián đoạn do thay đổi API dịch vụ thứ ba và công cụ thiếu giao diện web trực quan hỗ trợ theo dõi chênh lệch tài sản giữa hai thời điểm quét.

### 1.5.3. Tổng hợp đối chiếu và khoảng trống nghiên cứu

Để làm rõ vị trí và đóng góp riêng của đề tài trước bối cảnh nghiên cứu và công cụ hiện hữu, Bảng 1.3 đối chiếu sáu nhóm công trình, nền tảng tiêu biểu với hướng giải quyết mà đề tài triển khai:

**Bảng 1.3:** Đối chiếu các nghiên cứu, nền tảng hiện hữu với hướng giải quyết của đề tài.

| Công trình / Nền tảng | Tự động hóa và tích hợp | Gắn pháp lý Việt Nam và ROE | Bảo toàn SHA-256 và Admiralty Code | Chi phí, tính mở và khả năng tùy biến |
| :--- | :--- | :--- | :--- | :--- |
| Pastor-Galindo và cộng sự (2020); mô hình PURE (Azevedo và cộng sự, 2019) | Tập trung phân tích xu hướng hoặc phân cụm chỉ báo IoC | Chưa gắn với pháp luật Việt Nam và kiểm soát mục tiêu | Chưa chuẩn hóa gói bằng chứng SHA-256 và bảng điểm Admiralty | Công trình học thuật, chưa đóng gói công cụ thực hành sẵn |
| Tài liệu chuẩn và thực hành (NATO, SANS SEC487, Bazzell, Hassan & Hijazi) | Hướng dẫn thao tác từng công cụ rời rạc là chủ yếu | Theo khung pháp lý phương Tây, chưa gắn luật Việt Nam | Có lý thuyết Admiralty (NATO) nhưng thiếu tự động hóa SHA-256 | Tài liệu chuẩn mực nhưng người dùng phải tự ghép quy trình |
| Cortex Xpanse (Palo Alto Networks) | Tự động hóa EASM toàn diện ở quy mô lớn | Quy trình thương mại chuẩn hóa, thiếu mẫu ROE nội địa | Lưu nhật ký nội bộ doanh nghiệp, không theo cấu trúc hộp chứng cứ mở | Thương mại chi phí cao, vận hành hộp đen khó tùy biến |
| Maltego CE | Mạnh về đồ thị trực quan, hạn chế tự động hóa hàng loạt | Phụ thuộc thao tác kiểm soát thủ công của người dùng | Hỗ trợ phân tích liên kết, không tự động băm SHA-256 hoặc chấm điểm | Bản miễn phí giới hạn thực thể, phụ thuộc khóa API trả phí |
| SpiderFoot | Tự động chạy hàng trăm mô-đun nhưng dễ sinh nhiễu | Thiếu cơ chế chặn phạm vi tự động theo từng loại mục tiêu | Lưu vào cơ sở dữ liệu nội bộ, thiếu gói bằng chứng thô và Admiralty | Mã nguồn mở miễn phí, tùy biến chuẩn báo cáo còn hạn chế |
| Recon-ng | Khung mô-đun Python chạy dòng lệnh tương tác | Thiếu bộ kiểm soát ROE trước lệnh theo loại dữ liệu | Lưu dữ liệu quan hệ cơ bản, thiếu SHA-256 và chấm điểm tin cậy | Mã nguồn mở miễn phí, nhiều mô-đun phụ thuộc API cũ |
| Hướng giải quyết của đề tài | Công cụ điều phối nhẹ gồm FastAPI, SQLite và 10 bộ chuyển đổi ổn định | Tích hợp kiểm soát ROE trực tiếp và tuân thủ Luật An ninh mạng, Nghị định 13 | Lưu bằng chứng thô, đồng bộ UTC, tính SHA-256 và chấm điểm Admiralty | Mã nguồn mở hoàn toàn, chi phí bằng không, dễ triển khai trên máy ảo Kali |

Từ phân tích đối chiếu tại Bảng 1.3, có thể rút ra ba khoảng trống nghiên cứu thực tiễn mà đề tài tập trung giải quyết. Thứ nhất là sự thiếu hụt một quy trình tác nghiệp OSINT khép kín được thiết kế tương thích trực tiếp với Luật An ninh mạng năm 2018, Nghị định 13/2023/NĐ-CP và Điều 288 Bộ luật Hình sự Việt Nam, đi kèm kiểm soát phạm vi mục tiêu tự động ngay ở tầng phần mềm trước khi chạy lệnh. Thứ hai là sự tách rời giữa khâu thu thập dữ liệu thô với cơ chế bảo toàn tính toàn vẹn chuỗi chứng cứ (lưu trữ nguyên bản, đồng bộ giờ UTC, gắn mã băm SHA-256) và chuẩn hóa đánh giá độ tin cậy theo mô hình Admiralty Code. Thứ ba là khoảng trống về một kiến trúc điều phối trung gian gọn nhẹ, miễn phí và minh bạch mã nguồn dành cho bài toán học thuật lẫn doanh nghiệp quy mô vừa.

Kế thừa các nghiên cứu và thực tiễn công cụ kể trên, đề tài thiết kế một quy trình thực hành gắn trực tiếp với khuôn khổ pháp lý Việt Nam, tiến hành khảo sát và phân loại 44 công cụ mã nguồn mở theo 9 nhóm, đánh giá định lượng 15 công cụ trọng tâm và tích hợp 10 công cụ ổn định vào công cụ điều phối hỗ trợ xây dựng trên nền FastAPI, cơ sở dữ liệu SQLite và 10 bộ chuyển đổi lệnh, bảo đảm truy vết bằng chứng bằng mã băm SHA-256, chấm điểm độ tin cậy theo Admiralty Code và đo lường hiệu quả vận hành qua bộ chỉ số KPI.
