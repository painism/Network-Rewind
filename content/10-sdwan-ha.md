---
id: sdwan
level: 2
port: SD-WAN HA
title: SD-WAN và HA
summary: Chọn link theo chất lượng thật, và firewall nào làm chủ khi có sự cố.
labs: sdwan, ha
---

## SD-WAN trên FortiGate có 4 mảnh

1. **Member**: các interface WAN hoặc VPN.
2. **Zone**: nhóm member, dùng trong firewall policy.
3. **Performance SLA**: đo latency, jitter, packet loss liên tục.
4. **Rule**: traffic nào dùng chiến lược chọn link nào.

Vẫn cần default route trỏ vào SD-WAN zone.

## Chiến lược chọn link

- **Manual**: theo thứ tự khai báo.
- **Best quality**: link có chỉ số tốt nhất.
- **Lowest cost (SLA)**: trong các link đạt SLA, chọn link rẻ nhất.

Không rule nào khớp thì dùng **implicit rule**: chia tải theo thuật toán mặc định là source IP.

```
diagnose sys sdwan health-check
diagnose sys sdwan service
diagnose firewall proute list
```

Tên lệnh có thể khác theo phiên bản, ví dụ `service4` ở các bản mới. Gõ `?` để xem.

## HA: bầu primary

FGCP so lần lượt, dừng ở tiêu chí đầu tiên phân thắng bại:

- **Override tắt (mặc định)**: monitored port → HA uptime → priority → serial.
- **Override bật**: monitored port → priority → HA uptime → serial.

Uptime chênh không quá **5 phút** thì coi như bằng nhau. Đây là lý do đặt priority cao mà máy đó vẫn không làm primary.

## HA: điều cần nhớ khi vận hành

- **Active-passive**: một máy chạy. **Active-active**: chủ yếu chia tải phần quét security profile, không nhân đôi mọi thứ.
- Muốn giữ session TCP khi failover phải bật `session-pickup`.
- Hai máy phải cùng model và cùng firmware.
- Override và priority **không đồng bộ**, phải đặt riêng trên từng máy.
- Nên có ít nhất 2 heartbeat link. Mất hết heartbeat gây **split-brain**: cả hai cùng làm primary.

```
get system ha status
diagnose sys ha checksum cluster   # kiểm tra đồng bộ cấu hình
```

# Quiz

### HA override tắt. FW-A priority 200 vừa khởi động, FW-B priority 100 đã chạy 30 ngày. Ai là primary?
- [x] FW-B, vì HA uptime lâu hơn
- [ ] FW-A, vì priority cao hơn
- [ ] Cả hai
- [ ] Máy có serial cao hơn
> Override tắt thì uptime xét trước priority.

### Mất toàn bộ heartbeat link giữa hai máy HA thì sao?
- [x] Split-brain, cả hai cùng làm primary
- [ ] Cả hai tắt
- [ ] Secondary tự khoá lại
- [ ] Không ảnh hưởng
> Mỗi máy tưởng máy kia đã chết.

### Chiến lược Lowest cost (SLA) chọn link nào?
- [x] Link rẻ nhất trong số đạt SLA
- [ ] Link rẻ nhất bất kể chất lượng
- [ ] Link có latency thấp nhất
- [ ] Link băng thông lớn nhất
> SLA lọc trước, cost quyết định sau.

### HA failover xong, các phiên TCP đang chạy bị đứt. Thiếu gì?
- [x] session-pickup
- [ ] override
- [ ] Priority cao hơn
- [ ] VDOM
> Session chỉ được đồng bộ khi bật session-pickup.

### Policy route và SD-WAN rule cùng khớp một traffic. Cái nào thắng?
- [x] Policy route
- [ ] SD-WAN rule
- [ ] Chia tải
- [ ] Cái tạo trước
> Policy route được tra trước SD-WAN rule.

### Lệnh nào cho biết từng link SD-WAN có đạt SLA không?
- [x] diagnose sys sdwan health-check
- [ ] get system ha status
- [ ] diagnose vpn tunnel list
- [ ] show vlan brief
> Lệnh này in latency, jitter, loss và trạng thái từng member.
