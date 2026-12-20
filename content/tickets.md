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

## [fmg-local-policy] Install sắp xoá một policy không ai nhớ đã tạo

Công ty có 40 chi nhánh quản lý bằng FortiManager. Tuần trước, khi xử lý sự cố, một kỹ sư đăng nhập thẳng vào firewall chi nhánh BR-HCM-01 và thêm một policy cho nhà cung cấp. Hôm nay bạn sửa một rule khác trong policy package `Branch-Std` và chuẩn bị install. Install preview báo một thay đổi bạn không hề làm. Auto-update vẫn bật như mặc định.

### Install preview cho BR-HCM-01
```
config firewall policy
    delete 20
end
```

### diagnose dvm device list
```
--- There are currently 1 devices/vdoms managed ---
TYPE    OID   SN                HA  IP              NAME        ADOM    FIRMWARE
fmg/faz 214   FGT60FTK00000001  -   198.51.100.31   BR-HCM-01   Branch  7.2
   |- STATUS: db: not modified; conf: in sync; cond: OK; conn: up
   |- vdom:[3]root flags:0 adom:Branch pkg:[out-of-sync]Branch-Std
```

### Revision history của BR-HCM-01
```
ID   Installation   Created by       Comments
42   Auto Update    admin (local)    auto update; policy 20 "VENDOR-TEMP" added
41   Installed      noc01
40   Installed      noc01
```

- [x] Chạy Import Policy cho thiết bị để đưa policy 20 vào package, rồi install
- [ ] Chạy Retrieve Config để FMG lấy policy 20 về
- [ ] Revert về revision 41 trong revision history rồi install
- [ ] Tắt auto-update trên BR-HCM-01 rồi install lại

> Revision 42 do auto-update tạo cho thấy FMG đã lấy cấu hình về, và `conf: in sync` xác nhận không còn gì để retrieve. Cái đang lệch là policy package (`out-of-sync`): policy 20 không có trong `Branch-Std`, nên install làm firewall khớp package và xoá nó. Revert chỉ đưa cấu hình cấp thiết bị về bản cũ, không đụng package. Tắt auto-update không kéo policy 20 vào package, và thay đổi đã được lấy rồi.

## [fmg-sdwan-order] Policy ra SD-WAN bị từ chối khi install

Thiết kế yêu cầu traffic Internet của chi nhánh BR-DN-02 đi qua SD-WAN. Bạn thêm policy `Branch-to-Internet` trỏ tới interface SD-WAN vào package `Branch-Std`, rồi install. Wizard báo install có lỗi, policy không xuất hiện trên firewall. Các thay đổi nhỏ khác trong cùng lần install thì vào được.

### Phiên bản
```
ADOM Branch          version 7.2
BR-DN-02             FortiOS v7.2.4
FortiManager         7.2
```

### Install log
```
BR-DN-02 $ config firewall policy
BR-DN-02 (policy) $ edit 0
new entry '0' added
BR-DN-02 (0) $ set name "Branch-to-Internet"
BR-DN-02 (0) $ set dstintf "virtual-wan-link"
entry not found in datasource
value parse error before 'virtual-wan-link'
Command fail. Return code -3
BR-DN-02 (0) $ next
```

### Cấu hình SD-WAN của BR-DN-02 (device database)
```
config system sdwan
    set status disable
end

Provisioning templates assigned:
    system  = default
    sdwan   = (none)
```

- [x] Gán SD-WAN template và install device settings cho thiết bị trước, rồi install lại package
- [ ] Nâng ADOM Branch lên phiên bản cao hơn rồi install lại
- [ ] Chạy Re-install Policy vài lần cho tới khi policy vào được
- [ ] Đổi interface đích của policy thành wan1 để install thành công

> ADOM và firewall cùng 7.2 nên không có lỗi lệch phiên bản. Lỗi `entry not found` cho thấy firewall chưa có interface SD-WAN, vì SD-WAN đang `disable` trong device database và chưa có template. Install lại chỉ gửi đúng lệnh đó và nhận đúng lỗi đó. Đổi sang wan1 làm cài được nhưng phá thiết kế SD-WAN. Cách đúng là làm theo thứ tự: bật SD-WAN và install phần thiết bị trước, rồi mới install policy dùng nó.

## [fmg-script-db] Script chạy xong, 25 chi nhánh vẫn đồng hồ cũ

NOC chạy một script đổi NTP server cho nhóm 25 chi nhánh. Script history báo thành công cho cả 25 thiết bị, không có lỗi. Nhưng firewall chi nhánh vẫn dùng NTP server cũ, log vẫn lệch giờ.

### Script history của BR-HCM-01
```
Name          Target             Time              Status
set-ntp-203   Device Database    2026-12-14 09:12  Done
```

### diagnose dvm device list
```
--- There are currently 1 devices/vdoms managed ---
TYPE    OID   SN                HA  IP              NAME        ADOM    FIRMWARE
fmg/faz 214   FGT60FTK00000001  -   198.51.100.31   BR-HCM-01   Branch  7.2
   |- STATUS: db: modified; conf: in sync; cond: pending; conn: up
   |- vdom:[3]root flags:0 adom:Branch pkg:[installed]Branch-Std
```

### Install preview cho BR-HCM-01
```
config system ntp
    set ntpsync enable
    set type custom
    config ntpserver
        edit 1
            set server "203.0.113.123"
        next
    end
end
```

- [x] Chạy Install Wizard, chọn Install Device Settings (only) cho 25 thiết bị
- [ ] Chạy Retrieve Config cho 25 thiết bị
- [ ] Bấm Refresh Device để FMG kết nối lại
- [ ] Bấm Run Again trong script history

> Script chạy với đích Device Database nên chỉ đổi database trong FMG. `db: modified` và `cond: pending` nghĩa là thay đổi đang chờ, còn install preview đã hiện đúng lệnh NTP sẽ gửi. Retrieve chỉ kéo cấu hình từ thiết bị về, không đẩy gì xuống. Refresh Device chỉ thiết lập lại kết nối và lấy thông tin cơ bản. Run Again chạy lại script lên chính database đó với cùng kết quả. Install device settings là bước đưa thay đổi xuống firewall.

## [sdwan-rule-bo-qua] Rule SD-WAN cho voice không ăn

Chi nhánh có wan1 và wan2 trong zone underlay. Admin tạo rule "Voice" đẩy traffic SIP tới 192.0.2.0/24 ra wan2, wan1 làm dự phòng. Cả hai link đều alive. Nhưng sniffer cho thấy gói SIP đi ra port3, là cổng cắm router LTE dự phòng, không phải member SD-WAN.

### Trạng thái rule
```
Service(1): Voice
  Members(2):
    1: Seq_num(2 wan2 underlay), alive, selected
    2: Seq_num(1 wan1 underlay), alive
  Dst address(1): 192.0.2.0-192.0.2.255
```

### Debug flow từ máy tính SIP
```
received a packet(proto=17, 10.0.1.25:16384->192.0.2.40:5060) from lan.
find a route: gw-203.0.113.129 via port3
```

### Bảng route
```
S   192.0.2.0/24 [5/0] via 203.0.113.129, port3
S*  0.0.0.0/0 [1/0] via 198.51.100.1, wan1
              [1/0] via 203.0.113.1, wan2
```

- [x] Xoá hoặc đổi route 192.0.2.0/24 qua port3 để route tốt nhất của đích đi qua member SD-WAN
- [ ] Đổi chiến lược của rule Voice sang Best quality
- [ ] Tạo thêm firewall policy lan → underlay cho SIP
- [ ] Giảm interval của health check trên wan2

> Debug flow không có dòng "Match policy routing", nghĩa là rule không được dùng. Rule và health check đều bình thường, và gói không bị chặn vì đã ra được port3. Nguyên nhân là route /24 qua port3 cụ thể hơn default route, và port3 không phải member, nên rule bị bỏ qua. Cách khác là bật `default` trong rule để bỏ kiểm tra route tốt nhất, miễn là wan1 và wan2 có route tới đích (ở đây có default route).

## [sdwan-khong-fail-back] Link chính sống lại nhưng session cũ không quay về

Spoke có hai overlay T_INET (ưu tiên) và T_MPLS. T_INET đứt 10 phút rồi hồi phục. Session mới đã đi lại T_INET, nhưng các phiên RDP mở trong lúc T_INET đứt vẫn nằm trên T_MPLS cả giờ sau, dù health check báo T_INET ổn.

### Trạng thái rule Corp
```
Service(1): Corp
  Members(2):
    1: Seq_num(1 T_INET overlay), alive, selected
    2: Seq_num(2 T_MPLS overlay), alive
```

### Một phiên RDP đang chạy
```
session info: proto=6 proto_state=01 duration=3820 expire=3590 timeout=3600
state=log may_dirty route_preserve
orgin->sink: org pre->post, reply pre->post dev=5->8/8->5 gwy=10.202.1.254/10.0.1.25
hook=pre dir=org act=noop 10.0.1.25:50122->10.1.0.7:3389(0.0.0.0:0)
policy_id=3 sdwan_mbr_seq=2 sdwan_service_id=1
```

### Firewall policy 3
```
edit 3
  set name "LAN-to-overlay"
  set srcintf "lan"
  set dstintf "overlay"
  set action accept
  set nat disable
```

- [x] Tắt preserve-session-route trên T_MPLS
- [ ] Bật snat-route-change
- [ ] Giảm số probe thành công cần để T_INET alive lại
- [ ] Tăng hold-down-time của rule Corp

> Session có cờ `route_preserve`, nên nó bám member cũ miễn là route còn trong FIB. Rule đã đưa T_INET lên đầu và T_INET đã alive, nên restore link và hold-down không còn là vấn đề. Policy 3 tắt NAT nên `snat-route-change` không liên quan.

## [sdwan-passive-chet] ISP chết mà SD-WAN vẫn đẩy traffic vào

Sáng nay ISP của wan1 gặp sự cố phía sau modem, đèn cổng wan1 vẫn sáng. Người dùng ra Internet bị treo, nhưng GUI vẫn báo wan1 alive và traffic vẫn đi wan1, trong khi wan2 hoàn toàn bình thường. Rule dùng Manual với wan1 đứng đầu.

### Sniffer
```
lan  in  10.0.1.31 -> 198.51.100.77: tcp syn
wan1 out 203.0.113.2 -> 198.51.100.77: tcp syn
wan1 out 203.0.113.2 -> 198.51.100.77: tcp syn (retransmit)
(không thấy SYN-ACK nào về)
```

### Trạng thái health check
```
Health Check(ISP_HC):
Seq(1 wan1): state(alive), packet-loss(0.000%) latency(0.000), jitter(0.000) sla_map=0x0
Seq(2 wan2): state(alive), packet-loss(0.000%) latency(14.210), jitter(1.350) sla_map=0x0
```

### Cấu hình liên quan
```
config health-check
  edit "ISP_HC"
    set detect-mode passive
    set members 1 2
    set update-static-route enable
  next
end
config firewall policy
  edit 5
    set passive-wan-health-measurement enable
```

- [x] Đổi health check sang active kèm server để probe
- [ ] Giảm interval xuống 100 ms
- [ ] Bật passive-wan-health-measurement trên policy 5
- [ ] Đổi chiến lược rule sang Best quality

> Health check đặt passive, và passive không bao giờ đánh dấu member là dead. Vì vậy wan1 vẫn alive, số đo bằng 0 vì không có TCP nào hoàn tất, và Manual vẫn chọn wan1. Interval chỉ có ý nghĩa với probe active. Policy 5 đã bật passive-wan-health-measurement rồi. Best quality không giúp gì vì member vẫn alive.

## [wifi-sai-vlan] Đậu 802.1X nhưng vào sai VLAN

SSID CORP dùng 802.1X. Nhân viên phòng Kế toán đăng nhập thành công nhưng nhận IP 10.0.50.x (VLAN 50, guest) thay vì VLAN 20. Chứng chỉ và mật khẩu đều đúng.

### Log RADIUS server (Access-Accept)
```
User: ketoan01  Policy: Corp-Accounting  Result: Access-Accept
Tunnel-Type = VLAN (13)
Tunnel-Medium-Type = 802
Tunnel-Private-Group-ID = 20
```

### Policy profile trên WLC
```
wireless profile policy POL-CORP
 vlan 50
 no shutdown
```

### Client trên WLC
```
Client MAC: 0011.2233.4455  Auth: 802.1X  State: Run
VLAN: 50   AAA Override: not applied
```

- [x] Bật aaa-override trong policy profile
- [ ] Thay chứng chỉ trên RADIUS server
- [ ] Mở UDP 1813 từ WLC tới server
- [ ] Đổi Tunnel-Private-Group-ID sang 50

> Server đã trả Accept với đủ ba attribute đúng, nên policy RADIUS và chứng chỉ không sai. Policy profile không có `aaa-override`, nên WLC bỏ qua VLAN 20 và dùng VLAN 50.

## [wifi-doi-ca] Cả toà nhà không nối được Wi-Fi công ty

Sáng thứ Hai, mọi laptop báo "Không thể kết nối" vào SSID CORP. SSID guest vẫn tốt. Không đổi gì ở WLC. IT chỉ vừa thay chứng chỉ trên RADIUS server cuối tuần.

### Log RADIUS server
```
2026-12-14 07:58  Access-Request from 198.51.100.20 (WLC) received
EAP: TLS handshake started with client 0011.2233.4455
EAP: TLS alert received from client: unknown_ca
```

### Sự kiện trên Windows client
```
Wireless 802.1X authentication failed.
Reason: The certificate chain was issued by an authority that is not trusted.
Server certificate: CN=radius.corp.example  Issuer: CN=Corp-CA-2026
Trusted root in profile: Corp-CA-2020
```

### Trạng thái WLC
```
RADIUS server 192.0.2.10   state: ALIVE
CAPWAP APs joined: 24/24
```

- [x] Phát hành lại chứng chỉ từ CA cũ, hoặc đẩy root CA mới vào profile Wi-Fi của máy
- [ ] Mở UDP 5246 giữa AP và WLC
- [ ] Đổi shared secret ở cả hai đầu
- [ ] Giảm dead time của RADIUS group

> WLC thấy server ALIVE, AP đủ 24/24 nên CAPWAP và đường đi ổn. Client tự cắt TLS bằng `unknown_ca` vì profile chỉ tin Corp-CA-2020 còn chứng chỉ server do Corp-CA-2026 ký. Lỗi nằm ở chuỗi tin cậy.

## [wifi-doi-ip-wlc] WLC mới thay IP nên không ai xác thực được

Cuối tuần, WLC được thay bằng thiết bị mới, IP quản lý mới 198.51.100.30 (cũ 198.51.100.20). Từ đó mọi user đều bị timeout khi đăng nhập 802.1X. AP vẫn join, SSID vẫn phát.

### Trên WLC
```
show aaa servers
RADIUS: id 1  192.0.2.10:1812,1813  State: DEAD
        Request: 42  Timeouts: 42  Accepts: 0  Rejects: 0
```

### Log RADIUS server
```
Dropping packet: request from 198.51.100.30 not from a configured network device
Network devices: WLC-OLD 198.51.100.20 (secret ok)
```

### Cấu hình WLC
```
radius server ISE1
 address ipv4 192.0.2.10 auth-port 1812 acct-port 1813
 key SecretExample
```

- [x] Thêm 198.51.100.30 làm network device (cùng shared secret) trên RADIUS server
- [ ] Đổi port auth trên WLC từ 1812 sang 1645
- [ ] Bật aaa-override trên policy profile
- [ ] Tăng thời gian timeout EAP của client

> Rejects bằng 0 và Timeouts bằng số request cho thấy server không trả lời, không phải từ chối. Log server nói rõ IP nguồn 198.51.100.30 không có trong danh sách network device nên gói bị bỏ. Port, aaa-override và EAP timeout không giải thích được việc server im lặng.

## [aws-nacl] Siết NACL xong web trên AWS chết

Đội bảo mật vừa thay NACL mặc định của public subnet bằng NACL riêng. Từ đó khách ngoài mở web đều timeout. Security Group không đổi.

### VPC Flow Logs trên card mạng của web
```
srcaddr        dstaddr        srcport  dstport  protocol  action
203.0.113.50   10.0.1.10      51000    443      6         ACCEPT
10.0.1.10      203.0.113.50   443      51000    6         REJECT
```

### Network ACL của subnet
```
Inbound                                Outbound
100  TCP 443  0.0.0.0/0  ALLOW         100  TCP 443  0.0.0.0/0  ALLOW
*    ALL      0.0.0.0/0  DENY          *    ALL      0.0.0.0/0  DENY
```

### Security Group của web
```
Inbound   TCP 443  0.0.0.0/0
Outbound  ALL      0.0.0.0/0
```

- [x] Thêm rule outbound TCP 1024-65535 vào NACL
- [ ] Thêm rule outbound TCP 1024-65535 vào Security Group
- [ ] Gắn Elastic IP mới cho web
- [ ] Thêm rule inbound TCP 1024-65535 vào Security Group

> Chiều vào ACCEPT, chiều trả lời REJECT. Security Group nhớ kết nối nên không chặn gói trả lời, chỉ còn NACL. Gói trả lời có port đích 51000, không khớp rule outbound 443.

## [aws-tgw-route-ve] VPN lên AWS up nhưng không ping được EC2

Trụ sở (10.0.0.0/16) vừa nối VPN tới Transit Gateway. Hai tunnel và BGP đều up. Ping EC2 10.20.1.10 không có trả lời.

### Route trên FortiGate
```
B   10.20.0.0/16 [20/0] via 169.254.10.1, aws-t1
                        via 169.254.11.1, aws-t2
```

### Bắt gói trên EC2
```
10.0.1.20 > 10.20.1.10: ICMP echo request
10.20.1.10 > 10.0.1.20: ICMP echo reply
10.0.1.20 > 10.20.1.10: ICMP echo request
10.20.1.10 > 10.0.1.20: ICMP echo reply
```

### Route table của Transit Gateway
```
10.0.0.0/16    vpn-attachment    propagated
10.20.0.0/16   vpc-attachment    propagated
```

### Route table của subnet chứa EC2
```
10.20.0.0/16   local
0.0.0.0/0      nat-0abc
```

- [x] Thêm route 10.0.0.0/16 trỏ tới Transit Gateway vào route table của subnet
- [ ] Mở ICMP inbound trong Security Group của EC2
- [ ] Thêm static route 10.20.0.0/16 trên FortiGate
- [ ] Tắt một trong hai tunnel để tránh asymmetric routing

> EC2 đã nhận request và đã trả lời, nên VPN, Security Group và chiều đi đều ổn. Nhưng subnet không có route riêng cho 10.0.0.0/16, gói trả lời theo 0.0.0.0/0 sang NAT Gateway. BGP chỉ đưa route tới Transit Gateway, không tự điền vào route table của VPC.

## [aws-vpn-mtu] Ping được, web qua VPN cứ quay mãi

Ứng dụng nội bộ vừa chuyển lên AWS. Từ trụ sở ping được server, mở port 443 được, nhưng trang chỉ hiện trắng rồi quay mãi.

### Thử từ máy người dùng
```
ping 10.20.1.10                 Reply: time=34ms
ping -f -l 1418 10.20.1.10      Reply: time=35ms
ping -f -l 1419 10.20.1.10      Request timed out.
```

### Bắt gói trên server
```
10.0.1.20:51514 > 10.20.1.10:443  SYN      mss 1460
10.20.1.10:443 > 10.0.1.20:51514  SYN-ACK  mss 1460
10.0.1.20:51514 > 10.20.1.10:443  ACK
10.20.1.10:443 > 10.0.1.20:51514  len 1460
10.20.1.10:443 > 10.0.1.20:51514  len 1460  retransmission
10.20.1.10:443 > 10.0.1.20:51514  len 1460  retransmission
```

### Trạng thái VPN
```
aws-t1  up   BGP Established
aws-t2  up   BGP Established
```

- [x] Đặt MSS clamping 1406 trên thiết bị VPN ở trụ sở
- [ ] Tăng MTU của máy người dùng lên 9000
- [ ] Mở thêm port 80 trong Security Group
- [ ] Nâng băng thông Internet của trụ sở

> Gói lớn nhất qua được là 1418 + 28 = 1446 byte, nhưng server gửi 1460 byte data, tức gói 1500 byte, rồi phải gửi lại mãi. VPN của AWS không hỗ trợ Path MTU Discovery. Đặt MSS 1406 (1446 trừ 40) thì mọi gói TCP đều vừa.

## [cham-do-server] "Mạng chậm" mỗi sáng thứ Hai

Phòng kinh doanh báo phần mềm bán hàng chậm vào sáng thứ Hai. Họ đề nghị mua thêm băng thông.

### Đo bằng curl từ máy người dùng
```
dns 0.004  tcp 0.011  tls 0.032  first 6.870  total 6.910
```

### Băng thông cổng uplink lúc đó
```
in  180 Mbps / 1 Gbps     out  95 Mbps / 1 Gbps
CRC 0   output drops 0
```

### Capture tới server bán hàng
```
SYN -> SYN-ACK              7 ms
gửi request -> byte đầu     6838 ms
retransmission              0
```

- [x] Chuyển số đo cho đội ứng dụng để xem server và database
- [ ] Nâng uplink lên 10 Gbps
- [ ] Bật QoS ưu tiên phần mềm bán hàng
- [ ] Đổi DNS của phòng kinh doanh

> Mạng chỉ mất 7 ms cho một vòng, không mất gói, uplink dùng chưa tới 20%. Từ lúc gửi request tới byte đầu tiên mất gần 7 giây, đó là thời gian server xử lý. Mua thêm băng thông không giúp gì.
