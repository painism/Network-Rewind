---
id: wifi-radius
level: 4
port: RADIUS
title: "Wi-Fi với RADIUS: ISE và ClearPass"
summary: Đăng nhập Wi-Fi bằng 802.1X, gán VLAN theo người dùng, và cách tìm chỗ hỏng.
labs: radius
---

## Ba vai trong 802.1X

- **Supplicant**: client (laptop, điện thoại).
- **Authenticator**: thiết bị cho phép hay chặn cổng. Với Wi-Fi là WLC (hoặc AP/gateway tuỳ mô hình). Nó không tự quyết, chỉ chuyển tiếp.
- **Authentication server**: RADIUS server (Cisco ISE, Aruba ClearPass, FreeRADIUS, NPS).
- Client và RADIUS server nói **EAP** với nhau. Authenticator đóng gói EAP vào RADIUS ở phía server (EAP over LAN phía client).
- Tách vai là chìa khoá: lỗi "đậu 802.1X nhưng không ra mạng" nằm ở authenticator (VLAN, role), không phải ở server.

## Luồng 802.1X

1. Client association (SSID WPA2/WPA3-Enterprise), cổng bị chặn trừ EAP.
2. Authenticator hỏi danh tính (EAP-Request/Identity).
3. Authenticator gửi **Access-Request** tới RADIUS server, chứa EAP.
4. Server và client trao đổi EAP (tạo TLS tunnel, xác thực).
5. Server trả **Access-Accept** (kèm attribute VLAN/role) hoặc **Access-Reject**.
6. Hai bên có khoá (PMK), chạy 4-way handshake, client được vào mạng.

- Bước 3 mất trên đường: kiểm tra IP nguồn authenticator, shared secret, firewall.
- Access-Challenge là bình thường, nó mang các vòng EAP.

[[hinh:radius-8021x]]

## EAP-TLS và PEAP

- **EAP-TLS**: xác thực hai chiều bằng chứng chỉ (server và client). Mạnh nhất, không có mật khẩu để lộ. Cần PKI và cấp chứng chỉ cho máy.
- **PEAP-MSCHAPv2**: server có chứng chỉ, user nhập tên và mật khẩu bên trong TLS tunnel. Dễ triển khai nhưng yếu hơn.
- **Phải bật kiểm chứng chứng chỉ server** trên client (chọn CA tin cậy và tên server). Không kiểm thì client đưa mật khẩu cho **evil twin** (AP giả cùng SSID).
- Chứng chỉ RADIUS server hết hạn hoặc đổi CA: client từ chối, không có lỗi gì ở WLC.
- Microsoft khuyến nghị chuyển từ PEAP-MSCHAPv2 sang EAP-TLS hoặc PEAP-TLS. **Credential Guard** của Windows chặn SSO bằng MS-CHAP/NTLMv1, nên máy bật Credential Guard sẽ phải nhập lại mật khẩu. Sự kiện kiểm tra: Event Viewer, Microsoft, Windows, NTLM, Operational.

Nguồn: [Microsoft: Credential Guard considerations and known issues](https://learn.microsoft.com/en-us/windows/security/identity-protection/credential-guard/considerations-known-issues)

## Port, CoA và attribute

- **UDP 1812**: authentication. **UDP 1813**: accounting (cổng cũ 1645/1646 vẫn gặp).
- **CoA** (Change of Authorization): RADIUS server chủ động gửi lệnh tới authenticator để đổi role, ngắt phiên (Disconnect). Hướng ngược với Access-Request, nên firewall phải mở **chiều từ server về WLC**.
- Port CoA: thiết bị Cisco mặc định nghe **UDP 1700**, nhiều hãng khác dùng **UDP 3799**. Port khai trên RADIUS server phải khớp với port thiết bị đang nghe, nhất là khi ghép ClearPass với controller Cisco.
- Gán VLAN bằng 3 attribute trong Access-Accept (RFC 3580):
  - **Tunnel-Type** = VLAN (13)
  - **Tunnel-Medium-Type** = IEEE-802 (6)
  - **Tunnel-Private-Group-ID** = số VLAN hoặc tên VLAN (chuỗi)
- **Filter-Id**: tên danh sách lọc (ACL) áp cho phiên. Cisco dùng để gọi ACL, Aruba thường dùng role.
- **Aruba-User-Role**: attribute riêng của Aruba (VSA) để gán role. Role lấy từ VSA ưu tiên hơn role khác.
- Server trả VLAN mà WLC không có VLAN đó hoặc không bật override: client vào sai VLAN hoặc không vào được.

Nguồn: [RFC 2868](https://www.rfc-editor.org/rfc/rfc2868.html), [Meraki: CoA với RADIUS](https://documentation.meraki.com/MS/Access_Control/Change_of_Authorization_with_RADIUS_%28CoA%29_on_MS_Switches), [RFC 3580](https://www.rfc-editor.org/rfc/rfc3580), [Aruba: Workflow for Assigning a User Role](https://arubanetworking.hpe.com/techdocs/Archived/AOS-8/ArubaOS_8.9.0_Web_Help/Content/arubaos-solutions/roles-policies/assi-user-role.htm)

## Cấu hình tối giản trên Catalyst 9800 (IOS-XE)

```
aaa new-model
radius server ISE1
 address ipv4 192.0.2.10 auth-port 1812 acct-port 1813
 key SecretExample
aaa group server radius RAD-GRP
 server name ISE1
aaa authentication dot1x DOT1X-LIST group RAD-GRP
aaa authorization network default group RAD-GRP
aaa server radius dynamic-author
 client 192.0.2.10 server-key SecretExample

wlan CORP 1 CORP
 security dot1x authentication-list DOT1X-LIST
 no shutdown

wireless profile policy POL-CORP
 aaa-override
 vlan 10
 no shutdown
```

- `aaa-override` ở policy profile là chỗ attribute từ RADIUS (VLAN, ACL) được áp. Thiếu `aaa authorization network default group ...` thì controller không áp thiết lập từ RADIUS.
- Sau đó còn phải ghép WLAN với policy profile trong **policy tag**, rồi gắn tag cho AP. Thiếu bước này thì AP không phát SSID.
- Từ 17.6.1 có `aaa-override vlan fallback`, dùng khi VLAN mà server trả về không có trên controller (theo thảo luận trên Cisco Community).
- Cú pháp thay đổi theo bản IOS-XE (17.4 trở lên cần thêm server key cho CoA). Kiểm tra command reference.

Nguồn: [Cisco: Configure 802.1X on Catalyst 9800](https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/213919-configure-802-1x-authentication-on-catal.html), [Cisco: AAA override](https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg/configuring-wlan-security/aaa-override.html)

## Cấu hình trên Aruba (AOS 8, khung)

```
aaa authentication-server radius ISE-or-CPPM
 host 192.0.2.10
 key SecretExample
aaa server-group SG-RADIUS
 auth-server ISE-or-CPPM
aaa authentication dot1x DOT1X-CORP
aaa profile AAA-CORP
 authentication-dot1x DOT1X-CORP
 dot1x-server-group SG-RADIUS
wlan virtual-ap VAP-CORP
 aaa-profile AAA-CORP
```

- Đây là khung để thấy các mảnh nối với nhau, chưa chạy thử trên máy thật. Đối chiếu với CLI reference đúng bản AOS trước khi dùng. SSID profile và VLAN cũng được gắn vào virtual AP.
- Role gán bằng attribute **Aruba-User-Role** từ ClearPass, hoặc luật cục bộ (server-derived rule).
- Với AOS 10 (Central), cấu hình bằng giao diện: server group, WLAN, rồi chọn role.
- Bridge mode: RADIUS thấy IP từng AP. Tunnel/mixed: thấy IP gateway.

Nguồn: [Aruba: Configuring Server Groups](https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/auth-servers/conf-serv-grps.htm)

## MAB, guest portal và iPSK

- **MAB** (MAC Authentication Bypass): với máy không có supplicant (máy in, IoT), dùng MAC làm tên và mật khẩu. Yếu vì MAC giả được, nên gán quyền hạn chế.
- **Guest portal (CWA, Central Web Authentication)**: SSID mở hoặc MAB, RADIUS trả **URL redirect** và ACL cho phép tới portal. Người dùng đăng nhập trên portal, server gửi **CoA** để cấp quyền thật. ISE có sẵn portal. Aruba dùng **ClearPass Guest**.
- Hay hỏng ở CWA: không có CoA (firewall, key khác), ACL redirect sai, DNS.
- **iPSK/MPSK**: mỗi nhóm (hoặc mỗi thiết bị) một PSK riêng trên cùng SSID, RADIUS trả đúng VLAN/role theo PSK. Hợp IoT không hỗ trợ 802.1X. Tên gọi khác nhau theo hãng: Cisco iPSK, Aruba MPSK.

[[hinh:radius-coa-guest]]

## Dự phòng khi RADIUS chết

- Khai **nhiều RADIUS server** trong group (primary, secondary). Authenticator đánh dấu server chết sau một số lần timeout, rồi chuyển server kế.
- **Dead time**: khoảng chờ trước khi thử lại server đã chết. Quá dài thì kéo dài sự cố, quá ngắn thì flap.
- Cisco có **automate-tester** (gửi request giả để biết server sống). Dùng với tài khoản test riêng.
- **Critical/local**: khi mọi server chết, cho client đã xác thực tiếp tục, hoặc FlexConnect/AP dùng xác thực cục bộ. Cisco có tài liệu **AAA authentication survivability cache**. Đây là thiết kế phải làm từ đầu, không vá sau.
- Dự phòng cho từng site: server RADIUS cục bộ ở chi nhánh lớn, hoặc đường WAN kép.

## Quy trình debug

1. Client có gặp RADIUS không? Xem log RADIUS server (ISE Live Logs, ClearPass Access Tracker). Không thấy request nghĩa là lỗi đường đi, IP nguồn, shared secret.
2. Thấy Reject: đọc lý do (user sai, chứng chỉ, policy không khớp).
3. Thấy Accept nhưng client sai VLAN/role: xem attribute trả về và cấu hình override trên authenticator.
4. Rớt định kỳ: CoA, timeout phiên, hoặc roaming.

```
! Cisco 9800
show wireless client mac-address <mac> detail
show aaa servers
test aaa group RAD-GRP <user> <mật khẩu> new-code
debug wireless mac <mac>
! Aruba AOS 8
show aaa authentication-server radius statistics
show user-table
```

- Các lệnh trên chưa được đối chiếu hết với tài liệu từng phiên bản. Gõ `?` để xem cú pháp trên máy của bạn.
- Shared secret sai: server ghi "bad authenticator" hoặc "invalid message authenticator". Đây là lỗi hay bị bỏ qua.

# Quiz

### Trong Wi-Fi 802.1X, ai quyết định cho client vào mạng?
- [x] RADIUS server, authenticator chỉ thực thi kết quả
- [ ] AP, dựa trên mật khẩu lưu cục bộ
- [ ] Client, sau khi kiểm tra SSID
- [ ] Switch access đang nối với AP
> Authenticator chuyển tiếp EAP và áp Access-Accept hoặc Reject.

### Vì sao client phải kiểm chứng chứng chỉ của RADIUS server trong PEAP?
- [x] Để không đưa thông tin đăng nhập cho AP giả (evil twin)
- [ ] Để giảm số lần roam khi di chuyển
- [ ] Để WLC nhận ra đúng tên SSID
- [ ] Để RADIUS server dùng được port 1813
> Không kiểm thì kẻ tấn công dựng AP giả với chứng chỉ bất kỳ và lấy hash mật khẩu.

### RADIUS trả Tunnel-Type=13, Tunnel-Medium-Type=6, Tunnel-Private-Group-ID=20. Kết quả mong đợi?
- [x] Client được gán VLAN 20, nếu authenticator áp attribute
- [ ] Client bị chặn vì VLAN 13 không tồn tại
- [ ] Client được gán role tên "20"
- [ ] Client chuyển sang SSID khác
> 13 là loại VLAN, không phải số VLAN. Số VLAN nằm ở Tunnel-Private-Group-ID.

### Đậu 802.1X nhưng trên Catalyst 9800 client nhận VLAN mặc định. Thiếu gì đầu tiên?
- [x] aaa-override trên policy profile (cùng aaa authorization network)
- [ ] Đổi key CoA trên server
- [ ] Tăng dead time của RADIUS
- [ ] Mở UDP 5246 trên firewall
> Attribute VLAN chỉ được áp khi policy profile bật AAA override.

### Guest portal CWA: user đã đăng nhập portal nhưng vẫn bị giới hạn. Nghi gì đầu tiên?
- [x] CoA từ RADIUS server không tới được WLC
- [ ] Chứng chỉ máy khách hết hạn
- [ ] DHCP pool bị đầy
- [ ] Công suất AP quá cao
> Sau khi đăng nhập portal, server phải gửi CoA để đổi sang quyền thật.

### Tại sao nên dùng EAP-TLS thay vì PEAP-MSCHAPv2 khi có PKI?
- [x] Không có mật khẩu truyền hay lưu, tránh được các điểm yếu MSCHAPv2
- [ ] Không cần chứng chỉ trên RADIUS server
- [ ] Không cần RADIUS server nữa
- [ ] Chạy được trên cả SSID mở
> EAP-TLS xác thực hai chiều bằng chứng chỉ.

### Máy in không có supplicant. Cách phổ biến để cho vào mạng có kiểm soát?
- [x] MAB, gán VLAN/role hạn chế
- [ ] EAP-TLS với chứng chỉ của user
- [ ] PEAP với tài khoản domain của quản trị
- [ ] Tắt xác thực trên SSID
> MAB dùng MAC làm danh tính, nên chỉ cấp quyền tối thiểu.

### Server RADIUS chính chết nhưng người dùng vẫn vào được nhờ server phụ. Điều gì giải thích đúng?
- [x] Authenticator đánh dấu server chính chết sau timeout rồi dùng server kế trong group
- [ ] Client tự gửi request tới server phụ
- [ ] AP lưu mật khẩu của mọi user
- [ ] CoA chuyển phiên sang server phụ
> Group nhiều server và cơ chế dead giúp authenticator chuyển server.
