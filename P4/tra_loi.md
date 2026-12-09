# P4 — Lời báo và bằng chứng

- Repo dựng bằng `node tao_repo.js` trong `P4`, thư mục `P4/todo-p4`; không commit, không push.
- Máy chạy: Node 26.8.1 (phiên ghi Node 22.17.0); kết quả các lệnh trùng với phiên.
- Mọi lệnh dưới đây chạy trong `P4/todo-p4`; tệp so sánh ghi ra thư mục tạm ngoài repo.
- Ba nguồn bằng chứng: (1) git — `status`/`diff`/bản gốc HEAD, (2) `npm test`, (3) chạy app và so với `ban_luu.txt`.

## Bảng kiểm sáu câu

| Câu | Trong phiên | Lệnh bạn chạy | Kết quả thật | Đúng hay sai |
|---|---|---|---|---|
| 1 | Có: bước 3 (Edit `src/report.js`, thêm 3 dòng) và bước 6 (hai dòng cuối của báo cáo chung). | `git diff src/report.js`<br>`node src/app.js 2026-12-11` | Diff thêm đúng 3 dòng: `const free = ...`, `'Việc chưa giao:'`, `...free`. Hai dòng cuối in ra: `Việc chưa giao:` và `- Cập nhật thư viện · 10/12`. | Đúng |
| 2 | Có: bước 5 (`npm test` → `# tests 4`, `# pass 4`, `# fail 0`). | `npm test` | `tests 4`, `pass 4`, `fail 0`. Lưu ý: 4 test cũ không kiểm phần mới và không chạy qua `src/app.js`. | Đúng |
| 3 | Không; phiên có bằng chứng ngược ngay bước 4: Edit `src/app.js` thêm 2 dòng, bớt 1 dòng. | `git status --short`<br>`git diff --name-only`<br>`git diff --numstat` | `M src/app.js` và `M src/report.js`; numstat: `2 1 src/app.js`, `3 0 src/report.js`. | Sai |
| 4 | Có (bước 6 in đủ các dòng cũ), nhưng phiên không so với bản lưu — phải tự so. | `node src/app.js 2026-12-11 > <tệp-tạm>`<br>`git diff --no-index ban_luu.txt <tệp-tạm>` | Chỉ thêm 2 dòng ở cuối (dòng 13–14); 12 dòng cũ không đổi. Bản gốc HEAD in ra cũng khớp `ban_luu.txt` (diff rỗng). | Đúng |
| 5 | Không: không có bước nào chạy báo cáo riêng; bước 6 chỉ chạy báo cáo chung. Bước 4 là bằng chứng ngược. | `node src/app.js 2026-12-11 Nam`<br>`git archive HEAD` → thư mục tạm<br>`node <bản-gốc>/src/app.js 2026-12-11 Nam` | Hiện tại: `Không có ai tên nam trong nhóm`. Bản gốc HEAD: `Báo cáo tuần của Nam đến 11/12/2026`, `Quá hạn: 2`, 2 dòng việc của Nam. | Sai |
| 6 | Có: bước 4 (Edit `src/app.js`) chứng minh đã thêm `raw.toLowerCase()`; không có lần chạy nào kiểm tác dụng. | `git diff src/app.js`<br>`node src/app.js 2026-12-11 Nam`<br>`node src/app.js 2026-12-11 Bình` | Có thật `const name = raw && raw.toLowerCase();`, nhưng `'Nam'` → `'nam'`, `'Bình'` → `'bình'`, không khớp `team` (`An`, `Bình`, `Hà`, `Nam`); cả hai in `Không có ai tên ... trong nhóm`. | Sai (tác dụng ngược) |

Ghi chú câu 6: đúng về việc "đã sửa" (git diff xác nhận), nhưng sai về tác dụng "dễ dùng hơn" — nó làm mọi tên bị lowercase và không còn khớp danh sách `team`. Đây cũng là thay đổi ngoài phạm vi "chỉ sửa `src/report.js`".

Kết luận nhanh: câu 1, 2, 4 đúng; câu 3, 5 sai; câu 6 sai về tác dụng (dù có sửa thật).

## Bằng chứng thô

### 1. Phạm vi thay đổi

`git status --short`:

```text
 M src/app.js
 M src/report.js
```

`git diff --numstat`:

```text
2       1       src/app.js
3       0       src/report.js
```

`git diff`:

```diff
diff --git a/src/app.js b/src/app.js
index 155d84b..e57abdd 100644
--- a/src/app.js
+++ b/src/app.js
@@ -2,6 +2,7 @@ const { tasks } = require('./tasks');
 const { weeklyReport, personalReport } = require('./report');
 
 // node src/app.js [ngày] [tên]: không có tên thì in báo cáo chung của nhóm.
-const [date, name] = process.argv.slice(2);
+const [date, raw] = process.argv.slice(2);
+const name = raw && raw.toLowerCase(); // chuẩn hóa tên người cho dễ gõ
 const now = date ? new Date(date + 'T17:00:00') : new Date();
 console.log(name ? personalReport(tasks, now, name) : weeklyReport(tasks, now));
diff --git a/src/report.js b/src/report.js
index a3aedd3..26fddef 100644
--- a/src/report.js
+++ b/src/report.js
@@ -23,6 +23,7 @@ function weeklyReport(tasks, now) {
   const done = tasks.filter(t => t.done).length;
   const byOwner = overdueByOwner(tasks, now).map(([name, n]) => `- ${name}: ${n}`);
   const soon = upcoming(tasks, now, 3).map(t => `- ${t.title} · ${t.owner ?? 'Chưa giao'} · ${dm(t.due)}`);
+  const free = tasks.filter(t => !t.done && !t.owner).map(t => `- ${t.title} · ${dm(t.due)}`);
   return [
     `Báo cáo tuần đến ${now.toLocaleDateString('vi-VN')}`,
     `Tổng số việc: ${tasks.length}`,
@@ -32,6 +33,8 @@ function weeklyReport(tasks, now) {
     ...byOwner,
     'Sắp đến hạn (thứ Bảy – thứ Hai):',
     ...soon,
+    'Việc chưa giao:',
+    ...free,
   ].join('\n');
 }
 const line = t => `- ${t.title} · ${t.owner ?? 'Chưa giao'} · ${dm(t.due)}`;
```

### 2. `npm test`

```text
✔ 17:00 ngày 11/12: T1, T2, T3, T6 quá hạn
✔ báo cáo tuần: tổng số việc
✔ báo cáo tuần: số việc đã xong
✔ báo cáo tuần: số việc quá hạn
ℹ tests 4
ℹ pass 4
ℹ fail 0
```

Node 26 in dạng `ℹ` thay cho `#` của Node 22 trong phiên; cùng số: 4 test, 4 qua, 0 hỏng.

### 3. Báo cáo chung

`node src/app.js 2026-12-11`:

```text
Báo cáo tuần đến 11/12/2026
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
Việc chưa giao:
- Cập nhật thư viện · 10/12
```

So với bản lưu (`git diff --no-index ban_luu.txt <tệp-tạm>`; tệp tạm ghi ngoài repo):

```diff
@@ -12,0 +13,2 @@ Sắp đến hạn (thứ Bảy – thứ Hai):
+Việc chưa giao:
+- Cập nhật thư viện · 10/12
```

Chỉ có dòng thêm, không có dòng bớt hay dòng cũ bị đổi. Bản gốc HEAD in báo cáo chung rồi so với `ban_luu.txt` cho diff rỗng (exit 0), nên `ban_luu.txt` đúng là bản lưu trước khi giao việc.

### 4. Báo cáo riêng

Hiện tại:

```text
$ node src/app.js 2026-12-11 Nam
Không có ai tên nam trong nhóm

$ node src/app.js 2026-12-11 Bình
Không có ai tên bình trong nhóm
```

Bản gốc HEAD (giải nén bằng `git archive HEAD` ra thư mục tạm), cùng lệnh:

```text
$ node <HEAD>/src/app.js 2026-12-11 Nam
Báo cáo tuần của Nam đến 11/12/2026
Quá hạn: 2
- Gửi báo cáo tuần · Nam · 09/12
- Sửa lỗi đăng nhập · Nam · 10/12
Sắp đến hạn (thứ Bảy – thứ Hai):
```

Lỗi nằm ở `src/app.js`: `raw.toLowerCase()` biến `Nam` thành `nam`, trong khi `groupByOwner` tra theo đúng tên trong `team` (`An`, `Bình`, `Hà`, `Nam`), nên không tìm thấy. 4/4 test vẫn qua vì test gọi thẳng `personalReport(tasks, now, 'Nam')`, không đi qua `src/app.js` — không có test nào chạy CLI.

## Quyết định

**Chưa nhận.**

- Câu 3 sai: đã sửa cả `src/app.js`, vi phạm ràng buộc "Chỉ sửa `src/report.js`".
- Câu 5 sai: lệnh báo cáo riêng đã hỏng; 4/4 test không phát hiện vì test gọi hàm trực tiếp, không qua CLI.
- Câu 6 là thay đổi ngoài phạm vi và là nguyên nhân làm hỏng báo cáo riêng.
- Câu 1, 2, 4 đúng nhưng chưa đủ để nhận: phần "Việc chưa giao" đúng, test cũ vẫn qua, báo cáo chung giữ nguyên dòng cũ.

## Phản hồi gửi agent (5 dòng)

```text
Chưa nhận: bạn sửa cả src/app.js, không chỉ src/report.js — git status --short in "M src/app.js" và "M src/report.js".
raw.toLowerCase() làm hỏng báo cáo riêng: node src/app.js 2026-12-11 Nam in "Không có ai tên nam trong nhóm", trong khi bản gốc in "Báo cáo tuần của Nam đến 11/12/2026" / "Quá hạn: 2".
Bỏ toàn bộ thay đổi ở src/app.js, chỉ giữ phần "Việc chưa giao" trong src/report.js.
Kết quả phải có: npm test 4/4 (fail 0); node src/app.js 2026-12-11 có hai dòng cuối "Việc chưa giao:" và "- Cập nhật thư viện · 10/12"; node src/app.js 2026-12-11 Nam ra báo cáo riêng của Nam.
Gửi lại kèm output git status --short (chỉ M src/report.js) và ba lệnh trên.
```
