---
id: aws
level: 5
port: VPC
title: "AWS VPC: mạng trong cloud"
summary: VPC, subnet, route table, Internet Gateway và NAT Gateway, nhìn bằng mắt người đã biết routing.
labs:
---

## Những thứ đã biết, tên gọi mới

Cloud không đổi cách mạng hoạt động. Bạn vẫn có subnet, route và firewall, chỉ khác là không có dây và không có switch để cấu hình. Bảng dưới đây dịch từ thứ bạn đã quen sang tên gọi trên AWS:

| Ở on-prem | Trên AWS | Khác ở đâu |
|---|---|---|
| Cả mạng của một site | **VPC** | Một dải IP riêng trong một Region |
| VLAN và subnet | **Subnet** | Nằm gọn trong một Availability Zone (AZ), không kéo qua AZ khác |
| Router | **Route table** | Không có con router để đăng nhập, chỉ có bảng route gắn vào subnet |
| Đường ra Internet | **Internet Gateway** | Gắn vào VPC, AWS tự lo dự phòng |
| Firewall trên máy | **Security Group** | Stateful, gắn vào card mạng |
| ACL trên interface | **Network ACL** | Stateless, gắn vào subnet |
| DHCP, DNS nội bộ | Có sẵn trong VPC | Máy tự nhận IP, DNS nằm ở địa chỉ gốc của VPC cộng 2 |

Có hai điểm người quen mạng truyền thống hay vấp.

Thứ nhất, **không có broadcast**. Những thứ dựa vào broadcast hay gratuitous ARP để chuyển IP (như cặp HA tự làm) không chạy nguyên xi trên VPC.

Thứ hai, **AZ là đơn vị hỏng**. Một AZ có thể chết cả cụm, nên dự phòng nghĩa là có mặt ở ít nhất hai AZ, tức là ít nhất hai subnet cho mỗi lớp.

## Chia IP cho VPC

Chọn dải IP cho VPC là quyết định khó sửa nhất, nên làm đúng ngay từ đầu.

- Dải IPv4 của VPC từ **/16 tới /28**, subnet cũng vậy. Nên dùng dải private RFC 1918.
- Dải đã tạo **không nới rộng hay thu hẹp được**. Chỉ có thể gắn thêm dải phụ, và AWS giới hạn dải nào gắn được: VPC dùng 10.x thì không thêm được 172.16.0.0/12 hay 192.168.0.0/16.

Mỗi subnet AWS giữ lại **5 địa chỉ**. Ví dụ với `10.0.1.0/24`: `.0` là network, `.1` là router của VPC, `.2` dành cho DNS, `.3` để dành, `.255` là broadcast (dù VPC không hỗ trợ broadcast). Còn dùng được 251.

Chỗ này hay nhầm khi tính subnet nhỏ. Ở on-prem bạn chỉ trừ 2 địa chỉ, nhưng trên AWS trừ 5. Subnet /28 vì vậy chỉ còn 11 địa chỉ, không phải 14. Load balancer và một số dịch vụ khác cũng ăn IP trong subnet, nên đừng chia sát quá.

> Quan trọng nhất với hybrid: dải IP của VPC không được trùng với trụ sở, chi nhánh và các VPC khác. Trùng rồi thì chỉ còn cách NAT hoặc dựng lại. Xin dải từ người quản lý IP của công ty trước khi bấm Create VPC.

Nguồn: [AWS: VPC CIDR blocks](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-cidr-blocks.html), [AWS: Subnet CIDR blocks](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html)

## Public hay private là do route table

Subnet không có công tắc "public". Nó là public khi route table gắn với nó có dòng `0.0.0.0/0` trỏ tới Internet Gateway. Tên subnet có đặt chữ "public" hay không cũng không thay đổi gì.

```
Route table của public subnet          Route table của private subnet
10.0.0.0/16   local                    10.0.0.0/16   local
0.0.0.0/0     igw-xxxx                 0.0.0.0/0     nat-xxxx
```

Cách đọc hai bảng trên:

- Dòng **local** luôn có sẵn, cho mọi subnet trong VPC nói chuyện với nhau.
- Mỗi subnet gắn với đúng một route table. Không gắn gì thì nó dùng **main route table**. Chỗ này hay nhầm: bạn sửa một route table mà subnet không hề dùng tới, rồi thắc mắc vì sao không có tác dụng.
- Route được chọn theo **longest prefix match**, như router bình thường. Cùng prefix thì static thắng route học được (propagated). Có một ngoại lệ: route học được dù cụ thể hơn cũng không thắng được route `local` của VPC.

Để một EC2 ra Internet bằng IPv4 cần **đủ ba thứ**: Internet Gateway đã gắn vào VPC, route `0.0.0.0/0` tới nó, và public IP hoặc Elastic IP trên máy. Thiếu một là không ra được.

[[hinh:aws-vpc]]

Nguồn: [AWS: Subnet route tables](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-route-tables.html), [AWS: Route priority](https://docs.aws.amazon.com/vpc/latest/userguide/route-tables-priority.html), [AWS: Internet gateways](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html)

## NAT Gateway: cho ra, không cho vào

Máy ở private subnet không có public IP, nên cần ai đó đổi địa chỉ hộ khi chúng ra Internet. Đó là việc của NAT Gateway: nó làm PAT cho private subnet, giống policy có NAT trên FortiGate. Những điều cần nhớ:

- NAT Gateway public loại **zonal** phải nằm ở **public subnet** và có Elastic IP. Đặt nhầm vào private subnet thì chính nó cũng không ra được Internet.
- Loại zonal nằm trong một AZ. AWS khuyên mỗi AZ một cái, private subnet của AZ nào dùng cái của AZ đó.
- AWS có thêm loại **regional**, tự mở rộng theo AZ và không cần public subnet, nhưng không làm private NAT. Dùng loại nào cũng nên biết loại zonal, vì phần lớn hệ thống đang chạy dùng nó.
- Một public IP chịu được tối đa **55.000 kết nối đồng thời tới cùng một đích** (cùng IP, port và giao thức). Nhiều máy cùng gọi một API thì có thể chạm trần này.
- Kết nối im lặng quá **350 giây** bị xoá. Máy gửi tiếp sẽ nhận RST. Ứng dụng giữ kết nối lâu cần bật TCP keepalive dưới 350 giây.
- **Không gắn được Security Group** vào NAT Gateway.
- Tính phí theo giờ và theo từng GB xử lý. Xem giá trên trang VPC pricing của AWS, vì giá đổi theo Region.

Nguồn: [AWS: NAT gateway basics](https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-basics.html), [AWS: Regional NAT gateways](https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateways-regional.html), [AWS: Troubleshoot NAT gateways](https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-troubleshooting.html)

## VPC endpoint: tới dịch vụ AWS không qua Internet

Vấn đề: private subnet đọc file trên S3 mà đi qua NAT Gateway thì bạn trả phí từng GB. VPC endpoint là đường khác, đi thẳng từ VPC tới dịch vụ AWS. Có hai loại:

| | Gateway endpoint | Interface endpoint |
|---|---|---|
| Dịch vụ | Chỉ S3 và DynamoDB | Rất nhiều dịch vụ, gồm cả S3 |
| Cách hoạt động | Thêm một route vào route table | Một card mạng có IP private trong subnet |
| Phí thêm | Không | Có |
| Gọi được từ on-prem | Không | Có, qua VPN hoặc Direct Connect |

Việc nên làm sớm: VPC nào có máy ở private subnet đọc ghi S3 nhiều thì thêm **S3 gateway endpoint**. Nó không tốn thêm phí mà bớt được phí NAT.

Nguồn: [AWS: Gateway endpoints](https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html), [AWS: Endpoints cho S3](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html)

# Quiz

### Điều gì làm một subnet trên AWS trở thành public subnet?
- [x] Route table của nó có 0.0.0.0/0 trỏ tới Internet Gateway
- [ ] Tên subnet có chữ public
- [ ] Security Group cho phép 0.0.0.0/0
- [ ] Nó nằm trong AZ đầu tiên của Region
> Public hay private chỉ do route table quyết định. Security Group là chuyện lọc gói, không phải chuyện đường đi.

### EC2 ở public subnet, route tới Internet Gateway đúng, Security Group mở hết chiều ra, nhưng không có public IP. Kết quả?
- [x] Không ra được Internet, vì Internet Gateway không có public IP để đổi sang
- [ ] Ra được, vì Internet Gateway tự cấp public IP dùng chung
- [ ] Ra được, nhưng chậm hơn
- [ ] Ra được nếu NACL cho phép
> Internet Gateway chỉ đổi một-một giữa IP private và public IP đã gắn cho máy. Nó không làm PAT như NAT Gateway.

### NAT Gateway public loại zonal, dùng cho private subnet ra Internet, phải đặt ở đâu?
- [x] Ở public subnet
- [ ] Ở chính private subnet đó
- [ ] Ngoài VPC
- [ ] Ở subnet nào cũng được
> Nó cần route tới Internet Gateway để tự ra được Internet.

### Subnet /28 trên AWS còn bao nhiêu địa chỉ gán được cho máy?
- [x] 11
- [ ] 14
- [ ] 16
- [ ] 13
> /28 có 16 địa chỉ, AWS giữ 5. Ở on-prem bạn chỉ trừ 2 nên dễ tính nhầm ra 14.

### Ứng dụng ở private subnet giữ kết nối tới API bên ngoài, cứ để yên khoảng 6 phút rồi gửi tiếp thì bị RST. Nguyên nhân hợp lý nhất?
- [x] NAT Gateway xoá kết nối im lặng quá 350 giây
- [ ] Security Group hết hạn rule
- [ ] Internet Gateway giới hạn 5 phút mỗi kết nối
- [ ] NACL chặn vì gói quá cũ
> 6 phút là 360 giây, vượt ngưỡng 350. Bật TCP keepalive ngắn hơn ngưỡng này.

### Máy ở private subnet đọc ghi S3 rất nhiều và tiền NAT Gateway tăng cao. Nên làm gì trước?
- [x] Thêm S3 gateway endpoint
- [ ] Chuyển các máy sang public subnet
- [ ] Thêm NAT Gateway thứ hai cùng AZ
- [ ] Mở rộng CIDR của VPC
> Gateway endpoint không tính phí thêm, và traffic S3 không còn đi qua NAT Gateway.

### Tạo VPC 10.0.0.0/24 rồi mới thấy thiếu IP. Làm được gì?
- [x] Gắn thêm một dải IPv4 phụ vào VPC
- [ ] Sửa dải hiện có từ /24 thành /16
- [ ] Đổi subnet mask trong hệ điều hành của EC2
- [ ] Bật DHCP relay
> Dải đã tạo không đổi kích thước được, chỉ thêm dải mới được.
