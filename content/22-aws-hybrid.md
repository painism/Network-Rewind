---
id: aws-hybrid
level: 5
port: Hybrid
title: "AWS hybrid: nối trụ sở với cloud"
summary: Site-to-Site VPN, Direct Connect, Transit Gateway, và những chỗ hay hỏng khi ghép on-prem với VPC.
labs:
---

## Chọn đường nối

Công ty bạn có mạng nội bộ (on-prem) và một số VPC trên AWS. Muốn hai bên nói chuyện với nhau thì phải có một đường nối. AWS cho hai lựa chọn chính, và chúng khác nhau ở chỗ gói tin đi đâu.

| | Site-to-Site VPN | Direct Connect |
|---|---|---|
| Đi qua | Internet | Đường riêng tới điểm kết nối của AWS |
| Có ngay không | Có, dựng trong ngày | Không, phải chờ kéo đường |
| Băng thông | Tới 1,25 Gbps mỗi tunnel. Loại large bandwidth tới 5 Gbps, chỉ dùng với Transit Gateway hoặc Cloud WAN | 1, 10, 100, 400 Gbps. Mua qua đối tác (hosted) thì có các mức từ 50 Mbps tới 25 Gbps |
| Độ trễ | Lên xuống theo Internet | Ổn định hơn |
| Mã hoá | Có, IPsec | **Mặc định không**. Cần mã hoá tới tận AWS thì chạy IPsec bên trong. MACsec chỉ mã hoá chặng tới điểm Direct Connect, và chỉ có trên dedicated connection 10, 100, 400 Gbps |

Cách đi phổ biến: bắt đầu bằng VPN vì dựng nhanh. Khi traffic lớn hoặc cần ổn định hơn thì thêm Direct Connect, và giữ VPN lại làm đường dự phòng.

Chỗ này hay nhầm: "đường riêng" nghe như đã được mã hoá, nhưng Direct Connect mặc định không mã hoá gì cả. Riêng không có nghĩa là kín.

### Dự phòng cho Direct Connect

Một đường cáp thì đứt là mất kết nối. Vì vậy Direct Connect cần nhiều hơn một đường, và AWS chia ba mức:

- **Development and test**: nhiều kết nối trên các thiết bị khác nhau, nhưng cùng một địa điểm. Hỏng cả địa điểm là mất.
- **High resiliency**: hai kết nối ở hai địa điểm. SLA 99,9%.
- **Maximum resiliency**: kết nối riêng trên các thiết bị riêng, ở nhiều địa điểm. SLA 99,99%.

Nguồn: [AWS: Site-to-Site VPN quotas](https://docs.aws.amazon.com/vpn/latest/s2svpn/vpn-limits.html), [AWS: Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html), [AWS: Mã hoá trên Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/encryption-in-transit.html), [AWS: Resiliency Toolkit](https://docs.aws.amazon.com/directconnect/latest/UserGuide/resiliency_toolkit.html)

## Site-to-Site VPN: luôn có hai tunnel

Trước hết làm quen với tên gọi, vì AWS đặt tên khá dễ lẫn:

- **Customer gateway device** là thiết bị thật của bạn, ví dụ FortiGate. **Customer gateway** chỉ là bản khai báo IP và AS của thiết bị đó trên AWS.
- **Virtual private gateway (VGW)** là đầu VPN phía AWS, gắn vào **một** VPC.
- **Transit gateway (TGW)** cũng là đầu VPN phía AWS, nhưng dùng chung cho nhiều VPC.

Mỗi kết nối VPN có **hai tunnel**, tới hai đầu khác nhau của AWS. Lý do: AWS thỉnh thoảng hạ một tunnel để bảo trì. Nếu bạn chỉ dựng một cái thì đúng lúc đó mất kết nối, nên phải dựng cả hai.

[[hinh:aws-hybrid-vpn]]

Có năm điểm cần nắm khi vận hành hai tunnel này.

**Định tuyến.** Nên dùng BGP để route tự chuyển khi một tunnel chết. Static cũng chạy, nhưng đừng trộn hai kiểu: đã dùng BGP thì không khai static được trên cùng kết nối.

**Chiều về.** AWS tự chọn một tunnel để gửi gói về phía bạn. Gói đi tunnel 1 mà trả lời về tunnel 2 thì FortiGate có thể bỏ, vì đó là asymmetric routing (đường đi và đường về khác nhau). Fortinet hướng dẫn chọn hẳn một tunnel chính bằng BGP: quảng bá route qua tunnel phụ với AS path dài hơn hoặc MED cao hơn, và ưu tiên cùng tunnel đó ở chiều đi. AWS thì khuyên ngược lại: để thiết bị **chấp nhận asymmetric routing** và không prepend. Bạn chỉ cần ép tunnel chính khi thiết bị không chịu được asymmetric.

**Chọn tunnel ưu tiên.** AWS xét **tunnel còn sống** trước mọi thứ khác. Sau đó route cụ thể hơn thắng. Cùng prefix trên VGW thì thứ tự là Direct Connect (BGP), rồi VPN static, rồi VPN BGP. Giữa các VPN BGP thì so AS path, rồi MED.

**Cộng băng thông (ECMP).** Chạy nhiều tunnel song song để cộng băng thông chỉ có với **transit gateway và BGP**. VGW không hỗ trợ.

**Ai khởi tạo.** Mặc định phía bạn phải khởi tạo IKE. Tunnel không có traffic mà cũng không ai khởi tạo thì sẽ down. Đây không phải lỗi cấu hình, nên đừng đi sửa cấu hình khi thấy tunnel down lúc rảnh.

Nguồn: [AWS: Site-to-Site VPN hoạt động thế nào](https://docs.aws.amazon.com/vpn/latest/s2svpn/how_it_works.html), [AWS: Route priority của VPN](https://docs.aws.amazon.com/vpn/latest/s2svpn/vpn-route-priority.html), [AWS: Customer gateway device](https://docs.aws.amazon.com/vpn/latest/s2svpn/your-cgw.html), [AWS: Khởi tạo tunnel](https://docs.aws.amazon.com/vpn/latest/s2svpn/initiate-vpn-tunnels.html), [Fortinet: Hai tunnel tới AWS](https://community.fortinet.com/fortigate-3/technical-tip-how-to-fix-the-random-load-balancing-traffic-issue-on-redundant-active-ipsec-tunnels-between-fortigate-and-aws-vpg-136945)

## MTU qua VPN

IPsec thêm header vào mỗi gói, nên chỗ còn lại cho dữ liệu nhỏ đi. Gói quá lớn so với đường đi thì bị cắt hoặc bị bỏ. VPN của AWS có MTU **tối đa 1446** và MSS **tối đa 1406**. Con số thật tuỳ thuật toán mã hoá và NAT-T:

| Mã hoá | NAT-T | MTU | MSS (IPv4) |
|---|---|---|---|
| AES-GCM-16 | tắt | 1446 | 1406 |
| AES-GCM-16 | bật | 1438 | 1398 |
| AES-CBC, SHA1 hoặc SHA2-256 | tắt | 1438 | 1398 |
| AES-CBC, SHA1 hoặc SHA2-256 | bật | 1422 | 1382 |
| AES-CBC, SHA2-384 | tắt hoặc bật | 1422 | 1382 |
| AES-CBC, SHA2-512 | tắt | 1422 | 1382 |
| AES-CBC, SHA2-512 | bật | 1406 | 1366 |

Đường VPN này **không hỗ trợ Path MTU Discovery**, tức là hai đầu không tự dò ra kích thước phù hợp được. Đừng trông vào việc đó.

Vì vậy bạn đặt MSS ngay trên thiết bị của mình. Ví dụ dưới dùng AES-GCM, không NAT-T. Trường hợp khác thì thay số theo bảng:

```
! Cisco IOS, trên interface tunnel
interface Tunnel1
 ip mtu 1446
 ip tcp adjust-mss 1406

# FortiGate, trên policy đi vào tunnel
config firewall policy
    edit <id>
        set tcp-mss-sender 1406
        set tcp-mss-receiver 1406
    next
end
```

Quên bước này thì bạn sẽ gặp đúng lỗi "ping được, web treo". Có thêm một bẫy khi nâng cấp: FortiOS từ 7.6.0 trở xuống tự hạ MSS cho traffic vào IPsec, từ 7.6.1 thì không. Nên nâng cấp xong, lỗi này có thể mới lộ ra. Cách chẩn đoán có ở bài Troubleshooting, kèm lab.

Nguồn: [AWS: Site-to-Site VPN quotas](https://docs.aws.amazon.com/vpn/latest/s2svpn/vpn-limits.html), [AWS: Best practices cho customer gateway](https://docs.aws.amazon.com/vpn/latest/s2svpn/cgw-best-practice.html), [Fortinet: Đặt TCP MSS](https://community.fortinet.com/fortigate-3/technical-tip-setting-tcp-mss-value-96548)

## Nhiều VPC: peering hay Transit Gateway

Khi có nhiều VPC cần nói chuyện với nhau, bạn có hai cách nối.

**VPC peering** nối từng cặp VPC. Nó không **bắc cầu** được: A nối B, B nối C thì A vẫn không tới được C. Nó cũng không cho mượn VPN, Internet Gateway hay NAT Gateway của VPC bên kia. Và hai VPC trùng dải IP thì không peering được.

**Transit Gateway** là một router trung tâm. Mỗi VPC, mỗi VPN cắm vào nó là một **attachment**.

Chọn thế nào: vài VPC, ít thay đổi thì peering là đủ. Nhiều VPC, hoặc có nối về on-prem, thì dùng Transit Gateway cho đỡ rối.

### Association và propagation

Transit Gateway có hai khái niệm rất dễ lẫn, nên phân biệt cho kỹ:

- **Association**: attachment này dùng route table nào để **tra đường đi**. Mỗi attachment chỉ gắn với một bảng.
- **Propagation**: attachment này **quảng bá dải IP của nó** vào những bảng nào.

Nhờ hai thứ này, muốn tách prod và dev mà vẫn cho cả hai dùng chung hạ tầng thì bạn làm bằng hai route table, không cần thêm firewall.

> Chỗ quên nhiều nhất: Transit Gateway biết đường rồi, nhưng **route table của subnet trong VPC** vẫn phải thêm dòng trỏ về Transit Gateway. Thiếu dòng đó thì gói tới được EC2 mà không về được.

Nguồn: [AWS: VPC peering basics](https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html), [AWS: Transit gateway hoạt động thế nào](https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html)

## Đặt FortiGate trong AWS

Lý do hay gặp: muốn IPS, lọc ứng dụng, hoặc quản lý chung một bộ policy với on-prem. Mô hình phổ biến là một **VPC firewall** riêng, và Transit Gateway đẩy traffic giữa các VPC qua đó.

[[hinh:aws-inspection]]

Có hai thứ bắt buộc làm, thiếu là hỏng:

1. Tắt **source/destination check** trên card mạng của firewall. Mặc định EC2 bỏ mọi gói không gửi từ nó hoặc tới nó, mà firewall thì sống bằng gói của người khác.
2. Bật **appliance mode** trên attachment của VPC firewall khi có firewall ở nhiều AZ. Không bật thì chiều đi và chiều về có thể vào hai firewall khác nhau, và firewall thứ hai không có session nên bỏ gói.

HA cũng khác on-prem. VPC không có broadcast nên không chuyển IP bằng gratuitous ARP được. Failover phải dựa vào gọi API để đổi route hoặc chuyển IP, hoặc đặt load balancer phía trước. Bạn đọc đúng tài liệu của hãng cho mô hình mình chọn.

Nguồn: [AWS: Appliance trong shared services VPC](https://docs.aws.amazon.com/vpc/latest/tgw/transit-gateway-appliance-scenario.html), [AWS: Network interface](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-eni.html)

## DNS giữa hai bên

Mạng thông mà tên không ra IP thì người dùng vẫn thấy "không vào được". Nên DNS phải nối giữa hai bên, và Route 53 Resolver lo việc đó bằng hai loại endpoint, đặt tên theo hướng nhìn từ VPC:

- **Inbound endpoint**: on-prem hỏi tên trong AWS. DNS của công ty forward zone nội bộ của AWS vào đây.
- **Outbound endpoint**: máy trong VPC hỏi tên on-prem, ví dụ `corp.example`. Cần thêm rule forward về DNS của công ty.

Firewall phải mở port 53 cả UDP và TCP giữa hai bên.

Nguồn: [AWS: Route 53 Resolver endpoints](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resolver-overview-DSN-queries-to-vpc.html)

## Danh sách kiểm trước khi bàn giao

Chạy qua từng mục này trước khi báo xong. Mỗi mục là một chỗ đã có người quên.

1. Dải IP không trùng nhau giữa on-prem và mọi VPC.
2. Cả hai tunnel up, đã thử tắt từng tunnel.
3. Route đủ **bốn chỗ**: thiết bị on-prem, Transit Gateway hoặc VGW, route table của subnet, và route về trong LAN on-prem.
4. Security Group và NACL cho dải IP on-prem.
5. MSS đã chỉnh, đã thử tải một file lớn chứ không chỉ ping.
6. DNS hai chiều.
7. Có cảnh báo khi một tunnel xuống. Mất một tunnel thì người dùng không biết, tới lúc mất cái thứ hai mới sập.

# Quiz

### Kết nối Site-to-Site VPN của AWS có bao nhiêu tunnel, và nên làm gì với chúng?
- [x] Hai tunnel, dựng cả hai
- [ ] Một tunnel, AWS tự dự phòng phía sau
- [ ] Hai tunnel, chỉ dựng cái đầu cho đơn giản
- [ ] Bốn tunnel, mỗi AZ một cái
> AWS có thể hạ một tunnel để bảo trì. Chỉ dựng một tunnel thì thỉnh thoảng bạn sẽ mất kết nối.

### VPN về Transit Gateway đã up, BGP đã up, gói tới được EC2 nhưng không có trả lời. Nghi chỗ nào trước?
- [x] Route table của subnet chưa có dải on-prem trỏ về Transit Gateway
- [ ] Pre-shared key sai
- [ ] Transit Gateway chưa học được dải của VPC
- [ ] Thiếu NAT Gateway
> Gói đã tới EC2 nghĩa là VPN và chiều đi đều ổn. Lỗi nằm ở chiều về: BGP không tự điền route vào route table của VPC khi dùng Transit Gateway.

### Cần cộng băng thông của nhiều tunnel VPN vào AWS. Điều kiện là gì?
- [x] Transit Gateway và BGP
- [ ] Virtual private gateway và static route
- [ ] Virtual private gateway và BGP
- [ ] Direct Connect gateway và static route
> ECMP chỉ có trên kết nối VPN của Transit Gateway dùng định tuyến động (BGP).

### VPC A peering với B, B peering với C. Máy ở A gọi máy ở C thì sao?
- [x] Không được, peering không bắc cầu
- [ ] Được nếu Security Group cho phép
- [ ] Được nếu thêm route ở B
- [ ] Được vì cùng một Region
> Muốn thông thì peering trực tiếp A với C, hoặc chuyển sang Transit Gateway.

### Công ty yêu cầu mọi dữ liệu lên AWS phải mã hoá và vừa mua Direct Connect. Nói gì với họ?
- [x] Direct Connect mặc định không mã hoá, cần thêm IPsec hoặc MACsec
- [ ] Đường riêng nên coi như đã mã hoá
- [ ] Direct Connect dùng sẵn IPsec
- [ ] Chỉ cần bật BGP MD5
> Đường riêng không có nghĩa là mã hoá. BGP MD5 chỉ xác thực phiên BGP chứ không mã hoá dữ liệu.

### Firewall chạy trên EC2 nhận được gói nhưng không chuyển tiếp được gói nào. Policy đã cho phép. Kiểm tra gì?
- [x] Source/destination check trên card mạng còn bật
- [ ] Elastic IP của firewall
- [ ] Số lượng NAT Gateway
- [ ] Phiên bản IKE
> EC2 mặc định bỏ gói không phải của nó. Dùng làm router, NAT hay firewall thì phải tắt kiểm tra này.

### Hai firewall ở hai AZ sau Transit Gateway. Kết nối giữa hai VPC lúc được lúc không, tuỳ máy. Cách sửa?
- [x] Bật appliance mode trên attachment của VPC firewall
- [ ] Bật appliance mode trên attachment của VPC ứng dụng
- [ ] Đổi BGP sang static
- [ ] Giảm MSS xuống 1300
> Appliance mode giữ cả hai chiều của một flow đi vào cùng một firewall. Không có nó, gói về có thể rơi vào firewall chưa có session và bị bỏ.
