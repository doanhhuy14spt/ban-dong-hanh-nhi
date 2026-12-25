import { getPrioritizedStoriesForChild } from "@/data/fallback-stories";
import { SPECIAL_INTEREST_OPTIONS } from "@/data/screening-questions";
import { MANDATORY_MEDICAL_DISCLAIMER } from "@/lib/ai/prompts";
import type {
  AgeGroup,
  BehaviorOverviewMetrics,
  DomainScoreDetail,
  ParentCoachAdvice,
  ParentHomeActivity,
  ParentInsightReportData,
  ScreeningDomainCode,
  SensoryFlags,
  SocialStory,
  SpecialInterest,
  SupportTier,
  VisualPrepJourneyData,
} from "@/types";

/**
 * Dự phòng ngoại tuyến cho Tác nhân AI Số 1 (Hạng mục 6.4 - MASTER BLUEPRINT):
 * Trả về câu chuyện 4 cảnh khớp sở thích và độ tuổi của bé ngay lập tức mà không bao giờ báo lỗi kỹ thuật.
 */
export function buildOfflineFallbackStory(params: {
  ageGroup: AgeGroup;
  specialInterest: SpecialInterest;
  targetSkill?: string;
}): SocialStory {
  const ordered = getPrioritizedStoriesForChild(
    [params.specialInterest],
    params.ageGroup
  );
  const picked = ordered[0];

  return {
    ...picked,
    id: `fallback-story-${Date.now()}`,
  };
}

/**
 * Dự phòng ngoại tuyến cho Tác nhân AI Số 2:
 * Dựng Báo cáo phân tích đa chiều 7 phần cá nhân hóa theo đúng điểm 5 trục, 4 chỉ số hành vi và sở thích của bé.
 */
export function buildOfflineFallbackReport(params: {
  nickname: string;
  ageGroup: AgeGroup;
  specialInterests: SpecialInterest[];
  sensoryFlags: SensoryFlags;
  totalScore: number;
  supportTier: SupportTier;
  domainScores: Record<ScreeningDomainCode, DomainScoreDetail>;
  behaviorMetrics: BehaviorOverviewMetrics;
}): ParentInsightReportData {
  const interestMeta = SPECIAL_INTEREST_OPTIONS.find((opt) =>
    params.specialInterests.includes(opt.id)
  ) ?? {
    id: "dinosaur",
    label: "Khủng long",
    emoji: "🦕",
    description: "",
  };

  const domains = Object.values(params.domainScores);
  const sortedByStrength = [...domains].sort(
    (a, b) => b.strengthScore - a.strengthScore
  );
  const sortedByNeed = [...domains].sort((a, b) => b.rawScore - a.rawScore);

  const childStrengths: string[] = sortedByStrength
    .slice(0, 2)
    .map(
      (d) =>
        `${params.nickname} thể hiện nền tảng tích cực ở lĩnh vực "${d.label}" (độ vững vàng đạt ${d.strengthScore}%).`
    );

  childStrengths.push(
    `Trẻ có niềm yêu thích rõ nét với chủ đề "${interestMeta.label}" — đây là cầu nối tuyệt vời để cha mẹ khơi gợi giao tiếp hai chiều tự nhiên tại nhà.`
  );

  if (params.behaviorMetrics.selfRegulationCount > 0) {
    childStrengths.push(
      `Trong quá trình chơi, bé đã chủ động sử dụng Góc Bình Yên ${params.behaviorMetrics.selfRegulationCount} lần để hít thở điều hòa cảm xúc — tín hiệu rất đáng khích lệ về tự nhận thức bản thân.`
    );
  }

  const areasForSupport = sortedByNeed.slice(0, 3).map((d) => ({
    domainName: d.label,
    observation: `Điểm quan sát hiện tại là ${d.rawScore}/15 (độ vững vàng ${d.strengthScore}%), cho thấy bé đôi lúc cần thêm thời gian và gợi ý trực quan trong sinh hoạt hàng ngày.`,
    practicalTip:
      d.domain === "sensory_processing"
        ? "Chuẩn bị sẵn góc yên tĩnh tại nhà, cắt bỏ mác quần áo gây cộm và báo trước cho bé trước khi bước vào không gian đông người."
        : d.domain === "cognitive_flexibility"
          ? "Sử dụng bảng lịch trình bằng hình vẽ 3 – 4 bước mỗi ngày và thông báo nhẹ nhàng trước 5 phút mỗi khi chuyển đổi hoạt động."
          : `Làm mẫu các câu thoại ngắn gọn, rõ nghĩa gắn với chủ đề ${interestMeta.label} và khen ngợi cụ thể ngay khi bé phản hồi.`,
  }));

  const bm = params.behaviorMetrics;
  const crossParts: string[] = [];
  if (bm.emotionRecognitionRate !== null) {
    crossParts.push(
      `tỷ lệ nhận diện cảm xúc ngay lần chạm đầu trong trò chơi đạt ${bm.emotionRecognitionRate}%`
    );
  }
  if (bm.ruleSwitchAdaptationRate !== null) {
    crossParts.push(
      `mức độ thích nghi ở 3 lượt đầu sau khi đổi luật đạt ${bm.ruleSwitchAdaptationRate}%`
    );
  }
  if (bm.averageThinkingTimeSec !== null) {
    crossParts.push(
      `thời gian suy nghĩ trung bình sau khi nghe hết câu hỏi là ${bm.averageThinkingTimeSec} giây`
    );
  }

  const crossAnalysisInsight =
    crossParts.length > 0
      ? `Đối chiếu giữa quan sát của gia đình (tổng điểm ${params.totalScore}/75) và trải nghiệm thực tế của ${params.nickname} trong Khu Vườn Tinh Tú (${crossParts.join(", ")}): khi thông tin được trình bày trực quan, không bị áp lực thời gian và có giọng đọc êm dịu, trẻ có khả năng tập trung quan sát và hợp tác rất tích cực.${
          bm.needsVisualTransitionCue
            ? " Riêng ở bước chuyển luật đột ngột, bé vẫn có xu hướng bám theo quy tắc cũ ở vài lượt đầu, tương đồng với nhu cầu cần được báo trước bằng hình ảnh trước khi đổi lịch trình."
            : ""
        }`
      : `Hiện tại báo cáo được tổng hợp từ bảng quan sát 25 câu hỏi của gia đình (tổng điểm ${params.totalScore}/75). Phụ huynh có thể mời ${params.nickname} tham gia thêm 3 trò chơi trong Khu Vườn Tinh Tú để hệ thống đối chiếu sâu hơn với tốc độ phản hồi và khả năng đổi luật thực tế của bé.`;

  const homeActivities: ParentHomeActivity[] = [
    {
      title: `Trò chuyện chuyền bóng cùng bạn ${interestMeta.label}`,
      durationMinutes: 15,
      targetSkill: "Giao tiếp xã hội và hội thoại qua lại hai chiều",
      howToPlay: `Bố mẹ và ${params.nickname} ngồi đối diện, lăn nhẹ một quả bóng mềm qua lại. Ai nhận bóng sẽ nói 1 câu ngắn về chủ đề ${interestMeta.label} rồi hỏi người kia một câu đơn giản để duy trì 3 – 4 lượt hội thoại liên tiếp.`,
    },
    {
      title: "Chiếc gương biểu cảm gia đình",
      durationMinutes: 15,
      targetSkill: "Nhận diện cảm xúc và Thuyết tâm trí",
      howToPlay:
        "Bố mẹ và bé cùng ngồi trước gương hoặc đối diện nhau, lần lượt làm nét mặt Vui, Ngạc nhiên, Hồi hộp, Hơi mệt trong các tình huống quen thuộc ở trường để bé đoán cảm xúc và tập nói câu hỏi thăm phù hợp.",
    },
    {
      title: `Trạm điều phối đổi luật vui nhộn (${interestMeta.label})`,
      durationMinutes: 15,
      targetSkill: "Tính linh hoạt nhận thức khi thay đổi quy tắc",
      howToPlay: `Dùng các thẻ hình hoặc đồ chơi ${interestMeta.label} nhiều màu. 5 phút đầu hai mẹ con phân loại theo Màu sắc; sau đó vỗ tay báo hiệu "Đổi luật mới!" và chuyển sang phân loại theo Kích thước lớn – nhỏ.`,
    },
    {
      title: "Hộp kho báu giác quan bình yên",
      durationMinutes: 15,
      targetSkill: "Xử lý và tự điều hòa giác quan",
      howToPlay:
        "Cùng bé trang trí một góc nhỏ yên tĩnh trong phòng với gối mềm, sách tranh và tập thổi bong bóng xà phòng thật chậm theo nhịp 4 giây hít vào – 2 giây giữ – 4 giây thở ra để bé biết cách tự thư giãn khi mệt.",
    },
    {
      title: "Đóng vai xin nhập cuộc chơi và chờ đến lượt",
      durationMinutes: 15,
      targetSkill: "Tương tác bạn bè và kiểm soát xung động",
      howToPlay: `Bố mẹ và bé dùng mô hình ${interestMeta.label} đóng vai giờ ra chơi ở lớp: tập gõ cửa nhẹ hoặc mỉm cười nói câu mẫu "Cho tớ chơi chung lượt tiếp theo với nhé!" và đếm từ 1 đến 10 khi luân phiên xếp hình.`,
    },
  ];

  const professionalGuidance =
    params.supportTier === "deep_blue"
      ? `Với tổng điểm sàng lọc hiện tại (${params.totalScore}/75 – Ngưỡng Xanh Dương Đậm), gia đình nên sắp xếp đưa ${params.nickname} đi thăm khám và đánh giá phát triển chuyên sâu tại Khoa Tâm lý / Tâm thần Nhi của các bệnh viện nhi tuyến trung ương hoặc trung tâm tâm lý lâm sàng uy tín, đồng thời mang theo bản in báo cáo này để bác sĩ tham khảo.`
      : params.supportTier === "amber"
        ? `Với tổng điểm ${params.totalScore}/75 (Ngưỡng Vàng Ấm), gia đình nên duy trì đều đặn 5 hoạt động tương tác không màn hình 15 phút mỗi ngày, trao đổi thêm với giáo viên chủ nhiệm tại lớp và thực hiện sàng lọc theo dõi lại sau 1 – 2 tháng (hoặc tham vấn chuyên gia sớm nếu các biểu hiện giác quan/chuyển tiếp ảnh hưởng đến việc học ở trường).`
        : `Với tổng điểm ${params.totalScore}/75 (Ngưỡng Xanh Ngọc), sự phát triển giao tiếp xã hội của ${params.nickname} nhìn chung thuận lợi. Gia đình hãy tiếp tục đồng hành qua các hoạt động trò chuyện, đọc sách và vui chơi ngoài trời mỗi ngày để bồi đắp trí tuệ cảm xúc cho con.`;

  return {
    overallSummary: `Hồ sơ của ${params.nickname} (nhóm ${params.ageGroup} tuổi) ghi nhận nhiều tiềm năng tích cực khi được tiếp cận qua sở thích "${interestMeta.label}", đồng thời chỉ ra một số nhóm kỹ năng xã hội – giác quan mà gia đình và nhà trường có thể nhẹ nhàng đồng hành bồi dưỡng mỗi ngày.`,
    childStrengths,
    areasForSupport,
    crossAnalysisInsight,
    homeActivities,
    professionalGuidance,
    medicalDisclaimer: MANDATORY_MEDICAL_DISCLAIMER,
  };
}

/**
 * Dự phòng ngoại tuyến cho Tác nhân AI Số 3: Cố Vấn Đồng Hành Tình Huống 24/7
 */
export function buildOfflineParentCoachAdvice(params: {
  questionText: string;
  nickname: string;
  ageGroup: AgeGroup;
  specialInterests: SpecialInterest[];
  sensoryFlags: SensoryFlags;
}): ParentCoachAdvice {
  const interestMeta =
    SPECIAL_INTEREST_OPTIONS.find((opt) =>
      params.specialInterests.includes(opt.id)
    ) ?? SPECIAL_INTEREST_OPTIONS[0];
  const q = params.questionText.toLowerCase();

  if (
    q.includes("siêu thị") ||
    q.includes("đông người") ||
    q.includes("ồn") ||
    q.includes("bịt tai") ||
    q.includes("khóc")
  ) {
    return {
      situationTitle: `Hỗ trợ ${params.nickname} giảm quá tải giác quan nơi đông người`,
      childPerspectiveExplanation: `Ở những không gian nhiều ánh đèn, tiếng loa và dòng người di chuyển như siêu thị hay sân trường giờ tan học, hệ thần kinh thính giác – thị giác của ${params.nickname} phải xử lý quá nhiều tín hiệu cùng lúc. Việc con bịt tai hoặc khóc lớn là phản xạ tự vệ tự nhiên khi “cốc nước giác quan” bị tràn, không phải con cố tình ăn vạ.`,
      immediateActionSteps: [
        `Đưa ${params.nickname} tách ngay ra một góc yên tĩnh, ít ánh đèn chói (như hành lang vắng, ghế đá ngoài hiên hoặc trong xe gia đình) và hạn chế hỏi dồn nhiều câu lúc này.`,
        "Đứng hơi chếch bên cạnh thay vì nhìn chằm chằm trực diện, dùng giọng trầm khẽ xác nhận an toàn và mời con đeo chụp tai giảm ồn hoặc ôm món đồ nhỏ quen thuộc.",
        "Cùng con hít thở chậm 4 giây hít vào – 4 giây thở ra; chỉ trò chuyện lại khi nhịp thở và vai của con đã thả lỏng hoàn toàn.",
      ],
      sampleVietnameseScript: `Bố/mẹ biết ở đây ồn quá làm tai ${params.nickname} khó chịu rồi. Hai mẹ con mình ra góc yên tĩnh đằng kia nghỉ 3 phút nhé, bố/mẹ luôn ở cạnh con.`,
      proactivePreventionTip: `Trước khi đi nơi đông người lần sau, hãy cho con xem trước 3 bức ảnh các điểm sẽ ghé, hẹn rõ thời gian ngắn vừa sức (ví dụ 20 phút) và mang theo tai nghe chống ồn cùng một thẻ hình ${interestMeta.label} nhỏ trong túi áo của bé.`,
      ethicalReminder: MANDATORY_MEDICAL_DISCLAIMER,
    };
  }

  if (
    q.includes("chuyển") ||
    q.includes("tắt") ||
    q.includes("dừng chơi") ||
    q.includes("đi tắm") ||
    q.includes("lịch trình")
  ) {
    return {
      situationTitle: `Giúp ${params.nickname} chuyển đổi hoạt động êm ái không căng thẳng`,
      childPerspectiveExplanation: `Khi đang tập trung sâu vào một hoạt động yêu thích (như xếp hình hoặc khám phá ${interestMeta.label}), não bộ của trẻ cần một “đoạn đường giảm tốc” để đóng lại mạch chú ý cũ trước khi mở mạch chú ý mới. Yêu cầu dừng đột ngột khiến trẻ cảm thấy mất kiểm soát và hẫng hụt.`,
      immediateActionSteps: [
        "Đừng giật đồ chơi hoặc tắt thiết bị ngay lập tức; hãy ngồi xuống cạnh con, khen một chi tiết con vừa làm được để kết nối cảm xúc trước.",
        `Báo trước mốc kết thúc gắn với hành động cụ thể thay vì khái niệm thời gian trừu tượng (ví dụ: “Con lắp nốt 2 mảnh ghép ${interestMeta.label} này rồi mình cho bạn ấy vào trạm nghỉ nhé”).`,
        "Dùng thẻ hình hoặc bảng Việc Trước – Việc Sau (Ví dụ: Trước là Cất đồ chơi vào giỏ -> Sau là Rửa tay mát và nghe kể chuyện).",
      ],
      sampleVietnameseScript: `${params.nickname} ghép đoàn tàu đẹp quá! Con cho tàu chạy nốt 2 vòng về nhà ga nghỉ ngơi nhé, xong rồi hai mẹ con mình đi tắm nước ấm thơm tho.`,
      proactivePreventionTip: `Xây dựng thói quen báo trước 2 nhịp (trước 5 phút và trước 1 phút) kết hợp đồng hồ cát trực quan hoặc bài hát chuyển tiếp quen thuộc để con luôn chủ động tâm thế.`,
      ethicalReminder: MANDATORY_MEDICAL_DISCLAIMER,
    };
  }

  if (
    q.includes("ăn") ||
    q.includes("món") ||
    q.includes("kén ăn") ||
    q.includes("nhai")
  ) {
    return {
      situationTitle: `Đồng hành cùng ${params.nickname} làm quen món ăn mới không áp lực`,
      childPerspectiveExplanation: `Nhiều trẻ có xúc giác vùng miệng rất nhạy cảm với độ nhám, độ dai, mùi hoặc màu sắc lạ của thực phẩm. Sự từ chối món mới xuất phát từ nỗi lo giác quan thật sự chứ không phải sự bướng bỉnh.`,
      immediateActionSteps: [
        "Giữ bầu không khí bàn ăn hoàn toàn thư giãn, tuyệt đối không ép đút hay dọa phạt vì căng thẳng sẽ làm trẻ càng khóa chặt phản xạ nuốt.",
        "Đặt một phần cực nhỏ món mới ở một đĩa nhỏ riêng biệt cạnh khay cơm quen thuộc (gọi là “Đĩa làm quen”) để món lạ không chạm vào món an toàn của con.",
        "Khuyến khích từng bước nhỏ: hôm nay chỉ cần nhìn, ngửi thơm hoặc chạm nhẹ bằng đầu đũa cũng đã được khen ngợi cụ thể.",
      ],
      sampleVietnameseScript: `Hôm nay trên bàn có món cà rốt hấp mềm màu cam xinh xắn. ${params.nickname} chưa cần ăn ngay đâu, con thử ngửi xem thơm mùi gì hoặc gắp 1 miếng nhỏ xíu khám phá nhé!`,
      proactivePreventionTip: `Mời con tham gia bước sơ chế nhẹ nhàng trong bếp (như nhặt rau, rửa quả hoặc bày đĩa hình ${interestMeta.label}) giúp con quen dần mùi và kết cấu thực phẩm trước giờ ăn.`,
      ethicalReminder: MANDATORY_MEDICAL_DISCLAIMER,
    };
  }

  return {
    situationTitle: `Hướng dẫn đồng hành bình tĩnh cùng ${params.nickname} trong tình huống thực tế`,
    childPerspectiveExplanation: `Ở lứa tuổi ${params.ageGroup}, khi gặp tình huống giao tiếp phức tạp hoặc yêu cầu chưa đủ tường minh, ${params.nickname} có thể chưa kịp tìm ra từ ngữ phù hợp để bày tỏ nhu cầu nên thể hiện qua hành vi hoặc sự rút lui. Khi người lớn giữ được sự điềm tĩnh, con sẽ mượn được cảm giác an toàn từ chính cha mẹ và thầy cô.`,
    immediateActionSteps: [
      "Tạm dừng 5 giây để hít thở sâu, hạ giọng nói chậm lại và giảm bớt các câu giải thích dài dòng hoặc câu hỏi “Tại sao con lại làm thế?”.",
      "Gọi tên cảm xúc giúp con bằng câu đơn ngắn gọn, đồng thời gợi ý con dùng thẻ giao tiếp hoặc chỉ tay nếu con đang khó nói thành lời.",
      `Hướng dẫn con thực hiện từng bước một theo kiểu làm mẫu trực quan, kết nối khéo léo với hình ảnh bạn ${interestMeta.label} mà con yêu thích.`,
    ],
    sampleVietnameseScript: `Mẹ/cô thấy ${params.nickname} đang bối rối ở bước này rồi. Mình hít thở nhẹ 1 nhịp nhé, mẹ/cô sẽ làm mẫu bước 1 thật chậm để hai ta cùng làm!`,
    proactivePreventionTip: `Diễn tập trước tình huống này 5 phút tại nhà lúc con đang vui vẻ thông qua trò đóng vai cùng mô hình ${interestMeta.label} hoặc đọc một câu chuyện xã hội 4 cảnh tương ứng.`,
    ethicalReminder: MANDATORY_MEDICAL_DISCLAIMER,
  };
}

/**
 * Dự phòng ngoại tuyến cho Tác nhân AI Số 4: Người Bạn Chuẩn Bị Sự Kiện Mới (Hành Trang Tinh Tú)
 */
export function buildOfflineVisualPrepJourney(params: {
  eventTopic: string;
  nickname: string;
  ageGroup: AgeGroup;
  specialInterest: SpecialInterest;
}): VisualPrepJourneyData {
  const interestMeta =
    SPECIAL_INTEREST_OPTIONS.find((o) => o.id === params.specialInterest) ??
    SPECIAL_INTEREST_OPTIONS[0];
  const topicLower = params.eventTopic.toLowerCase();

  if (topicLower.includes("cắt tóc")) {
    return {
      journeyTitle: "Hành Trang Đi Cắt Tóc Gọn Gàng Mát Mẻ",
      reassuringIntro: `Chào ${params.nickname}! Hôm nay mình cùng xem trước 4 bước đi cắt tóc nhé. Mọi thứ đều nhẹ nhàng như bạn ${interestMeta.label} đi tắm nắng thôi!`,
      steps: [
        {
          stepNumber: 1,
          stepTitle: "Bước 1: Chuẩn bị ở nhà trước khi đi",
          childFriendlyText: `${params.nickname} mặc chiếc áo thun mềm quen thuộc và có thể cầm theo một mô hình ${interestMeta.label} nhỏ bỏ túi cùng bố mẹ tới tiệm.`,
          sensoryNote:
            "Mình mang sẵn một chiếc khăn bông mềm của riêng con để lau tóc con cho thật êm nhé.",
          iconEmoji: "👕",
        },
        {
          stepNumber: 2,
          stepTitle: "Bước 2: Ngồi ghế êm và quàng áo choàng",
          childFriendlyText:
            "Khi tới tiệm, bác thợ cắt tóc mỉm cười chào con. Con ngồi lên ghế và quàng tấm vải mềm để tóc vụn không rơi vào cổ áo.",
          sensoryNote:
            "Tấm áo choàng chỉ chạm nhẹ quanh cổ thôi; nếu hơi chật con bảo bố mẹ nới lỏng ngay nhé.",
          iconEmoji: "🪑",
        },
        {
          stepNumber: 3,
          stepTitle: "Bước 3: Tiếng kéo lách tách làm tóc gọn đẹp",
          childFriendlyText:
            "Bác thợ xịt chút sương nước mát và dùng kéo tỉa nhẹ phần tóc dài. Cắt tóc hoàn toàn không đau một chút nào đâu!",
          sensoryNote:
            "Con sẽ nghe tiếng kéo kêu lách tách hoặc tiếng tông đơ kêu vo vo êm nhẹ quanh tai trong vài phút.",
          iconEmoji: "✂️",
        },
        {
          stepNumber: 4,
          stepTitle: "Bước 4: Phủi sạch tóc vụn và về nhà vui vẻ",
          childFriendlyText:
            "Cắt xong rồi! Mình phủi sạch tóc bằng khăn bông mềm, soi gương ngắm mái tóc mới mát mẻ và về nhà tắm nước ấm.",
          sensoryNote:
            "Sau khi tắm hoặc lau khăn ấm xong, cổ và vai con sẽ mát rượi, hết hẳn cảm giác nhột!",
          iconEmoji: "🌟",
        },
      ],
      braveMantra:
        "Kéo kêu lách tách thật êm, tóc con gọn mát — bình yên mỉm cười!",
    };
  }

  if (topicLower.includes("khám răng") || topicLower.includes("nha sĩ") || topicLower.includes("bác sĩ")) {
    return {
      journeyTitle: "Hành Trang Đi Khám Răng Cùng Bác Sĩ Hiền",
      reassuringIntro: `Chào ${params.nickname}! Đi khám răng giúp hàm răng trắng khỏe như bạn ${interestMeta.label}. Mình xem trước 4 bước rõ ràng nhé!`,
      steps: [
        {
          stepNumber: 1,
          stepTitle: "Bước 1: Đánh răng thơm tho trước khi khởi hành",
          childFriendlyText: `Ở nhà, ${params.nickname} chải răng sạch sẽ và nắm tay bố mẹ đến phòng khám nha khoa thân thiện.`,
          sensoryNote:
            "Phòng khám rất sạch sẽ và mát mẻ, có mùi hương bạc hà thoang thoảng dễ chịu.",
          iconEmoji: "🪥",
        },
        {
          stepNumber: 2,
          stepTitle: "Bước 2: Ngồi lên chiếc ghế phi thuyền êm ái",
          childFriendlyText:
            "Bác sĩ mời con ngồi lên chiếc ghế dài êm như ghế phi thuyền, ghế sẽ từ từ ngả nhẹ ra sau một chút.",
          sensoryNote:
            "Phía trên có chiếc đèn sáng chiếu vào miệng để bác sĩ nhìn rõ; con có thể đeo kính râm dịu mắt nếu muốn.",
          iconEmoji: "💺",
        },
        {
          stepNumber: 3,
          stepTitle: "Bước 3: Há miệng chữ A cho bác sĩ đếm răng",
          childFriendlyText:
            "Con há miệng tròn chữ A để bác sĩ dùng chiếc gương tròn nhỏ xíu soi và đếm từng chiếc răng xinh.",
          sensoryNote:
            "Chiếc gương nhỏ chỉ chạm rất khẽ vào răng, bố mẹ vẫn nắm bàn tay con suốt lúc đếm răng.",
          iconEmoji: "🦷",
        },
        {
          stepNumber: 4,
          stepTitle: "Bước 4: Súc miệng nước mát và chào bác sĩ ra về",
          childFriendlyText:
            "Đếm răng xong rồi! Con súc miệng bằng cốc nước sạch, nhận lời khen của bác sĩ và cùng bố mẹ về nhà chơi.",
          sensoryNote:
            "Hàm răng sạch bóng dễ chịu, con đã hoàn thành xuất sắc chuyến thăm bác sĩ hiền!",
          iconEmoji: "🏅",
        },
      ],
      braveMantra:
        "Há miệng chữ A thật ngoan, bác sĩ đếm răng nhẹ nhàng xong ngay!",
    };
  }

  if (topicLower.includes("dã ngoại") || topicLower.includes("tham quan")) {
    return {
      journeyTitle: "Hành Trang Đi Dã Ngoại Vui Khỏe Cùng Lớp",
      reassuringIntro: `Sắp tới ngày đi dã ngoại cùng cô giáo và các bạn rồi! ${params.nickname} cùng xem trước 4 chặng hành trình để chuyến đi thật an tâm nhé!`,
      steps: [
        {
          stepNumber: 1,
          stepTitle: "Bước 1: Chuẩn bị ba lô nhỏ từ ở nhà",
          childFriendlyText: `${params.nickname} xếp bình nước mát, mũ rộng vành và khăn giấy vào ba lô, đeo thẻ tên ngay ngắn lên áo đồng phục.`,
          sensoryNote:
            "Con có thể để sẵn chụp tai êm hoặc chiếc móc khóa hình " +
            interestMeta.label +
            " trên quai ba lô để thấy thân quen.",
          iconEmoji: "🎒",
        },
        {
          stepNumber: 2,
          stepTitle: "Bước 2: Xếp hàng lên chuyến xe của lớp",
          childFriendlyText:
            "Tới sân trường, con nắm tay bạn cùng đôi đi theo cô giáo lên xe ô tô, ngồi đúng ghế của mình và thắt dây an toàn.",
          sensoryNote:
            "Trên xe các bạn có thể trò chuyện hơi rộn ràng; con nhìn cảnh cây xanh bên cửa sổ và hít thở êm nhé.",
          iconEmoji: "🚌",
        },
        {
          stepNumber: 3,
          stepTitle: "Bước 3: Tham quan và ăn trưa dưới bóng cây",
          childFriendlyText:
            "Đến điểm dã ngoại, cả lớp đi theo hàng ngắm cây cỏ, chơi trò chơi tập thể nhẹ nhàng rồi rửa tay ăn bữa trưa ngon miệng.",
          sensoryNote:
            "Nếu nắng ấm hoặc muốn nghỉ chân, con chỉ cần nói với cô giáo để ngồi nghỉ ở lều mát bên cạnh cô.",
          iconEmoji: "🌳",
        },
        {
          stepNumber: 4,
          stepTitle: "Bước 4: Lên xe trở về trường gặp bố mẹ",
          childFriendlyText:
            "Buổi chiều, cả lớp kiểm tra đủ đồ dùng trong ba lô, lên xe quay về trường và bố mẹ đã chờ sẵn đón con về nhà!",
          sensoryNote:
            "Về tới ngôi nhà thân quen, con có đầy ắp chuyện vui để kể cho cả nhà nghe!",
          iconEmoji: "🏡",
        },
      ],
      braveMantra:
        "Đi cùng cô giáo theo hàng, biết rõ bốn bước — vững vàng vui chơi!",
    };
  }

  return {
    journeyTitle: `Hành Trang Bình Yên: ${params.eventTopic}`,
    reassuringIntro: `Chào ${params.nickname}! Khi mình biết rõ 4 bước từ lúc chuẩn bị đến lúc hoàn thành, sự kiện “${params.eventTopic}” sẽ thật quen thuộc và ấm áp như có bạn ${interestMeta.label} đồng hành!`,
    steps: [
      {
        stepNumber: 1,
        stepTitle: "Bước 1: Chuẩn bị thong thả trước giờ bắt đầu",
        childFriendlyText: `${params.nickname} cùng bố mẹ xem lại lịch trình, mặc trang phục mềm mại dễ chịu và chuẩn bị sẵn đồ dùng cần thiết.`,
        sensoryNote: `Con có thể mang theo một vật nhỏ quen thuộc chủ đề ${interestMeta.label} để cảm thấy an tâm.`,
        iconEmoji: "📅",
      },
      {
        stepNumber: 2,
        stepTitle: "Bước 2: Làm quen không gian thật nhẹ nhàng",
        childFriendlyText:
          "Khi bắt đầu sự kiện, con đứng cạnh bố mẹ hoặc cô giáo vài phút để quan sát xung quanh và chào hỏi mọi người bằng nụ cười nhẹ.",
        sensoryNote:
          "Bố mẹ sẽ chỉ trước cho con một góc yên tĩnh gần đó để con có thể ra nghỉ chân bất cứ lúc nào thấy hơi ồn.",
        iconEmoji: "👋",
      },
      {
        stepNumber: 3,
        stepTitle: "Bước 3: Tham gia từng hoạt động vừa sức",
        childFriendlyText: `Con thực hiện lần lượt phần việc của mình thật bình tĩnh. Nếu có điều gì chưa rõ, con chỉ cần giơ tay hoặc nói nhỏ với người lớn bên cạnh.`,
        sensoryNote:
          "Khi thấy hồi hộp, con hít vào bằng mũi 4 nhịp êm như ngửi hương hoa rồi thở ra thật chậm nhé.",
        iconEmoji: "🌿",
      },
      {
        stepNumber: 4,
        stepTitle: "Bước 4: Hoàn thành trọn vẹn và thư giãn quen thuộc",
        childFriendlyText: `Khi sự kiện khép lại, ${params.nickname} chào tạm biệt, trở về góc sinh hoạt thân quen và tận hưởng thời gian thư giãn yêu thích!`,
        sensoryNote:
          "Cảm giác tự hào và nhẹ nhõm lan tỏa vì con đã làm chủ trọn vẹn cả 4 bước!",
        iconEmoji: "⭐",
      },
    ],
    braveMantra:
      "Mình biết trước bốn bước rồi, hít vào êm ái — mỉm cười tự tin!",
  };
}
