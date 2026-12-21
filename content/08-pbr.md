---
id: pbr
level: 2
port: PBR
title: Policy-based routing
summary: Chọn đường theo nguồn, port hoặc interface vào, thay vì chỉ theo đích.
labs: pbr
---

## Khi nào cần PBR

Routing bình thường chỉ nhìn **đích**: gói đi đâu thì tra bảng route theo địa chỉ đó. PBR (policy-based routing) cho bạn nhìn thêm source, protocol, port, interface vào. Ví dụ: phòng kế toán đi ISP1, khách đi ISP2, backup đi đường rẻ.

Đừng dùng PBR khi static route giải quyết được. PBR nằm ngoài bảng route, nên người sau gõ `show ip route` sẽ không hiểu vì sao gói đi lối khác. Đó là kiểu cấu hình dễ làm người khác mất cả buổi dò lỗi.

## Cisco: route-map gắn vào interface vào

Trên Cisco, PBR gồm ba mảnh ghép: ACL chọn traffic, route-map nói "traffic đó đi next-hop nào", và `ip policy` gắn route-map vào interface.

```
ip access-list extended PBR-KETOAN
 10 deny   ip 10.0.1.0 0.0.0.255 10.0.0.0 0.255.255.255
 20 permit ip 10.0.1.0 0.0.0.255 any
!
route-map PBR permit 10
 match ip address PBR-KETOAN
 set ip next-hop 198.51.100.1
!
interface Vlan10
 ip policy route-map PBR

show route-map PBR
show ip policy
```

Mấy điều cần nhớ khi đọc ví dụ trên:

- Gắn ở interface gói **đi vào**, vì router quyết định đường đi ngay khi nhận gói.
- Không khớp dòng nào, hoặc khớp route-map `deny`: gói đi theo routing bình thường, **không bị drop**. PBR không phải ACL lọc gói.
- Traffic do chính router sinh ra không bị ảnh hưởng. Muốn áp thì dùng `ip local policy route-map`. Chỗ này hay nhầm: ping từ router để thử PBR sẽ vẫn đi đường cũ.
- Phải loại đích nội bộ ra trước. Dòng `deny` đầu tiên trong ACL làm việc đó. Thiếu nó thì traffic nội bộ cũng bị đẩy ra ISP, và user sẽ báo không vào được file server.

## next-hop và default next-hop

Hai lệnh này nghe giống nhau nhưng khác ở chỗ ai thắng, PBR hay bảng route:

- `set ip next-hop`: PBR thắng, bỏ qua bảng route.
- `set ip default next-hop`: nếu có route cụ thể thì theo bảng route. Chỉ khi không có route cụ thể (chỉ còn default route) thì mới dùng PBR.

Không phải dòng máy nào cũng hỗ trợ đủ. Hai ví dụ từ tài liệu Cisco:

- Catalyst 9500 (IOS XE 17.11, mục VRF-aware PBR) liệt kê `set ip default next-hop` trong phần hạn chế.
- Catalyst 2960-X (15.2(6)E) không hỗ trợ `set default next-hop`, và không hỗ trợ **route-map** đánh dấu `deny`. Đây là `route-map ... deny`, khác với dòng `deny` trong ACL như ví dụ trên.

Vì vậy hãy tra tài liệu đúng model và đúng bản IOS trước khi làm.

Nguồn: [Cisco: VRF-aware PBR trên Catalyst 9500](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9500/software/release/17-11/configuration_guide/rtng/b_1711_rtng_9500_cg/configuring_vrf_aware_pbr.html), [Cisco: PBR trên Catalyst 2960-X](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960x/software/15_2_6_e/configuration_guide/b_1526e_consolidated_2960x_cg/b_1526e_consolidated_2960x_cg_chapter_01010000.html)

Một rủi ro nữa: next-hop chết mà router vẫn đẩy gói vào. Lúc đó dùng `set ip next-hop verify-availability` kèm track.

## FortiGate: thứ tự tra đường

FortiGate có nhiều "người" cùng có quyền chọn đường, nên phải biết ai được hỏi trước. Thứ tự là:

1. Policy route
2. ISDB route
3. SD-WAN rule
4. Routing table (FIB)

Ba loại đầu đều hiện trong `diagnose firewall proute list`. Khớp loại đứng trước thì không xét loại sau.

[[hinh:pbr-hai-wan]]

Ví dụ dưới đây gồm hai dòng. Dòng 1 loại traffic nội bộ ra khỏi PBR. Dòng 2 đẩy phần còn lại của LAN ra wan2.

```
config router policy
  edit 1
    set input-device "lan"
    set src "10.0.1.0/255.255.255.0"
    set dst "10.0.0.0/255.0.0.0"
    set action deny            # GUI: Stop policy routing
  next
  edit 2
    set input-device "lan"
    set src "10.0.1.0/255.255.255.0"
    set gateway 198.51.100.1
    set output-device "wan2"
  next
end
```

Chỗ này hay nhầm: **Stop policy routing** (`deny` trong CLI) không chặn gói. Nó chỉ trả gói về routing table. Theo lưu đồ của Fortinet, gói cũng bỏ qua luôn các SD-WAN rule (SD-WAN 7.0 Study Guide, tr. 108).

Nếu bạn bỏ trống gateway hoặc interface ra, FortiGate phải tìm route phù hợp trong bảng. Không có route thì policy route coi như không khớp.

## Ba thứ hay quên sau khi đổi đường

PBR chỉ chọn đường, không cấp quyền và không đổi địa chỉ. Vì vậy sau khi đẩy traffic sang đường mới, bạn kiểm tra ba thứ:

1. **Firewall policy** cho cặp interface mới (lan → wan2). Thiếu thì gói bị implicit deny.
2. **NAT** trên policy mới.
3. **Chiều về**: gói trả lời có đi đúng đường không, tránh asymmetric routing.

# Quiz

### PBR trên Cisco được gắn vào interface nào?
- [x] Interface gói đi vào
- [ ] Interface gói đi ra
- [ ] Loopback
- [ ] Interface nào cũng được
> Router quyết định đường đi ngay khi gói vào, nên `ip policy` gắn ở interface vào.

### Gói không khớp dòng nào trong route-map của PBR. Điều gì xảy ra?
- [x] Đi theo routing table bình thường
- [ ] Bị drop
- [ ] Bị gửi lại nguồn
- [ ] Đi theo next-hop cuối cùng
> PBR không phải ACL lọc gói. Không khớp thì gói chỉ quay về routing bình thường, không bị chặn.

### Thứ tự tra đường đúng trên FortiGate?
- [x] Policy route → ISDB → SD-WAN rule → FIB
- [ ] FIB → policy route → SD-WAN rule → ISDB
- [ ] SD-WAN rule → policy route → ISDB → FIB
- [ ] ISDB → FIB → SD-WAN rule → policy route
> Theo tài liệu FortiOS: policy route, ISDB route, SD-WAN rule, sau đó mới tới bảng route.

### Vừa thêm policy route đẩy LAN ra wan2, user mất Internet. wan2 vẫn tốt. Kiểm tra gì trước?
- [x] Có firewall policy lan → wan2 kèm NAT chưa
- [ ] OSPF area
- [ ] Serial number HA
- [ ] Native VLAN
> PBR chỉ chọn đường, không cấp quyền. Thiếu firewall policy cho lan → wan2 thì gói bị implicit deny.

### "Stop policy routing" trên FortiGate làm gì?
- [x] Bỏ qua các policy route còn lại, quay về routing table
- [ ] Drop gói
- [ ] Tắt toàn bộ policy route
- [ ] Chặn interface
> Nó dùng để loại traffic nội bộ khỏi các dòng PBR bên dưới. Gói không bị drop, chỉ quay về routing table.

### Đích có route cụ thể vẫn theo bảng route, phần còn lại đi next-hop riêng. Dùng lệnh nào (nếu máy hỗ trợ)?
- [x] set ip default next-hop
- [ ] set ip next-hop
- [ ] set interface Null0
- [ ] set metric
> default next-hop chỉ có tác dụng khi không có route cụ thể, còn `set ip next-hop` thì luôn thắng bảng route.

### Ping từ chính router để kiểm tra PBR nhưng gói vẫn đi đường cũ. Vì sao?
- [x] ip policy không áp cho gói do router sinh ra
- [ ] PBR cần reload
- [ ] ICMP không hỗ trợ PBR
- [ ] Thiếu OSPF
> Muốn áp cho gói do router sinh ra thì cần ip local policy. Cách dễ hơn là ping từ một máy thật trong LAN.

### Bật PBR xong, user không vào được file server nội bộ. Lỗi điển hình?
- [x] Traffic nội bộ cũng bị đẩy ra ISP
- [ ] DNS cache
- [ ] PAT hết port
- [ ] STP chặn
> Phải loại đích nội bộ ra trước, bằng deny trong ACL hoặc Stop policy routing.
