// Mỗi lab: { title, intro, init(), form(s), out(s), blank?, act?, tasks }
//   init   trạng thái ban đầu (JSON thuần)      form   HTML phần nhập liệu
//   out    HTML kết quả, vẽ lại sau mỗi thay đổi  tasks  thử thách: { id, t: đề, hint: gợi ý, ok(s): đã đạt chưa }
//   blank  dòng mới cho từng danh sách            act    nút riêng của lab: { tên(s) }
// Ô nhập gắn data-k="đường.dẫn" vào state. Nút dòng: data-a="add|del|up|down" data-l="tên danh sách".
if (typeof require !== 'undefined') globalThis.Net = require('./engine.js');

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const inp = (label, k, v, attr = '') => `<label>${label}<input data-k="${k}" value="${esc(v)}" ${attr}></label>`;
const num = (label, k, v, attr = '') => inp(label, k, v, `type="number" min="0" ${attr}`);
const sel = (label, k, v, opts) => `<label>${label}<select data-k="${k}">${opts.map(o => {
  const [val, t] = Array.isArray(o) ? o : [o, o];
  return `<option value="${esc(val)}"${String(val) === String(v) ? ' selected' : ''}>${esc(t)}</option>`;
}).join('')}</select></label>`;
const chk = (label, k, v) => `<label class="chk"><input type="checkbox" data-k="${k}"${v ? ' checked' : ''}>${label}</label>`;
const rows = (list, items, draw, what) => items.map((r, i) => `<div class="row"><b class="n">${i + 1}</b>${draw(r, `${list}.${i}`)}
<span class="ops"><button data-a="up" data-l="${list}" data-i="${i}" aria-label="Đưa ${what} ${i + 1} lên"${i ? '' : ' disabled'}>↑</button>
<button data-a="down" data-l="${list}" data-i="${i}" aria-label="Đưa ${what} ${i + 1} xuống"${i < items.length - 1 ? '' : ' disabled'}>↓</button>
<button data-a="del" data-l="${list}" data-i="${i}" aria-label="Xoá ${what} ${i + 1}">Xoá</button></span></div>`).join('')
  + `<button data-a="add" data-l="${list}">Thêm ${what}</button>`;
const stepsHtml = steps => `<ol class="steps">${steps.map(x =>
  `<li class="${x.ok ? 'ok' : 'bad'}"><b>${x.ok ? 'Qua' : 'Dừng'}${x.name ? ': ' + esc(x.name) : ''}</b> ${esc(x.t)}${x.dbg ? `<code>${esc(x.dbg)}</code>` : ''}</li>`).join('')}</ol>`;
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
const fortiPkt = s => `<fieldset><legend>Gói tin thử</legend><div class="fields">
${sel('Vào interface', 'pkt.in', s.pkt.in, IFS)}${inp('IP nguồn', 'pkt.src', s.pkt.src)}${inp('IP đích', 'pkt.dst', s.pkt.dst)}${num('TCP port đích', 'pkt.port', s.pkt.port, 'max="65535"')}</div>
<p class="quick">Mẫu nhanh: <button data-a="act" data-n="pUser">LAN ra Internet</button> <button data-a="act" data-n="pDmz">LAN tới DMZ</button> <button data-a="act" data-n="pWeb">Internet vào web</button> <button data-a="act" data-n="pWan2">Internet vào wan2</button></p></fieldset>`;
const fortiAct = {
  pUser: s => { s.pkt = { in: 'lan', src: '10.0.1.20', dst: '8.8.8.8', port: 443 }; },
  pDmz: s => { s.pkt = { in: 'lan', src: '10.0.1.20', dst: '172.16.1.20', port: 445 }; },
  pWeb: s => { s.pkt = { in: 'wan1', src: '192.0.2.80', dst: '203.0.113.2', port: 8443 }; },
  pWan2: s => { s.pkt = { in: 'wan2', src: '192.0.2.50', dst: '198.51.100.2', port: 443 }; },
};
const fortiCommon = s => `<fieldset><legend>Interface</legend><p class="note">lan 10.0.1.1/24, dmz 172.16.1.1/24, wan1 203.0.113.2/30, wan2 198.51.100.2/30</p>
<div class="fields">${chk('wan1 up', 'up.wan1', s.up.wan1)}${chk('wan2 up', 'up.wan2', s.up.wan2)}${chk('RPF strict', 'strict', s.strict)}</div></fieldset>
<fieldset><legend>Static route</legend>${rows('routes', s.routes, (r, k) =>
  inp('Đích', k + '.dst', r.dst) + sel('Ra', k + '.dev', r.dev, IFS) + num('Distance', k + '.ad', r.ad) + num('Priority', k + '.pri', r.pri), 'route')}</fieldset>`;
const fortiPol = s => `<fieldset><legend>Firewall policy (xét từ trên xuống)</legend>${rows('policies', s.policies, (r, k) =>
  chk('Bật', k + '.on', r.on) + sel('Vào', k + '.in', r.in, IFS) + sel('Ra', k + '.out', r.out, IFS)
  + inp('Source', k + '.src', r.src) + inp('Destination', k + '.dst', r.dst, 'list="dstopts"') + num('Port', k + '.port', r.port, 'placeholder="mọi"')
  + sel('Action', k + '.act', r.act, [['accept', 'ACCEPT'], ['deny', 'DENY']]) + chk('NAT', k + '.nat', r.nat), 'policy')}
<datalist id="dstopts"><option>all</option><option>VIP</option><option>172.16.1.0/24</option></datalist>
<p class="note">Destination nhận: all, VIP, hoặc dạng 10.0.0.0/8.</p></fieldset>`;
function fortiOut(s) {
  const r = Net.forti(s);
  const pick = r.out ? `<div class="hops"><span>${esc(s.pkt.in)}</span><i></i><span class="fw">FortiGate</span><i class="${r.ok ? '' : 'cut'}"></i><span>${esc(r.out)}</span></div>` : '';
  const rib = Net.fgRib(s).map(x => `${x.type}  ${(Net.str(x.c.net) + '/' + x.c.len).padEnd(18)} [${x.ad}/0] ${x.dev}${x.type === 'S' ? `  priority ${x.pri}` : ''}`).join('\n');
  const bad = [...s.routes.filter(x => !Net.cidr(x.dst)).map(x => x.dst),
    ...[...s.policies, ...(s.proutes || [])].flatMap(x => [x.src, x.dst]).filter(x => x !== 'VIP' && !Net.addr(x))];
  return verdict(r.ok, r.ok ? `Gói đi qua, ra ${r.out}` : `Gói bị drop ở chốt: ${esc(r.steps.at(-1).name)}`) + pick
    + (bad.length ? `<p class="warn">Địa chỉ sai định dạng, đang bị bỏ qua: ${bad.map(esc).join(', ') || '(trống)'}</p>` : '')
    + stepsHtml(r.steps) + `<h4>Bảng route đang active</h4><pre>${esc(rib)}</pre>`;
}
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
    { id: 'a', t: 'Cho 10.20.30.40 nằm trong subnet có đúng 62 host.', hint: '62 = 2^6 − 2, vậy phần host cần 6 bit.', ok: s => s.ip === '10.20.30.40' && +s.len === 26 },
    { id: 'b', t: 'Tìm prefix dài nhất chứa cả 172.16.5.1 và 172.16.6.1 (nhập một trong hai IP).', hint: '5 = 00000101, 6 = 00000110. Hai octet này giống nhau 6 bit đầu.', ok: s => ['172.16.5.1', '172.16.6.1'].includes(s.ip.trim()) && +s.len === 22 },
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
    { id: 'a', t: 'Cho A ping được B khi B có IP 10.0.20.22 (khác VLAN).', hint: 'Cần router, B đúng VLAN 20, và trunk phải cho VLAN 20 qua.', ok: s => s.bnet === '20' && Net.l2(s).ok },
    { id: 'b', t: 'Cho A ping được B mà không cần router.', hint: 'Cùng subnet, cùng VLAN, trunk cho VLAN đó đi qua.', ok: s => !s.router && Net.l2(s).ok },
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
  blank: { routes: () => ({ up: true, dst: '10.0.0.0/8', type: 'S', ad: 1, metric: 0, via: 'R4' }) },
  // Đổi loại route thì AD về mặc định của loại đó
  change: (s, k) => { const m = k.match(/^routes\.(\d+)\.type$/); if (m) { const r = s.routes[m[1]]; r.ad = AD[r.type]; return true; } },
  form: s => `<div class="fields">${inp('IP đích cần tra', 'dst', s.dst)}</div><fieldset><legend>Route mà router biết</legend>${rows('routes', s.routes, (r, k) =>
    chk('Up', k + '.up', r.up) + inp('Prefix', k + '.dst', r.dst) + sel('Nguồn', k + '.type', r.type, Object.keys(AD)) + num('AD', k + '.ad', r.ad, 'max="255"') + num('Metric', k + '.metric', r.metric) + inp('Next-hop', k + '.via', r.via), 'route')}</fieldset>`,
  out: s => {
    const r = routeCalc(s), b = r.best;
    const why = x => !x.c ? 'Prefix sai định dạng' : !x.up ? 'Đang down' : !r.rib.includes(x) ? 'Thua AD hoặc metric, không vào bảng'
      : r.dst === null ? 'Trong bảng' : b.includes(x) ? 'Được chọn' : r.hit.includes(x) ? 'Khớp nhưng prefix ngắn hơn' : 'Trong bảng, không khớp IP đích';
    return (r.dst === null ? verdict(false, 'IP đích chưa đúng dạng') : b.length ? verdict(true, `Đi ${b.map(x => esc(x.via)).join(' và ')} theo ${esc(b[0].dst)}${b.length > 1 ? ' (ECMP)' : ''}`) : verdict(false, 'Không có route, gói bị drop'))
      + `<ol class="steps">${r.all.map(x => `<li class="${b.includes(x) ? 'ok' : r.rib.includes(x) ? 'mid' : 'out'}"><b>${esc(x.dst)} via ${esc(x.via)}</b> ${esc(x.type)} [${x.ad}/${x.metric}]. ${why(x)}.</li>`).join('')}</ol>`;
  },
  tasks: [
    { id: 'a', t: 'Cho ISP1 hỏng và xem 8.8.8.8 chuyển sang ISP2.', hint: 'Đổi IP đích thành 8.8.8.8 rồi bỏ tick Up ở route ISP1.', ok: s => s.dst.trim() === '8.8.8.8' && s.routes.some(r => r.via === 'ISP1' && !r.up) && routeCalc(s).best[0]?.via === 'ISP2' },
    { id: 'b', t: 'Làm 10.1.1.50 đi qua R3 trong khi route của R2 vẫn up.', hint: 'Cùng prefix thì so AD: hạ AD của R3 xuống dưới 110.', ok: s => s.dst.trim() === '10.1.1.50' && s.routes.some(r => r.via === 'R2' && r.up) && routeCalc(s).best.map(r => r.via).join() === 'R3' },
    { id: 'c', t: 'Làm 10.1.1.50 đi qua Core mà không tắt route nào, không sửa AD.', hint: 'Cho Core một prefix dài hơn /24, ví dụ 10.1.1.0/25.', ok: s => s.dst.trim() === '10.1.1.50' && s.routes.length >= 5 && s.routes.every(r => r.up) && ['R2', 'R3'].every(v => s.routes.some(r => r.via === v && r.dst === '10.1.1.0/24' && +r.ad === AD[r.type])) && s.routes.filter(r => r.via === 'Core').every(r => +r.ad === 1) && routeCalc(s).best.map(r => r.via).join() === 'Core' },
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
    { id: 'a', t: 'Ngắt link B–D và xem mạng hội tụ sang đường khác.', hint: 'Bấm vào link B–D trên hình, hoặc bỏ tick Up.', ok: s => !s.links[2].up && Net.paths(s.links, 'A', 'F').best.length > 0 },
    { id: 'b', t: 'Ép traffic đi qua E mà không ngắt link nào.', hint: 'Giảm cost E–F, hoặc tăng cost D–F.', ok: s => s.links.every(l => l.up) && Net.paths(s.links.map(l => ({ ...l, cost: +l.cost })), 'A', 'F').best.every(p => p.path.includes('E')) },
    { id: 'c', t: 'Tạo ECMP: hai đường bằng cost nhau cùng được dùng.', hint: 'A-B-D-F đang là 25, A-C-D-F là 30. Giảm C–D đi 5.', ok: s => Net.paths(s.links.map(l => ({ ...l, cost: +l.cost })), 'A', 'F').best.length > 1 },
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
    { id: 'a', t: 'Ép traffic ra ISP1 bằng thuộc tính có hiệu lực trong toàn AS, giữ Weight bằng 0.', hint: 'Local preference cao hơn thắng và được chia sẻ cho mọi router iBGP.', ok: s => s.p.every(x => +x.weight === 0) && s.p.every((x, i) => i === 0 || +x.lp < +s.p[0].lp) },
    { id: 'b', t: 'Giữ Weight và Local pref bằng nhau, làm đường iBGP thắng nhờ MED.', hint: 'AS path của R-iBGP đang bằng ISP2. Hạ MED của R-iBGP xuống dưới 50.', ok: s => new Set(s.p.map(x => +x.weight)).size === 1 && new Set(s.p.map(x => +x.lp)).size === 1 && (r => r.winner.n === 'R-iBGP' && r.log.at(-1).name.startsWith('MED'))(Net.eliminate(s.p, Net.bgpSteps)) },
  ],
},

acl: {
  title: 'Phòng thử ACL', intro: 'Sửa ACL rồi thử gói tin. Địa chỉ gõ theo kiểu Cisco: any, host 10.0.0.1, hoặc 10.0.0.0 0.0.0.255.',
  init: () => ({
    pkt: { proto: 'tcp', src: '10.0.10.25', dst: '10.0.20.10', port: 23 },
    rules: [
      { act: 'permit', proto: 'ip', src: '10.0.10.0 0.0.0.255', dst: 'any', port: '' },
      { act: 'deny', proto: 'tcp', src: 'any', dst: 'any', port: 23 }] }),
  blank: { rules: () => ({ act: 'permit', proto: 'tcp', src: 'any', dst: 'any', port: 443 }) },
  form: s => `<fieldset><legend>Gói tin thử</legend><div class="fields">${sel('Protocol', 'pkt.proto', s.pkt.proto, ['tcp', 'udp', 'icmp'])}${inp('Source', 'pkt.src', s.pkt.src)}${inp('Destination', 'pkt.dst', s.pkt.dst)}${num('Port đích', 'pkt.port', s.pkt.port, 'max="65535"')}</div></fieldset>
<fieldset><legend>access-list extended LAB</legend>${rows('rules', s.rules, (r, k) =>
    sel('Action', k + '.act', r.act, ['permit', 'deny']) + sel('Protocol', k + '.proto', r.proto, ['ip', 'tcp', 'udp', 'icmp']) + inp('Source', k + '.src', r.src, 'list="aclopts"') + inp('Destination', k + '.dst', r.dst, 'list="aclopts"') + num('Port', k + '.port', r.port, 'placeholder="mọi"'), 'dòng')}
<datalist id="aclopts"><option>any</option><option>host 10.0.10.25</option><option>10.0.10.0 0.0.0.255</option><option>10.0.20.0 0.0.0.255</option></datalist></fieldset>`,
  out: s => {
    const p = { ...s.pkt, src: Net.ip(s.pkt.src), dst: Net.ip(s.pkt.dst) };
    if (p.src === null || p.dst === null) return verdict(false, 'IP của gói thử chưa đúng dạng');
    const r = Net.acl(s.rules, p), ok = r.act === 'permit';
    return verdict(ok, ok ? `PERMIT ở dòng ${r.i + 1}` : r.i < 0 ? 'DENY bởi implicit deny ở cuối ACL' : `DENY ở dòng ${r.i + 1}`)
      + `<ol class="steps">${s.rules.map((x, i) => { const l = r.log[i]; return `<li class="${!l ? 'out' : l.why ? 'mid' : ok ? 'ok' : 'bad'}"><b>${x.act} ${x.proto}</b> ${!l ? 'Không xét tới, đã khớp dòng trên.' : l.why ? `Không khớp: ${esc(l.why)}.` : 'Khớp, dừng tại đây.'}</li>`; }).join('')}<li class="${r.i < 0 ? 'bad' : 'out'}"><b>implicit deny</b> ${r.i < 0 ? 'Không dòng nào khớp nên rơi vào đây.' : 'Không xét tới.'}</li></ol>
<h4>Cấu hình tương ứng</h4><pre>ip access-list extended LAB\n${esc(s.rules.map((x, i) => ` ${(i + 1) * 10} ${x.act} ${x.proto} ${x.src} ${x.dst}${x.port && /tcp|udp/.test(x.proto) ? ' eq ' + x.port : ''}`).join('\n'))}</pre>`;
  },
  tasks: (t => [
    { id: 'a', t: 'Chặn Telnet (port 23) từ VLAN 10, vẫn cho HTTPS (443) đi. Không thêm hay xoá dòng.', hint: 'Thứ tự sai: đưa dòng deny lên trên dòng permit.', ok: s => s.rules.length === 2 && t(s, 'tcp', '10.0.10.25', '10.0.20.10', 23) === 'deny' && t(s, 'tcp', '10.0.10.25', '10.0.20.10', 443) === 'permit' },
    { id: 'b', t: 'Cho máy mới xin được DHCP: UDP từ 0.0.0.0 tới 255.255.255.255 port 67. Các gói UDP khác từ 0.0.0.0 vẫn bị chặn.', hint: 'permit udp any any, port 67.', ok: s => t(s, 'udp', '0.0.0.0', '255.255.255.255', 67) === 'permit' && t(s, 'udp', '0.0.0.0', '255.255.255.255', 9999) === 'deny' },
    { id: 'c', t: 'Cấm VLAN 10 vào 10.0.20.0/24, trừ máy 10.0.10.25. Internet (8.8.8.8:443) vẫn đi được.', hint: 'Ba lớp: permit host 10.0.10.25, rồi deny cả VLAN 10 tới 10.0.20.0 0.0.0.255, rồi permit phần còn lại.', ok: s => t(s, 'tcp', '10.0.10.25', '10.0.20.10', 443) === 'permit' && t(s, 'tcp', '10.0.10.26', '10.0.20.10', 443) === 'deny' && t(s, 'tcp', '10.0.10.26', '8.8.8.8', 443) === 'permit' },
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
    { id: 'a', t: 'Cho hai máy gửi từ cùng source port 50000 và xem port bị đổi.', hint: 'Gửi từ .20, đổi máy gửi sang .30, giữ port 50000, gửi tiếp.', ok: s => s.ses.some(x => x.sport !== x.nport) && new Set(s.ses.map(x => x.src)).size === 2 },
    { id: 'b', t: 'Đặt port của gói trả lời sao cho nó về đúng máy 10.0.1.30.', hint: 'Nhìn cột "Sau NAT" của dòng 10.0.1.30.', ok: s => s.ses.find(x => x.nport === +s.reply)?.src === '10.0.1.30' },
  ],
},

forti: {
  title: 'Gói tin đi qua FortiGate', intro: 'Chỉnh route, VIP, policy rồi xem gói qua từng chốt, kèm dòng log giống debug flow.',
  init: fortiBase, act: fortiAct,
  blank: { routes: () => ({ dst: '10.0.0.0/8', dev: 'dmz', ad: 10, pri: 1 }), policies: () => ({ on: true, in: 'lan', out: 'wan2', src: 'all', dst: 'all', port: '', act: 'accept', nat: true }) },
  form: s => fortiPkt(s) + fortiCommon(s) + `<fieldset><legend>Virtual IP trên wan1</legend><div class="fields">${chk('Bật', 'vip.on', s.vip.on)}${inp('IP ngoài', 'vip.ext', s.vip.ext)}${num('Port ngoài', 'vip.extport', s.vip.extport)}${inp('Server trong', 'vip.map', s.vip.map)}${num('Port trong', 'vip.mapport', s.vip.mapport)}</div></fieldset>` + fortiPol(s),
  out: fortiOut,
  tasks: [
    { id: 'a', t: 'Cho khách từ Internet vào web server qua VIP 203.0.113.2:8443.', hint: 'Bấm mẫu "Internet vào web". Policy wan1 → dmz phải có destination là VIP, và port là port sau DNAT (443).', ok: s => same(s.pkt, { in: 'wan1', dst: '203.0.113.2', port: 8443 }) && (r => r.ok && r.vip)(Net.forti(s)) },
    { id: 'b', t: 'Cho gói từ Internet vào wan2 qua được RPF, mà LAN vẫn ra Internet bằng wan1.', hint: 'Cùng distance cho hai default route, priority của wan2 lớn hơn. Giữ RPF ở chế độ feasible.', ok: s => run(s, { in: 'wan2', src: '192.0.2.50', dst: '198.51.100.2' }).steps.some(x => x.name === 'RPF check' && x.ok) && run(s, lanNet).out === 'wan1' && s.up.wan1 },
    { id: 'c', t: 'Ngắt wan1 và giữ cho LAN vẫn ra Internet được.', hint: 'Route dự phòng có sẵn. Thiếu policy lan → wan2 có NAT.', ok: s => !s.up.wan1 && run(s, lanNet).ok },
  ],
},

pbr: {
  title: 'Policy route trên FortiGate', intro: 'Policy route được xét trước bảng route. Chỉnh rồi bấm các mẫu gói tin để thấy tác dụng phụ.',
  init: () => ({ ...fortiBase(), vip: null, proutes: [{ on: true, in: 'lan', src: '10.0.1.0/24', dst: 'all', port: '', act: 'forward', out: 'wan2' }] }),
  act: fortiAct,
  blank: { ...{ routes: () => ({ dst: '10.0.0.0/8', dev: 'dmz', ad: 10, pri: 1 }), policies: () => ({ on: true, in: 'lan', out: 'wan2', src: 'all', dst: 'all', port: '', act: 'accept', nat: true }) },
    proutes: () => ({ on: true, in: 'lan', src: 'all', dst: '172.16.0.0/12', port: '', act: 'stop', out: 'wan2' }) },
  form: s => fortiPkt(s) + `<fieldset><legend>Policy route (xét từ trên xuống)</legend>${rows('proutes', s.proutes, (r, k) =>
    chk('Bật', k + '.on', r.on) + sel('Vào', k + '.in', r.in, IFS) + inp('Source', k + '.src', r.src) + inp('Destination', k + '.dst', r.dst) + num('Port', k + '.port', r.port, 'placeholder="mọi"')
    + sel('Action', k + '.act', r.act, [['forward', 'Forward traffic'], ['stop', 'Stop policy routing']]) + (r.act === 'stop' ? '' : sel('Ra', k + '.out', r.out, IFS)), 'policy route')}</fieldset>` + fortiCommon(s) + fortiPol(s),
  change: (s, k) => /^proutes\.\d+\.act$/.test(k),
  out: fortiOut,
  tasks: [
    { id: 'a', t: 'LAN ra Internet bằng wan2 thành công, nhờ policy route.', hint: 'PBR đã chọn wan2 nhưng chưa có firewall policy lan → wan2 kèm NAT.', ok: s => (r => r.ok && r.out === 'wan2' && r.by === 'pbr')(run(s, lanNet)) },
    { id: 'b', t: 'Giữ yêu cầu trên, đồng thời LAN vẫn vào được DMZ 172.16.1.20.', hint: 'Thêm policy route "Stop policy routing" cho đích 172.16.0.0/12 và đưa lên đầu.', ok: s => (r => r.ok && r.out === 'wan2' && r.by === 'pbr')(run(s, lanNet)) && (r => r.ok && r.out === 'dmz')(run(s, { ...lanDmz, port: 445 })) },
    { id: 'c', t: 'Chỉ HTTPS (443) đi wan2, HTTP (80) đi wan1, cả hai đều thành công.', hint: 'Đặt Port 443 cho dòng policy route ra wan2.', ok: s => (r => r.ok && r.out === 'wan2')(run(s, lanNet)) && (r => r.ok && r.out === 'wan1')(run(s, { ...lanNet, port: 80 })) },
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
    return `<div class="hops"><span>HQ</span><i class="${r.ok ? '' : 'cut'}"></i><span>Chi nhánh</span></div>` + verdict(r.ok, r.ok ? 'Traffic chạy qua tunnel' : `Dừng ở: ${r.steps.at(-1).name}`) + stepsHtml(r.steps);
  },
  tasks: [
    { id: 'a', t: 'Đưa Phase 1 lên.', hint: 'So proposal Phase 1 hai đầu.', ok: s => Net.vpn(...LABS.vpn.norm(s)).steps.some(x => x.name === 'Pre-shared key' && x.ok) },
    { id: 'b', t: 'Cho traffic chạy thông hai đầu, với HQ giữ selector local 10.0.1.0/24.', hint: 'Sửa PFS, đảo selector ở chi nhánh, rồi thêm route.', ok: s => s.a.local === '10.0.1.0/24' && s.a.remote === '10.0.2.0/24' && Net.vpn(...LABS.vpn.norm(s)).ok },
  ],
},

sdwan: {
  title: 'SD-WAN chọn link', intro: 'Kéo chất lượng từng link và xem rule chọn link nào.',
  init: () => ({ mode: 'manual', sla: { lat: 100, jit: 30, loss: 2 }, members: [
    { n: 'FTTH', up: true, lat: 20, jit: 5, loss: 0, cost: 5 }, { n: 'MPLS', up: true, lat: 35, jit: 2, loss: 0, cost: 20 }, { n: 'LTE', up: true, lat: 70, jit: 20, loss: 1, cost: 10 }] }),
  form: s => `<div class="fields">${sel('Chiến lược', 'mode', s.mode, [['manual', 'Manual'], ['best', 'Best quality (latency)'], ['cost', 'Lowest cost (SLA)']])}${num('SLA latency tối đa (ms)', 'sla.lat', s.sla.lat)}${num('SLA jitter tối đa (ms)', 'sla.jit', s.sla.jit)}${num('SLA loss tối đa (%)', 'sla.loss', s.sla.loss)}</div>
${s.members.map((m, i) => `<div class="row"><b class="n wide">${m.n}</b>${chk('Up', `members.${i}.up`, m.up)}<label>Latency (ms)<input type="range" min="1" max="300" data-k="members.${i}.lat" value="${esc(m.lat)}"></label><label>Loss (%)<input type="range" min="0" max="20" data-k="members.${i}.loss" value="${esc(m.loss)}"></label>${num('Jitter (ms)', `members.${i}.jit`, m.jit)}${num('Cost', `members.${i}.cost`, m.cost)}</div>`).join('')}`,
  out: s => {
    const r = Net.sdwan(s);
    return verdict(!!r.win, r.win ? `Traffic đi ${r.win.n}` : 'Mọi link đều down') + `<ol class="steps">${r.members.map(m => `<li class="${!m.up ? 'out' : m.pass ? 'ok' : 'bad'}"><b>${m.n}</b> ${!m.up ? 'Down.' : `${m.lat} ms, jitter ${m.jit} ms, loss ${m.loss}%, cost ${m.cost}. ${m.pass ? 'Đạt SLA' : 'Không đạt SLA'}.`}</li>`).join('')}</ol>
<p class="note">Lab bỏ qua ngưỡng chênh lệch mà FortiGate dùng để tránh đổi link liên tục. Khi không link nào đạt SLA, lab lấy link rẻ nhất.</p>`;
  },
  tasks: [
    { id: 'a', t: 'Ở chế độ Lowest cost (SLA), làm FTTH bị loại vì chất lượng để traffic sang LTE.', hint: 'Chọn Lowest cost, kéo latency hoặc loss của FTTH vượt SLA, vẫn để Up.', ok: s => s.mode === 'cost' && s.members[0].up && Net.sdwan(s).win?.n === 'LTE' },
    { id: 'b', t: 'Cho thấy điểm yếu của Manual: traffic vẫn đi FTTH dù link này không đạt SLA.', hint: 'Đổi về Manual và để FTTH có loss cao.', ok: s => s.mode === 'manual' && (r => r.win?.n === 'FTTH' && !r.win.pass)(Net.sdwan(s)) },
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
    { id: 'a', t: 'Làm FW-A thành primary mà không bật override, không chạm vào port.', hint: 'Đưa uptime hai máy chênh nhau không quá 5 phút để priority được xét.', ok: s => !s.override && s.u.every(x => !x.down) && +s.u[0].uptime - +s.u[1].uptime <= 5 && Net.ha(s.u, false).winner.n === 'FW-A' },
    { id: 'b', t: 'Bật override và giữ FW-A có priority cao hơn, nhưng FW-B vẫn làm primary.', hint: 'Monitored port luôn được xét đầu tiên.', ok: s => s.override && +s.u[0].pri > +s.u[1].pri && Net.ha(s.u, true).winner.n === 'FW-B' },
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
    { id: 'a', t: 'Chi nhánh ít tiền: chịu được việc mất một ISP bất kỳ, mua tối đa 4 thiết bị.', hint: 'Dự phòng đường truyền trước. Hai ISP, một firewall, một core, hai access, không chung tuyến cáp.', ok: s => { const t = Net.topo(s); return s.isp2 && t.count <= 4 && !t.spof.some(x => ['isp', 'duct'].includes(t.kind[x.n])); } },
    { id: 'b', t: 'Trụ sở: collapsed core không còn điểm hỏng đơn nào.', hint: 'Bật hai ISP khác tuyến cáp, firewall HA, hai core, và hai uplink cho access lẫn server.', ok: s => s.arch === 'flat' && !Net.topo(s).spof.length },
    { id: 'c', t: 'Làm hỏng ít nhất 3 thiết bị cùng lúc mà mọi dịch vụ vẫn chạy.', hint: 'Từ sơ đồ đủ dự phòng, phá mỗi lớp một thiết bị: ISP1, FW1, CORE1.', ok: s => { const t = Net.topo(s); return t.down.length >= 3 && !t.broken.length; } },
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
    { id: 'a', t: 'Đưa oversubscription về dưới mốc 20:1 mà vẫn dùng switch 48 port.', hint: '48 port 1G trên 2 uplink 1G là 24:1. Đổi uplink lên 10G.', ok: s => +s.per === 48 && Net.sizing(s).over <= 20 },
    { id: 'b', t: 'Giải quyết thiếu PoE mà không bớt AP, camera hay tăng trưởng.', hint: 'Chọn switch có PoE budget lớn hơn (ví dụ 740 W), hoặc chia ra nhiều switch 24 port.', ok: s => +s.ap >= 24 && +s.cam >= 40 && +s.grow >= 20 && +s.wap >= 30 && +s.wcam >= 15 && Net.sizing(s).poe <= +s.poe },
  ],
},
};
if (typeof module !== 'undefined') module.exports = LABS;
