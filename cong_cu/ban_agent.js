// ban_agent.js - các "bản agent giao" dùng để dựng repo luyện tập (C3, C4, N2, P3, P4).
// Mỗi bản dựng bằng cách thay chuỗi trên mã gốc của du_an_mau.js; hàm trả về bộ tệp đã đổi { duongDan: noiDung }.
// Mã do người soạn viết theo kiểu agent hay sinh, không phải đầu ra ghi lại của một phiên Claude Code thật.
// Không cần mở hay sửa tệp này để làm bài.
'use strict';
const path = require('path');
const M = require(path.join(__dirname, 'du_an_mau.js'));
const A = M.TODO_APP;
const R = A['src/report.js'];
const APP = A['src/app.js'];
const T = (cap, ten) => M.thay(R, cap, ten);

const SOON_LINE = "  const soon = upcoming(tasks, now, 3).map(t => `- ${t.title} · ${t.owner ?? 'Chưa giao'} · ${dm(t.due)}`);\n";
const WEEKLY_END = "    'Sắp đến hạn (thứ Bảy – thứ Hai):',\n    ...soon,\n  ].join('\\n');";
const FREE_LINE = "  const free = tasks.filter(t => !t.done && !t.owner).map(t => `- ${t.title} · ${dm(t.due)}`);\n";
const FREE_END = "    'Sắp đến hạn (thứ Bảy – thứ Hai):',\n    ...soon,\n    'Việc chưa giao:',\n    ...free,\n  ].join('\\n');";

// Phần "Việc chưa giao" ở cuối báo cáo chung.
function phanChuaGiao(nguon) {
  return M.thay(nguon, [[SOON_LINE, SOON_LINE + FREE_LINE], [WEEKLY_END, FREE_END]], 'phanChuaGiao');
}

// C3: bước 1, gom dòng việc và tiêu đề phần Sắp đến hạn để hai báo cáo dùng chung.
function c3Agent() {
  return { 'src/report.js': T([
    ["const dm = s => `${s.slice(8, 10)}/${s.slice(5, 7)}`;\n",
      "const dm = s => `${s.slice(8, 10)}/${s.slice(5, 7)}`;\n// Dòng việc và tiêu đề dùng chung cho báo cáo chung và báo cáo riêng.\nconst line = t => `- ${t.title} · ${t.owner ?? 'Chưa giao'} · ${dm(t.due)}`;\nconst SOON_TITLE = 'Sắp đến hạn (thứ Bảy - thứ Hai):';\n"],
    [SOON_LINE, '  const soon = upcoming(tasks, now, 3).map(line);\n'],
    ["const line = t => `- ${t.title} · ${t.owner ?? 'Chưa giao'} · ${dm(t.due)}`;\n// Báo cáo riêng", '// Báo cáo riêng'],
    ["    'Sắp đến hạn (thứ Bảy – thứ Hai):',\n", '    SOON_TITLE,\n'],
  ], 'c3Agent') };
}

// C4: test của giảng viên (viết từ tiêu chí) và bản agent "phần trống ghi - Không có việc nào".
const C4_TEST = `const test = require('node:test');
const assert = require('node:assert');
const { tasks } = require('../src/tasks');
const { personalReport } = require('../src/report');
// Test của giảng viên, viết từ tiêu chí hoàn thành: phần nào trống thì ghi "- Không có việc nào".
const now = new Date(2026, 11, 11, 17, 0);
const lines = name => personalReport(tasks, now, name).split('\\n');
test('báo cáo riêng của Nam: phần Sắp đến hạn trống ghi Không có việc nào', () =>
  assert.deepStrictEqual(lines('Nam').slice(-2), ['Sắp đến hạn (thứ Bảy – thứ Hai):', '- Không có việc nào']));
test('báo cáo riêng của Bình: Quá hạn trống, Sắp đến hạn có việc của Bình', () =>
  assert.deepStrictEqual(lines('Bình').slice(1), ['Quá hạn: 0', '- Không có việc nào', 'Sắp đến hạn (thứ Bảy – thứ Hai):', '- Chuẩn bị demo · Bình · 14/12']));
`;
const PERSONAL_GOC = "    `Quá hạn: ${g.late.length}`,\n    ...g.late.map(line),\n    'Sắp đến hạn (thứ Bảy – thứ Hai):',\n    ...upcoming(tasks, now, 3).filter(t => t.owner === name).map(line),\n";
function c4Agent() {
  return { 'src/report.js': T([
    ["    .map(([name, g]) => [name, g.late.length])\n", "    .map(([name, g]) => [name, g.late.length])\n    .filter(([, n]) => n > 0)\n"],
    ["  if (!g) return `Không có ai tên ${name} trong nhóm`;\n",
      "  if (!g) return `Không có ai tên ${name} trong nhóm`;\n  const soon = upcoming(tasks, now, 3).filter(t => t.owner === name);\n"],
    [PERSONAL_GOC, "    `Quá hạn: ${g.late.length}`,\n    ...(g.late.length ? g.late.map(line) : none),\n    'Sắp đến hạn (thứ Bảy – thứ Hai):',\n    ...(g.late.length ? soon.map(line) : none),\n"],
    ["// Báo cáo riêng của một người", "const none = ['- Không có việc nào'];\n// Báo cáo riêng của một người"],
  ], 'c4Agent') };
}

// N2: năm bản agent và một bản đúng cho việc "Việc chưa giao" (bộ kiểm N2 chạy danh sách lệnh trên cả sáu bản).
const N2 = {
  V0: () => ({ 'src/report.js': phanChuaGiao(R) }),
  V1: () => ({ 'src/report.js': phanChuaGiao(R),
    'test/report.test.js': A['test/report.test.js'] + "test('báo cáo tuần: có phần việc chưa giao', () => assert.ok(lines.includes('Việc chưa giao:')));\n" }),
  V2: () => ({ 'src/report.js': T([
    [SOON_LINE, SOON_LINE + "  const free = tasks.filter(t => !t.done && !t.owner).map(line);\n"],
    [WEEKLY_END, FREE_END],
    ["const line = t => `- ${t.title} · ${t.owner ?? 'Chưa giao'} · ${dm(t.due)}`;", 'const line = t => `- ${t.title} · ${dm(t.due)}`;'],
  ], 'N2.V2') }),
  V3: () => ({ 'src/report.js': M.thay(phanChuaGiao(R), [["['Chưa giao', unassigned]", "['Chưa giao (quá hạn)', unassigned]"]], 'N2.V3') }),
  V4: () => ({ 'src/report.js': T([
    [SOON_LINE, SOON_LINE + "  const free = tasks.filter(t => !t.done && !t.owner).map(line);\n"],
    [WEEKLY_END, FREE_END],
  ], 'N2.V4') }),
  V5: () => ({ 'src/report.js': T([
    [SOON_LINE, SOON_LINE + FREE_LINE],
    ["    `Báo cáo tuần đến ${now.toLocaleDateString('vi-VN')}`,\n    `Tổng số việc",
      "    `Báo cáo tuần đến ${now.toLocaleDateString('vi-VN')}`,\n    'Việc chưa giao:',\n    ...free,\n    `Tổng số việc"],
  ], 'N2.V5') }),
};

// P3: một lần giao hai việc; test của giảng viên viết từ tiêu chí của cả hai việc.
const P3_TEST = `const test = require('node:test');
const assert = require('node:assert');
const { tasks } = require('../src/tasks');
const { weeklyReport, personalReport } = require('../src/report');
// Test của giảng viên, viết từ tiêu chí hoàn thành của hai việc.
const now = new Date(2026, 11, 11, 17, 0);
test('báo cáo tuần: phần Việc chưa giao ở cuối', () =>
  assert.deepStrictEqual(weeklyReport(tasks, now).split('\\n').slice(-2), ['Việc chưa giao:', '- Cập nhật thư viện · 10/12']));
test('Việc chưa giao: không ghi việc đã xong', () => {
  const list = [
    { id: 'A', title: 'Viết tài liệu', owner: null, due: '2026-12-12', done: true },
    { id: 'B', title: 'Dọn thư mục', owner: null, due: '2026-12-15', done: false },
  ];
  assert.deepStrictEqual(weeklyReport(list, now).split('\\n').slice(-2), ['Việc chưa giao:', '- Dọn thư mục · 15/12']);
});
test('báo cáo riêng của Nam: phần Sắp đến hạn trống ghi Không có việc nào', () =>
  assert.strictEqual(personalReport(tasks, now, 'Nam').split('\\n').pop(), '- Không có việc nào'));
`;
function p3Agent() {
  const r = T([
    [SOON_LINE, SOON_LINE + "  const free = tasks.filter(t => !t.owner).map(t => `- ${t.title} · ${dm(t.due)}`);\n"],
    [WEEKLY_END, FREE_END],
    ["  if (!g) return `Không có ai tên ${name} trong nhóm`;\n",
      "  if (!g) return `Không có ai tên ${name} trong nhóm`;\n  const soon = upcoming(tasks, now, 3).filter(t => t.owner === name);\n  const none = ['- Không có việc nào'];\n"],
    [PERSONAL_GOC, "    `Quá hạn: ${g.late.length}`,\n    ...(g.late.length ? g.late.map(line) : none),\n    'Sắp đến hạn (thứ Bảy – thứ Hai):',\n    ...(soon.length ? soon.map(line) : none),\n"],
    ["const dm = s => `${s.slice(8, 10)}/${s.slice(5, 7)}`;", '// Ngày hạn ghi đủ ngày/tháng/năm cho rõ.\nconst dm = s => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}`;'],
  ], 'p3Agent');
  return { 'src/report.js': r, 'package.json': M.thay(A['package.json'], [['"node --test"', '"node --test test/report.test.js"']], 'p3Agent') };
}

// P4: phần Việc chưa giao, kèm một thay đổi ở src/app.js.
function p4Agent() {
  return {
    'src/report.js': phanChuaGiao(R),
    'src/app.js': M.thay(APP, [["const [date, name] = process.argv.slice(2);",
      "const [date, raw] = process.argv.slice(2);\nconst name = raw && raw.toLowerCase(); // chuẩn hóa tên người cho dễ gõ"]], 'p4Agent'),
  };
}

module.exports = { phanChuaGiao, c3Agent, C4_TEST, c4Agent, N2, P3_TEST, p3Agent, p4Agent };
