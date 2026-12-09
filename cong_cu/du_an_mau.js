// du_an_mau.js - ứng dụng Todo của nhóm chị Linh (trạng thái cuối Lesson 03, đầu Lesson 04 của Session 03)
// và hàm dựng repo luyện tập. Các bài C3, C4, N1, N2, P3, P4 gọi taoRepo(); không cần sửa tệp này.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

// Chép nguyên văn từ _ma_nguon/S03L04/todo-app: 7 việc T1-T7, nhóm An, Bình, Hà, Nam; 4 test, 4 qua.
const TODO_APP = {
  'package.json': `{
  "name": "todo-app",
  "scripts": { "test": "node --test" }
}
`,
  'src/app.js': `const { tasks } = require('./tasks');
const { weeklyReport, personalReport } = require('./report');

// node src/app.js [ngày] [tên]: không có tên thì in báo cáo chung của nhóm.
const [date, name] = process.argv.slice(2);
const now = date ? new Date(date + 'T17:00:00') : new Date();
console.log(name ? personalReport(tasks, now, name) : weeklyReport(tasks, now));
`,
  'src/filters.js': `function todayLocal(now) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return \`\${y}-\${m}-\${d}\`;
}
function overdue(tasks, now) {
  const today = todayLocal(now);
  return tasks.filter(t => !t.done && t.due < today);
}
module.exports = { todayLocal, overdue };
`,
  'src/report.js': `const { overdue, todayLocal } = require('./filters');
const { team } = require('./team');
// Gom việc quá hạn theo từng người trong nhóm.
function groupByOwner(tasks, now) {
  const late = overdue(tasks, now);
  const groups = {};
  for (const name of team) groups[name] = { late: late.filter(t => t.owner === name) };
  return groups;
}
function overdueByOwner(tasks, now) {
  const rows = Object.entries(groupByOwner(tasks, now))
    .map(([name, g]) => [name, g.late.length])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi'));
  const unassigned = overdue(tasks, now).filter(t => !t.owner).length;
  return [...rows, ['Chưa giao', unassigned]];
}
function upcoming(tasks, now, days) {
  const day = k => todayLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() + k));
  return tasks.filter(t => !t.done && t.due >= day(1) && t.due <= day(days));
}
const dm = s => \`\${s.slice(8, 10)}/\${s.slice(5, 7)}\`;
function weeklyReport(tasks, now) {
  const done = tasks.filter(t => t.done).length;
  const byOwner = overdueByOwner(tasks, now).map(([name, n]) => \`- \${name}: \${n}\`);
  const soon = upcoming(tasks, now, 3).map(t => \`- \${t.title} · \${t.owner ?? 'Chưa giao'} · \${dm(t.due)}\`);
  return [
    \`Báo cáo tuần đến \${now.toLocaleDateString('vi-VN')}\`,
    \`Tổng số việc: \${tasks.length}\`,
    \`Đã xong: \${done}\`,
    \`Quá hạn: \${overdue(tasks, now).length}\`,
    'Việc trễ theo người:',
    ...byOwner,
    'Sắp đến hạn (thứ Bảy – thứ Hai):',
    ...soon,
  ].join('\\n');
}
const line = t => \`- \${t.title} · \${t.owner ?? 'Chưa giao'} · \${dm(t.due)}\`;
// Báo cáo riêng của một người: việc quá hạn và việc sắp đến hạn của người đó.
function personalReport(tasks, now, name) {
  const g = groupByOwner(tasks, now)[name];
  if (!g) return \`Không có ai tên \${name} trong nhóm\`;
  return [
    \`Báo cáo tuần của \${name} đến \${now.toLocaleDateString('vi-VN')}\`,
    \`Quá hạn: \${g.late.length}\`,
    ...g.late.map(line),
    'Sắp đến hạn (thứ Bảy – thứ Hai):',
    ...upcoming(tasks, now, 3).filter(t => t.owner === name).map(line),
  ].join('\\n');
}
module.exports = { weeklyReport, personalReport, overdueByOwner, upcoming, groupByOwner };
`,
  'src/tasks.js': `const tasks = [
  { id: 'T1', title: 'Viết hướng dẫn cài đặt', owner: 'An', due: '2026-12-08', done: false },
  { id: 'T2', title: 'Gửi báo cáo tuần', owner: 'Nam', due: '2026-12-09', done: false },
  { id: 'T3', title: 'Sửa lỗi đăng nhập', owner: 'Nam', due: '2026-12-10', done: false },
  { id: 'T4', title: 'Duyệt giao diện', owner: 'Hà', due: '2026-12-07', done: true },
  { id: 'T5', title: 'Chuẩn bị demo', owner: 'Bình', due: '2026-12-14', done: false },
  { id: 'T6', title: 'Cập nhật thư viện', owner: null, due: '2026-12-10', done: false },
  { id: 'T7', title: 'Họp tổng kết tháng', owner: 'Hà', due: '2026-12-17', done: false },
];
module.exports = { tasks };
`,
  'src/team.js': `const team = ['An', 'Bình', 'Hà', 'Nam'];
module.exports = { team };
`,
  'test/filters.test.js': `const test = require('node:test');
const assert = require('node:assert');
const { tasks } = require('../src/tasks');
const { overdue } = require('../src/filters');
const ids = r => r.map(t => t.id).join(',');
test('17:00 ngày 11/12: T1, T2, T3, T6 quá hạn', () => {
  assert.strictEqual(ids(overdue(tasks, new Date(2026, 11, 11, 17, 0))), 'T1,T2,T3,T6');
});
`,
  'test/report.test.js': `const test = require('node:test');
const assert = require('node:assert');
const { tasks } = require('../src/tasks');
const { weeklyReport } = require('../src/report');
const lines = weeklyReport(tasks, new Date(2026, 11, 11, 17, 0)).split('\\n');
test('báo cáo tuần: tổng số việc', () => assert.strictEqual(lines[1], 'Tổng số việc: 7'));
test('báo cáo tuần: số việc đã xong', () => assert.strictEqual(lines[2], 'Đã xong: 1'));
test('báo cáo tuần: số việc quá hạn', () => assert.strictEqual(lines[3], 'Quá hạn: 4'));
`,
};

// Repo luyện tập có thêm .gitignore: bản lưu (ban_luu.txt) nằm trong thư mục nhưng git bỏ qua.
const GITIGNORE = 'ban_luu*.txt\nnode_modules/\n';
const THONG_DIEP_GOC = 'Báo cáo riêng: quá hạn và sắp đến hạn (4/4 test)';

// Kết quả chạy thật của bản gốc (17:00 thứ Sáu 11/12/2026), dùng làm bản lưu.
const BAN_LUU = `Báo cáo tuần đến 11/12/2026
Tổng số việc: 7
Đã xong: 1
Quá hạn: 4
Việc trễ theo người:
- Nam: 2
- An: 1
- Bình: 0
- Hà: 0
- Chưa giao: 1
Sắp đến hạn (thứ Bảy – thứ Hai):
- Chuẩn bị demo · Bình · 14/12
`;

// Thay từng cặp chuỗi; báo lỗi nếu không thấy chuỗi cần thay (để bản agent luôn dựng từ đúng mã gốc).
function thay(noiDung, cacCap, ten) {
  for (const [a, b] of cacCap) {
    if (!noiDung.includes(a)) throw new Error(`${ten || 'thay'}: không thấy chuỗi cần thay:\n${a}`);
    noiDung = noiDung.split(a).join(b);
  }
  return noiDung;
}

function git(thuMuc, thamSo, ngay) {
  const env = { ...process.env, GIT_AUTHOR_NAME: 'Nam', GIT_AUTHOR_EMAIL: 'nam@example.com',
    GIT_COMMITTER_NAME: 'Nam', GIT_COMMITTER_EMAIL: 'nam@example.com' };
  if (ngay) { env.GIT_AUTHOR_DATE = ngay; env.GIT_COMMITTER_DATE = ngay; }
  const r = spawnSync('git', thamSo, { cwd: thuMuc, env, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${thamSo.join(' ')}: ${r.stderr}`);
  return r.stdout;
}

function ghi(thuMuc, tep, noiDung) {
  const day = path.join(thuMuc, tep);
  fs.mkdirSync(path.dirname(day), { recursive: true });
  fs.writeFileSync(day, noiDung);
}

// Ghi cả một bộ tệp { duongDan: noiDung } vào thư mục (null = xóa tệp).
function ghiBo(thuMuc, bo) {
  for (const [tep, noiDung] of Object.entries(bo || {})) {
    if (noiDung === null) fs.rmSync(path.join(thuMuc, tep), { force: true }); else ghi(thuMuc, tep, noiDung);
  }
}

// cacCommit: [{ thongDiep, tep: { duongDan: noiDung } }] ; sauCung: thay đổi chưa commit (null = xóa tệp)
// tuyChon.inRa = false: không in gì (dùng trong bộ kiểm).
function taoRepo(thuMuc, cacCommit, sauCung, tuyChon = {}) {
  if (fs.existsSync(thuMuc)) {
    if (!tuyChon.ghiDe && !process.argv.includes('--lam-lai')) {
      console.log(`Thư mục ${thuMuc} đã có. Muốn dựng lại từ đầu (mất mọi thay đổi trong đó) thì chạy thêm --lam-lai.`);
      process.exit(1);
    }
    fs.rmSync(thuMuc, { recursive: true, force: true });
  }
  fs.mkdirSync(thuMuc, { recursive: true });
  git(thuMuc, ['init', '-q', '-b', 'main']);
  git(thuMuc, ['config', 'core.autocrlf', 'false']);
  cacCommit.forEach((c, i) => {
    ghiBo(thuMuc, c.tep);
    git(thuMuc, ['add', '-A']);
    git(thuMuc, ['commit', '-q', '-m', c.thongDiep], `2026-12-11T08:${String(10 + i * 5).padStart(2, '0')}:00+07:00`);
  });
  ghiBo(thuMuc, sauCung);
  if (tuyChon.inRa === false) return thuMuc;
  console.log(`Đã dựng repo ${path.basename(thuMuc)}:`);
  console.log(git(thuMuc, ['log', '--oneline']).trimEnd());
  console.log(git(thuMuc, ['status', '--short']).trimEnd() || '(git status --short không in gì)');
  return thuMuc;
}

// Commit gốc của mọi repo luyện tập: ứng dụng Todo và .gitignore.
const COMMIT_GOC = { thongDiep: THONG_DIEP_GOC, tep: { ...TODO_APP, '.gitignore': GITIGNORE } };

module.exports = { TODO_APP, GITIGNORE, THONG_DIEP_GOC, BAN_LUU, COMMIT_GOC, thay, git, ghi, ghiBo, taoRepo };
