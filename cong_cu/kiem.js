// kiem.js - công cụ tự kiểm dùng chung cho bài tập về nhà AIDD Session 03.
// Chỉ dùng thư viện có sẵn của Node (bản 18 trở lên). Mỗi bài có một tệp kiem_tra.js ngắn
// gọi các hàm ở đây; sinh viên chạy trong thư mục của bài:  node kiem_tra.js
//
// Công cụ chỉ kiểm những điều đã viết thành mục kiểm. Nó không đọc được lý do bạn ghi trong
// tra_loi.md và không thay việc đọc diff: giảng viên chấm phần đó theo tiêu chí của bài.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const MOC_NEN = '// ===== Mã nền (có sẵn, KHÔNG sửa) =====';
const HET_NEN = '// ===== HẾT MÃ NỀN =====';

function chuanDong(chu) {
  return String(chu).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
}

function bam(chu) {
  return crypto.createHash('sha256').update(chuanDong(chu)).digest('hex').slice(0, 16);
}

// Một lần kiểm: gom các mục "Đạt" / "Chưa đạt", in kết luận, trả mã thoát.
function taoBaiKiem(tenBai, moTa) {
  const muc = [];
  if (process.stdout.setEncoding) process.stdout.setEncoding('utf8');
  console.log(`Bài ${tenBai} - ${moTa}`);
  return {
    muc(ten, dat, chiTiet) {
      muc.push({ ten, dat: Boolean(dat) });
      const dau = dat ? '  Đạt      ' : '  Chưa đạt ';
      console.log(dau + ten + (!dat && chiTiet ? `\n             ${String(chiTiet).split('\n').join('\n             ')}` : ''));
      return Boolean(dat);
    },
    luuY(chu) {
      console.log('  Lưu ý    ' + chu);
    },
    ketLuan() {
      const dat = muc.filter(m => m.dat).length;
      console.log(`Kết quả: ${dat}/${muc.length} mục đạt`);
      if (dat === muc.length) {
        console.log('Mọi mục đã đạt. Nhớ hoàn thành phần trả lời bằng chữ nếu đề yêu cầu.');
      }
      process.exitCode = dat === muc.length ? 0 : 1;
      return dat === muc.length;
    },
  };
}

function dungLai(chu) {
  console.log(chu);
  process.exit(2);
}

// Đường dẫn bài làm: tham số dòng lệnh nếu có, không thì tệp hoặc thư mục mặc định của bài.
function tepBaiLam(thuMucBai, macDinh) {
  const thamSo = process.argv[2];
  const tep = thamSo ? path.resolve(thamSo) : path.join(thuMucBai, macDinh);
  if (!fs.existsSync(tep)) dungLai(`Không thấy ${tep}. Chạy lệnh trong thư mục của bài, hoặc ghi đường dẫn sau lệnh.`);
  return tep;
}

// Đọc tệp văn bản: bỏ BOM, đổi CRLF thành LF; tệp UTF-16 (PowerShell 5.1 ghi bằng dấu >) cũng đọc được.
function docTep(tep) {
  const b = fs.readFileSync(tep);
  if (b[0] === 0xff && b[1] === 0xfe) return chuanDong(b.slice(2).toString('utf16le'));
  return chuanDong(b.toString('utf8'));
}

function laUTF16(tep) {
  const b = fs.readFileSync(tep);
  return b[0] === 0xff && b[1] === 0xfe;
}

// Tách phần mã nền và phần bài làm theo hai dòng mốc.
function tachMaNen(nguon) {
  const a = nguon.indexOf(MOC_NEN);
  const b = nguon.indexOf(HET_NEN);
  if (a < 0 || b < a) return { coMoc: false, nen: '', baiLam: nguon };
  return { coMoc: true, nen: nguon.slice(a, b + HET_NEN.length), baiLam: nguon.slice(b + HET_NEN.length) };
}

function kiemMaNen(k, nguon, bamMong) {
  const t = tachMaNen(nguon);
  return k.muc('Mã nền còn nguyên', t.coMoc && bam(t.nen) === bamMong,
    t.coMoc ? 'Phần giữa hai dòng mốc "Mã nền" đã bị sửa. Lấy lại từ tệp khởi đầu.' : 'Không thấy hai dòng mốc "Mã nền".');
}

// Bỏ chú thích để quét mã (không bắt nhầm chữ trong chú thích).
function boChuThich(ma) {
  return ma.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
}

// Nạp tệp bài làm như một module; trả { mod, loi }.
function napModule(tep) {
  try {
    delete require.cache[require.resolve(tep)];
    return { mod: require(tep), loi: null };
  } catch (e) {
    return { mod: null, loi: e };
  }
}

// Gọi hàm, bắt lỗi; trả { kq, loi }.
function goi(ham, ...thamSo) {
  try {
    return { kq: ham(...thamSo), loi: null };
  } catch (e) {
    return { kq: undefined, loi: e };
  }
}

function sao(du) {
  return JSON.parse(JSON.stringify(du));
}

function tenLoi(e) {
  return `${e && e.name}: ${e && e.message}`;
}

// Chạy một lệnh (git, npm, node) trong thư mục cho trước. Biến TZ của máy được giữ nguyên.
function chay(lenh, thuMuc) {
  const r = spawnSync(lenh, { cwd: thuMuc, shell: true, encoding: 'utf8', timeout: 120000,
    env: { ...process.env, GIT_PAGER: 'cat', LC_ALL: 'C.UTF-8', NO_COLOR: '1', FORCE_COLOR: '0' } });
  return { ma: r.status, ra: chuanDong((r.stdout || '') + (r.stderr || '')), out: chuanDong(r.stdout || '') };
}

// Chạy ứng dụng: node src/app.js <thamSo...>; trả { ma, out, ra }.
function chayApp(thuMuc, thamSo) {
  const r = spawnSync(process.execPath, [path.join('src', 'app.js'), ...thamSo], { cwd: thuMuc, encoding: 'utf8', timeout: 30000 });
  return { ma: r.status, out: chuanDong(r.stdout || ''), ra: chuanDong((r.stdout || '') + (r.stderr || '')) };
}

// Đọc ba con số tests, pass, fail từ đầu ra của node --test (dạng TAP "# tests 4" hoặc dạng spec "ℹ tests 4").
function demTest(ra) {
  const so = ten => {
    const m = ra.match(new RegExp(`^\\s*(?:#|ℹ)\\s*${ten}\\s+(\\d+)`, 'm'));
    return m ? Number(m[1]) : null;
  };
  return { tests: so('tests'), pass: so('pass'), fail: so('fail') };
}

function chayTest(thuMuc) {
  const r = chay('npm test', thuMuc);
  return { ...demTest(r.ra), ma: r.ma, ra: r.ra };
}

function laRepo(thuMuc) {
  return fs.existsSync(thuMuc) && chay('git rev-parse --is-inside-work-tree', thuMuc).out.trim() === 'true'
    && path.resolve(chay('git rev-parse --show-toplevel', thuMuc).out.trim()).toLowerCase() === path.resolve(thuMuc).toLowerCase();
}

// Danh sách commit từ cũ đến mới: [{ sha, msg }].
function cacCommit(repo) {
  const r = chay('git log --reverse --format=%H%x09%s', repo);
  if (r.ma !== 0) return [];
  return r.out.trim().split('\n').filter(Boolean).map(d => { const [sha, ...m] = d.split('\t'); return { sha, msg: m.join('\t') }; });
}

// Tệp đổi giữa hai commit (hoặc giữa commit và thư mục làm việc khi b rỗng).
function tepDoi(repo, a, b) {
  return chay(`git diff --name-only ${a} ${b || ''}`, repo).out.trim().split('\n').filter(Boolean).sort();
}

// Số dòng thêm + bớt giữa hai commit, bỏ qua khác biệt CRLF.
function soDongDoi(repo, a, b, duongDan) {
  const r = chay(`git diff --numstat --ignore-cr-at-eol ${a} ${b} ${duongDan ? '-- ' + duongDan : ''}`, repo).out.trim();
  return r.split('\n').filter(Boolean).reduce((s, d) => s + d.split('\t').slice(0, 2).reduce((x, y) => x + (Number(y) || 0), 0), 0);
}

// Nội dung một tệp ở một commit (null nếu không có).
function tepOCommit(repo, sha, tep) {
  const r = spawnSync('git', ['show', `${sha}:${tep}`], { cwd: repo, encoding: 'buffer' });
  return r.status === 0 ? chuanDong(r.stdout.toString('utf8')) : null;
}

// Dựng lại toàn bộ tệp của một commit vào thư mục tạm để chạy thử (không đụng vào repo).
function dungCommit(repo, sha) {
  const dich = fs.mkdtempSync(path.join(os.tmpdir(), 'aidd-s03-commit-'));
  const ds = spawnSync('git', ['ls-tree', '-r', '-z', '--name-only', sha], { cwd: repo, encoding: 'utf8' }).stdout.split('\0').filter(Boolean);
  for (const tep of ds) {
    const r = spawnSync('git', ['show', `${sha}:${tep}`], { cwd: repo, encoding: 'buffer', maxBuffer: 1 << 26 });
    const p = path.join(dich, tep);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, r.stdout);
  }
  return dich;
}

function xoa(thuMuc) {
  try { fs.rmSync(thuMuc, { recursive: true, force: true }); } catch (e) { /* bỏ qua */ }
}

// Tách tệp Markdown theo tiêu đề cấp 2 (## Tên): { 'Tên': 'nội dung' }.
function tachMuc(md) {
  const ra = {};
  const thuTu = [];
  let hienTai = null;
  for (const d of chuanDong(md).split('\n')) {
    const m = d.match(/^##\s+(.+?)\s*$/);
    if (m) { hienTai = m[1]; thuTu.push(hienTai); ra[hienTai] = ''; } else if (hienTai) ra[hienTai] += d + '\n';
  }
  return { muc: ra, thuTu };
}

// Đọc các hàng của bảng Markdown (bỏ hàng tiêu đề và hàng ---): mảng các mảng ô.
function hangBang(md) {
  const dong = chuanDong(md).split('\n').filter(d => /^\s*\|/.test(d));
  // Dấu | trong một ô viết là \| (ví dụ lệnh có ống dẫn).
  const hang = dong.filter(d => !/^\s*\|\s*:?-{2,}/.test(d)).map(d => d.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '')
    .split(/(?<!\\)\|/).map(o => o.trim().replace(/\\\|/g, '|')));
  return hang.slice(1);
}

function thutLe(chu) {
  return String(chu).split('\n').map(d => '  ' + d).join('\n');
}

// So hai đoạn văn bản theo từng dòng; trả mô tả ngắn dòng khác đầu tiên (hoặc '' nếu giống hệt).
function khacDauTien(mong, thuc) {
  const a = chuanDong(mong).replace(/\n+$/, '').split('\n');
  const b = chuanDong(thuc).replace(/\n+$/, '').split('\n');
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) return `dòng ${i + 1}: mong đợi ${a[i] === undefined ? '(không có dòng)' : JSON.stringify(a[i])}, thực tế ${b[i] === undefined ? '(không có dòng)' : JSON.stringify(b[i])}`;
  }
  return '';
}

module.exports = {
  MOC_NEN, HET_NEN, bam, chuanDong, taoBaiKiem, dungLai, tepBaiLam, docTep, laUTF16, tachMaNen, kiemMaNen, boChuThich,
  napModule, goi, sao, tenLoi, chay, chayApp, demTest, chayTest, laRepo, cacCommit, tepDoi, soDongDoi, tepOCommit,
  dungCommit, xoa, tachMuc, hangBang, thutLe, khacDauTien,
};
