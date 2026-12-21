---
id: aws-sec
level: 5
port: SG, NACL
title: "AWS: Security Group, NACL và cách soi lỗi"
summary: Hai lớp lọc gói của VPC, một cái nhớ kết nối và một cái không, cùng cách đọc Flow Logs để tìm chỗ chặn.
labs: vpc
---

## Security Group và NACL

VPC của AWS có hai lớp lọc gói, và hầu hết sự cố "máy không vào được" đều nằm ở một trong hai. Nếu bạn đã học bài ACL thì phần khó nhất đã có sẵn: NACL giống ACL của Cisco (stateless, không nhớ kết nối), còn Security Group giống firewall (stateful, có nhớ).

Bảng dưới là chỗ để so hai cái cạnh nhau. Đọc kỹ hai dòng "Nhớ kết nối" và "Cách xét", vì hầu hết lỗi bắt nguồn từ đó.

| | Security Group | Network ACL |
|---|---|---|
| Gắn vào | Card mạng của máy | Subnet |
| Nhớ kết nối | Có, chiều về tự qua | Không, phải mở cả chiều về |
| Loại rule | Chỉ có allow | Cả allow và deny |
| Cách xét | Gộp mọi rule lại, có một rule cho là qua | Theo số thứ tự từ nhỏ tới lớn, dừng ở dòng đầu khớp |
| Mặc định khi tạo mới | Chặn hết vào, cho hết ra | Chặn hết cả hai chiều (dòng `*` ở cuối) |

Chỗ này hay nhầm: có hai loại NACL và chúng mặc định khác nhau.

- **NACL mặc định** của VPC cho qua hết. **NACL bạn tự tạo** thì chặn hết cho tới khi bạn thêm rule. Vì vậy, thay NACL mặc định bằng NACL riêng là lúc hay gây sự cố: subnet đang chạy bình thường bỗng mất mạng.
- **Security Group mặc định** cho các máy cùng nhóm nói chuyện với nhau, còn lại chặn chiều vào.

Nguồn: [AWS: Security groups](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html), [AWS: Network ACL basics](https://docs.aws.amazon.com/vpc/latest/userguide/nacl-basics.html), [AWS: Default network ACL](https://docs.aws.amazon.com/vpc/latest/userguide/default-network-acl.html)

## Chiều về và ephemeral port

Vì NACL không nhớ kết nối, bạn phải tự mở cả chiều trả lời. Muốn mở đúng thì cần biết gói trả lời đi về port nào.

Khách mở web từ một port ngẫu nhiên, ví dụ 51000, tới port 443 của server. Gói trả lời đi từ 443 về **51000**. Port ngẫu nhiên kiểu này gọi là ephemeral port. NACL không nhớ rằng 51000 vừa được dùng, nên phải có rule cho cả dải port đó.

[[hinh:aws-sg-nacl]]

Dải port này tuỳ vào bên mở kết nối:

| Bên mở kết nối | Dải port nguồn |
|---|---|
| Linux (gồm Amazon Linux) | 32768-61000 |
| Windows Server 2008 trở lên | 49152-65535 |
| NAT Gateway, Elastic Load Balancing, Lambda | 1024-65535 |

Nếu không biết khách dùng hệ gì, hãy mở **1024-65535** cho chiều trả lời.

Nguồn: [AWS: Custom network ACLs](https://docs.aws.amazon.com/vpc/latest/userguide/custom-network-acl.html)

## Dùng cái nào cho việc gì

Hai lớp lọc không cần dùng đều tay. Cách chia việc thường gặp:

- Lọc chính bằng **Security Group**. Để NACL mặc định cho tới khi có lý do rõ ràng.
- Dùng **NACL** khi cần deny: chặn một dải IP phá hoại, hoặc chặn cứng giữa hai subnet dù ai đó lỡ mở Security Group. Security Group không có deny nên không làm được việc này.

Một mẹo viết rule đáng nhớ: lấy **Security Group khác làm nguồn** thay vì gõ IP. Ví dụ database cho port 3306 từ nhóm `sg-web`. Khi thêm máy web mới, bạn chỉ cần gắn nó vào `sg-web`, không phải sửa rule.

```
sg-alb   inbound  443   từ 0.0.0.0/0
sg-web   inbound  8080  từ sg-alb
sg-db    inbound  3306  từ sg-web
```

Mỗi lớp chỉ nhận từ lớp ngay trước nó. Đây là cách làm segmentation trên AWS mà không cần chia thật nhiều subnet.

> Đừng mở SSH (22) hay RDP (3389) cho 0.0.0.0/0. Quản trị qua VPN, qua bastion, hoặc AWS Systems Manager Session Manager.

## Đọc VPC Flow Logs

Khi sự cố xảy ra, bạn cần biết gói có tới card mạng không và bị ai chặn. Flow Logs trả lời đúng câu đó. Nó ghi lại từng luồng ở card mạng, nhưng **không có nội dung gói**: chỉ có ai nói với ai, port nào, được hay không.

Một dòng theo định dạng mặc định:

```
2 123456789012 eni-0a1b 203.0.113.50 10.0.1.10 51000 443 6 3 180 1700000000 1700000060 ACCEPT OK
```

Thứ tự trường: version, account, card mạng, **IP nguồn, IP đích, port nguồn, port đích**, protocol (6 là TCP, 17 là UDP, 1 là ICMP), số gói, số byte, giờ bắt đầu, giờ kết thúc, **ACCEPT hoặc REJECT**, trạng thái log.

Đối chiếu với dòng trên: khách 203.0.113.50 từ port 51000 gọi vào 10.0.1.10 port 443 bằng TCP, và luồng này được ACCEPT.

Từ log, bạn suy ra chỗ hỏng theo bảng sau:

| Thấy trong log | Nghĩ tới |
|---|---|
| Chiều vào REJECT | Security Group hoặc NACL chặn chiều vào |
| Chiều vào ACCEPT, chiều ra REJECT | **NACL** chặn gói trả lời. Security Group không chặn gói trả lời |
| Chiều vào ACCEPT, không có chiều ra | Máy không trả lời: dịch vụ chưa chạy, hoặc firewall trong hệ điều hành |
| Không có dòng nào | Gói chưa tới được card mạng: sai route, sai IP, sai DNS |

Log không tức thì, nên đừng kết luận quá sớm. Mặc định log gom tối đa 10 phút, chọn được 1 phút, máy Nitro luôn từ 1 phút trở xuống, rồi thêm vài phút để giao log. Ngoài ra, log không ghi DNS tới server DNS của Amazon, DHCP, ARP, metadata `169.254.169.254` và Time Sync `169.254.169.123`.

Nguồn: [AWS: Flow log records](https://docs.aws.amazon.com/vpc/latest/userguide/flow-log-records.html), [AWS: Ví dụ flow log](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-records-examples.html), [AWS: Giới hạn của flow log](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-limitations.html)

## Thứ tự kiểm tra khi EC2 không kết nối được

Đừng đoán, hãy đi từ ngoài vào trong theo thứ tự này:

1. Máy có **public IP** không, hay đang đi qua NAT Gateway?
2. Subnet đang dùng **route table nào**? Bảng đó có `0.0.0.0/0` không, trỏ đi đâu?
3. **Security Group**: đúng chiều, đúng port, đúng nguồn chưa?
4. **NACL**: còn là mặc định không? Nếu không, xem cả chiều về.
5. Trong **hệ điều hành**: dịch vụ có nghe port đó không, firewall của máy có chặn không?

Nếu không muốn dò tay từng bước, dùng **Reachability Analyzer**. Bạn chọn nguồn và đích, nó phân tích cấu hình rồi chỉ ra thứ đang chặn. Nó đọc cấu hình chứ không biết dịch vụ bên trong máy có chạy hay không, nên bước 5 vẫn phải tự kiểm. Mỗi lần chạy có tính phí.

Nguồn: [AWS: Reachability Analyzer](https://docs.aws.amazon.com/vpc/latest/reachability/what-is-reachability-analyzer.html)

# Quiz

### Security Group cho inbound 443. Có cần thêm rule outbound để gói trả lời của web đi ra không?
- [x] Không, Security Group nhớ kết nối
- [ ] Có, outbound 443
- [ ] Có, outbound 1024-65535
- [ ] Có, outbound cho đúng IP khách
> Security Group là stateful nên gói trả lời tự được qua. Chỉ NACL mới cần rule riêng cho chiều về.

### Flow log của web server: chiều vào port 443 ACCEPT, chiều ra từ port 443 REJECT. Chỗ nào sai?
- [x] NACL thiếu rule outbound cho ephemeral port
- [ ] Security Group thiếu inbound 443
- [ ] Dịch vụ web chưa chạy
- [ ] Thiếu Internet Gateway
> Gói trả lời bị chặn thì chỉ có thể là NACL, vì Security Group đã nhớ kết nối. Nếu dịch vụ chưa chạy thì sẽ không có chiều ra kiểu này.

### Cần chặn riêng IP 203.0.113.50 trong khi web vẫn mở cho mọi người. Dùng gì?
- [x] Rule deny trong NACL, số thứ tự nhỏ hơn rule allow
- [ ] Rule deny trong Security Group
- [ ] Xoá route tới IP đó trong route table
- [ ] Rule deny trong NACL, đặt sau rule allow
> Security Group không có deny. NACL dừng ở dòng đầu khớp, nên rule deny phải có số nhỏ hơn rule allow thì mới được xét trước.

### Vừa tạo NACL mới và gắn vào subnet, chưa thêm rule nào. Chuyện gì xảy ra?
- [x] Mọi traffic vào ra subnet bị chặn
- [ ] Không đổi gì, vì NACL mới mặc định cho qua hết
- [ ] Chỉ chiều vào bị chặn
- [ ] Security Group được dùng thay thế
> NACL tự tạo chỉ có dòng * là deny, nên chặn hết cả hai chiều. Chỉ NACL mặc định của VPC mới cho qua hết.

### Cách viết rule nào tốt nhất cho database chỉ nhận từ các máy web, số lượng máy web thay đổi liên tục?
- [x] Nguồn là Security Group của máy web
- [ ] Nguồn là IP của từng máy web
- [ ] Nguồn là 0.0.0.0/0 và dựa vào mật khẩu database
- [ ] Nguồn là dải IP của cả VPC
> Máy web mới gắn cùng Security Group thì tự được phép, bạn không phải sửa rule.

### Khách không vào được web. Flow log của card mạng không có dòng nào về IP của khách. Nên kiểm tra gì trước?
- [x] DNS, public IP và route, vì gói chưa tới card mạng
- [ ] Rule outbound của Security Group
- [ ] Cấu hình của dịch vụ web
- [ ] Ephemeral port trong NACL
> Gói bị chặn thì vẫn có dòng REJECT, nên không có dòng nào nghĩa là gói chưa tới card mạng. Nhớ chờ đủ thời gian gom log trước khi kết luận.
