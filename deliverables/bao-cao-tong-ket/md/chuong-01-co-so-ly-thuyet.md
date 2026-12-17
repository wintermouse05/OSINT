# Chương 1: Cơ sở lý thuyết và tổng quan nghiên cứu

## 1.1. Tổng quan về tình báo nguồn mở (OSINT)

### 1.1.1. Khái niệm và tiến trình chuyển hóa tri thức

Theo sổ tay của Tổ chức Hiệp ước Bắc Đại Tây Dương (NATO) [nato2001], tình báo nguồn mở (OSINT) là tri thức tình báo được hình thành từ những thông tin sẵn có công khai, được thu thập, khai thác và phổ biến kịp thời nhằm đáp ứng một yêu cầu nghiệp vụ cụ thể. Định nghĩa này đặt ra hai điều kiện nền tảng: nguồn dữ liệu đầu vào phải công khai hợp pháp, và dữ liệu thô chỉ trở thành tình báo khi đã trải qua quá trình lọc nhiễu, đối chiếu chéo và kiểm chứng độ tin cậy.

Trong thực hành an ninh mạng, dữ liệu nguồn mở được chuyển hóa qua ba cấp độ kế tiếp nhau:

1. **Thông tin nguồn mở (`OSIF`):** Dữ liệu thô chưa qua sàng lọc như bản ghi DNS, tệp PDF hoặc nhật ký minh bạch chứng chỉ số.
2. **Dữ liệu nguồn mở đã chọn lọc (`OSINF`):** Tập bản ghi đã được thu hẹp theo tên miền, dải địa chỉ IP, định danh tài khoản hoặc khung thời gian cụ thể.
3. **Tình báo nguồn mở (`OSINT`):** Tri thức đã được xác minh tính xác thực, loại trừ cảnh báo giả và liên kết chặt chẽ để trả lời một câu hỏi điều tra hoặc phục vụ quyết định phòng thủ cụ thể.

### 1.1.2. Đối chiếu OSINT với các nhánh tình báo khác

Để định vị ranh giới kỹ thuật và phạm vi hợp pháp của đề tài, Bảng 1.1 đối chiếu OSINT với bốn nhánh tình báo truyền thống trong lĩnh vực an ninh thông tin.

**Bảng 1.1:** Đối chiếu OSINT với các nhánh tình báo truyền thống.

| Nhánh tình báo | Nguồn thu thập chính | Phương thức tiếp cận | Rào cản pháp lý và chi phí | Vai trò trong an ninh mạng |
| :--- | :--- | :--- | :--- | :--- |
| Tình báo nguồn mở (`OSINT`) | Web công khai, DNS, nhật ký chứng chỉ, kho mã nguồn | Thu thập thụ động hoặc bán chủ động hợp pháp | Thấp nếu tuân thủ ROE và luật bảo vệ dữ liệu | Trinh sát bề mặt tấn công, phát hiện rò rỉ, giám sát thương hiệu |
| Tình báo con người (`HUMINT`) | Con người, phỏng vấn, nguồn tin nội bộ | Tương tác trực tiếp hoặc kỹ nghệ xã hội | Cao, phụ thuộc chặt vào thẩm quyền điều tra | Thu thập thông tin nội bộ không có trên mạng công khai |
| Tình báo tín hiệu (`SIGINT`) | Tín hiệu điện tử, lưu lượng mạng | Giám sát gói tin, giải mã và phân tích giao thức | Rất cao, chỉ áp dụng trên hạ tầng quản trị | Phát hiện xâm nhập mạng, phân tích lưu lượng mã độc |
| Tình báo địa lý (`GEOINT`) | Ảnh vệ tinh, bản đồ, tọa độ không gian | Phân tích ảnh viễn thám và đối chiếu địa hình | Trung bình đến cao | Xác minh vị trí địa lý của hạ tầng vật lý |
| Tình báo hình ảnh (`IMINT`) | Hình ảnh, video số công khai | Tìm kiếm ảnh đảo ngược, trích xuất siêu dữ liệu EXIF | Trung bình, cần lưu ý quyền riêng tư | Đối chiếu nhân vật, xác minh nguồn gốc và thời điểm chụp |

Qua Bảng 1.1, OSINT sở hữu rào cản pháp lý và chi phí vận hành thấp nhất nhờ dựa hoàn toàn trên nguồn dữ liệu công khai, cho phép triển khai thường xuyên trong giám sát doanh nghiệp lẫn thực nghiệm học thuật. Tuy nhiên, đặc thù mở khiến dữ liệu dễ bị nhiễu hoặc lỗi thời, đòi hỏi quy trình kiểm chứng chéo trước khi kết luận.

### 1.1.3. Phân loại nguồn dữ liệu OSINT theo phạm vi đề tài

Trong phạm vi kiểm thử phòng thủ hợp pháp, đề tài phân loại và tiếp cận sáu nhóm nguồn dữ liệu chính:

1. **Không gian Internet công khai:** Trang thông tin tổ chức, tài liệu kỹ thuật, diễn đàn và kho lưu trữ mã nguồn mở như GitHub, Pastebin.
2. **Hạ tầng mạng công khai:** Bản ghi DNS, dữ liệu đăng ký tên miền WHOIS, nhật ký minh bạch chứng chỉ số trên `crt.sh` và chỉ mục cổng dịch vụ trên Shodan, Censys.
3. **Tài liệu chứa siêu dữ liệu nhúng:** Tệp PDF, tài liệu văn phòng và hình ảnh số lưu giữ thông tin tác giả, phần mềm biên soạn hoặc tọa độ địa lý.
4. **Cơ sở dữ liệu mối đe dọa cộng đồng:** Nguồn cấp đường dẫn lừa đảo như OpenPhish, PhishTank và nền tảng tra cứu mẫu như VirusTotal, `urlscan.io`.
5. **Định danh kỹ thuật công khai:** Tên người dùng và hộp thư điện tử xuất hiện trong lịch sử ghi nhận mã nguồn hoặc hồ sơ nền tảng trực tuyến.
6. **Không gian web ẩn (`Deep Web` và `Dark Web`):** Chỉ khảo sát ở mức lý thuyết các công cụ chỉ mục như Ahmia, tuyệt đối không tương tác giao dịch hay truy cập nội dung vi phạm pháp luật.

### 1.1.4. Vòng đời chiến dịch OSINT theo NATO

Mọi chiến dịch thu thập và phân tích trong đề tài tuân theo vòng đời tình báo 6 giai đoạn của NATO [nato2001], được minh họa tại Hình 1.1, nhằm bảo đảm tính lặp lại và khả năng truy vết trực tiếp từ kết luận về bằng chứng gốc.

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

Mô hình trên Hình 1.1 vận hành theo chu trình khép kín nhờ nhánh phản hồi từ giai đoạn 6 quay trở lại giai đoạn 1. Cơ chế phản hồi này giúp cập nhật tập tài sản hợp lệ, điều chỉnh câu hỏi điều tra và loại bỏ dần các nguồn phát sinh nhiều cảnh báo giả trong các chu kỳ giám sát tiếp theo. Bảng 1.2 khái quát đầu vào, đầu ra bắt buộc, công cụ hỗ trợ và rủi ro cần kiểm soát cho từng giai đoạn.

**Bảng 1.2:** Đầu vào, đầu ra và kiểm soát rủi ro trong vòng đời OSINT.

| Giai đoạn | Đầu vào chính | Đầu ra bắt buộc | Nhóm công cụ và kỹ thuật hỗ trợ | Rủi ro cần kiểm soát |
| :--- | :--- | :--- | :--- | :--- |
| 1. Lập kế hoạch và định hướng | Yêu cầu điều tra, bối cảnh mục tiêu | Văn bản ROE, phạm vi tài sản, kế hoạch triển khai | Biểu mẫu phạm vi, bảng kiểm pháp lý, phân rã mục tiêu | Lệch phạm vi, thiếu căn cứ pháp lý, sai trọng tâm |
| 2. Thu thập dữ liệu | Hạt giống: tên miền, IP, email, tên người dùng | Dữ liệu thô nguyên bản, nhật ký thực thi, mã băm toàn vẹn | Liệt kê tên miền phụ, truy vấn DNS, rà mã nguồn, trích xuất siêu dữ liệu | Sai mốc thời gian, mất toàn vẹn dữ liệu, vượt giới hạn API, lộ danh tính |
| 3. Xử lý và chuẩn hóa | Tệp thô đa định dạng (`JSON`, `CSV`, nhật ký) | Bản ghi chuẩn hóa cấu trúc, lọc phạm vi và khử trùng lặp | Bộ phân tích cú pháp, kịch bản tiền xử lý (`jq`, bộ chuẩn hóa) | Thất lạc nguồn gốc, sai lệch kiểu dữ liệu, bỏ sót bản ghi lỗi |
| 4. Phân tích và liên kết | Thực thể đã chuẩn hóa và bằng chứng thô | Đồ thị liên kết thực thể, ma trận độ tin cậy | Trực quan hóa đồ thị, khung chấm điểm, xác minh chéo (`Admiralty Code`) | Nhầm cảnh báo giả là thật, thiên kiến xác nhận, suy diễn quá dữ liệu |
| 5. Phổ biến báo cáo | Nhận định đã thẩm định và bằng chứng | Báo cáo phân tích, dòng thời gian, khuyến nghị khắc phục | Mẫu báo cáo chuẩn, che thông tin nhạy cảm, trình xuất (`HTML`, `PDF`, `JSON`) | Lộ thông tin nhạy cảm, trình bày thiếu định lượng |
| 6. Phản hồi và đánh giá | Kết quả xử lý thực tế từ đơn vị tiếp nhận | Chỉ số KPI, danh mục cải tiến cho chu kỳ sau | Hệ thống KPI, nhật ký đóng cảnh báo, rà soát định kỳ | Không cập nhật tài sản gốc gây lặp lại cảnh báo giả |

Điểm cốt lõi của Bảng 1.2 là tách bạch khâu thu thập nguyên bản ở giai đoạn 2 khỏi khâu xử lý, phân tích ở giai đoạn 3 và 4. Việc lưu giữ nguyên vẹn bản ghi thô kèm dấu thời gian chuẩn `UTC` và mã băm `SHA-256` cho phép kiểm toán lại toàn bộ suy luận mà không cần truy vấn lặp lại lên hạ tầng bên ngoài.

## 1.2. Cơ sở lý thuyết về công cụ và kỹ thuật thu thập nguồn mở

### 1.2.1. Khái niệm và phân loại công cụ OSINT

Công cụ OSINT là các phần mềm dòng lệnh (`CLI`), giao diện lập trình ứng dụng (`API`), ứng dụng web hoặc tập hợp toán tử tìm kiếm được thiết kế để tự động hóa hoặc hỗ trợ thu thập, trích xuất và đối chiếu dữ liệu công khai từ nhiều nguồn rời rạc. Về mặt kỹ thuật, các công cụ thu thập thông tin nguồn mở được phân chia thành ba phương thức tiếp cận dựa trên mức độ tương tác với hạ tầng mục tiêu, như tổng hợp tại Bảng 1.3.

**Bảng 1.3:** Phân loại phương thức thu thập của công cụ OSINT theo mức độ tương tác.

| Phương thức thu thập | Cơ chế tương tác mạng | Dấu vết trên hạ tầng đích | Công cụ tiêu biểu | Phạm vi áp dụng trong đề tài |
| :--- | :--- | :--- | :--- | :--- |
| Thu thập thụ động | Chỉ truy vấn dữ liệu đã lập chỉ mục trên bên thứ ba hoặc kho lưu trữ công khai | Không gửi gói tin trực tiếp tới máy chủ đích | `subfinder`, `amass -passive`, `crt.sh`, `shodan`, `gitleaks` | Áp dụng mặc định cho mọi mục tiêu hợp pháp |
| Thu thập bán chủ động có kiểm soát | Gửi truy vấn HTTP/DNS đơn giản đúng chuẩn giao thức với tần suất thấp | Có lưu địa chỉ IP nguồn thoát và `User-Agent` trên nhật ký web | `httpx-toolkit`, `curl`, `dig`, `onionscan` | Chỉ chạy trên hạ tầng tự sở hữu trong phòng lab |
| Quét chủ động xâm nhập | Gửi gói tin thăm dò cổng hàng loạt, kiểm tra lỗ hổng hoặc vét cạn xác thực | Tạo tải lớn và kích hoạt cảnh báo tường lửa, IDS/IPS | `nmap`, `masscan`, `nuclei`, `hydra`, `sqlmap` | Loại trừ hoàn toàn khỏi phạm vi thực nghiệm |

Việc phân định ba mức độ tại Bảng 1.3 cho phép lựa chọn đúng công cụ theo từng bài toán. Ở phương diện giao thức vận hành, công cụ dạng `CLI` và `REST API` xuất dữ liệu có cấu trúc (`JSON`, `JSONL`, `CSV`) phù hợp để tích hợp vào đường ống tự động hóa, trong khi công cụ giao diện web và toán tử tìm kiếm phù hợp cho bước xác minh trực quan thủ công.

### 1.2.2. Nguyên lý các kỹ thuật thu thập thông tin nguồn mở cốt lõi

Hoạt động thu thập thông tin nguồn mở trong an ninh mạng dựa trên sáu nhóm kỹ thuật nền tảng gắn trực tiếp với từng lớp dữ liệu công khai:

1. **Liệt kê hạ tầng qua DNS và nhật ký minh bạch chứng chỉ (`Certificate Transparency`):** Kỹ thuật này khai thác hệ thống bản ghi phân giải tên miền (`A`, `AAAA`, `MX`, `TXT`, `CNAME`) kết hợp tra cứu nhật ký công khai của các tổ chức cấp phát chứng chỉ số như `crt.sh` [owasp]. Vì mọi chứng chỉ `SSL/TLS` hợp lệ đều phải công khai tên miền phụ trong trường `SAN` (`Subject Alternative Name`), nhà phân tích có thể phát hiện cả các tên miền phụ nội bộ lẫn tên miền phụ lịch sử đã ngừng hoạt động mà không cần dò quét trực tiếp máy chủ.
2. **Khai thác chỉ mục quét không gian mạng toàn cầu:** Thay vì tự quét cổng diện rộng, các công cụ như Shodan và Censys duy trì cảm biến thu thập biểu ngữ dịch vụ, chứng chỉ `TLS` và mã hệ tự trị (`ASN`) trên toàn bộ không gian IPv4 công khai. Kỹ thuật này giúp phát hiện cổng dịch vụ mở thừa hoặc cấu hình sai với độ trễ lập chỉ mục điển hình từ 24 đến 72 giờ [bazzell2023].
3. **Tìm kiếm nâng cao trên chỉ mục công cộng (`Google Dorking`):** Kỹ thuật phối hợp các toán tử lọc cú pháp của máy tìm kiếm thương mại như `site:`, `filetype:`, `inurl:`, `intitle:` và `ext:` nhằm định vị tệp cấu hình, thư mục sao lưu hoặc nhật ký lỗi bị lập chỉ mục ngoài ý muốn [bazzell2023, owasp].
4. **Trích xuất siêu dữ liệu tài liệu và hình ảnh (`Metadata` và `EXIF`):** Các tệp văn bản (`PDF`, `DOCX`) và hình ảnh kỹ thuật số thường nhúng sẵn siêu dữ liệu mô tả tên tác giả, phần mềm tạo tệp, múi giờ chỉnh sửa và tọa độ định vị toàn cầu (`GPS`). Phân tích trường nhúng này giúp suy luận quy ước đặt tên tài khoản nội bộ hoặc xác minh nguồn gốc tệp trước khi công bố.
5. **Quét rò rỉ bí mật mã nguồn và đối chiếu ẩn danh (`Regex`, `Entropy` và `k-anonymity`):** Khi kiểm toán kho lưu trữ Git công khai, công cụ quét tĩnh kết hợp đối chiếu mẫu biểu thức chính quy đặc trưng cho khóa API với độ đo bất định thông tin **Shannon Entropy** để phát hiện chuỗi khóa có độ ngẫu nhiên cao nằm sâu trong lịch sử commit. Đối với kiểm tra mật khẩu bị xâm phạm, giao thức **k-anonymity** chỉ gửi 5 ký tự đầu của mã băm `SHA-1` lên máy chủ đối chiếu và so khớp phần đuôi còn lại tại máy cục bộ, bảo đảm không làm lộ chuỗi mật khẩu gốc.
6. **Phát hiện giả mạo thương hiệu (`Typosquatting` và `Homoglyph`):** Kỹ thuật tạo tập biến thể tên miền bằng các phép biến đổi ký tự gõ nhầm, thêm hậu tố hoặc thay thế ký tự tương đồng thị giác (như `1` thay cho `l`, `0` thay cho `o`, `rn` thay cho `m`), sau đó đối chiếu với nhật ký chứng chỉ mới cấp và nguồn cấp dữ liệu lừa đảo cộng đồng để cảnh báo sớm chiến dịch giả mạo.

## 1.3. Cơ sở lý thuyết về phân tích thông tin, điều tra và phòng thủ

### 1.3.1. Nguyên lý phân tích liên kết (Pivot) và đánh giá độ tin cậy

Dữ liệu thô thu được từ các kỹ thuật trên thường rời rạc và chứa nhiều nhiễu. **Phân tích liên kết (`Pivot`)** là phương pháp sử dụng một thực thể đã xác minh làm điểm tựa (như địa chỉ email, tên người dùng, địa chỉ IP hoặc mã băm tệp) để mở rộng tìm kiếm sang các thực thể liên quan thuộc tầng định danh hoặc hạ tầng [nato2001, bazzell2023]. Về nguyên tắc khoa học, mọi đồ thị liên kết phải tách bạch rành mạch giữa cạnh quan sát đã có bằng chứng kiểm chứng với cạnh giả thuyết chưa đối chứng, tránh lỗi suy diễn bắc cầu khi trùng tên người dùng hoặc dùng chung địa chỉ IP mạng phân phối nội dung (`CDN`).

Để định lượng mức độ tin cậy của từng mảnh thông tin trước khi đưa vào kết luận, đề tài áp dụng mô hình **Admiralty Code** của NATO [nato2001]. Mô hình này đánh giá độc lập theo hai trục: thang độ tin cậy của nguồn thu thập từ mức `A` (hoàn toàn đáng tin cậy) đến `F` (không thể đánh giá), và thang độ xác thực của nội dung thông tin từ mức `1` (đã xác nhận bởi ít nhất hai nguồn độc lập) đến `6` (chưa thể đánh giá).

### 1.3.2. Điều tra số và bảo toàn chuỗi bằng chứng

Trong bối cảnh điều tra an ninh mạng, giá trị của một phát hiện OSINT phụ thuộc vào khả năng tái lập và kiểm chứng độc lập, tức nguyên tắc **chuỗi bảo quản bằng chứng (`Chain of Custody`)** [nist800115]. Do dữ liệu trên Internet thay đổi liên tục và có thể bị xóa bỏ sau khi công khai, quy trình điều tra chuẩn bắt buộc lưu giữ nguyên bản tệp đầu ra thô trước khi phân tích, đồng bộ toàn bộ nhật ký thực thi về một chuẩn thời gian duy nhất là **UTC** (theo định dạng ISO 8601) và tính ngay mã băm mật mã **SHA-256** để chứng minh dữ liệu không bị chỉnh sửa trong quá trình xử lý hậu kỳ.

### 1.3.3. Phòng thủ chủ động và quản lý bề mặt tấn công bên ngoài (EASM)

Ở chiều phòng thủ, các tổ chức vận dụng OSINT thông qua hai bài toán trọng tâm:

1. **Quản lý bề mặt tấn công bên ngoài (`EASM`):** Quá trình tự động hóa thu thập định kỳ toàn bộ tài sản hướng Internet của tổ chức (tên miền phụ, địa chỉ IP, cổng mở, chứng chỉ `SSL/TLS`, tệp tài liệu công khai) và đối chiếu biến động giữa hai chu kỳ thời gian (`T1` sang `T2`) để phát hiện sớm tài sản mới phơi lộ ngoài kiểm soát hoặc cấu hình bảo mật suy giảm.
2. **Tình báo mối đe dọa và giám sát thương hiệu:** Theo dõi liên tục các kho mã nguồn, diễn đàn dán văn bản và nhật ký chứng chỉ mới phát hành để phát hiện sớm khóa bí mật bị rò rỉ hoặc tên miền giả mạo đang chuẩn bị hạ tầng lừa đảo nhắm vào người dùng của tổ chức.

## 1.4. Khuôn khổ pháp lý, nguyên tắc đạo đức và mô hình OPSEC

### 1.4.1. Các văn bản pháp lý chi phối tại Việt Nam và quốc tế

Hoạt động OSINT hợp pháp phải phân định rõ ranh giới giữa việc đọc dữ liệu công khai với hành vi xâm nhập trái phép hoặc xử lý dữ liệu cá nhân không có căn cứ pháp lý. Đề tài đối chiếu trực tiếp bốn khung quy định hiện hành để thiết lập hàng rào kiểm soát thực nghiệm:

1. **Luật An ninh mạng số 24/2018/QH14** [luatanm2018]: Nghiêm cấm hành vi chiếm đoạt, gây gián đoạn hoặc thu thập thông tin trái phép gây phương hại đến hệ thống thông tin và quyền lợi hợp pháp của tổ chức, cá nhân. Do đó, mọi công cụ quét xâm lấn hoặc dò mật khẩu bị loại bỏ khỏi phạm vi thực nghiệm ngoài quyền sở hữu của nhóm.
2. **Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân** [nd132023]: Yêu cầu sự đồng ý của chủ thể dữ liệu, giới hạn mục đích thu thập và bảo vệ lưu trữ. Nhóm chỉ sử dụng dữ liệu giả lập tự khởi tạo và che chắn toàn bộ thông tin định danh thật trong mọi ảnh chụp màn hình và tệp bằng chứng.
3. **Điều 288 Bộ luật Hình sự năm 2015, sửa đổi và bổ sung năm 2017** [blhs2015]: Quy định trách nhiệm hình sự đối với tội đưa hoặc sử dụng trái phép thông tin mạng máy tính, mạng viễn thông, tạo ràng buộc tuyệt đối về việc không phát tán dữ liệu rò rỉ và không truy cập kho dữ liệu đóng.
4. **Quy định bảo vệ dữ liệu chung (`GDPR`)** [gdpr2016] và Đạo luật Quyền riêng tư Người tiêu dùng California: Áp dụng khi truy vấn các cơ sở dữ liệu đặt máy chủ tại nước ngoài, bảo đảm nguyên tắc tối thiểu hóa dữ liệu và chỉ trích xuất thông tin kỹ thuật phục vụ phân tích mối đe dọa.

### 1.4.2. Nguyên tắc đạo đức và quy tắc tác nghiệp (ROE)

Xuyên suốt quá trình thực nghiệm, nhóm áp dụng ba nguyên tắc đạo đức gắn với kiểm soát kỹ thuật: lập văn bản Quy tắc tác nghiệp (`ROE`) xác định rõ tài sản được phép và ngưỡng dừng khẩn cấp được giảng viên hướng dẫn phê duyệt trước khi chạy lệnh; chỉ trích xuất trường thông tin tối thiểu phục vụ câu hỏi nghiên cứu; và không gây tải cho hệ thống công cộng như giữ tần suất dưới 4 yêu cầu/phút đối với VirusTotal, tuyệt đối không thử đăng nhập vào tài khoản ngoài phòng lab.

### 1.4.3. Nguy cơ footprinting ngược và mô hình 5 bước OPSEC

Khi gửi truy vấn trực tiếp từ máy tính cá nhân, máy chủ đích có thể ghi nhận địa chỉ IP thật, chuỗi `User-Agent`, múi giờ, cookie phiên cũ hoặc dấu vân tay thiết bị, dẫn tới hiện tượng **footprinting ngược** làm lộ danh tính người điều tra. Ngoài ra, việc mở trực tiếp liên kết lừa đảo hoặc tệp tài liệu công khai chưa kiểm chứng trên máy vật lý còn tiềm ẩn rủi ro lây nhiễm mã độc.

Để phòng ngừa, mô hình an toàn tác nghiệp (`OPSEC`) gồm năm bước được chuẩn hóa vào quy trình vận hành phòng lab:

1. **Nhận diện thông tin nhạy cảm:** Bảo vệ IP thật của máy chủ vật lý, email cá nhân, tài khoản đăng ký tên miền thử nghiệm, khóa API bí mật và đường dẫn hệ thống chứa tên người dùng.
2. **Phân tích mối đe dọa:** Xác định các điểm lưu vết truy vấn gồm nhật ký máy chủ web đích, máy chủ DNS, dịch vụ đếm lượt truy cập và trang lừa đảo nhúng mã khai thác trình duyệt.
3. **Phân tích lỗ hổng tác nghiệp:** Rà soát rò rỉ WebRTC, rò rỉ truy vấn DNS ngoài đường hầm VPN, nhiễm chéo cookie giữa các kịch bản và tính năng chia sẻ bộ nhớ tạm giữa máy ảo với máy chủ vật lý.
4. **Đánh giá rủi ro:** Xếp mức rủi ro cao nhất cho hành vi vượt phạm vi pháp lý hoặc lộ danh tính, khóa API; mức trung bình cho nhiễm tệp mẫu; mức thấp cho gián đoạn tạm thời mạng Tor.
5. **Áp dụng biện pháp bảo vệ:** Triển khai mạng ẩn danh hai tầng gồm Proton VPN kèm Kill Switch và Whonix Gateway, cô lập máy trạm Kali Linux trong mạng nội bộ, tách phiên duyệt web bằng Firefox Multi-Account Containers kèm tắt WebRTC và khôi phục trạng thái máy ảo sạch sau mỗi phiên.

## 1.5. Tổng quan các nghiên cứu, nền tảng liên quan và khoảng trống nghiên cứu

### 1.5.1. Các công trình học thuật và tài liệu phương pháp luận

Ở bình diện học thuật, nghiên cứu tổng quan của Pastor-Galindo và cộng sự [pastor2020] đã hệ thống hóa vòng đời khai thác dữ liệu công khai và chỉ ra xu hướng tất yếu chuyển từ thu thập thủ công sang tự động hóa OSINT, đồng thời nêu bật các thách thức về độ tin cậy nguồn tin, quá tải cảnh báo và quyền riêng tư; tuy nhiên, công trình dừng ở khảo sát định hướng mà chưa đề xuất kiến trúc phòng lab hay quy chuẩn lưu trữ bằng chứng. Ở hướng xây dựng hệ thống, mô hình PURE của Azevedo và cộng sự [azevedo2019] chứng minh hiệu quả của việc tự động thu thập, làm giàu, phân cụm và tương quan dữ liệu OSINT nhằm giảm trùng lặp cảnh báo, nhưng chủ yếu phục vụ luồng chỉ báo xâm nhập quy mô lớn, chưa có cơ chế kiểm soát phạm vi mục tiêu hợp pháp ở đầu vào hay chấm điểm độ tin cậy cho từng phát hiện rời rạc.

Về tài liệu chuẩn mực và thực hành, sổ tay NATO [nato2001] đặt nền móng cho chu trình 6 giai đoạn và hệ thống phân loại độ tin cậy nguồn -- nội dung trong bối cảnh tình báo chiến lược. Khung đào tạo SANS SEC487 [sans487], các giáo trình của Michael Bazzell [bazzell2023], Hassan và Hijazi [hassan2018] cùng danh mục cộng đồng của Bellingcat [bellingcat] cung cấp hệ thống kỹ thuật dòng lệnh và dựng máy ảo ẩn danh phong phú, song trình bày rời rạc theo bối cảnh pháp lý Âu -- Mỹ, thiếu gắn kết với pháp luật Việt Nam và thiếu cơ chế tổng hợp tự động kèm bảo toàn bằng chứng bằng hàm băm mật mã.

### 1.5.2. Các nền tảng và công cụ điều phối hiện có

Ở phân khúc thương mại, Cortex Xpanse [xpanse] của Palo Alto Networks cung cấp khả năng quản lý bề mặt tấn công bên ngoài (`EASM`) liên tục ở quy mô toàn cầu, nhưng chi phí bản quyền cao và kiến trúc hộp đen khép kín khiến giải pháp này khó tiếp cận trong môi trường học thuật hoặc doanh nghiệp vừa và nhỏ. Ở nhóm công cụ phân tích trực quan, Maltego bản cơ bản (`Community Edition`) [maltego] mạnh về đồ thị liên kết thực thể, song giới hạn số thực thể mỗi truy vấn, phụ thuộc khóa API trả phí và khó chạy lịch trình dòng lệnh hàng loạt theo chu kỳ.

Với hướng tự động hóa mã nguồn mở, SpiderFoot [spiderfoot] tích hợp hàng trăm mô-đun thu thập nhưng dễ phát sinh nhiều cảnh báo nhiễu khi chạy mặc định và lưu dữ liệu trong cơ sở dữ liệu đóng riêng thay vì tách tệp bằng chứng thô kèm mã băm `SHA-256`. Trong khi đó, Recon-ng [reconng] cung cấp bộ khung mô-đun dòng lệnh theo không gian làm việc nhưng vẫn phụ thuộc lớn vào thao tác thủ công, nhiều mô-đun cộng đồng gián đoạn do thay đổi API và thiếu giao diện web theo dõi biến động tài sản giữa hai thời điểm quét.

### 1.5.3. Tổng hợp đối chiếu và khoảng trống nghiên cứu

Bảng 1.4 đối chiếu sáu nhóm công trình, nền tảng tiêu biểu với hướng giải quyết mà đề tài triển khai.

**Bảng 1.4:** Đối chiếu các công trình, nền tảng liên quan với hướng giải quyết của đề tài.

| Công trình / Nền tảng | Tự động hóa và tích hợp | Gắn pháp lý Việt Nam và ROE | Bảo toàn SHA-256 và Admiralty Code | Chi phí, tính mở và khả năng tùy biến |
| :--- | :--- | :--- | :--- | :--- |
| Pastor-Galindo và cộng sự [pastor2020]; PURE [azevedo2019] | Phân tích xu hướng hoặc phân cụm chỉ báo IoC | Chưa gắn luật Việt Nam và kiểm soát mục tiêu | Chưa chuẩn hóa gói SHA-256 và bảng điểm Admiralty | Công trình học thuật, chưa đóng gói công cụ sẵn |
| Tài liệu chuẩn và thực hành [nato2001, sans487, bazzell2023, hassan2018] | Hướng dẫn thao tác từng công cụ rời rạc | Theo khung pháp lý phương Tây | Có lý thuyết Admiralty nhưng thiếu tự động hóa SHA-256 | Chuẩn mực nhưng người dùng phải tự ghép quy trình |
| Cortex Xpanse [xpanse] | Tự động hóa EASM toàn diện quy mô lớn | Quy trình thương mại, thiếu mẫu ROE nội địa | Lưu nhật ký nội bộ, không mở cấu trúc hộp chứng cứ | Thương mại chi phí cao, hộp đen khó tùy biến |
| Maltego CE [maltego] | Mạnh về đồ thị trực quan, hạn chế chạy hàng loạt | Phụ thuộc kiểm soát thủ công | Hỗ trợ liên kết, không tự động băm hoặc chấm điểm | Bản miễn phí giới hạn thực thể và API |
| SpiderFoot [spiderfoot] | Chạy hàng trăm mô-đun nhưng dễ sinh nhiễu | Thiếu chặn phạm vi tự động theo loại mục tiêu | Lưu DB nội bộ, thiếu gói bằng chứng thô và Admiralty | Mã nguồn mở miễn phí, tùy biến báo cáo hạn chế |
| Recon-ng [reconng] | Khung mô-đun Python dòng lệnh tương tác | Thiếu kiểm soát ROE trước lệnh theo loại dữ liệu | Lưu quan hệ cơ bản, thiếu SHA-256 và chấm điểm | Mã nguồn mở miễn phí, nhiều mô-đun API cũ |
| Hướng giải quyết của đề tài | Công cụ điều phối nhẹ (`FastAPI`, `SQLite`, 10 bộ chuyển đổi) | Tích hợp kiểm soát ROE trực tiếp theo luật Việt Nam | Lưu bằng chứng thô, đồng bộ UTC, tính SHA-256 và Admiralty | Mã nguồn mở hoàn toàn, triển khai trên máy ảo Kali |

Từ Bảng 1.4, đề tài giải quyết ba khoảng trống thực tiễn: thiếu một quy trình OSINT khép kín gắn trực tiếp với Luật An ninh mạng 2018, Nghị định 13/2023/NĐ-CP và Điều 288 Bộ luật Hình sự cùng kiểm soát phạm vi tự động ở tầng phần mềm; sự tách rời giữa thu thập thô với cơ chế bảo toàn chuỗi chứng cứ và chấm điểm Admiralty Code; và thiếu một kiến trúc điều phối trung gian gọn nhẹ, miễn phí và minh bạch mã nguồn.

Tổng kết lại, Chương 1 đã xác lập nền tảng lý thuyết về OSINT, cơ chế công cụ và kỹ thuật thu thập nguồn mở, phương pháp phân tích phục vụ điều tra số và phòng thủ, ranh giới pháp lý cùng mô hình OPSEC và định vị khoảng trống nghiên cứu của đề tài. Để hiện thực hóa các nguyên tắc tuân thủ và bảo toàn tính toàn vẹn dữ liệu này, Chương 2 trình bày thiết kế phòng lab cô lập nhiều tầng cùng quy trình quản lý chuỗi bằng chứng chuẩn hóa.
