import type { ChatBallScenario } from "@/types";

export const CHAT_BALL_SCENARIOS: ChatBallScenario[] = [
  {
    id: "ball-1-weekend",
    title: "Kể Chuyện Ngày Cuối Tuần Ở Công Viên",
    settingLabel: "Sân trường sáng thứ Hai",
    illustrationKey: "school_yard",
    closingCheer:
      "Tuyệt vời quá! Bé và Bạn Lan đã chuyền quả bóng trò chuyện qua lại đủ 4 lượt thật vui và ấm áp!",
    turns: [
      {
        turnNumber: 1,
        partnerName: "Bạn Lan",
        partnerEmoji: "👧",
        partnerSpeech:
          "Chào cậu! Chủ nhật vừa rồi tớ được bố mẹ cho ra công viên ngắm hoa sen nở đẹp lắm. Còn cuối tuần của cậu thế nào?",
        options: [
          {
            optionId: "a",
            replyText:
              "Thích quá! Cuối tuần tớ ở nhà lắp mô hình khủng long với bố. Ở công viên cậu có thấy đàn thiên nga không?",
            emoji: "🌟",
            keepsBallRolling: true,
            coachFeedback:
              "Chuyền bóng khéo quá! Con vừa chia sẻ chuyện của mình, vừa hỏi thêm về chuyến đi công viên của Bạn Lan.",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText: "Bình thường.",
            emoji: "😶",
            keepsBallRolling: false,
            coachFeedback:
              "Nếu mình chỉ đáp 1 chữ thật ngắn, quả bóng trò chuyện sẽ dừng lại mất. Mình thử kể thêm 1 điều vui và hỏi lại bạn nhé!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText:
              "Khủng long cổ dài nặng hàng chục tấn, ăn lá cây trên ngọn cao và sống ở kỷ Jura đấy!",
            emoji: "🦕",
            keepsBallRolling: false,
            coachFeedback:
              "Kiến thức khủng long của con rất hay, nhưng Bạn Lan đang hỏi thăm ngày cuối tuần của con trước đã. Mình nối đúng chủ đề với bạn nhé!",
          },
        ],
      },
      {
        turnNumber: 2,
        partnerName: "Bạn Lan",
        partnerEmoji: "👧",
        partnerSpeech:
          "Có đấy! Tớ thấy hai chú thiên nga trắng bơi trên mặt hồ mát rượi luôn. Còn mô hình khủng long cậu lắp có màu gì thế?",
        options: [
          {
            optionId: "a",
            replyText:
              "Chú khủng long của tớ màu xanh lá hiền lắm! Hôm nào ra công viên cậu thích chơi cầu trượt hay đạp vịt hơn?",
            emoji: "🤝",
            keepsBallRolling: true,
            coachFeedback:
              "Quả bóng lăn êm ru sang lượt thứ 2 rồi! Câu trả lời đúng ý bạn và câu hỏi mới rất tự nhiên.",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText: "Quay lưng chạy đi chỗ khác không trả lời bạn.",
            emoji: "🏃",
            keepsBallRolling: false,
            coachFeedback:
              "Bạn Lan đang hào hứng muốn nghe về chú khủng long của con đấy, mình nán lại kể màu sắc cho bạn nghe nhé!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText: "Tớ không thích thiên nga đâu, thiên nga chán lắm!",
            emoji: "😕",
            keepsBallRolling: false,
            coachFeedback:
              "Nói chê thẳng như vậy dễ làm Bạn Lan cụt hứng. Mình trả lời câu hỏi về màu chú khủng long của con sẽ vui hơn nhiều!",
          },
        ],
      },
      {
        turnNumber: 3,
        partnerName: "Bạn Lan",
        partnerEmoji: "👧",
        partnerSpeech:
          "Tớ thích chơi cầu trượt gỗ dưới bóng cây mát nhất! À, giờ ra chơi lát nữa mình cùng vẽ tranh ở góc thư viện lớp không?",
        options: [
          {
            optionId: "a",
            replyText:
              "Đồng ý luôn! Tớ sẽ mang hộp bút màu mới cho hai đứa dùng chung. Lát nữa cậu định vẽ tranh gì thế?",
            emoji: "🎨",
            keepsBallRolling: true,
            coachFeedback:
              "Ấm áp quá! Con vừa nhận lời mời vừa sẵn lòng chia sẻ hộp màu và hỏi ý tưởng vẽ của bạn.",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText: "Hộp màu của tớ cấm ai được chạm vào nhé!",
            emoji: "✋",
            keepsBallRolling: false,
            coachFeedback:
              "Bạn Lan chưa mượn màu mà chỉ mới rủ mình ngồi vẽ cạnh nhau thôi. Mình đáp lời thân thiện hơn nhé!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText: "Nhìn ra cửa sổ im lặng không gật đầu cũng không lắc đầu.",
            emoji: "🪟",
            keepsBallRolling: false,
            coachFeedback:
              "Bạn Lan đang chờ xem con có muốn vẽ chung không đấy, một câu “Đồng ý nhé!” sẽ làm bạn rất vui!",
          },
        ],
      },
      {
        turnNumber: 4,
        partnerName: "Bạn Lan",
        partnerEmoji: "👧",
        partnerSpeech:
          "Tớ định vẽ hồ hoa sen có chú khủng long xanh của cậu đứng chơi bên bờ hồ đấy! Chuông vào lớp reo rồi, mình về chỗ ngồi nhé!",
        options: [
          {
            optionId: "a",
            replyText:
              "Oa, bức tranh có cả hoa sen lẫn khủng long chắc chắn đẹp lắm! Mình vào tiết học thôi, hẹn cậu giờ ra chơi nhé!",
            emoji: "🌈",
            keepsBallRolling: true,
            coachFeedback:
              "Hoàn hảo! Con kết thúc cuộc trò chuyện cực kỳ duyên dáng, vừa khen ý tưởng của bạn vừa chuyển sang giờ học đúng lúc!",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText: "Kéo áo bạn bắt phải vẽ ngay bây giờ dù cô giáo đã vào lớp.",
            emoji: "🔔",
            keepsBallRolling: false,
            coachFeedback:
              "Chuông vào tiết học đã vang lên rồi, mình hẹn bạn đến giờ ra chơi vẽ tiếp sẽ đúng nội quy lớp nhé!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText: "Khủng long không sống ở hồ hoa sen được đâu!",
            emoji: "📏",
            keepsBallRolling: false,
            coachFeedback:
              "Trong tranh vẽ sáng tạo, Bạn Lan đang muốn đưa nhân vật con yêu thích vào tranh cùng hoa sen đấy — đó là món quà tình bạn thật dễ thương!",
          },
        ],
      },
    ],
  },
  {
    id: "ball-2-sick-friend",
    title: "Hỏi Thăm Bạn Mới Nghỉ Ốm Đi Học Lại",
    settingLabel: "Trong lớp học buổi sáng",
    illustrationKey: "classroom",
    closingCheer:
      "Con thật giàu lòng nhân ái! Bốn lượt chuyền bóng hỏi thăm của con đã làm Bạn Minh thấy ấm lòng khi quay lại lớp!",
    turns: [
      {
        turnNumber: 1,
        partnerName: "Bạn Minh",
        partnerEmoji: "👦",
        partnerSpeech:
          "Chào cậu, hôm qua tớ bị sốt nhẹ phải nghỉ ở nhà, hôm nay đỡ mệt tớ mới đi học lại được.",
        options: [
          {
            optionId: "a",
            replyText:
              "Hôm nay cậu đã hết đau đầu và khỏe hẳn chưa? Hôm qua lớp mình nhớ cậu lắm đấy!",
            emoji: "💛",
            keepsBallRolling: true,
            coachFeedback:
              "Lời hỏi thăm sức khỏe của con dịu dàng và đúng lúc lắm! Bạn Minh nghe xong thấy được quan tâm ngay.",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText: "Hôm qua cậu nghỉ học nên không được ăn bánh liên hoan đâu!",
            emoji: "🍰",
            keepsBallRolling: false,
            coachFeedback:
              "Nhắc chuyện lỡ mất phần bánh ngay lúc bạn mới ốm dậy sẽ làm bạn tiếc và buồn thêm. Mình hỏi thăm sức khỏe bạn trước nhé!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText: "Tớ biết đếm từ 1 đến 1000 đấy!",
            emoji: "🔢",
            keepsBallRolling: false,
            coachFeedback:
              "Bạn Minh vừa chia sẻ chuyện bạn bị ốm, mình hỏi xem bạn đã khỏe chưa để nối đúng nhịp câu chuyện nhé!",
          },
        ],
      },
      {
        turnNumber: 2,
        partnerName: "Bạn Minh",
        partnerEmoji: "👦",
        partnerSpeech:
          "Cảm ơn cậu, hôm nay tớ hết sốt rồi! Nhưng tớ hơi lo vì chưa biết bài Tiếng Việt hôm qua cô dặn trang nào.",
        options: [
          {
            optionId: "a",
            replyText:
              "Cậu đừng lo nhé! Để tớ mở vở chỉ cho cậu trang bài học hôm qua, cậu có muốn mượn vở tớ xem phần ghi chú không?",
            emoji: "📖",
            keepsBallRolling: true,
            coachFeedback:
              "Tuyệt vời! Con nhận ra nỗi lo của bạn và chủ động đề nghị giúp đỡ rất cụ thể.",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText: "Ai bảo nghỉ học thì tự đi mà tìm lấy chứ!",
            emoji: "🙅",
            keepsBallRolling: false,
            coachFeedback:
              "Bị sốt phải nghỉ ở nhà là điều không ai mong muốn cả. Giúp bạn mở đúng trang sách chỉ mất vài giây mà ấm áp vô cùng!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText: "Cất vở của mình thật nhanh vào ngăn bàn không nói gì.",
            emoji: "🎒",
            keepsBallRolling: false,
            coachFeedback:
              "Chỉ cho bạn số trang sách giáo khoa sẽ giúp bạn Minh yên tâm bắt nhịp buổi học ngay!",
          },
        ],
      },
      {
        turnNumber: 3,
        partnerName: "Bạn Minh",
        partnerEmoji: "👦",
        partnerSpeech:
          "May quá, cảm ơn cậu nhiều lắm! Giờ ra chơi hôm nay tớ chưa chạy nhảy mạnh được, cậu ngồi chơi cờ cá ngựa với tớ không?",
        options: [
          {
            optionId: "a",
            replyText:
              "Được chứ, ngồi chơi cờ trong lớp vừa mát vừa đỡ mệt cho cậu! Cậu thích chọn quân cờ màu gì?",
            emoji: "🎲",
            keepsBallRolling: true,
            coachFeedback:
              "Con tinh tế quá! Vừa đồng ý chơi nhẹ nhàng phù hợp sức khỏe của bạn, vừa nhường bạn chọn màu quân cờ.",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText: "Không, phải chạy đuổi bắt thật nhanh ngoài nắng cơ!",
            emoji: "☀️",
            keepsBallRolling: false,
            coachFeedback:
              "Bạn Minh mới hết sốt nên bác sĩ dặn chưa chạy mạnh ngoài nắng được. Mình chọn trò nhẹ nhàng trong lớp cùng bạn hôm nay nhé!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText: "Chơi cờ thì tớ bắt buộc phải đi trước và phải thắng hết đấy!",
            emoji: "👑",
            keepsBallRolling: false,
            coachFeedback:
              "Chơi cờ vui nhất là khi hai bạn luân phiên đổ xúc xắc công bằng cùng nhau mà!",
          },
        ],
      },
      {
        turnNumber: 4,
        partnerName: "Bạn Minh",
        partnerEmoji: "👦",
        partnerSpeech:
          "Tớ chọn quân màu xanh lá, còn nhường cậu màu xanh dương cậu thích nhất nhé! Ngồi cùng bàn với cậu thật là vui!",
        options: [
          {
            optionId: "a",
            replyText:
              "Tớ cũng rất vui khi cậu khỏe lại đi học cùng tớ! Mình lấy sách ra đón cô giáo vào lớp nhé!",
            emoji: "😊",
            keepsBallRolling: true,
            coachFeedback:
              "Bốn lượt chuyền bóng tròn trịa tuyệt đẹp! Tình bạn của hai con càng thêm gắn bó!",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText: "Quay đi không đáp lại lời khen tình cảm của bạn.",
            emoji: "😶",
            keepsBallRolling: false,
            coachFeedback:
              "Khi bạn nói lời quý mến mình, một nụ cười và câu đáp “Tớ cũng rất vui!” sẽ khép lại câu chuyện thật trọn vẹn!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText: "Lấy luôn bàn cờ ra bày giữa bàn ngay khi cô giáo đang bước vào giảng bài.",
            emoji: "♟️",
            keepsBallRolling: false,
            coachFeedback:
              "Hai bạn hẹn chơi cờ vào giờ ra chơi mà, bây giờ mình mở sách học bài trước nhé!",
          },
        ],
      },
    ],
  },
  {
    id: "ball-3-train-and-cat",
    title: "Cùng Kể Về Món Đồ Yêu Thích Của Hai Đứa",
    settingLabel: "Công viên bờ hồ buổi chiều",
    illustrationKey: "park",
    closingCheer:
      "Hoan hô bé! Con đã biết vừa kể về đoàn tàu mình thích, vừa lắng nghe chuyện chú mèo con của bạn thật cân bằng!",
    turns: [
      {
        turnNumber: 1,
        partnerName: "Bạn Hà",
        partnerEmoji: "🧒",
        partnerSpeech:
          "Chiếc tàu hỏa gỗ trên tay cậu có bánh xe lăn êm thế! Ở nhà cậu có hay xếp đường ray cho tàu chạy không?",
        options: [
          {
            optionId: "a",
            replyText:
              "Có chứ, tớ thích ghép đường ray vòng quanh ghế lắm! Còn chú mèo bông nhỏ trên ba lô của cậu tên là gì thế?",
            emoji: "🚂",
            keepsBallRolling: true,
            coachFeedback:
              "Giỏi lắm! Con trả lời vừa đủ 1 câu rõ ràng rồi hỏi thăm ngay người bạn nhỏ trên ba lô của Bạn Hà.",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText:
              "Đầu máy số hiệu 190, dài 18 mét, chạy qua 12 nhà ga lúc 6 giờ 15 phút, 7 giờ 30 phút, 9 giờ 45 phút...",
            emoji: "📋",
            keepsBallRolling: false,
            coachFeedback:
              "Con nhớ số liệu siêu lắm, nhưng đọc một dãy dài quá sẽ làm bạn khó bắt chuyện cùng. Kể ngắn gọn rồi hỏi thăm bạn sẽ vui hơn!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText: "Giấu tàu ra sau lưng không cho bạn nhìn.",
            emoji: "🙈",
            keepsBallRolling: false,
            coachFeedback:
              "Bạn Hà đang khen chiếc tàu gỗ của con đẹp đấy, mình mỉm cười trò chuyện cùng bạn nhé!",
          },
        ],
      },
      {
        turnNumber: 2,
        partnerName: "Bạn Hà",
        partnerEmoji: "🧒",
        partnerSpeech:
          "Bạn ấy tên là Mèo Mây đấy! Ở nhà tớ còn có một em mèo thật lông trắng rất thích cuộn tròn sưởi nắng sớm.",
        options: [
          {
            optionId: "a",
            replyText:
              "Tên Mèo Mây dễ thương quá! Khi em mèo sưởi nắng thì em ấy thường kêu meo meo hay nằm ngủ ngoan?",
            emoji: "🐱",
            keepsBallRolling: true,
            coachFeedback:
              "Con lắng nghe chủ đề của bạn rất chăm chú! Câu hỏi tiếp nối làm Bạn Hà hào hứng hẳn lên.",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText: "Mèo chẳng có bánh xe sắt như tàu hỏa, tớ chỉ nói chuyện tàu hỏa thôi!",
            emoji: "🚫",
            keepsBallRolling: false,
            coachFeedback:
              "Mỗi bạn có một sở thích đáng yêu riêng. Khi mình tôn trọng sở thích mèo con của bạn, bạn cũng sẽ thích nghe chuyện tàu hỏa của mình!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText: "Nhìn chỗ khác ngáp dài khi bạn đang kể.",
            emoji: "🥱",
            keepsBallRolling: false,
            coachFeedback:
              "Hướng ánh mắt nhẹ nhàng về phía bạn khi bạn kể chuyện sẽ thể hiện mình là người bạn lịch sự đấy!",
          },
        ],
      },
      {
        turnNumber: 3,
        partnerName: "Bạn Hà",
        partnerEmoji: "🧒",
        partnerSpeech:
          "Em ấy nằm lim dim mắt kêu gừ gừ êm như tiếng máy nhỏ ấy! Hay mình chơi trò Đoàn Tàu Sao Mai chở hành khách Mèo Mây đi tham quan công viên nhé?",
        options: [
          {
            optionId: "a",
            replyText:
              "Ý tưởng tuyệt vời! Mời hành khách Mèo Mây ngồi lên toa tàu số 1 nhé, bác tài xế Hà muốn tàu dừng ở ga bờ hồ hay ga vườn hoa?",
            emoji: "🌸",
            keepsBallRolling: true,
            coachFeedback:
              "Sáng tạo quá! Hai sở thích Tàu hỏa và Mèo con đã hòa chung thành một trò chơi nhập vai tuyệt đẹp!",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText: "Tàu hỏa của tớ không bao giờ được phép chở mèo bông đâu!",
            emoji: "🙅",
            keepsBallRolling: false,
            coachFeedback:
              "Chú Mèo Mây nhỏ xíu nhẹ bẫng thôi mà, thử cho bạn ấy làm hành khách một chuyến sẽ vui bất ngờ đấy!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText: "Cầm tàu chạy ra xa chơi một mình.",
            emoji: "🏃",
            keepsBallRolling: false,
            coachFeedback:
              "Chơi đóng vai nhà ga cùng Bạn Hà sẽ có thêm cả người bán vé và hành khách vui hơn chơi một mình nhiều!",
          },
        ],
      },
      {
        turnNumber: 4,
        partnerName: "Bạn Hà",
        partnerEmoji: "🧒",
        partnerSpeech:
          "Cho tàu dừng ở ga Vườn Hoa Sen nhé bác lái tàu ơi! Chơi với cậu vui thật đấy!",
        options: [
          {
            optionId: "a",
            replyText:
              "Xình xịch, tàu đã tới ga Vườn Hoa Sen rồi! Tớ cũng thấy chơi chung với Hà và Mèo Mây rất vui!",
            emoji: "🪷",
            keepsBallRolling: true,
            coachFeedback:
              "Xuất sắc! Con đã hoàn thành cả 4 lượt chuyền bóng hội thoại và kết hợp nhập vai linh hoạt cùng bạn!",
            coreForYoungest: true,
          },
          {
            optionId: "b",
            replyText: "Giật lại tàu ngay khi chưa đến ga và bảo nghỉ chơi.",
            emoji: "✋",
            keepsBallRolling: false,
            coachFeedback:
              "Đoàn tàu chỉ còn vài xăng-ti-mét nữa là tới ga Vườn Hoa rồi, mình hoàn tất chuyến tàu êm đẹp cùng bạn nhé!",
            coreForYoungest: true,
          },
          {
            optionId: "c",
            replyText: "Bỏ mặc bạn đang nói để đếm kiến dưới đất.",
            emoji: "🐜",
            keepsBallRolling: false,
            coachFeedback:
              "Đáp lại lời khen thân tình của Bạn Hà trước khi kết thúc ván chơi sẽ làm tình bạn thêm bền chặt!",
          },
        ],
      },
    ],
  },
];
