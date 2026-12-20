// Đọc content/*.md, kiểm tra định dạng, ghi ra content.js để app mở được bằng double-click (file:// không fetch được .md).
//   node build.js          ghi content.js
//   node build.js --check  chỉ kiểm tra content.js đã khớp với các file .md chưa (dùng trong CI)
const fs = require('fs'), path = require('path'), { marked } = require('marked');
const LABS = Object.keys(require('./labs.js')), FIGURES = require('./figures.js');
const dir = path.join(__dirname, 'content'), outFile = path.join(__dirname, 'content.js');

const errors = [];
const inline = s => marked.parseInline(s.trim());
// ID câu hỏi lấy từ nội dung câu, nên thêm hay đổi chỗ câu khác không làm mất tiến độ người học.
const hash = s => [...s].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7).toString(36);

// Danh sách [x]/[ ] cùng lời giải ">". Trả về đáp án đúng ở vị trí đầu, app tự xáo khi hiển thị.
function choices(text, where) {
  const all = [...text.matchAll(/^- \[([ xX])\] (.+)$/gm)].map(m => ({ ok: m[1] !== ' ', t: m[2].trim() }));
  const why = [...text.matchAll(/^> ?(.*)$/gm)].map(m => m[1]).join(' ');
  if (all.filter(x => x.ok).length !== 1) errors.push(`${where}: cần đúng 1 đáp án [x]`);
  if (all.length < 3) errors.push(`${where}: cần ít nhất 3 phương án`);
  if (new Set(all.map(x => x.t)).size !== all.length) errors.push(`${where}: có phương án trùng nhau`);
  if (!why) errors.push(`${where}: thiếu lời giải (dòng bắt đầu bằng >)`);
  return { a: all.sort((x, y) => y.ok - x.ok).map(x => inline(x.t)), why: inline(why) };
}

// Tách theo heading nhưng bỏ qua dấu # nằm trong khối code
function split(text, mark) {
  const parts = [{ h: '', body: [] }];
  let code = false;
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) code = !code;
    if (!code && line.startsWith(mark + ' ')) parts.push({ h: line.slice(mark.length + 1).trim(), body: [] });
    else parts.at(-1).body.push(line);
  }
  return parts.map(p => ({ h: p.h, body: p.body.join('\n') }));
}
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');

// [[hinh:ten]] trên một dòng riêng → chỗ trống để app gắn hình
const used = new Set();
const figs = (text, file) => text.replace(/^\[\[hinh:([a-z0-9-]+)\]\]$/gm, (_, id) => {
  if (!FIGURES[id]) errors.push(`${file}: không có hình "${id}" trong figures.js`);
  if (used.has(id)) errors.push(`${file}: hình "${id}" đã dùng ở chỗ khác`);
  used.add(id);
  return `<div data-fig="${id}"></div>`;
});

function moduleOf(file) {
  const m = read(file).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return void errors.push(`${file}: thiếu phần --- khai báo --- ở đầu file`);
  const meta = Object.fromEntries(m[1].split('\n').map(l => {
    const i = l.indexOf(':');
    return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"(.*)"$/, '$1')];
  }));
  for (const k of ['id', 'level', 'port', 'title', 'summary']) if (!meta[k]) errors.push(`${file}: thiếu "${k}"`);
  if (!/^[a-z0-9-]+$/.test(meta.id || '')) errors.push(`${file}: id chỉ gồm chữ thường, số và dấu -`);
  if (!['0', '1', '2', '3', '4', '5'].includes(meta.level)) errors.push(`${file}: level phải từ 0 đến 5`);
  const labs = (meta.labs || '').split(',').map(s => s.trim()).filter(Boolean);
  for (const l of labs) if (!LABS.includes(l)) errors.push(`${file}: không có lab "${l}" trong labs.js`);
  const [lessons, quiz] = [split(m[2], '#')[0].body, split(m[2], '#').find(p => p.h === 'Quiz')];
  if (!quiz) errors.push(`${file}: thiếu phần "# Quiz"`);
  return {
    id: meta.id, level: +meta.level, port: meta.port, title: meta.title, summary: meta.summary, labs, file,
    lessons: split(lessons, '##').slice(1).map(p => ({ h: p.h, html: marked.parse(figs(p.body, file)) })),
    quiz: split(quiz ? quiz.body : '', '###').slice(1).map(p =>
      ({ id: `${meta.id}-${hash(p.h)}`, q: inline(p.h), ...choices(p.body, `${file} › ${p.h}`) })),
  };
}

function ticketsOf(file) {
  return split(read(file), '##').slice(1).map(p => {
    const m = p.h.match(/^\[([a-z0-9-]+)\] (.+)$/);
    if (!m) return void errors.push(`${file} › ${p.h}: tiêu đề phải có dạng "## [id] Tên"`);
    const [story, ...clues] = split(p.body, '###');
    const tail = p.body.slice(p.body.search(/^- \[/m));
    if (clues.length < 2) errors.push(`${file} › ${m[2]}: cần ít nhất 2 dữ kiện`);
    return {
      id: 'ticket-' + m[1], title: m[2], story: marked.parse(story.body),
      clues: clues.map(c => {
        const code = c.body.match(/```\n([\s\S]*?)\n```/);
        if (!code) errors.push(`${file} › ${c.h}: thiếu khối code`);
        return { h: c.h, text: code ? code[1] : '' };
      }),
      ...choices(tail, `${file} › ${m[2]}`),
    };
  }).filter(Boolean);
}

function interviewOf(file) {
  return split(read(file), '##').slice(1).map(p => {
    const m = p.h.match(/^\[([a-z0-9-]+)\] (.+)$/), [story, ...parts] = split(p.body, '###');
    if (!m) return void errors.push(`${file} › ${p.h}: tiêu đề phải có dạng "## [id] Tên"`);
    if (parts.length < 2) errors.push(`${file} › ${m[2]}: cần ít nhất 2 phần đáp án (###)`);
    return { id: 'iv-' + m[1], title: m[2], story: marked.parse(story.body), parts: parts.map(x => ({ h: x.h, html: marked.parse(x.body) })) };
  }).filter(Boolean);
}

const files = fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort();
const data = { modules: files.filter(f => /^\d/.test(f)).map(moduleOf).filter(Boolean), tickets: ticketsOf('tickets.md'), interview: interviewOf('interview.md') };
for (const id of Object.keys(FIGURES)) if (!used.has(id)) errors.push(`Hình "${id}" chưa được chèn vào bài nào`);
const ids = [...data.modules.flatMap(m => [m.id, ...m.quiz.map(q => q.id)]), ...data.tickets.map(t => t.id), ...data.interview.map(t => t.id)];
for (const id of ids.filter((x, i) => ids.indexOf(x) !== i)) errors.push(`Trùng id hoặc trùng câu hỏi: ${id}`);

if (errors.length) { console.error('Nội dung chưa hợp lệ:\n- ' + errors.join('\n- ')); process.exit(1); }
const js = '// File tự sinh từ content/*.md bằng "npm run build". Đừng sửa tay.\nconst CONTENT = '
  + JSON.stringify(data, null, 1) + ";\nif (typeof module !== 'undefined') module.exports = CONTENT;\n";
if (process.argv.includes('--check')) {
  if (!fs.existsSync(outFile) || fs.readFileSync(outFile, 'utf8').replace(/\r\n/g, '\n') !== js) {
    console.error('content.js đã cũ so với content/*.md. Chạy: npm run build'); process.exit(1);
  }
} else fs.writeFileSync(outFile, js);
console.log(`OK: ${data.modules.length} bài, ${data.modules.reduce((n, m) => n + m.quiz.length, 0)} câu hỏi, ${data.tickets.length} ticket, ${data.interview.length} đề phỏng vấn`);
