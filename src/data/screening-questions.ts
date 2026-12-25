import type {
  AnswerScore,
  ScreeningDomainCode,
  ScreeningQuestion,
  SpecialInterestOption,
} from "@/types";

export interface DomainMetadata {
  code: ScreeningDomainCode;
  stepNumber: number;
  label: string;
  shortLabel: string;
  description: string;
}

export const SCREENING_DOMAINS: DomainMetadata[] = [
  {
    code: "pragmatic_comm",
    stepNumber: 1,
    label: "Giao tiếp xã hội và Hội thoại hai chiều",
    shortLabel: "Giao tiếp ngữ dụng",
    description:
      "Khả năng trò chuyện qua lại hai chiều, hiểu ngữ cảnh và câu nói đùa hoặc ẩn ý đơn giản.",
  },
  {
    code: "peer_interaction",
    stepNumber: 2,
    label: "Tương tác xã hội và Kết bạn cùng trang lứa",
    shortLabel: "Tương tác & Kết bạn",
    description:
      "Cách trẻ bắt chuyện, chia sẻ đồ chơi và hợp tác trong trò chơi tập thể cùng bạn bằng tuổi.",
  },
  {
    code: "emotion_tom",
    stepNumber: 3,
    label: "Nhận diện cảm xúc và Thuyết tâm trí",
    shortLabel: "Cảm xúc & Tâm trí",
    description:
      "Khả năng đọc nét mặt, giọng nói và hiểu rằng người khác có suy nghĩ, cảm xúc riêng.",
  },
  {
    code: "cognitive_flexibility",
    stepNumber: 4,
    label: "Tính linh hoạt nhận thức và Hành vi lặp lại",
    shortLabel: "Linh hoạt nhận thức",
    description:
      "Khả năng thích nghi khi đổi luật chơi, thay đổi lịch trình bất ngờ và sở thích đặc biệt.",
  },
  {
    code: "sensory_processing",
    stepNumber: 5,
    label: "Xử lý và Điều hòa giác quan",
    shortLabel: "Điều hòa giác quan",
    description:
      "Phản ứng của trẻ trước tiếng ồn lớp học, ánh sáng mạnh, chất liệu quần áo hoặc nơi đông người.",
  },
];

export const FREQUENCY_OPTIONS: Array<{
  score: AnswerScore;
  label: string;
  description: string;
}> = [
  {
    score: 0,
    label: "Hầu như không bao giờ / Rất hiếm khi",
    description: "Trẻ thực hiện kỹ năng này tự nhiên, phù hợp với độ tuổi.",
  },
  {
    score: 1,
    label: "Thỉnh thoảng",
    description:
      "Đôi lúc trẻ gặp lúng túng nhẹ (khoảng 1 đến 2 lần mỗi tuần hoặc khi trẻ mệt mỏi).",
  },
  {
    score: 2,
    label: "Thường xuyên",
    description:
      "Biểu hiện xuất hiện khá rõ rệt trong sinh hoạt hàng ngày ở nhà và ở trường.",
  },
  {
    score: 3,
    label: "Luôn luôn / Rất đặc trưng",
    description:
      "Biểu hiện xuất hiện hầu như mọi lúc, ảnh hưởng trực tiếp đến việc học tập, sinh hoạt và kết bạn của trẻ.",
  },
];

export const SPECIAL_INTEREST_OPTIONS: SpecialInterestOption[] = [
  {
    id: "dinosaur",
    label: "Khủng long",
    description: "Thế giới khủng long cổ đại hiền lành và kỳ thú",
    emoji: "🦕",
  },
  {
    id: "train",
    label: "Tàu hỏa",
    description: "Đoàn tàu lăn bánh đều đặn qua những nhà ga nhỏ",
    emoji: "🚂",
  },
  {
    id: "space",
    label: "Vũ trụ",
    description: "Các hành tinh lung linh, ngôi sao và tàu du hành",
    emoji: "🪐",
  },
  {
    id: "cat",
    label: "Mèo con",
    description: "Những người bạn mèo nhỏ ấm áp, mềm mại",
    emoji: "🐱",
  },
  {
    id: "music",
    label: "Âm nhạc",
    description: "Giai điệu êm dịu, nhịp phách vui tươi",
    emoji: "🎵",
  },
];

export const SCREENING_QUESTIONS: ScreeningQuestion[] = [
  // NHÓM 1: GIAO TIẾP XÃ HỘI VÀ HỘI THOẠI HAI CHIỀU (pragmatic_comm)
  {
    id: 1,
    domain: "pragmatic_comm",
    title: "Hội thoại qua lại",
    questionText:
      "Trẻ có gặp khó khăn khi duy trì một cuộc trò chuyện qua lại từ 3 đến 4 câu liên tiếp với người khác (ví dụ: trẻ chỉ trả lời rất ngắn gọn câu hỏi hoặc chỉ nói một chiều về chủ đề riêng của mình) không?",
    dailyExample:
      'Khi bố mẹ hỏi "Hôm nay ở lớp con có gì vui không?", bé chỉ đáp "Có ạ" rồi quay đi hoặc lập tức kể tên các loài khủng long mà không trò chuyện tiếp cùng bố mẹ.',
    displayOrder: 1,
  },
  {
    id: 2,
    domain: "pragmatic_comm",
    title: "Hiểu nghĩa đen của lời nói",
    questionText:
      "Trẻ có xu hướng hiểu mọi câu nói theo đúng nghĩa đen từng chữ và bối rối trước những câu nói đùa nhẹ nhàng hoặc cách nói ví von quen thuộc không?",
    dailyExample:
      'Khi người lớn nói đùa "Mưa to thế này chắc trôi cả sân rồi!", bé lo lắng chạy ra cửa kiểm tra xem sân nhà có bị trôi đi thật không.',
    displayOrder: 2,
  },
  {
    id: 3,
    domain: "pragmatic_comm",
    title: "Giọng điệu và âm lượng giao tiếp",
    questionText:
      "Khi nói chuyện, giọng của trẻ có âm điệu đều đều ít biểu cảm lên xuống, giống giọng nhân vật hoạt hình, hoặc nói quá to giữa không gian yên tĩnh mà không tự điều chỉnh được không?",
    dailyExample:
      "Bé nói rất to vang cả phòng chờ yên tĩnh dù mẹ đang ngồi ngay sát bên cạnh.",
    displayOrder: 3,
  },
  {
    id: 4,
    domain: "pragmatic_comm",
    title: "Phối hợp cử chỉ với lời nói",
    questionText:
      "Khi kể lại một chuyện hào hứng, trẻ có ít kết hợp ánh mắt, biểu cảm khuôn mặt và điệu bộ tay chân để minh họa cho lời nói của mình không?",
    dailyExample:
      "Khi tả một quả bóng khổng lồ, bé chỉ nói bằng lời chứ hiếm khi vừa dang rộng hai tay minh họa vừa nhìn vào mắt người nghe.",
    displayOrder: 4,
  },
  {
    id: 5,
    domain: "pragmatic_comm",
    title: "Khởi xướng giao tiếp để chia sẻ niềm vui",
    questionText:
      "Trẻ có ít khi chủ động khoe hoặc chỉ cho bố mẹ xem một điều thú vị vừa bắt gặp chỉ để cùng vui (mà chủ yếu chỉ gọi người lớn khi cần nhờ giúp đỡ) không?",
    dailyExample:
      'Nhìn thấy cầu vồng đẹp ngoài cửa sổ, bé tự đứng ngắm một mình thay vì gọi "Mẹ ơi ra xem cầu vồng đẹp quá này!".',
    displayOrder: 5,
  },

  // NHÓM 2: TƯƠNG TÁC XÃ HỘI VÀ KẾT BẠN CÙNG TRANG LỨA (peer_interaction)
  {
    id: 6,
    domain: "peer_interaction",
    title: "Bắt chuyện và xin nhập cuộc chơi",
    questionText:
      "Ở sân trường hoặc khu vui chơi, trẻ có lúng túng không biết cách xin tham gia cùng nhóm bạn đang chơi (như đứng nhìn từ xa, đi vòng quanh hoặc tự ý cầm luôn đồ chơi của bạn) không?",
    dailyExample:
      'Thấy các bạn đang chơi lắp ghép vui vẻ, bé muốn chơi cùng nhưng chưa biết nói "Cho tớ chơi chung với", mà cầm luôn khối hình trên tay bạn.',
    displayOrder: 6,
  },
  {
    id: 7,
    domain: "peer_interaction",
    title: "Duy trì tình bạn thân thiết",
    questionText:
      "So với các bạn cùng độ tuổi từ 5 đến 10 tuổi, trẻ có gặp khó khăn trong việc kết thân và duy trì được ít nhất 1 đến 2 người bạn chơi hợp nhau lâu dài không?",
    dailyExample:
      "Giờ ra chơi bé thường ngồi một mình ở góc lớp hoặc thích trò chuyện với thầy cô, bảo vệ hơn là chơi cùng các bạn bằng tuổi.",
    displayOrder: 7,
  },
  {
    id: 8,
    domain: "peer_interaction",
    title: "Chơi tưởng tượng và nhập vai linh hoạt",
    questionText:
      "Khi chơi chung với bạn, trẻ có gặp khó khăn với các trò đóng vai tưởng tượng (đóng vai bác sĩ, cửa hàng, gia đình) hoặc luôn yêu cầu bạn phải làm đúng y hệt kịch bản cố định do trẻ đặt ra không?",
    dailyExample:
      "Khi chơi đoàn tàu hỏa, bé chỉ tập trung xếp các toa thẳng hàng tắp chứ không hứng thú đóng vai người lái tàu đón hành khách cùng bạn.",
    displayOrder: 8,
  },
  {
    id: 9,
    domain: "peer_interaction",
    title: "Nhận biết quy tắc xã hội ngầm",
    questionText:
      "Trẻ có vô tình nói ra những nhận xét quá thẳng thắn làm người đối diện ngượng ngùng, hoặc đứng quá sát người lạ vì chưa ước lượng được khoảng cách giao tiếp phù hợp không?",
    dailyExample:
      "Gặp bác hàng xóm mới sang chơi, bé chỉ tay và nói rất to về một khuyết điểm ngoại hình của bác mà không biết điều đó làm bác buồn.",
    displayOrder: 9,
  },
  {
    id: 10,
    domain: "peer_interaction",
    title: "Hợp tác và luân phiên chờ đến lượt",
    questionText:
      "Trong các trò chơi tập thể (đá bóng, cờ cá ngựa, xếp hàng cầu trượt), trẻ có rất khó chờ đến lượt mình hoặc dễ bỏ cuộc ngay nếu không được đi đầu tiên không?",
    dailyExample:
      "Khi cả tổ xếp hàng rửa tay ở lớp, bé bồn chồn chen lên đứng đầu hàng vì nghĩ mình bắt buộc phải đứng ở vị trí số một.",
    displayOrder: 10,
  },

  // NHÓM 3: NHẬN DIỆN CẢM XÚC VÀ THUYẾT TÂM TRÍ (emotion_tom)
  {
    id: 11,
    domain: "emotion_tom",
    title: "Đọc biểu cảm khuôn mặt và ánh mắt",
    questionText:
      "Trẻ có chậm nhận ra người đối diện đang buồn, đang mệt hay đang không hài lòng qua nét mặt (trừ khi người đó khóc hoặc nói thẳng bằng lời) không?",
    dailyExample:
      "Mẹ đang nhíu mày mệt mỏi nằm nghỉ trên ghế, nhưng bé vẫn liên tục kéo tay mẹ hỏi chuyện mà chưa nhận ra mẹ cần được nghỉ ngơi.",
    displayOrder: 11,
  },
  {
    id: 12,
    domain: "emotion_tom",
    title: "Đặt mình vào góc nhìn của người nghe",
    questionText:
      "Trẻ có thường mặc định rằng điều gì mình biết thì người khác cũng đã biết sẵn rồi, nên khi kể chuyện thường bỏ qua bối cảnh đầu đuôi khiến người nghe khó hiểu không?",
    dailyExample:
      'Vừa đi học về, bé nói ngay "Hôm nay bạn Nam làm gãy cái đấy ở góc kia rồi!" mà không giải thích bạn Nam làm gãy đồ vật gì và ở đâu.',
    displayOrder: 12,
  },
  {
    id: 13,
    domain: "emotion_tom",
    title: "Phản hồi đồng cảm khi bạn gặp chuyện buồn",
    questionText:
      "Khi thấy bạn cùng lớp bị ngã đau hoặc làm rơi hộp bút, trẻ có phản ứng bối rối đứng nhìn, thờ ơ hoặc cười không đúng lúc thay vì hỏi thăm, giúp đỡ bạn không?",
    dailyExample:
      'Bạn ngồi cạnh bị xước tay rơm rớm nước mắt, bé chỉ nhìn chăm chú vào miếng băng cá nhân chứ chưa biết hỏi "Cậu có đau lắm không?".',
    displayOrder: 13,
  },
  {
    id: 14,
    domain: "emotion_tom",
    title: "Phân biệt hành động vô tình và cố ý",
    questionText:
      'Trẻ có khó phân biệt giữa việc bạn "vô tình chạm trúng mình" với việc bạn "cố tình trêu chọc mình", dẫn đến dễ phản ứng gay gắt quá mức trong những va chạm nhỏ không?',
    dailyExample:
      "Sân trường giờ ra chơi đông đúc, một bạn chạy qua vô tình quệt nhẹ làm rơi hộp màu của bé, bé lập tức nổi giận vì nghĩ bạn cố tình phá đồ của mình.",
    displayOrder: 14,
  },
  {
    id: 15,
    domain: "emotion_tom",
    title: "Gọi tên cảm xúc của chính bản thân",
    questionText:
      'Khi đang hồi hộp, thất vọng hoặc lo lắng, trẻ có khó diễn đạt bằng lời nói ("Con đang thấy lo quá") mà thường bộc lộ ngay thành hành động la hét, bịt tai hoặc thu mình lại không?',
    dailyExample:
      "Trước buổi biểu diễn ở trường, bé không nói được là mình đang hồi hộp mà cứ đi lại liên tục và cáu gắt khi bố mẹ hỏi han.",
    displayOrder: 15,
  },

  // NHÓM 4: TÍNH LINH HOẠT NHẬN THỨC VÀ HÀNH VI LẶP LẠI (cognitive_flexibility)
  {
    id: 16,
    domain: "cognitive_flexibility",
    title: "Phản ứng khi thay đổi lịch trình bất ngờ",
    questionText:
      "Trẻ có trở nên căng thẳng, lo âu mạnh hoặc khóc giận dữ khi thói quen hàng ngày bị thay đổi đột xuất (như đi học đường khác do tắc đường, đổi chỗ ngồi trong lớp, trời mưa hoãn đi công viên) không?",
    dailyExample:
      "Mọi ngày bố chở đi học qua con đường quen thuộc, hôm nay đường rào chắn phải rẽ lối khác khiến bé khóc nức nở đòi quay lại đúng đường cũ.",
    displayOrder: 16,
  },
  {
    id: 17,
    domain: "cognitive_flexibility",
    title: "Đam mê đặc biệt sâu sắc với một vài chủ đề hẹp",
    questionText:
      "Trẻ có một sở thích mãnh liệt đến mức ghi nhớ từng chi tiết nhỏ (như biển số xe, lịch trình tàu chạy, tên khoa học khủng long, bản đồ, quạt trần) và muốn nhắc đến chủ đề đó suốt ngày không?",
    dailyExample:
      "Bé thuộc lòng hàng chục mẫu đầu máy xe lửa và vẽ đi vẽ lại đúng một kiểu đường ray trên mọi quyển vở nháp.",
    displayOrder: 17,
  },
  {
    id: 18,
    domain: "cognitive_flexibility",
    title: "Chuyển tiếp giữa các hoạt động",
    questionText:
      "Trẻ có rất khó dừng việc đang làm dở để chuyển sang hoạt động tiếp theo (như dừng xếp hình để đi ăn tối, cất vở vẽ để chuyển sang giờ học Toán) dù đã được báo trước không?",
    dailyExample:
      "Cô giáo báo hết giờ tô màu để chuyển sang giờ đọc truyện, cả lớp đã cất bút nhưng bé nhất quyết phải tô kín hết góc giấy mới chịu dừng tay.",
    displayOrder: 18,
  },
  {
    id: 19,
    domain: "cognitive_flexibility",
    title: "Thói quen sắp xếp hoặc trình tự cố định",
    questionText:
      "Trẻ có yêu cầu đồ vật phải đặt đúng vị trí quen thuộc, đóng mở cửa theo một cách riêng, hoặc thực hiện sinh hoạt theo đúng một thứ tự không được xê dịch không?",
    dailyExample:
      "Các cây bút sáp trong hộp phải xếp đúng thứ tự màu cầu vồng từ trái sang phải; nếu lệch một cây bé phải xếp lại ngay mới yên tâm ngồi học.",
    displayOrder: 19,
  },
  {
    id: 20,
    domain: "cognitive_flexibility",
    title: "Chuyển động hoặc âm thanh lặp lại khi hưng phấn hay căng thẳng",
    questionText:
      "Khi quá vui mừng hoặc khi lo lắng, trẻ có các vận động lặp đi lặp lại như vẫy hai cổ tay, nhún nhảy tại chỗ, xoay tròn đồ vật hoặc nhẩm lại nhiều lần một câu thoại quen thuộc không?",
    dailyExample:
      "Mỗi khi xem đến đoạn hoạt hình yêu thích, bé bật dậy nhún chân liên tục tại chỗ và vẫy nhanh hai bàn tay trước ngực.",
    displayOrder: 20,
  },

  // NHÓM 5: XỬ LÝ VÀ ĐIỀU HÒA GIÁC QUAN (sensory_processing)
  {
    id: 21,
    domain: "sensory_processing",
    title: "Nhạy cảm với âm thanh đời thường",
    questionText:
      "Trẻ có phản ứng khó chịu mạnh hoặc lấy hai tay bịt chặt tai trước các âm thanh như tiếng trống trường, tiếng máy sấy tóc, máy hút bụi, tiếng loa phóng thanh hoặc tiếng ồn giờ ra chơi không?",
    dailyExample:
      "Nghe tiếng máy xay sinh tố trong bếp hoặc tiếng trống báo ra chơi, bé lập tức lấy hai tay che chặt tai và chạy sang phòng khác.",
    displayOrder: 21,
  },
  {
    id: 22,
    domain: "sensory_processing",
    title: "Nhạy cảm xúc giác với quần áo và đụng chạm",
    questionText:
      "Trẻ có rất khó chịu với mác vải ở cổ áo, đường chỉ tất chân, chất vải thô cứng, hoặc rất sợ cắt tóc, cắt móng tay, gội đầu không?",
    dailyExample:
      "Bé nhất quyết không chịu mặc chiếc áo đồng phục mới nếu mẹ chưa cắt bỏ hoàn toàn chiếc tem vải nhỏ sau gáy áo.",
    displayOrder: 22,
  },
  {
    id: 23,
    domain: "sensory_processing",
    title: "Kén chọn thức ăn theo độ thô nhuyễn và mùi vị",
    questionText:
      "Trẻ có chỉ ăn một số ít món quen thuộc và từ chối quyết liệt các món có kết cấu mềm sệt, giòn lạ, màu sắc mới hoặc mùi gia vị nhẹ không?",
    dailyExample:
      "Bé chỉ ăn cơm trắng với trứng chiên khô, từ chối hoàn toàn các món canh có lá rau hoặc thức ăn có nước sốt.",
    displayOrder: 23,
  },
  {
    id: 24,
    domain: "sensory_processing",
    title: "Nhạy cảm thị giác với ánh sáng hoặc chuyển động quay",
    questionText:
      "Trẻ có hay nheo mắt khó chịu dưới ánh đèn sáng mạnh, hoặc ngược lại rất thích nhìn nghiêng mắt chăm chú vào bánh xe quay tròn, cánh quạt quay, tia nắng lấp lánh không?",
    dailyExample:
      "Cầm chiếc ô tô đồ chơi, thay vì đẩy xe chạy trên sàn nhà, bé lật ngửa xe lên ngang tầm mắt để xoay bánh xe nhìn chuyển động quay liên tục.",
    displayOrder: 24,
  },
  {
    id: 25,
    domain: "sensory_processing",
    title: "Quá tải giác quan ở nơi đông người",
    questionText:
      "Khi bước vào siêu thị đông đúc, khu vui chơi ồn ào hoặc hội chợ trường học (nhiều âm thanh, ánh sáng và người qua lại), trẻ có nhanh chóng mệt nhoài, cáu kỉnh hoặc bùng nổ cơn quá tải cảm xúc không?",
    dailyExample:
      "Đi siêu thị cuối tuần được khoảng 15 đến 20 phút là bé bắt đầu căng thẳng, ngồi thụp xuống sàn hoặc đòi bố mẹ đưa về nhà ngay lập tức.",
    displayOrder: 25,
  },
];
