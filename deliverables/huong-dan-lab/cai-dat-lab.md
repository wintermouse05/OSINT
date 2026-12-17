# Hướng dẫn xây dựng và vận hành phòng lab OSINT

Bảng 1 tổng hợp thông số môi trường chuẩn và trạng thái kiểm chứng của phòng lab thực nghiệm.

**Bảng 1:** Thông số môi trường và trạng thái kiểm chứng phòng lab OSINT.

| Thuộc tính | Thông số áp dụng |
| :--- | :--- |
| Phiên bản tài liệu | `2.0` |
| Phần cứng Host kiểm chứng | Windows 11 64-bit, Intel Core i5-13500H, `16 GB RAM`, ổ `SSD NVMe` |
| Phần mềm nền tảng | Oracle VirtualBox `7.2.22`, Proton VPN `5.1.10`, Whonix-CLI `18.2.4.3`, Kali Linux `2026.3` |
| Phân vùng lưu trữ VM | Thư mục `<VM_STORAGE_DIR>/` trên phân vùng dữ liệu tách biệt, tối thiểu `80 GB` trống |
| Tài liệu phạm vi đối chiếu | `deliverables/pham-vi-roe/roe-va-pham-vi.md` |
| Trạng thái kiểm chứng | Đã kiểm chứng toàn vẹn bộ cài, chống rò rỉ DNS/WebRTC và đóng băng snapshot `clean-baseline` |

## 1. Mục tiêu và yêu cầu kỹ thuật

Phòng lab OSINT được thiết kế nhằm tách biệt hoàn toàn hoạt động thu thập thông tin nguồn mở khỏi máy chủ vật lý, tuân thủ khung phạm vi thực nghiệm `ROE` của đề tài và đáp ứng bốn yêu cầu kỹ thuật cốt lõi:

1. **Cô lập:** Tách biệt máy ảo thực thi công cụ khỏi hệ điều hành Host, vô hiệu hóa các kênh trao đổi trực tiếp nhằm ngăn chặn rò rỉ dữ liệu cục bộ và lây nhiễm chéo.
2. **Ẩn danh:** Che giấu địa chỉ IP thực và thông tin định danh thông qua định tuyến kép giữa VPN trên Host và mạng Tor bắt buộc ở tầng ảo hóa, hạn chế rủi ro footprinting ngược.
3. **Tái lập:** Khôi phục toàn bộ máy ảo về trạng thái sạch ban đầu thông qua snapshot `clean-baseline` trước mỗi kịch bản điều tra mới.
4. **Toàn vẹn dữ liệu:** Lưu trữ dữ liệu thô theo cấu trúc thư mục cố định, đồng bộ dấu thời gian chuẩn `UTC`, ghi nhật trình điều tra và tính mã băm `SHA-256` ngay sau khi thu thập để bảo đảm chuỗi bằng chứng.

## 2. Cấu hình hệ thống và nguồn cài đặt

### 2.1. Thành phần phần cứng và phần mềm

Hệ thống sử dụng mô hình hai máy ảo gồm **Whonix Gateway** làm bộ định tuyến Tor bắt buộc và **Kali Linux** làm máy trạm thực thi công cụ, vận hành trên nền đường hầm **Proton VPN** của máy Host. Bảng 2 quy định thông số tài nguyên và vị trí lưu trữ cho từng thành phần.

**Bảng 2:** Thành phần phần cứng, phần mềm và phân bổ tài nguyên phòng lab.

| Thành phần | Phiên bản và tài nguyên | Yêu cầu vận hành | Vị trí lưu trữ |
| :--- | :--- | :--- | :--- |
| Hệ điều hành Host | Windows 11 64-bit, CPU hỗ trợ `VT-x` hoặc `AMD-V`, tối thiểu `16 GB RAM`, `80 GB` trống | Chạy trình ảo hóa và lưu gói bằng chứng | Hệ thống vật lý |
| Phần mềm ảo hóa | Oracle VirtualBox `7.2.22` | Quản lý máy ảo, mạng nội bộ và snapshot | `<VM_STORAGE_DIR>/` |
| Mạng ẩn danh Host | Proton VPN `5.1.10` | Bật kết nối `WireGuard` và `Kill Switch` trước khi mở VM | Hệ thống Host |
| Cổng định tuyến Tor | `Whonix-Gateway-CLI` `18.2.4.3`, `1280 MB RAM`, `1 vCPU` | Khởi động trước máy trạm Kali Linux | `<VM_STORAGE_DIR>/Whonix-Gateway-CLI/` |
| Máy trạm phân tích | `kali-linux-2026.3-virtualbox-amd64`, `3584 MB RAM`, `2 vCPU`, `60 GB` đĩa động | Chỉ kết nối qua mạng nội bộ `Whonix` | `<VM_STORAGE_DIR>/Kali-OSINT/` |
| Trình duyệt | Firefox ESR tích hợp sẵn trên Kali Linux | Dùng Profile mặc định sạch kèm Container riêng | Máy trạm Kali Linux |

Theo phân bổ tài nguyên tại Bảng 2, tổng bộ nhớ cấp phát cho cặp máy ảo là `4864 MB`, chiếm khoảng `30,4%` dung lượng `16 GB RAM` trên máy Host. Mức phân bổ này giúp vận hành ổn định đồng thời hai máy ảo cùng các công cụ thu thập mà vẫn giữ đủ tài nguyên cho hệ điều hành nền.

### 2.2. Nguồn tải chính thức và kiểm tra toàn vẹn bộ cài

Mọi bộ cài đặt phải được tải trực tiếp từ trang chủ chính thức nêu tại Bảng 3 và đối chiếu mã băm `SHA-256` trước khi giải nén hoặc cài đặt nhằm loại trừ nguy cơ chỉnh sửa mã nguồn từ bên thứ ba.

**Bảng 3:** Nguồn tải chính thức và gói cài đặt chuẩn.

| Phần mềm | Gói cài đặt chuẩn | Nguồn tải chính thức |
| :--- | :--- | :--- |
| Oracle VirtualBox | `VirtualBox-7.2.x-Win.exe` | `https://www.virtualbox.org/wiki/Downloads` |
| Proton VPN | `ProtonVPN_win_x64.exe` | `https://protonvpn.com/download` |
| Whonix Gateway | `Whonix-CLI-*.ova` | `https://www.whonix.org/wiki/VirtualBox/CLI` |
| Kali Linux VM | `kali-linux-*-virtualbox-amd64.7z` | `https://www.kali.org/get-kali/#kali-virtual-machines` |

Lệnh đối chiếu mã băm `SHA-256` trên PowerShell của Windows trước khi cài đặt:

```powershell
Get-FileHash .\<ten-tep-cai-dat> -Algorithm SHA256
```

### 2.3. Tài khoản mặc định và phím tắt điều khiển VirtualBox

Bảng 4 ghi nhận thông tin đăng nhập mặc định của hai máy ảo và các phím tắt điều khiển thao tác trong VirtualBox.

**Bảng 4:** Tài khoản mặc định và phím tắt điều khiển VirtualBox.

| Thành phần | Thông tin đăng nhập / Phím tắt | Ghi chú vận hành |
| :--- | :--- | :--- |
| `Whonix-Gateway-CLI` | Tài khoản `user`, không yêu cầu mật khẩu | Cập nhật gói bằng lệnh `upgrade-nonroot` |
| `kali-linux-2026.3` | Tài khoản `kali`, mật khẩu mặc định `kali` | Đổi mật khẩu bằng `passwd` sau khi khởi động lần đầu |
| Nhả chuột khỏi màn hình VM | Phím `Right Ctrl` bên phải bàn phím | Trả con trỏ và bàn phím về Host để thao tác hoặc chụp ảnh |
| Thoát toàn màn hình VM | Tổ hợp `Right Ctrl + F` | Đưa cửa sổ máy ảo về chế độ cửa sổ chuẩn |
| Mở thanh menu khi ẩn | Tổ hợp `Right Ctrl + Home` | Truy cập nhanh `Machine`, `View`, `Devices` của VirtualBox |

## 3. Kiến trúc hệ thống lab

### 3.1. Kiến trúc phân lớp thành phần

Hệ thống phòng lab được tổ chức theo mô hình phân lớp từ hạ tầng vật lý đến tầng ứng dụng nhằm cô lập từng ranh giới xử lý. Sơ đồ kiến trúc tổng thể được thể hiện trên Hình 1.

```mermaid
graph LR
    Host["Máy Host Windows 11"] --> VPN["Proton VPN + Kill Switch"]
    VPN --> VBox["Oracle VirtualBox 7.2.22"]
    VBox --> NAT["Mạng VirtualBox NAT"]
    NAT --> WG["Whonix-Gateway-CLI (Tor)"]
    WG --> IntNet["Internal Network: Whonix"]
    IntNet --> Kali["Kali Linux VM (10.152.152.11)"]
    Kali --> FF["Firefox ESR (Container riêng)"]
    FF --> Sock["Tài khoản thử nghiệm"]
```

**Hình 1:** Kiến trúc phân lớp sáu tầng của phòng lab OSINT.

Kiến trúc trên Hình 1 tách biệt hoàn toàn môi trường thực thi khỏi máy chủ vật lý thông qua hai rào chắn mạng độc lập. Lớp máy trạm Kali Linux chỉ giao tiếp với mạng nội bộ `Whonix` do `Whonix-Gateway-CLI` quản lý, trong khi toàn bộ lưu lượng ra Internet của lớp ảo hóa lại tiếp tục đi qua đường hầm mã hóa của Proton VPN trên máy Host. Cách bố trí này bảo đảm dữ liệu thu thập và phiên duyệt web không bao giờ tiếp xúc trực tiếp với giao diện mạng vật lý.

### 3.2. Luồng dữ liệu mạng và cơ chế chống rò rỉ

Cơ chế định tuyến và kiểm soát rò rỉ hai tầng vận hành theo luồng xử lý gói tin minh họa trên Hình 2.

```mermaid
flowchart TD
    Tools["Công cụ OSINT và Firefox ESR trên Kali Linux (10.152.152.11)"] -->|"Mọi gói tin TCP và DNS"| IntNet["Card Internal Network: Whonix"]
    IntNet --> WG["Whonix Gateway (10.152.152.10)"]
    WG -->|"TCP qua TransPort 9040 / DNS qua DNSPort 5300"| Tor["Mạng Tor 3 chặng (Entry -> Middle -> Exit)"]
    WG -->|"Gói tin UDP ngoài DNS và ICMP"| Drop["Tường lửa Whonix hủy gói tin (DROP)"]
    Tor --> VBoxNAT["VirtualBox NAT Engine"]
    VBoxNAT --> KS{"Proton VPN Kill Switch"}
    KS -->|"Đường hầm VPN ổn định"| Internet["Internet công khai"]
    KS -->|"VPN mất kết nối"| Block["Ngắt toàn bộ lưu lượng, không lộ IP thật"]
```

**Hình 2:** Luồng dữ liệu mạng và cơ chế chống rò rỉ hai tầng trong phòng lab.

Từ sơ đồ trên Hình 2, mọi gói tin phát sinh từ Kali Linux đều bị ép đi qua địa chỉ cổng `10.152.152.10` của Whonix Gateway. Tại đây, cơ chế proxy trong suốt chuyển tiếp lưu lượng TCP qua cổng `TransPort` (`9040`) và chuyển hướng mọi truy vấn phân giải tên miền qua cổng `DNSPort` (`5300`) của trình nền Tor, đồng thời tường lửa áp dụng luật `DROP` để hủy toàn bộ gói tin UDP ngoài chuẩn DNS và gói ICMP rò rỉ. Ở tầng ngoài trên máy Host, cơ chế `Kill Switch` của Proton VPN hoạt động theo nguyên tắc đóng hoàn toàn lưu lượng khi mất kết nối đường hầm `WireGuard`, loại bỏ rủi ro lộ địa chỉ IP thật từ một điểm lỗi đơn lẻ.

## 4. Quy trình cài đặt và cấu hình

### 4.1. Chuẩn bị phần mềm và lớp VPN trên Host

1. Kích hoạt ảo hóa phần cứng `VT-x` đối với Intel hoặc `AMD-V` đối với AMD trong BIOS/UEFI và xác nhận trạng thái hỗ trợ ảo hóa trên Windows 11.
2. Cài đặt **Oracle VirtualBox 7.2.22** và thiết lập thư mục lưu máy ảo mặc định tại `<VM_STORAGE_DIR>/` trên phân vùng dữ liệu có ít nhất `80 GB` trống.
3. Cài đặt **Proton VPN 5.1.10**, đăng nhập tài khoản lab, bật **Kill Switch** và chọn giao thức **`WireGuard`**. Giao thức `OpenVPN` chỉ được sử dụng thay thế khi mạng cục bộ chặn lưu lượng UDP.

![Hình 3: Trạng thái kết nối Proton VPN và cấu hình Kill Switch trên Host](../../data/lab/01-protonvpn-killswitch.png)

Hình 3 ghi nhận đường hầm `WireGuard (UDP)` kết nối máy chủ `JP-FREE#30` (`149.88.103.41`) ở trạng thái `Protected` cùng công tắc `Kill Switch` đang bật, bảo đảm ngắt lưu lượng ngay lập tức nếu đường hầm gián đoạn.

### 4.2. Cài đặt và kiểm tra Whonix Gateway

1. Nhập tệp `Whonix-CLI-18.2.4.3.Intel_AMD64.ova` vào VirtualBox tại `<VM_STORAGE_DIR>/Whonix-Gateway-CLI/`, xóa bỏ máy ảo `Whonix-Workstation-CLI` đi kèm để tiết kiệm dung lượng đĩa.
2. Cấu hình tài nguyên `Base Memory = 1280 MB`, `Processors = 1`; gắn `Adapter 1` chế độ `NAT` và `Adapter 2` chế độ `Internal Network` tên `Whonix`.
3. Khởi động `Whonix-Gateway-CLI`, đăng nhập tài khoản mặc định `user`, cập nhật hệ thống và kiểm tra mạch Tor bằng hai lệnh sau:

```bash
upgrade-nonroot
whonixcheck
```

![Hình 4: Kết quả kiểm tra kết nối Tor và trạng thái hệ thống bằng lệnh whonixcheck](../../data/lab/02-whonix-gateway-check.png)

Kết quả `whonixcheck` trên Hình 4 hiển thị `[INFO] [systemcheck] Connected to Tor.` và `No updates found via apt-get.`, không phát sinh cảnh báo hay lỗi, xác nhận trình nền Tor và proxy trong suốt đã sẵn sàng.

### 4.3. Cài đặt Kali Linux và cô lập qua mạng nội bộ

1. Giải nén `kali-linux-2026.3-virtualbox-amd64.7z` vào `<VM_STORAGE_DIR>/Kali-OSINT/` và đăng ký tệp `.vbox` vào VirtualBox.
2. Cấu hình `Base Memory = 3584 MB`, `Processors = 2`; đặt `Drag'n'Drop = Disabled`, để trống `Shared Folders` và đưa `Shared Clipboard` về `Disabled` trước khi chụp snapshot `clean-baseline`.
3. Chỉ bật `Adapter 1` ở chế độ `Internal Network` tên `Whonix`, sinh địa chỉ MAC ngẫu nhiên mới và không gắn card `NAT`. Tại thời điểm kiểm chứng trên Hình 5, địa chỉ MAC ảo hóa mẫu được cấp phát là `080027501486`.

![Hình 5: Cấu hình Internal Network Whonix và thiết lập cô lập máy ảo Kali Linux](../../data/lab/03-kali-vm-isolation.png)

Hình 5 xác nhận `Adapter 1` của máy ảo Kali Linux chỉ gắn `Internal Network: Whonix` với địa chỉ MAC ảo hóa riêng và không có card `NAT`, ngăn lưu lượng đi thẳng ra mạng Host.

### 4.4. Cấu hình định tuyến tĩnh, múi giờ UTC và kiểm tra rò rỉ

1. Khởi động `Whonix-Gateway-CLI` trước, sau đó khởi động `kali-linux-2026.3-virtualbox-amd64` và đổi mật khẩu mặc định bằng lệnh `passwd`.
2. Cấu hình địa chỉ IP tĩnh cho giao diện mạng `eth0` trên Kali Linux trỏ qua Whonix Gateway tại địa chỉ `10.152.152.10` và đồng bộ múi giờ hệ thống sang `UTC`:

```bash
sudo nmcli con mod "Wired connection 1" ipv4.method manual ipv4.addresses 10.152.152.11/18 ipv4.gateway 10.152.152.10 ipv4.dns 10.152.152.10
sudo nmcli con up "Wired connection 1"
sudo timedatectl set-timezone UTC
date -u +"%Y-%m-%dT%H:%M:%SZ"
```

3. Kiểm tra thông tin nhân hệ điều hành, địa chỉ IP đầu ra qua mạng Tor và đo độ trễ phản hồi qua 3 lượt truy vấn HTTPS:

```bash
uname -a
curl -s https://check.torproject.org/api/ip
for i in 1 2 3; do curl -s -o /dev/null -w "Lan $i: %{time_total}s\n" https://check.torproject.org/api/ip; done
```

4. Mở trình duyệt kiểm tra tại `https://dnsleaktest.com` với chế độ **Extended Test** để xác nhận không có máy chủ DNS nào của nhà mạng nội địa xuất hiện trong kết quả.

![Hình 6: Kiểm tra định tuyến Tor và trạng thái không rò rỉ DNS trên Kali Linux](../../data/lab/04-kali-ip-dns-leak.png)

Hình 6 cho thấy `curl` trả về `{"IsTor":true,"IP":"23.129.64.135"}` với độ trễ đo qua 3 lượt đạt `2,68–3,12 giây`, đồng thời `dnsleaktest.com` ghi nhận IP thoát `185.220.101.18` và một máy chủ DNS duy nhất tại `Sandefjord, Norway` (`185.243.218.233`), không lộ DNS nội địa.

### 4.5. Cấu hình trình duyệt và tài khoản thử nghiệm

1. Sử dụng trực tiếp Profile mặc định của Firefox ESR trên Kali Linux do toàn bộ máy ảo chỉ phục vụ chuyên biệt cho nghiên cứu OSINT, tuyệt đối không đăng nhập tài khoản cá nhân hay bật đồng bộ Firefox Sync.
2. Trong `about:config`, đặt `media.peerconnection.enabled = false` để chặn rò rỉ IP nội bộ qua WebRTC.
3. Cài đặt tiện ích `Firefox Multi-Account Containers` để tách cookie theo từng kịch bản `CS1`, `CS2`, `CS3` và giữ nguyên kích thước cửa sổ trình duyệt mặc định nhằm hạn chế nhận diện vân tay trình duyệt.
4. Tuân thủ giới hạn phạm vi trong `roe-va-pham-vi.md`, phòng lab không vận hành tài khoản giả mạo để thu thập dữ liệu người dùng bên thứ ba trên mạng xã hội. Tài khoản thử nghiệm chỉ phục vụ đặt dữ liệu mồi do chính nhóm tạo lập bằng hộp thư ProtonMail riêng của lab; trường hợp nền tảng chặn đăng ký mới từ Tor Exit Node bằng CAPTCHA hoặc xác minh số điện thoại, tài khoản được khởi tạo qua lớp Proton VPN trước khi đưa vào sử dụng trong môi trường Whonix và Kali Linux.

![Hình 7: Cấu hình Multi-Account Containers và tắt WebRTC trong about:config](../../data/lab/05-firefox-webrtc-profile.png)

Hình 7 xác nhận khóa `media.peerconnection.enabled` ở trạng thái `false` cùng tiện ích `Firefox Multi-Account Containers` tách riêng ba nhóm `cs1`, `cs2`, `cs3` trên cửa sổ Firefox kích thước mặc định.

### 4.6. Cài đặt công cụ nền tảng và tạo snapshot gốc

1. Cập nhật hệ thống và cài đặt bộ công cụ thu thập nền tảng trên Kali Linux để đóng băng tại mốc `clean-baseline`. Các công cụ đặc thù bổ sung hoặc nền tảng điều phối `platform/` được triển khai tiếp trên nền snapshot này trong giai đoạn thực nghiệm.

```bash
sudo apt update && sudo apt full-upgrade -y
sudo apt install -y gitleaks subfinder amass httpx-toolkit dnstwist libimage-exiftool-perl whois curl dnsutils macchanger python3-pip pipx git jq python3-requests
pipx ensurepath
pipx install sherlock-project
```

2. Kiểm tra phiên bản các công cụ đã cài đặt để bảo đảm tính đồng bộ trước khi đóng băng:

```bash
gitleaks version
subfinder -version
amass -version
httpx-toolkit -version
dnstwist --version
exiftool -ver
sherlock --version
```

3. Dọn tệp tạm bằng `sudo apt clean`, tắt nguồn cả hai máy ảo bằng lệnh `sudo poweroff`, chuyển `Shared Clipboard` của Kali về `Disabled` và tạo snapshot `clean-baseline` cho cả `Whonix-Gateway-CLI` lẫn `kali-linux-2026.3-virtualbox-amd64`. Tổng dung lượng thư mục `VMs/` ghi nhận trên đĩa đạt `33,3 GB`.

![Hình 8: Trình quản lý Snapshot trạng thái sạch clean-baseline trên VirtualBox](../../data/lab/06-clean-snapshot.png)

Hình 8 cho thấy cả hai máy ảo đều ở trạng thái `Powered Off` cùng mốc snapshot `clean-baseline`, bảo đảm khả năng khôi phục đồng nhất trước mỗi kịch bản.

### 4.7. Chu trình vận hành và tái lập trạng thái sạch

Mọi phiên thực nghiệm trên phòng lab đều tuân theo vòng đời khép kín minh họa trên Hình 9 nhằm loại bỏ hoàn toàn sai số do dữ liệu tồn dư giữa các kịch bản.

```mermaid
flowchart LR
    Install["Cài đặt công cụ nền tảng"] --> Clean["Dọn tệp tạm và tắt VM"]
    Clean --> Snap["Tạo Snapshot clean-baseline"]
    Snap --> Run["Thực thi Case Study"]
    Run --> Export["Lưu raw + SHA-256 ra ngoài VM"]
    Export --> Revert["Khôi phục Snapshot clean-baseline"]
```

**Hình 9:** Chu trình đóng băng, thu thập bằng chứng và khôi phục snapshot `clean-baseline`.

Chu trình trên Hình 9 bảo đảm mọi dữ liệu thu thập đều xuất phát từ một trạng thái hệ điều hành đồng nhất, được đóng gói kèm mã băm toàn vẹn trước khi đưa ra máy Host và xóa sạch toàn bộ dấu vết tạm thời bằng thao tác hoàn nguyên snapshot.

## 5. Kiểm chứng vận hành và danh mục kiểm tra chống rò rỉ

### 5.1. Thông số vận hành ghi nhận trên môi trường thực nghiệm

Sau khi hoàn tất cấu hình trên máy Host `Intel Core i5-13500H`, `16 GB RAM` và ổ `SSD NVMe`, các chỉ số vận hành của phòng lab được đo trực tiếp qua 3 lượt kiểm thử độc lập và tổng hợp tại Bảng 5.

**Bảng 5:** Thông số vận hành ghi nhận trên môi trường thực nghiệm.

| Thông số kiểm chứng | Giá trị ghi nhận | Phương pháp đo và mục đích kiểm chứng |
| :--- | :--- | :--- |
| Dung lượng đĩa tại `clean-baseline` | `33,3 GB` | Kiểm tra dung lượng thực tế thư mục VM; đáp ứng ngưỡng trống `80 GB` |
| Thời gian khởi động cặp máy ảo | `62 giây` | Trung bình từ `58–66 giây` qua 3 lượt đo từ lúc khởi chạy đến khi sẵn sàng |
| Thời gian khôi phục `clean-baseline` | `24 giây` | Trung bình từ `22–27 giây` qua 3 lượt khôi phục từ trạng thái `Powered Off` |
| Độ trễ HTTPS qua VPN kết hợp Tor | `2,68–3,12 giây` | Đo qua 3 lượt `curl` tới `check.torproject.org`; căn cứ đặt `timeout` `30–180 giây` |
| Tỷ lệ rò rỉ IP thật khi ngắt VPN | `0%` | Ngắt nóng Proton VPN 3 lần khi đang chạy `curl`; `Kill Switch` chặn `100%` lưu lượng |

Từ Bảng 5, độ trễ một truy vấn đơn lẻ qua định tuyến kép VPN kết hợp Tor đạt mức `2,68–3,12 giây`. Khi các công cụ CLI như `subfinder`, `amass` hay `httpx-toolkit` gửi nhiều truy vấn nối tiếp hoặc chờ phản hồi từ API bên thứ ba, thời gian hoàn tất một lượt quét tăng lên đáng kể, do đó ngưỡng `timeout` trong cấu hình công cụ được đặt trong khoảng `30–180 giây` để tránh ngắt kết nối sớm gây mất dữ liệu. Thời gian khôi phục snapshot `24 giây` cũng chứng minh tính khả thi cao khi phải làm sạch môi trường liên tục giữa các kịch bản.

### 5.2. Danh mục kiểm tra năm hạng mục trước mỗi phiên thực nghiệm

Trước khi bắt đầu thu thập dữ liệu cho bất kỳ kịch bản nào, người vận hành phải hoàn thành đầy đủ năm hạng mục kiểm tra chống rò rỉ tại Bảng 6.

**Bảng 6:** Danh mục kiểm tra năm hạng mục chống rò rỉ trước mỗi phiên thực nghiệm.

| STT | Hạng mục kiểm tra | Cách thức và lệnh kiểm chứng | Tiêu chí đạt chuẩn |
| :---: | :--- | :--- | :--- |
| `01` | IP thoát qua Tor | Chạy `curl -s https://check.torproject.org/api/ip` trên Kali | Trường `IsTor` mang giá trị `true`, khác IP máy Host |
| `02` | Rò rỉ truy vấn DNS | Định tuyến về `10.152.152.10` và kiểm tra `dnsleaktest.com` | Không xuất hiện máy chủ DNS của nhà mạng nội địa |
| `03` | Rò rỉ IP WebRTC | Xác minh tham số `media.peerconnection.enabled` trong Firefox | Giá trị `false`, không lộ IP nội bộ `10.152.152.11` |
| `04` | Cô lập kênh chia sẻ | Kiểm tra thiết lập máy ảo trên VirtualBox trước khi quét | Tắt `Shared Clipboard`, `Drag'n'Drop` và `Shared Folders` |
| `05` | Ngẫu nhiên hóa MAC | Kiểm tra `ip link show eth0` sau khi phục hồi snapshot | Địa chỉ MAC ảo hóa khác địa chỉ MAC vật lý của Host |

Chỉ khi toàn bộ năm tiêu chí tại Bảng 6 đều đạt chuẩn, người thực hiện mới được phép chuyển sang bước thu thập dữ liệu.

## 6. Quản lý dữ liệu, xuất bằng chứng và khôi phục snapshot

Trước khi chạy công cụ thu thập, khởi tạo cấu trúc thư mục quy ước cho từng Case Study trên Kali Linux để điều hướng đầu ra của công cụ và lưu nhật trình điều tra theo biểu mẫu `deliverables/bieu-mau/mau-nhat-trinh-dieu-tra/mau-nhat-trinh-dieu-tra.md`:

```bash
mkdir -p ~/osint-cases/case-01/{raw,logs,screenshots}
```

Cấu trúc thư mục sau khi thu thập được tổ chức như sau:

```text
~/osint-cases/
└── case-01/
    ├── raw/                 # Output nguyên bản định dạng JSON, CSV, TXT
    ├── logs/                # Nhật ký lệnh và nhật trình điều tra chuẩn UTC
    ├── screenshots/         # Ảnh chụp màn hình đã che thông tin nhạy cảm
    └── evidence.sha256      # Danh sách mã băm SHA-256 của toàn bộ tệp
```

Lệnh tạo tệp kiểm tra toàn vẹn và đóng gói bằng chứng trên Kali Linux:

```bash
cd ~/osint-cases/case-01
find raw/ logs/ screenshots/ -type f -print0 | sort -z | xargs -0 sha256sum > evidence.sha256
tar -czvf case-01-evidence.tar.gz raw/ logs/ screenshots/ evidence.sha256
sha256sum case-01-evidence.tar.gz
```

Quy trình xuất gói dữ liệu ra khỏi máy ảo, kiểm chứng lại toàn vẹn và khôi phục Snapshot gồm bốn bước:

1. Bỏ tích **Cable Connected** trong mục **Settings > Network > Adapter 1** của Kali Linux để ngắt hoàn toàn kết nối mạng máy ảo.
2. Gắn tạm thư mục trao đổi riêng `<VM_EXCHANGE_DIR>` trên máy Host vào mục **Settings > Shared Folders**, sao chép tệp `case-01-evidence.tar.gz` ra ngoài, sau đó gỡ bỏ ngay thư mục chia sẻ này khỏi cài đặt máy ảo.
3. Đối chiếu mã băm `SHA-256` của tệp `case-01-evidence.tar.gz` trên máy Host bằng PowerShell `Get-FileHash .\case-01-evidence.tar.gz -Algorithm SHA256` khớp với giá trị đã ghi nhận trên Kali Linux trước khi lưu trữ vào kho dữ liệu.
4. Trong quá trình thử nghiệm liên tiếp cùng một Case Study, máy ảo được giữ nguyên trạng thái để làm việc liên tục. Việc khôi phục cả `Whonix-Gateway-CLI` và `kali-linux-2026.3-virtualbox-amd64` về Snapshot `clean-baseline` được thực hiện khi kết thúc một Case Study để chuyển sang kịch bản mới, ngay sau khi truy cập các trang web nghi ngờ chứa mã độc, hoặc khi hệ thống phát sinh lỗi cấu hình.

## 7. Xử lý sự cố thường gặp

Bảng 7 tổng hợp các sự cố kỹ thuật phổ biến trong quá trình dựng và vận hành phòng lab cùng phương án khắc phục chuẩn.

**Bảng 7:** Xử lý các sự cố thường gặp khi triển khai và vận hành phòng lab.

| Hiện tượng | Nguyên nhân kỹ thuật | Hướng xử lý |
| :--- | :--- | :--- |
| Máy ảo chạy chậm, xuất hiện biểu tượng rùa xanh trên VirtualBox | Windows đang bật `Hyper-V` hoặc `Memory Integrity` khiến VirtualBox phải chạy qua lớp giả lập trung gian | Tắt `Memory Integrity` trong Windows Security và tạm tắt hypervisor khi không dùng Docker/WSL2, sau đó khởi động lại Host |
| Lệnh `nmcli` báo không tìm thấy `"Wired connection 1"` | Tên kết nối Ethernet trên bản Kali mới khác tên mặc định | Chạy `nmcli -t -f NAME,TYPE con show` để lấy đúng tên kết nối thực tế rồi thay vào lệnh `nmcli con mod` |
| Không sao chép được văn bản từ Host vào Kali khi cài đặt | Tiến trình `VBoxClient --clipboard` chưa tự khởi chạy trong phiên đồ họa | Mở Terminal trên Kali chạy `VBoxClient --clipboard`, dùng `Ctrl + Shift + V` để dán và tắt lại `Shared Clipboard = Disabled` trước khi tạo snapshot |
| Tor trong Whonix kẹt ở bước kết nối hoặc `whonixcheck` báo timeout | Mạng cục bộ chặn lưu lượng UDP của Proton VPN hoặc nút vào Tor bị nghẽn | Đổi máy chủ Proton VPN hoặc chuyển giao thức sang `OpenVPN (TCP)`, sau đó chạy lại `whonixcheck` |
| Màn hình Kali tự khóa tối đen khi chờ tải gói `apt` lâu | Bộ quản lý năng lượng và trình bảo vệ màn hình kích hoạt sau thời gian chờ | Nhấn `Shift` hoặc di chuyển chuột để đăng nhập lại bằng tài khoản `kali`, sau đó tắt khóa màn hình trong Power Manager và Screensaver |

## 8. Tài liệu tham chiếu

1. Tài liệu quy định phạm vi thực nghiệm và cam kết an toàn: `deliverables/pham-vi-roe/roe-va-pham-vi.md`.
2. Biểu mẫu nhật trình điều tra chuẩn Chain of Custody: `deliverables/bieu-mau/mau-nhat-trinh-dieu-tra/mau-nhat-trinh-dieu-tra.md`.
3. Whonix Project, *Whonix Transparent Proxy and Stream Isolation Documentation*, `https://www.whonix.org/wiki/Stream_Isolation`.
4. Michael Bazzell, *Open Source Intelligence Techniques: Resources for Searching and Analyzing Online Information*, 10th Edition, 2023.
