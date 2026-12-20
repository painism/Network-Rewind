// Bộ vẽ hình minh hoạ cho bài học: topo có gói tin chạy theo từng bước, và màn hình quản trị vẽ lại. Dữ liệu hình nằm ở figures.js.
// Hàm dựng chuỗi thuần, không đụng DOM, để test được bằng node. Phần bấm nút ở cuối file.
{
const at = (fig, id) => fig.nodes[id];
const linkOf = (fig, a, b, name) => name ? fig.links[name] && [name, fig.links[name]]
  : Object.entries(fig.links).find(([, l]) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
// Điểm uốn của link cong. bend > 0 cong về một phía, < 0 về phía kia, tính theo chiều a → b
const ctrl = (fig, l) => {
  const p = at(fig, l.a), q = at(fig, l.b), dx = q.x - p.x, dy = q.y - p.y, n = Math.hypot(dx, dy) || 1, k = (l.bend || 0) * 2;
  return [Math.round((p.x + q.x) / 2 - dy / n * k), Math.round((p.y + q.y) / 2 + dx / n * k)];
};
const mid = (fig, l) => { const p = at(fig, l.a), q = at(fig, l.b), [cx, cy] = ctrl(fig, l); return [(p.x + q.x + 2 * cx) / 4, (p.y + q.y + 2 * cy) / 4]; };

// path: 'pc fw1 ov1:fw2 srv'. Muốn chỉ rõ đi link nào thì viết tên-link:nút-đến.
function trace(fig, path, back) {
  let hops = path.trim().split(/\s+/).map(t => t.split(':')).map(x => x.length > 1 ? { link: x[0], to: x[1] } : { to: x[0] });
  const legs = hops.slice(1).map((h, i) => {
    const from = hops[i].to, found = linkOf(fig, from, h.to, h.link);
    if (!at(fig, from) || !at(fig, h.to) || !found) throw Error(`không có link ${from} → ${h.to} (${h.link || 'bất kỳ'})`);
    const l = found[1];
    if (![l.a, l.b].includes(from) || ![l.a, l.b].includes(h.to)) throw Error(`link ${found[0]} không nối ${from} với ${h.to}`);
    return { id: found[0], l, from, to: h.to };
  });
  if (back) legs.push(...[...legs].reverse().map(x => ({ ...x, from: x.to, to: x.from })));
  const s = at(fig, legs[0].from);
  return { ids: new Set(legs.map(x => x.id)), n: legs.length, first: mid(fig, legs[0].l), d: `M${s.x} ${s.y}` + legs.map(x => `Q${ctrl(fig, x.l)} ${at(fig, x.to).x} ${at(fig, x.to).y}`).join('') };
}

// Icon 2D tự vẽ, khung 24×24, nét đơn. Cố ý không giống bộ icon của hãng nào.
const ICONS = {
  pc: 'M3 4h18v12H3zM12 16v4M8 20h8',
  laptop: 'M5 5h14v10H5zM2 19h20l-3-4H5z',
  phone: 'M8 2h8v20H8zM11 19h2',
  server: 'M5 3h14v6H5zM5 9h14v6H5zM5 15h14v6H5zM8 6h1M8 12h1M8 18h1M13 6h3M13 12h3M13 18h3',
  router: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 10V6M10 8l2-2 2 2M12 14v4M10 16l2 2 2-2M6 12h4M8 10l2 2-2 2M18 12h-4M16 10l-2 2 2 2',
  switch: 'M2 7h20v10H2zM6 10.5h6M10 8.8l2 1.7-2 1.7M18 13.8h-6M14 12.1l-2 1.7 2 1.7',
  l3: 'M3 3h18v18H3zM7 7l4 4M7 9.5V7h2.500M17 7l-4 4M14.5 7H17v2.500M7 17l4-4M7 14.500V17h2.500M17 17l-4-4M14.5 17H17v-2.5',
  fw: 'M3 4h18v16H3zM3 9.300h18M3 14.700h18M9 4v5.300M15 4v5.300M6 9.300v5.400M12 9.300v5.400M18 9.300v5.400M9 14.700V20M15 14.700V20',
  cloud: 'M7 19a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.500A4.8 4.8 0 0 1 17.5 19z',
  web: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18',
  ap: 'M4 10a11 11 0 0 1 16 0M7.5 13.500a6.2 6.2 0 0 1 9 0M12 17v.500M6 21h12',
  wlc: 'M3 14h18v7H3zM7 17.500h1M11 17.500h1M6 8a8.5 8.5 0 0 1 12 0M9 11a4.2 4.2 0 0 1 6 0',
  key: 'M8 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 12h9M17 12v4M20.5 12v3',
  user: 'M12 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21a8 8 0 0 1 16 0',
  db: 'M4 6c0-4 16-4 16 0s-16 4-16 0M4 6v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',
  doc: 'M6 2h8l5 5v15H6zM14 2v5h5M9 12h7M9 16h7',
  port: 'M3 5h18v14H3zM8 19v-5h8v5M8 5v4M12 5v4M16 5v4',
  building: 'M5 3h14v18H5zM9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M11 21v-3h2v3',
  factory: 'M3 21V10l6 4v-4l6 4V4h6v17zM7 17.500h2M12 17.500h2M17 17.500h1',
};
const size = n => ({ w: n.w || 112, h: 36 + (n.sub ? 10 : 0) + (n.i ? 24 : 0) });
function topo(fig, st, still) {
  const flows = (st.flows || []).map(f => ({ ...f, r: trace(fig, f.path, f.back) })), off = new Set(st.off || []);
  const kind = id => flows.find(f => f.r.ids.has(id))?.kind;
  const links = Object.entries(fig.links).map(([id, l]) => {
    const p = at(fig, l.a), q = at(fig, l.b), used = flows.some(f => f.r.ids.has(id)), [x, y] = mid(fig, l), label = st.label?.[id] ?? l.t;
    return { line: `<path class="ln ${l.over ? 'over' : ''} ${off.has(id) || off.has(l.a) || off.has(l.b) ? 'off' : used ? 'on ' + (kind(id) || '') : ''}" d="M${p.x} ${p.y}Q${ctrl(fig, l)} ${q.x} ${q.y}"/>`,
      text: label ? `<text class="lb" x="${x + (l.dx || 0)}" y="${y + 4 + (l.dy || 0)}">${label}</text>` : '' };
  });
  return `<svg viewBox="0 0 ${fig.w || 440} ${fig.h}" role="group" aria-label="${fig.title}">
${(fig.zones || []).map(z => `<g class="zone"><rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10"/><text x="${z.x + z.w - 10}" y="${z.y + z.h - 9}">${z.t}</text></g>`).join('')}
${links.map(l => l.line).join('')}${links.map(l => l.text).join('')}
${Object.entries(fig.nodes).map(([id, n]) => { const { w, h } = size(n), sub = st.sub?.[id] ?? n.sub, y = n.y + (n.i ? 12 : 0); return `<g class="nd ${n.k || ''} ${off.has(id) ? 'off' : ''} ${(st.hot || []).includes(id) ? 'hot' : ''}"${n.info ? ` data-node="${id}" role="button" tabindex="0" aria-label="Xem ${n.t} làm gì"` : ''}><rect x="${n.x - w / 2}" y="${n.y - h / 2}" width="${w}" height="${h}" rx="${n.k === 'cloud' ? 24 : 7}"/>${n.i ? `<path class="ic" transform="translate(${n.x - 12} ${n.y - h / 2 + 6})" d="${ICONS[n.i]}"/>` : ''}<text x="${n.x}" y="${y + (n.sub ? -3 : 5)}">${n.t}</text>${n.sub ? `<text class="sb" x="${n.x}" y="${y + 14}">${sub}</text>` : ''}</g>`; }).join('')}
${flows.map(f => `<g class="pk ${f.kind || ''}"${still ? ` transform="translate(${f.r.first})"` : ''}><circle r="8"/>${f.t ? `<text y="-13">${f.t}</text>` : ''}${still ? '' : `<animateMotion dur="${(f.r.n * 1.3).toFixed(1)}s" repeatCount="indefinite" path="${f.r.d}"/>`}</g>`).join('')}</svg>`;
}

// Màn hình quản trị vẽ lại. hit: 'menu.1', 'btn.0', 'row.2', 'cell.0.3', 'field.1', 'pre'
function mock(scr, hit) {
  const on = k => [].concat(hit || []).includes(k) ? ' class="hit"' : '';
  return `<div class="mock"><p class="mk-top"><b>${scr.app}</b> ${scr.crumb || ''}</p><div class="mk-body">${scr.menu ? `<ul class="mk-menu">${scr.menu.map((x, i) => `<li${i === scr.active ? ' aria-current="true"' : ''}><span${on('menu.' + i)}>${x}</span></li>`).join('')}</ul>` : ''}<div class="mk-main">
${scr.btns ? `<p class="mk-btns">${scr.btns.map((x, i) => `<span${on('btn.' + i)}>${x}</span>`).join(' ')}</p>` : ''}
${scr.fields ? `<dl>${scr.fields.map(([k, v], i) => `<div${on('field.' + i)}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
${scr.cols ? `<div class="scroll"><table><tr>${scr.cols.map(c => `<th>${c}</th>`).join('')}</tr>${scr.rows.map((r, i) => `<tr${on('row.' + i)}>${r.map((c, j) => `<td${on(`cell.${i}.${j}`)}>${c}</td>`).join('')}</tr>`).join('')}</table></div>` : ''}
${scr.pre ? `<pre${on('pre')}>${scr.pre}</pre>` : ''}</div></div></div>`;
}

const draw = (fig, v, i, still) => { const view = fig.views[v], st = view.steps[i]; return fig.screen || view.screen ? mock({ ...fig.screen, ...view.screen, ...st.screen }, st.hit) : topo(fig, st, still); };
const Fig = { draw, trace, size, mid, ICONS };

// ---------- Phần chạy trên trang ----------
Fig.mount = (el, fig) => {
  let v = 0, i = 0, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ui = fig.views.some(x => x.screen) || fig.screen;
  el.innerHTML = `<figure class="fig"><figcaption><b>${fig.title}</b>${ui ? ' <span>Hình vẽ lại để minh hoạ, không phải ảnh chụp. Giao diện thật có thể khác theo phiên bản.</span>' : fig.nodes && Object.values(fig.nodes).some(n => n.info) ? ' <span>Bấm vào thiết bị để xem nó làm gì.</span>' : ''}</figcaption>
${fig.views.length > 1 ? `<p class="fg-tabs">${fig.views.map((x, n) => `<button data-view="${n}">${x.t}</button>`).join('')}</p>` : ''}<div class="fg-pic"></div><p class="fg-say" aria-live="polite"></p>
<p class="fg-nav"><button data-go="-1">Trước</button><button class="go" data-go="1">Bước tiếp</button>${ui ? '' : '<button data-still></button>'}</p></figure>`;
  const q = s => el.querySelector(s);
  const show = () => {
    const steps = fig.views[v].steps;
    q('.fg-pic').innerHTML = draw(fig, v, i, still);
    q('.fg-say').innerHTML = `${steps.length > 1 ? `<b>Bước ${i + 1}/${steps.length}.</b> ` : ''}${steps[i].t}`;
    el.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.view === v));
    q('[data-go="-1"]').disabled = i === 0;
    q('[data-go="1"]').textContent = i < steps.length - 1 ? 'Bước tiếp' : 'Xem lại từ đầu';
    q('.fg-nav').classList.toggle('one', steps.length === 1);
    if (!ui) q('[data-still]').textContent = still ? 'Cho chạy' : 'Dừng chuyển động';
  };
  const info = t => { const n = t.closest?.('[data-node]'); if (n) { const x = fig.nodes[n.dataset.node]; q('.fg-say').innerHTML = `<b>${x.t}.</b> ${x.info}`; } return n; };
  el.addEventListener('click', e => {
    if (info(e.target)) return;
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.view) { v = +b.dataset.view; i = 0; }
    if (b.dataset.go) i = b.dataset.go === '1' ? (i + 1) % fig.views[v].steps.length : i - 1;
    if ('still' in b.dataset) still = !still;
    show();
    if (b.disabled) q('[data-go="1"]').focus();
  });
  el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && info(e.target)) e.preventDefault(); });
  show();
};
globalThis.Fig = Fig;
if (typeof module !== 'undefined') module.exports = Fig;
}
