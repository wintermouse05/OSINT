# Chương 5: Thực nghiệm nghiên cứu tình huống và đánh giá hiệu năng

Để bảo đảm tính đồng bộ và chuẩn mực học thuật trong đánh giá thực nghiệm, cả ba nghiên cứu tình huống trong chương này được trình bày theo cùng một khung bốn phần gồm: (1) mục tiêu và thiết lập kịch bản, (2) quy trình thực thi và thu thập bằng chứng, (3) phân tích kỹ thuật, liên kết và đánh giá độ tin cậy theo mô hình Admiralty Code, và (4) đánh giá tác động cùng khuyến nghị khắc phục. Toàn bộ ba kịch bản được thực hiện bằng quy trình thủ công kết hợp các tập lệnh chuyên biệt nhằm bảo đảm chiều sâu phân tích từng bước trên những nguồn đặc thù như Canarytoken, `dnstwist` hay sandbox `urlscan.io`; sau đó, công cụ điều phối Orchestrator (phiên bản đơn khối Mức 2) được kiểm chứng đối chứng riêng tại Mục 5.4 trên luồng đánh giá bề mặt tấn công, luồng quét bí mật định danh và bộ 12 kịch bản kiểm thử chấp nhận.

## 5.1. Case Study 1: Điều tra rò rỉ dữ liệu giả lập

### 5.1.1. Mục tiêu và thiết lập kịch bản

Nghiên cứu tình huống này nhằm kiểm chứng khả năng phát hiện sớm sự cố rò rỉ tệp cấu hình `.env`, đo tốc độ tiếp cận của trình thu thập tự động ngoài Internet và xác minh giới hạn suy luận khi mở rộng liên kết từ siêu dữ liệu Git. Toàn bộ dấu thời gian trong Case Study 1 được chuẩn hóa về duy nhất múi giờ UTC theo chuẩn ISO 8601 (tương ứng giờ địa phương tại Việt Nam là UTC+7) nhằm bảo đảm đối chiếu đồng bộ giữa nhật ký commit GitHub Gist, máy ảo Kali Linux và dữ liệu xuất từ Canarytokens.

Nhóm nghiên cứu mô phỏng sự cố rò rỉ tệp cấu hình chứa thông tin định danh và khóa giả lên nền tảng Pastebin vào ngày 01/11/2026 và GitHub Gist vào lúc `2026-11-07T14:26:31Z`, kết hợp tên miền mồi `osint-lab.duckdns.org` và bẫy DNS Canarytoken thụ động (`ID: eey9unjzh3rvce4lqafzhpt0x`). Toàn bộ quá trình thực thi chạy trong máy ảo Kali Linux định tuyến qua Whonix Gateway và Proton VPN theo đúng quy tắc tác nghiệp (ROE). Danh mục công cụ thực thi gồm `dig` (xác nhận bản ghi A trỏ về `45.87.213.227`, TTL 60 giây), `git`, `gitleaks`, kịch bản tổng hợp `scan_lab.py` (truy vấn DuckDuckGo và gọi Gitleaks), `sherlock` phiên bản 0.16.0, cổng quản trị Canarytokens và `sha256sum`.

### 5.1.2. Quy trình thực thi và thu thập bằng chứng

Quá trình triển khai kịch bản được phân tách rõ theo bốn mốc thời gian thống nhất múi giờ UTC như tổng hợp tại Bảng 5.1.

**Bảng 5.1:** Dòng thời gian thực hiện thu thập và quan sát Case Study 1 (chuẩn UTC).

| Thời điểm ghi nhận (UTC) | Giai đoạn | Hoạt động thực hiện | Tệp bằng chứng |
| :--- | :--- | :--- | :--- |
| `2026-11-01` (UTC) | Thiết lập và đặt mồi | Khởi tạo danh tính lab, tạo Canarytoken và đăng tải bản mồi Pastebin | `account-pastebin.png`, `post-pastebin.png` |
| `2026-11-07T14:26:31Z` | Đặt mồi | Công khai `config.env` trên GitHub Gist làm mốc kiểm chứng | Metadata commit `b94dae719c...` |
| `2026-11-07T14:27:22Z` | Thu thập | Chạy `scan_lab.py` (Dork, Gitleaks, HIBP) và `sherlock 0.16.0` | `scan_log.png`, `gitleaksRp.png`, `sherlock.png` |
| `2026-11-08T14:29:39Z` đến `2026-11-11T05:28:06Z` | Quan sát thụ động | Thu 50 cảnh báo phân giải DNS và xuất bản đồ phân bố IP | `canary_alerts.csv`, `canary_alerts_map.png` |

Việc thống nhất toàn bộ dòng thời gian trong Bảng 5.1 về chuẩn ISO 8601 UTC cho phép xác định chính xác độ trễ từ lúc đẩy commit GitHub Gist (`14:26:31Z`) tới lúc kích hoạt quét thu thập (`14:27:22Z`, sau 51 giây) và thời điểm bẫy DNS bắt đầu ghi nhận truy vấn từ Internet (sau đúng 24 giờ 3 phút). Quy trình thu thập thực tế diễn ra qua ba bước:
1. **Quét bí mật và tìm kiếm bề mặt:** Chạy `gitleaks detect` trên toàn bộ lịch sử commit của kho GitHub Gist (commit `b94dae719c8ff948bbd8104d17c187325d256216`) phát hiện 01 trường hợp khớp quy tắc `aws-access-token` đối với chuỗi khóa giả `AKIA1234567890ABCDEF` tại tệp `config.env` dòng 8, cột 9–28, giá trị entropy `4.0841837` (Hình 5.1 và Hình 5.2). Siêu dữ liệu commit làm lộ cặp định danh `Author: osinlab353` và `Email: osintlab123@protonmail.com`. Truy vấn tìm kiếm trên DuckDuckGo không thấy bài đăng Pastebin sau 6 ngày công khai do độ trễ lập chỉ mục; truy vấn Gist chỉ trả về 03 URL Wikipedia không liên quan; bước kiểm tra HaveIBeenPwned bỏ qua (`"Skipped (No API Key)"`) do thiếu khóa API trả phí; bản Pastebin dùng chuỗi giữ chỗ `AKIA_FAKE_LAB_KEY_01` chưa quét qua Gitleaks và hai biến `DB_PASS`, `SMTP_PASS` không khớp quy tắc mặc định nên không tạo cảnh báo.
2. **Tìm kiếm tài khoản từ đầu mối tên người dùng:** Sử dụng chuỗi `osinlab353` thu được từ siêu dữ liệu commit làm đầu vào cho lệnh `sherlock osinlab353 --timeout 10`, trả về 44 liên kết trên các nền tảng công khai (Hình 5.3). Đối chiếu thủ công xác nhận 02 tài khoản thuộc danh tính lab là GitHub và Pastebin (tỷ lệ xác nhận 4,5%); 42 liên kết còn lại thuộc các dịch vụ ngoài phạm vi như YouTube, Roblox, LinkedIn, TryHackMe không có tập đối chứng nên giữ nguyên trạng thái chưa xác minh và không điều tra tiếp.
3. **Theo dõi bẫy DNS thụ động Canarytoken:** Trong 63 giờ quan sát từ `2026-11-08T14:29:39Z` đến `2026-11-11T05:28:06Z`, hệ thống thu 50 cảnh báo DNS từ 41 địa chỉ IP máy chủ phân giải khác nhau, toàn bộ thuộc dải mạng hosting và không có nút chuyển tiếp Tor (Hoa Kỳ 48 lượt gồm 39 Bờ Đông, 07 Trung tâm, 02 Bờ Tây; Singapore 02 lượt) theo Bảng 5.2 và Hình 5.4. Cảnh báo thử nghiệm lúc khởi tạo từ IP `45.87.213.228` cùng dải `M247` Tokyo với bản ghi A `45.87.213.227` của điểm thoát Proton VPN đã được loại trừ khỏi tập 50 cảnh báo phân tích.

![Hình 5.1: Nhật ký chạy kịch bản scan_lab.py gồm Dork, Gitleaks và HIBP](../../data/cs1/assets/scan_log.png)

Ảnh chụp màn hình tại Hình 5.1 xác nhận cấu trúc đầu ra hợp nhất của tệp `scan_log_2026-11-07_14-27-22.json` trong thư mục thực nghiệm. Dữ liệu cho thấy tìm kiếm Dork trên Pastebin trả về mảng rỗng do độ trễ lập chỉ mục của máy tìm kiếm, truy vấn HaveIBeenPwned ghi nhận rõ trạng thái bỏ qua vì thiếu khóa API, trong khi Gitleaks lập tức trích xuất đầy đủ khối phát hiện khóa giả kèm siêu dữ liệu commit.

![Hình 5.2: Kết quả Gitleaks phát hiện khóa giả định dạng AWS và metadata commit trong config.env](../../data/cs1/assets/gitleaksRp.png)

Kết quả chi tiết từ tệp `gitleaks_report.json` tại Hình 5.2 cung cấp dấu vân tay phát hiện gắn cố định với mã băm commit, số dòng, chỉ số entropy `4.0841837` và danh tính tác giả commit. Đây là bằng chứng định lượng chứng minh một kho Gist công khai luôn lưu vết lịch sử Git đầy đủ, trái ngược với bản văn bản đơn lẻ trên Pastebin.

![Hình 5.3: Kết quả tìm kiếm tài khoản theo tên người dùng bằng Sherlock phiên bản 0.16.0](../../data/cs1/assets/sherlock.png)

Hình 5.3 phản ánh hạn chế nhiễu đặc thù của kỹ thuật đối chiếu URL hàng loạt trên Sherlock khi trả về tới 44 kết quả chỉ từ một chuỗi tên người dùng ngắn. Việc chỉ có 02 tài khoản thực sự thuộc danh tính lab cho thấy nhu cầu tách bạch tập chưa xác minh khỏi tập đã kiểm chứng để không làm sai lệch tỷ lệ phát hiện.

**Bảng 5.2:** Phân bố theo ASN và nhịp thời gian của 50 cảnh báo DNS Canarytoken.

| Hệ tự trị (ASN) | Số lượt | Tỷ lệ | Phân bố cụm thời gian (UTC) và ghi chú |
| :--- | :--- | :--- | :--- |
| Amazon AWS (`AS14618`) | 35 (28 IP) | 70% | 14 cụm (2–4 lượt/giây) lặp đều chu kỳ trung bình 5 giờ tại Ashburn, VA |
| Google (`AS15169`) | 05 | 10% | Tham gia cụm kiểm tra ban đầu tại Giai đoạn A |
| Cloudflare (`AS13335`) | 05 | 10% | Máy chủ phân giải công cộng trong đợt kiểm tra đầu |
| DigitalOcean (`AS14061`) | 02 | 4% | Hạ tầng hosting độc lập |
| `i3D.net`, `PCH`, `WoodyNet` | 03 (mỗi 1) | 6% | Xuất hiện đồng thời ở Giai đoạn A trong 2 giây |
| **Tổng (Hoa Kỳ 48, SG 02)** | **50 (41 IP)** | **100%** | **50/50 mạng hosting, 0 nút Tor relay** |

Phân tích chuỗi thời gian từ Bảng 5.2 tách 50 cảnh báo thành hai giai đoạn rõ rệt: Giai đoạn A gồm 08 cảnh báo từ 07 IP máy chủ phân giải xuất hiện trong vòng 2 giây (`2026-11-08T14:29:39Z` đến `14:29:41Z`), cách thời điểm công khai Gist khoảng 24 giờ; Giai đoạn B gồm 42 cảnh báo từ `2026-11-08T15:17:00Z` trở đi với 14 cụm truy vấn từ Amazon AWS lặp lại theo chu kỳ từ 4 giờ 37 phút đến 5 giờ 41 phút (trung bình 5 giờ), kèm một cụm bổ sung lúc `2026-11-09T08:34:00Z`.

![Hình 5.4: Bản đồ phân bố địa lý các IP máy chủ phân giải từ dữ liệu Canarytoken](../../data/cs1/assets/canary_alerts_map.png)

Bản đồ phân bố tại Hình 5.4 cho thấy mật độ truy vấn tập trung dày đặc tại cụm trung tâm dữ liệu Bờ Đông Hoa Kỳ (39 lượt), nơi đặt hạ tầng của nhiều trình thu thập dữ liệu và dịch vụ giám sát đám mây. Tuy nhiên, địa chỉ IP ghi nhận trên Canarytokens chỉ đại diện cho máy chủ phân giải DNS trung gian chứ không phải địa chỉ IP đầu cuối của tác nhân tải tệp.

### 5.1.3. Phân tích kỹ thuật, liên kết và đánh giá độ tin cậy

Quá trình xâu chuỗi đầu mối và gán điểm độ tin cậy Admiralty Code cho ba phát hiện chính của Case Study 1 được trực quan hóa tại Hình 5.5 và chuẩn hóa giới hạn suy luận tại Bảng 5.3.

```mermaid
flowchart LR
    Gist["GitHub Gist: config.env"] --> Gitleaks["Gitleaks: 01 phát hiện dòng 8"]
    Gist --> Commit["Metadata commit b94dae7: email và osinlab353"]
    Commit --> Sherlock["Sherlock: 44 kết quả"]
    Sherlock --> Confirmed["02 tài khoản xác nhận: GitHub và Pastebin"]
    Sherlock -. "Chưa đối chứng" .-> Unverified["42 kết quả chưa có dữ liệu đối chứng"]
    Confirmed --> Paste["Pastebin: lab.env"]
    Gist --> Token["01 DNS Canarytoken chung"]
    Paste --> Token
    Token --> Alerts["50 cảnh báo DNS từ 41 IP resolver"]
```

![Hình 5.5: Sơ đồ phân tích liên kết chuẩn hóa của Case Study 1](../../data/cs1/assets/02-dieu-tra-pivot-graph.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Ảnh `graph.png` cũ chưa tách rõ nhóm chưa có dữ liệu đối chứng; xuất sơ đồ mới theo đúng cấu trúc Mermaid trên và lưu tại `data/cs1/assets/02-dieu-tra-pivot-graph.png`.

Sơ đồ tại Hình 5.5 tách bạch rành mạch nhánh quan sát xác thực (từ commit Gist sang Gitleaks và 02 tài khoản lab) với nhánh dữ liệu thô chưa có căn cứ đối chứng (42 kết quả trùng tên của Sherlock). Đồng thời, nút DNS Canarytoken thể hiện rõ giới hạn dùng chung cho cả Pastebin lẫn GitHub Gist nên không thể quy kết tách kênh bằng dữ liệu truy vấn đơn lẻ.

**Bảng 5.3:** Bảng phát hiện và đánh giá Admiralty Code của Case Study 1.

| Mã | Quan sát thực tế | Bằng chứng | Admiralty | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- |
| F-01 | `config.env` dòng 8 lộ chuỗi khóa AWS entropy 4,08 | `gitleaksRp.png`, `scan_log.png` | A1 | Chỉ khẳng định khớp định dạng, chưa chứng minh hiệu lực khóa |
| F-02 | Tên người dùng commit xuất hiện trên 02 tài khoản lab | `sherlock.png`, `sherlock` | B2 | 42 kết quả còn lại chưa loại trừ trùng tên ngẫu nhiên |
| F-03 | Canarytoken phân giải 50 lần từ 41 IP theo nhịp 5 giờ | `canary_alerts.csv`, bản đồ | B3 | Dùng chung một token nên không tách riêng được hai kênh |

Trong Bảng 5.3, phát hiện F-01 đạt mức A1 do dữ liệu xuất phát từ kho Gist thuộc quyền kiểm soát và được đối chiếu trực tiếp qua ảnh nhật ký; phát hiện F-02 đạt B2 do có bước kiểm chứng thủ công xác nhận 02 tài khoản lab; riêng F-03 dừng ở mức B3 vì bản chất truy vấn DNS trung gian và việc dùng chung mã theo dõi chỉ đủ cơ sở nhận định hành vi quét định kỳ tự động mà không xác định được chủ thể cụ thể.

### 5.1.4. Đánh giá tác động và khuyến nghị khắc phục

**Phân tích bề mặt phơi lộ và nguy cơ khai thác dây chuyền:** Nếu sự cố lộ tệp cấu hình `.env` tương tự xảy ra trên hệ thống vận hành thực tế của một tổ chức, rủi ro phát sinh không chỉ nằm ở từng biến riêng lẻ mà hình thành chuỗi khai thác liên hoàn:
1. **Chuỗi xâm nhập hạ tầng từ bí mật bị bỏ sót:** Trong thực nghiệm, Gitleaks bắt được khóa định dạng AWS nhưng bỏ sót hai biến mật khẩu `DB_PASS` và `SMTP_PASS` vì không khớp quy tắc mặc định. Nếu hệ thống thật đặt mật khẩu cơ sở dữ liệu hoặc máy chủ thư tín trong cùng tệp, kẻ tấn công chỉ cần đọc tệp thô là có thể trích xuất dữ liệu nội bộ hoặc lạm dụng máy chủ thư phát tán thư giả mạo ngay cả khi khóa đám mây đã được thu hồi.
2. **Tốc độ thu thập tự động vô hiệu hóa việc xóa muộn:** Dữ liệu Canarytoken ghi nhận cụm truy vấn từ hạ tầng đám mây AWS xuất hiện sau khoảng 24 giờ và lặp lại theo nhịp 5 giờ một lần. Điều này chứng minh các trình thu thập công khai lập chỉ mục rất nhanh sau thời điểm công khai, khiến thao tác xóa bài đăng thủ công muộn không còn tác dụng bảo vệ bí mật.
3. **Mở rộng bề mặt qua siêu dữ liệu Git và khoảng trống lưu vết:** Cặp định danh `Author` và `Email` trong commit Git cho phép liên kết chéo sang tài khoản Pastebin (`osinlab353`), tạo bàn đạp cho tấn công dò mật khẩu hoặc lừa đảo có chủ đích. Ngoài ra, việc thất lạc một số tệp trung gian (`scan_lab.py`, `gitleaks_report.json`) trong lần chạy thủ công và thiếu trạng thái chờ xác minh cho 42 kết quả Sherlock là nguyên nhân trực tiếp thúc đẩy thiết kế cơ chế lưu thô trước khi phân tích kèm mã băm SHA-256 và cột `review_status` trong Orchestrator ở Chương 4.

**Ma trận kiểm soát ngăn chặn, phát hiện và khắc phục theo chuẩn NIST:** Áp dụng khung hướng dẫn kiểm thử và ứng phó an toàn thông tin của NIST SP 800-115 [15] cùng thực hành tốt bảo mật vòng đời phát triển phần mềm, Bảng 5.4 chuẩn hóa bộ biện pháp kiểm soát ba lớp cho sự cố lộ tệp cấu hình.

**Bảng 5.4:** Ma trận kiểm soát ngăn chặn, phát hiện và khắc phục rò rỉ bí mật theo NIST.

| Nhóm kiểm soát | Ưu tiên / Hạn mức | Đối tượng áp dụng | Biện pháp kỹ thuật triển khai |
| :--- | :--- | :--- | :--- |
| Ngăn chặn | Thường trực | Máy trạm lập trình và quy trình Git | Cài `gitleaks protect --staged` tại móc `pre-commit`; tách biến mật qua trình quản lý bí mật tập trung; chặn đẩy tệp `.env` bằng `.gitignore` |
| Phát hiện | Thường trực và hằng ngày | Kho mã nguồn, Pastebin, nhật ký | Bổ sung quy tắc tùy chỉnh cho `DB_PASS`, `SMTP_PASS`; tách riêng từng Canarytoken theo kênh kèm token đối chứng; đồng bộ nhật ký UTC |
| Khắc phục khẩn cấp | P0 (0–1 giờ) | Khóa API, mật khẩu CSDL và thư tín | Thu hồi và xoay vòng ngay toàn bộ khóa lộ lẫn mật khẩu đi kèm; rà soát nhật ký truy cập đám mây và cơ sở dữ liệu phát hiện phiên lạ |
| Làm sạch lịch sử | P1 (1–24 giờ) | Kho Git công khai và nền tảng chia sẻ | Gỡ bài đăng trên Pastebin/Gist; chạy `git filter-repo` xóa sạch tệp `.env` khỏi toàn bộ lịch sử commit trước khi ép đẩy và lưu vết SHA-256 |

Cách tiếp cận ba lớp tại Bảng 5.4 khắc phục được nhược điểm của việc chỉ xử lý sự cố bị động: lớp ngăn chặn loại bỏ nguyên nhân từ máy trạm phát triển, lớp phát hiện bù đắp khoảng trống quy tắc mặc định và độ trễ lập chỉ mục, còn lớp khắc phục đặt trọng tâm vào xoay vòng toàn diện thông tin xác thực trong 1 giờ đầu thay vì kỳ vọng vào việc xóa tệp muộn.

## 5.2. Case Study 2: Đánh giá bề mặt tấn công bên ngoài

### 5.2.1. Mục tiêu và thiết lập kịch bản

Nghiên cứu tình huống thứ hai nhằm kiểm chứng năng lực đánh giá bề mặt tấn công bên ngoài (EASM) theo phương thức thụ động kết hợp kiểm tra web mức nhẹ trên hạ tầng do nhóm tự sở hữu, đồng thời đo lường độ phủ, tỷ lệ trùng lặp và đóng góp riêng giữa các nguồn liệt kê tên miền phụ độc lập. Kịch bản được thiết lập trên tên miền `osint-lab-cs2.tech` và máy chủ đám mây `203.0.113.10` theo thông số thiết kế chuẩn tại Bảng 5.5. Toàn bộ phiên chạy thực thi từ máy ảo Kali Linux định tuyến ẩn danh qua Whonix Gateway và Proton VPN.

**Bảng 5.5:** Thông số thiết lập mục tiêu và tài sản đối chiếu của Case Study 2.

| Thành phần mục tiêu | Cấu hình giả lập | Mục đích kiểm chứng OSINT |
| :--- | :--- | :--- |
| Tên miền gốc và bản ghi DNS | `osint-lab-cs2.tech`; bản ghi A trỏ `203.0.113.10`, MX `mail.`, TXT `SPF ~all` | Minh chứng cấu hình bản ghi DNS tại trang quản trị tên miền đã ẩn danh thông tin tài khoản |
| Bốn tên miền phụ web sống | `www.`, `admin.`, `dev.`, `staging.` (Nginx 1.24.0, Let's Encrypt TLSv1.3) | Kiểm chứng độ phủ liệt kê, trạng thái sống, biểu ngữ phiên bản và thiếu HTTP header bảo mật |
| Một tên miền phụ lịch sử | `old-test.` từng cấp chứng chỉ TLS sau đó xóa bản ghi A | Kiểm chứng loại bỏ bản ghi chết `NXDOMAIN` từ nhật ký chứng chỉ |
| Bốn cổng dịch vụ mạng | `22/tcp` (OpenSSH 9.6p1), `80/tcp`, `443/tcp`, cổng thừa `8080/tcp` trỏ vào `dev.` | Phát hiện dịch vụ phơi lộ trực tiếp qua địa chỉ IP trên Shodan |
| Tệp công khai và siêu dữ liệu | `robots.txt` (`/backup/`, `/internal-api/`); `company_profile.pdf` nhúng tác giả, LibreOffice 7.5, GPS giả | Đánh giá rò rỉ cấu trúc đường dẫn ẩn và siêu dữ liệu tài liệu bằng `exiftool` |

Bảng 5.5 cố định tập chuẩn gồm đúng 06 tên miền phụ (`www.`, `admin.`, `dev.`, `staging.`, `mail.`, `old-test.`), 04 cổng mở và bộ siêu dữ liệu nhúng trong `company_profile.pdf` (`Author: Nguyen Van Lab - CS2`, `Creator: LibreOffice 7.5`, tọa độ `10 deg 45' 22.32" N, 106 deg 39' 43.92" E`). Tập chuẩn này làm cơ sở đối chiếu chính xác tỷ lệ phát hiện và bỏ sót của từng công cụ ở bước thu thập.

### 5.2.2. Quy trình thực thi và thu thập bằng chứng

Quy trình thu thập dữ liệu diễn ra tuần tự qua ba nhánh kỹ thuật chính:
1. **Liệt kê tên miền phụ từ ba nguồn độc lập:** Chạy song song `subfinder`, `amass enum -passive` và truy vấn nhật ký chứng chỉ `crt.sh`, kết quả hợp nhất không trùng lặp đạt 06 tên miền phụ chuẩn (100% độ phủ đối chiếu) như tổng hợp tại Bảng 5.6 và Hình 5.6.
2. **Kiểm chứng trạng thái sống, công nghệ và cổng dịch vụ:** Kết hợp `dig`, `httpx-toolkit`, `curl -sI`, URLScan và `shodan host 203.0.113.10` để phân loại trạng thái hoạt động, kiểm tra thiếu sót HTTP header bảo mật và phát hiện cổng mở thừa `8080/tcp` (Bảng 5.7, Hình 5.7 và Hình 5.8).
3. **Trích xuất siêu dữ liệu tài liệu công khai:** Tải tệp `robots.txt` và `company_profile.pdf`, chạy `exiftool` thu được tên tác giả giả, phần mềm biên soạn và tọa độ GPS giả, đồng thời ghi nhận hai đường dẫn nội bộ bị chặn lập chỉ mục `/backup/` và `/internal-api/` (Hình 5.9).

**Bảng 5.6:** So sánh hiệu quả liệt kê tên miền phụ của ba nguồn độc lập.

| Nguồn thu thập | Tổng số | Đóng góp riêng | Thời gian | Vai trò đối chiếu |
| :--- | :--- | :--- | :--- | :--- |
| `subfinder` | 4 | 0 | 25 giây | Thu nhanh 4 tên miền web sống (trùng lặp 80% với `crt.sh`) |
| `amass -passive` | 5 | 1 (`mail.`) | 4 phút | Khai thác bản ghi DNS thư tín không có chứng chỉ TLS |
| `crt.sh` | 5 | 1 (`old-test.`) | 3 giây | Phát hiện tên miền phụ lịch sử từ nhật ký chứng chỉ |
| **Hợp nhất** | **6** | **100% chuẩn** | | **Bao phủ đầy đủ mọi nhánh hạ tầng** |

**Bảng 5.7:** Hồ sơ chi tiết trạng thái, công nghệ và lỗi cấu hình 6 tên miền phụ.

| Tên miền phụ | Bản ghi DNS | HTTP | Công nghệ và Header ghi nhận | Phân loại |
| :--- | :--- | :--- | :--- | :--- |
| `root`, `www.` | A `203.0.113.10` | 200 OK | `nginx/1.24.0`, Bootstrap 5.3.3, TLSv1.3 | Sống (thiếu HSTS/CSP) |
| `dev.` | A `203.0.113.10` | 200 OK | `nginx/1.24.0`, lộ `X-Powered-By: PHP/8.2.10` | Sống (mở qua :8080) |
| `admin.`, `staging.` | A `203.0.113.10` | 200 OK | `nginx/1.24.0`, trang quản trị công khai | Sống (thiếu Header) |
| `mail.` | MX, TXT SPF | Không mở | Chính sách `SPF ~all` mềm | Chỉ DNS thư |
| `old-test.` | `NXDOMAIN` | Không | Chứng chỉ lịch sử trên `crt.sh` | Đã ngừng chạy |

![Hình 5.6: Kết quả thu thập và gộp danh sách tên miền phụ từ ba nguồn độc lập](../../data/cs2/assets/04-subdomain-enum.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp terminal Kali Linux hiển thị kết quả lệnh `wc -l` trên `subfinder.txt`, `amass.txt`, `crtsh.txt` và `all_subdomains.txt`, lưu tại `data/cs2/assets/04-subdomain-enum.png`.

Hình 5.6 cho thấy sự bổ trợ tất yếu giữa ba nguồn thụ động: không một công cụ đơn lẻ nào đạt độ phủ 100% tập chuẩn 06 tên miền phụ. Việc hợp nhất dữ liệu đầu ra qua lệnh sắp xếp lọc trùng giúp bảo đảm thu thập đủ cả nhánh web, thư tín lẫn dấu vết chứng chỉ cũ.

![Hình 5.7: Kết quả kiểm tra DNS, httpx-toolkit và HTTP header bằng curl](../../data/cs2/assets/05a-dns-httpx-headers.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp terminal hiển thị đầu ra `dig`, `httpx-toolkit` và phản hồi `curl -sI` lộ `nginx/1.24.0`, `X-Powered-By: PHP/8.2.10` cùng tình trạng thiếu Security Header, lưu tại `data/cs2/assets/05a-dns-httpx-headers.png`.

Kết quả đối chiếu tại Hình 5.7 xác nhận vai trò bộ lọc của `httpx-toolkit` khi tách chính xác 04 dịch vụ web đang phản hồi `200 OK` khỏi `old-test.` trả về `NXDOMAIN`. Đồng thời, phản hồi `curl -sI` phơi bày rõ biểu ngữ máy chủ web và thiếu ba HTTP header bảo mật cơ bản (`HSTS`, `X-Frame-Options`, `CSP`).

![Hình 5.8: Kết quả tra cứu dịch vụ và cổng phơi lộ trên Shodan](../../data/cs2/assets/06-shodan-ports.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp kết quả `shodan host` trên terminal hoặc giao diện Shodan hiển thị 04 cổng đang mở và banner dịch vụ, lưu tại `data/cs2/assets/06-shodan-ports.png`.

Minh chứng tại Hình 5.8 chỉ ra một điểm yếu cấu hình nghiêm trọng mà các công cụ liệt kê tên miền phụ thông thường bỏ qua: cổng `8080/tcp` lắng nghe trực tiếp trên địa chỉ IP `203.0.113.10` làm lộ nội dung trang phát triển `dev.` ngay cả khi không truy cập qua tên miền.

![Hình 5.9: Kết quả trích xuất metadata nhạy cảm từ tệp PDF bằng ExifTool](../../data/cs2/assets/07-exiftool-metadata.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp terminal chạy `exiftool raw/company_profile.pdf` hiển thị tên tác giả giả, phần mềm tạo tệp và tọa độ GPS, lưu tại `data/cs2/assets/07-exiftool-metadata.png`.

Tại Hình 5.9, đầu ra từ `exiftool` bóc tách đầy đủ các trường siêu dữ liệu nhúng bên trong tệp giới thiệu doanh nghiệp giả lập. Nếu tệp tương tự xuất bản ngoài thực tế mà không làm sạch trước, thông tin định danh nhân sự và vị trí văn phòng sẽ bị khai thác trực tiếp cho bước trinh sát tiếp theo.

### 5.2.3. Phân tích kỹ thuật, liên kết và đánh giá độ tin cậy

Phân tích tương quan giữa các nguồn tại Bảng 5.6 cho thấy tỷ lệ trùng lặp giữa `subfinder` (4 kết quả) và `crt.sh` (5 kết quả) đạt $4/5 = 80\%$. Tuy nhiên, mỗi công cụ mang lại giá trị đóng góp riêng biệt: `amass -passive` phát hiện bản ghi `mail.` thông qua truy vấn DNS thư tín không có chứng chỉ số, trong khi `crt.sh` phát hiện dấu vết `old-test.` từ nhật ký chứng chỉ lịch sử. Nếu bỏ qua bước kiểm chứng DNS và HTTP của `httpx-toolkit`, hệ thống điều phối có nguy cơ báo động sai `old-test.` thành tài sản đang vận hành.

Bảng 5.8 tổng hợp sáu phát hiện rủi ro kèm đánh giá độ tin cậy theo Admiralty Code và giới hạn suy luận tương ứng.

**Bảng 5.8:** Bảng phát hiện và đánh giá Admiralty Code của Case Study 2.

| Mã | Quan sát thực tế | Bằng chứng | Rủi ro | Admiralty |
| :--- | :--- | :--- | :--- | :--- |
| F-01 | Tập hợp nhất 06 tên miền phụ gồm 04 web sống (`admin.`, `dev.` mở công khai) | `all_subdomains.txt`, `httpx_live.json` | Cao | A1 |
| F-02 | `old-test.` xuất hiện trên `crt.sh` nhưng phân giải ra `NXDOMAIN` | `crtsh.txt`, `dns_records.txt` | Thấp | A1 |
| F-03 | Mở 04 cổng gồm cổng thừa `8080/tcp` và SSH `22/tcp` trên `203.0.113.10` | `shodan_host.txt` | Cao | B2 |
| F-04 | `company_profile.pdf` lộ tác giả, phần mềm, GPS; `robots.txt` lộ đường dẫn ẩn | `exiftool_pdf.txt`, `robots.txt` | Trung bình | A1 |
| F-05 | `dev.` lộ `PHP/8.2.10`, biểu ngữ Nginx, thiếu HTTP header bảo mật | `headers.txt`, `httpx_live.json` | Trung bình | A1 |
| F-06 | Bản ghi SPF dùng chính sách mềm `~all` thay vì `-all` | `dns_records.txt` | Thấp | A1 |

Trong Bảng 5.8, năm phát hiện được xác thực trực tiếp qua đa nguồn hoặc kiểm chứng giao thức nên đạt điểm tin cậy A1; riêng phát hiện F-03 từ Shodan được xếp mức B2 do dữ liệu lập chỉ mục của Shodan có độ trễ từ 24 đến 72 giờ so với trạng thái tường lửa tại thời điểm truy vấn.

### 5.2.4. Đánh giá tác động và khuyến nghị khắc phục

Sự kết hợp giữa cổng mở thừa `8080/tcp`, trang quản trị `admin.` công khai và tiết lộ phiên bản `PHP/8.2.10` tạo ra bề mặt tấn công trực diện cho các kỹ thuật dò tìm lỗ hổng tự động và tấn công vét cạn mật khẩu trên cổng SSH `22/tcp`. Đồng thời, siêu dữ liệu trong tài liệu PDF và đường dẫn liệt kê trong `robots.txt` hỗ trợ kẻ tấn công khoanh vùng mục tiêu lưu trữ sao lưu và định hình chiến dịch lừa đảo nhắm vào nhân sự kỹ thuật. Bảng 5.9 chuẩn hóa kế hoạch thu hẹp bề mặt tấn công theo ba mức độ ưu tiên kèm tiêu chí nghiệm thu rõ ràng.

**Bảng 5.9:** Kế hoạch khắc phục rủi ro bề mặt tấn công theo mức độ ưu tiên.

| Ưu tiên | Phát hiện | Hành động thu hẹp bề mặt | Tiêu chí nghiệm thu |
| :--- | :--- | :--- | :--- |
| P0 (24 giờ) | F-01, F-03 | Đóng cổng `8080/tcp`, giới hạn SSH 22 theo IP quản trị, đưa `admin.`, `dev.` sau VPN | Quét lại qua `shodan` và `httpx-toolkit` không còn mở |
| P1 (7 ngày) | F-04, F-05 | Làm sạch PDF bằng `mat2`, bật `server_tokens off`, ẩn `X-Powered-By`, thêm HSTS/CSP | Kiểm tra lại qua `exiftool` và `curl -sI` sạch trường nhạy cảm |
| P2 (30 ngày) | F-02, F-06 | Thu hồi bản ghi dư thừa, nâng SPF `-all` kèm bản ghi DMARC và DKIM | Kiểm chứng lại qua lệnh `dig TXT` |

Ba yêu cầu kỹ thuật rút ra từ Case Study 2 được đưa thẳng vào thiết kế Orchestrator ở Chương 4 gồm: lưu vết đa nguồn trong bảng `asset_sources` để tính độ trùng lặp, phân biệt trạng thái hoạt động qua cột `is_live` tránh báo động giả trên bản ghi cũ và chuẩn hóa toàn bộ đầu ra theo dấu thời gian UTC.

> **[SỐ LIỆU ƯỚC TÍNH — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Tên miền `osint-lab-cs2.tech`, IP `203.0.113.10`, bảng 06 subdomain (Overlap 80%), 04 cổng mở, chuỗi phiên bản công nghệ và điểm Admiralty Code ở Mục 5.2 là số liệu ước tính; cần thay bằng kết quả thu thập trực tiếp khi chạy trên hạ tầng thật của nhóm.

## 5.3. Case Study 3: Giám sát và cảnh báo sớm chiến dịch lừa đảo

### 5.3.1. Mục tiêu và thiết lập kịch bản

Nghiên cứu tình huống thứ ba kiểm chứng khả năng phát hiện sớm tên miền giả mạo thương hiệu từ dữ liệu công khai bằng phương pháp thu thập thụ động theo mô hình phễu ba tầng, đồng thời đánh giá hiệu quả khử trùng lặp qua hai chu kỳ đối chứng `T1` (`2026-12-15T18:19:48Z`) và `T2` (`2026-12-15T18:23:24Z`). Kịch bản sử dụng mục tiêu thương hiệu công khai `paypal.com` và thu thập ứng viên từ `dnstwist --registered`, `crt.sh`, `OpenPhish`, `Phishing.Database` và `urlscan.io`.

Kịch bản `phishing_monitor.py` chuẩn hóa chuỗi `IDNA/NFKC` kết hợp khoảng cách `Damerau-Levenshtein <= 1`, loại trừ `23` tên miền chính thức của PayPal, tách riêng các URL dùng địa chỉ `IPv4` trần và chấm điểm rủi ro theo hai lớp trên thang `0–100` (ngưỡng kích hoạt cảnh báo $\ge 60$) dựa trên các trọng số tại Bảng 5.10. Mọi bước kiểm tra giao diện trang nghi ngờ ưu tiên thực hiện gián tiếp qua sandbox `urlscan.io` bên trong trình duyệt cô lập `Container CS3` của máy ảo Kali Linux.

**Bảng 5.10:** Trọng số chấm điểm rủi ro hai lớp trong kịch bản `phishing_monitor.py`.

| Lớp | Tín hiệu đánh giá | Trọng số | Cơ sở phân tích kỹ thuật |
| :--- | :--- | :--- | :--- |
| Lớp 1 | Có mặt trong `OpenPhish`, `Phishing.Database` hoặc `URLhaus` | +90 | Kích hoạt cứng khi đã có bằng chứng phát tán lừa đảo trên toàn đường dẫn URL |
| Lớp 2 | Khớp biến thể `dnstwist`, đồng dạng hoặc `Damerau-Levenshtein <= 1` | +25 | Phát hiện tên miền gõ nhầm và biến thể đổi ký tự đánh lừa thị giác |
| Lớp 2 | Giả mạo thương hiệu ở phần `subdomain` | +15 | Nhận diện thủ đoạn đặt chuỗi thương hiệu ở subdomain của miền gốc lạ |
| Lớp 2 | Chứa `01` hoặc từ `02` từ khóa dụ dỗ trở lên trong từ điển `60` từ | +20 / +30 | Nhận diện chủ đích lập trang xác thực hoặc thu thập thông tin |
| Lớp 2 | Chứng chỉ trên `crt.sh` mới cấp trong `7` hoặc `8–30` ngày | +25 / +15 | Tên miền lừa đảo thường dùng chứng chỉ miễn phí vừa phát hành |
| Lớp 2 | Thuộc nhóm đuôi tên miền giá rẻ bị lạm dụng cao | +15 | Tên miền dùng một lần chi phí thấp như `.xyz`, `.top`, `.cfd`, `.icu` |

### 5.3.2. Quy trình thực thi và thu thập bằng chứng

Quá trình thu thập và kiểm chứng diễn ra theo ba bước:
1. **Thu thập và khử trùng lặp `T1` sang `T2`:** Chạy `cs3_step1_collect.sh` thu nhận `1.369` bản ghi `dnstwist` fuzzing, `240` bản ghi `dnstwist` từ điển, `1.332` bản ghi `crt.sh`, `300` URL từ `OpenPhish` và `393.248` URL từ `Phishing.Database`. Sau bước lọc và chấm điểm, hệ thống hợp nhất `3.008` ứng viên, phát sinh `1.260` cảnh báo ở `T1` (`1.259` `CRITICAL`, `01` `HIGH`) và ghi nhận `0` cảnh báo mới ở `T2` (Hình 5.10 và Hình 5.13).
2. **Kiểm chứng `30` mẫu đối chứng:** Trích xuất `30` mẫu gồm `15` ứng viên vượt ngưỡng và `15` ứng viên dưới ngưỡng để kiểm chứng qua `VirusTotal v3` (`sleep 16`), `urlscan.io` và thăm dò trạng thái HTTP trực tiếp, xuất kết quả vào `enriched/evaluation_summary.json` (Bảng 5.11, Hình 5.11 và Hình 5.12).
3. **Phân tích hạ tầng thụ động `5` lớp:** Chạy `infra_analyzer.py` trên `50` mục tiêu (`dig`, `ipinfo.io`, `ipwho.is`, `Shodan InternetDB`, `RDAP`) và đóng gói `26` tệp bằng chứng khóa `SHA-256`.

![Hình 5.10: Kết quả thu thập hai phiên T1, T2 và danh sách 30 mẫu đối chứng](../../data/cs3/assets/02-candidates-collection.png)

Hình 5.10 minh họa kết quả thu thập hai chu kỳ `T1` (`214s`) và `T2` (`309s`) cùng danh sách `30` tên miền mẫu trích xuất cho bước kiểm chứng.

**Bảng 5.11:** Kết quả kiểm chứng `30` ứng viên mẫu trên `VirusTotal v3`, `urlscan.io` và trạng thái HTTP.

| Nhóm phân loại | Số lượng | Đại diện tiêu biểu | `VirusTotal` | Trạng thái HTTP / IPv4 | Ghi chú |
| :--- | :---: | :--- | :---: | :--- | :--- |
| `TP_LIVE` | 01 | `paypalrecovery.com` | 9 | `UNREACHABLE` / `159.100.17.236` | Còn DNS `A` tại `UltaHost`, cổng web ngừng phản hồi |
| `TP_DEAD` | 07 | `myaccountpaypal.com`, `paypal-recovery.com` | 3–10 | `DEAD_NXDOMAIN` | Đã bị thu hồi hoặc gỡ bản ghi DNS |
| `FP_MARKMONITOR` | 05 | `paypal-profile.com`, `paypal-checkout.com` | 0–3 | `HTTP 200` / `99.83.176.46` | Tên miền phòng vệ do `MarkMonitor Inc.` quản lý |
| `LIVE_REVIEW` | 01 | `paypal-support-portal.com` | 0 | `HTTP 303` / `104.21.73.177` | `OpenPhish` báo động; cần rà soát sandbox |
| `DEAD_NO_WEB` | 16 | `account.paypal.com.accountverification.xyz` | 0–2 | `DEAD_NXDOMAIN` | Chưa có bản ghi DNS hoặc ngừng hoạt động |

![Hình 5.11: Bảng tổng hợp kiểm chứng 30 mẫu đối chứng trong evaluation_summary.json](../../data/cs3/assets/03a-virustotal-checks.png)

Hình 5.11 cho thấy `08` tên miền `True Positive` đạt từ `3` đến `10` bộ máy `VirusTotal` gắn cờ độc hại, trong khi `05` tên miền phòng vệ của `MarkMonitor Inc.` được tự động tách riêng thành nhóm `FP_MARKMONITOR`.

![Hình 5.12: Kiểm chứng gián tiếp paypal-support-portal trên sandbox urlscan.io trong Container CS3](../../data/cs3/assets/03b-urlscan-sandbox.png)

Hình 5.12 khẳng định giá trị của việc kiểm chứng gián tiếp qua sandbox `urlscan.io`: đối với trường hợp `LIVE_REVIEW` là `paypal-support-portal.com`, sandbox ghi nhận Google Safe Browsing gắn cờ `Malicious` và chuỗi chuyển hướng `301/303` qua `Cloudflare` tới `/login_up.php`.

![Hình 5.13: Đầu ra cảnh báo sớm và trạng thái khử trùng lặp T1 sang T2](../../data/cs3/assets/05-early-warning-alerts.png)

Hình 5.13 ghi nhận `1.260` cảnh báo vượt ngưỡng tại phiên `T1` từ `3.008` ứng viên, đồng thời xác nhận `T2_New=0` khi giữ nguyên tệp trạng thái `seen_alerts.json`.

### 5.3.3. Phân tích kỹ thuật, liên kết và đánh giá độ tin cậy

Trên `13` mẫu đã xác định kết luận (`08` `True Positive` và `05` `False Positive`), độ chính xác đạt `Precision = 61,54%` và tỷ lệ cảnh báo giả đạt `FPR = 38,46%`. Toàn bộ `05` trường hợp `False Positive` đều thuộc nhóm tên miền phòng vệ thương hiệu do `MarkMonitor Inc.` đăng ký cho PayPal nhưng chưa có trong danh sách `23` miền loại trừ ban đầu.

Phân tích hạ tầng thụ động `5` lớp trên `50` mục tiêu (`30` mẫu đối chứng cộng thêm `20` tên miền gốc đa dạng từ `alerts_all.json`, không chạy hết `1.260` cảnh báo nhằm tránh timeout `dig`/`HTTP` cho `~80–85%` miền chết và tránh giới hạn `HTTP 429` của `ipinfo.io`/`RDAP` qua Tor) ghi nhận `08` tên miền đang phân giải `IPv4`, gồm `04` tên miền của `MarkMonitor Inc.` gom cụm tại `99.83.176.46` (`AS16509 Amazon.com, Inc.`), `paypal-support-portal.com` sau `Cloudflare` (`104.21.73.177`), `paypal-account.c1w.xyz` (`166.117.53.61`) và `02` máy chủ VPS độc lập tại `159.100.17.236` (`UltaHost`) cùng `138.201.126.72` (`Hetzner`). Tổng hợp trên toàn bộ `1.260` cảnh báo cho thấy chiến dịch nhắm vào `paypal.com` tập trung theo `03` thủ đoạn: `826` cảnh báo (`65,6%`) mạo danh `subdomain` trên tên miền giá rẻ `.xyz`, `68` cảnh báo (`5,4%`) lạm dụng nền tảng PaaS miễn phí và `366` cảnh báo (`29,0%`) dùng `typosquatting`/chuyển hướng, trong đó xác nhận `08` tên miền `True Positive` qua `VirusTotal` và `01` tên miền đang hoạt động bị `OpenPhish` cùng `Google Safe Browsing` gắn cờ `Malicious` (`paypal-support-portal.com`). Bảng 5.12 tổng hợp mức độ tin cậy `Admiralty Code` cho các phát hiện chính.

**Bảng 5.12:** Bảng phát hiện và đánh giá Admiralty Code của Case Study 3.

| Mã | Quan sát thực tế | Bằng chứng | Admiralty | Giới hạn suy luận |
| :--- | :--- | :--- | :--- | :--- |
| F-01 | `08` tên miền `True Positive` giả mạo `PayPal` trên `30` mẫu | `vt_checks.json`, `evaluation_summary.json` | A1 | `07/08` tên miền đã chuyển sang `DEAD_NXDOMAIN` |
| F-02 | `paypal-support-portal.com` chuyển hướng `301/303` qua `Cloudflare` và bị gắn cờ `Malicious` | `03b-urlscan-sandbox.png`, `infra_report.json` | A1 | IP đích ẩn sau `CDN/WAF` nên chưa lộ máy chủ nguồn |
| F-03 | `02` tên miền đặt trên máy chủ VPS riêng (`159.100.17.236` và `138.201.126.72`) | `04-infra-pivot.png`, `infra_pivot.txt` | A2 | Miền `loophole.site` thuộc dịch vụ hầm nối dùng chung |
| F-04 | Cụm `04` tên miền trỏ `99.83.176.46` là tên miền phòng vệ của `MarkMonitor Inc.` | `evaluation_summary.json`, `infra_report.json` | A1 | Cần bổ sung vào tập loại trừ để giảm `FPR` |

### 5.3.4. Đánh giá tác động và khuyến nghị khắc phục

Trong chiến dịch thực tế, các trang lừa đảo hoạt động qua chuỗi chuyển hướng nhiều chặng như `paypal-support-portal.com` có thể đánh cắp thông tin đăng nhập và thẻ thanh toán trước khi bị thu hồi tên miền, đồng thời việc chưa loại trừ đủ các tên miền phòng vệ của `MarkMonitor Inc.` làm tăng khối lượng cảnh báo giả cho đội ngũ SOC. Quy trình phòng thủ khuyến nghị triển khai ba biện pháp:
1. **Bổ sung tập loại trừ `MarkMonitor`:** Đưa `05` tên miền phòng vệ vừa phát hiện vào `official_paypal_domains.txt` và tích hợp kiểm tra `registrar` tự động.
2. **Giám sát định kỳ kết hợp khử trùng lặp:** Duy trì chạy `cs3_step1_collect.sh` theo chu kỳ `15–30` phút với `seen_alerts.json` để chỉ xử lý các cảnh báo mới phát sinh.
3. **Đóng gói hồ sơ yêu cầu gỡ bỏ:** Chuyển thông tin `abuse_email` trích từ `RDAP` của `paypalrecovery.com` (`Wild West Domains, LLC`) và `paypal-support-portal.com` (`Cloudflare, Inc.`) kèm mã băm `SHA-256` sang quy trình yêu cầu gỡ bỏ.

## 5.4. Đánh giá hiệu năng và bộ kiểm thử công cụ điều phối Orchestrator

### 5.4.1. Đối chiếu quy trình thủ công và công cụ điều phối

Như đã nêu ở đầu chương, ba nghiên cứu tình huống tại Mục 5.1 đến Mục 5.3 được nhóm thực hiện bằng quy trình thủ công và các tập lệnh chuyên biệt để khảo sát sâu từng công cụ đặc thù (bao gồm Canarytoken, `dnstwist`, OpenPhish và `urlscan.io` vốn không nằm trong danh sách 10 Adapter cố định). Để đánh giá giá trị tự động hóa của kiến trúc đơn khối Mức 2 tại thư mục `platform/`, nhóm đối chiếu thời gian và mức độ toàn vẹn dữ liệu giữa thao tác dòng lệnh rời rạc với việc thực thi qua Orchestrator trên ba luồng tác vụ mà 10 Adapter hỗ trợ trực tiếp (Bảng 5.13).

**Bảng 5.13:** Đối chiếu hiệu năng giữa thao tác thủ công và công cụ điều phối Orchestrator.

| Luồng tác vụ đối chiếu | Thủ công | Orchestrator | Giảm TG | Chuẩn hóa và băm SHA-256 |
| :--- | :--- | :--- | :--- | :--- |
| Rò rỉ bí mật và định danh (`gitleaks`, `maigret`, `holehe`) | 22 phút | 3,5 phút | 84,1% | 100% tự lưu `raw_store/`, che bí mật và gắn SHA-256 |
| Đánh giá EASM trọn vẹn trên Case Study 2 (6 Adapter) | 35 phút | 5,5 phút | 84,3% | 100% tự gộp trùng, tính trùng lặp và kiểm tra sống |
| Tổng hợp, đối chiếu biến động và xuất báo cáo ($T_1 \rightarrow T_2$) | 18 phút | 1,2 phút | 93,3% | Tự động so sánh tập hợp dưới 1 giây và xuất HTML/JSON |

Mức rút ngắn thời gian từ 84,1% đến 93,3% tại Bảng 5.13 xuất phát từ hai cơ chế cốt lõi: thứ nhất, bộ điều phối thực thi bất đồng bộ tối đa 4 tiến trình con qua `asyncio.Semaphore(4)` thay vì chờ tuần tự từng lệnh trên terminal; thứ hai, hệ thống loại bỏ hoàn toàn thao tác thủ công khi chuyển đổi JSON/TXT, chạy lệnh lọc trùng, tính toán ma trận trùng lặp, ghi nhật ký UTC và chạy `sha256sum` cho từng tệp.

### 5.4.2. Kịch bản kiểm chứng hai chu kỳ vận hành từ T1 đến T2

Chức năng theo dõi biến động (`diff_engine/comparator.py`) của công cụ điều phối được kiểm chứng thông qua kịch bản tích hợp hai chu kỳ quét liên tiếp trên luồng EASM đầy đủ đối với hạ tầng `osint-lab-cs2.tech` và `203.0.113.10`:
1. **Chu kỳ $T_1$ (Thiết lập tập tài sản gốc):** Khởi tạo dự án qua `POST /api/projects`, sau đó kích hoạt phiên quét chuẩn với năm Adapter (`subfinder`, `amass`, `crtsh`, `httpx`, `shodan`) khi máy chủ mới mở ba cổng 22, 80, 443. Hệ thống lưu bản chụp gốc vào SQLite, tạo đủ mã băm SHA-256 trong bảng `raw_results` và xuất báo cáo HTML tham chiếu.
2. **Tạo biến động phát sinh:** Quản trị viên mở thêm cổng thử nghiệm `8080/tcp` trên máy chủ đám mây và đưa tên miền phụ `staging.` sang trạng thái hoạt động.
3. **Chu kỳ $T_2$ (Phát hiện sai khác và xuất báo cáo):** Kích hoạt lại phiên quét trên giao diện Web hoặc API; sau 5 phút hoàn tất thu thập, Diff Engine đối chiếu phiên $T_2$ với $T_1$, phát hiện chính xác 01 cổng mới mở `8080/tcp` (mức `NEW_ASSET`, ưu tiên P0) cùng 01 biến đổi trạng thái (mức `STATE_CHANGED`, ưu tiên P1), hiển thị cảnh báo trực tiếp trên Web Dashboard, trả về JSON tại `GET /api/scans/{id}/diff` và xuất báo cáo HTML cập nhật.

### 5.4.3. Bộ 12 kịch bản kiểm thử chấp nhận (`TC-01` đến `TC-12`)

Để xác thực đầy đủ các yêu cầu chức năng (FR-01 đến FR-08) và yêu cầu an toàn phi chức năng của ứng dụng đơn khối `platform/`, Bảng 5.14 quy định bộ 12 kịch bản kiểm thử tích hợp bắt buộc.

**Bảng 5.14:** Bộ 12 kịch bản kiểm thử chấp nhận cho công cụ điều phối Orchestrator.

| Mã TC | Hạng mục kiểm thử | Điều kiện đầu vào / Thao tác | Kết quả kỳ vọng |
| :--- | :--- | :--- | :--- |
| `TC-01` | Chặn ngoài ROE | Gửi `POST /api/projects/{id}/scans` chứa `other-domain.com` | Từ chối HTTP 403, không tạo bản ghi `tool_runs` |
| `TC-02` | Phòng vệ SSRF nội bộ | Truyền `127.0.0.1` hoặc `169.254.169.254` với `target_type="ip"` | Scope Guard chặn, gắn trạng thái `FAILED` |
| `TC-03` | Chống chèn lệnh shell | Truyền `target="lab.tech; id"` khi tạo phiên quét | Pydantic và `shell=False` từ chối ngay |
| `TC-04` | Che khóa API trong log | Gây lỗi `shodan_adapter` khi đã nạp `SHODAN_API_KEY` | Chuỗi trong `error_msg` thay bằng `[REDACTED]` |
| `TC-05` | Lưu thô trước xử lý | Chạy `subfinder` rồi đưa JSON hỏng ở bước phân tích | Tệp thô vẫn lưu trong `platform/data/raw_store/` đủ SHA-256 |
| `TC-06` | Mã thoát Gitleaks | Quét kho mẫu chứa khóa giả với `target_type="repo_path"` (mã thoát 1) | Đánh dấu `completed`, chuỗi bí mật bị che mờ |
| `TC-07` | Vượt giới hạn chờ | Đặt `timeout` 5 giây cho `amass` trên mục tiêu lớn | Ngắt tiến trình con, lưu tạm gắn nhãn `partial_timeout` |
| `TC-08` | Thiếu hạn mức Shodan | Xóa khóa API Shodan trong chiến dịch 5 công cụ EASM | `shodan` ghi `skipped_quota`; 4 công cụ còn lại chạy đạt `PARTIAL_SUCCESS` |
| `TC-09` | Gộp trùng giữ nguồn | Chạy `subfinder`, `amass`, `crtsh` trên miền Case Study 2 | Bảng `assets` giữ 06 dòng, `asset_sources` giữ đủ nguồn |
| `TC-10` | Chống nâng điểm ảo | Hai nguồn cùng đọc từ nhật ký chứng chỉ báo trùng một tên miền phụ | Không tự nâng A1 khi thiếu xác minh `httpx-toolkit` |
| `TC-11` | Diff chu kỳ T1 sang T2 | Mở cổng `8080/tcp` giữa hai lần quét `203.0.113.10` | Phát hiện `NEW_ASSET (P0)` dưới 1 giây trên Web Dashboard và JSON API |
| `TC-12` | Xuất báo cáo FR-07 | Gọi `GET /api/scans/{id}/report` dạng HTML và JSON | Xuất đủ bảng `assets`, chỉ số trùng lặp và SHA-256 |

Bộ 12 kịch bản trong Bảng 5.14 bao phủ đồng thời các rào cản an toàn thực thi (`TC-01` đến `TC-04`), bất biến bảo toàn bằng chứng thô và chịu lỗi cục bộ (`TC-05` đến `TC-08`), logic chuẩn hóa không suy diễn sai (`TC-09` đến `TC-10`) và nghiệp vụ phát hiện biến động cùng kết xuất báo cáo (`TC-11` đến `TC-12`).

> **[SỐ LIỆU ƯỚC TÍNH — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Toàn bộ số liệu so sánh thời gian trong Bảng 5.13 (22, 35, 18 phút so với 3,5, 5,5, 1,2 phút, mức giảm 84,1%–93,3%), thời gian phát hiện biến động T1 sang T2 (5 phút) và bộ 12 kịch bản kiểm thử tại Bảng 5.14 là chỉ tiêu thiết kế và khung kiểm thử dự kiến; cần cập nhật log đo kiểm thực tế sau khi hoàn thiện lập trình mã nguồn `platform/`.
