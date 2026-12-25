import type { AgeGroup, SocialStory, SpecialInterest } from "@/types";

export const FALLBACK_SOCIAL_STORIES: SocialStory[] = [
  // 1. Tình huống mẫu 1 (Hạng mục 5.3): Xin nhập cuộc chơi giờ ra chơi
  {
    id: "story-1-recess-join",
    storyTitle: "Xin Nhập Cuộc Chơi Giờ Ra Chơi",
    targetSkill: "Khởi xướng tương tác xã hội và chờ phản hồi",
    recommendedAgeGroup: "5-8",
    characterTheme: "general",
    scenes: [
      {
        sceneNumber: 1,
        illustrationKey: "school_yard",
        narrationText:
          "Ở sân trường giờ ra chơi, nhóm bạn đang chơi xếp những khối gỗ đầy màu sắc rất vui. Bé cũng rất muốn vào chơi cùng các bạn.",
        emotionCue: "Các bạn đang mỉm cười chăm chú ghép từng thanh gỗ.",
        choices: [
          {
            choiceId: "a",
            text: "Bước lại gần mỉm cười và hỏi: “Cho tớ chơi chung lượt tiếp theo với nhé!”",
            emoji: "😊",
            isOptimal: true,
            gentleFeedback:
              "Tuyệt vời lắm! Khi con mỉm cười hỏi lịch sự, các bạn sẽ hiểu ngay là con muốn kết bạn và vui vẻ mời con vào nhóm.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Tự nhiên cầm lấy khối gỗ trên tay bạn chạy đi",
            emoji: "🏃",
            isOptimal: false,
            gentleFeedback:
              "Làm vậy bạn sẽ giật mình và tưởng mình lấy mất đồ chơi của bạn đấy. Mình thử dùng lời nói ấm áp để xin chơi chung nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Đứng lặng lẽ một mình ở góc sân nhìn từ xa",
            emoji: "🧍",
            isOptimal: false,
            gentleFeedback:
              "Nếu mình đứng ở xa không nói, các bạn sẽ chưa biết là con cũng thích trò xếp gỗ. Mình thử nói câu ngắn: “Cho tớ chơi với nhé!” nào!",
          },
        ],
      },
      {
        sceneNumber: 2,
        illustrationKey: "school_yard",
        narrationText:
          "Bạn Nam ngẩng lên cười đáp: “Đợi tụi tớ đặt nốt mái nhà này xong là đến lượt cậu ngay nhé!”.",
        emotionCue: "Ánh mắt bạn Nam thân thiện mời gọi bé chờ một chút.",
        choices: [
          {
            choiceId: "a",
            text: "Gật đầu vui vẻ ngồi cạnh quan sát các bạn đặt mái nhà",
            emoji: "👍",
            isOptimal: true,
            gentleFeedback:
              "Con kiên nhẫn thật đáng khen! Chờ vài giây giúp ngôi nhà gỗ của cả nhóm không bị đổ.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Đẩy tay bạn ra để mình đặt mái nhà ngay lập tức",
            emoji: "✋",
            isOptimal: false,
            gentleFeedback:
              "Nếu vội chạm tay vào lúc bạn đang xếp, tòa tháp gỗ dễ bị nghiêng đổ làm các bạn tiếc lắm. Mình đợi thêm một chút nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Quay lưng bỏ đi vì phải chờ",
            emoji: "🚶",
            isOptimal: false,
            gentleFeedback:
              "Bạn Nam đã đồng ý cho mình chơi chung rồi, chỉ còn một mảnh gỗ cuối thôi là tới lượt bé đấy!",
          },
        ],
      },
      {
        sceneNumber: 3,
        illustrationKey: "school_yard",
        narrationText:
          "Đến lượt bé rồi! Bạn Lan đưa cho bé một khối gỗ màu xanh và hỏi: “Cậu muốn ghép thêm cổng chào hay hàng cây?”.",
        emotionCue: "Bạn Lan chìa khối gỗ ra chia sẻ cùng bé.",
        choices: [
          {
            choiceId: "a",
            text: "Cảm ơn bạn và hào hứng nói: “Mình cùng ghép chiếc cổng chào thật đẹp nhé!”",
            emoji: "🌈",
            isOptimal: true,
            gentleFeedback:
              "Lời cảm ơn và gợi ý vui vẻ của con làm cả nhóm hào hứng hẳn lên!",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Gom hết tất cả các khối gỗ về lòng mình không cho ai cầm",
            emoji: "📦",
            isOptimal: false,
            gentleFeedback:
              "Chơi tập thể vui nhất là khi mỗi người đều có phần gỗ để cùng xây dựng. Mình chia sẻ cùng các bạn nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Cầm khối gỗ nhưng im lặng quay lưng lại với nhóm",
            emoji: "😶",
            isOptimal: false,
            gentleFeedback:
              "Bạn Lan đang mong nghe ý tưởng của con đấy. Một câu trả lời ngắn gọn sẽ giúp hai bạn hiểu ý nhau ngay!",
          },
        ],
      },
      {
        sceneNumber: 4,
        illustrationKey: "school_yard",
        narrationText:
          "Tiếng chuông báo vào lớp vang lên nhẹ nhàng. Ngôi nhà gỗ chung của cả nhóm đã hoàn thành thật đẹp.",
        emotionCue: "Cả nhóm nhìn nhau cười rạng rỡ trước khi vào lớp.",
        choices: [
          {
            choiceId: "a",
            text: "Cùng các bạn cất gọn gỗ vào hộp và hẹn giờ ra chơi sau chơi tiếp",
            emoji: "🤝",
            isOptimal: true,
            gentleFeedback:
              "Tuyệt vời! Con vừa biết hợp tác dọn đồ chơi gọn gàng, vừa giữ được tình bạn ấm áp cho buổi học tiếp theo.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Khóc to không chịu vào lớp vì vẫn muốn xếp gỗ",
            emoji: "😢",
            isOptimal: false,
            gentleFeedback:
              "Mình cất hộp gỗ gọn gàng ở góc lớp thì chiều nay hoặc ngày mai các bạn vẫn chờ con chơi tiếp mà!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Làm tung các khối gỗ ra sàn rồi chạy vào lớp",
            emoji: "💨",
            isOptimal: false,
            gentleFeedback:
              "Gỗ vương trên sàn sẽ làm các bạn vấp ngã. Mình cùng cất nhẹ vào hộp với bạn Nam và bạn Lan nhé!",
          },
        ],
      },
    ],
    closingEncouragement:
      "Hoan hô bé! Con đã biết mỉm cười xin nhập cuộc chơi, chờ đến lượt và hợp tác thật vui cùng bạn bè!",
  },

  // 2. Tình huống mẫu 2 (Hạng mục 5.3): Xếp hàng nhận khay cơm bán trú
  {
    id: "story-2-canteen-line",
    storyTitle: "Xếp Hàng Nhận Khay Cơm Bán Trú",
    targetSkill: "Kiểm soát xung động và tuân thủ quy tắc chung",
    recommendedAgeGroup: "5-8",
    characterTheme: "general",
    scenes: [
      {
        sceneNumber: 1,
        illustrationKey: "canteen",
        narrationText:
          "Giờ ăn trưa ở trường có món gà rán thơm phức. Phía trước còn 4 bạn đang xếp hàng và bụng bé đã thấy đói rồi.",
        emotionCue: "Cô cấp dưỡng đang múc từng phần ăn nóng hổi rất đều tay.",
        choices: [
          {
            choiceId: "a",
            text: "Đứng đúng vạch dấu chân của mình, đếm nhẩm từ 1 đến 10 trong lúc chờ đến lượt",
            emoji: "👣",
            isOptimal: true,
            gentleFeedback:
              "Giỏi lắm! Đứng đúng vạch dấu chân và đếm nhẩm giúp con bình tĩnh và hàng của lớp mình thẳng tắp, an toàn.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Đẩy bạn phía trước để chen lên lấy khay cơm đầu tiên",
            emoji: "🚫",
            isOptimal: false,
            gentleFeedback:
              "Trong nhà ăn có canh nóng, nếu xô đẩy bạn sẽ rất dễ bị đổ thức ăn gây nguy hiểm. Cô chuẩn bị đủ phần ngon cho tất cả mọi người mà!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Cầm thìa gõ vào khay inox kêu leng keng thật to",
            emoji: "🥄",
            isOptimal: false,
            gentleFeedback:
              "Tiếng khay inox kêu vang sẽ làm các bạn xung quanh bị chói tai đấy. Mình giữ khay nhẹ nhàng bằng hai tay nhé!",
          },
        ],
      },
      {
        sceneNumber: 2,
        illustrationKey: "canteen",
        narrationText:
          "Hàng nhích dần lên phía trước, chỉ còn 1 bạn nữa là tới lượt bé. Bạn đứng sau vô tình chạm nhẹ khay vào lưng áo bé.",
        emotionCue: "Bạn phía sau mỉm cười nhỏ nhẹ nói lời xin lỗi.",
        choices: [
          {
            choiceId: "a",
            text: "Hít thở nhẹ và mỉm cười bảo bạn: “Không sao đâu, mình đứng cách nhau một chút nhé!”",
            emoji: "😌",
            isOptimal: true,
            gentleFeedback:
              "Con ứng xử điềm tĩnh và lịch sự quá! Nhắc nhẹ khoảng cách giúp cả hai bạn đều thoải mái.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Quay phắt lại quát to vào mặt bạn",
            emoji: "😠",
            isOptimal: false,
            gentleFeedback:
              "Bạn chỉ lỡ tay chạm nhẹ thôi và đã xin lỗi rồi. Nói nhỏ nhẹ sẽ giữ cho giờ ăn trưa của lớp thật vui vẻ.",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Bỏ ra khỏi hàng không nhận cơm nữa",
            emoji: "🚶",
            isOptimal: false,
            gentleFeedback:
              "Ngay tiếp theo là tới lượt bé nhận món gà rán thơm ngon rồi, mình đừng bỏ dở nhé!",
          },
        ],
      },
      {
        sceneNumber: 3,
        illustrationKey: "canteen",
        narrationText:
          "Đến lượt bé rồi! Cô cấp dưỡng trao khay cơm ấm áp và hỏi bé có muốn rưới thêm nước sốt cà chua lên cơm không.",
        emotionCue: "Cô cấp dưỡng nhìn bé hiền hậu chờ bé trả lời.",
        choices: [
          {
            choiceId: "a",
            text: "Đỡ khay bằng hai tay và thưa rõ ràng: “Con cảm ơn cô, cho con để riêng không rưới sốt ạ!”",
            emoji: "🙏",
            isOptimal: true,
            gentleFeedback:
              "Tuyệt vời! Khi con nói rõ mong muốn của mình một cách lễ phép, cô sẽ chuẩn bị phần ăn đúng ý giúp con ngon miệng nhất.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Hất tay không nhận khay cơm vì sợ có nước sốt",
            emoji: "🙅",
            isOptimal: false,
            gentleFeedback:
              "Cô đang hỏi ý kiến của con trước khi múc sốt mà. Con chỉ cần nói nhẹ “Con không lấy nước sốt ạ” là cô hiểu ngay!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Đứng im không nói gì làm các bạn phía sau phải chờ lâu",
            emoji: "😶",
            isOptimal: false,
            gentleFeedback:
              "Con có thể lắc đầu nhẹ kèm câu “Dạ không ạ, con cảm ơn cô” thật ngắn gọn nhé!",
          },
        ],
      },
      {
        sceneNumber: 4,
        illustrationKey: "canteen",
        narrationText:
          "Bé bưng khay cơm về bàn ngồi cạnh các bạn cùng tổ. Mọi người cùng chúc nhau ăn trưa ngon miệng.",
        emotionCue: "Không khí bàn ăn ấm cúng, gọn gàng.",
        choices: [
          {
            choiceId: "a",
            text: "Mỉm cười mời cô và các bạn ăn cơm rồi thưởng thức phần ăn từ tốn",
            emoji: "🍱",
            isOptimal: true,
            gentleFeedback:
              "Con thật lịch sự và tự lập! Một bữa trưa bình yên giúp con có thêm nhiều năng lượng cho buổi chiều.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Vừa ăn vừa chạy vòng quanh các dãy bàn",
            emoji: "🏃",
            isOptimal: false,
            gentleFeedback:
              "Vừa ăn vừa chạy dễ bị nghẹn và làm vương thức ăn. Mình ngồi ngay ngắn trên ghế thưởng thức món ngon nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Lấy đũa gõ nhịp liên tục lên thành bàn",
            emoji: "🥢",
            isOptimal: false,
            gentleFeedback:
              "Giữ yên bàn ăn giúp các bạn xung quanh ăn trưa thư giãn và dễ chịu hơn đấy bé ơi.",
          },
        ],
      },
    ],
    closingEncouragement:
      "Con làm giỏi quá! Xếp hàng kiên nhẫn và nói lời lễ phép giúp giờ ăn trưa ở trường thật vui và ngon miệng!",
  },

  // 3. Tình huống mẫu 3 (Hạng mục 5.3): Khi lớp học bỗng nhiên quá ồn ào
  {
    id: "story-3-noisy-classroom",
    storyTitle: "Khi Lớp Học Bỗng Nhiên Quá Ồn Ào",
    targetSkill: "Tự nhận diện quá tải giác quan và xin hỗ trợ an toàn",
    recommendedAgeGroup: "5-10",
    characterTheme: "general",
    scenes: [
      {
        sceneNumber: 1,
        illustrationKey: "classroom",
        narrationText:
          "Giờ chuyển tiết, nhiều bạn cùng lúc nói chuyện rôm rả làm hai tai bé bắt đầu thấy căng thẳng và khó chịu.",
        emotionCue: "Bé cảm nhận nhịp tim hơi nhanh và tiếng ồn dồn dập quanh tai.",
        choices: [
          {
            choiceId: "a",
            text: "Hít thở sâu 3 nhịp, áp nhẹ hai tay lên tai và giơ tay xin phép cô giáo ngồi vào góc đọc sách yên tĩnh một lát",
            emoji: "🌿",
            isOptimal: true,
            gentleFeedback:
              "Con tự nhận biết cảm giác của cơ thể rất giỏi! Hít thở sâu và xin phép cô sang góc yên tĩnh là cách tự bảo vệ mình thật văn minh.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Hét thật to lại và xô lệch bàn ghế xung quanh",
            emoji: "😣",
            isOptimal: false,
            gentleFeedback:
              "Khi mình hét to và xô bàn ghế, âm thanh lại càng vang lớn hơn và làm các bạn hoảng sợ. Mình thử giơ tay báo cho cô giáo biết nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Ngồi khóc nấc lên nhưng không nói cho cô giáo biết vì sao mình khó chịu",
            emoji: "😢",
            isOptimal: false,
            gentleFeedback:
              "Cô giáo luôn thương và sẵn sàng giúp con, nhưng cô cần con nói hoặc chỉ vào tai để cô hiểu rằng tiếng ồn đang làm con mệt.",
          },
        ],
      },
      {
        sceneNumber: 2,
        illustrationKey: "classroom",
        narrationText:
          "Cô giáo bước tới cúi xuống hỏi nhỏ nhẹ: “Ồn quá làm tai con hơi mệt phải không? Cô mời con sang góc thư viện xanh nghỉ 5 phút nhé!”.",
        emotionCue: "Ánh mắt cô giáo dịu dàng, thấu hiểu và che chở.",
        choices: [
          {
            choiceId: "a",
            text: "Gật đầu cảm ơn cô rồi bước nhẹ sang góc thư viện yên tĩnh",
            emoji: "📚",
            isOptimal: true,
            gentleFeedback:
              "Đúng rồi! Góc thư viện nhỏ cuối lớp thoáng mát và êm tĩnh sẽ giúp đôi tai con được nghỉ ngơi ngay.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Tự ý chạy vọt ra khỏi cổng trường không báo cho ai",
            emoji: "🚪",
            isOptimal: false,
            gentleFeedback:
              "Chạy một mình ra khỏi lớp rất không an toàn và làm thầy cô lo lắng. Góc thư viện ngay trong lớp vừa yên tĩnh vừa luôn có cô trông nom.",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Xua tay không cho cô giáo hỏi thăm",
            emoji: "🙅",
            isOptimal: false,
            gentleFeedback:
              "Cô giáo đang giúp lớp nhỏ tiếng lại cho con dễ chịu hơn đấy, mình đón nhận sự hỗ trợ ấm áp của cô nhé!",
          },
        ],
      },
      {
        sceneNumber: 3,
        illustrationKey: "classroom",
        narrationText:
          "Ngồi ở góc đọc sách, bé tưởng tượng quả bong bóng hơi thở xanh ngọc đang phồng lên và xẹp xuống êm ái.",
        emotionCue: "Cô giáo cũng vừa nhắc cả lớp nói chuyện vừa đủ nghe.",
        choices: [
          {
            choiceId: "a",
            text: "Hít vào 4 giây, giữ nhẹ 2 giây, thở ra 4 giây và lật xem trang sách tranh yêu thích",
            emoji: "☁️",
            isOptimal: true,
            gentleFeedback:
              "Tuyệt quá! Nhịp thở bong bóng giúp vai con thả lỏng và đôi tai dịu hẳn lại rồi.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Vò nhàu các trang sách truyện trên kệ vì vẫn còn bực bội",
            emoji: "📖",
            isOptimal: false,
            gentleFeedback:
              "Những quyển truyện tranh là bạn hiền của lớp mình. Thay vì vò giấy, con có thể nắm mở nhẹ hai bàn tay theo nhịp thở nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Ngồi bịt chặt tai nhắm nghiền mắt và lo sợ không dám thở sâu",
            emoji: "🙈",
            isOptimal: false,
            gentleFeedback:
              "Lớp học đã yên ắng trở lại rồi. Mình thử thả lỏng vai và thở ra thật chậm như thổi bong bóng xà phòng nào!",
          },
        ],
      },
      {
        sceneNumber: 4,
        illustrationKey: "classroom",
        narrationText:
          "Cơ thể bé đã bình yên trở lại và tiết học Vẽ bắt đầu trong không gian êm dịu.",
        emotionCue: "Bạn cùng bàn mỉm cười vẫy nhẹ đón bé về chỗ.",
        choices: [
          {
            choiceId: "a",
            text: "Vui vẻ quay lại bàn học, mỉm cười với bạn và lấy hộp màu ra vẽ",
            emoji: "🎨",
            isOptimal: true,
            gentleFeedback:
              "Đáng tự hào lắm! Con vừa tự điều hòa cảm xúc thành công và quay lại tiết học thật nhẹ nhàng.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Nhất quyết ngồi lì ở góc lớp không học tiết Vẽ nữa",
            emoji: "🛋️",
            isOptimal: false,
            gentleFeedback:
              "Tiết Vẽ rất yên tĩnh và thú vị, quay lại bàn lúc này con sẽ tô được bức tranh mình yêu thích đấy!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Trách mắng bạn cùng bàn dù lúc nãy bạn ngồi rất trật tự",
            emoji: "😕",
            isOptimal: false,
            gentleFeedback:
              "Bạn cùng bàn đang vui vẻ chào đón con quay lại. Một nụ cười đáp lại sẽ làm tiết học thật ấm áp!",
          },
        ],
      },
    ],
    closingEncouragement:
      "Con thật bản lĩnh! Khi thấy quá tải tiếng ồn, biết hít thở êm và xin phép thầy cô nghỉ một lát là kỹ năng tuyệt vời!",
  },

  // 4. Tình huống mẫu 4 (Hạng mục 5.3): Trời mưa bất ngờ vào giờ Thể dục
  {
    id: "story-4-rainy-pe",
    storyTitle: "Trời Mưa Bất Ngờ Vào Giờ Thể Dục",
    targetSkill: "Linh hoạt nhận thức khi thay đổi lịch trình quen thuộc",
    recommendedAgeGroup: "6-10",
    characterTheme: "general",
    scenes: [
      {
        sceneNumber: 1,
        illustrationKey: "classroom",
        narrationText:
          "Mọi tuần lớp đều ra sân tập thể dục vào sáng thứ Sáu. Hôm nay trời đổ mưa rào nên thầy giáo thông báo chuyển sang chơi trò vận động ngay trong phòng học.",
        emotionCue: "Ngoài cửa sổ mưa rơi lộp bộp, thầy giáo cầm theo chiếc vòng nhựa nhiều màu.",
        choices: [
          {
            choiceId: "a",
            text: "Tự nhủ: “Trời mưa sân trơn ướt lắm, chơi trò mới trong lớp cùng các bạn cũng rất vui!” rồi hào hứng tham gia",
            emoji: "🌦️",
            isOptimal: true,
            gentleFeedback:
              "Suy nghĩ linh hoạt của con tuyệt lắm! Kế hoạch thay đổi vì trời mưa để giữ sức khỏe cho cả lớp, và trò chơi mới trong phòng cũng rất thú vị.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Đứng bám cửa lớp khóc đòi ra ngoài sân dưới trời mưa",
            emoji: "🌧️",
            isOptimal: false,
            gentleFeedback:
              "Ngoài sân đang mưa ướt và trơn trượt, nếu ra sân con sẽ bị ướt lạnh đấy. Tuần sau nắng đẹp lớp mình lại ra sân nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Úp mặt xuống bàn từ chối tham gia suốt cả tiết học",
            emoji: "🙇",
            isOptimal: false,
            gentleFeedback:
              "Con hơi tiếc vì chưa được ra sân đúng không? Mình thử ngẩng lên xem những chiếc vòng màu sắc thầy vừa mang vào nhé!",
          },
        ],
      },
      {
        sceneNumber: 2,
        illustrationKey: "classroom",
        narrationText:
          "Thầy giáo vẽ sơ đồ lịch trình mới lên bảng: 1. Khởi động xoay khớp – 2. Chuyền vòng khéo léo – 3. Thư giãn hít thở.",
        emotionCue: "Thầy giáo mỉm cười chỉ rõ 3 bước trên bảng để cả lớp yên tâm.",
        choices: [
          {
            choiceId: "a",
            text: "Nhìn theo 3 bước trên bảng và đứng dậy khởi động cùng cả tổ",
            emoji: "1️⃣",
            isOptimal: true,
            gentleFeedback:
              "Nhìn thanh lịch trình 3 bước rõ ràng giúp con biết trước mọi hoạt động và tự tin nhập cuộc ngay!",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Chạy lên xóa bảng vì chỉ thích lịch trình cũ ngoài sân",
            emoji: "🧽",
            isOptimal: false,
            gentleFeedback:
              "Bảng lịch trình giúp tất cả các bạn trong lớp nắm rõ trò chơi mới. Mình thử làm bước 1 khởi động nhẹ cùng thầy nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Ngồi bịt tai không nghe thầy phổ biến luật chơi mới",
            emoji: "🙉",
            isOptimal: false,
            gentleFeedback:
              "Luật chơi chuyền vòng rất dễ và nhẹ nhàng thôi, lắng nghe thầy một chút là con sẽ chơi cực khéo đấy!",
          },
        ],
      },
      {
        sceneNumber: 3,
        illustrationKey: "classroom",
        narrationText:
          "Trong trò chơi Chuyền vòng, thầy đổi chiều chuyền từ trái sang phải thành từ phải sang trái để tăng phần vui nhộn.",
        emotionCue: "Các bạn cười khúc khích chăm chú nhìn hướng vòng di chuyển mới.",
        choices: [
          {
            choiceId: "a",
            text: "Chú ý nghe hiệu lệnh của thầy và vui vẻ trao vòng sang bạn bên trái",
            emoji: "🔄",
            isOptimal: true,
            gentleFeedback:
              "Con chuyển hướng nhanh nhạy quá! Đổi luật nhỏ làm trò chơi thêm mới mẻ và rộn tiếng cười.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Giữ chặt chiếc vòng không chuyền nữa vì thầy đổi chiều",
            emoji: "⭕",
            isOptimal: false,
            gentleFeedback:
              "Đổi chiều là một phần vui của trò chơi đấy. Mình đưa nhẹ chiếc vòng cho bạn kế bên để vòng quay tiếp tục nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Ném mạnh chiếc vòng xuống đất",
            emoji: "⬇️",
            isOptimal: false,
            gentleFeedback:
              "Nếu chưa quen hướng mới, con cứ làm chậm lại một nhịp, các bạn luôn vui vẻ chờ con mà!",
          },
        ],
      },
      {
        sceneNumber: 4,
        illustrationKey: "classroom",
        narrationText:
          "Cuối giờ Thể dục, cơn mưa ngoài trời vừa tạnh và một dải cầu vồng nhỏ hiện ra bên khung cửa sổ.",
        emotionCue: "Cả lớp trầm trồ ngắm cầu vồng sau cơn mưa.",
        choices: [
          {
            choiceId: "a",
            text: "Mỉm cười chia sẻ với bạn: “Hôm nay trời mưa mà lớp mình vẫn chơi vui quá!”",
            emoji: "🌈",
            isOptimal: true,
            gentleFeedback:
              "Đúng vậy đấy! Nhờ lòng cởi mở thích nghi của con, một ngày mưa bất ngờ đã trở thành kỷ niệm thật đẹp.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Vẫn ấm ức nhắc đi nhắc lại chuyện lúc đầu không được ra sân",
            emoji: "☁️",
            isOptimal: false,
            gentleFeedback:
              "Tiết học trong lớp đã diễn ra rất ấm áp rồi, mình cùng ngắm cầu vồng đẹp và đón niềm vui hiện tại nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Chạy ùa ra sân còn đọng vũng nước khi thầy chưa cho phép",
            emoji: "💦",
            isOptimal: false,
            gentleFeedback:
              "Sân vừa tạnh mưa vẫn còn ướt trơn, mình ngắm cầu vồng từ hành lang khô ráo sẽ an toàn hơn nhiều!",
          },
        ],
      },
    ],
    closingEncouragement:
      "Tuyệt vời quá! Con đã học được bí quyết linh hoạt khi lịch trình thay đổi: bình tĩnh đón nhận điều mới cũng vui không kém!",
  },

  // 5. Tình huống mẫu 5 (Hạng mục 5.3): Hiểu câu nói đùa của bạn cùng bàn
  {
    id: "story-5-haircut-joke",
    storyTitle: "Hiểu Câu Nói Đùa Của Bạn Cùng Bàn",
    targetSkill: "Thuyết tâm trí và phân biệt trêu đùa thân thiện với chê bai",
    recommendedAgeGroup: "8-10",
    characterTheme: "general",
    scenes: [
      {
        sceneNumber: 1,
        illustrationKey: "friendly_joke",
        narrationText:
          "Cuối tuần bé vừa cắt mái tóc mới rất gọn gàng. Sáng đến lớp, bạn thân cùng bàn nhìn bé cười tươi nói: “Chà, hôm nay nhìn cậu lạ quá suýt nữa tớ không nhận ra đấy!”.",
        emotionCue: "Đôi mắt bạn cong lên vui vẻ, giọng nói ấm áp hào hứng.",
        choices: [
          {
            choiceId: "a",
            text: "Quan sát đôi mắt cười vui vẻ của bạn, hiểu bạn đang khen tóc mới lạ mắt nên mỉm cười đáp: “Tóc mới mát lắm đấy nhé!”",
            emoji: "😄",
            isOptimal: true,
            gentleFeedback:
              "Con tinh ý lắm! Nhìn nét mặt tươi tắn của bạn, con hiểu ngay câu nói “suýt không nhận ra” chỉ là lời khen vui vẻ đầy bất ngờ.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Tưởng bạn bị quên mặt mình thật nên lo lắng đọc lại họ tên của mình cho bạn nhớ",
            emoji: "🪪",
            isOptimal: false,
            gentleFeedback:
              "Bạn thân ngồi cạnh ngày nào cũng gặp nên vẫn nhớ rõ con mà! Bạn nói vậy để bày tỏ sự thích thú với kiểu tóc mới gọn gàng của con thôi.",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Nghĩ rằng bạn đang chê mình xấu nên giận dỗi quay mặt đi không nói chuyện",
            emoji: "😣",
            isOptimal: false,
            gentleFeedback:
              "Mình nhìn lại ánh mắt thân thiện và nụ cười hiền của bạn nhé — bạn hoàn toàn không có ý chê bai đâu!",
          },
        ],
      },
      {
        sceneNumber: 2,
        illustrationKey: "classroom",
        narrationText:
          "Giờ làm bài tập Toán, bạn cùng bàn làm xong nhanh nên nói vui: “Bài Toán này dễ như ăn kẹo ấy nhỉ!”.",
        emotionCue: "Trên bàn chỉ có vở Toán và bút chì, không có viên kẹo nào.",
        choices: [
          {
            choiceId: "a",
            text: "Hiểu “dễ như ăn kẹo” nghĩa là bài tập khá vừa sức, vui vẻ đối chiếu kết quả cùng bạn",
            emoji: "✏️",
            isOptimal: true,
            gentleFeedback:
              "Chính xác! Trong tiếng Việt, “dễ như ăn kẹo” là câu ví von quen thuộc để chỉ một việc làm thuận lợi, nhẹ nhàng.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Ngó nghiêng tìm quanh ngăn bàn xem bạn giấu kẹo ở đâu để ăn trong giờ học",
            emoji: "🍬",
            isOptimal: false,
            gentleFeedback:
              "Bạn không mang kẹo đến lớp đâu bé ơi! Đó là câu so sánh vui vì ăn kẹo thì ai cũng thấy dễ dàng và ngọt ngào.",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Cãi lại gay gắt rằng tờ giấy bài Toán không thể ăn được",
            emoji: "📄",
            isOptimal: false,
            gentleFeedback:
              "Đúng là giấy không ăn được theo nghĩa đen, nhưng bạn đang dùng cách nói ví von vui thôi. Mình mỉm cười so đáp số với bạn nhé!",
          },
        ],
      },
      {
        sceneNumber: 3,
        illustrationKey: "school_yard",
        narrationText:
          "Giờ ra chơi đá cầu, bạn Tuấn sút trượt quả cầu rồi tự bật cười nói: “Chân tớ hôm nay ngủ quên mất rồi!”.",
        emotionCue: "Bạn Tuấn cười hiền hòa nhặt quả cầu lên chuẩn bị tâng lại.",
        choices: [
          {
            choiceId: "a",
            text: "Bật cười thân thiện và động viên: “Lượt này chân cậu thức dậy rồi đấy, chuyền cho tớ nhé!”",
            emoji: "🏸",
            isOptimal: true,
            gentleFeedback:
              "Câu đáp lại của con vừa hài hước vừa ấm áp! Con đã bắt nhịp hội thoại hai chiều cực kỳ tự nhiên.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Cúi xuống kiểm tra xem bàn chân bạn Tuấn có nhắm mắt ngủ thật không",
            emoji: "👟",
            isOptimal: false,
            gentleFeedback:
              "Bàn chân không có mắt để ngủ đâu, bạn Tuấn nói đùa cho đỡ ngại vì vừa sút trượt quả cầu thôi mà!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Chê bạn đá kém và không cho bạn chơi tiếp nữa",
            emoji: "🙅",
            isOptimal: false,
            gentleFeedback:
              "Ai chơi thể thao cũng có lúc đỡ trượt cầu. Một câu nói vui khích lệ sẽ giúp cuộc chơi hào hứng hơn nhiều!",
          },
        ],
      },
      {
        sceneNumber: 4,
        illustrationKey: "home_living",
        narrationText:
          "Chiều về nhà, bé kể lại cho mẹ nghe những câu nói ví von thú vị học được ở lớp hôm nay.",
        emotionCue: "Mẹ mỉm cười lắng nghe bé trò chuyện hào hứng.",
        choices: [
          {
            choiceId: "a",
            text: "Hỏi thêm mẹ: “Nếu câu nào con chưa rõ là nói thật hay nói đùa, con hỏi lại nhẹ nhàng được không mẹ?”",
            emoji: "💡",
            isOptimal: true,
            gentleFeedback:
              "Bí quyết vàng đấy con! Khi chưa chắc chắn, con luôn có thể mỉm cười hỏi: “Cậu đang nói vui với tớ phải không?”.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Quyết định từ mai không thèm nghe các bạn nói chuyện nữa",
            emoji: "😶",
            isOptimal: false,
            gentleFeedback:
              "Trò chuyện cùng bạn bè có rất nhiều niềm vui. Cứ quan sát ánh mắt, nụ cười của bạn là con sẽ hiểu dần ngay!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Nổi cáu mỗi khi nghe câu nào có từ ví von",
            emoji: "😤",
            isOptimal: false,
            gentleFeedback:
              "Không cần căng thẳng đâu bé ơi, hỏi lại bạn một cách nhẹ nhàng luôn giúp mọi chuyện sáng tỏ và thân tình.",
          },
        ],
      },
    ],
    closingEncouragement:
      "Xuất sắc lắm! Con đã biết kết hợp nhìn ánh mắt, nụ cười để hiểu những câu nói đùa thân thiện của bạn bè!",
  },

  // 6. Truyện theo sở thích Khủng long (dinosaur)
  {
    id: "story-6-dino-share",
    storyTitle: "Bạn Khủng Long Nhỏ Biết Trò Chuyện Hai Chiều",
    targetSkill: "Hội thoại qua lại hai chiều và lắng nghe sở thích của bạn",
    recommendedAgeGroup: "5-10",
    characterTheme: "dinosaur",
    scenes: [
      {
        sceneNumber: 1,
        illustrationKey: "park",
        narrationText:
          "Bé mang mô hình Khủng long cổ dài ra góc sân chơi. Bạn Minh lại gần khen: “Chú khủng long của cậu đẹp quá! Tớ cũng mang một chiếc xe cứu hỏa nhỏ này!”.",
        emotionCue: "Bạn Minh vừa ngắm khủng long của bé vừa giơ chiếc xe cứu hỏa khoe cùng.",
        choices: [
          {
            choiceId: "a",
            text: "Kể ngắn gọn tên chú khủng long rồi hỏi lại: “Xe cứu hỏa của cậu có thang nâng không thế?”",
            emoji: "🦕",
            isOptimal: true,
            gentleFeedback:
              "Hay lắm! Trò chuyện hai chiều giống như chuyền bóng qua lại — mình vừa chia sẻ điều mình thích, vừa hỏi thăm điều bạn thích.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Đọc một mạch tên 20 loài khủng long suốt 10 phút không để bạn nói câu nào",
            emoji: "🗣️",
            isOptimal: false,
            gentleFeedback:
              "Con nhớ tên khủng long siêu thật! Nhưng nếu chỉ nói một chiều mãi, bạn Minh sẽ mỏi chân và chưa kịp khoe chiếc xe của bạn.",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Giấu chú khủng long ra sau lưng rồi quay đi chỗ khác",
            emoji: "🙈",
            isOptimal: false,
            gentleFeedback:
              "Bạn Minh đang khen mô hình của con đẹp đấy, đây là cơ hội tuyệt vời để hai bạn làm quen!",
          },
        ],
      },
      {
        sceneNumber: 2,
        illustrationKey: "park",
        narrationText:
          "Bạn Minh hào hứng kéo chiếc thang nhỏ trên xe cứu hỏa lên và rủ: “Mình giả vờ xe cứu hỏa giúp chú khủng long hái lá cây trên cao nhé!”.",
        emotionCue: "Bạn Minh mắt sáng lên với ý tưởng kết hợp hai món đồ chơi.",
        choices: [
          {
            choiceId: "a",
            text: "Mỉm cười đồng ý: “Ý kiến hay quá! Chú khủng long cảm ơn bác lính cứu hỏa nhé!”",
            emoji: "🌿",
            isOptimal: true,
            gentleFeedback:
              "Con chơi nhập vai linh hoạt quá! Kết hợp khủng long và xe cứu hỏa tạo nên câu chuyện chung thật sáng tạo.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Khăng khăng thời tiền sử chưa có xe cứu hỏa nên cấm bạn để xe lại gần",
            emoji: "🚫",
            isOptimal: false,
            gentleFeedback:
              "Đúng là lịch sử thật thì khác nhau, nhưng trong trò chơi tưởng tượng, mọi nhân vật đều có thể làm bạn vui vẻ cùng nhau mà!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Lấy luôn chiếc xe cứu hỏa của bạn về xếp thẳng hàng riêng",
            emoji: "🚒",
            isOptimal: false,
            gentleFeedback:
              "Mình hỏi mượn hoặc cùng cầm mỗi người một nhân vật thì cả hai bạn đều được chơi vui nhé!",
          },
        ],
      },
      {
        sceneNumber: 3,
        illustrationKey: "park",
        narrationText:
          "Hai bạn đang chơi vui thì bạn Minh ngỏ lời: “Cho tớ cầm thử chú khủng long cổ dài một lát, còn cậu cầm thử xe cứu hỏa nhé?”.",
        emotionCue: "Bạn Minh đưa chiếc xe bằng hai tay rất cẩn thận.",
        choices: [
          {
            choiceId: "a",
            text: "Vui vẻ đổi đồ chơi cùng bạn trong vài phút và dặn nhẹ: “Cậu cầm nhẹ phần cổ giúp tớ nhé!”",
            emoji: "🤲",
            isOptimal: true,
            gentleFeedback:
              "Con vừa hào phóng chia sẻ, vừa biết hướng dẫn bạn giữ gìn món đồ yêu quý một cách lịch sự!",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Hét to và giật phắt đồ chơi lại",
            emoji: "😣",
            isOptimal: false,
            gentleFeedback:
              "Bạn Minh rất cẩn thận và chỉ mượn ngắm một chút ngay cạnh con thôi. Dặn bạn cầm nhẹ nhàng sẽ êm đẹp hơn nhiều!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Bỏ chạy về chỗ mẹ mà không trả lời bạn",
            emoji: "🏃",
            isOptimal: false,
            gentleFeedback:
              "Nếu chưa sẵn sàng đổi đồ chơi, con vẫn có thể nói nhẹ: “Đợi tớ chơi xong cảnh này rồi cho cậu ngắm nhé!”.",
          },
        ],
      },
      {
        sceneNumber: 4,
        illustrationKey: "park",
        narrationText:
          "Trước khi ra về, bạn Minh trao lại chú khủng long nguyên vẹn và vẫy tay chào tạm biệt bé.",
        emotionCue: "Nụ cười rạng rỡ của một người bạn mới thân thiết.",
        choices: [
          {
            choiceId: "a",
            text: "Nhìn vào mắt bạn, vẫy tay cười tươi: “Tạm biệt Minh, hôm sau mình lại chơi tiếp nhé!”",
            emoji: "👋",
            isOptimal: true,
            gentleFeedback:
              "Lời chào kèm ánh mắt thân thiện của con đã mở đầu cho một tình bạn đẹp rồi đấy!",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Cầm khủng long quay lưng đi thẳng không chào bạn",
            emoji: "🚶",
            isOptimal: false,
            gentleFeedback:
              "Một cái vẫy tay tạm biệt ngắn gọn sẽ làm bạn Minh thấy được trân trọng và nhớ tới con mãi.",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Đòi giữ luôn cả xe cứu hỏa của bạn mang về nhà",
            emoji: "📦",
            isOptimal: false,
            gentleFeedback:
              "Đồ chơi của bạn nào sẽ về nhà cùng bạn ấy để lần sau hai bạn còn mang ra chơi chung nữa nhé!",
          },
        ],
      },
    ],
    closingEncouragement:
      "Tuyệt vời lắm nhà thám hiểm Khủng Long nhí! Con đã biết lắng nghe, chia sẻ và trò chuyện hai chiều thật ấm áp!",
  },

  // 7. Truyện theo sở thích Tàu hỏa (train)
  {
    id: "story-7-train-schedule",
    storyTitle: "Đoàn Tàu Tinh Tú Đổi Tuyến Đường Mới",
    targetSkill: "Bình tĩnh thích nghi khi thay đổi tuyến đường hoặc kế hoạch",
    recommendedAgeGroup: "5-10",
    characterTheme: "train",
    scenes: [
      {
        sceneNumber: 1,
        illustrationKey: "home_living",
        narrationText:
          "Sáng nay bố chuẩn bị đưa bé đến trường. Như đoàn tàu hỏa quen thuộc, bé rất thích đi qua con phố có hàng cây phượng. Nhưng bố bảo hôm nay phố ấy đang sửa đường nên hai bố con sẽ rẽ sang đường bờ hồ.",
        emotionCue: "Bố mỉm cười chỉ bản đồ tuyến đường mới mát mẻ quanh hồ.",
        choices: [
          {
            choiceId: "a",
            text: "Hít thở êm và nghĩ: “Đoàn tàu hôm nay khám phá nhà ga mới quanh bờ hồ xem có gì đẹp nào!”",
            emoji: "🚂",
            isOptimal: true,
            gentleFeedback:
              "Ví mình như đoàn tàu khám phá ga mới thật thông minh! Cách nghĩ tích cực giúp lòng con nhẹ nhõm ngay.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Ngồi thụp xuống sân khóc đòi bố phải đi xuyên qua chỗ rào chắn sửa đường",
            emoji: "🚧",
            isOptimal: false,
            gentleFeedback:
              "Đường đang sửa có rào chắn nên xe không đi qua được đâu con. Đi lối bờ hồ vẫn đưa con đến đúng cổng trường thân quen mà!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Không chịu đội mũ bảo hiểm để phản đối đường mới",
            emoji: "⛑️",
            isOptimal: false,
            gentleFeedback:
              "Mũ bảo hiểm bảo vệ bác lái tàu nhí an toàn trên mọi cung đường. Mình đội mũ gọn gàng rồi cùng bố khởi hành nhé!",
          },
        ],
      },
      {
        sceneNumber: 2,
        illustrationKey: "park",
        narrationText:
          "Trên con đường mới ven hồ, bé bất ngờ nhìn thấy những chú thiên nga đạp nước trắng muốt rất thú vị.",
        emotionCue: "Mặt hồ lăn tăn nắng sớm dịu nhẹ.",
        choices: [
          {
            choiceId: "a",
            text: "Vui vẻ chỉ cho bố cùng xem: “Bố ơi, đi đường mới có đàn thiên nga đẹp quá kìa!”",
            emoji: "🦢",
            isOptimal: true,
            gentleFeedback:
              "Con vừa khám phá ra món quà bất ngờ của tuyến đường mới và biết chia sẻ niềm vui cùng bố đấy!",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Nhắm chặt mắt lại không thèm nhìn bất cứ thứ gì trên đường mới",
            emoji: "🙈",
            isOptimal: false,
            gentleFeedback:
              "Mở mắt ngắm nhìn một chút thôi, con sẽ thấy hàng liễu và mặt hồ buổi sáng hiền hòa lắm!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Cằn nhằn suốt quãng đường làm bố khó tập trung lái xe",
            emoji: "😣",
            isOptimal: false,
            gentleFeedback:
              "Giữ tâm trạng êm dịu giúp bố lái xe an toàn đưa đoàn tàu của hai bố con tới trường đúng giờ nhé!",
          },
        ],
      },
      {
        sceneNumber: 3,
        illustrationKey: "classroom",
        narrationText:
          "Đến lớp đúng giờ, cô giáo báo hôm nay góc xếp hình tàu gỗ chuyển từ kệ trái sang kệ phải cho rộng chỗ ngồi.",
        emotionCue: "Các toa tàu gỗ vẫn được xếp ngay ngắn trên chiếc kệ mới sáng sủa.",
        choices: [
          {
            choiceId: "a",
            text: "Quan sát vị trí kệ mới và nhẹ nhàng mang bộ đường ray ra thảm chơi cùng bạn",
            emoji: "🛤️",
            isOptimal: true,
            gentleFeedback:
              "Giỏi lắm! Dù đặt ở kệ mới, đoàn tàu gỗ thân quen vẫn nguyên vẹn và chỗ ngồi chơi còn rộng rãi hơn.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Tự ý bê cả khay gỗ nặng kéo lê về chỗ cũ",
            emoji: "📦",
            isOptimal: false,
            gentleFeedback:
              "Khay gỗ nặng dễ làm kẹp tay con đấy. Chỗ mới cạnh cửa sổ thoáng sáng hơn nhiều, mình ngồi thử xem nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Giận dỗi ngồi nhìn chằm chằm vào chiếc kệ trống bên trái",
            emoji: "😶",
            isOptimal: false,
            gentleFeedback:
              "Các toa tàu đang vẫy gọi con ở ngay kệ bên phải kìa, chỉ cách vài bước chân thôi!",
          },
        ],
      },
      {
        sceneNumber: 4,
        illustrationKey: "home_living",
        narrationText:
          "Buổi tối, bé và bố cùng vẽ tấm bản đồ “Hai tuyến đường đến trường” để dán lên góc học tập.",
        emotionCue: "Cả tuyến đường cây phượng và tuyến đường bờ hồ đều dẫn tới ngôi trường thân yêu.",
        choices: [
          {
            choiceId: "a",
            text: "Tô màu xanh cho cả hai con đường và tự hào bảo: “Bác lái tàu nhí đi đường nào cũng giỏi!”",
            emoji: "🗺️",
            isOptimal: true,
            gentleFeedback:
              "Chuẩn xác luôn! Có hơn một phương án dự phòng giúp bác lái tàu nhí luôn chủ động và bình an.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Gạch xóa nát con đường bờ hồ trên giấy",
            emoji: "🖍️",
            isOptimal: false,
            gentleFeedback:
              "Con đường bờ hồ hôm nay đã đưa mình ngắm thiên nga và đến lớp đúng giờ mà, giữ lại cả hai tuyến trên bản đồ mới thật ngầu chứ!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Lo lắng suốt buổi tối xem ngày mai đường đã sửa xong chưa",
            emoji: "😟",
            isOptimal: false,
            gentleFeedback:
              "Dù mai đi tuyến số 1 hay tuyến số 2 thì bố cũng báo trước cho con vào buổi sáng, con cứ yên tâm ngủ ngon nhé!",
          },
        ],
      },
    ],
    closingEncouragement:
      "Chúc mừng bác lái tàu Tinh Tú! Con đã biết giữ bình tĩnh và tìm thấy niềm vui ngay cả khi đổi sang tuyến đường mới!",
  },

  // 8. Truyện theo sở thích Vũ trụ (space)
  {
    id: "story-8-space-calm",
    storyTitle: "Phi Hành Gia Nhí Giữ Bình Tĩnh Nơi Đông Người",
    targetSkill: "Điều hòa giác quan và báo hiệu cho bố mẹ khi đi siêu thị",
    recommendedAgeGroup: "5-10",
    characterTheme: "space",
    scenes: [
      {
        sceneNumber: 1,
        illustrationKey: "home_living",
        narrationText:
          "Cuối tuần mẹ rủ bé đi siêu thị mua sữa và hộp bút mới. Như một phi hành gia chuẩn bị lên tàu vũ trụ, mẹ và bé thống nhất trước 3 món cần mua.",
        emotionCue: "Mẹ đưa bé cầm tờ danh sách nhỏ vẽ hình 3 món đồ.",
        choices: [
          {
            choiceId: "a",
            text: "Cầm tờ bản đồ 3 món đồ và mang theo chiếc tai nghe êm giảm ồn dự phòng trong ba lô",
            emoji: "🪐",
            isOptimal: true,
            gentleFeedback:
              "Phi hành gia chuẩn bị hành trang chu đáo quá! Biết trước lịch trình và có tai nghe êm giúp con hoàn toàn chủ động.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "La hét từ ở nhà vì sợ siêu thị sẽ đông người",
            emoji: "😣",
            isOptimal: false,
            gentleFeedback:
              "Hôm nay mẹ con mình chỉ đi nhanh theo đúng danh sách 3 món và có mang theo đồ bảo vệ tai êm ái rồi, con yên tâm nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Vứt tờ danh sách đi không thèm xem trước",
            emoji: "📄",
            isOptimal: false,
            gentleFeedback:
              "Tờ danh sách giống bản đồ nhiệm vụ không gian giúp hai mẹ con mua nhanh gọn mà không bị mỏi chân đấy!",
          },
        ],
      },
      {
        sceneNumber: 2,
        illustrationKey: "canteen",
        narrationText:
          "Bước vào quầy văn phòng phẩm, ánh đèn sáng và tiếng nhạc quảng cáo làm bé bắt đầu thấy hơi chói mắt và căng thẳng.",
        emotionCue: "Mẹ luôn đi sát bên cạnh nắm nhẹ bàn tay bé.",
        choices: [
          {
            choiceId: "a",
            text: "Nắm tay mẹ nói rõ: “Mẹ ơi con hơi ồn tai, cho con đeo tai nghe êm nhé ạ!”",
            emoji: "🎧",
            isOptimal: true,
            gentleFeedback:
              "Tuyệt vời! Nói bằng lời cho mẹ biết ngay khi mới hơi mệt giúp mẹ hỗ trợ con tức thì trước khi bị quá tải.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Ngồi thụp xuống giữa lối đi và gạt rơi các hộp bút trên kệ",
            emoji: "📦",
            isOptimal: false,
            gentleFeedback:
              "Làm rơi đồ sẽ khiến nhiều người quay lại nhìn làm con càng ngại hơn. Chỉ cần kéo nhẹ áo mẹ và nói “Con hơi mệt” là mẹ hiểu ngay!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Buông tay mẹ chạy trốn vào quầy hàng xa làm lạc đường",
            emoji: "🏃",
            isOptimal: false,
            gentleFeedback:
              "Siêu thị rộng nên chạy tách khỏi mẹ sẽ dễ bị lạc lắm. Ở ngay cạnh mẹ luôn là trạm không gian an toàn nhất!",
          },
        ],
      },
      {
        sceneNumber: 3,
        illustrationKey: "canteen",
        narrationText:
          "Đeo tai nghe êm vào rồi, tiếng ồn dịu xuống hẳn. Bé nhìn thấy chiếc hộp bút in hình Sao Thổ và các hành tinh lung linh.",
        emotionCue: "Đôi mắt phi hành gia nhí vui trở lại.",
        choices: [
          {
            choiceId: "a",
            text: "Đặt nhẹ hộp bút Sao Thổ vào giỏ hàng và đánh dấu hoàn thành món số 3 cùng mẹ",
            emoji: "✅",
            isOptimal: true,
            gentleFeedback:
              "Hoàn thành nhiệm vụ gọn gàng như một phi hành gia thực thụ! Cả 3 món trong bản đồ đều đã tìm thấy.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Bóc tung vỏ hộp bút ra ngay khi chưa ra quầy thanh toán",
            emoji: "✂️",
            isOptimal: false,
            gentleFeedback:
              "Ở siêu thị, mình cần qua quầy tính tiền trước rồi mới mở hộp đồ mới con nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Đòi mua hết cả 10 hộp bút trên kệ",
            emoji: "🛒",
            isOptimal: false,
            gentleFeedback:
              "Một hộp bút Sao Thổ đã đựng vừa đủ bút chì và tẩy của con rồi, để dành các hộp khác cho những bạn nhỏ khác nữa nhé!",
          },
        ],
      },
      {
        sceneNumber: 4,
        illustrationKey: "home_living",
        narrationText:
          "Ra khỏi siêu thị về tới không gian yên tĩnh của ngôi nhà, mẹ ôm bé khen ngợi chuyến đi thành công.",
        emotionCue: "Nụ cười ấm áp tự hào của mẹ.",
        choices: [
          {
            choiceId: "a",
            text: "Uống một ngụm nước mát, thở sâu thư giãn và sắp bút vào chiếc hộp Sao Thổ mới",
            emoji: "🌟",
            isOptimal: true,
            gentleFeedback:
              "Giỏi lắm phi hành gia nhí! Con đã biết lắng nghe cơ thể và phối hợp cùng mẹ vượt qua nơi đông người thật êm ái.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Ném ba lô ra giữa sàn nhà vì mệt",
            emoji: "🎒",
            isOptimal: false,
            gentleFeedback:
              "Đặt nhẹ ba lô vào góc quen thuộc rồi ngồi nghỉ uống nước mát sẽ giúp con thư thái hơn nhiều!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Sợ hãi bảo từ nay không bao giờ bước ra ngoài nữa",
            emoji: "🚪",
            isOptimal: false,
            gentleFeedback:
              "Hôm nay con đã làm rất tốt mà! Mỗi lần chuẩn bị kỹ như vậy, con sẽ ngày càng vững vàng hơn.",
          },
        ],
      },
    ],
    closingEncouragement:
      "Hoan hô Phi Hành Gia Nhí! Con đã nắm vững bí quyết gọi tên cảm giác của mình và nhờ bố mẹ hỗ trợ kịp thời!",
  },

  // 9. Truyện theo sở thích Mèo con (cat)
  {
    id: "story-9-cat-empathy",
    storyTitle: "Bạn Mèo Bông Và Lời Hỏi Thăm Ấm Áp",
    targetSkill: "Nhận diện nét mặt buồn của người khác và nói lời đồng cảm",
    recommendedAgeGroup: "5-10",
    characterTheme: "cat",
    scenes: [
      {
        sceneNumber: 1,
        illustrationKey: "home_living",
        narrationText:
          "Chiều đi học về, bé đang ôm chú mèo bông mềm mại thì thấy chị Hai ngồi bên bàn học, mắt nhìn tập vở bị nước mưa thấm ướt mép giấy và thở dài buồn bã.",
        emotionCue: "Đôi vai chị Hai chùng xuống và khuôn mặt thoáng nét lo âu.",
        choices: [
          {
            choiceId: "a",
            text: "Bước nhẹ lại gần, đưa khăn khô cho chị và hỏi: “Vở của chị bị ướt mưa à, để em phụ chị thấm khô nhé?”",
            emoji: "🐱",
            isOptimal: true,
            gentleFeedback:
              "Trái tim con ấm áp như chú mèo bông vậy! Chị Hai đang lo lắng mà nhận được lời hỏi thăm của con sẽ thấy được an ủi ngay.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Bật tivi thật to ngay sát bàn học của chị",
            emoji: "📺",
            isOptimal: false,
            gentleFeedback:
              "Chị Hai đang lo sấy khô quyển vở học bài, tiếng tivi to lúc này sẽ làm chị thêm rối đấy. Mình hỏi thăm chị trước nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Cười khúc khích chỉ vào mép giấy bị nhăn của chị",
            emoji: "🤭",
            isOptimal: false,
            gentleFeedback:
              "Quyển vở chị viết rất nắn nót nên khi bị ướt mưa chị xót lắm. Một chiếc khăn giấy khô con đưa sẽ quý giá biết bao!",
          },
        ],
      },
      {
        sceneNumber: 2,
        illustrationKey: "home_living",
        narrationText:
          "Chị Hai mỉm cười cảm ơn bé: “Cảm ơn em ngoan nhé! May chỉ ướt chút mép ngoài thôi, mình lót giấy thấm một lát là khô ngay”.",
        emotionCue: "Nét mặt chị Hai giãn ra nhẹ nhõm hơn hẳn.",
        choices: [
          {
            choiceId: "a",
            text: "Đặt chú mèo bông ngồi ngoan cạnh bàn rồi nhẹ tay lót tờ giấy thấm giúp chị",
            emoji: "🧻",
            isOptimal: true,
            gentleFeedback:
              "Đôi tay con khéo léo và cẩn thận quá! Hai chị em cùng làm nên quyển vở ráo nước rất nhanh.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Lật mạnh từng trang giấy còn ẩm làm rách mép vở",
            emoji: "📄",
            isOptimal: false,
            gentleFeedback:
              "Giấy đang ẩm rất mềm, mình chạm thật khẽ như vuốt lưng chú mèo con thì giấy sẽ không bị rách nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Liên tục kéo tay chị đòi chị phải chơi đuổi bắt ngay lập tức",
            emoji: "🏃",
            isOptimal: false,
            gentleFeedback:
              "Đợi chị cứu xong quyển vở chừng vài phút thôi là chị sẽ thảnh thơi chơi cùng con ngay!",
          },
        ],
      },
      {
        sceneNumber: 3,
        illustrationKey: "home_living",
        narrationText:
          "Mẹ từ bếp bước ra thấy hai chị em biết yêu thương giúp đỡ nhau thì mỉm cười rất vui.",
        emotionCue: "Ánh mắt mẹ trìu mến nhìn cả hai chị em.",
        choices: [
          {
            choiceId: "a",
            text: "Khoe nhẹ nhàng với mẹ: “Mẹ ơi, con với bạn Mèo Bông vừa phụ chị Hai lau khô vở đấy ạ!”",
            emoji: "💛",
            isOptimal: true,
            gentleFeedback:
              "Chia sẻ niềm vui làm việc tốt với bố mẹ giúp cả ngôi nhà tràn ngập tiếng cười ấm áp!",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Mách mẹ rằng chị Hai hậu đậu làm ướt vở để chị bị mắng",
            emoji: "👉",
            isOptimal: false,
            gentleFeedback:
              "Mưa tạt bất ngờ không phải lỗi của chị đâu. Kể về cách hai chị em cùng khắc phục sẽ đẹp hơn nhiều!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Quay mặt vào tường không trả lời khi mẹ khen",
            emoji: "😶",
            isOptimal: false,
            gentleFeedback:
              "Khi nhận được lời khen yêu thương của mẹ, con có thể mỉm cười đón nhận niềm tự hào ấy nhé!",
          },
        ],
      },
      {
        sceneNumber: 4,
        illustrationKey: "home_living",
        narrationText:
          "Sau khi vở đã khô, chị Hai lấy giấy màu gấp tặng bé một chiếc nơ xinh gắn cho bạn Mèo Bông.",
        emotionCue: "Chị Hai trao món quà nhỏ bằng cả tấm lòng yêu thương.",
        choices: [
          {
            choiceId: "a",
            text: "Đón lấy bằng hai tay và nói: “Em cảm ơn chị Hai, nơ hợp với Mèo Bông quá!”",
            emoji: "🎀",
            isOptimal: true,
            gentleFeedback:
              "Tuyệt đẹp! Lòng tốt và sự đồng cảm của con đã mang lại niềm vui ngọt ngào cho cả hai chị em.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Chê màu chiếc nơ không đúng ý rồi ném xuống ghế",
            emoji: "😕",
            isOptimal: false,
            gentleFeedback:
              "Chị Hai đã tỉ mỉ gấp tặng con để cảm ơn đấy. Nếu thích thêm màu khác, con có thể rủ chị cùng gấp thêm chiếc thứ hai mà!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Giật lấy nơ rồi chạy biến vào phòng đóng sầm cửa",
            emoji: "🚪",
            isOptimal: false,
            gentleFeedback:
              "Nhận quà nhẹ nhàng kèm câu cảm ơn và đóng cửa êm ái sẽ giữ trọn vẹn niềm vui của buổi chiều!",
          },
        ],
      },
    ],
    closingEncouragement:
      "Con giàu lòng yêu thương lắm! Biết quan sát nét mặt người thân và nói lời chia sẻ giúp con lan tỏa hơi ấm khắp gia đình!",
  },

  // 10. Truyện theo sở thích Âm nhạc (music)
  {
    id: "story-10-music-group",
    storyTitle: "Ban Nhạc Chuông Gió Cùng Hòa Nhịp",
    targetSkill: "Điều chỉnh âm lượng vừa phải và phối hợp nhịp nhàng cùng tập thể",
    recommendedAgeGroup: "6-10",
    characterTheme: "music",
    scenes: [
      {
        sceneNumber: 1,
        illustrationKey: "classroom",
        narrationText:
          "Giờ Âm nhạc, cô giáo phát cho tổ của bé bộ phách tre và chuông nhỏ để gõ đệm theo bài hát êm dịu về tia nắng sớm.",
        emotionCue: "Cô giáo đưa ngón tay ra hiệu cả lớp chuẩn bị lắng nghe nhịp đếm.",
        choices: [
          {
            choiceId: "a",
            text: "Cầm nhạc cụ nhẹ nhàng trên tay, nhìn tay bắt nhịp của cô chờ bài hát vang lên",
            emoji: "🎵",
            isOptimal: true,
            gentleFeedback:
              "Phong thái của một nhạc công nhí thực thụ! Lắng nghe nhịp mở đầu giúp tiếng chuông của con hòa quyện thật hay.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Lắc chuông và gõ phách liên hồi thật mạnh ngay khi cô đang dặn dò",
            emoji: "🔔",
            isOptimal: false,
            gentleFeedback:
              "Nếu gõ mạnh lúc cô đang nói, cả lớp sẽ không nghe rõ nhịp bài hát và dễ bị chói tai. Mình đặt êm trên đùi chờ hiệu lệnh nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Đòi cầm hết cả chuông lẫn phách tre của bạn bên cạnh",
            emoji: "🤲",
            isOptimal: false,
            gentleFeedback:
              "Trong ban nhạc, mỗi bạn phụ trách một nhạc cụ riêng thì mới tạo nên bản hòa tấu phong phú được con nhé!",
          },
        ],
      },
      {
        sceneNumber: 2,
        illustrationKey: "classroom",
        narrationText:
          "Đến đoạn nhạc nhẹ nhàng như gió thổi, cô giáo hạ thấp bàn tay ra hiệu cả lớp gõ nhỏ êm và nói khẽ.",
        emotionCue: "Các bạn xung quanh đều gõ phách thật khẽ và giọng hát dịu lại.",
        choices: [
          {
            choiceId: "a",
            text: "Điều chỉnh lực tay gõ thật êm và hát giọng vừa phải hòa cùng các bạn",
            emoji: "🎶",
            isOptimal: true,
            gentleFeedback:
              "Tuyệt vời! Con biết điều chỉnh âm lượng nhỏ lại đúng ngữ cảnh, làm giai điệu êm như tiếng suối reo.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Hát gào thật to át hết tiếng của cả tổ",
            emoji: "📢",
            isOptimal: false,
            gentleFeedback:
              "Hát đồng ca đẹp nhất là khi giọng mình hòa quyện vừa vặn với giọng các bạn bên cạnh, không quá to cũng không quá nhỏ.",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Dừng hẳn không tham gia nữa vì không được gõ mạnh",
            emoji: "😶",
            isOptimal: false,
            gentleFeedback:
              "Gõ êm nhẹ cũng cần sự khéo léo tinh tế lắm đấy! Lát nữa đến đoạn điệp khúc vui tươi mình lại gõ rộn ràng hơn nhé.",
          },
        ],
      },
      {
        sceneNumber: 3,
        illustrationKey: "classroom",
        narrationText:
          "Sang lượt thứ hai, cô mời các bạn đổi nhạc cụ cho nhau để ai cũng được trải nghiệm cả phách tre lẫn chuông nhỏ.",
        emotionCue: "Bạn Hoa bên cạnh mỉm cười chìa đôi phách tre sang đổi cùng chiếc chuông của bé.",
        choices: [
          {
            choiceId: "a",
            text: "Mỉm cười trao chuông cho bạn Hoa và hào hứng thử âm thanh giòn giã của đôi phách tre",
            emoji: "🔄",
            isOptimal: true,
            gentleFeedback:
              "Con luân phiên chia sẻ rất vui vẻ! Nhờ vậy con khám phá thêm được âm sắc mới của phách tre.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Ôm chặt chiếc chuông vào người không chịu đổi theo quy tắc của lớp",
            emoji: "🙅",
            isOptimal: false,
            gentleFeedback:
              "Bạn Hoa lúc nãy chưa được cầm chuông lần nào. Mình cho bạn thử một lượt giống như bạn cũng nhường phách tre cho mình vậy!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Ném chiếc chuông sang bàn bạn thay vì trao tận tay",
            emoji: "💨",
            isOptimal: false,
            gentleFeedback:
              "Trao nhẹ vào hai tay bạn sẽ giữ cho chiếc chuông không bị rơi kêu chói tai và thể hiện sự trân trọng bạn.",
          },
        ],
      },
      {
        sceneNumber: 4,
        illustrationKey: "classroom",
        narrationText:
          "Bản hòa tấu kết thúc, cả lớp vỗ tay rào rào vừa phải chúc mừng ban nhạc nhí.",
        emotionCue: "Ánh mắt cô giáo và các bạn tràn đầy niềm vui.",
        choices: [
          {
            choiceId: "a",
            text: "Đập tay ăn mừng nhẹ nhàng với bạn Hoa và xếp nhạc cụ ngay ngắn vào khay của cô",
            emoji: "🙌",
            isOptimal: true,
            gentleFeedback:
              "Hoàn hảo! Một tiết học âm nhạc trọn vẹn từ lúc mở đầu đến lúc thu dọn gọn gàng.",
            coreForYoungest: true,
          },
          {
            choiceId: "b",
            text: "Tiếp tục gõ phách liên tục dù tiết học đã kết thúc",
            emoji: "🥢",
            isOptimal: false,
            gentleFeedback:
              "Bản nhạc đã khép lại êm đềm rồi, mình cho đôi phách tre vào khay nghỉ ngơi để chuẩn bị sang giờ học mới nhé!",
            coreForYoungest: true,
          },
          {
            choiceId: "c",
            text: "Đút chiếc chuông của lớp vào cặp sách riêng mang về",
            emoji: "🎒",
            isOptimal: false,
            gentleFeedback:
              "Nhạc cụ là đồ dùng chung của phòng Âm nhạc để tuần sau cả lớp mình lại cùng hòa tấu nữa đấy!",
          },
        ],
      },
    ],
    closingEncouragement:
      "Tuyệt vời lắm nhạc công Tinh Tú! Con đã biết lắng nghe hiệu lệnh, điều chỉnh âm lượng êm ái và hợp tác thật nhịp nhàng!",
  },
];

export function getPrioritizedStoriesForChild(
  specialInterests: SpecialInterest[] = [],
  ageGroup: AgeGroup = "7-8"
): SocialStory[] {
  const interestSet = new Set<string>(specialInterests);
  return [...FALLBACK_SOCIAL_STORIES].sort((a, b) => {
    const aInterestMatch =
      a.characterTheme !== "general" && interestSet.has(a.characterTheme)
        ? 1
        : 0;
    const bInterestMatch =
      b.characterTheme !== "general" && interestSet.has(b.characterTheme)
        ? 1
        : 0;
    if (aInterestMatch !== bInterestMatch) {
      return bInterestMatch - aInterestMatch;
    }
    const ageNum = ageGroup === "5-6" ? 5 : ageGroup === "7-8" ? 7 : 9;
    const aAgeFit = a.recommendedAgeGroup.includes(String(ageNum)) ? 1 : 0;
    const bAgeFit = b.recommendedAgeGroup.includes(String(ageNum)) ? 1 : 0;
    return bAgeFit - aAgeFit;
  });
}
