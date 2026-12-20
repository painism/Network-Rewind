---
id: wifi
level: 4
port: Wi-Fi
title: "Wi-Fi: nền tảng và thiết kế"
summary: Băng tần, SNR, roaming, bảo mật và cách khảo sát trước khi lắp AP.
labs:
---

## Băng tần và kênh

- **2.4 GHz**: tầm xa, xuyên tường tốt, nhưng chỉ có 3 kênh không chồng nhau (1, 6, 11 với độ rộng 20 MHz). Nhiễu từ Bluetooth, lò vi sóng.
- **5 GHz**: nhiều kênh hơn, một số kênh (DFS) phải nhường radar. AP phải đổi kênh khi gặp radar nên client có thể bị gián đoạn.
- **6 GHz** (Wi-Fi 6E trở lên): kênh rộng, sạch, không có thiết bị đời cũ. Tầm ngắn hơn 5 GHz.
- Độ rộng kênh 40/80/160 MHz tăng tốc độ nhưng làm giảm số kênh. Môi trường đông AP nên giữ 20 MHz (2.4 GHz) và 20 hoặc 40 MHz (5 GHz).

Đọc thêm: bảng kênh và quy định công suất khác nhau theo quốc gia (regulatory domain). Đặt đúng country code trên controller.

Nguồn: [Cisco: Wireless RF Reference Guide](https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/technical-reference/wireless-rf-reference-guide.html), [Cisco: Best Practices cho thiết bị Apple](https://www.cisco.com/c/en/us/products/collateral/wireless/access-points/enterprise-best-practices-ios-ipados-wp.pdf)

## Co-channel và airtime

- **Co-channel interference (CCI)**: hai AP cùng kênh nghe thấy nhau thì phải **chia nhau airtime**, dù không gây lỗi gói. Đây là lý do "thêm AP mà Wi-Fi chậm hơn".
- **Adjacent-channel**: kênh lệch nhau (ví dụ 1 và 3) chồng phổ. AP không đọc được frame của bên kia nên không nhường nhau được, mỗi bên chỉ là nhiễu của bên còn lại. Vì vậy nên tránh hẳn, dùng 1, 6, 11.
- Cách giảm: tắt data rate thấp (1, 2, 5.5 Mbps) để beacon và ACK tốn ít airtime hơn (đừng tắt ở nơi AP thưa, client ở xa sẽ mất sóng), hạ công suất AP, bỏ SSID thừa (mỗi SSID thêm beacon chiếm airtime). Meraki khuyên không quá 3 SSID trên mỗi AP, chỉ lên tới 5 khi thật cần.
- RRM (Cisco) và ARM/AirMatch (Aruba) tự chọn kênh và công suất. Vẫn nên kiểm tra kết quả, đừng tin mù.
- Trên Aruba AOS 8: **ARM** chạy ở controller standalone, từng AP tự quyết kênh và công suất. **AirMatch** chỉ có khi dùng Mobility Conductor: Conductor tính cho toàn mạng rồi áp mỗi ngày một lần, mặc định 5 giờ sáng. Hai cơ chế không dùng cùng lúc.

Nguồn: [HPE Aruba: RF Planning and Channel Management](https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/arm/rf-plan-chan-mgmt.htm), [HPE Aruba: lệnh airmatch profile](https://arubanetworking.hpe.com/techdocs/CLI-Bank/Content/aos8/airmatch-prof.htm)

Nguồn về nhiễu và số SSID: [Cisco: WLAN RF Design Considerations](https://www.cisco.com/c/en/us/td/docs/wireless/controller/8-5/Enterprise-Mobility-8-5-Design-Guide/Enterprise_Mobility_8-5_Deployment_Guide/wlanrf.html), [Meraki: Multi-SSID Deployment Considerations](https://documentation.meraki.com/MR/WiFi_Basics_and_Best_Practices/Multi-SSID_Deployment_Considerations)

[[hinh:wifi-co-channel]]

## RSSI, SNR và mốc thiết kế

- **RSSI**: mức tín hiệu thu, đơn vị dBm (số âm, càng gần 0 càng mạnh).
- **SNR** = tín hiệu trừ nền nhiễu (noise floor). Ví dụ -65 dBm và noise -95 dBm cho SNR 30 dB.
- Mốc của Cisco cho **voice**: tại mép cell RSSI từ -67 dBm, SNR từ 25 dB. Vùng chồng lấp cell khoảng 15 tới 20 % ở 5 GHz, ít nhất 20 % ở 2.4 GHz. Tài liệu cho từng dòng điện thoại có thể đòi cao hơn.
- Mốc của Aruba cho campus Wi-Fi 6/6E: chọn RSSI mục tiêu trong khoảng -55 tới -65 dBm, tuỳ nhu cầu dung lượng.
- Client thường phát yếu hơn AP. Ví dụ minh hoạ: AP phát 20 dBm, điện thoại chỉ phát 12 dBm. Đặt công suất AP cao hơn client quá nhiều thì client nghe được AP, còn AP không nghe được client.

Nguồn: [Cisco: Site Survey Guidelines for WLAN Deployment](https://www.cisco.com/c/en/us/support/docs/wireless/5500-series-wireless-controllers/116057-site-survey-guidelines-wlan-00.html), [Cisco: VoWLAN Troubleshooting Guide, Site Survey RF Design](https://www.cisco.com/c/en/us/td/docs/wireless/technology/vowlan/troubleshooting/vowlan_troubleshoot/8_Site_Survey_RF_Design_Valid.pdf), [HPE Aruba: Campus RF Design](https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/esp-campus-design-047-rf-design/)

## Chuẩn Wi-Fi 5, 6, 6E, 7

- **Wi-Fi 5 (802.11ac)**: chỉ 5 GHz.
- **Wi-Fi 6 (802.11ax)**: 2.4 và 5 GHz. Thêm **OFDMA** (chia kênh cho nhiều client cùng lúc), **BSS coloring**, **TWT** (hẹn giờ ngủ). Lợi ở nơi đông client, không chỉ tốc độ đỉnh.
- **Wi-Fi 6E**: Wi-Fi 6 mở rộng sang 6 GHz.
- **Wi-Fi 7 (802.11be)**: kênh 320 MHz ở 6 GHz, 4096-QAM, **MLO** (một client dùng nhiều băng cùng lúc).
- Client đời cũ hoặc ở xa, chạy tốc độ thấp, **chiếm nhiều airtime hơn** cho cùng lượng dữ liệu, nên các client khác còn ít thời gian để truyền. Nó không ép client khác xuống tốc độ của nó. Đo bằng số client thật, đừng chỉ nhìn nhãn "Gbps" trên hộp.

## Roaming: 802.11k, v, r

- **802.11k**: AP đưa cho client danh sách AP lân cận, đỡ phải scan.
- **802.11v**: AP gợi ý client chuyển sang AP tốt hơn (BSS transition).
- **802.11r** (Fast Transition): bỏ bước 4-way handshake đầy đủ khi chuyển AP, quan trọng với voice. Với 802.1X, nếu không bật 11r hoặc OKC/PMK caching thì mỗi lần roam phải qua RADIUS lại, gây trễ.
- Một số client cũ không nhận được beacon có 802.11r. Nếu thấy một nhóm máy không kết nối được sau khi bật FT, thử tắt 11r hoặc dùng chế độ mixed (Cisco hiện khuyên mixed thay cho adaptive).
- Client là bên **quyết định** roam. AP chỉ gợi ý. Client "sticky" bám AP xa là lỗi phổ biến.

Nguồn: [Cisco: 802.11r/k/v trên 9800](https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/221671-understand-802-11r-11k-11v-fast-roams-on.html), [Cisco: Catalyst 9800 Best Practices](https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/technical-reference/c9800-best-practices.html)

[[hinh:wifi-roaming]]

## Bảo mật: WPA2, WPA3, OWE

- **WPA2-Personal** dùng PSK, **WPA2-Enterprise** dùng 802.1X (xem bài RADIUS).
- **WPA3-Personal** dùng **SAE** thay PSK, chống đoán mật khẩu offline. **WPA3-Enterprise** bắt buộc PMF.
- **OWE** (Enhanced Open): mạng mở nhưng mã hoá từng client, không cần mật khẩu.
- **PMF** (802.11w): bảo vệ management frame, chống deauth giả.
- **6 GHz**: không cho WPA2. Phải WPA3 hoặc OWE, PMF bắt buộc, và SAE phải dùng hash-to-element (H2E). Enhanced Open transition mode không dùng ở 6 GHz.
- SSID WPA2 và WPA3 chung (transition mode) giúp client cũ, nhưng chỉ ở 2.4 và 5 GHz.

Nguồn: [Cisco WPA3 Deployment Guide](https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/wpa3-dep-guide-og.html), [Meraki WPA3 Guide](https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/WPA3_Encryption_and_Configuration_Guide)

## Quy trình thiết kế và khảo sát

1. **Yêu cầu**: số client, loại ứng dụng (voice, video, IoT), băng tần cần, dung lượng mỗi client.
2. **Predictive survey** trên bản vẽ (Ekahau, hoặc công cụ của hãng) để ước lượng số AP và vị trí.
3. **Pre-install/AP-on-a-stick survey** ở những chỗ khó (kho, hành lang kim loại) để đo thật.
4. Lắp, rồi **post-install survey**: kiểm tra RSSI, SNR, overlap, roaming bằng thiết bị thật của người dùng.
- Tính dung lượng, không chỉ vùng phủ: một AP phủ kín phòng họp vẫn nghẽn nếu 50 người cùng gọi video.
- Vật liệu: bê tông, thang máy, kính low-E suy hao mạnh. Cisco ghi mức điển hình: tường thạch cao 3 dB, gạch 10 dB, bê tông 12 dB ([RF Reference Guide](https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/technical-reference/wireless-rf-reference-guide.html)). Thực tế lệch nhiều, hãy đo.

## Lỗi hay gặp và cách chẩn đoán

- **Kết nối được nhưng chậm**: nhìn SNR, retry %, channel utilization, rồi co-channel. Ít khi là lỗi WAN.
- **Rớt khi đi bộ**: roaming (11r chưa bật, client sticky, vùng chồng quá ít).
- **Không join được SSID, chỉ một loại máy**: bảo mật không khớp (WPA3-only, 11r, PMF).
- **Không có IP**: lỗi DHCP hoặc VLAN trên uplink AP, không phải radio.
- **Nhiều máy cùng rớt giờ cố định**: radar DFS, hoặc thiết bị nhiễu (lò vi sóng, camera).
- Công cụ: lệnh `show` trên controller theo client MAC, Wi-Fi analyzer trên laptop, capture 802.11 (monitor mode).
- Đọc log của client (Windows: `netsh wlan show wlanreport`) để thấy lý do rớt ([Microsoft: wireless network report](https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/wireless-network-connectivity-issues-troubleshooting)).

# Quiz

### Hai AP cùng kênh 36 nghe thấy nhau. Hậu quả chính?
- [x] Chúng chia nhau airtime nên thông lượng mỗi cell giảm
- [ ] Gói bị lỗi CRC liên tục như nhiễu kênh lân cận
- [ ] Controller tự tắt một trong hai AP
- [ ] Client không thể roam giữa hai AP
> Co-channel không phá gói nhưng bắt hai AP chờ nhau (CSMA/CA).

### Client báo RSSI -65 dBm, noise floor -95 dBm. SNR là bao nhiêu?
- [x] 30 dB
- [ ] 160 dB
- [ ] 65 dB
- [ ] 95 dB
> SNR = -65 trừ (-95) = 30 dB.

### Sau khi bật 802.11r, một nhóm laptop đời cũ không kết nối được SSID. Nên làm gì trước?
- [x] Thử tắt 11r hoặc dùng chế độ FT mixed cho SSID đó
- [ ] Giảm công suất phát của AP xuống 5 dBm
- [ ] Đổi băng tần từ 5 GHz sang 2.4 GHz
- [ ] Thêm một SSID mới cho mỗi laptop
> Client cũ có thể không hiểu thông tin FT trong beacon.

### Điều nào đúng với SSID chạy trên 6 GHz?
- [x] Bắt buộc WPA3 hoặc OWE, và PMF
- [ ] Cho phép WPA2-Personal nếu mật khẩu dài
- [ ] Chỉ cần WPA2 kèm PMF tuỳ chọn
- [ ] Không cần mã hoá vì 6 GHz ít nhiễu
> 6 GHz không cho WPA2. PMF bắt buộc.

### Ai là bên quyết định chuyển sang AP khác khi roam?
- [x] Client
- [ ] AP đang phục vụ
- [ ] Controller
- [ ] RADIUS server
> 11k và 11v chỉ gợi ý. Client mới là bên quyết định.

### Người dùng báo Wi-Fi chậm, SNR tốt, channel utilization 85 %. Nghi gì trước?
- [x] Airtime bị chiếm bởi co-channel, data rate thấp hoặc quá nhiều SSID
- [ ] Mật khẩu PSK sai
- [ ] Sai VLAN trên cổng switch
- [ ] Chứng chỉ RADIUS server hết hạn
> SNR tốt nhưng airtime đầy cho thấy vấn đề ở cạnh tranh kênh, không phải kết nối.
