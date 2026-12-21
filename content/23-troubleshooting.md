---
id: troubleshooting
level: 2
port: Gỡ lỗi
title: "Troubleshooting: tìm lỗi có phương pháp"
summary: Khoanh vùng sự cố bằng vài phép thử, đọc gói TCP, và trả lời câu "mạng chậm" bằng số liệu.
labs: mtu
---

## Hỏi trước, gõ lệnh sau

Người mới hay lao vào gõ lệnh ngay khi nghe báo lỗi. Làm vậy dễ đi lạc, vì bạn chưa biết mình đang tìm gì. Một phút hỏi đúng thường đỡ được một giờ dò. Có năm câu nên hỏi:

1. **Cái gì** không được? Một web, hay mọi thứ? Thông báo lỗi nguyên văn là gì?
2. **Ai** bị? Một người, một phòng, một chi nhánh, hay tất cả?
3. **Từ lúc nào?** Trước đó có chạy không?
4. **Có gì vừa thay đổi?** Đổi cấu hình, cập nhật, chuyển chỗ ngồi, thay thiết bị.
5. **Có lặp lại được không**, hay lúc được lúc không?

Chỉ cần câu trả lời cho câu "ai bị" là bạn đã khoanh được vùng nghi ngờ:

| Câu trả lời | Nghĩ tới |
|---|---|
| Một người bị | Máy, dây, port, tài khoản của người đó |
| Cả một VLAN bị | Gateway, DHCP, trunk, policy của VLAN |
| Mọi người bị, một dịch vụ | Server, DNS của dịch vụ, policy tới nó |
| Mọi người bị, mọi thứ | Core, firewall, ISP |
| Lúc được lúc không | Hai đường đi khác nhau: ECMP, HA, asymmetric routing, trùng IP |

## Khoanh vùng: mỗi phép thử loại một nửa

Nếu thử lần lượt từng khả năng, bạn sẽ mất rất lâu. Cách nhanh hơn là chọn phép thử mà kết quả nào cũng loại được nhiều thứ. Giống như đoán số: hỏi "lớn hơn hay nhỏ hơn mốc giữa?" luôn nhanh hơn đoán từng số một.

[[hinh:ts-khoanh-vung]]

### Timeout hay refused

Khi mở một port mà lỗi, hai kiểu lỗi cho bạn hai hướng khác hẳn nhau:

- **Timeout** (chờ lâu rồi mới lỗi, đo trên Windows 11 là khoảng 21 giây): gói bị bỏ im lặng, không ai trả lời. Nghĩ tới firewall, route, chiều về.
- **Connection refused** (lỗi sớm hơn hẳn): có ai đó trả RST, tức là chủ động từ chối. Thường là server vẫn sống nhưng dịch vụ không nghe port đó. Đo trên Windows 11 thì mất khoảng 2 giây mới báo, nên hãy đọc **nội dung lỗi**, đừng chỉ đếm giây.

Hai số trên đo trên một máy bằng Python, chương trình khác có thể tự đặt thời gian chờ ngắn hơn. Nguồn: [RFC 9293: TCP, mục 3.5.2 về RST](https://www.rfc-editor.org/rfc/rfc9293.html)

### Lệnh nên nhớ

| Muốn biết | Windows | Linux |
|---|---|---|
| IP, gateway, DNS của máy | `ipconfig /all` | `ip addr`, `ip route` |
| Tới được IP không | `ping 10.0.20.7` | `ping 10.0.20.7` |
| Port có mở không | `Test-NetConnection 10.0.20.7 -Port 443` | `nc -vz 10.0.20.7 443` |
| Tên ra IP nào | `nslookup web.example` | `dig web.example` |
| Đi qua những chặng nào | `tracert -d 10.0.20.7` | `traceroute -n 10.0.20.7` |

Trên thiết bị mạng thì dùng các lệnh này:

```
! Cisco
show ip route 10.0.20.7
show mac address-table address <mac>
show interfaces <port>            (xem CRC, output drops, duplex)

# FortiGate
get router info routing-table details 10.0.20.7
diagnose sniffer packet any 'host 10.0.20.7 and port 443' 4
diagnose debug flow               (xem bài FortiGate)
```

> Chỗ này hay nhầm: thấy `traceroute` có dấu `*` thì tưởng chặng đó hỏng. Chưa chắc. Nhiều router được đặt để không trả lời. Chỉ đáng lo khi **từ một chặng trở đi** tất cả đều là `*` và đích cũng không tới ([Microsoft: tracert](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert)).

## Đọc một kết nối TCP

Khi lệnh ping và port test chưa đủ, bạn bắt gói (capture) rồi xem. Xem theo thứ tự này, phần lớn sự cố lộ ra ngay ở vài gói đầu:

| Thấy trong capture | Ý nghĩa |
|---|---|
| SYN gửi đi nhiều lần, không có trả lời | Gói bị bỏ giữa đường, hoặc mất chiều về |
| SYN rồi nhận RST ngay | Port đóng, hoặc firewall từ chối |
| Bắt tay xong, gói nhỏ qua, gói lớn gửi lại mãi | Lỗi MTU |
| Nhiều **retransmission** rải rác | Mất gói: link lỗi, nghẽn, duplex lệch, Wi-Fi yếu |
| **Zero window** từ một bên | Ứng dụng bên đó đọc không kịp. Không phải lỗi mạng |
| Bắt tay nhanh, gửi request rồi chờ lâu mới có dữ liệu | Server xử lý chậm. Không phải lỗi mạng |

Nguồn: [RFC 9293: RST và zero window](https://www.rfc-editor.org/rfc/rfc9293.html), [Cisco: lỗi port, duplex lệch](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/12027-53.html)

Trong Wireshark, các bộ lọc hay dùng là ([bảng field TCP](https://www.wireshark.org/docs/dfref/t/tcp.html)):

```
ip.addr == 10.0.20.7 && tcp.port == 443
tcp.flags.syn == 1
tcp.flags.reset == 1
tcp.analysis.retransmission
tcp.analysis.zero_window
```

Khi bắt gói, nhớ hai điều:

- Bắt ở **hai đầu cùng lúc** nếu được. Một đầu chỉ cho biết gói đã gửi đi, hai đầu mới cho biết gói mất ở đâu.
- File capture có thể chứa mật khẩu, cookie và dữ liệu khách hàng. Lọc trước khi bắt, và đừng gửi file lên nơi công cộng.

## "Mạng chậm": tách thời gian ra từng phần

User báo "mạng chậm" là câu khó trả lời nhất, vì chữ "chậm" quá mơ hồ. Đừng đáp "ping vẫn tốt". Hãy đo xem chậm ở đoạn nào. `curl` có sẵn từ Windows 10 bản 1803 (trong PowerShell gõ `curl.exe`):

```
curl.exe -s -o NUL -w "dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  first %{time_starttransfer}  total %{time_total}\n" https://web.example/
```

Các số này **cộng dồn từ lúc bắt đầu** ([curl: --write-out](https://curl.se/docs/manpage.html#-w)), nên bạn phải lấy hiệu giữa hai mốc liền nhau mới ra thời gian của từng đoạn. Trên Linux thì đổi `NUL` thành `/dev/null`.

| Đoạn | Cách tính | Dài nghĩa là |
|---|---|---|
| Hỏi DNS | dns | DNS chậm hoặc server DNS đầu tiên đã chết |
| Đường mạng | tcp trừ dns | Độ trễ mạng, khoảng một vòng đi về |
| Server nghĩ | first trừ tls | Ứng dụng hoặc database chậm |
| Tải dữ liệu | total trừ first | Băng thông, mất gói, hoặc file quá lớn |

Ví dụ `dns 0.004  tcp 0.016  tls 0.045  first 3.210  total 3.260`: mạng mất 12 ms, còn server mất hơn 3 giây. Đưa dòng này cho đội ứng dụng thì hết tranh cãi.

Nếu đúng là do mạng, bạn xem tiếp ba chỗ: băng thông link có chạm trần giờ cao điểm không, port có lỗi CRC hay output drops không, đường đi có vừa đổi sang tuyến dài hơn không.

## Lỗi MTU: ping được, web treo

Dấu hiệu đặc trưng: kết nối mở được, đăng nhập SSH được, nhưng tải trang, gửi file hay gõ `ls` ở thư mục nhiều file thì đứng. Lý do là gói nhỏ qua được còn gói lớn thì không. Lỗi này hay gặp ngay sau khi thêm VPN, PPPoE hoặc VXLAN, vì chúng ăn bớt chỗ trong gói.

[[hinh:ts-mtu]]

Để đo MTU thật, bạn gửi gói có DF (cờ cấm cắt nhỏ gói) rồi giảm kích thước dần cho tới khi qua được:

```
Windows:  ping -f -l 1418 10.20.1.10
Linux:    ping -M do -s 1418 10.20.1.10

MTU = số lớn nhất còn qua + 28   (IP 20 + ICMP 8)
MSS = MTU - 40                   (IPv4 20 + TCP 20, IPv6 thì trừ 60)
```

Sửa theo thứ tự ưu tiên: trước hết cho **ICMP type 3 code 4** đi qua, để hai đầu tự dò được MTU. Chưa đủ thì làm **MSS clamping** trên thiết bị VPN. Đừng xoá cờ DF nếu còn cách khác.

Nguồn: [Microsoft: ping](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ping), [RFC 1191: Path MTU Discovery](https://www.rfc-editor.org/rfc/rfc1191.html), [Cisco: MTU, MSS và PMTUD với GRE và IPsec](https://www.cisco.com/c/en/us/support/docs/ip/generic-routing-encapsulation-gre/25885-pmtud-ipfrag.html)

## Sửa và đóng sự cố

Tìm ra nguyên nhân rồi, cách sửa cũng cần kỷ luật, không thì bạn dễ làm hỏng thêm:

1. **Đổi một thứ một lần.** Đổi ba thứ cùng lúc mà chạy lại thì không biết cái nào có tác dụng.
2. **Ghi trạng thái trước khi đổi** và biết chắc cách quay lại. Trên Cisco có thể đặt `reload in 10` trước khi sửa từ xa.
3. **Ưu tiên khôi phục dịch vụ.** Chuyển sang đường dự phòng trước, tìm nguyên nhân sau, nhưng nhớ lưu log và capture trước khi khởi động lại thiết bị.
4. **Thử lại bằng đúng việc người dùng làm**, không chỉ ping.
5. **Ghi lại**: dấu hiệu, nguyên nhân, cách sửa, cách phát hiện sớm hơn lần sau.

> Khi phỏng vấn gặp câu "user báo mạng chậm, bạn làm gì?", hãy trả lời theo đúng khung này: hỏi phạm vi, đo từng đoạn, khoanh vùng, đưa bằng chứng. Người hỏi muốn thấy cách nghĩ, không phải danh sách lệnh.

# Quiz

### Mở port 443 tới server thì báo connection refused ngay lập tức. Kết luận hợp lý nhất?
- [x] Đường đi thông hai chiều, dịch vụ không nghe port đó hoặc có thiết bị chủ động từ chối
- [ ] Firewall đang bỏ gói im lặng
- [ ] Sai default gateway trên máy người dùng
- [ ] DNS trả sai IP nên không có ai trả lời
> "Refused" nghĩa là có RST trả về, tức là gói đã tới nơi và có ai đó trả lời. Gói bị bỏ im lặng thì kết quả phải là timeout.

### Kết quả curl: dns 0.003, tcp 0.015, tls 0.040, first 4.100, total 4.150. Chậm ở đâu?
- [x] Server xử lý request
- [ ] DNS
- [ ] Độ trễ đường mạng
- [ ] Băng thông tải về
> Các số cộng dồn nên phải lấy hiệu. Từ tls tới first mất hơn 4 giây, trong khi mạng chỉ mất 12 ms.

### Chỉ người dùng ở một VLAN mất mạng, VLAN khác trên cùng switch vẫn chạy. Nên nhìn đâu trước?
- [x] Gateway, DHCP, trunk và policy của VLAN đó
- [ ] Đường ISP
- [ ] Nguồn điện của switch
- [ ] DNS công cộng
> Các VLAN khác vẫn chạy nghĩa là những thứ dùng chung như ISP và nguồn điện vẫn ổn. Lỗi nằm ở thứ riêng của VLAN đó.

### SSH vào server qua VPN được, nhưng gõ lệnh in ra nhiều chữ là treo. Nghi gì?
- [x] MTU nhỏ hơn trên đường VPN và ICMP bị chặn
- [ ] Sai mật khẩu SSH
- [ ] Server hết RAM
- [ ] Thiếu default route
> Gói nhỏ qua được, gói lớn không qua là dấu hiệu điển hình của lỗi MTU.

### Ping có DF với 1372 byte data thì qua, 1373 thì không. MTU của đường đi là bao nhiêu?
- [x] 1400
- [ ] 1372
- [ ] 1412
- [ ] 1344
> Lấy 1372 cộng 28 byte header (IP 20 và ICMP 8) ra MTU.

### Capture có nhiều gói zero window từ phía server. Nói gì với đội server?
- [x] Ứng dụng trên server đọc dữ liệu không kịp
- [ ] Đường mạng đang mất gói
- [ ] Firewall chặn port
- [ ] MTU sai
> Zero window là bên nhận báo "bộ đệm đầy, đừng gửi nữa". Mạng chỉ chuyển lời, nên lỗi nằm ở ứng dụng.

### Traceroute có chặng thứ 3 là dấu *, các chặng sau và đích vẫn trả lời. Nên làm gì?
- [x] Bỏ qua, router đó chỉ không trả lời traceroute
- [ ] Báo ISP là chặng 3 đang hỏng
- [ ] Đổi default gateway
- [ ] Khởi động lại router ở chặng 3
> Gói vẫn đi qua chặng đó tới đích, nên nó không hỏng. Nhiều router hạn chế hoặc tắt việc trả lời ICMP.

### Đã biết cách sửa nhưng phải làm từ xa trên router duy nhất của chi nhánh. Việc nào nên làm trước?
- [x] Chuẩn bị đường lui, ví dụ đặt reload in 10 trước khi đổi
- [ ] Lưu cấu hình mới vào startup-config ngay khi gõ xong
- [ ] Đổi hết các chỗ nghi ngờ một lượt cho nhanh
- [ ] Xoá log cũ cho dễ đọc
> Nếu lệnh mới làm mất kết nối, router tự khởi động lại với cấu hình cũ. Lưu ngay thì mất luôn đường lui. Sửa xong và đã thử thì nhớ reload cancel.
