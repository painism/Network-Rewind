---
id: wifi-radius
level: 4
port: RADIUS
title: "Wi-Fi với RADIUS: ISE và ClearPass"
summary: Đăng nhập Wi-Fi bằng 802.1X, gán VLAN theo người dùng, và cách tìm chỗ hỏng.
labs: radius
---

## Ba vai trong 802.1X

Wi-Fi mật khẩu chung (PSK) có một điểm yếu: ai biết mật khẩu cũng vào được, và không biết ai là ai. 802.1X giải quyết bằng cách bắt mỗi người đăng nhập bằng tài khoản riêng. Để làm được, hệ thống chia ba vai:

- **Supplicant**: client (laptop, điện thoại).
- **Authenticator**: thiết bị cho phép hay chặn cổng. Với Wi-Fi là WLC (hoặc AP/gateway tuỳ mô hình).
- **Authentication server**: RADIUS server (Cisco ISE, Aruba ClearPass, FreeRADIUS, NPS).

Authenticator không tự quyết định gì, nó chỉ chuyển tiếp. Client và RADIUS server nói **EAP** (giao thức mang thông tin đăng nhập) trực tiếp với nhau. Authenticator đóng gói EAP vào RADIUS ở phía server, còn phía client thì EAP chạy trên LAN (EAP over LAN).

Chỗ này hay nhầm: bạn thấy lỗi "đậu 802.1X nhưng không ra mạng" rồi đi sửa RADIUS server. Thực ra server đã nói Accept xong rồi. Lỗi nằm ở authenticator (VLAN, role). Tách vai rõ thì biết ngay nên tìm ở đâu.

## Luồng 802.1X

Đi qua sáu bước thì bạn sẽ biết một gói tin hỏng ở bước nào:

1. Client association (SSID WPA2/WPA3-Enterprise). Lúc này cổng bị chặn, chỉ cho EAP đi qua.
2. Authenticator hỏi danh tính (EAP-Request/Identity).
3. Authenticator gửi **Access-Request** tới RADIUS server, bên trong chứa EAP.
4. Server và client trao đổi EAP (tạo TLS tunnel, xác thực).
5. Server trả **Access-Accept** (kèm attribute VLAN/role) hoặc **Access-Reject**.
6. Hai bên có khoá (PMK), chạy 4-way handshake, client được vào mạng.

Hai điều cần nhớ khi đọc log. Bước 3 mà mất trên đường thì kiểm tra IP nguồn của authenticator, shared secret, firewall. Còn Access-Challenge thì bình thường, nó chỉ mang các vòng EAP qua lại.

[[hinh:radius-8021x]]

## EAP-TLS và PEAP

Câu hỏi là: client chứng minh mình là ai bằng cách nào? Có hai phương thức phổ biến.

**EAP-TLS**: xác thực hai chiều bằng chứng chỉ (cả server và client). Mạnh nhất vì không có mật khẩu nào để lộ. Đổi lại cần PKI và phải cấp chứng chỉ cho máy.

**PEAP-MSCHAPv2**: server có chứng chỉ, còn user nhập tên và mật khẩu bên trong TLS tunnel. Dễ triển khai nhưng yếu hơn.

### Phải kiểm chứng chứng chỉ server

Bạn **phải bật kiểm chứng chứng chỉ server** trên client (chọn CA tin cậy và tên server). Nếu không kiểm, kẻ xấu dựng một AP giả cùng SSID (gọi là **evil twin**), client kết nối vào và đưa luôn mật khẩu cho nó.

Ngược lại, chứng chỉ RADIUS server hết hạn hoặc đổi CA thì client từ chối kết nối, và trên WLC không có lỗi gì cả. Gặp nhiều client rớt cùng lúc thì nghĩ tới chứng chỉ trước.

### Lưu ý từ Microsoft

Microsoft khuyến nghị chuyển từ PEAP-MSCHAPv2 sang EAP-TLS hoặc PEAP-TLS. **Credential Guard** của Windows chặn SSO bằng MS-CHAP/NTLMv1, nên máy bật Credential Guard sẽ phải nhập lại mật khẩu. Sự kiện kiểm tra: Event Viewer, Microsoft, Windows, NTLM, Operational.

Nguồn: [Microsoft: Credential Guard considerations and known issues](https://learn.microsoft.com/en-us/windows/security/identity-protection/credential-guard/considerations-known-issues)

## Port, CoA và attribute

Phần này gồm nhiều thứ nhỏ nhưng đều hay gặp khi debug: port nào, ai gọi ai, và RADIUS "nhắn" gì cho authenticator để gán VLAN hay role.

### Port

- **UDP 1812**: authentication.
- **UDP 1813**: accounting. Cổng cũ 1645/1646 vẫn còn gặp.

### CoA

**CoA** (Change of Authorization) là cách RADIUS server chủ động gửi lệnh tới authenticator để đổi role hoặc ngắt phiên (Disconnect). Nếu không có nó, server chỉ trả lời khi được hỏi và không thể đổi quyền một client đang online.

Chỗ này hay nhầm: CoA đi hướng ngược với Access-Request. Firewall phải mở **chiều từ server về WLC**, chứ không chỉ chiều WLC tới server.

Port CoA: thiết bị Cisco thường dùng **UDP 1700**, còn port chuẩn theo RFC 5176 là **UDP 3799**. Port khai trên RADIUS server phải khớp với port thiết bị đang nghe, nhất là khi ghép ClearPass với controller Cisco.

### Gán VLAN

Server gán VLAN bằng 3 attribute trong Access-Accept (RFC 3580):

- **Tunnel-Type** = VLAN (13)
- **Tunnel-Medium-Type** = IEEE-802 (6)
- **Tunnel-Private-Group-ID** = số VLAN hoặc tên VLAN (chuỗi)

Số 13 và 6 chỉ là mã loại, không phải số VLAN. Số VLAN thật nằm ở Tunnel-Private-Group-ID.

### Filter-Id và Aruba-User-Role

**Filter-Id** là tên danh sách lọc (ACL) áp cho phiên. Cisco dùng nó để gọi ACL, Aruba thường dùng role.

**Aruba-User-Role** là attribute riêng của Aruba (VSA) để gán role. Khi có nhiều nguồn cùng gán role thì phải biết cái nào thắng:

- **AOS 8**, từ thấp tới cao: initial role (trước khi xác thực), user-derived role, default role của phương thức xác thực, server-derived role, rồi Aruba VSA.
- **AOS 10 tunnel/mixed** (gateway quyết định), từ cao xuống thấp: VSA, server derivation rule, user derivation rule, default role.
- **AOS 10 bridge** (AP quyết định) thì ngược: role assignment rule thắng VSA.

Nếu server chỉ trả Access-Accept mà không kèm role, client nhận default role của 802.1X. Client vào mạng được nhưng sai quyền thì xem chỗ này trước.

### Hai lỗi VLAN trên Catalyst 9800

Hai lỗi này nhìn giống nhau nhưng nguyên nhân khác nhau:

- **Không bật override**: client vào VLAN mặc định của policy profile.
- **Có bật override nhưng VLAN server trả về không có trên WLC**: client bị loại (excluded), không vào được mạng.

Nguồn: [RFC 2868](https://www.rfc-editor.org/rfc/rfc2868.html), [Meraki: CoA với RADIUS](https://documentation.meraki.com/MS/Access_Control/Change_of_Authorization_with_RADIUS_%28CoA%29_on_MS_Switches), [RFC 3580](https://www.rfc-editor.org/rfc/rfc3580), [Aruba: Workflow for Assigning a User Role](https://arubanetworking.hpe.com/techdocs/Archived/AOS-8/ArubaOS_8.9.0_Web_Help/Content/arubaos-solutions/roles-policies/assi-user-role.htm), [HPE Aruba: role ở AOS 10 tunnel](https://arubanetworking.hpe.com/techdocs/aos/aos10/design/roles/tunnel-fwd/), [HPE Aruba: role ở AOS 10 bridge](https://arubanetworking.hpe.com/techdocs/aos/aos10/design/roles/bridge-fwd/)

## Cấu hình tối giản trên Catalyst 9800 (IOS-XE)

Đây là bộ cấu hình nhỏ nhất để một SSID đăng nhập bằng 802.1X và nhận VLAN từ RADIUS. Địa chỉ `192.0.2.10` và key `SecretExample` chỉ là ví dụ.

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

Mấy điểm cần để ý trong cấu hình trên:

- `aaa-override` ở policy profile là chỗ attribute từ RADIUS (VLAN, ACL) được áp. Thiếu `aaa authorization network default group ...` thì controller không áp thiết lập từ RADIUS.
- Làm guest portal (CWA) thì thêm lệnh `nac` dưới `aaa-override`. Thiếu nó, WLC không áp được CoA mà server gửi về sau khi khách đăng nhập.
- Sau đó còn phải ghép WLAN với policy profile trong **policy tag**, rồi gắn tag cho AP. Thiếu bước này thì AP không phát SSID.
- Từ 17.6.1 có `aaa-override vlan fallback`, dùng khi VLAN mà server trả về không có trên controller: client về VLAN của policy profile thay vì bị loại ([Cisco: Fallback for AAA-overridden VLAN](https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg/configuring-wlan-security/info-vlan-fallback-aaa-overridden-vlan.html)).
- Cú pháp thay đổi theo bản IOS-XE (17.4 trở lên cần thêm server key cho CoA). Kiểm tra command reference.

Nguồn: [Cisco: CWA trên Catalyst 9800 và ISE](https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/213920-central-web-authentication-cwa-on-cata.html), [Cisco: NAC State và CoA trên 9800](https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/217931-configure-9800-wlc-and-aruba-clearpass.html), [Cisco: Configure 802.1X on Catalyst 9800](https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/213919-configure-802-1x-authentication-on-catal.html), [Cisco: AAA override](https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg/configuring-wlan-security/aaa-override.html)

## Cấu hình trên Aruba (AOS 8, khung)

Bên Aruba AOS 8, cấu hình là một chuỗi các object móc vào nhau: server, server group, AAA profile, SSID profile, virtual AP, AP group. Bộ khung dưới đây cho thấy thứ tự đó.

```
aaa authentication-server radius ISE-or-CPPM
 host 192.0.2.10
 key SecretExample
aaa server-group SG-RADIUS
 auth-server ISE-or-CPPM
aaa profile AAA-CORP
 authentication-dot1x default
 dot1x-default-role authenticated
 dot1x-server-group SG-RADIUS
wlan ssid-profile SSID-CORP
 essid CORP
 opmode wpa2-aes
vlan 10
wlan virtual-ap VAP-CORP
 aaa-profile AAA-CORP
 ssid-profile SSID-CORP
 vlan 10
ap-group APG-CORP
 virtual-ap VAP-CORP
```

Lưu ý về độ tin cậy: các lệnh trên khớp với cấu hình chạy trên Mobility Master ảo trong một khoá học ACMA bên ngoài, quay năm 2021. Chưa tự chạy thử trên máy thật. Đối chiếu với CLI reference đúng bản AOS trước khi dùng.

- Thứ tự ghép: server, server group, AAA profile, SSID profile, virtual AP, AP group. Thiếu bước AP group thì AP không phát SSID.
- `authenticated` là role có sẵn và mở rộng quyền. Chạy thật thì thay bằng role riêng.
- `opmode wpa2-aes` là WPA2-Enterprise. Bản dùng PSK là `wpa2-psk-aes`.
- Role gán bằng attribute **Aruba-User-Role** từ ClearPass, hoặc luật cục bộ (server-derived rule).
- Với AOS 10 (Central), cấu hình bằng giao diện: trong WLAN chọn bảo mật Enterprise, chọn RADIUS server (primary, secondary hoặc server group), rồi ở phần Access chọn Role Based và thêm role assignment rule. Luật khớp đầu tiên được áp. Tên menu đổi theo bản Central.
- Bridge mode: RADIUS thấy IP từng AP. Tunnel/mixed: thấy IP gateway.

Nguồn: [Aruba: Configuring Server Groups](https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/auth-servers/conf-serv-grps.htm)

## MAB, guest portal và iPSK

Không phải thiết bị nào cũng chạy được 802.1X. Máy in, camera, IoT thường không có supplicant. Khách đến chơi thì không có tài khoản. Ba cơ chế dưới đây lo các trường hợp đó.

### MAB

**MAB** (MAC Authentication Bypass) dành cho máy không có supplicant (máy in, IoT). Mặc định nó dùng MAC làm tên và mật khẩu, kèm MAC trong Calling-Station-Id. Thiết bị Cisco còn đặt Service-Type = Call-Check để server phân biệt MAB với 802.1X ([Cisco: MAB Deployment Guide](https://www.cisco.com/c/en/us/td/docs/solutions/Enterprise/Security/TrustSec_1-99/MAB/MAB_Dep_Guide.pdf)).

MAB yếu vì MAC giả được, nên chỉ gán quyền hạn chế.

### Guest portal (CWA)

**Guest portal (CWA, Central Web Authentication)**: SSID mở hoặc MAB, RADIUS trả **URL redirect** và ACL cho phép tới portal. Người dùng đăng nhập trên portal, rồi server gửi **CoA** để cấp quyền thật. ISE có sẵn portal. Aruba dùng **ClearPass Guest**.

CWA hay hỏng ở ba chỗ: không có CoA (firewall, key khác, policy profile thiếu `nac`), ACL redirect sai, và DNS.

### iPSK/MPSK

**iPSK/MPSK**: mỗi nhóm (hoặc mỗi thiết bị) một PSK riêng trên cùng SSID. Hợp IoT không hỗ trợ 802.1X. Cisco gọi là iPSK, Aruba gọi là MPSK.

Cách chạy với RADIUS: controller/AP gửi MAC của client, server nhận ra thiết bị rồi **trả về PSK** của nó, kèm VLAN hoặc role nếu có. Client phải gõ đúng PSK đó. Vì nhận diện bằng MAC nên phải tắt MAC ngẫu nhiên trên thiết bị.

- Cisco 9800 cần: MAC filtering trên WLAN, `aaa-override` trên policy profile, và server trả `cisco-av-pair` gồm `psk-mode` và `psk`.
- Aruba có thêm **MPSK-Local**: khai PSK và role ngay trên WLAN, tối đa 24 PSK mỗi SSID, không cần ClearPass. MPSK chạy với WPA2-PSK (AES).

Nguồn: [Cisco: iPSK trên Catalyst 9800 với ISE](https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/216130-configure-catalyst-9800-wlc-ipsk-with-ci.html), [HPE Aruba: MPSK in WLAN SSID](https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/aos10x/cfg/aps/wpa2_mpsk.htm), [HPE Aruba: MPSK Local](https://arubanetworking.hpe.com/techdocs/Archived/central/2.5.5/content/aos10x/cfg/conf_mpsk_local.htm)

[[hinh:radius-coa-guest]]

## Dự phòng khi RADIUS chết

RADIUS chết thì không ai đăng nhập được Wi-Fi mới, nên phần này phải nghĩ từ lúc thiết kế.

Bước đầu: khai **nhiều RADIUS server** trong group (primary, secondary). Authenticator đánh dấu server chết sau một số lần timeout, rồi chuyển sang server kế.

**Dead time** là khoảng chờ trước khi thử lại server đã chết. Đặt quá dài thì server đã sống lại mà chưa được dùng. Đặt quá ngắn thì cứ thử lại một server còn chết.

Cisco có **automate-tester**: gửi request giả để biết server còn sống không. Nên dùng tên user không có thật trên server, vì server trả Reject vẫn chứng tỏ nó còn sống.

Trên 9800, server chỉ bị coi là chết khi thoả **cả hai** điều kiện của `dead-criteria`: thời gian và số lần thử ([Cisco: AAA Dead-Server Detection](https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/17-6/config-guide/b_wl_17_6_cg/m_aaa_dead_server_detection.html)).

### Khi mọi server đều chết

Cách xử lý là **critical/local**: cho client đã xác thực tiếp tục dùng mạng, hoặc để FlexConnect/AP dùng xác thực cục bộ. Catalyst 9800 có [**AAA cache**](https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/225368-understand-and-configure-aaa-cache-for.html) từ IOS XE 17.18.1, nhưng nó chỉ giúp client đã xác thực trước đó và còn trong cache. Đây là thiết kế phải làm từ đầu, không vá sau được.

Dự phòng cho từng site: đặt server RADIUS cục bộ ở chi nhánh lớn, hoặc dùng đường WAN kép.

## Quy trình debug

Khi client không vào được mạng, đi theo bốn bước từ gần tới xa:

1. Client có gặp RADIUS không? Xem log RADIUS server (ISE Live Logs, ClearPass Access Tracker). Không thấy request nghĩa là lỗi đường đi, IP nguồn, hoặc shared secret.
2. Thấy Reject: đọc lý do (user sai, chứng chỉ, policy không khớp).
3. Thấy Accept nhưng client sai VLAN/role: xem attribute trả về và cấu hình override trên authenticator.
4. Rớt định kỳ: nghi CoA, timeout phiên, hoặc roaming.

Các lệnh hay dùng:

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

Các lệnh trên có trong tài liệu Cisco và HPE Aruba, nhưng chưa chạy thử trên máy thật. Gõ `?` để xem cú pháp đúng bản của bạn.

Chỗ này hay nhầm: shared secret sai. Server ghi "bad authenticator" hoặc "invalid message authenticator". Đây là lỗi hay bị bỏ qua vì nhìn không giống lỗi mật khẩu.

# Quiz

### Trong Wi-Fi 802.1X, ai quyết định cho client vào mạng?
- [x] RADIUS server, authenticator chỉ thực thi kết quả
- [ ] AP, dựa trên mật khẩu lưu cục bộ
- [ ] Client, sau khi kiểm tra SSID
- [ ] Switch access đang nối với AP
> RADIUS server quyết định. Authenticator chỉ chuyển tiếp EAP rồi áp Access-Accept hoặc Reject.

### Vì sao client phải kiểm chứng chứng chỉ của RADIUS server trong PEAP?
- [x] Để không đưa thông tin đăng nhập cho AP giả (evil twin)
- [ ] Để giảm số lần roam khi di chuyển
- [ ] Để WLC nhận ra đúng tên SSID
- [ ] Để RADIUS server dùng được port 1813
> Nếu không kiểm, kẻ tấn công dựng AP giả với chứng chỉ bất kỳ và lấy được hash mật khẩu.

### RADIUS trả Tunnel-Type=13, Tunnel-Medium-Type=6, Tunnel-Private-Group-ID=20. Kết quả mong đợi?
- [x] Client được gán VLAN 20, nếu authenticator áp attribute
- [ ] Client bị chặn vì VLAN 13 không tồn tại
- [ ] Client được gán role tên "20"
- [ ] Client chuyển sang SSID khác
> 13 chỉ là mã loại "VLAN", không phải số VLAN. Số VLAN nằm ở Tunnel-Private-Group-ID.

### Đậu 802.1X nhưng trên Catalyst 9800 client nhận VLAN mặc định. Thiếu gì đầu tiên?
- [x] aaa-override trên policy profile (cùng aaa authorization network)
- [ ] Đổi key CoA trên server
- [ ] Tăng dead time của RADIUS
- [ ] Mở UDP 5246 trên firewall
> Attribute VLAN chỉ được áp khi policy profile bật AAA override, nên client không có override thì ở VLAN mặc định.

### Guest portal CWA: user đã đăng nhập portal nhưng vẫn bị giới hạn. Nghi gì đầu tiên?
- [x] CoA từ RADIUS server không tới được WLC
- [ ] Chứng chỉ máy khách hết hạn
- [ ] DHCP pool bị đầy
- [ ] Công suất AP quá cao
> Sau khi đăng nhập portal, server phải gửi CoA để đổi sang quyền thật. CoA không tới thì client kẹt ở quyền hạn chế.

### Tại sao nên dùng EAP-TLS thay vì PEAP-MSCHAPv2 khi có PKI?
- [x] Không có mật khẩu truyền hay lưu, tránh được các điểm yếu MSCHAPv2
- [ ] Không cần chứng chỉ trên RADIUS server
- [ ] Không cần RADIUS server nữa
- [ ] Chạy được trên cả SSID mở
> EAP-TLS xác thực hai chiều bằng chứng chỉ, nên không có mật khẩu nào để lộ.

### Máy in không có supplicant. Cách phổ biến để cho vào mạng có kiểm soát?
- [x] MAB, gán VLAN/role hạn chế
- [ ] EAP-TLS với chứng chỉ của user
- [ ] PEAP với tài khoản domain của quản trị
- [ ] Tắt xác thực trên SSID
> MAB dùng MAC làm danh tính. MAC giả được, nên chỉ cấp quyền tối thiểu.

### Server RADIUS chính chết nhưng người dùng vẫn vào được nhờ server phụ. Điều gì giải thích đúng?
- [x] Authenticator đánh dấu server chính chết sau timeout rồi dùng server kế trong group
- [ ] Client tự gửi request tới server phụ
- [ ] AP lưu mật khẩu của mọi user
- [ ] CoA chuyển phiên sang server phụ
> Group có nhiều server cộng cơ chế dead giúp authenticator tự chuyển sang server kế.
