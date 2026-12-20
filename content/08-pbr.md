---
id: pbr
level: 2
port: PBR
title: Policy-based routing
summary: Chọn đường theo nguồn, port hoặc interface vào, thay vì chỉ theo đích.
labs: pbr
---

## Khi nào cần PBR

Routing thường chỉ nhìn **đích**. PBR nhìn thêm source, protocol, port, interface vào. Ví dụ: phòng kế toán đi ISP1, khách đi ISP2, backup đi đường rẻ.

Đừng dùng PBR khi static route giải quyết được. PBR nằm ngoài bảng route nên người sau xem `show ip route` sẽ không hiểu vì sao gói đi lối khác.

## Cisco: route-map gắn vào interface vào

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

- Gắn ở interface gói **đi vào**.
- Không khớp dòng nào, hoặc khớp route-map `deny`: đi theo routing bình thường, **không bị drop**.
- Traffic do chính router sinh ra không bị ảnh hưởng. Muốn áp thì dùng `ip local policy route-map`.
- Phải loại đích nội bộ ra trước. Thiếu dòng `deny` đầu tiên thì traffic nội bộ cũng bị đẩy ra ISP.

## next-hop và default next-hop

- `set ip next-hop`: PBR thắng, bỏ qua bảng route.
- `set ip default next-hop`: có route cụ thể thì theo bảng route. Không có route cụ thể (chỉ còn default route) thì mới dùng PBR.

Hỗ trợ tuỳ dòng máy. Hai ví dụ từ tài liệu Cisco:

- Catalyst 9500 (IOS XE 17.11, mục VRF-aware PBR) liệt kê `set ip default next-hop` trong phần hạn chế.
- Catalyst 2960-X (15.2(6)E) không hỗ trợ `set default next-hop`, và không hỗ trợ **route-map** đánh dấu `deny`. Đây là `route-map ... deny`, khác với dòng `deny` trong ACL như ví dụ trên.

Tra tài liệu đúng model và đúng bản IOS trước khi làm.

Nguồn: [Cisco: VRF-aware PBR trên Catalyst 9500](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9500/software/release/17-11/configuration_guide/rtng/b_1711_rtng_9500_cg/configuring_vrf_aware_pbr.html), [Cisco: PBR trên Catalyst 2960-X](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960x/software/15_2_6_e/configuration_guide/b_1526e_consolidated_2960x_cg/b_1526e_consolidated_2960x_cg_chapter_01010000.html)

Next-hop chết mà router vẫn đẩy gói vào: dùng `set ip next-hop verify-availability` kèm track.

## FortiGate: thứ tự tra đường

1. Policy route
2. ISDB route
3. SD-WAN rule
4. Routing table (FIB)

Ba loại đầu đều hiện trong `diagnose firewall proute list`. Khớp loại đứng trước thì không xét loại sau.

[[hinh:pbr-hai-wan]]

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

- **Stop policy routing** (`deny` trong CLI) không chặn gói, chỉ trả gói về routing table. Theo lưu đồ của Fortinet, gói cũng bỏ qua luôn các SD-WAN rule (SD-WAN 7.0 Study Guide, tr. 108).
- Bỏ trống gateway hoặc interface ra thì FortiGate phải tìm route phù hợp trong bảng. Không có thì policy route coi như không khớp.

## Ba thứ hay quên sau khi đổi đường

1. **Firewall policy** cho cặp interface mới (lan → wan2). PBR chọn đường, không cấp quyền.
2. **NAT** trên policy mới.
3. **Chiều về**: gói trả lời có đi đúng đường không, tránh asymmetric routing.

# Quiz

### PBR trên Cisco được gắn vào interface nào?
- [x] Interface gói đi vào
- [ ] Interface gói đi ra
- [ ] Loopback
- [ ] Interface nào cũng được
> Quyết định đường đi diễn ra khi gói vào router.

### Gói không khớp dòng nào trong route-map của PBR. Điều gì xảy ra?
- [x] Đi theo routing table bình thường
- [ ] Bị drop
- [ ] Bị gửi lại nguồn
- [ ] Đi theo next-hop cuối cùng
> Không khớp PBR không có nghĩa là bị chặn như ACL lọc gói.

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
> PBR chỉ chọn đường. Thiếu policy thì bị implicit deny.

### "Stop policy routing" trên FortiGate làm gì?
- [x] Bỏ qua các policy route còn lại, quay về routing table
- [ ] Drop gói
- [ ] Tắt toàn bộ policy route
- [ ] Chặn interface
> Dùng để loại traffic nội bộ khỏi các dòng PBR bên dưới.

### Đích có route cụ thể vẫn theo bảng route, phần còn lại đi next-hop riêng. Dùng lệnh nào (nếu máy hỗ trợ)?
- [x] set ip default next-hop
- [ ] set ip next-hop
- [ ] set interface Null0
- [ ] set metric
> default next-hop chỉ có tác dụng khi không có route cụ thể.

### Ping từ chính router để kiểm tra PBR nhưng gói vẫn đi đường cũ. Vì sao?
- [x] ip policy không áp cho gói do router sinh ra
- [ ] PBR cần reload
- [ ] ICMP không hỗ trợ PBR
- [ ] Thiếu OSPF
> Cần ip local policy, hoặc ping từ một máy thật trong LAN.

### Bật PBR xong, user không vào được file server nội bộ. Lỗi điển hình?
- [x] Traffic nội bộ cũng bị đẩy ra ISP
- [ ] DNS cache
- [ ] PAT hết port
- [ ] STP chặn
> Phải loại đích nội bộ ra trước, bằng deny trong ACL hoặc Stop policy routing.
