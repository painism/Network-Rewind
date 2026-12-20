// Mỗi lab: { title, intro, init(), form(s), out(s), top?, mark?, blank?, act?, change?, tasks }
//   init   trạng thái ban đầu (JSON thuần)      form   HTML phần cấu hình
//   out    HTML kết quả, vẽ lại sau mỗi thay đổi  top    phần hình nằm trên cấu hình, chiều cao nên ổn định
//   mark   { 'policies.2': true }: dòng cấu hình đang quyết định kết quả, sẽ được tô sáng
//   blank  dòng mới cho từng danh sách            act    nút riêng của lab: { tên(s) }
//   tasks  nhiệm vụ, làm từng cái một: { id, t: tên, story: tình huống, do: [việc cần làm], learn: điều rút ra,
//          hint: gợi ý, ok(s): đã đạt chưa, set(s)?: chỉnh trạng thái mở đầu, open?: [nhóm cấu hình mở sẵn] }
// Ô nhập gắn data-k="đường.dẫn" vào state. Nút dòng: data-a="add|del|up|down|edit" data-l="tên danh sách".
if (typeof require !== 'undefined') globalThis.Net = require('./engine.js');

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const inp = (label, k, v, attr = '') => `<label>${label}<input data-k="${k}" value="${esc(v)}" ${attr}></label>`;
const num = (label, k, v, attr = '') => inp(label, k, v, `type="number" min="0" ${attr}`);
const sel = (label, k, v, opts) => `<label>${label}<select data-k="${k}">${opts.map(o => {
  const [val, t] = Array.isArray(o) ? o : [o, o];
  return `<option value="${esc(val)}"${String(val) === String(v) ? ' selected' : ''}>${esc(t)}</option>`;
}).join('')}</select></label>`;
const chk = (label, k, v) => `<label class="chk"><input type="checkbox" data-k="${k}"${v ? ' checked' : ''}>${label}</label>`;
// Mỗi dòng hiện thành một câu đọc được (say), bấm Sửa mới mở các ô nhập
const rows = (list, items, draw, what, say) => items.map((r, i) => `<div class="row" data-row="${list}.${i}"><div class="rowtop"><b class="n">${i + 1}</b><span class="say">${say(r)}</span>
<span class="ops"><button data-a="up" data-l="${list}" data-i="${i}" aria-label="Đưa ${what} ${i + 1} lên"${i ? '' : ' disabled'}>↑</button>
<button data-a="down" data-l="${list}" data-i="${i}" aria-label="Đưa ${what} ${i + 1} xuống"${i < items.length - 1 ? '' : ' disabled'}>↓</button>
<button data-a="del" data-l="${list}" data-i="${i}" aria-label="Xoá ${what} ${i + 1}">Xoá</button>
<button data-a="edit" data-l="${list}" data-i="${i}" aria-expanded="false" aria-label="Sửa ${what} ${i + 1}">Sửa</button></span></div><div class="fields" hidden>${draw(r, `${list}.${i}`)}</div></div>`).join('')
  + `<button data-a="add" data-l="${list}">Thêm ${what}</button>`;
const group = (id, title, note, html) => `<details class="grp" data-g="${id}"><summary><b>${title}</b> <span>${note}</span></summary>${html}</details>`;
const stepsHtml = steps => `<ol class="steps">${steps.map(x =>
  `<li class="${x.ok ? 'ok' : 'bad'}"><b>${x.ok ? 'Qua' : 'Dừng'}${x.name ? ': ' + esc(x.name) : ''}</b> ${esc(x.t)}${x.dbg ? `<code>${esc(x.dbg)}</code>` : ''}</li>`).join('')}</ol>`;
// Dãy chốt kiểm tra: [tên, câu hỏi], stop là vị trí dừng (lớn hơn số chốt nghĩa là qua hết)
const gates = (G, stop) => `<ol class="gates">${G.map(([n, q], i) => { const st = i < stop ? 'ok' : i === stop ? 'bad' : ''; return `<li class="${st}"><b>${n}</b><span>${q}</span><em>${st === 'ok' ? 'Qua' : st ? 'Dừng' : 'Chưa tới'}</em></li>`; }).join('')}</ol>`;
const verdict = (ok, t) => `<p class="verdict ${ok ? 'ok' : 'bad'}">${t}</p>`;

// ---------- Routing: gắn kết quả parse vào từng route ----------
const AD = { C: 0, S: 1, 'B (eBGP)': 20, O: 110, R: 120, 'B (iBGP)': 200 };
function routeCalc(s) {
  const all = s.routes.map((r, i) => ({ ...r, i, ad: +r.ad, metric: +r.metric, c: Net.cidr(r.dst) }));
  const rib = Net.rib(all), dst = Net.ip(s.dst);
  return { all, rib, dst, ...(dst === null ? { hit: [], best: [] } : Net.lookup(rib, dst)) };
}

// ---------- FortiGate: dùng chung cho bài FortiGate và PBR ----------
const IFS = ['lan', 'dmz', 'wan1', 'wan2'];
const fortiBase = () => ({
  pkt: { in: 'lan', src: '10.0.1.20', dst: '8.8.8.8', port: 443 },
  up: { wan1: true, wan2: true }, strict: false,
  routes: [{ dst: '0.0.0.0/0', dev: 'wan1', ad: 10, pri: 1 }, { dst: '0.0.0.0/0', dev: 'wan2', ad: 20, pri: 1 }],
  vip: { on: true, ext: '203.0.113.2', extport: 8443, map: '172.16.1.10', mapport: 443 },
  policies: [
    { on: true, in: 'lan', out: 'wan1', src: '10.0.1.0/24', dst: 'all', port: '', act: 'accept', nat: true },
    { on: true, in: 'lan', out: 'dmz', src: 'all', dst: '172.16.1.0/24', port: '', act: 'accept', nat: false },
    { on: true, in: 'wan1', out: 'dmz', src: 'all', dst: 'all', port: 443, act: 'accept', nat: false },
  ],
});
const fortiPkt = s => group('pkt', 'Gói tin đang thử', 'gửi từ đâu, tới đâu', `<p class="quick">Chọn nhanh: <button data-a="act" data-n="pUser">LAN ra Internet</button> <button data-a="act" data-n="pDmz">LAN tới DMZ</button> <button data-a="act" data-n="pWeb">Internet vào web</button> <button data-a="act" data-n="pWan2">Internet vào wan2</button></p>
<div class="fields">${sel('Vào cổng', 'pkt.in', s.pkt.in, IFS)}${inp('IP nguồn', 'pkt.src', s.pkt.src)}${inp('IP đích', 'pkt.dst', s.pkt.dst)}${num('TCP port đích', 'pkt.port', s.pkt.port, 'max="65535"')}</div>`);
const fortiAct = {
  pUser: s => { s.pkt = { in: 'lan', src: '10.0.1.20', dst: '8.8.8.8', port: 443 }; },
  pDmz: s => { s.pkt = { in: 'lan', src: '10.0.1.20', dst: '172.16.1.20', port: 445 }; },
  pWeb: s => { s.pkt = { in: 'wan1', src: '192.0.2.80', dst: '203.0.113.2', port: 8443 }; },
  pWan2: s => { s.pkt = { in: 'wan2', src: '192.0.2.50', dst: '198.51.100.2', port: 443 }; },
};
const portSay = p => p ? 'port ' + esc(p) : 'mọi port';
const off = r => r.on ? '' : ' <i>(đang tắt)</i>';
const fortiCommon = s => group('if', 'Đường truyền', 'bật, tắt wan1 và wan2', `<div class="fields">${chk('wan1 đang chạy', 'up.wan1', s.up.wan1)}${chk('wan2 đang chạy', 'up.wan2', s.up.wan2)}</div>`)
  + group('route', 'Static route', 'đi đâu thì ra cổng nào', rows('routes', s.routes, (r, k) =>
    inp('Đích', k + '.dst', r.dst) + sel('Ra cổng', k + '.dev', r.dev, IFS) + num('Distance', k + '.ad', r.ad) + num('Priority', k + '.pri', r.pri), 'route',
    r => `Tới <b>${esc(r.dst)}</b> đi <b>${esc(r.dev)}</b>, distance ${esc(r.ad)}, priority ${esc(r.pri)}`)
  + `<p class="note">Distance nhỏ nhất mới được vào bảng route. Cùng distance thì priority nhỏ được dùng trước.</p><div class="fields">${chk('RPF kiểu strict (mặc định là tắt)', 'strict', s.strict)}</div>`);
const fortiPol = s => group('pol', 'Firewall policy', 'ai được đi đâu, xét từ trên xuống', rows('policies', s.policies, (r, k) =>
  chk('Bật', k + '.on', r.on) + sel('Vào cổng', k + '.in', r.in, IFS) + sel('Ra cổng', k + '.out', r.out, IFS)
  + inp('Source', k + '.src', r.src) + inp('Destination', k + '.dst', r.dst, 'list="dstopts"') + num('Port', k + '.port', r.port, 'placeholder="mọi"')
  + sel('Action', k + '.act', r.act, [['accept', 'ACCEPT'], ['deny', 'DENY']]) + chk('NAT', k + '.nat', r.nat), 'policy',
  r => `<b>${esc(r.in)} → ${esc(r.out)}</b>, từ ${esc(r.src)} tới <b>${esc(r.dst)}</b>, ${portSay(r.port)}, <b>${r.act === 'deny' ? 'DENY' : 'ACCEPT'}</b>${r.nat ? ', có NAT' : ''}${off(r)}`)
  + `<datalist id="dstopts"><option>all</option><option>VIP</option><option>172.16.1.0/24</option></datalist><p class="note">Không dòng nào khớp thì gói bị chặn (implicit deny). Destination nhận: all, VIP, hoặc dạng 10.0.0.0/8.</p>`);
const fortiVip = s => group('vip', 'Virtual IP (VIP)', 'mở server bên trong ra Internet', `<p class="note">Ai gọi IP và port ngoài sẽ được chuyển tới server trong. VIP chỉ chạy khi có policy dùng nó làm Destination.</p><div class="fields">${chk('Bật', 'vip.on', s.vip.on)}${inp('IP ngoài', 'vip.ext', s.vip.ext)}${num('Port ngoài', 'vip.extport', s.vip.extport)}${inp('Server trong', 'vip.map', s.vip.map)}${num('Port trong', 'vip.mapport', s.vip.mapport)}</div>`);

// Chốt: [tên, câu hỏi chốt đó trả lời, tên bước trong engine, nhóm cấu hình liên quan]
const GATES = [['Vào cổng', 'từ đâu tới?', ['Nhập liệu', 'Interface', 'Nhận gói'], 'pkt'], ['VIP', 'đổi đích không?', ['DNAT (VIP)'], 'vip'], ['RPF', 'nguồn có hợp lệ không?', ['RPF check'], 'route'],
  ['Chọn đường', 'ra cổng nào?', ['Local-in', 'Policy route', 'Routing table'], 'route'], ['Policy', 'có cho qua không?', ['Firewall policy'], 'pol'], ['SNAT', 'đổi nguồn không?', ['SNAT'], 'pol'], ['Ra cổng', 'đi tiếp', ['Ra ngoài'], '']];
function fortiTop(s) {
  const r = Net.forti(s), last = r.steps.at(-1), stop = GATES.findIndex(g => g[2].includes(last.name));
  const P = { lan: [70, 110, 'LAN', '10.0.1.0/24'], dmz: [250, 208, 'DMZ', '172.16.1.0/24'], wan1: [430, 50, 'Internet, wan1', '203.0.113.2'], wan2: [430, 170, 'Internet, wan2', '198.51.100.2'] };
  const bad = [...s.routes.filter(x => !Net.cidr(x.dst)).map(x => x.dst), ...[...s.policies, ...(s.proutes || [])].flatMap(x => [x.src, x.dst]).filter(x => x !== 'VIP' && !Net.addr(x))];
  const fixAt = last.name === 'Local-in' && s.vip ? 'pol' : last.name === 'Interface' ? 'if' : GATES[stop][3];
  return `<p class="say-pkt">Đang thử: <b>${esc(s.pkt.src)}</b> đi vào cổng <b>${esc(s.pkt.in)}</b>, muốn tới <b>${esc(s.pkt.dst)}</b> port <b>${esc(s.pkt.port)}</b></p>
<svg class="topo scene" viewBox="0 0 500 240" role="img" aria-label="FortiGate ở giữa, nối LAN, DMZ và hai đường Internet">${Object.entries(P).map(([n, [x, y]]) => {
    const on = n === s.pkt.in || (r.ok && n === r.out), cut = !r.ok && n === r.out && n !== s.pkt.in;
    return `<g class="${s.up[n] === false ? 'down' : on ? 'on' : cut ? 'cut' : ''}"><line x1="250" y1="110" x2="${x}" y2="${y}"/></g>`;
  }).join('')}<g class="box-fw"><rect x="190" y="84" width="120" height="52" rx="8"/><text x="250" y="116">FortiGate</text></g>${Object.entries(P).map(([n, [x, y, t, ip]]) =>
    `<g class="box-end"><rect x="${x - 69}" y="${y - 25}" width="138" height="50" rx="8"/><text x="${x}" y="${y - 4}">${t}</text><text class="ip" x="${x}" y="${y + 15}">${s.up[n] === false ? 'mất kết nối' : ip}</text></g>`).join('')}</svg>
<ol class="gates">${GATES.map(([n, q], i) => { const st = r.ok || i < stop ? 'ok' : i === stop ? 'bad' : ''; return `<li class="${st}"><b>${n}</b><span>${q}</span><em>${st === 'ok' ? 'Qua' : st ? 'Dừng' : 'Chưa tới'}</em></li>`; }).join('')}</ol>
<div class="why-box">${verdict(r.ok, r.ok ? `Gói đi được, ra cổng ${r.out}.` : `Gói dừng ở chốt ${GATES[stop][0]}. ${esc(last.t)}`)}${r.ok || !fixAt ? '' : `<button data-a="goto" data-g="${fixAt}">Mở phần cấu hình liên quan</button>`}</div>`
    + (bad.length ? `<p class="warn">Địa chỉ sai định dạng, đang bị bỏ qua: ${bad.map(x => esc(x) || '(trống)').join(', ')}</p>` : '');
}
function fortiOut(s) {
  const rib = Net.fgRib(s).map(x => `${x.type}  ${(Net.str(x.c.net) + '/' + x.c.len).padEnd(18)} [${x.ad}/0] ${x.dev}${x.type === 'S' ? `  priority ${x.pri}` : ''}`).join('\n');
  return `<details class="log"><summary><b>Xem chi tiết</b> <span>từng chốt, log debug flow và bảng route</span></summary>${stepsHtml(Net.forti(s).steps)}<h4>Bảng route đang active</h4><pre>${esc(rib)}</pre></details>`;
}
const fortiMark = s => { const r = Net.forti(s); return { ...(r.policy ? { ['policies.' + (r.policy - 1)]: true } : {}), ...(r.pr === undefined ? {} : { ['proutes.' + r.pr]: true }) }; };
// Trạng thái mở đầu cho các nhiệm vụ PBR sau: đã có policy lan → wan2
const pbrPol = s => { s.policies.push({ on: true, in: 'lan', out: 'wan2', src: 'all', dst: 'all', port: '', act: 'accept', nat: true }); };
const same = (p, q) => Object.keys(q).every(k => String(p[k]) === String(q[k]));
const lanNet = { in: 'lan', src: '10.0.1.20', dst: '8.8.8.8' }, lanDmz = { in: 'lan', src: '10.0.1.20', dst: '172.16.1.20' };
const run = (s, pkt, patch) => Net.forti({ ...s, ...patch, pkt: { port: 443, ...pkt } });

const LABS = {
subnet: {
  title: 'Máy soi subnet', intro: 'Đổi IP và prefix, xem 32 bit tách thành phần network và phần host.',
  init: () => ({ ip: '192.168.1.77', len: 27 }),
  form: s => `<div class="fields">${inp('Địa chỉ IP', 'ip', s.ip)}${sel('Prefix', 'len', s.len, Array.from({ length: 33 }, (_, i) => [i, '/' + i]))}</div>`,
  out: s => {
    const ip = Net.ip(s.ip);
    if (ip === null) return verdict(false, 'IP chưa đúng dạng, ví dụ 192.168.1.77');
    const r = Net.subnet(ip, +s.len), bits = ip.toString(2).padStart(32, '0');
    return `<div class="bits" role="img" aria-label="${s.len} bit network, ${32 - s.len} bit host">${[0, 8, 16, 24].map(o =>
      `<span>${[...bits.slice(o, o + 8)].map((b, i) => `<i class="${o + i < s.len ? 'net' : ''}">${b}</i>`).join('')}<small>${(ip >>> (24 - o)) & 255}</small></span>`).join('')}</div>
<p class="note">Ô đậm là phần network, ô nhạt là phần host.</p>
<dl class="kv"><dt>Network<dd>${Net.str(r.net)}/${s.len}<dt>Broadcast<dd>${+s.len >= 31 ? 'không có' : Net.str(r.bc)}<dt>Host dùng được<dd>${Net.str(r.first)} đến ${Net.str(r.last)}<dt>Số host<dd>${r.hosts.toLocaleString('vi-VN')}<dt>Subnet mask<dd>${Net.str(r.mask)}<dt>Wildcard<dd>${Net.str(r.wild)}</dl>`;
  },
  tasks: [
    { id: 'a', story: 'Phòng họp cần một subnet nhỏ, đủ cho đúng 62 thiết bị.',
      do: ['Nhập IP 10.20.30.40.', 'Đổi prefix cho tới khi dòng "Số host" ra 62.'],
      learn: 'Mỗi bit host thêm vào làm số địa chỉ gấp đôi, rồi trừ 2 cho network và broadcast.',
      t: 'Cho 10.20.30.40 nằm trong subnet có đúng 62 host.', hint: '62 = 2^6 − 2, vậy phần host cần 6 bit.', ok: s => s.ip === '10.20.30.40' && +s.len === 26 },
    { id: 'b', story: 'Hai văn phòng dùng 172.16.5.1 và 172.16.6.1. Bạn muốn một route duy nhất bao cả hai.',
      do: ['Nhập một trong hai IP.', 'Thu ngắn prefix tới khi dải host chứa cả hai IP.'],
      learn: 'Route tổng hợp dừng ở bit cuối cùng mà hai địa chỉ còn giống nhau.',
      t: 'Tìm prefix dài nhất chứa cả 172.16.5.1 và 172.16.6.1 (nhập một trong hai IP).', hint: '5 = 00000101, 6 = 00000110. Hai octet này giống nhau 6 bit đầu.', ok: s => ['172.16.5.1', '172.16.6.1'].includes(s.ip.trim()) && +s.len === 22 },
  ],
},

l2: {
  title: 'Hai máy, hai switch, một trunk', intro: 'Máy A có IP 10.0.10.11/24, cắm vào SW1. Máy B cắm vào SW2. Router nối SW1, là gateway của cả hai VLAN. A ping B.',
  init: () => ({ avlan: '10', bvlan: '10', bnet: '20', t10: true, t20: false, router: false }),
  form: s => `<div class="fields">${sel('Port của A', 'avlan', s.avlan, [['10', 'VLAN 10'], ['20', 'VLAN 20']])}${sel('Port của B', 'bvlan', s.bvlan, [['10', 'VLAN 10'], ['20', 'VLAN 20']])}
${sel('IP của B', 'bnet', s.bnet, [['10', '10.0.10.22/24'], ['20', '10.0.20.22/24']])}${chk('Trunk cho VLAN 10', 't10', s.t10)}${chk('Trunk cho VLAN 20', 't20', s.t20)}${chk('Có router giữa hai VLAN', 'router', s.router)}</div>`,
  out: s => {
    const r = Net.l2(s);
    return `<div class="hops"><span>A, VLAN ${s.avlan}</span><i></i><span class="fw">SW1${s.router ? ' + router' : ''}</span><i class="${s.t10 || s.t20 ? '' : 'cut'}"></i><span class="fw">SW2</span><i></i><span>B, VLAN ${s.bvlan}</span></div>`
      + verdict(r.ok, r.ok ? 'Ping thành công' : 'Ping thất bại') + stepsHtml(r.steps);
  },
  tasks: [
    { id: 'a', story: 'Người dùng ở A không mở được máy in B. A ở VLAN 10, B có IP của VLAN 20.',
      do: ['Đọc kết quả bên dưới để biết gói chết ở bước nào.', 'Sửa từng thứ một, đọc lại sau mỗi lần sửa.'],
      learn: 'Khác VLAN thì cần ba thứ cùng đúng: có router, port đúng VLAN, và trunk cho VLAN đó qua.',
      t: 'Cho A ping được B khi B có IP 10.0.20.22 (khác VLAN).', hint: 'Cần router, B đúng VLAN 20, và trunk phải cho VLAN 20 qua.', ok: s => s.bnet === '20' && Net.l2(s).ok },
    { id: 'b', story: 'Router đang mang đi bảo hành. A và B vẫn phải nói chuyện được với nhau.',
      do: ['Đổi IP và VLAN của B sao cho không cần router nữa.'],
      learn: 'Cùng subnet và cùng VLAN thì hai máy tự tìm nhau bằng ARP, không cần gateway.',
      t: 'Cho A ping được B mà không cần router.', hint: 'Cùng subnet, cùng VLAN, trunk cho VLAN đó đi qua.', ok: s => !s.router && Net.l2(s).ok },
  ],
},

route: {
  title: 'Bảng route tranh tài', intro: 'Pha 1 loại route thua AD hoặc metric trong cùng prefix. Pha 2 chọn prefix dài nhất khớp IP đích.',
  init: () => ({ dst: '10.1.1.50', routes: [
    { up: true, dst: '0.0.0.0/0', type: 'S', ad: 1, metric: 0, via: 'ISP1' },
    { up: true, dst: '0.0.0.0/0', type: 'S', ad: 250, metric: 0, via: 'ISP2' },
    { up: true, dst: '10.1.0.0/16', type: 'S', ad: 1, metric: 0, via: 'Core' },
    { up: true, dst: '10.1.1.0/24', type: 'O', ad: 110, metric: 20, via: 'R2' },
    { up: true, dst: '10.1.1.0/24', type: 'R', ad: 120, metric: 2, via: 'R3' }] }),
  mark: s => Object.fromEntries(routeCalc(s).best.map(x => ['routes.' + x.i, true])),
  blank: { routes: () => ({ up: true, dst: '10.0.0.0/8', type: 'S', ad: 1, metric: 0, via: 'R4' }) },
  // Đổi loại route thì AD về mặc định của loại đó
  change: (s, k) => { const m = k.match(/^routes\.(\d+)\.type$/); if (m) { const r = s.routes[m[1]]; r.ad = AD[r.type]; return true; } },
  form: s => `<div class="fields">${inp('IP đích cần tra', 'dst', s.dst)}</div><fieldset><legend>Route mà router biết</legend>${rows('routes', s.routes, (r, k) =>
    chk('Up', k + '.up', r.up) + inp('Prefix', k + '.dst', r.dst) + sel('Nguồn', k + '.type', r.type, Object.keys(AD)) + num('AD', k + '.ad', r.ad, 'max="255"') + num('Metric', k + '.metric', r.metric) + inp('Next-hop', k + '.via', r.via), 'route',
    r => `<b>${esc(r.dst)}</b> qua <b>${esc(r.via)}</b>, nguồn ${esc(r.type)}, AD ${esc(r.ad)}, metric ${esc(r.metric)}${r.up ? '' : ' <i>(đang down)</i>'}`)}</fieldset>`,
  out: s => {
    const r = routeCalc(s), b = r.best;
    const why = x => !x.c ? 'Prefix sai định dạng' : !x.up ? 'Đang down' : !r.rib.includes(x) ? 'Thua AD hoặc metric, không vào bảng'
      : r.dst === null ? 'Trong bảng' : b.includes(x) ? 'Được chọn' : r.hit.includes(x) ? 'Khớp nhưng prefix ngắn hơn' : 'Trong bảng, không khớp IP đích';
    return (r.dst === null ? verdict(false, 'IP đích chưa đúng dạng') : b.length ? verdict(true, `Đi ${b.map(x => esc(x.via)).join(' và ')} theo ${esc(b[0].dst)}${b.length > 1 ? ' (ECMP)' : ''}`) : verdict(false, 'Không có route, gói bị drop'))
      + `<ol class="steps">${r.all.map(x => `<li class="${b.includes(x) ? 'ok' : r.rib.includes(x) ? 'mid' : 'out'}"><b>${esc(x.dst)} via ${esc(x.via)}</b> ${esc(x.type)} [${x.ad}/${x.metric}]. ${why(x)}.</li>`).join('')}</ol>`;
  },
  tasks: [
    { id: 'a', story: 'Đường ISP1 vừa đứt. Công ty có ISP2 dự phòng. IP đích đang tra là 8.8.8.8.',
      do: ['Bấm Sửa ở route đi ISP1 và bỏ tick Up.', 'Xem route nào được chọn thay thế.'],
      learn: 'Floating static có AD cao nằm chờ, chỉ vào bảng khi route chính biến mất.',
      set: s => { s.dst = '8.8.8.8'; }, t: 'Cho ISP1 hỏng và xem 8.8.8.8 chuyển sang ISP2.', hint: 'Dòng số 1: bấm Sửa, bỏ tick Up.', ok: s => s.dst.trim() === '8.8.8.8' && s.routes.some(r => r.via === 'ISP1' && !r.up) && routeCalc(s).best[0]?.via === 'ISP2' },
    { id: 'b', story: 'Hai router cùng quảng bá 10.1.1.0/24. Bạn muốn dùng R3 thay vì R2.',
      do: ['Tìm hai dòng có cùng prefix 10.1.1.0/24.', 'Sửa AD để R3 thắng, không tắt R2.'],
      learn: 'Cùng một prefix thì AD thấp hơn thắng, không cần xét metric.',
      t: 'Làm 10.1.1.50 đi qua R3 trong khi route của R2 vẫn up.', hint: 'Cùng prefix thì so AD: hạ AD của R3 xuống dưới 110.', ok: s => s.dst.trim() === '10.1.1.50' && s.routes.some(r => r.via === 'R2' && r.up) && routeCalc(s).best.map(r => r.via).join() === 'R3' },
    { id: 'c', story: 'Bạn không được tắt route nào, cũng không được sửa AD, nhưng traffic phải đi qua Core.',
      do: ['Nghĩ xem ngoài AD còn điều gì quyết định đường đi.', 'Sửa prefix của route Core.'],
      learn: 'Prefix dài hơn luôn thắng khi tra bảng, bất kể AD.',
      t: 'Làm 10.1.1.50 đi qua Core mà không tắt route nào, không sửa AD.', hint: 'Cho Core một prefix dài hơn /24, ví dụ 10.1.1.0/25.', ok: s => s.dst.trim() === '10.1.1.50' && s.routes.length >= 5 && s.routes.every(r => r.up) && ['R2', 'R3'].every(v => s.routes.some(r => r.via === v && r.dst === '10.1.1.0/24' && +r.ad === AD[r.type])) && s.routes.filter(r => r.via === 'Core').every(r => +r.ad === 1) && routeCalc(s).best.map(r => r.via).join() === 'Core' },
  ],
},

ospf: {
  title: 'OSPF tìm đường', intro: 'Đổi cost hoặc bấm vào một link trên hình để ngắt. Đường tô đậm là đường SPF chọn từ A tới F.',
  init: () => ({ links: [['A', 'B', 10], ['A', 'C', 5], ['B', 'D', 10], ['C', 'D', 20], ['C', 'E', 10], ['D', 'F', 5], ['E', 'F', 20]].map(([a, b, cost]) => ({ a, b, cost, up: true })) }),
  act: { flip: (s, i) => { s.links[i].up = !s.links[i].up; } },
  form: s => `<div class="links">${s.links.map((l, i) => `<div>${num(`Cost ${l.a}–${l.b}`, `links.${i}.cost`, l.cost, 'min="1" max="65535"')}${chk('Up', `links.${i}.up`, l.up)}</div>`).join('')}</div>`,
  out: s => {
    const P = { A: [50, 150], B: [175, 60], C: [175, 240], D: [315, 60], E: [315, 240], F: [440, 150] };
    const r = Net.paths(s.links.map(l => ({ ...l, cost: Math.max(1, +l.cost || 1) })), 'A', 'F');
    const on = l => r.best.some(p => p.path.some((n, i) => [l.a + l.b, l.b + l.a].includes(n + p.path[i + 1])));
    return (r.best.length ? verdict(true, `${r.best.map(p => p.path.join(' → ')).join(' và ')}, tổng cost ${r.best[0].cost}${r.best.length > 1 ? ' (ECMP)' : ''}`) : verdict(false, 'F không tới được từ A'))
      + `<svg class="topo" viewBox="0 0 490 300" role="img" aria-label="Sơ đồ 6 router A đến F">${s.links.map((l, i) => {
        const [x1, y1] = P[l.a], [x2, y2] = P[l.b], mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        return `<g class="${!l.up ? 'down' : on(l) ? 'on' : ''}" data-a="act" data-n="flip" data-i="${i}"><line class="hit" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><rect x="${mx - 21}" y="${my - 14}" width="42" height="28" rx="6"/><text x="${mx}" y="${my + 6}">${l.up ? esc(l.cost) : '✕'}</text></g>`;
      }).join('')}${Object.entries(P).map(([n, [x, y]]) => `<circle cx="${x}" cy="${y}" r="24"/><text class="node" x="${x}" y="${y + 7}">${n}</text>`).join('')}</svg>
<p class="note">Các đường khả dĩ: ${r.all.slice(0, 4).map(p => `${p.path.join('-')} (${p.cost})`).join(', ') || 'không có'}</p>`;
  },
  tasks: [
    { id: 'a', story: 'Cáp giữa router B và D bị đứt.',
      do: ['Bấm vào link B–D trên hình.', 'Xem đường đậm chuyển sang đâu.'],
      learn: 'OSPF tự tính lại đường từ bản đồ chung, bạn không phải sửa gì.',
      t: 'Ngắt link B–D và xem mạng hội tụ sang đường khác.', hint: 'Bấm vào link B–D trên hình, hoặc bỏ tick Up.', ok: s => !s.links[2].up && Net.paths(s.links, 'A', 'F').best.length > 0 },
    { id: 'b', story: 'Bạn muốn dồn traffic sang router E để theo dõi, nhưng chưa được ngắt link nào.',
      do: ['Giữ mọi link đang Up.', 'Đổi cost để đường qua E rẻ nhất.'],
      learn: 'Chỉnh cost là cách chuyển traffic êm trước khi bảo trì.',
      t: 'Ép traffic đi qua E mà không ngắt link nào.', hint: 'Giảm cost E–F, hoặc tăng cost D–F.', ok: s => s.links.every(l => l.up) && Net.paths(s.links.map(l => ({ ...l, cost: +l.cost })), 'A', 'F').best.every(p => p.path.includes('E')) },
    { id: 'c', story: 'Bạn muốn dùng cả hai đường cùng lúc thay vì để một đường nhàn rỗi.',
      do: ['Xem dòng "Các đường khả dĩ" để biết tổng cost từng đường.', 'Chỉnh một link để hai đường bằng nhau.'],
      learn: 'Hai đường cùng tổng cost thì OSPF chia tải cho cả hai (ECMP).',
      t: 'Tạo ECMP: hai đường bằng cost nhau cùng được dùng.', hint: 'A-B-D-F đang là 25, A-C-D-F là 30. Giảm C–D đi 5.', ok: s => Net.paths(s.links.map(l => ({ ...l, cost: +l.cost })), 'A', 'F').best.length > 1 },
  ],
},

bgp: {
  title: 'BGP best path', intro: 'Ba đường tới cùng một prefix. Tiêu chí được xét lần lượt, dừng khi chỉ còn một đường.',
  init: () => ({ p: [
    { n: 'ISP1', weight: 0, lp: 100, aslen: 3, origin: 0, med: 0, ibgp: 0, igp: 10, rid: 1 },
    { n: 'ISP2', weight: 0, lp: 100, aslen: 2, origin: 0, med: 50, ibgp: 0, igp: 10, rid: 2 },
    { n: 'R-iBGP', weight: 0, lp: 100, aslen: 2, origin: 0, med: 50, ibgp: 1, igp: 5, rid: 3 }] }),
  form: s => s.p.map((x, i) => `<div class="row"><b class="n wide">${x.n}</b>${num('Weight', `p.${i}.weight`, x.weight)}${num('Local pref', `p.${i}.lp`, x.lp)}${num('Độ dài AS path', `p.${i}.aslen`, x.aslen)}${sel('Origin', `p.${i}.origin`, x.origin, [[0, 'IGP'], [1, 'EGP'], [2, 'incomplete']])}${num('MED', `p.${i}.med`, x.med)}${sel('Loại', `p.${i}.ibgp`, x.ibgp, [[0, 'eBGP'], [1, 'iBGP']])}${num('IGP metric', `p.${i}.igp`, x.igp)}</div>`).join(''),
  out: s => {
    const r = Net.eliminate(s.p, Net.bgpSteps);
    return verdict(true, `Best path: ${r.winner.n}`) + `<ol class="steps">${r.log.map(l => `<li class="${l.out.length ? 'ok' : 'out'}"><b>${l.name}</b> ${l.out.length ? `Loại ${l.out.map(x => x.n).join(', ')}.` : 'Bằng nhau, xét tiếp.'}</li>`).join('')}</ol>
<p class="note">Lab lược bỏ bước "route tự sinh" và các tie-break phụ, đồng thời coi mọi đường đến từ cùng một AS láng giềng. Thực tế MED mặc định chỉ so giữa các đường như vậy.</p>`;
  },
  tasks: [
    { id: 'a', story: 'Sếp muốn toàn công ty ra Internet bằng ISP1 vì đường này ổn định hơn.',
      do: ['Tìm thuộc tính có tác dụng trong toàn AS.', 'Tăng nó cho ISP1, giữ nguyên Weight.'],
      learn: 'Local preference là công cụ chính để chọn đường ra. Weight chỉ có tác dụng trên một router.',
      t: 'Ép traffic ra ISP1 bằng thuộc tính có hiệu lực trong toàn AS, giữ Weight bằng 0.', hint: 'Local preference cao hơn thắng và được chia sẻ cho mọi router iBGP.', ok: s => s.p.every(x => +x.weight === 0) && s.p.every((x, i) => i === 0 || +x.lp < +s.p[0].lp) },
    { id: 'b', story: 'Các bên đã thống nhất dùng MED để chọn đường.',
      do: ['Giữ Weight và Local pref của ba đường bằng nhau.', 'Chỉnh MED của R-iBGP để nó thắng.'],
      learn: 'MED chỉ được xét khi các tiêu chí phía trên hoà nhau.',
      t: 'Giữ Weight và Local pref bằng nhau, làm đường iBGP thắng nhờ MED.', hint: 'AS path của R-iBGP đang bằng ISP2. Hạ MED của R-iBGP xuống dưới 50.', ok: s => new Set(s.p.map(x => +x.weight)).size === 1 && new Set(s.p.map(x => +x.lp)).size === 1 && (r => r.winner.n === 'R-iBGP' && r.log.at(-1).name.startsWith('MED'))(Net.eliminate(s.p, Net.bgpSteps)) },
  ],
},

acl: {
  title: 'Phòng thử ACL', intro: 'Sửa ACL rồi thử gói tin. Địa chỉ gõ theo kiểu Cisco: any, host 10.0.0.1, hoặc 10.0.0.0 0.0.0.255.',
  init: () => ({
    pkt: { proto: 'tcp', src: '10.0.10.25', dst: '10.0.20.10', port: 23 },
    rules: [
      { act: 'permit', proto: 'ip', src: '10.0.10.0 0.0.0.255', dst: 'any', port: '' },
      { act: 'deny', proto: 'tcp', src: 'any', dst: 'any', port: 23 }] }),
  mark: s => { const r = Net.acl(s.rules, { ...s.pkt, src: Net.ip(s.pkt.src) ?? 0, dst: Net.ip(s.pkt.dst) ?? 0 }); return r.i < 0 ? {} : { ['rules.' + r.i]: true }; },
  blank: { rules: () => ({ act: 'permit', proto: 'tcp', src: 'any', dst: 'any', port: 443 }) },
  form: s => `<fieldset><legend>Gói tin thử</legend><div class="fields">${sel('Protocol', 'pkt.proto', s.pkt.proto, ['tcp', 'udp', 'icmp'])}${inp('Source', 'pkt.src', s.pkt.src)}${inp('Destination', 'pkt.dst', s.pkt.dst)}${num('Port đích', 'pkt.port', s.pkt.port, 'max="65535"')}</div></fieldset>
<fieldset><legend>access-list extended LAB</legend>${rows('rules', s.rules, (r, k) =>
    sel('Action', k + '.act', r.act, ['permit', 'deny']) + sel('Protocol', k + '.proto', r.proto, ['ip', 'tcp', 'udp', 'icmp']) + inp('Source', k + '.src', r.src, 'list="aclopts"') + inp('Destination', k + '.dst', r.dst, 'list="aclopts"') + num('Port', k + '.port', r.port, 'placeholder="mọi"'), 'dòng',
    r => `<b>${r.act}</b> ${r.proto}, từ <b>${esc(r.src)}</b> tới <b>${esc(r.dst)}</b>, ${portSay(r.port)}`)}
<datalist id="aclopts"><option>any</option><option>host 10.0.10.25</option><option>10.0.10.0 0.0.0.255</option><option>10.0.20.0 0.0.0.255</option></datalist></fieldset>`,
  out: s => {
    const p = { ...s.pkt, src: Net.ip(s.pkt.src), dst: Net.ip(s.pkt.dst) };
    if (p.src === null || p.dst === null) return verdict(false, 'IP của gói thử chưa đúng dạng');
    const r = Net.acl(s.rules, p), ok = r.act === 'permit';
    return verdict(ok, ok ? `PERMIT ở dòng ${r.i + 1}` : r.i < 0 ? 'DENY bởi implicit deny ở cuối ACL' : `DENY ở dòng ${r.i + 1}`)
      + `<ol class="steps">${s.rules.map((x, i) => { const l = r.log[i]; return `<li class="${!l ? 'out' : l.why ? 'mid' : ok ? 'ok' : 'bad'}"><b>${x.act} ${x.proto}</b> ${!l ? 'Không xét tới, đã khớp dòng trên.' : l.why ? `Không khớp: ${esc(l.why)}.` : 'Khớp, dừng tại đây.'}</li>`; }).join('')}<li class="${r.i < 0 ? 'bad' : 'out'}"><b>implicit deny</b> ${r.i < 0 ? 'Không dòng nào khớp nên rơi vào đây.' : 'Không xét tới.'}</li></ol>
<h4>Cấu hình tương ứng</h4><pre>ip access-list extended LAB\n${esc(s.rules.map((x, i) => ` ${(i + 1) * 10} ${x.act} ${x.proto} ${x.src} ${x.dst}${x.port && /tcp|udp/.test(x.proto) ? ' eq ' + x.port : ''}`).join('\n'))}</pre>${s.rules.length ? '' : '<p class="note">Lab luôn tính implicit deny. Trên IOS, gắn một ACL chưa được tạo lên interface thì mọi gói đều qua.</p>'}`;
  },
  tasks: (t => [
    { id: 'a', story: 'Bạn đã viết dòng chặn Telnet, nhưng user vẫn telnet vào server được.',
      do: ['Nhìn dòng có nhãn "đang khớp".', 'Dùng nút mũi tên đổi thứ tự hai dòng.'],
      learn: 'ACL dừng ở dòng khớp đầu tiên. Dòng cụ thể phải nằm trên dòng tổng quát.',
      t: 'Chặn Telnet (port 23) từ VLAN 10, vẫn cho HTTPS (443) đi. Không thêm hay xoá dòng.', hint: 'Thứ tự sai: đưa dòng deny lên trên dòng permit.', ok: s => s.rules.length === 2 && t(s, 'tcp', '10.0.10.25', '10.0.20.10', 23) === 'deny' && t(s, 'tcp', '10.0.10.25', '10.0.20.10', 443) === 'permit' },
    { id: 'b', story: 'Máy mới cắm vào không nhận được IP. Lúc này máy chưa có địa chỉ, nên source là 0.0.0.0.',
      do: ['Thêm một dòng.', 'Cho phép đúng gói DHCP: udp, port 67.'],
      learn: 'Permit theo subnet không khớp máy chưa có IP, nên DHCP phải được cho phép riêng.',
      t: 'Cho máy mới xin được DHCP: UDP từ 0.0.0.0 tới 255.255.255.255 port 67. Các gói UDP khác từ 0.0.0.0 vẫn bị chặn.', hint: 'permit udp any any, port 67.', ok: s => t(s, 'udp', '0.0.0.0', '255.255.255.255', 67) === 'permit' && t(s, 'udp', '0.0.0.0', '255.255.255.255', 9999) === 'deny' },
    { id: 'c', story: 'VLAN 10 không được vào khu server, trừ máy của quản trị viên 10.0.10.25.',
      do: ['Sắp ba dòng theo thứ tự: ngoại lệ, cấm, cho phép phần còn lại.', 'Đổi IP nguồn của gói thử để tự kiểm tra.'],
      learn: 'Mẫu hay dùng: ngoại lệ trên cùng, quy tắc chung ở giữa, permit cuối.',
      t: 'Cấm VLAN 10 vào 10.0.20.0/24, trừ máy 10.0.10.25. Internet (8.8.8.8:443) vẫn đi được.', hint: 'Ba lớp: permit host 10.0.10.25, rồi deny cả VLAN 10 tới 10.0.20.0 0.0.0.255, rồi permit phần còn lại.', ok: s => t(s, 'tcp', '10.0.10.25', '10.0.20.10', 443) === 'permit' && t(s, 'tcp', '10.0.10.26', '10.0.20.10', 443) === 'deny' && t(s, 'tcp', '10.0.10.26', '8.8.8.8', 443) === 'permit' },
  ])((s, proto, a, b, port) => Net.acl(s.rules, { proto, src: Net.ip(a), dst: Net.ip(b), port }).act),
},

nat: {
  title: 'Bảng session PAT', intro: 'Hai máy trong LAN chung IP public 203.0.113.2. Gửi gói và xem router phân biệt chúng bằng gì.',
  init: () => ({ src: '10.0.1.20', sport: 50000, dst: '8.8.8.8', dport: 443, reply: 50000, ses: [], last: '' }),
  act: {
    send: s => {
      const r = Net.pat(s.ses, { src: s.src, sport: +s.sport, dst: s.dst.trim(), dport: +s.dport }, '203.0.113.2');
      if (r.isNew) s.ses.push(r.session);
      s.last = `${r.isNew ? 'Tạo session mới' : 'Dùng lại session cũ'}: ${s.src}:${s.sport} thành 203.0.113.2:${r.session.nport}` + (r.session.nport !== +s.sport ? '. Port gốc đã có máy khác dùng nên router đổi port.' : '.');
    },
    clear: s => { s.ses = []; s.last = ''; },
  },
  form: s => `<div class="fields">${sel('Máy gửi', 'src', s.src, ['10.0.1.20', '10.0.1.30'])}${num('Source port', 'sport', s.sport, 'min="1024" max="65535"')}${inp('Đích', 'dst', s.dst)}${num('Port đích', 'dport', s.dport, 'max="65535"')}</div>
<p class="quick"><button class="go" data-a="act" data-n="send">Gửi gói ra Internet</button> <button data-a="act" data-n="clear">Xoá bảng session</button></p>
<div class="fields">${num('Gói trả lời tới 203.0.113.2, port', 'reply', s.reply, 'max="65535"')}</div>`,
  out: s => {
    const back = s.ses.find(x => x.nport === +s.reply);
    return (s.last ? `<p class="verdict ok">${esc(s.last)}</p>` : '<p class="note">Chưa có session. Bấm "Gửi gói ra Internet".</p>')
      + (s.ses.length ? `<div class="scroll"><table><thead><tr><th>Bên trong</th><th>Sau NAT</th><th>Đích</th></tr></thead><tbody>${s.ses.map(x => `<tr${x === back ? ' class="hl"' : ''}><td>${esc(x.src)}:${x.sport}</td><td>${x.nip}:${x.nport}</td><td>${esc(x.dst)}:${x.dport}</td></tr>`).join('')}</tbody></table></div>` : '')
      + verdict(!!back, back ? `Gói trả lời tới port ${s.reply} được chuyển về ${esc(back.src)}:${back.sport}` : `Gói tới port ${s.reply} không khớp session nào, bị bỏ. Muốn mở từ ngoài vào phải có DNAT.`)
      + '<p class="note">Lab so khớp chiều về chỉ bằng port để dễ thấy. Thiết bị thật so cả IP và port của máy ngoài, nên có thể dùng lại một port cho nhiều đích.</p>';
  },
  tasks: [
    { id: 'a', story: 'Hai máy trong công ty tình cờ dùng cùng source port khi ra Internet.',
      do: ['Bấm "Gửi gói ra Internet".', 'Đổi máy gửi sang 10.0.1.30 rồi gửi tiếp, giữ port 50000.'],
      learn: 'Router đổi sang port khác để hai session không lẫn nhau.',
      t: 'Cho hai máy gửi từ cùng source port 50000 và xem port bị đổi.', hint: 'Gửi từ .20, đổi máy gửi sang .30, giữ port 50000, gửi tiếp.', ok: s => s.ses.some(x => x.sport !== x.nport) && new Set(s.ses.map(x => x.src)).size === 2 },
    { id: 'b', story: 'Server bên ngoài trả lời. Router phải đưa gói về đúng máy 10.0.1.30.',
      do: ['Chọn máy 10.0.1.30 rồi gửi gói để tạo session.', 'Nhập port của gói trả lời theo cột "Sau NAT".'],
      learn: 'Chiều về được tìm theo bảng session, không tra lại từ đầu.',
      t: 'Đặt port của gói trả lời sao cho nó về đúng máy 10.0.1.30.', hint: 'Nhìn cột "Sau NAT" của dòng 10.0.1.30.', ok: s => s.ses.find(x => x.nport === +s.reply)?.src === '10.0.1.30' },
  ],
},

forti: {
  title: 'Gói tin đi qua FortiGate', intro: 'Bạn quản trị chiếc FortiGate ở giữa hình. Mỗi gói tin phải qua bảy chốt từ trái sang phải. Gói dừng ở chốt nào thì sửa cấu hình của chốt đó.',
  init: fortiBase, act: fortiAct, top: fortiTop, mark: fortiMark,
  blank: { routes: () => ({ dst: '10.0.0.0/8', dev: 'dmz', ad: 10, pri: 1 }), policies: () => ({ on: true, in: 'lan', out: 'wan2', src: 'all', dst: 'all', port: '', act: 'accept', nat: true }) },
  form: s => fortiPol(s) + fortiVip(s) + fortiCommon(s) + fortiPkt(s),
  out: fortiOut,
  tasks: [
    { id: 'd', story: 'Làm quen trước đã. Một nhân viên trong LAN đang ra Internet bình thường: bảy chốt đều xanh.',
      do: ['Bấm Sửa ở policy số 1, rồi bỏ tick Bật.', 'Nhìn chốt nào chuyển sang đỏ.'],
      learn: 'Không có policy nào khớp thì gói bị chặn, dù route vẫn đúng. Đó là implicit deny, trong log ghi là policy 0.',
      open: ['pol'], t: 'Khởi động: tắt một policy và xem chuyện gì xảy ra', hint: 'Policy số 1 là dòng "lan → wan1" có NAT.', ok: s => s.pkt.in === 'lan' && (r => !r.ok && r.policy === 0 && r.out === 'wan1')(Net.forti(s)) },
    { id: 'a', story: 'Khách báo không vào được website công ty. Web server nằm trong DMZ, đã có VIP và đã có policy wan1 → dmz.',
      do: ['Xem gói dừng ở chốt nào.', 'Bấm Sửa ở policy wan1 → dmz và đổi Destination thành VIP.'],
      learn: 'VIP chỉ hoạt động khi có policy dùng nó làm Destination. Để "all" thì FortiGate tưởng gói gửi cho chính nó.',
      open: ['pol'], set: s => fortiAct.pWeb(s), t: 'Cho khách từ Internet vào web server qua VIP 203.0.113.2:8443.', hint: 'Policy wan1 → dmz phải có destination là VIP, và port là port sau DNAT (443).', ok: s => same(s.pkt, { in: 'wan1', dst: '203.0.113.2', port: 8443 }) && (r => r.ok && r.vip)(Net.forti(s)) },
    { id: 'b', story: 'Trung tâm giám sát ngoài Internet kiểm tra wan2, nhưng gói bị FortiGate bỏ ngay khi vào.',
      do: ['Xem chốt RPF: FortiGate có đường về nguồn qua wan2 không?', 'Sửa route wan2: cùng distance với wan1, priority lớn hơn.'],
      learn: 'Route phải nằm trong bảng thì RPF mới qua. Priority lớn hơn giữ wan1 làm đường chính. Gói giờ dừng ở bước sau chỉ vì lab không mở dịch vụ nào trên chính FortiGate.',
      open: ['route'], set: s => fortiAct.pWan2(s), t: 'Cho gói từ Internet vào wan2 qua được RPF, mà LAN vẫn ra Internet bằng wan1.', hint: 'Cùng distance cho hai default route, priority của wan2 lớn hơn. Giữ RPF ở chế độ feasible.', ok: s => run(s, { in: 'wan2', src: '192.0.2.50', dst: '198.51.100.2' }).steps.some(x => x.name === 'RPF check' && x.ok) && run(s, lanNet).out === 'wan1' && s.up.wan1 },
    { id: 'c', story: 'Đường wan1 vừa đứt. Route dự phòng qua wan2 đã có, vậy mà nhân viên vẫn mất Internet.',
      do: ['Xem gói đang muốn ra cổng nào.', 'Bấm "Thêm policy" cho cặp cổng đó, nhớ bật NAT.'],
      learn: 'Đổi đường thì cặp cổng cũng đổi. Mỗi đường ra cần policy riêng, hoặc gom hai WAN vào một zone.',
      open: ['pol'], set: s => { s.up.wan1 = false; }, t: 'wan1 đứt, đưa LAN ra Internet bằng wan2.', hint: 'Route dự phòng có sẵn. Thiếu policy lan → wan2 có NAT.', ok: s => !s.up.wan1 && run(s, lanNet).ok },
  ],
},

pbr: {
  title: 'Policy route trên FortiGate', intro: 'Vẫn là chiếc FortiGate đó, có thêm policy route ép phòng Kế toán (10.0.1.0/24) đi wan2. Policy route được xét trước bảng route nên dễ gây tác dụng phụ.',
  init: () => ({ ...fortiBase(), vip: null, proutes: [{ on: true, in: 'lan', src: '10.0.1.0/24', dst: 'all', port: '', act: 'forward', out: 'wan2' }] }),
  act: fortiAct, top: fortiTop, mark: fortiMark,
  blank: { ...{ routes: () => ({ dst: '10.0.0.0/8', dev: 'dmz', ad: 10, pri: 1 }), policies: () => ({ on: true, in: 'lan', out: 'wan2', src: 'all', dst: 'all', port: '', act: 'accept', nat: true }) },
    proutes: () => ({ on: true, in: 'lan', src: 'all', dst: '172.16.0.0/12', port: '', act: 'stop', out: 'wan2' }) },
  form: s => group('pr', 'Policy route', 'chọn đường theo nguồn, xét trước bảng route', rows('proutes', s.proutes, (r, k) =>
    chk('Bật', k + '.on', r.on) + sel('Vào cổng', k + '.in', r.in, IFS) + inp('Source', k + '.src', r.src) + inp('Destination', k + '.dst', r.dst) + num('Port', k + '.port', r.port, 'placeholder="mọi"')
    + sel('Action', k + '.act', r.act, [['forward', 'Forward traffic'], ['stop', 'Stop policy routing']]) + (r.act === 'stop' ? '' : sel('Ra cổng', k + '.out', r.out, IFS)), 'policy route',
    r => `Từ <b>${esc(r.src)}</b> (${esc(r.in)}) tới <b>${esc(r.dst)}</b>, ${portSay(r.port)}: <b>${r.act === 'stop' ? 'quay về bảng route' : 'ép ra ' + esc(r.out)}</b>${off(r)}`)) + fortiPol(s) + fortiCommon(s) + fortiPkt(s),
  change: (s, k) => /^proutes\.\d+\.act$/.test(k),
  out: fortiOut,
  tasks: [
    { id: 'a', story: 'Bạn đã tạo policy route để Kế toán ra Internet bằng wan2. Vừa xong thì họ mất mạng.',
      do: ['Xem gói dừng ở chốt nào.', 'Thêm thứ còn thiếu cho cặp cổng lan → wan2.'],
      learn: 'Policy route chỉ chọn đường, không cấp quyền đi qua.',
      open: ['pol'], t: 'LAN ra Internet bằng wan2 thành công, nhờ policy route.', hint: 'PBR đã chọn wan2 nhưng chưa có firewall policy lan → wan2 kèm NAT.', ok: s => (r => r.ok && r.out === 'wan2' && r.by === 'pbr')(run(s, lanNet)) },
    { id: 'b', story: 'Kế toán đã ra được Internet, nhưng không ai mở được file server 172.16.1.20 trong DMZ.',
      do: ['Xem policy route đang đẩy gói nội bộ đi đâu.', 'Thêm policy route "Stop policy routing" cho đích nội bộ và đưa lên đầu.'],
      learn: 'Policy route được xét trước cả route connected, nên phải loại đích nội bộ ra trước.',
      open: ['pr'], set: s => { pbrPol(s); fortiAct.pDmz(s); }, t: 'LAN vào được file server ở DMZ, trong khi Internet vẫn đi wan2.', hint: 'Thêm policy route "Stop policy routing" cho đích 172.16.0.0/12 và đưa lên đầu.', ok: s => (r => r.ok && r.out === 'wan2' && r.by === 'pbr')(run(s, lanNet)) && (r => r.ok && r.out === 'dmz')(run(s, { ...lanDmz, port: 445 })) },
    { id: 'c', story: 'Wan2 chỉ nên chở HTTPS. Web thường (port 80) vẫn đi wan1.',
      do: ['Giới hạn policy route theo port.', 'Đổi port của gói thử giữa 443 và 80 để tự kiểm tra.'],
      learn: 'Policy route lọc được theo port, điều static route không làm được.',
      open: ['pr'], set: s => pbrPol(s), t: 'Chỉ HTTPS (443) đi wan2, HTTP (80) đi wan1, cả hai đều thành công.', hint: 'Đặt Port 443 cho dòng policy route ra wan2.', ok: s => (r => r.ok && r.out === 'wan2')(run(s, lanNet)) && (r => r.ok && r.out === 'wan1')(run(s, { ...lanNet, port: 80 })) },
  ],
},

vpn: {
  title: 'Dựng tunnel HQ và chi nhánh', intro: 'Cấu hình hai đầu đang lệch nhau nhiều chỗ. Sửa tới khi traffic chạy được.',
  init: () => ({
    a: { ike: 2, p1: 'AES256-SHA256', dh: 14, psk: 'Hq-Branch-01', p2: 'AES256-SHA256', pfs: 14, local: '10.0.1.0/24', remote: '10.0.2.0/24', route: true, pol: true },
    b: { ike: 2, p1: 'AES128-SHA256', dh: 14, psk: 'Hq-Branch-01', p2: 'AES256-SHA256', pfs: 'tắt', local: '10.0.1.0/24', remote: '10.0.2.0/24', route: false, pol: true } }),
  form: s => `<div class="two">${[['a', 'HQ (LAN 10.0.1.0/24)'], ['b', 'Chi nhánh (LAN 10.0.2.0/24)']].map(([k, t]) => `<fieldset><legend>${t}</legend><div class="fields">
${sel('IKE version', k + '.ike', s[k].ike, [1, 2])}${sel('Phase 1 proposal', k + '.p1', s[k].p1, ['AES128-SHA256', 'AES256-SHA256', 'AES256-SHA512'])}${sel('DH group', k + '.dh', s[k].dh, [14, 19, 20, 21])}${inp('Pre-shared key (giả lập)', k + '.psk', s[k].psk, 'autocomplete="off"')}
${sel('Phase 2 proposal', k + '.p2', s[k].p2, ['AES128-SHA256', 'AES256-SHA256', 'AES256GCM'])}${sel('PFS group', k + '.pfs', s[k].pfs, ['tắt', 14, 19, 20])}${sel('Local selector', k + '.local', s[k].local, ['10.0.1.0/24', '10.0.2.0/24'])}${sel('Remote selector', k + '.remote', s[k].remote, ['10.0.1.0/24', '10.0.2.0/24'])}
${chk('Route qua tunnel', k + '.route', s[k].route)}${chk('Policy LAN ↔ tunnel', k + '.pol', s[k].pol)}</div></fieldset>`).join('')}</div>`,
  // ép về chuỗi để so sánh được giá trị lấy từ <select>
  norm: s => ['a', 'b'].map(k => Object.fromEntries(Object.entries(s[k]).map(([n, v]) => [n, typeof v === 'boolean' ? v : String(v)]))),
  out: s => {
    const r = Net.vpn(...LABS.vpn.norm(s));
    return `<div class="hops"><span>HQ</span><i class="${r.ok ? '' : 'cut'}"></i><span>Chi nhánh</span></div>` + verdict(r.ok && !r.flap, r.flap ? 'Traffic đang chạy, nhưng tunnel sẽ rớt khi rekey vì PFS lệch' : r.ok ? 'Traffic chạy qua tunnel' : `Dừng ở: ${r.steps.at(-1).name}`) + stepsHtml(r.steps);
  },
  tasks: [
    { id: 'a', story: 'Tunnel HQ và chi nhánh không lên. Hai bên do hai người cấu hình.',
      do: ['So từng ô Phase 1 của hai bên.', 'Sửa chỗ lệch.'],
      learn: 'Phase 1 cần hai đầu giống nhau về IKE version, proposal, DH group và khoá.',
      t: 'Đưa Phase 1 lên.', hint: 'So proposal Phase 1 hai đầu.', ok: s => Net.vpn(...LABS.vpn.norm(s)).steps.some(x => x.name === 'Pre-shared key' && x.ok) },
    { id: 'b', story: 'Phase 1 đã lên nhưng hai bên vẫn chưa gửi được dữ liệu.',
      do: ['Sửa lần lượt theo chỗ đang dừng.', 'Selector hai bên phải là ảnh gương của nhau.'],
      learn: 'Tunnel up chưa đủ: còn cần selector đối xứng, route và policy ở cả hai đầu. Với IKEv2, PFS lệch không chặn tunnel lúc đầu mà làm nó rớt mỗi lần rekey.',
      set: s => { s.b.p1 = s.a.p1; }, t: 'Cho traffic chạy thông và không rớt khi rekey, với HQ giữ selector local 10.0.1.0/24.', hint: 'Đảo selector ở chi nhánh, thêm route, rồi cho PFS hai đầu giống nhau.', ok: s => s.a.local === '10.0.1.0/24' && s.a.remote === '10.0.2.0/24' && (v => v.ok && !v.flap)(Net.vpn(...LABS.vpn.norm(s))) },
  ],
},

sdwan: {
  title: 'SD-WAN chọn link', intro: 'Văn phòng có ba đường WAN. Chọn chiến lược cho rule, kéo chất lượng từng đường, rồi xem FortiGate đẩy traffic đi đâu.',
  init: () => ({ mode: 'manual', thr: 10, sla: { lat: 100, jit: 30, loss: 2 }, members: [
    { n: 'FTTH', up: true, lat: 20, jit: 5, loss: 0, cost: 5 }, { n: 'MPLS', up: true, lat: 35, jit: 2, loss: 0, cost: 20 }, { n: 'LTE', up: true, lat: 70, jit: 20, loss: 1, cost: 10 }] }),
  form: s => `<div class="fields">${sel('Chiến lược', 'mode', s.mode, [['manual', 'Manual'], ['best', 'Best quality (latency)'], ['cost', 'Lowest cost (SLA)'], ['max', 'Maximize bandwidth (SLA)']])}${s.mode === 'best' ? num('link-cost-threshold (%)', 'thr', s.thr) : ''}${num('SLA latency tối đa (ms)', 'sla.lat', s.sla.lat)}${num('SLA jitter tối đa (ms)', 'sla.jit', s.sla.jit)}${num('SLA loss tối đa (%)', 'sla.loss', s.sla.loss)}</div>
${s.members.map((m, i) => `<div class="row"><b class="n wide">${m.n}</b>${chk('Up', `members.${i}.up`, m.up)}<label>Latency (ms)<input type="range" min="1" max="300" data-k="members.${i}.lat" value="${esc(m.lat)}"></label><label>Loss (%)<input type="range" min="0" max="20" data-k="members.${i}.loss" value="${esc(m.loss)}"></label>${num('Jitter (ms)', `members.${i}.jit`, m.jit)}${num('Cost', `members.${i}.cost`, m.cost)}</div>`).join('')}`,
  change: (s, k) => k === 'mode', // ô link-cost-threshold chỉ hiện với Best quality
  out: s => {
    const { wins, ...r } = Net.sdwan(s);
    return verdict(wins.length, !wins.length ? 'Mọi link đều down' : wins.length > 1 ? `Session chia cho ${wins.map(x => x.n).join(', ')}` : `Traffic đi ${wins[0].n}`) + `<ol class="steps">${r.members.map(m => `<li class="${!m.up ? 'out' : m.pass ? 'ok' : 'bad'}"><b>${m.n}</b> ${!m.up ? 'Down.' : `${m.lat} ms, jitter ${m.jit} ms, loss ${m.loss}%, cost ${m.cost}. ${m.pass ? 'Đạt SLA' : 'Không đạt SLA'}.`}</li>`).join('')}</ol>
<p class="note">Thứ tự trong danh sách cũng là độ ưu tiên trong rule. Lab giả định mọi link đều có route tới đích, và bỏ qua độ trễ khi link hồi phục (hold-down-time).</p>`;
  },
  tasks: [
    { id: 'a', story: 'Đường FTTH rẻ nhất nhưng chiều nào cũng chập chờn.',
      do: ['Chọn chiến lược Lowest cost (SLA).', 'Kéo chất lượng FTTH cho tới khi vượt ngưỡng SLA.'],
      learn: 'SLA lọc trước, cost quyết định sau.',
      t: 'Ở chế độ Lowest cost (SLA), làm FTTH bị loại vì chất lượng để traffic sang LTE.', hint: 'Chọn Lowest cost, kéo latency hoặc loss của FTTH vượt SLA, vẫn để Up.', ok: s => s.mode === 'cost' && s.members[0].up && Net.sdwan(s).wins[0]?.n === 'LTE' },
    { id: 'b', story: 'Đồng nghiệp chọn Manual cho đơn giản. Hãy chỉ ra rủi ro.',
      do: ['Giữ chiến lược Manual.', 'Làm FTTH kém đi mà không tắt nó.'],
      learn: 'Manual chỉ nhìn link còn sống hay không, không nhìn chất lượng.',
      t: 'Cho thấy điểm yếu của Manual: traffic vẫn đi FTTH dù link này không đạt SLA.', hint: 'Đổi về Manual và để FTTH có loss cao.', ok: s => s.mode === 'manual' && (([w]) => w?.n === 'FTTH' && !w.pass)(Net.sdwan(s).wins) },
    { id: 'c', story: 'Rule dùng Best quality. MPLS đang đo 38 ms, FTTH 40 ms, vậy mà traffic vẫn đi FTTH.',
      do: ['Giữ nguyên số đo của hai link.', 'Tìm thiết lập đang cho FTTH lợi thế và chỉnh nó.'],
      learn: 'link-cost-threshold mặc định 10% giúp link đứng trước không bị đổi vì chênh lệch nhỏ. Để 0 thì nhạy hơn, nhưng traffic dễ nhảy qua nhảy lại.',
      set: s => { s.mode = 'best'; s.members[0].lat = 40; s.members[1].lat = 38; },
      t: 'Cho traffic sang MPLS vì nó nhanh hơn 2 ms.', hint: 'Đặt link-cost-threshold về 0.', ok: s => s.mode === 'best' && +s.members[0].lat === 40 && +s.members[1].lat === 38 && Net.sdwan(s).wins[0]?.n === 'MPLS' },
    { id: 'd', story: 'Băng thông một đường không đủ. Bạn muốn FTTH và MPLS cùng gánh, còn LTE tính tiền theo GB thì không.',
      do: ['Chọn chiến lược chia được cho nhiều link.', 'Siết SLA cho LTE rớt mà hai đường kia vẫn đạt.'],
      learn: 'Chỉ Maximize bandwidth chia session cho nhiều link, và nó dùng mọi link đạt SLA, không nhìn cost.',
      t: 'Chia session cho đúng FTTH và MPLS, vẫn để LTE up.', hint: 'Chọn Maximize bandwidth, rồi hạ SLA latency xuống 50 ms. LTE đang 70 ms.', ok: s => s.mode === 'max' && s.members[2].up && Net.sdwan(s).wins.map(x => x.n).join() === 'FTTH,MPLS' },
  ],
},

radius: {
  title: 'Đăng nhập Wi-Fi công ty bằng 802.1X', intro: 'Laptop không nói chuyện thẳng với máy chủ RADIUS. Controller đứng giữa chuyển lời. Đăng nhập phải qua sáu chốt, dừng ở đâu thì sửa ở đó.',
  init: () => ({ nas: '10.0.0.10', nad: '10.0.0.10', sec: 'Wifi-Lab-01', sec2: 'Wifi-Lab-01', eap: 'peap', ca: true, cert: false, pass: true, group: 'staff', override: true, v20: true, v30: false }),
  change: (s, k) => k === 'eap', // ô chứng chỉ và ô mật khẩu đổi theo kiểu EAP
  top: s => {
    const r = Net.radius(s), stop = r.ok ? 9 : r.steps.length - 1;
    const G = [['Tới RADIUS', 'server có nhận ra controller?', 'srv'], ['Shared secret', 'hai bên cùng khoá?', 'wlc'], ['Cert của server', 'laptop có tin server?', 'cli'], ['Danh tính', 'ai đang đăng nhập?', 'cli'], ['Áp VLAN', 'vào đúng mạng chưa?', 'wlc'], ['DHCP', 'có nhận được IP?', 'sw']];
    return `<div class="hops"><span>Laptop</span><i></i><span>AP và controller</span><i class="${stop < 2 ? 'cut' : ''}"></i><span>RADIUS (ISE, ClearPass)</span></div>
${gates(G, stop)}
<div class="why-box">${verdict(r.ok, r.ok ? `Vào được Wi-Fi, đúng VLAN ${r.vlan}.` : `Dừng ở chốt ${G[stop][0]}. ${esc(r.steps[stop].t)}`)}${r.ok ? '' : `<button data-a="goto" data-g="${G[stop][2]}">Mở phần cấu hình liên quan</button>`}</div>`;
  },
  form: s => group('wlc', 'Wireless controller', 'thiết bị gửi request tới RADIUS', `<div class="fields">${inp('IP controller dùng để gửi request', 'nas', s.nas)}${inp('Shared secret (giả lập)', 'sec', s.sec, 'autocomplete="off"')}${chk('Allow AAA Override (nhận VLAN từ RADIUS)', 'override', s.override)}</div>`)
    + group('srv', 'Máy chủ RADIUS', 'khai báo controller nào được hỏi', `<div class="fields">${inp('IP controller đã khai', 'nad', s.nad)}${inp('Shared secret (giả lập)', 'sec2', s.sec2, 'autocomplete="off"')}</div><p class="note">Quy tắc đã có sẵn: nhóm Nhân viên vào VLAN 20, nhóm Nhà thầu vào VLAN 30.</p>`)
    + group('cli', 'Laptop người dùng', 'kiểu đăng nhập và chứng chỉ', `<div class="fields">${sel('Nhóm', 'group', s.group, [['staff', 'Nhân viên'], ['vendor', 'Nhà thầu']])}${sel('Kiểu EAP', 'eap', s.eap, [['peap', 'PEAP (mật khẩu)'], ['tls', 'EAP-TLS (chứng chỉ)']])}${chk('Tin CA của server', 'ca', s.ca)}${s.eap === 'tls' ? chk('Đã cài chứng chỉ cho laptop', 'cert', s.cert) : chk('Mật khẩu đúng', 'pass', s.pass)}</div>`)
    + group('sw', 'Switch nối controller', 'VLAN được phép qua trunk', `<div class="fields">${chk('VLAN 20', 'v20', s.v20)}${chk('VLAN 30', 'v30', s.v30)}</div>`),
  out: s => `<details class="log"><summary><b>Xem chi tiết</b> <span>từng bước đăng nhập</span></summary>${stepsHtml(Net.radius(s).steps)}</details><p class="note">Lab giả định controller gửi thẳng traffic của người dùng ra switch (local mode của Cisco, tunnel mode của Aruba). Tên ô Allow AAA Override theo Cisco.</p>`,
  tasks: [
    { id: 'a', t: 'Cả công ty rớt Wi-Fi sau khi đổi IP controller. Khôi phục lại.', story: 'Đêm qua controller được đổi IP sang 10.0.0.11. Sáng nay không ai đăng nhập được, dù không ai đổi mật khẩu.',
      do: ['Xem request dừng ở chốt nào.', 'Sửa ở máy chủ RADIUS, giữ nguyên IP mới của controller.'],
      learn: 'RADIUS server chỉ trả lời thiết bị đã khai. IP lạ thì nó im lặng, nên phía controller chỉ thấy timeout chứ không thấy từ chối.', hint: 'Mở Máy chủ RADIUS, sửa IP controller đã khai thành 10.0.0.11.',
      open: ['srv'], set: s => { s.nas = '10.0.0.11'; }, ok: s => s.nas === '10.0.0.11' && Net.radius(s).ok },
    { id: 'b', t: 'Đưa nhân viên vào đúng VLAN 20.', story: 'Nhân viên đăng nhập thành công nhưng không mở được file server. Laptop đang nằm ở VLAN mặc định 99.',
      do: ['Xem server trả về VLAN nào.', 'Cho controller nhận VLAN đó.'],
      learn: 'RADIUS trả VLAN đúng chưa đủ, controller còn phải được phép áp dụng nó.', hint: 'Bật Allow AAA Override trên controller.',
      open: ['wlc'], set: s => { s.override = false; }, ok: s => s.group === 'staff' && Net.radius(s).ok },
    { id: 'c', t: 'Chuyển laptop từ mật khẩu sang EAP-TLS.', story: 'Bộ phận bảo mật muốn bỏ đăng nhập Wi-Fi bằng mật khẩu.',
      do: ['Đổi Kiểu EAP của laptop.', 'Xem chốt nào hỏng, rồi bổ sung thứ còn thiếu.'],
      learn: 'EAP-TLS cần chứng chỉ ở cả hai phía. Vì vậy phải cấp chứng chỉ cho máy trước rồi mới đổi Wi-Fi.', hint: 'Chọn EAP-TLS, rồi tick "Đã cài chứng chỉ cho laptop". Vẫn giữ "Tin CA của server".',
      open: ['cli'], ok: s => s.eap === 'tls' && Net.radius(s).ok },
    { id: 'd', t: 'Cho nhà thầu vào mạng ở VLAN 30.', story: 'Nhà thầu đăng nhập được, server trả VLAN 30, nhưng máy họ chỉ có địa chỉ 169.254.x.x.',
      do: ['Nhớ lại: 169.254 nghĩa là không có DHCP trả lời.', 'Tìm chỗ VLAN 30 bị chặn.'],
      learn: 'Đăng nhập thành công mà không có IP thì thường là lỗi VLAN trên switch, không phải lỗi RADIUS.', hint: 'Cho VLAN 30 qua trunk trên switch.',
      open: ['sw'], set: s => { s.group = 'vendor'; }, ok: s => s.group === 'vendor' && Net.radius(s).ok },
  ],
},

vpc: {
  title: 'EC2 ra vào Internet', intro: 'Một EC2 nằm trong một subnet của VPC. Gói đi và gói về phải qua từng chốt, dừng ở đâu thì sửa ở đó.',
  init: () => ({ dir: 'out', pub: true, rt: 'igw', natrt: 'igw', sgo: true, sgi: true, no443: true, niEph: true, ni443: true, noEph: true }),
  top: s => {
    const r = Net.vpc(s), n = r.steps.length, out = s.dir === 'out', stop = r.ok ? 9 : n - 1;
    const G = out ? [['SG chiều ra', 'EC2 được mở kết nối?'], ['NACL chiều ra', 'subnet cho ra 443?'], ['Route table', '0.0.0.0/0 đi đâu?'], ['Cửa ra Internet', 'có public IP để đổi sang?'], ['NACL chiều về', 'gói trả lời vào được?'], ['SG chiều về', 'có nhớ kết nối?']]
      : [['Public IP', 'khách gọi tới đâu?'], ['NACL chiều vào', 'subnet cho vào 443?'], ['SG chiều vào', 'EC2 cho vào 443?'], ['SG chiều về', 'có nhớ kết nối?'], ['NACL chiều về', 'gói trả lời ra được?'], ['Route chiều về', 'về đúng cửa cũ?']];
    const hop = ['EC2', s.rt === 'nat' && out ? 'NAT Gateway' : 'Internet Gateway', 'Internet'];
    return `<div class="hops"><span>${out ? hop[0] : 'Khách ngoài'}</span><i></i><span>${hop[1]}</span><i class="${r.ok ? '' : 'cut'}"></i><span>${out ? hop[2] : 'EC2 chạy web'}</span></div>
${gates(G, stop)}
<div class="why-box">${verdict(r.ok, r.ok ? (out ? 'EC2 ra được Internet, gói trả lời về tới nơi.' : 'Khách mở được web, gói trả lời về tới nơi.') : `Dừng ở chốt ${G[stop][0]}. ${esc(r.steps[stop].t)}`)}${r.ok ? '' : `<button data-a="goto" data-g="${r.steps[stop].g}">Mở phần cấu hình liên quan</button>`}</div>`;
  },
  form: s => group('ec2', 'EC2', 'chiều thử và public IP', `<div class="fields">${sel('Thử chiều nào', 'dir', s.dir, [['out', 'EC2 ra Internet (443)'], ['in', 'Khách ngoài vào EC2 (443)']])}${chk('Gắn public IP hoặc Elastic IP', 'pub', s.pub)}</div>`)
    + group('rt', 'Route table của subnet', 'ngoài route local còn gì', `<div class="fields">${sel('0.0.0.0/0 trỏ tới', 'rt', s.rt, [['none', 'Chưa có route'], ['igw', 'Internet Gateway'], ['nat', 'NAT Gateway']])}</div>`)
    + group('nat', 'NAT Gateway', 'subnet chứa nó', `<div class="fields">${sel('Đặt ở subnet nào', 'natrt', s.natrt, [['igw', 'Public subnet (có route tới IGW)'], ['none', 'Private subnet (chỉ có route local)']])}</div>`)
    + group('sg', 'Security Group', 'gắn vào EC2, chỉ có rule cho phép', `<div class="fields">${chk('Outbound: cho phép 443 ra 0.0.0.0/0', 'sgo', s.sgo)}${chk('Inbound: cho phép 443 từ 0.0.0.0/0', 'sgi', s.sgi)}</div>`)
    + group('nacl', 'Network ACL', 'gắn vào subnet, xét cả hai chiều', `<div class="fields">${chk('Outbound: 443', 'no443', s.no443)}${chk('Outbound: 1024-65535', 'noEph', s.noEph)}${chk('Inbound: 443', 'ni443', s.ni443)}${chk('Inbound: 1024-65535', 'niEph', s.niEph)}</div><p class="note">Rule nào không tick thì rơi vào dòng * ở cuối, tức là bị chặn.</p>`),
  out: s => `<details class="log"><summary><b>Xem chi tiết</b> <span>từng chốt gói đi qua</span></summary>${stepsHtml(Net.vpc(s).steps)}</details><p class="note">Lab chỉ xét IPv4 và TCP 443. NAT Gateway là loại zonal, NACL của subnet chứa nó coi như mở hết.</p>`,
  tasks: [
    { id: 'a', t: 'Cho EC2 mới ra được Internet.', story: 'Đồng nghiệp tạo VPC mới và một EC2 có public IP. Máy chạy nhưng không tải được bản cập nhật.',
      do: ['Xem gói dừng ở chốt nào.', 'Thêm thứ còn thiếu để gói ra được Internet Gateway.'],
      learn: 'Có public IP chưa đủ. Một subnet chỉ là public khi route table của nó có 0.0.0.0/0 trỏ tới Internet Gateway.', hint: 'Mở Route table của subnet, cho 0.0.0.0/0 trỏ tới Internet Gateway.',
      open: ['rt'], set: s => { s.rt = 'none'; }, ok: s => s.dir === 'out' && s.pub && s.rt === 'igw' && Net.vpc(s).ok },
    { id: 'b', t: 'Cho database tải bản vá mà không gắn public IP.', story: 'Database phải nằm ở private subnet, không ai ngoài Internet gọi vào được. Nhưng nó vẫn cần ra ngoài tải bản vá.',
      do: ['Đổi đường ra của subnet sang NAT Gateway.', 'Kiểm tra chính NAT Gateway có ra được Internet không.'],
      learn: 'NAT Gateway cho đi ra mà không cho ngoài mở kết nối vào. Nó phải nằm ở public subnet, không phải ở subnet của database.', hint: '0.0.0.0/0 trỏ tới NAT Gateway, và đặt NAT Gateway ở public subnet.',
      open: ['rt', 'nat'], set: s => { s.pub = false; s.natrt = 'none'; }, ok: s => s.dir === 'out' && !s.pub && s.rt === 'nat' && Net.vpc(s).ok },
    { id: 'c', t: 'Tìm chỗ chặn sau khi đội bảo mật siết NACL.', story: 'Đội bảo mật thay NACL mặc định bằng NACL riêng, chỉ cho 443. Từ lúc đó EC2 ra ngoài đều timeout, dù Security Group không đổi.',
      do: ['Xem chiều đi có qua không, chiều về dừng ở đâu.', 'Thêm đúng một rule cho NACL, đừng đụng vào Security Group.'],
      learn: 'NACL không nhớ kết nối. Cho chiều đi rồi vẫn phải cho gói trả lời vào port 1024-65535.', hint: 'Trong Network ACL, tick Inbound: 1024-65535.',
      open: ['nacl'], set: s => { s.niEph = false; s.noEph = false; }, ok: s => s.dir === 'out' && s.no443 && s.niEph && !s.noEph && Net.vpc(s).ok },
    { id: 'd', t: 'Mở web cho khách ngoài vào.', story: 'Web chạy tốt khi gọi từ trong VPC. Khách ngoài mở thì timeout.',
      do: ['Thử theo chiều khách ngoài vào EC2.', 'Sửa từng chốt cho tới khi khách mở được web.'],
      learn: 'Cùng một web server cần một rule ở Security Group, nhưng cần hai rule ở NACL: 443 đi vào và 1024-65535 đi ra.', hint: 'Security Group: cho 443 vào. Network ACL: cho 1024-65535 đi ra.',
      open: ['sg', 'nacl'], set: s => { s.dir = 'in'; s.sgi = false; s.noEph = false; }, ok: s => s.dir === 'in' && Net.vpc(s).ok },
  ],
},

mtu: {
  title: 'Web treo qua VPN', intro: 'Chi nhánh vào web ở xa qua VPN. Ping được, cổng mở được, nhưng trang cứ quay mãi. Ba phép thử dưới đây cho biết vì sao.',
  init: () => ({ path: 1446, size: 1472, icmp: false, mss: 0 }),
  top: s => {
    const r = Net.mtu(s), li = (ok, n, q, t) => `<li class="${ok ? 'ok' : 'bad'}"><b>${n}</b><span>${q}</span><em>${t}</em></li>`;
    return `<div class="hops"><span>PC, MTU 1500</span><i></i><span>VPN, MTU chưa biết</span><i class="${r.big ? '' : 'cut'}"></i><span>Web server, MTU 1500</span></div>
<ol class="gates">${li(r.pingOk, 'Ping có DF', `data ${esc(s.size)}, cả gói ${r.ping} byte`, r.pingOk ? 'Có trả lời' : s.icmp ? 'Báo cần cắt nhỏ' : 'Timeout')}${li(true, 'Bắt tay TCP', 'ba gói nhỏ', 'Qua')}${li(r.big, 'Tải trang web', `server gửi gói ${r.pkt} byte`, r.big ? 'Qua' : 'Treo')}</ol>
<div class="why-box">${verdict(r.big, { fit: `Trang tải được. MSS ${r.mss} nên gói lớn nhất là ${r.pkt} byte, vừa đường VPN.`, pmtud: 'Trang tải được. Gói đầu quá lớn bị bỏ, server nhận được ICMP báo lại nên tự gửi gói nhỏ hơn.', hole: 'Trang treo. Gói lớn bị bỏ giữa đường, còn ICMP báo lỗi thì bị chặn, nên server cứ gửi lại gói quá cỡ.' }[r.how])}</div>`;
  },
  form: s => group('ping', 'Ping thử kích thước', 'dò MTU của đường đi', `<div class="fields">${num('Số byte data', 'size', s.size, 'max="1472"')}</div><p class="note">Windows: ping -f -l ${esc(s.size)} địa-chỉ. Linux: ping -M do -s ${esc(s.size)} địa-chỉ. Cả gói bằng data cộng 28 byte header (IP 20, ICMP 8).</p>`)
    + group('fw', 'Firewall trên đường đi', 'có cho ICMP báo lỗi đi qua không', `<div class="fields">${chk('Cho ICMP type 3 code 4 (Fragmentation Needed)', 'icmp', s.icmp)}</div>`)
    + group('mss', 'MSS clamping', 'sửa MSS trong gói SYN khi đi qua VPN', `<div class="fields">${num('MSS tối đa (0 là không chỉnh)', 'mss', s.mss, 'max="1460"')}</div><p class="note">MSS là phần data TCP của một gói. Cả gói bằng MSS cộng 40 byte header (IP 20, TCP 20).</p>`),
  out: () => '<p class="note">Lab giả định hai đầu đều đặt DF và header không có option. Thực tế TCP timestamp chiếm thêm 12 byte.</p>',
  tasks: [
    { id: 'a', t: 'Tìm MTU thật của đường VPN bằng ping.', story: 'Không ai nhớ MTU của VPN là bao nhiêu. Bạn có thể tự đo từ máy người dùng.',
      do: ['Giảm số byte data cho tới khi ping có trả lời.', 'Tìm đúng số lớn nhất còn qua được.'],
      learn: 'Số lớn nhất là 1418. Cộng 28 byte header ra MTU 1446, mức tối đa AWS ghi cho Site-to-Site VPN. Thuật toán khác hoặc có NAT-T thì thấp hơn, nên phải đo.', hint: 'Thử 1400 thì qua, 1430 thì không. Chia đôi dần, đáp án là 1418.',
      open: ['ping'], ok: s => +s.size === s.path - 28 },
    { id: 'b', t: 'Cho server tự biết phải gửi gói nhỏ hơn.', story: 'Đội bảo mật chặn toàn bộ ICMP cho "an toàn". Từ đó web qua VPN bị treo.',
      do: ['Cho đúng loại ICMP cần thiết đi qua.', 'Không chỉnh MSS ở bước này.'],
      learn: 'Path MTU Discovery sống nhờ ICMP type 3 code 4. Chặn hết ICMP là tự tạo lỗi "ping được, web treo".', hint: 'Mở Firewall trên đường đi, cho ICMP type 3 code 4.',
      open: ['fw'], ok: s => s.icmp && !+s.mss },
    { id: 'c', t: 'Sửa khi không điều khiển được firewall ở giữa.', story: 'Firewall chặn ICMP là của đối tác, họ không sửa. Bạn chỉ chỉnh được thiết bị VPN của mình.',
      do: ['Đặt MSS để cả gói vừa MTU 1446.', 'Đừng đặt quá thấp: gói nhỏ thì tốn thêm header và CPU.'],
      learn: '1446 trừ 40 ra 1406. MSS clamping sửa ngay lúc bắt tay TCP nên không cần ICMP. Nó chỉ giúp TCP, không giúp UDP.', hint: 'Đặt MSS 1406. Từ 1300 tới 1406 đều được chấp nhận.',
      open: ['mss'], ok: s => !s.icmp && +s.mss >= 1300 && +s.mss <= s.path - 40 },
  ],
},

fmg: {
  title: 'Giữ FortiManager và FortiGate khớp nhau', intro: 'Bạn quản lý firewall chi nhánh bằng FortiManager (FMG). Sửa trên FMG chưa có tác dụng gì cho tới khi install. Và có người thỉnh thoảng đăng nhập thẳng vào firewall để sửa.',
  init: () => ({ auto: true, n: 41, how: 'Installed', fgt: { dns: '8.8.8.8', pol: ['LAN ra Internet'] }, rev: { dns: '8.8.8.8', pol: ['LAN ra Internet'] }, db: '8.8.8.8', pkg: ['LAN ra Internet'], base: ['LAN ra Internet'] }),
  act: Object.fromEntries(['dns', 'pol', 'local', 'retrieve', 'import', 'dev', 'all'].map(a => [a, s => Net.fmgDo(s, a)])),
  top: s => {
    const r = Net.fmg(s), pols = (xs, ys) => `<ul>${xs.map(x => `<li${ys.includes(x) ? '' : ' class="diff"'}>${x}</li>`).join('')}</ul>`;
    const st = (n, v, good, why) => `<li class="${good ? 'ok' : 'bad'}"><b>${n}</b><span>${why}</span><em>${v}</em></li>`;
    const pv = [r.dns ? `sửa  DNS server thành ${s.db}` : '', ...r.add.map(x => `thêm policy "${x}"`), ...r.del.map(x => `XOÁ  policy "${x}"`)].filter(Boolean);
    return `<div class="stores"><section><h4>Trong FortiManager</h4><p>DNS: <b>${s.db}</b></p><p>Policy package:</p>${pols(s.pkg, s.fgt.pol)}</section>
<section><h4>Revision ${s.n} (bản FMG lưu)</h4><p>DNS: <b>${s.rev.dns}</b></p><p>Policy:</p>${pols(s.rev.pol, s.fgt.pol)}</section>
<section><h4>Đang chạy trên FortiGate</h4><p>DNS: <b>${s.fgt.dns}</b></p><p>Policy:</p>${pols(s.fgt.pol, s.pkg)}</section></div>
<ol class="gates">${st('Config Status', r.config, r.config === 'Synchronized', 'FortiGate so với revision')}${st('Device settings', r.device, r.device !== 'Modified', 'database FMG so với revision')}${st('Policy Package', r.pack, ['Installed', 'Imported'].includes(r.pack), 'package so với policy thật')}</ol>
${verdict(r.ok, r.ok ? 'Mọi nơi đều khớp.' : r.del.length ? `Nếu install package bây giờ, policy ${r.del.join(', ')} sẽ bị xoá khỏi firewall.` : 'Có chỗ chưa khớp. Đọc ba trạng thái ở trên.')}
<h4>Install Preview: nếu install cả package bây giờ</h4><pre>${pv.length ? pv.join('\n') : '(không có thay đổi nào)'}</pre>`;
  },
  form: s => { const b = (a, t) => `<button data-a="act" data-n="${a}">${t}</button>`; return `<h4>Trên FortiManager</h4><p class="quick">${b('dns', 'Đổi DNS server')} ${b('pol', 'Thêm policy "Chặn Telnet"')}</p><p class="quick">${b('retrieve', 'Retrieve Config')} ${b('import', 'Import Policy')}</p><p class="quick">${b('dev', 'Install Device Settings (only)')} ${b('all', 'Install Policy Package &amp; Device Settings')}</p>
<h4>Đăng nhập thẳng vào FortiGate</h4><p class="quick">${b('local', 'Thêm policy "VENDOR" tại chỗ')}</p><div class="fields">${chk('Auto-update (FMG tự kéo thay đổi tại chỗ về)', 'auto', s.auto)}</div>`; },
  out: () => `<p class="note">Lab rút gọn còn một firewall, một thiết lập cấp thiết bị (DNS) và vài policy. Auto-update trong lab chạy ngay lập tức, máy thật phải chờ FMG phát hiện thay đổi. Sách hãng không nói rõ retrieve có giữ thay đổi đang chờ install hay không. Lab giả định là có.</p>`,
  tasks: [
    { id: 'a', t: 'Đổi DNS từ FortiManager cho tới khi firewall thật sự đổi.', story: 'Chi nhánh cần dùng DNS nội bộ 10.0.0.53. Bạn sửa trên FMG, nhưng nhân viên vẫn bảo chưa thấy gì.',
      do: ['Bấm "Đổi DNS server", xem cột nào đổi và cột nào chưa.', 'Chọn đúng kiểu install để đưa thay đổi cấp thiết bị xuống.'],
      learn: 'Sửa trên FMG chỉ đổi database của FMG. Firewall chỉ đổi sau khi install.', hint: 'DNS là thiết lập cấp thiết bị, nên "Install Device Settings (only)" là đủ.', ok: s => s.fgt.dns === '10.0.0.53' && Net.fmg(s).ok },
    { id: 'b', t: 'Đẩy policy "Chặn Telnet" mà không làm mất policy VENDOR.', story: 'Hôm qua một đồng nghiệp thêm policy VENDOR ngay trên firewall. Hôm nay bạn cần đẩy policy "Chặn Telnet" từ FMG.',
      do: ['Đọc Install Preview trước khi làm gì khác.', 'Đưa VENDOR vào package.', 'Thêm "Chặn Telnet" rồi install.'],
      learn: 'Install làm firewall giống hệt package, thứ gì package không có sẽ bị xoá. Vì vậy luôn đọc Install Preview.', hint: 'Import Policy trước, thêm "Chặn Telnet" sau, rồi Install Policy Package. Lỡ xoá VENDOR thì bấm "Làm lại từ đầu".',
      set: s => Net.fmgDo(s, 'local'), ok: s => ['VENDOR', 'Chặn Telnet'].every(x => s.fgt.pol.includes(x)) && Net.fmg(s).ok },
    { id: 'c', t: 'Auto-update đang tắt, đưa mọi trạng thái về khớp và giữ VENDOR.', story: 'Công ty tắt auto-update. Có người vừa thêm VENDOR tại chỗ, và FMG báo Out-of-Sync.',
      do: ['Kéo cấu hình thật về FMG.', 'Xem trạng thái nào còn đỏ, rồi xử lý nốt.'],
      learn: 'Retrieve chỉ đưa cấu hình về revision. Muốn policy vào package thì phải Import Policy.', hint: 'Retrieve Config, sau đó Import Policy.',
      set: s => { s.auto = false; Net.fmgDo(s, 'local'); }, ok: s => !s.auto && s.fgt.pol.includes('VENDOR') && Net.fmg(s).ok },
  ],
},

ha: {
  title: 'HA bầu primary', intro: 'Hai FortiGate cùng cluster. Xem tiêu chí nào quyết định.',
  init: () => ({ override: false, u: [{ n: 'FW-A', down: false, uptime: 10, pri: 200, sn: 1 }, { n: 'FW-B', down: false, uptime: 5000, pri: 100, sn: 2 }] }),
  form: s => `<div class="fields">${chk('Bật override', 'override', s.override)}</div>${s.u.map((x, i) => `<div class="row"><b class="n wide">${x.n}</b>${num('HA uptime (phút)', `u.${i}.uptime`, x.uptime)}${num('Priority', `u.${i}.pri`, x.pri, 'max="255"')}${num('Serial (số cuối)', `u.${i}.sn`, x.sn)}${chk('Monitored port bị down', `u.${i}.down`, x.down)}</div>`).join('')}`,
  out: s => {
    const r = Net.ha(s.u, s.override);
    return verdict(true, `Primary: ${r.winner.n}`) + `<ol class="steps">${r.log.map(l => `<li class="${l.out.length ? 'ok' : 'out'}"><b>${l.name}</b> ${l.out.length ? `Loại ${l.out.map(x => x.n).join(', ')}, dừng ở đây.` : 'Bằng nhau, xét tiếp.'}</li>`).join('')}</ol>`;
  },
  tasks: [
    { id: 'a', story: 'FW-A mạnh hơn và có priority cao hơn, nhưng FW-B lại đang làm primary.',
      do: ['Xem tiêu chí nào đã quyết định.', 'Chỉnh uptime để tiêu chí đó hoà nhau.'],
      learn: 'Khi override tắt, uptime được xét trước priority nếu chênh quá 5 phút.',
      t: 'Làm FW-A thành primary mà không bật override, không chạm vào port.', hint: 'Đưa uptime hai máy chênh nhau không quá 5 phút để priority được xét.', ok: s => !s.override && s.u.every(x => !x.down) && +s.u[0].uptime - +s.u[1].uptime <= 5 && Net.ha(s.u, false).winner.n === 'FW-A' },
    { id: 'b', story: 'Bạn bật override để FW-A luôn làm primary. Rồi một cổng của nó bị rút dây.',
      do: ['Bật override.', 'Làm monitored port của FW-A bị down.'],
      learn: 'Monitored port luôn được xét đầu tiên, kể cả khi bật override.',
      t: 'Bật override và giữ FW-A có priority cao hơn, nhưng FW-B vẫn làm primary.', hint: 'Monitored port luôn được xét đầu tiên.', ok: s => s.override && +s.u[0].pri > +s.u[1].pri && Net.ha(s.u, true).winner.n === 'FW-B' },
  ],
},

topo: {
  title: 'Dựng sơ đồ rồi phá thử', intro: 'Chọn kiến trúc và mức dự phòng, rồi bấm vào thiết bị trên hình để làm hỏng nó. Danh sách bên dưới chỉ ra điểm hỏng đơn (SPOF).',
  init: () => ({ arch: 'flat', isp2: false, duct: false, fw2: false, core2: false, dual: false, down: [] }),
  // Đổi kiến trúc thì tên thiết bị đổi theo, nên bật lại tất cả
  change: s => { s.down = []; return true; },
  act: {
    flip: (s, i) => { const n = Net.topo(s).devices[i]; s.down = s.down.includes(n) ? s.down.filter(x => x !== n) : [...s.down, n]; },
    heal: s => { s.down = []; },
  },
  form: s => { const t = Net.topo(s); return `<div class="fields">${sel('Kiến trúc', 'arch', s.arch, [['flat', 'Collapsed core'], ['three', 'Ba lớp'], ['leaf', 'Spine-leaf']])}${chk('Hai ISP', 'isp2', s.isp2)}${s.isp2 ? chk('Hai ISP chung tuyến cáp', 'duct', s.duct) : ''}${chk('Firewall HA', 'fw2', s.fw2)}${chk(s.arch === 'leaf' ? 'Hai spine, hai border leaf' : 'Nhân đôi core' + (s.arch === 'three' ? ' và distribution' : ''), 'core2', s.core2)}${chk(s.arch === 'leaf' ? 'Server nối hai leaf' : 'Access và server có hai uplink', 'dual', s.dual)}</div>
<p class="quick">Làm hỏng: ${t.devices.map((n, i) => `<button data-a="act" data-n="flip" data-i="${i}" aria-pressed="${t.down.includes(n)}">${n}</button>`).join(' ')} <button data-a="act" data-n="heal">Sửa hết</button></p>`; },
  out: s => {
    const t = Net.topo(s), W = 440, H = 74, at = {};
    t.rows.forEach((r, y) => r.forEach((n, x) => { at[n] = [W * (x + 1) / (r.length + 1), y * H + 26]; }));
    const on = (a, b) => t.path.some((n, i) => (n === a && t.path[i + 1] === b) || (n === b && t.path[i + 1] === a));
    const list = (xs, none) => xs.length ? `<ul>${xs.map(x => `<li><b>${x.n}</b> hỏng thì mất: ${x.lost.join(', ')}</li>`).join('')}</ul>` : `<p>${none}</p>`;
    return verdict(!t.broken.length, t.broken.length ? `Đang mất: ${t.broken.join(', ')}` : t.down.length ? `Hỏng ${t.down.join(', ')} nhưng dịch vụ vẫn chạy` : 'Mọi dịch vụ đang chạy')
      + `<svg class="topo net" viewBox="0 0 ${W} ${t.rows.length * H - 20}" role="img" aria-label="Sơ đồ ${t.devices.length} thiết bị">${t.links.map(([a, b]) => `<g class="${t.down.includes(a) || t.down.includes(b) ? 'down' : on(a, b) ? 'on' : ''}"><line x1="${at[a][0]}" y1="${at[a][1]}" x2="${at[b][0]}" y2="${at[b][1]}"/></g>`).join('')}${Object.entries(at).map(([n, [x, y]]) => {
        const i = t.devices.indexOf(n);
        return `<g class="box-${t.kind[n]}${t.down.includes(n) ? ' dead' : ''}"${i < 0 ? '' : ` data-a="act" data-n="flip" data-i="${i}"`}><rect x="${x - 50}" y="${y - 19}" width="100" height="38" rx="7"/><text x="${x}" y="${y + 6}">${n}</text></g>`;
      }).join('')}</svg><p class="note">Đường đậm là đường từ ${s.arch === 'leaf' ? 'Rack 1' : 'Tầng 1'} ra Internet.</p>
<h4>Điểm hỏng đơn: ${t.spof.length}</h4>${list(t.spof, 'Không còn. Hỏng một thiết bị bất kỳ thì dịch vụ vẫn chạy.')}
${t.accepted.length ? `<h4>Rủi ro thường chấp nhận</h4>${list(t.accepted)}` : ''}<p><b>Số switch và firewall phải mua: ${t.count}</b></p>
<p class="note">Lab chỉ xét còn đường đi hay không. Thực tế còn phải xét nguồn điện, thời gian hội tụ và băng thông còn lại sau khi hỏng.</p>`;
  },
  tasks: [
    { id: 'a', story: 'Văn phòng nhỏ, tiền chỉ đủ 4 thiết bị. Nỗi lo lớn nhất là mất Internet.',
      do: ['Bật hai ISP.', 'Làm hỏng thử từng ISP để xem dịch vụ còn chạy không.'],
      learn: 'Ngân sách ít thì dự phòng đường truyền trước: thêm một ISP không tốn thêm switch hay firewall nào.',
      t: 'Chi nhánh ít tiền: chịu được việc mất một ISP bất kỳ, mua tối đa 4 thiết bị.', hint: 'Dự phòng đường truyền trước. Hai ISP, một firewall, một core, hai access, không chung tuyến cáp.', ok: s => { const t = Net.topo(s); return s.isp2 && t.count <= 4 && !t.spof.some(x => ['isp', 'duct'].includes(t.kind[x.n])); } },
    { id: 'b', story: 'Trụ sở không chấp nhận việc một thiết bị hỏng làm cả công ty ngừng việc.',
      do: ['Bật dần từng lựa chọn dự phòng.', 'Theo dõi danh sách điểm hỏng đơn tới khi về 0.'],
      learn: 'Dự phòng phải liền mạch từ ISP tới access. Thiếu một mắt xích là mất tác dụng.',
      t: 'Trụ sở: collapsed core không còn điểm hỏng đơn nào.', hint: 'Bật hai ISP khác tuyến cáp, firewall HA, hai core, và hai uplink cho access lẫn server.', ok: s => s.arch === 'flat' && !Net.topo(s).spof.length },
    { id: 'c', story: 'Sếp hỏi: "Xui đến mức hỏng ba máy cùng lúc thì sao?" Sơ đồ đã có đủ dự phòng.',
      do: ['Bấm vào ba thiết bị ở ba lớp khác nhau trên hình.', 'Dịch vụ phải vẫn chạy.'],
      learn: 'Hỏng ở các lớp khác nhau thì còn đường vòng. Hỏng cả cặp trong một lớp là mất.',
      set: s => { s.isp2 = s.fw2 = s.core2 = s.dual = true; }, t: 'Làm hỏng ít nhất 3 thiết bị cùng lúc mà mọi dịch vụ vẫn chạy.', hint: 'Phá mỗi lớp một thiết bị: ISP1, FW1, CORE1.', ok: s => { const t = Net.topo(s); return t.down.length >= 3 && !t.broken.length; } },
  ],
},

sizing: {
  title: 'Tính dung lượng access', intro: 'Nhập số thiết bị để ra số switch, tỉ lệ oversubscription, PoE và subnet.',
  init: () => ({ wired: 80, ap: 24, cam: 40, grow: 20, per: 48, upn: 2, upg: 1, wap: 30, wcam: 15, poe: 370, mbps: 3 }),
  form: s => `<div class="fields">${num('Máy dùng dây', 'wired', s.wired)}${num('AP Wi-Fi', 'ap', s.ap)}${num('Camera', 'cam', s.cam)}${num('Tăng trưởng (%)', 'grow', s.grow)}${sel('Port mỗi switch', 'per', s.per, [24, 48])}${sel('Số uplink', 'upn', s.upn, [1, 2, 4])}${sel('Tốc độ uplink', 'upg', s.upg, [[1, '1G'], [10, '10G'], [25, '25G']])}${num('Watt mỗi AP', 'wap', s.wap)}${num('Watt mỗi camera', 'wcam', s.wcam)}${num('PoE budget mỗi switch (W)', 'poe', s.poe)}${num('Mbps mỗi máy ra Internet', 'mbps', s.mbps)}</div>`,
  out: s => {
    const r = Net.sizing(s), a = r.over <= 20, b = r.poe <= +s.poe;
    return verdict(a && b, a && b ? `Cần ${r.sw} switch ${s.per} port, uplink và PoE đều ổn` : [a ? '' : 'Uplink nghẽn', b ? '' : 'Thiếu PoE'].filter(Boolean).join(', '))
      + `<dl class="kv"><dt>Port cần có<dd>${r.ports}<dt>Số switch<dd>${r.sw}<dt>Oversubscription<dd>${r.over === Infinity ? 'không có uplink' : r.over.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ':1'} (mốc tham khảo 20:1)<dt>PoE mỗi switch<dd>${r.poe} W trên ${esc(s.poe)} W<dt>Subnet cho máy dùng dây<dd>/${r.len}<dt>Băng thông Internet<dd>${r.net.toLocaleString('vi-VN')} Mbps</dl>
<p class="note">Giả định port access 1G và AP, camera được chia đều giữa các switch. Mbps mỗi máy là số bạn tự ước lượng: hãy đo thực tế nếu có thể.</p>`;
  },
  tasks: [
    { id: 'a', story: 'Người dùng than mạng chậm vào giờ cao điểm. Switch access 48 port chỉ có 2 uplink 1G.',
      do: ['Nhìn dòng Oversubscription.', 'Đổi tốc độ uplink.'],
      learn: 'Nghẽn có thể nằm ở uplink chứ không ở port của người dùng, nên phải tính cả hai.',
      t: 'Đưa oversubscription về dưới mốc 20:1 mà vẫn dùng switch 48 port.', hint: '48 port 1G trên 2 uplink 1G là 24:1. Đổi uplink lên 10G.', ok: s => +s.per === 48 && Net.sizing(s).over <= 20 },
    { id: 'b', story: 'Lắp thêm AP và camera xong, vài thiết bị tự tắt vì thiếu điện.',
      do: ['So dòng "PoE mỗi switch" với budget.', 'Chọn switch có budget lớn hơn.'],
      learn: 'Còn port trống không có nghĩa là còn đủ điện PoE.',
      t: 'Giải quyết thiếu PoE mà không bớt AP, camera hay tăng trưởng.', hint: 'Chọn switch có PoE budget lớn hơn (ví dụ 740 W), hoặc chia ra nhiều switch 24 port.', ok: s => +s.ap >= 24 && +s.cam >= 40 && +s.grow >= 20 && +s.wap >= 30 && +s.wcam >= 15 && Net.sizing(s).poe <= +s.poe },
  ],
},
};
if (typeof module !== 'undefined') module.exports = LABS;
