---
id: switching
level: 0
port: VLAN
title: VLAN, ARP và trunk
summary: Vì sao hai máy cạnh nhau mà không ping được nhau.
labs: l2
---

## Câu hỏi đầu tiên của mọi máy: cùng subnet không?

Trước khi gửi, máy so IP đích với mask của chính nó.

- **Cùng subnet**: ARP hỏi MAC của máy đích, gửi thẳng.
- **Khác subnet**: ARP hỏi MAC của **default gateway**, gửi cho gateway.

Qua mỗi router, MAC nguồn và đích được ghi lại, còn IP giữ nguyên (trừ khi có NAT).

## VLAN là một broadcast domain

ARP là broadcast nên không ra khỏi VLAN. Muốn đi từ VLAN này sang VLAN khác phải có thiết bị Layer 3: router-on-a-stick, SVI trên switch L3, hoặc subinterface trên FortiGate.

[[hinh:switch-arp-mac]]

## Access và trunk

- **Access port**: thuộc một VLAN, frame không có tag.
- **Trunk**: chở nhiều VLAN, gắn tag 802.1Q (4 byte).
- **Native VLAN**: VLAN đi trên trunk không tag. Lệch native giữa hai đầu thì traffic rò sang VLAN khác.
- **Allowed list**: VLAN không có trong danh sách thì không qua được trunk.

```
interface Gi0/1
 switchport mode trunk
 switchport trunk allowed vlan 10,20
! thêm VLAN vào danh sách: phải có chữ add
 switchport trunk allowed vlan add 30
```

Quên chữ `add` là ghi đè cả danh sách, rớt toàn bộ VLAN cũ. Đây là lỗi kinh điển.

## STP chặn loop

Hai switch nối bằng hai dây sẽ tạo loop, broadcast nhân lên vô hạn. STP bầu root bridge (bridge ID thấp nhất) rồi chặn bớt port. Nên chủ động đặt priority cho switch core để nó làm root, và bật BPDU Guard ở port nối máy người dùng.

[[hinh:switch-stp]]

```
show vlan brief
show interfaces trunk
show mac address-table
show spanning-tree vlan 10
```

# Quiz

### Máy 10.0.10.5/24 gửi gói tới 8.8.8.8. Nó ARP hỏi MAC của ai?
- [x] Default gateway
- [ ] 8.8.8.8
- [ ] DNS server
- [ ] Switch gần nhất
> Đích khác subnet nên frame phải gửi tới MAC của gateway.

### Gói đi qua một router (không NAT). Địa chỉ nào đổi?
- [x] MAC nguồn và MAC đích
- [ ] IP nguồn và IP đích
- [ ] Chỉ IP đích
- [ ] Không địa chỉ nào
> Header Layer 2 được viết lại ở mỗi hop. TTL cũng giảm 1.

### Gõ "switchport trunk allowed vlan 30" trên trunk đang cho 10,20. Kết quả?
- [x] Chỉ còn VLAN 30
- [ ] Cho 10,20,30
- [ ] Báo lỗi cú pháp
- [ ] VLAN 30 thành native
> Thiếu "add" nên danh sách bị thay thế hoàn toàn.

### Hai máy cùng subnet nhưng ở hai VLAN khác nhau, nối chung một switch. Ping được không?
- [x] Không, ARP broadcast không sang VLAN khác
- [ ] Được, vì cùng subnet
- [ ] Được, vì chung switch
- [ ] Được nếu tắt STP
> VLAN tách broadcast domain, ARP không tới nơi.

### STP chọn root bridge theo tiêu chí nào?
- [x] Bridge ID thấp nhất
- [ ] Bridge ID cao nhất
- [ ] Nhiều port nhất
- [ ] Uptime lâu nhất
> Bridge ID gồm priority và MAC, thấp nhất thắng.

### Native VLAN hai đầu trunk lệch nhau thì sao?
- [x] Frame không tag rơi vào VLAN khác ở đầu kia
- [ ] Trunk tự sửa theo đầu có priority cao
- [ ] Mọi port của switch đều tắt
- [ ] Không ảnh hưởng gì
> Mỗi đầu gán frame không tag vào native VLAN của riêng nó.
