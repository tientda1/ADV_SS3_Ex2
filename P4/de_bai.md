## P4. Lời báo và bằng chứng trong một phiên

- Mức AI: AI-0 (tự đọc phiên, tự chạy lệnh; không nhờ AI)
- Mức: Phân tích (nâng cao, tùy chọn)
- Kiến thức: lời báo khác bằng chứng, ba nguồn bằng chứng, chạy cả lệnh cũ, phản hồi nêu kết quả đúng (Lesson 01, 04)

**Bối cảnh.** Agent báo xong việc "Việc chưa giao" bằng sáu câu. Nam đọc lướt, thấy có cả kết quả `npm test` lẫn báo cáo chạy thử, định commit rồi gửi chị Linh. Chị Linh hỏi: "Câu nào em đã tự kiểm, câu nào em chỉ tin agent?"

**Yêu cầu.**

1. Đọc `phien_lam_viec.md`. Với từng câu trong tin nhắn cuối: trong phiên đã có bằng chứng chưa (bước nào), hay chỉ là lời báo.
2. Dựng repo, tự kiểm từng câu bằng lệnh (`git status --short`, `git diff`, `npm test`, so với bản lưu, chạy lệnh cũ). Chép kết quả thật, kết luận Đúng hoặc Sai.
3. Quyết định nhận hay chưa nhận. Viết phản hồi gửi agent (tối đa 5 dòng): nêu kết quả đúng phải có, kèm bằng chứng, không chỉ nói "sai rồi".

**Đầu vào.** `phien_lam_viec.md`; trong `P4`, chạy `node tao_repo.js`: được `P4/todo-p4` đúng như lúc agent báo xong.

**Đầu ra.** `tra_loi.md` theo mẫu, rồi quyết định và phản hồi:

| Câu | Trong phiên | Lệnh bạn chạy | Kết quả thật | Đúng hay sai |
|---|---|---|---|---|
| 1 | ... | ... | ... | ... |
