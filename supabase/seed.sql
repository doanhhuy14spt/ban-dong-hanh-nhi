-- ============================================================================
-- BẠN ĐỒNG HÀNH NHÍ AI – DỮ LIỆU GỐC NẠP SẴN (supabase/seed.sql)
-- Nạp 25 câu hỏi sàng lọc chuẩn hóa tiếng Việt chia 5 nhóm kỹ năng (5 - 10 tuổi)
-- Hướng dẫn: Chạy tệp này sau khi đã chạy thành công supabase/schema.sql.
-- ============================================================================

insert into public.screening_questions (id, domain, title, question_text, daily_example, display_order)
values
  -- NHÓM 1: GIAO TIẾP XÃ HỘI VÀ HỘI THOẠI HAI CHIỀU (pragmatic_comm)
  (1, 'pragmatic_comm', 'Hội thoại qua lại',
   'Trẻ có gặp khó khăn khi duy trì một cuộc trò chuyện qua lại từ 3 đến 4 câu liên tiếp với người khác (ví dụ: trẻ chỉ trả lời rất ngắn gọn câu hỏi hoặc chỉ nói một chiều về chủ đề riêng của mình) không?',
   'Khi bố mẹ hỏi "Hôm nay ở lớp con có gì vui không?", bé chỉ đáp "Có ạ" rồi quay đi hoặc lập tức kể tên các loài khủng long mà không trò chuyện tiếp cùng bố mẹ.', 1),
  (2, 'pragmatic_comm', 'Hiểu nghĩa đen của lời nói',
   'Trẻ có xu hướng hiểu mọi câu nói theo đúng nghĩa đen từng chữ và bối rối trước những câu nói đùa nhẹ nhàng hoặc cách nói ví von quen thuộc không?',
   'Khi người lớn nói đùa "Mưa to thế này chắc trôi cả sân rồi!", bé lo lắng chạy ra cửa kiểm tra xem sân nhà có bị trôi đi thật không.', 2),
  (3, 'pragmatic_comm', 'Giọng điệu và âm lượng giao tiếp',
   'Khi nói chuyện, giọng của trẻ có âm điệu đều đều ít biểu cảm lên xuống, giống giọng nhân vật hoạt hình, hoặc nói quá to giữa không gian yên tĩnh mà không tự điều chỉnh được không?',
   'Bé nói rất to vang cả phòng chờ yên tĩnh dù mẹ đang ngồi ngay sát bên cạnh.', 3),
  (4, 'pragmatic_comm', 'Phối hợp cử chỉ với lời nói',
   'Khi kể lại một chuyện hào hứng, trẻ có ít kết hợp ánh mắt, biểu cảm khuôn mặt và điệu bộ tay chân để minh họa cho lời nói của mình không?',
   'Khi tả một quả bóng khổng lồ, bé chỉ nói bằng lời chứ hiếm khi vừa dang rộng hai tay minh họa vừa nhìn vào mắt người nghe.', 4),
  (5, 'pragmatic_comm', 'Khởi xướng giao tiếp để chia sẻ niềm vui',
   'Trẻ có ít khi chủ động khoe hoặc chỉ cho bố mẹ xem một điều thú vị vừa bắt gặp chỉ để cùng vui (mà chủ yếu chỉ gọi người lớn khi cần nhờ giúp đỡ) không?',
   'Nhìn thấy cầu vồng đẹp ngoài cửa sổ, bé tự đứng ngắm một mình thay vì gọi "Mẹ ơi ra xem cầu vồng đẹp quá này!".', 5),

  -- NHÓM 2: TƯƠNG TÁC XÃ HỘI VÀ KẾT BẠN CÙNG TRANG LỨA (peer_interaction)
  (6, 'peer_interaction', 'Bắt chuyện và xin nhập cuộc chơi',
   'Ở sân trường hoặc khu vui chơi, trẻ có lúng túng không biết cách xin tham gia cùng nhóm bạn đang chơi (như đứng nhìn từ xa, đi vòng quanh hoặc tự ý cầm luôn đồ chơi của bạn) không?',
   'Thấy các bạn đang chơi lắp ghép vui vẻ, bé muốn chơi cùng nhưng chưa biết nói "Cho tớ chơi chung với", mà cầm luôn khối hình trên tay bạn.', 6),
  (7, 'peer_interaction', 'Duy trì tình bạn thân thiết',
   'So với các bạn cùng độ tuổi từ 5 đến 10 tuổi, trẻ có gặp khó khăn trong việc kết thân và duy trì được ít nhất 1 đến 2 người bạn chơi hợp nhau lâu dài không?',
   'Giờ ra chơi bé thường ngồi một mình ở góc lớp hoặc thích trò chuyện với thầy cô, bảo vệ hơn là chơi cùng các bạn bằng tuổi.', 7),
  (8, 'peer_interaction', 'Chơi tưởng tượng và nhập vai linh hoạt',
   'Khi chơi chung với bạn, trẻ có gặp khó khăn với các trò đóng vai tưởng tượng (đóng vai bác sĩ, cửa hàng, gia đình) hoặc luôn yêu cầu bạn phải làm đúng y hệt kịch bản cố định do trẻ đặt ra không?',
   'Khi chơi đoàn tàu hỏa, bé chỉ tập trung xếp các toa thẳng hàng tắp chứ không hứng thú đóng vai người lái tàu đón hành khách cùng bạn.', 8),
  (9, 'peer_interaction', 'Nhận biết quy tắc xã hội ngầm',
   'Trẻ có vô tình nói ra những nhận xét quá thẳng thắn làm người đối diện ngượng ngùng, hoặc đứng quá sát người lạ vì chưa ước lượng được khoảng cách giao tiếp phù hợp không?',
   'Gặp bác hàng xóm mới sang chơi, bé chỉ tay và nói rất to về một khuyết điểm ngoại hình của bác mà không biết điều đó làm bác buồn.', 9),
  (10, 'peer_interaction', 'Hợp tác và luân phiên chờ đến lượt',
   'Trong các trò chơi tập thể (đá bóng, cờ cá ngựa, xếp hàng cầu trượt), trẻ có rất khó chờ đến lượt mình hoặc dễ bỏ cuộc ngay nếu không được đi đầu tiên không?',
   'Khi cả tổ xếp hàng rửa tay ở lớp, bé bồn chồn chen lên đứng đầu hàng vì nghĩ mình bắt buộc phải đứng ở vị trí số một.', 10),

  -- NHÓM 3: NHẬN DIỆN CẢM XÚC VÀ THUYẾT TÂM TRÍ (emotion_tom)
  (11, 'emotion_tom', 'Đọc biểu cảm khuôn mặt và ánh mắt',
   'Trẻ có chậm nhận ra người đối diện đang buồn, đang mệt hay đang không hài lòng qua nét mặt (trừ khi người đó khóc hoặc nói thẳng bằng lời) không?',
   'Mẹ đang nhíu mày mệt mỏi nằm nghỉ trên ghế, nhưng bé vẫn liên tục kéo tay mẹ hỏi chuyện mà chưa nhận ra mẹ cần được nghỉ ngơi.', 11),
  (12, 'emotion_tom', 'Đặt mình vào góc nhìn của người nghe',
   'Trẻ có thường mặc định rằng điều gì mình biết thì người khác cũng đã biết sẵn rồi, nên khi kể chuyện thường bỏ qua bối cảnh đầu đuôi khiến người nghe khó hiểu không?',
   'Vừa đi học về, bé nói ngay "Hôm nay bạn Nam làm gãy cái đấy ở góc kia rồi!" mà không giải thích bạn Nam làm gãy đồ vật gì và ở đâu.', 12),
  (13, 'emotion_tom', 'Phản hồi đồng cảm khi bạn gặp chuyện buồn',
   'Khi thấy bạn cùng lớp bị ngã đau hoặc làm rơi hộp bút, trẻ có phản ứng bối rối đứng nhìn, thờ ơ hoặc cười không đúng lúc thay vì hỏi thăm, giúp đỡ bạn không?',
   'Bạn ngồi cạnh bị xước tay rơm rớm nước mắt, bé chỉ nhìn chăm chú vào miếng băng cá nhân chứ chưa biết hỏi "Cậu có đau lắm không?".', 13),
  (14, 'emotion_tom', 'Phân biệt hành động vô tình và cố ý',
   'Trẻ có khó phân biệt giữa việc bạn "vô tình chạm trúng mình" với việc bạn "cố tình trêu chọc mình", dẫn đến dễ phản ứng gay gắt quá mức trong những va chạm nhỏ không?',
   'Sân trường giờ ra chơi đông đúc, một bạn chạy qua vô tình quệt nhẹ làm rơi hộp màu của bé, bé lập tức nổi giận vì nghĩ bạn cố tình phá đồ của mình.', 14),
  (15, 'emotion_tom', 'Gọi tên cảm xúc của chính bản thân',
   'Khi đang hồi hộp, thất vọng hoặc lo lắng, trẻ có khó diễn đạt bằng lời nói ("Con đang thấy lo quá") mà thường bộc lộ ngay thành hành động la hét, bịt tai hoặc thu mình lại không?',
   'Trước buổi biểu diễn ở trường, bé không nói được là mình đang hồi hộp mà cứ đi lại liên tục và cáu gắt khi bố mẹ hỏi han.', 15),

  -- NHÓM 4: TÍNH LINH HOẠT NHẬN THỨC VÀ HÀNH VI LẶP LẠI (cognitive_flexibility)
  (16, 'cognitive_flexibility', 'Phản ứng khi thay đổi lịch trình bất ngờ',
   'Trẻ có trở nên căng thẳng, lo âu mạnh hoặc khóc giận dữ khi thói quen hàng ngày bị thay đổi đột xuất (như đi học đường khác do tắc đường, đổi chỗ ngồi trong lớp, trời mưa hoãn đi công viên) không?',
   'Mọi ngày bố chở đi học qua con đường quen thuộc, hôm nay đường rào chắn phải rẽ lối khác khiến bé khóc nức nở đòi quay lại đúng đường cũ.', 16),
  (17, 'cognitive_flexibility', 'Đam mê đặc biệt sâu sắc với một vài chủ đề hẹp',
   'Trẻ có một sở thích mãnh liệt đến mức ghi nhớ từng chi tiết nhỏ (như biển số xe, lịch trình tàu chạy, tên khoa học khủng long, bản đồ, quạt trần) và muốn nhắc đến chủ đề đó suốt ngày không?',
   'Bé thuộc lòng hàng chục mẫu đầu máy xe lửa và vẽ đi vẽ lại đúng một kiểu đường ray trên mọi quyển vở nháp.', 17),
  (18, 'cognitive_flexibility', 'Chuyển tiếp giữa các hoạt động',
   'Trẻ có rất khó dừng việc đang làm dở để chuyển sang hoạt động tiếp theo (như dừng xếp hình để đi ăn tối, cất vở vẽ để chuyển sang giờ học Toán) dù đã được báo trước không?',
   'Cô giáo báo hết giờ tô màu để chuyển sang giờ đọc truyện, cả lớp đã cất bút nhưng bé nhất quyết phải tô kín hết góc giấy mới chịu dừng tay.', 18),
  (19, 'cognitive_flexibility', 'Thói quen sắp xếp hoặc trình tự cố định',
   'Trẻ có yêu cầu đồ vật phải đặt đúng vị trí quen thuộc, đóng mở cửa theo một cách riêng, hoặc thực hiện sinh hoạt theo đúng một thứ tự không được xê dịch không?',
   'Các cây bút sáp trong hộp phải xếp đúng thứ tự màu cầu vồng từ trái sang phải; nếu lệch một cây bé phải xếp lại ngay mới yên tâm ngồi học.', 19),
  (20, 'cognitive_flexibility', 'Chuyển động hoặc âm thanh lặp lại khi hưng phấn hay căng thẳng',
   'Khi quá vui mừng hoặc khi lo lắng, trẻ có các vận động lặp đi lặp lại như vẫy hai cổ tay, nhún nhảy tại chỗ, xoay tròn đồ vật hoặc nhẩm lại nhiều lần một câu thoại quen thuộc không?',
   'Mỗi khi xem đến đoạn hoạt hình yêu thích, bé bật dậy nhún chân liên tục tại chỗ và vẫy nhanh hai bàn tay trước ngực.', 20),

  -- NHÓM 5: XỬ LÝ VÀ ĐIỀU HÒA GIÁC QUAN (sensory_processing)
  (21, 'sensory_processing', 'Nhạy cảm với âm thanh đời thường',
   'Trẻ có phản ứng khó chịu mạnh hoặc lấy hai tay bịt chặt tai trước các âm thanh như tiếng trống trường, tiếng máy sấy tóc, máy hút bụi, tiếng loa phóng thanh hoặc tiếng ồn giờ ra chơi không?',
   'Nghe tiếng máy xay sinh tố trong bếp hoặc tiếng trống báo ra chơi, bé lập tức lấy hai tay che chặt tai và chạy sang phòng khác.', 21),
  (22, 'sensory_processing', 'Nhạy cảm xúc giác với quần áo và đụng chạm',
   'Trẻ có rất khó chịu với mác vải ở cổ áo, đường chỉ tất chân, chất vải thô cứng, hoặc rất sợ cắt tóc, cắt móng tay, gội đầu không?',
   'Bé nhất quyết không chịu mặc chiếc áo đồng phục mới nếu mẹ chưa cắt bỏ hoàn toàn chiếc tem vải nhỏ sau gáy áo.', 22),
  (23, 'sensory_processing', 'Kén chọn thức ăn theo độ thô nhuyễn và mùi vị',
   'Trẻ có chỉ ăn một số ít món quen thuộc và từ chối quyết liệt các món có kết cấu mềm sệt, giòn lạ, màu sắc mới hoặc mùi gia vị nhẹ không?',
   'Bé chỉ ăn cơm trắng với trứng chiên khô, từ chối hoàn toàn các món canh có lá rau hoặc thức ăn có nước sốt.', 23),
  (24, 'sensory_processing', 'Nhạy cảm thị giác với ánh sáng hoặc chuyển động quay',
   'Trẻ có hay nheo mắt khó chịu dưới ánh đèn sáng mạnh, hoặc ngược lại rất thích nhìn nghiêng mắt chăm chú vào bánh xe quay tròn, cánh quạt quay, tia nắng lấp lánh không?',
   'Cầm chiếc ô tô đồ chơi, thay vì đẩy xe chạy trên sàn nhà, bé lật ngửa xe lên ngang tầm mắt để xoay bánh xe nhìn chuyển động quay liên tục.', 24),
  (25, 'sensory_processing', 'Quá tải giác quan ở nơi đông người',
   'Khi bước vào siêu thị đông đúc, khu vui chơi ồn ào hoặc hội chợ trường học (nhiều âm thanh, ánh sáng và người qua lại), trẻ có nhanh chóng mệt nhoài, cáu kỉnh hoặc bùng nổ cơn quá tải cảm xúc không?',
   'Đi siêu thị cuối tuần được khoảng 15 đến 20 phút là bé bắt đầu căng thẳng, ngồi thụp xuống sàn hoặc đòi bố mẹ đưa về nhà ngay lập tức.', 25)
on conflict (id) do update set
  domain = excluded.domain,
  title = excluded.title,
  question_text = excluded.question_text,
  daily_example = excluded.daily_example,
  display_order = excluded.display_order;
