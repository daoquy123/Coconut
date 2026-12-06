# HTTM cuối kỳ · Tái lập Coconut trên ProsQA với một RTX 4070 Ti SUPER

## 1. Nhiệm vụ của Cursor

Làm việc trong repo GitHub của nhóm sinh viên. Mục tiêu là tự triển khai, chạy và giải thích **hai dòng CoT và Coconut, cột ProsQA trong Bảng 1** của bài *Training Large Language Models to Reason in a Continuous Latent Space*. Câu hỏi nghiên cứu: trên cùng dữ liệu và cùng GPT-2 nền, Coconut thay đổi độ chính xác bao nhiêu điểm phần trăm so với CoT khi huấn luyện trên một GPU 16 GB?

**Ngay lượt đầu:** kiểm tra repo hiện có, môi trường Python/PyTorch/CUDA, GPU thực tế và dung lượng trống; đọc cấu hình ProsQA, bộ đọc dữ liệu và mã Coconut chính thức. Sau đó triển khai đường chạy nhỏ nhất từ dữ liệu → train cả hai phương pháp → lưu/nạp checkpoint → sinh đáp án → tính accuracy. Chạy các phần kiểm tra được ngay. Cuối lượt ghi lệnh đã chạy, kết quả thật, file đầu ra và lỗi còn lại. Nếu phiên Cursor chỉ có CPU, kiểm tra dữ liệu và logic trên CPU rồi cung cấp đúng lệnh chạy GPU trong README. Điền thông tin lớp, nhóm và tài khoản bằng dữ liệu thật khi sinh viên cung cấp.

**Ranh giới dự án.** Demo giữa kỳ dùng Qwen2.5-7B qua Ollama, 20 câu toán tiếng Việt, điểm Standard 15/20 và few-shot CoT 20/20. Chỉ dùng chi tiết này để giới thiệu quá trình chọn đề tài. Thí nghiệm cuối kỳ dùng GPT-2, huấn luyện có giám sát và đánh giá trên ProsQA tiếng Anh. Phạm vi cốt lõi gồm hai phương pháp, một dataset và demo dòng lệnh. Ưu tiên hoàn thiện đường chạy này trước mọi phần mở rộng.

## 2. Nguồn chuẩn và các mốc đối chiếu

- [Bài Coconut, bản dùng để đối chiếu](https://arxiv.org/html/2412.06769v3) — đọc §3 về cơ chế, §4 về ProsQA, §5 và Bảng 1 về thực nghiệm. Ghi phiên bản bài báo vào README.
- [Repo tác giả](https://github.com/facebookresearch/coconut) — đọc phần Reproducing Experiments → ProsQA. Ghi SHA của phiên bản upstream, revision của model/tokenizer, điều kiện sử dụng mã và dữ liệu. Đối chiếu trực tiếp các file ở SHA ấy trước khi đặt tên trường dữ liệu hay viết lệnh.
- [Bài CoT của Wei và cộng sự](https://arxiv.org/abs/2201.11903) — dùng để trình bày nguồn gốc CoT. Baseline cần triển khai theo thiết lập huấn luyện của bài Coconut.

| ProsQA, Bảng 1 của tác giả | Accuracy công bố | Độ dài trung bình theo cách đếm của tác giả |
|---|---:|---:|
| CoT | 77,5% ± 1,9 | 49,4 |
| Coconut | 97,0% ± 0,3 | 14,2 |

Chênh lệch gốc là **+19,5 điểm phần trăm**. Điểm đích của nhóm là một phép đo đáng tin cậy, kể cả khi chênh lệch nhỏ hoặc đảo chiều. Các ô kết quả nhóm để trống đến khi script đọc dự đoán thật. Nếu chỉ chạy một seed, báo đúng kết quả của seed đó.

## 3. Hai nhánh thực nghiệm phải hoạt động thế nào?

| Thành phần | CoT | Coconut |
|---|---|---|
| Khi huấn luyện | GPT-2 học sinh các bước giải bằng chữ rồi sinh đáp án. | Stage 0 học CoT bằng chữ. Ở stage k, thay dần k bước giải đầu bằng các bước ẩn theo bộ tạo dữ liệu của tác giả. ProsQA dùng c = 1. |
| Một bước ẩn | Không áp dụng. | Dùng hidden state ở lớp cuối của vị trí ngay trước làm input embedding kế tiếp. Giữ liên kết gradient qua các bước ẩn. Dùng vòng lặp hoặc module đã kiểm chứng từ upstream. |
| Khi đánh giá | Chỉ cấp câu hỏi và định dạng mở đầu mà mô hình cần. Sinh lời giải rồi trích đáp án cuối. | Chỉ cấp câu hỏi và tín hiệu điều khiển. Thực hiện số bước ẩn của stage cuối rồi sinh đáp án. Ghi số bước thực thi từ mã. |
| Điều kiện chung | Cùng GPT-2 pretrained, tokenizer nền, ID mẫu, cách chấm và greedy decoding. | Ghi lại token điều khiển bổ sung, cách mask loss, lịch stage và ngân sách cập nhật thực tế. |

Mốc của bài gốc: stage 0 rồi 6 stage thay thế, 5 epoch mỗi stage, tiếp tục stage cuối đến tổng 50 epoch. Learning rate tham chiếu 1e-4, batch hiệu dụng 128. Chọn checkpoint theo validation accuracy; với Coconut chỉ so các checkpoint phù hợp chế độ suy luận cuối đã định. Nếu dùng chung stage 0 cho hai nhánh, ghi checkpoint cha và tính cả chi phí stage 0 khi so sánh. Không đưa lời giải chuẩn hoặc đáp án chuẩn vào đầu vào sinh dự đoán.

**Phần sinh viên chịu trách nhiệm:** thiết kế phép so sánh, kiểm tra dữ liệu, chọn cấu hình local bằng số đo, tự tổ chức train/eval, chấm từng mẫu, phân tích lỗi và trình bày demo. Có thể tái sử dụng module tác giả để bảo toàn cơ chế. Ghi rõ file nào kế thừa nguyên bản, file nào sửa, phần nào nhóm tự viết và lý do. Giữ giấy phép, nguồn trích dẫn và đóng góp Git thực tế của từng thành viên.

## 4. Dữ liệu, tài nguyên và cách chốt cấu hình

1. **Đọc dữ liệu.** Lấy các split ProsQA chính thức ở revision đã lưu. In số mẫu, một ví dụ train đã giải mã, thống kê độ dài theo tokenizer và số bước giải. Lập manifest có split, ID hoặc hash ổn định, seed lấy mẫu và checksum. Kiểm tra mẫu trùng giữa các split, báo rõ cách xử lý nếu phát hiện. Kiểm tra giới hạn context trước khi cắt chuỗi, vì việc cắt có thể làm mất dữ kiện của bài logic.
2. **Smoke test.** Dùng vài chục mẫu train/validation riêng cho kiểm thử. Tối thiểu chạy được forward, backward, optimizer step, lưu/nạp và generate cho cả hai nhánh. Cho Coconut đi qua stage 0 và một batch của stage 6. Kiểm tra số bước ẩn, loss hữu hạn, gradient và tính độc lập của đáp án dự đoán với trường gold. Thử một câu khi bỏ hẳn trường đáp án và lời giải khỏi dữ liệu đầu vào eval. Kết quả smoke chỉ dùng kiểm tra phần mềm.
3. **Pilot trên RTX 4070 Ti SUPER 16 GB.** Bắt đầu microbatch 2, một GPU. Thử cả batch chuỗi dài và stage 6, có backward. Sau warm-up, ghi peak VRAM, mẫu/giây, thời gian validation và precision thực tế. Nếu hết VRAM, giảm xuống 1. Nếu còn dư, thử 4. Dùng gradient accumulation; ví dụ 4 × 32 = 128 mẫu cho một lần cập nhật trên một GPU. Ghi cách xử lý batch cuối. Khi chỉnh precision phải kiểm tra loss và dự đoán. Repo gốc dùng torchrun; chọn WSL2/Linux nếu stack của repo cần NCCL, kiểm tra backend thực tế trước khi sửa mã.
4. **Chốt ngân sách trước khi train chính.** Ước thời gian từng stage từ số mẫu × số epoch / tốc độ đo, cộng thời gian validation, checkpoint và baseline. Giữ dữ liệu và lịch gốc nếu kịp. Nếu cần thu nhỏ, chọn một tập con train cố định dùng chung hai nhánh. Nếu cần rút ngắn lịch nữa, vẫn đi đủ stage 0–6, ghi số epoch từng stage và dùng ngân sách train tương đương cho CoT. Giữ validation và test chính thức nếu có thể. Một seed là phương án tối thiểu; chỉ thêm seed sau khi có kết quả đầy đủ cho cả cặp.
5. **Chạy chính.** Tách thư mục theo run ID. Lưu cấu hình thực dùng, seed, SHA, phiên bản phần mềm, GPU, log loss/validation, thời gian và checkpoint. Hỗ trợ resume đúng stage, optimizer, step và epoch. Nạp lại checkpoint tốt nhất từ đĩa trước lượt test cuối. Giữ nguyên tập test khi tinh chỉnh. Kiểm tra dung lượng trước khi lưu checkpoint; giữ bản phục hồi và bản được chọn cho từng phương pháp.

## 5. Đầu ra có thể chấm lại

Tận dụng cấu trúc repo hiện có. Đường dẫn dưới đây là hợp đồng đầu ra đề xuất; nếu đổi, cập nhật lệnh và đường dẫn tương ứng trong README.

| Sản phẩm | Nội dung cần có |
|---|---|
| README.md, configs/, data/ | Hướng dẫn từ môi trường sạch, nguồn/tệp dataset, manifest và cấu hình clone được. Cấu hình smoke, pilot và main tách biệt. Ghi cách lấy đúng checkpoint demo khi checkpoint quá lớn cho Git. |
| runs/<run_id>/ | Cấu hình đã resolve, chỉ số tài nguyên, log, checkpoint được chọn và checksum. Mỗi lần chạy có tên riêng để tránh ghi đè. |
| results/predictions_<method>.jsonl | Mỗi ID test có đúng một dòng với gold, output thô, đáp án trích xuất, đúng/sai, số token văn bản sinh ra và số bước ẩn. Với lỗi generate/parse, lưu lý do và tính sai trong tổng mẫu. |
| results/summary.csv | Run ID, phương pháp, seed, số đúng/tổng, accuracy, độ dài, thời gian, peak VRAM. Script tổng hợp đọc predictions và log; có thể tính lại điểm mà không train. |
| Demo CLI | Chọn ID câu hỏi, hiện đề, dự đoán CoT, số bước ẩn và đáp án Coconut, rồi mới hiện gold. Cho phép chạy bằng checkpoint hoặc xem lại lượt chạy đã lưu; khi replay phải ghi rõ. |

**Cách chấm.** Dùng đúng quy tắc trích và so đáp án của upstream nếu có. Viết kiểm tra cho một output đúng, một output sai và một output thiếu đáp án. So ID dự đoán với manifest trước khi tính accuracy = số câu đúng / toàn bộ số câu test. Tính chênh lệch bằng điểm phần trăm. Ghi riêng token chữ và số bước ẩn; chỉ so độ dài với Bảng 1 sau khi khớp quy ước đếm. Báo độ trễ bằng số đo thời gian riêng.

**Cách phân tích.** Ghép hai file dự đoán theo ID để đếm bốn nhóm: cả hai đúng, chỉ CoT đúng, chỉ Coconut đúng, cả hai sai. Chọn 2–3 câu đại diện từ các nhóm thực sự có mẫu. Trình bày dữ kiện nào khiến bài khó, mô hình trả lời gì, mã lỗi nếu có. Số bước ẩn thể hiện phép tính đã chạy; nó không cho biết nội dung ngôn ngữ của từng bước. Khi nhiều settings cùng đổi, trình bày nguyên nhân chênh lệch dưới dạng giả thuyết.

## 6. Tiêu chí nghiệm thu trước khi viết Results

- [ ] README có lệnh cụ thể đã thử để chuẩn bị dữ liệu, smoke, train từng nhánh, resume, evaluate, tổng hợp và demo. Các đường dẫn chạy từ repo sau khi clone.
- [ ] Manifest và checksum xác nhận hai mô hình dùng cùng ID train/validation/test. Script eval chỉ cấp các trường được phép cho mô hình.
- [ ] Log stage 6 xác nhận việc truyền hidden state vào input embedding tiếp theo. Pilot đo VRAM và thời gian trên đúng GPU của nhóm.
- [ ] Mỗi phương pháp có checkpoint được chọn bằng validation và có dự đoán test đủ ID. Tính lại accuracy từ JSONL khớp bảng kết quả.
- [ ] Bảng đối chiếu có cột bài gốc, kết quả nhóm và settings khác nhau. Các lần chạy lỗi hoặc chỉ chạy thử được ghi đúng trạng thái.
- [ ] Một thành viên khác chạy được demo từ README. Mỗi người có thể giải thích mã, dữ liệu hoặc phân tích mình trực tiếp phụ trách.

## 7. Báo cáo, lịch và quy cách nộp

**IMRaD 12–15 trang, theo Word template của giảng viên.** Introduction nêu câu hỏi và phạm vi tái lập. Methods mô tả dữ liệu, hai nhánh, thiết bị, tiêu chí chọn checkpoint và cách chấm thực tế. Results trình bày bảng nhóm đo được, đối chiếu Bảng 1 và ví dụ theo ID. Discussion giải thích điểm giống/khác và giới hạn một GPU, tập con, số seed. Nếu có nhiều công thức, chỉ giữ 5–10 công thức cốt lõi trong Methods. Log dài, cấu hình đầy đủ và bảng lỗi chi tiết có thể đưa vào phụ lục tối đa 20 trang.

| Ngày dự kiến | Mốc nội bộ đề xuất |
|---|---|
| 06–07/12/2026 | Hoàn thiện manifest, smoke và pilot. Chốt phạm vi từ tốc độ đo. |
| 08–10/12 | Chạy hai nhánh, kiểm tra resume và validation; viết Introduction và Methods theo cấu hình thật. |
| 11–12/12 | Chấm test, kiểm tra bảng, viết Results/Discussion, hoàn thiện slide, thử demo và chuẩn bị bản in. |
| 13/12 | Thực hiện hai mốc bắt buộc dưới đây theo giờ Việt Nam. |

**GitHub.** Đầu README ghi tên học phần, lớp học phần, tên đề tài/bài báo, họ tên từng thành viên và GitHub ID tương ứng. Repo chứa dataset sử dụng, mã nguồn nhóm triển khai, hướng dẫn sử dụng và lịch sử đóng góp thật. Nhóm chia sẻ quyền truy cập GitHub cho giảng viên qua **ninhkhanhduy@gmail.com từ 07:00 đến 17:00 ngày 13/12/2026**. Giảng viên quy định bỏ mốc này coi như không làm bài và không được thi CK. Việc mời giảng viên và nộp bài do nhóm thực hiện.

**Nộp lúc 20:00 ngày 13/12/2026**, cửa sổ 5 phút. Chuẩn bị thư mục tên STT nhóm đúng hai chữ số chứa báo cáo bản mềm, slide và file TXT ghi link GitHub. Mã nguồn chia sẻ qua GitHub. Mang bản in khi thi; theo thông báo, bản dài hơn 15 trang đóng bì mềm, còn lại bấm góc. Buổi thi có 10 phút slide và 5 phút chung cho demo lẫn Q&A. Mỗi sinh viên trình bày phần mình đã làm.

**Định nghĩa hoàn thành:** người khác dùng README để chạy lại được, mỗi con số của nhóm lần về được dự đoán hoặc log thật, và nhóm giải thích được ít nhất một kết quả cụ thể khi đối chiếu với bài gốc.
