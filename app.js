{
const { modules: MODS, tickets: TICKETS, interview: ASKS } = CONTENT;
const LEVELS = ['Nền tảng', 'Cốt lõi', 'Nâng cao', 'Thiết kế', 'Wireless', 'Cloud'];
const SOURCES = [
  ['FortiOS: Policy routes', 'https://docs.fortinet.com/document/fortigate/latest/administration-guide/144044/policy-routes'],
  ['FortiOS: Routing concepts', 'https://docs.fortinet.com/document/fortigate/7.4.4/administration-guide/139692/routing-concepts'],
  ['FortiOS: HA primary unit selection', 'https://docs.fortinet.com/document/fortigate/7.6.6/administration-guide/996846/ha-primary-unit-selection-criteria'],
  ['Fortinet: các lý do drop trong debug flow', 'https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826'],
  ['FortiOS: best practices cho policy', 'https://docs.fortinet.com/document/fortigate/7.4.0/best-practices/862226/policies'],
  ['FortiOS 7.6.3: chuyển SSL VPN sang IPsec', 'https://docs.fortinet.com/document/fortigate/7.6.3/administration-guide/155142/ssl-vpn-tunnel-mode-to-ipsec-vpn-migration-new'],
  ['FortiOS: VPN khi hai bên trùng subnet', 'https://docs.fortinet.com/document/fortigate/7.6.4/administration-guide/426761/site-to-site-vpn-with-overlapping-subnets'],
  ['Cisco: Campus LAN design guide (oversubscription, số lớp)', 'https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-campus-lan-wlan-design-guide.html'],
  ['Cisco: VXLAN BGP EVPN design guide', 'https://www.cisco.com/c/en/us/td/docs/dcn/whitepapers/cisco-vxlan-bgp-evpn-design-and-implementation-guide.html'],
  ['Cisco: Policy-based routing, Catalyst 9000', 'https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr3-fwd/pbr/policy-based-routing-configuration-guide/policy-based-routing.html'],
];
const $ = s => document.querySelector(s);
const main = $('main');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Tiến độ, lưu trong trình duyệt ----------
// v: đề phỏng vấn → 1 nếu tự chấm là trả lời được.
// q: câu hỏi → số lần đúng liên tiếp (0 = vừa sai). t: nhiệm vụ đã đạt. k: ticket → số dữ kiện đã mở. lab: trạng thái lab.
const KEY = 'network-lab-v1';
const empty = () => ({ q: {}, t: {}, k: {}, v: {}, lab: {} });
let db = empty();
try { db = { ...db, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* không đọc được thì coi như học từ đầu */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { $('#nosave').hidden = false; } };
const tasksOf = m => m.labs.flatMap(l => LABS[l].tasks.map(t => `${l}.${t.id}`));
const progress = m => {
  const all = [...m.quiz.map(q => db.q[q.id] >= 1), ...tasksOf(m).map(t => !!db.t[t])];
  return { done: all.filter(Boolean).length, total: all.length };
};

// ---------- Trang chủ ----------
function home() {
  const p = MODS.map(progress), done = p.reduce((n, x) => n + x.done, 0), total = p.reduce((n, x) => n + x.total, 0);
  const next = MODS.find((m, i) => p[i].done < p[i].total);
  main.innerHTML = `<section class="hero"><div class="wrap">
<div class="lead"><h1 tabindex="-1">Phòng lab network</h1><p>Học từ subnet tới thiết kế hạ tầng, tự tay bẻ route, ACL và firewall policy ngay trên trang. Đèn port sáng dần theo phần bạn đã làm được.</p>
<p>${next ? `<a class="btn go" href="#${next.id}">${done ? 'Học tiếp' : 'Bắt đầu'}: ${next.title}</a>` : '<a class="btn go" href="#on-tap">Ôn lại toàn bộ</a>'} <a class="btn" href="#phong-van">Luyện phỏng vấn thiết kế</a></p></div>
<div class="panel">${LEVELS.map((lv, l) => `<div class="unit"><h2>${lv}</h2><div class="ports">${MODS.map((m, i) => m.level !== l ? '' : `<a class="portcell" href="#${m.id}" aria-label="${m.title}, xong ${p[i].done} trên ${p[i].total}">
<span class="led ${p[i].done === p[i].total ? 'full' : p[i].done ? 'some' : ''}"></span><svg viewBox="0 0 64 52" aria-hidden="true"><path d="M4 4h56v44H46v-6H18v6H4z"/><path class="pins" d="M14 4v12M21 4v12M28 4v12M35 4v12M42 4v12M49 4v12"/></svg><b>${m.port}</b><small>${p[i].done}/${p[i].total}</small></a>`).join('')}</div></div>`).join('')}</div>
</div></section>
<section class="wrap"><h2>Lộ trình</h2><ol class="road">${MODS.map((m, i) => `<li><a href="#${m.id}"><b>${m.title}</b><span>${m.summary}</span></a><progress max="${p[i].total}" value="${p[i].done}" aria-label="Tiến độ ${m.title}"></progress></li>`).join('')}</ol>
<h2>Cách học hiệu quả</h2><ol><li>Đọc phần <b>Học</b>, rồi sang <b>Thực hành</b> làm từng nhiệm vụ. Bí thì bấm Gợi ý.</li><li>Làm <b>Kiểm tra</b>. Câu sai tự quay lại trong mục <b>Ôn tập</b>.</li><li>Cuối cùng xử lý <b>Sự cố</b>: càng mở ít dữ kiện càng giỏi.</li><li>Sắp đi phỏng vấn: vào <b>Phỏng vấn</b>, tự nói thành lời trước rồi mới mở đáp án mẫu.</li></ol>
<h2>Nội dung này đáng tin tới đâu</h2><p>Nội dung do AI soạn. Tháng 12/2026 đã rà soát bằng AI, đối chiếu tài liệu hãng, RFC và study guide. Kiến thức nền có link nguồn dưới từng mục. Chưa thử trên thiết bị thật. Lời khuyên thiết kế không có link là kinh nghiệm chung, phần Wi-Fi còn vài chỗ chưa đối chiếu được. Các bài SD-WAN và FortiManager được tổng hợp từ SD-WAN 7.0 Study Guide và FortiManager 7.2 Study Guide của Fortinet, có ghi số trang dưới từng mục. Vài điểm dễ nhớ sai ở các bài khác đã được đối chiếu với những trang dưới đây. Các bài Wireless và AWS có link nguồn dưới những mục đã tra được. Phần còn lại là kiến thức phổ thông, chưa dẫn nguồn từng câu. Ticket và đề phỏng vấn là tình huống tự dựng. Hãy kiểm tra lại trước khi gõ lệnh lên máy thật.</p><ul>${SOURCES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>
<p class="danger"><button id="reset">Xoá toàn bộ tiến độ</button></p></section>`;
}

// ---------- Bài học ----------
let tab = 'hoc';
function lesson(m) {
  const i = MODS.indexOf(m), p = progress(m);
  main.innerHTML = `<div class="wrap split"><nav class="side" aria-label="Các bài">${LEVELS.map((lv, l) => `<b>${lv}</b>` + MODS.filter(x => x.level === l).map(x => `<a href="#${x.id}"${x === m ? ' aria-current="page"' : ''}>${x.title}</a>`).join('')).join('')}</nav>
<article><p class="crumb">${LEVELS[m.level]}, bài ${i + 1} trên ${MODS.length}</p><h1 tabindex="-1">${m.title}</h1><p class="sum">${m.summary}</p>
<div class="tabs" role="tablist">${[['hoc', 'Học'], ['lab', 'Thực hành'], ['quiz', 'Kiểm tra']].filter(([k]) => k !== 'lab' || m.labs.length).map(([k, t]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}">${t}</button>`).join('')}<span id="prog">${p.done}/${p.total}</span></div>
<div id="body"></div></article></div>`;
  const body = $('#body'), side = $('.side');
  side.scrollLeft = side.querySelector('[aria-current]').offsetLeft - side.offsetLeft - 16;
  if (tab === 'hoc') {
    body.innerHTML = m.lessons.map(l => `<section class="lesson"><h2>${esc(l.h)}</h2>${l.html.replace(/<table>/g, '<div class="scroll"><table>').replace(/<\/table>/g, '</table></div>')}</section>`).join('')
      + `<p><button class="go" data-tab="${m.labs.length ? 'lab">Sang phần thực hành' : 'quiz">Sang phần kiểm tra'}</button></p>`;
    body.querySelectorAll('[data-fig]').forEach(x => Fig.mount(x, FIGURES[x.dataset.fig]));
    body.querySelectorAll('pre:not(.fig pre)').forEach(pre => pre.insertAdjacentHTML('beforebegin', '<button class="copy">Chép lệnh</button>'));
  } else if (tab === 'lab') {
    for (const id of m.labs) mountLab(body.appendChild(document.createElement('section')), id, m);
    body.insertAdjacentHTML('beforeend', '<p><button class="go" data-tab="quiz">Sang phần kiểm tra</button></p>');
  } else {
    const nx = MODS[i + 1];
    runQuiz(body, m.quiz, nx ? `<a class="btn go" href="#${nx.id}">Bài tiếp: ${nx.title}</a>` : '<a class="btn go" href="#su-co">Xử lý ticket sự cố</a>', () => refreshProg(m));
  }
}
const refreshProg = m => { const p = progress(m); $('#prog').textContent = `${p.done}/${p.total}`; };

// ---------- Lab: làm từng nhiệm vụ, hoặc chỉnh tự do ----------
function mountLab(el, id, m) {
  const lab = LABS[id], N = lab.tasks.length;
  const doneAt = i => !!db.t[`${id}.${lab.tasks[i].id}`];
  let n, s, hint = false;
  const groups = new Set(), shown = new Set(); // nhóm cấu hình và dòng đang mở
  const start = i => { // i === N là chế độ tự do
    n = i; s = lab.init(); hint = false; shown.clear(); groups.clear();
    lab.tasks[n]?.set?.(s);
    (lab.tasks[n]?.open || []).forEach(g => groups.add(g));
  };
  el.className = 'lab';
  el.innerHTML = `<h2>${lab.title}</h2><p>${lab.intro}</p><nav class="chips" aria-label="Nhiệm vụ: ${lab.title}"></nav><div class="card"><div class="task"></div><div class="won" aria-live="polite"></div></div>
<div class="top"></div><h3>Cấu hình để chỉnh</h3><div><div class="form"></div><button class="live" data-a="see"><span role="status"></span> <u>Xem kết quả</u></button></div><div class="out"></div>
<p><button data-a="reset">Làm lại từ đầu</button></p>`;
  const [chips, task, won, top, form, out, live, status] = ['.chips', '.task', '.won', '.top', '.form', '.out', '.live', '.live span'].map(q => el.querySelector(q));
  // Thanh kết quả bám đáy chỉ hiện khi kết quả thật đang khuất màn hình
  const seen = new IntersectionObserver(es => live.classList.toggle('off', es.at(-1).isIntersecting));

  const draw = full => {
    if (full) {
      const k = document.activeElement?.dataset?.k;
      form.innerHTML = lab.form(s);
      form.querySelectorAll('.grp').forEach(g => { g.open = groups.has(g.dataset.g); });
      form.querySelectorAll('[data-row]').forEach(r => {
        const on = shown.has(r.dataset.row), b = r.querySelector('[data-a=edit]');
        r.querySelector('.fields').hidden = !on; b.setAttribute('aria-expanded', on); b.textContent = on ? 'Xong' : 'Sửa';
      });
      if (k) form.querySelector(`[data-k="${k}"]`)?.focus();
    } else { // đang gõ: giữ nguyên ô nhập, chỉ cập nhật câu mô tả của từng dòng
      const t = document.createElement('template'); t.innerHTML = lab.form(s);
      const now = t.content.querySelectorAll('.say');
      form.querySelectorAll('.say').forEach((x, i) => { x.innerHTML = now[i].innerHTML; });
    }
    const logOpen = out.querySelector('.log')?.open;
    top.innerHTML = lab.top?.(s) ?? ''; out.innerHTML = lab.out(s);
    if (logOpen) out.querySelector('.log').open = true;
    const hit = lab.mark?.(s) ?? {};
    form.querySelectorAll('[data-row]').forEach(r => {
      const on = r.dataset.row in hit; r.classList.toggle('hit', on);
      if (on) r.querySelector('.say').insertAdjacentHTML('beforeend', ' <mark>đang khớp</mark>');
    });
    const v = top.querySelector('.verdict') || out.querySelector('.verdict');
    seen.disconnect(); live.hidden = !v;
    if (v) { seen.observe(v); live.classList.toggle('bad', v.classList.contains('bad')); if (status.textContent !== v.textContent) status.textContent = v.textContent; }

    const t = lab.tasks[n], ok = !!t && t.ok(s);
    if (ok) db.t[`${id}.${t.id}`] = 1;
    chips.innerHTML = [...lab.tasks.map((_, i) => `<button data-a="pick" data-i="${i}"${i === n ? ' aria-current="step"' : ''}>${doneAt(i) ? '<b aria-label="Đã đạt">✓</b> ' : ''}Nhiệm vụ ${i + 1}</button>`),
      `<button data-a="pick" data-i="${N}"${n === N ? ' aria-current="step"' : ''}>Chỉnh tự do</button>`].join('');
    if (task.dataset.at !== `${n}${hint}`) {
      task.dataset.at = `${n}${hint}`;
      task.innerHTML = t ? `<h3 tabindex="-1">${t.t}</h3><p>${t.story}</p><p><b>Việc cần làm</b></p><ol>${t.do.map(x => `<li>${x}</li>`).join('')}</ol>${hint ? `<p class="hint"><b>Gợi ý:</b> ${t.hint}</p>` : '<button data-a="hint">Gợi ý</button>'}`
        : '<h3 tabindex="-1">Chỉnh tự do</h3><p>Không có đề bài. Đổi bất cứ thứ gì và xem kết quả thay đổi ra sao.</p>';
    }
    if (won.dataset.at !== `${n}${ok}`) {
      won.dataset.at = `${n}${ok}`;
      won.innerHTML = ok ? `<p><b>Đạt rồi.</b> ${t.learn}</p><button${n + 1 < N ? ' class="go"' : ''} data-a="pick" data-i="${n + 1}">${n + 1 < N ? 'Nhiệm vụ tiếp theo' : 'Thử chỉnh tự do'}</button>` : '';
    }
    live.querySelector('u').textContent = ok ? 'Đạt rồi, xem giải thích' : 'Xem kết quả';
    db.lab[id] = { n, s, groups: [...groups] }; save(); refreshProg(m);
  };

  // Trạng thái lưu từ phiên bản cũ có thể không còn khớp cấu trúc lab: bắt đầu lại thay vì trắng trang
  const fresh = () => { const i = lab.tasks.findIndex((_, i) => !doneAt(i)); start(i < 0 ? 0 : i); };
  const old = db.lab[id];
  try {
    if (old?.s && old.n >= 0 && old.n <= N) { ({ n, s } = old); (old.groups || []).forEach(g => groups.add(g)); } else fresh();
    draw(true);
  } catch { fresh(); draw(true); }

  form.addEventListener('toggle', e => {
    const g = e.target.dataset.g; if (!g) return;
    groups[e.target.open ? 'add' : 'delete'](g); db.lab[id].groups = [...groups]; save();
  }, true);
  form.addEventListener('input', e => {
    const k = e.target.dataset.k; if (!k) return;
    const path = k.split('.'), last = path.pop();
    path.reduce((o, x) => o[x], s)[last] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    draw(lab.change?.(s, k));
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const { a, l } = b.dataset, i = +b.dataset.i, list = s[l], key = `${l}.${i}`;
    const focus = q => form.querySelector(q)?.focus();
    if (a === 'hint') { hint = true; return draw(); }
    if (a === 'see') return (won.innerHTML ? won : top.querySelector('.verdict') || out).scrollIntoView({ block: 'center' });
    if (a === 'goto') {
      const d = form.querySelector(`.grp[data-g="${b.dataset.g}"]`);
      d.open = true; d.scrollIntoView({ block: 'center' }); return d.querySelector('summary').focus({ preventScroll: true });
    }
    if (a === 'pick' || a === 'reset') {
      start(a === 'reset' ? n : i); draw(true);
      task.querySelector('h3').focus({ preventScroll: true });
      return el.scrollIntoView({ block: 'start' });
    }
    if (a === 'edit') { shown[shown.has(key) ? 'delete' : 'add'](key); draw(true); return focus(`[data-a="edit"][data-l="${l}"][data-i="${i}"]`); }
    if (a === 'add') { list.push(lab.blank[l]()); shown.add(`${l}.${list.length - 1}`); }
    if (a === 'del') { list.splice(i, 1); shown.clear(); }
    const j = a === 'up' ? i - 1 : i + 1;
    if (a === 'up' || a === 'down') {
      [list[i], list[j]] = [list[j], list[i]];
      const to = `${l}.${j}`, [x, y] = [shown.has(key), shown.has(to)];
      shown[y ? 'add' : 'delete'](key); shown[x ? 'add' : 'delete'](to);
    }
    if (a === 'act') lab.act[b.dataset.n](s, i);
    draw(true);
    if (a === 'up' || a === 'down') { const q = x => form.querySelector(`[data-a="${x}"][data-l="${l}"][data-i="${j}"]`); (q(a).disabled ? q(a === 'up' ? 'down' : 'up') : q(a)).focus(); }
    else if (a === 'act') focus(`[data-n="${b.dataset.n}"]${b.dataset.i ? `[data-i="${i}"]` : ''}`);
    else if (a === 'add') focus(`[data-row="${l}.${list.length - 1}"] .fields :is(input, select)`);
    else if (a === 'del') focus(`[data-a="add"][data-l="${l}"]`);
  });
}

// ---------- Trắc nghiệm ----------
function choiceHtml(a) { return `<div class="choices">${shuffle(a.map((t, i) => ({ t, i }))).map(x => `<button data-c="${x.i}">${x.t}</button>`).join('')}</div>`; }
function mark(box, picked) { // đáp án đúng luôn có chỉ số 0
  box.querySelectorAll('[data-c]').forEach(b => {
    b.disabled = true;
    if (b.dataset.c === '0') { b.className = 'right'; b.insertAdjacentHTML('beforeend', ' <small>Đáp án đúng</small>'); }
    else if (b === picked) { b.className = 'wrong'; b.insertAdjacentHTML('beforeend', ' <small>Bạn chọn</small>'); }
  });
}
function runQuiz(el, list, after, onAnswer = () => {}) {
  let i = 0; const wrong = [];
  const show = () => {
    if (i === list.length) {
      const good = list.length - wrong.length;
      el.innerHTML = `<div class="quiz"><h2 tabindex="-1">Đúng ${good} trên ${list.length} câu</h2>${wrong.length ? `<p>Các câu cần xem lại, sẽ được ưu tiên trong mục Ôn tập:</p><ul>${wrong.map(q => `<li><b>${q.q}</b><br>${q.a[0]}. ${q.why}</li>`).join('')}</ul>` : '<p>Không sai câu nào.</p>'}<p><button data-again>Làm lại</button> ${after}</p></div>`;
      el.querySelector('h2').focus();
      return;
    }
    const q = list[i];
    el.innerHTML = `<div class="quiz"><p class="crumb">Câu ${i + 1} trên ${list.length}</p><progress max="${list.length}" value="${i}" aria-label="Tiến độ bài kiểm tra"></progress><h2 tabindex="-1">${q.q}</h2>${choiceHtml(q.a)}<div class="why" aria-live="polite"></div></div>`;
  };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('again' in b.dataset) { i = 0; wrong.length = 0; show(); }
    else if ('next' in b.dataset) { i++; show(); if (i < list.length) el.querySelector('h2').focus(); }
    else if (b.dataset.c) {
      const q = list[i], ok = b.dataset.c === '0';
      db.q[q.id] = ok ? (db.q[q.id] || 0) + 1 : 0; save(); onAnswer();
      if (!ok) wrong.push(q);
      mark(el, b);
      el.querySelector('.why').innerHTML = `<p class="verdict ${ok ? 'ok' : 'bad'}">${ok ? 'Đúng.' : 'Chưa đúng.'} ${q.why}</p><button class="go" data-next>${i + 1 < list.length ? 'Câu tiếp' : 'Xem kết quả'}</button>`;
      el.querySelector('[data-next]').focus();
    }
  };
  show();
}

// ---------- Ôn tập: câu sai trước, rồi câu chưa vững, rồi câu chưa làm ----------
function review() {
  const all = MODS.flatMap(m => m.quiz), rank = q => ({ 0: 0, 1: 1, undefined: 2 })[db.q[q.id]] ?? 3;
  const count = r => all.filter(q => rank(q) === r).length;
  main.innerHTML = `<div class="wrap narrow"><h1 tabindex="-1">Ôn tập</h1><p class="sum">10 câu mỗi lượt, trộn từ mọi bài. Câu từng sai được hỏi trước.</p>
<dl class="stats"><div><dt>Vừa sai</dt><dd>${count(0)}</dd></div><div><dt>Đúng 1 lần</dt><dd>${count(1)}</dd></div><div><dt>Chưa làm</dt><dd>${count(2)}</dd></div><div><dt>Đã vững</dt><dd>${count(3)}</dd></div></dl><div id="body"></div></div>`;
  runQuiz($('#body'), shuffle(all).sort((a, b) => rank(a) - rank(b)).slice(0, 10), '<button class="go" data-review>Lượt mới</button>');
}

// ---------- Sự cố ----------
function tickets() {
  main.innerHTML = `<div class="wrap narrow"><h1 tabindex="-1">Ticket sự cố</h1><p class="sum">Đọc mô tả, mở dữ kiện khi cần, rồi chọn cách sửa. Thử giải với ít dữ kiện nhất. Output trong ticket là minh hoạ, máy thật có thể in khác đôi chút.</p><div class="tk"></div></div>`;
  const box = $('.tk');
  TICKETS.forEach((t, n) => {
    const el = document.createElement('section'), opened = new Set();
    const badge = () => db.k[t.id] === undefined ? '' : `Đã giải, mở ${db.k[t.id]} dữ kiện`;
    el.innerHTML = `<h2>${n + 1}. ${t.title}</h2><p class="crumb">${badge()}</p>${t.story}<div class="clues">${t.clues.map((c, i) => `<div><button data-clue="${i}" aria-expanded="false">Xem: ${esc(c.h)}</button><pre hidden>${esc(c.text)}</pre></div>`).join('')}</div><h3>Bạn sẽ làm gì?</h3><div class="ans">${choiceHtml(t.a)}</div><div class="why" aria-live="polite"></div>`;
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.clue) {
        const pre = b.nextElementSibling; pre.hidden = !pre.hidden; b.setAttribute('aria-expanded', !pre.hidden); opened.add(b.dataset.clue);
      } else if (b.dataset.c === '0') {
        db.k[t.id] = Math.min(db.k[t.id] ?? 99, opened.size); save();
        mark(el, b); el.querySelector('.crumb').textContent = badge();
        el.querySelector('.why').innerHTML = `<p class="verdict ok">Đúng. ${t.why}</p>`;
      } else if (b.dataset.c) {
        b.disabled = true; b.className = 'wrong';
        el.querySelector('.why').innerHTML = '<p class="verdict bad">Cách này không sửa được lỗi. Mở thêm dữ kiện rồi chọn lại.</p>';
      }
    });
    box.append(el);
  });
}

// ---------- Phỏng vấn thiết kế: tự trả lời, mở đáp án, tự chấm ----------
function interview() {
  const good = () => `Đã trả lời được ${ASKS.filter(a => db.v[a.id]).length} trên ${ASKS.length} đề`;
  main.innerHTML = `<div class="wrap narrow"><h1 tabindex="-1">Phỏng vấn thiết kế</h1><p class="sum">Đọc đề, lấy giấy vẽ và nói thành lời trong 5 phút, rồi mới mở từng phần đáp án mẫu. Đáp án chỉ là một phương án hợp lý, không phải duy nhất.</p>
<p>Khung trả lời: hỏi lại yêu cầu → nêu giả định → vẽ sơ đồ → chỉ ra điểm hỏng đơn → nói đánh đổi và chi phí.</p><p><b id="good">${good()}</b></p><div class="tk">${ASKS.map((a, n) => `<section><h2>${n + 1}. ${a.title}</h2>${a.story}${a.parts.map(p => `<details><summary>${esc(p.h)}</summary>${p.html}</details>`).join('')}<label class="self"><input type="checkbox" data-v="${a.id}"${db.v[a.id] ? ' checked' : ''}>Tôi trả lời được đề này</label></section>`).join('')}</div></div>`;
  $('.tk').addEventListener('change', e => { if (e.target.checked) db.v[e.target.dataset.v] = 1; else delete db.v[e.target.dataset.v]; save(); $('#good').textContent = good(); });
}

// ---------- Điều hướng ----------
let first = true;
function route() {
  const h = location.hash.slice(1), m = MODS.find(x => x.id === h);
  if (m) { tab = 'hoc'; lesson(m); } else if (h === 'on-tap') review(); else if (h === 'su-co') tickets(); else if (h === 'phong-van') interview(); else home();
  document.title = (m ? m.title : h === 'on-tap' ? 'Ôn tập' : h === 'su-co' ? 'Ticket sự cố' : h === 'phong-van' ? 'Phỏng vấn thiết kế' : 'Trang chủ') + ' · Phòng lab network';
  document.querySelectorAll('header nav a').forEach(a => a.toggleAttribute('aria-current', a.hash.slice(1) === (m ? ({ 4: 'wifi', 5: 'aws' }[m.level] ?? '') : h)));
  scrollTo(0, 0);
  if (!first) main.querySelector('h1').focus({ preventScroll: true });
  first = false;
}
addEventListener('hashchange', route);
main.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab) { tab = b.dataset.tab; lesson(MODS.find(x => x.id === location.hash.slice(1))); $('.tabs').scrollIntoView({ block: 'nearest' }); $(`.tabs [data-tab="${tab}"]`).focus({ preventScroll: true }); }
  if ('review' in b.dataset) { review(); scrollTo(0, 0); }
  if (b.className === 'copy') {
    const text = b.nextElementSibling.textContent, done = t => { b.textContent = t; setTimeout(() => { b.textContent = 'Chép lệnh'; }, 1500); };
    navigator.clipboard ? navigator.clipboard.writeText(text).then(() => done('Đã chép'), () => done('Không chép được')) : done('Không chép được');
  }
  if (b.id === 'reset') {
    if (b.dataset.sure) { db = empty(); save(); route(); }
    else { b.dataset.sure = 1; b.textContent = 'Bấm lần nữa để xoá hẳn, không khôi phục được'; }
  }
});
route();
}
