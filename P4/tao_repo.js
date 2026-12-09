// Bài P4 - dựng repo todo-p4 đúng như lúc agent báo xong (chạy một lần, trong thư mục P4):  node tao_repo.js
// Dựng lại từ đầu:  node tao_repo.js --lam-lai
'use strict';
const path = require('path');
const M = require(path.join(__dirname, '..', 'cong_cu', 'du_an_mau.js'));
const B = require(path.join(__dirname, '..', 'cong_cu', 'ban_agent.js'));

M.taoRepo(path.join(__dirname, 'todo-p4'), [M.COMMIT_GOC], {
  // Nam lưu báo cáo chung trước khi giao việc (git bỏ qua tệp này)
  'ban_luu.txt': M.BAN_LUU,
  // Thay đổi của agent, chưa commit
  ...B.p4Agent(),
});
