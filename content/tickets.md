# Ticket sự cố

Mỗi ticket bắt đầu bằng `## [id] Tên`, rồi tới mô tả, các dữ kiện (`###` kèm khối code), danh sách cách sửa và lời giải (`>`).

## [vlan-moi] VLAN mới không ra Internet

Phòng Marketing vừa có VLAN 30 (10.0.30.0/24). Máy ping được gateway nhưng không ra Internet. Các phòng khác bình thường.

### Debug flow tới 8.8.8.8
```
received a packet(proto=1, 10.0.30.15:1->8.8.8.8:2048) from vlan30. type=8
find a route: gw-203.0.113.1 via wan1
Denied by forward policy check (policy 0)
```

### Bảng route
```
S*  0.0.0.0/0 [10/0] via 203.0.113.1, wan1
C   10.0.1.0/24 is directly connected, lan
C   10.0.30.0/24 is directly connected, vlan30
```

### Danh sách policy
```
ID 1  lan -> wan1   src LAN-NET  dst all  ACCEPT  NAT on
      (implicit deny)
```

- [x] Tạo policy vlan30 → wan1 có NAT
- [ ] Thêm default route cho VLAN 30
- [ ] Đổi DNS của VLAN 30
- [ ] Tăng distance của wan1

> Route đã tìm thấy nên routing ổn. Policy 1 chỉ áp cho interface lan, VLAN 30 rơi vào implicit deny.

## [wan2-rpf] Không truy cập được qua WAN2

Công ty vừa lắp đường Internet thứ hai. User vẫn ra mạng qua wan1 bình thường. Nhưng server giám sát từ Internet không ping được IP của wan2, dù wan2 đã cho phép ping.

### Debug flow từ server giám sát
```
received a packet(proto=1, 192.0.2.50:9->198.51.100.2:2048) from wan2. type=8
reverse path check fail, drop
```

### Bảng route
```
S*  0.0.0.0/0 [10/0] via 203.0.113.1, wan1
C   198.51.100.0/30 is directly connected, wan2
```

### Cấu hình static route
```
edit 1: dst 0.0.0.0/0  device wan1  distance 10  priority 1
edit 2: dst 0.0.0.0/0  device wan2  distance 20  priority 1
```

- [x] Đặt distance wan2 = 10 và số priority lớn hơn wan1
- [ ] Tạo policy wan2 → wan1
- [ ] Bật NAT trên wan2
- [ ] Bật strict-src-check

> Distance 20 khiến route wan2 không active, nên không có đường về nguồn qua wan2. Cùng distance thì cả hai active, còn priority giữ wan1 làm đường chính.

## [vip-policy] Web server public không vào được

Đã tạo VIP 203.0.113.2:443 → 172.16.1.10:443 và policy wan1 → dmz. Khách bên ngoài vẫn không vào được web.

### Debug flow từ ngoài
```
received a packet(proto=6, 192.0.2.80:50112->203.0.113.2:443) from wan1. flag [S]
iprope_in_check() check failed on policy 0, drop
```

### Policy wan1 → dmz
```
edit 12
  set srcintf "wan1"
  set dstintf "dmz"
  set srcaddr "all"
  set dstaddr "all"
  set service "HTTPS"
  set action accept
```

### Cấu hình VIP
```
edit "web-srv"
  set extip 203.0.113.2
  set extintf "wan1"
  set portforward enable
  set extport 443
  set mappedip "172.16.1.10"
  set mappedport 443
```

- [x] Đổi destination của policy 12 thành VIP "web-srv"
- [ ] Đổi mappedport thành 8443
- [ ] Thêm static route tới 203.0.113.2
- [ ] Tắt NAT trên policy lan → wan1

> Không có dòng DNAT trong debug. VIP chưa được policy nào dùng nên gói bị coi là gửi cho chính FortiGate.

## [acl-dhcp] Gắn ACL xong máy mất IP

Sáng nay gắn ACL chiều in trên Vlan10 để chặn user sang VLAN server. Máy đang chạy vẫn ổn, nhưng máy bật lên sau đó không nhận được IP.

### show access-lists
```
Extended IP access list USERS-IN
  10 deny ip 10.0.10.0 0.0.0.255 10.0.20.0 0.0.0.255 (41 matches)
  20 permit ip 10.0.10.0 0.0.0.255 any (90412 matches)
```

### ipconfig trên máy lỗi
```
Autoconfiguration IPv4 Address : 169.254.77.12
Subnet Mask                    : 255.255.0.0
```

### show run interface Vlan10
```
interface Vlan10
 ip address 10.0.10.1 255.255.255.0
 ip helper-address 10.0.99.10
 ip access-group USERS-IN in
```

- [x] Thêm permit udp any any eq 67 lên đầu ACL
- [ ] Đổi ACL sang chiều out
- [ ] Tăng DHCP lease time
- [ ] Bỏ ip helper-address

> DHCP Discover có source 0.0.0.0, không khớp 10.0.10.0/24 nên dính implicit deny. Máy cũ vẫn chạy vì còn lease.

## [ospf-mtu] OSPF kẹt EXSTART

Thay router chi nhánh xong, OSPF thấy neighbor nhưng mãi không lên Full. Chi nhánh không học được route nào.

### show ip ospf neighbor
```
Neighbor ID   Pri  State         Dead Time  Address
10.255.0.1    1    EXSTART/DR    00:00:33   10.10.0.1
```

### Interface đầu HQ
```
MTU 1500 bytes
Area 0, hello 10, dead 40, no authentication
```

### Interface đầu chi nhánh
```
MTU 1400 bytes
Area 0, hello 10, dead 40, no authentication
```

- [x] Đặt MTU hai đầu giống nhau
- [ ] Đổi hello timer
- [ ] Đổi area chi nhánh sang 1
- [ ] Đặt trùng router ID

> Timer và area đã khớp nên hello qua được. MTU lệch làm việc trao đổi DBD thất bại.

## [pbr-noi-bo] Bật PBR xong mất file server

Vừa cấu hình policy route cho phòng Kế toán (10.0.1.0/24) đi ISP2. Internet chạy đúng wan2, nhưng không ai vào được file server 172.16.1.20 ở DMZ.

### Debug flow tới file server
```
received a packet(proto=6, 10.0.1.20:50233->172.16.1.20:445) from lan. flag [S]
Match policy routing id=1: to 172.16.1.20 via ifindex-6
Denied by forward policy check (policy 0)
```

### Policy route
```
edit 1
  set input-device "lan"
  set src "10.0.1.0/255.255.255.0"
  set dst "0.0.0.0/0.0.0.0"
  set gateway 198.51.100.1
  set output-device "wan2"      # ifindex 6
```

### Bảng route
```
S*  0.0.0.0/0 [10/0] via 203.0.113.1, wan1
C   172.16.1.0/24 is directly connected, dmz
```

- [x] Thêm policy route "Stop policy routing" cho đích nội bộ, đặt trên dòng 1
- [ ] Thêm static route tới 172.16.1.0/24
- [ ] Tạo policy lan → wan2 cho port 445
- [ ] Tăng distance của wan1

> Policy route xét trước bảng route, kể cả route connected. Phải loại đích nội bộ ra trước. Mở policy lan → wan2 chỉ khiến traffic nội bộ bay ra Internet.

## [vpn-route] VPN up nhưng không có traffic

Tunnel tới chi nhánh (10.0.2.0/24) báo UP cả hai phase. Máy ở HQ (10.0.1.0/24) không ping được máy nào bên chi nhánh.

### Sniffer ở HQ
```
lan in 10.0.1.20 -> 10.0.2.15: icmp: echo request
to-branch out 10.0.1.20 -> 10.0.2.15: icmp: echo request
(không thấy gói trả lời)
```

### Bảng route HQ
```
S*  0.0.0.0/0 [10/0] via 203.0.113.1, wan1
S   10.0.2.0/24 [10/0] is directly connected, to-branch
```

### Sniffer ở chi nhánh
```
to-hq in 10.0.1.20 -> 10.0.2.15: icmp: echo request
reverse path check fail, drop     (lấy từ debug flow)
```

- [x] Thêm static route 10.0.1.0/24 qua to-hq ở chi nhánh
- [ ] Đổi pre-shared key
- [ ] Thêm policy lan → to-branch ở HQ
- [ ] Đổi Phase 2 proposal

> Gói đã qua tunnel nên VPN ổn. Chi nhánh không có route về 10.0.1.0/24 qua to-hq, nên vừa không có đường trả lời vừa trượt RPF check.
