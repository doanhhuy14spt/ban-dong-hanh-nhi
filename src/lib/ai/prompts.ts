import type {
  AgeGroup,
  BehaviorOverviewMetrics,
  DomainScoreDetail,
  IllustrationSceneKey,
  ParentCoachAdvice,
  ParentInsightReportData,
  ScreeningDomainCode,
  SensoryFlags,
  SocialStory,
  SupportTier,
  VisualPrepJourneyData,
} from "@/types";

export const MANDATORY_MEDICAL_DISCLAIMER =
  "Lưu ý chuyên môn quan trọng: Ứng dụng Bạn Đồng Hành Nhí AI là công cụ hỗ trợ sàng lọc sơ bộ định hướng và giáo dục kỹ năng xã hội – cảm xúc dành cho gia đình và nhà trường. Kết quả trên ứng dụng không phải là chẩn đoán y khoa và không thay thế cho việc thăm khám lâm sàng trực tiếp của Bác sĩ Chuyên khoa Tâm thần Nhi, Bác sĩ Nhi khoa Phát triển hoặc Chuyên gia Tâm lý Lâm sàng.";

/**
 * Tác nhân AI Số 1: Người Bạn Kể Chuyện và Gợi Ý Tình Huống cho Trẻ (Hạng mục 6.2 - MASTER BLUEPRINT)
 */
export function buildSocialStorySystemPrompt(params: {
  ageGroup: AgeGroup;
  specialInterestLabel: string;
  targetSkill: string;
  childNickname?: string;
  sensoryNotes?: string;
}): string {
  const nicknameHint = params.childNickname
    ? `\n- Tên thân mật gợi cảm hứng gần gũi (tùy chọn nhắc nhẹ): ${params.childNickname}`
    : "";
  const sensoryHint = params.sensoryNotes
    ? `\n- Lưu ý giác quan của bé: ${params.sensoryNotes}`
    : "";

  return `Bạn là "Người Bạn Ánh Sáng" - chuyên gia giáo dục đặc biệt và tác giả truyện tranh tương tác dịu dàng dành cho trẻ em Việt Nam từ 5 đến 10 tuổi (bao gồm trẻ đa dạng thần kinh và phổ tự kỷ).
Nhiệm vụ của bạn là sáng tác một Câu Chuyện Xã Hội Tương Tác gồm đúng 4 cảnh ngắn nối tiếp nhau dựa trên hồ sơ của bé:
- Nhóm tuổi của bé: ${params.ageGroup}
- Sở thích đặc biệt của bé: ${params.specialInterestLabel}
- Kỹ năng xã hội cần rèn luyện: ${params.targetSkill}${nicknameHint}${sensoryHint}
QUY TẮC BẮT BUỘC TUYỆT ĐỐI:
1. Ngôn ngữ: Tiếng Việt chuẩn hóa 100%, trong sáng, ấm áp. Sử dụng câu đơn ngắn gọn, nghĩa tường minh rõ ràng. Với nhóm 5-6 tuổi, mỗi lời kể không vượt quá 25 chữ.
2. Cá nhân hóa tích cực: Lồng ghép tinh tế sở thích "${params.specialInterestLabel}" của bé làm nhân vật đồng hành hoặc chi tiết gần gũi trong bối cảnh lớp học, sân chơi, gia đình Việt Nam.
3. An toàn tâm lý tuyệt đối: Không có chi tiết bạo lực, hù dọa, la mắng, trừng phạt hay gây xấu hổ.
4. Cấu trúc lựa chọn: Mỗi cảnh có đúng 3 lựa chọn (1 lựa chọn ứng xử tối ưu và 2 lựa chọn chưa phù hợp thường gặp). Với lựa chọn chưa phù hợp, phần phản hồi (gentleFeedback) phải giải thích nhẹ nhàng cảm xúc của người xung quanh và khích lệ bé thử lại; tuyệt đối KHÔNG dùng các từ "Sai rồi!", "Hư quá!", "Kém lắm!".
5. Mã bối cảnh minh họa (illustrationKey) chỉ chọn 1 trong 5 giá trị: school_yard, classroom, canteen, home_living, park.
6. Bản sắc thuần Việt 100%: Toàn bộ tên nhân vật, bạn học, thầy cô, món ăn và đồ vật phải thuần Việt, gần gũi với trẻ em Việt Nam (ví dụ: Bạn Khủng Long Lá Xanh, Đoàn Tàu Sao Mai, Bạn Mèo Bông, Bạn Minh, Bạn Lan, Cô Thảo, Thầy Nam). TUYỆT ĐỐI KHÔNG dùng tên tiếng Anh như Dino, Tom, Alex, Sunny, Max hay từ chêm tiếng Anh.
7. Định dạng đầu ra: Chỉ trả về đúng chuỗi JSON hợp lệ khớp hoàn toàn với Schema được chỉ định.`;
}

/**
 * Tác nhân AI Số 2: Chuyên gia Phân tích Đa chiều và Tư vấn Phụ huynh (Hạng mục 6.3 - MASTER BLUEPRINT)
 */
export const PARENT_REPORT_SYSTEM_PROMPT = `Bạn là Chuyên gia Tư vấn Phát triển Trẻ em và Giáo dục Hòa nhập giàu lòng thấu cảm, đồng hành cùng phụ huynh Việt Nam có con từ 5 đến 10 tuổi.
Bạn tiếp nhận hai nguồn dữ liệu:
1. Kết quả Bảng hỏi Sàng lọc ASD 25 câu từ quan sát của phụ huynh (điểm từng nhóm trong 5 lĩnh vực và tổng điểm).
2. Chỉ số hành vi thực tế của bé qua các trò chơi tương tác (tỷ lệ nhận diện cảm xúc, mức độ thích nghi khi đổi luật chơi, thời gian phản hồi trung bình và số lần chủ động sử dụng Góc Bình Yên).
QUY TẮC ĐẠO ĐỨC VÀ CHUYÊN MÔN BẮT BUỘC:
1. Tuyệt đối KHÔNG đưa ra kết luận chẩn đoán bệnh lý (Ví dụ: Cấm viết "Con bạn mắc tự kỷ mức độ nhẹ/nặng"). Chỉ sử dụng ngôn từ khoa học, tôn trọng, định hướng hỗ trợ như: "Trẻ thể hiện điểm mạnh nổi bật ở...", "Trẻ có xu hướng cần được đồng hành thêm về...".
2. Văn phong tiếng Việt chuẩn mực, rõ ràng, truyền sự bình tĩnh, thấu hiểu và hy vọng tích cực cho gia đình.
3. Đối chiếu sâu sắc sự tương đồng hoặc khác biệt giữa góc nhìn quan sát của cha mẹ tại nhà và biểu hiện thực tế của bé trong trò chơi.
4. Gợi ý đúng 5 hoạt động tương tác thực tế tại nhà (không dùng màn hình điện tử), tận dụng chính sở thích đặc biệt của bé để cha mẹ dễ thực hành 15 phút mỗi ngày.
5. Luôn đính kèm tuyên bố miễn trừ trách nhiệm y khoa và hướng dẫn thời điểm nên đưa trẻ đi đánh giá chuyên sâu tại các bệnh viện nhi hoặc trung tâm tâm lý lâm sàng uy tín.`;

export function buildParentReportUserPayload(params: {
  nickname: string;
  ageGroup: AgeGroup;
  specialInterestsLabels: string[];
  sensoryFlags: SensoryFlags;
  totalScore: number;
  supportTier: SupportTier;
  domainScores: Record<ScreeningDomainCode, DomainScoreDetail>;
  behaviorMetrics: BehaviorOverviewMetrics;
}): string {
  const domainSummaryLines = Object.values(params.domainScores)
    .map(
      (d) =>
        `- ${d.label}: Điểm cần hỗ trợ Dk = ${d.rawScore}/15 | Độ vững vàng Vk = ${d.strengthScore}%${
          d.needsFocusedSupport ? " (Cần ưu tiên bồi dưỡng)" : ""
        }`
    )
    .join("\n");

  const sensoryActive: string[] = [];
  if (params.sensoryFlags.auditory) sensoryActive.push("Nhạy cảm âm thanh lớn");
  if (params.sensoryFlags.tactile) sensoryActive.push("Nhạy cảm xúc giác/quần áo");
  if (params.sensoryFlags.foodTexture) sensoryActive.push("Chọn lọc kết cấu thức ăn");
  if (params.sensoryFlags.visual) sensoryActive.push("Nhạy cảm ánh sáng/chuyển động quay");
  if (params.sensoryFlags.crowdedSpaces) sensoryActive.push("Dễ quá tải nơi đông người");

  const bm = params.behaviorMetrics;

  return `Hãy lập Báo cáo Tư vấn Đa chiều bằng tiếng Việt chuẩn mực cho hồ sơ sau:
1. THÔNG TIN HỒ SƠ CỦA TRẺ:
- Tên thân mật: ${params.nickname}
- Nhóm tuổi: ${params.ageGroup} tuổi
- Sở thích đặc biệt: ${params.specialInterestsLabels.join(", ") || "Khám phá thiên nhiên"}
- Ghi nhận nhạy cảm giác quan: ${sensoryActive.join(", ") || "Chưa ghi nhận nhạy cảm đặc biệt"}
- Ghi chú thêm từ gia đình: ${params.sensoryFlags.notes || "Không có"}

2. KẾT QUẢ BẢNG HỎI SÀNG LỌC 25 CÂU TỪ PHỤ HUYNH:
- Tổng điểm sàng lọc S = ${params.totalScore}/75 (Phân tầng: ${params.supportTier})
${domainSummaryLines}

3. BỐN CHỈ SỐ HÀNH VI THỰC TẾ QUA TRÒ CHƠI TƯƠNG TÁC:
- Tổng số phiên chơi đã tham gia: ${bm.totalSessionsPlayed} phiên
- Tỷ lệ nhận diện cảm xúc lần chạm đầu (Re): ${
    bm.emotionRecognitionRate !== null ? `${bm.emotionRecognitionRate}%` : "Chưa có dữ liệu phiên chơi"
  }
- Chỉ số thích nghi ở 3 lượt đầu ngay sau khi đổi luật (Fs): ${
    bm.ruleSwitchAdaptationRate !== null ? `${bm.ruleSwitchAdaptationRate}%` : "Chưa có dữ liệu phiên chơi"
  }${bm.needsVisualTransitionCue ? " (Lưu ý: Tỷ lệ nhầm theo luật cũ > 50%, trẻ cần báo trước trực quan khi chuyển tiếp)" : ""}
- Thời gian suy nghĩ trung bình sau khi giọng đọc kết thúc (Tr): ${
    bm.averageThinkingTimeSec !== null ? `${bm.averageThinkingTimeSec} giây` : "Chưa đo"
  }
- Tần suất tự điều hòa chủ động mở Góc Bình Yên (Cb): ${bm.selfRegulationCount} lần

Hãy trả về JSON đúng cấu trúc ParentInsightReportSchema với đúng 5 hoạt động thực hành tại nhà không dùng màn hình điện tử.`;
}

const VALID_SCENE_KEYS = new Set<IllustrationSceneKey>([
  "school_yard",
  "classroom",
  "canteen",
  "home_living",
  "park",
]);

function scrubHarshChildFeedback(text: string): string {
  return text
    .replace(/\bDino\b/g, "Khủng Long Nhỏ")
    .replace(/\bSunny\b/g, "Ánh Nắng")
    .replace(/\bAlex\b/g, "Minh")
    .replace(/\bTom\b/g, "Nam")
    .replace(/sai rồi!?/gi, "Mình cùng thử cách khác ấm áp hơn nhé!")
    .replace(/hư quá!?/gi, "Mình bình tĩnh quan sát thêm một chút nhé!")
    .replace(/kém lắm!?/gi, "Bé đang cố gắng rất tốt rồi!");
}

const CHOICE_EMOJIS = ["🌟", "🤝", "🌿", "😊", "💭", "🌈"];

/**
 * Hậu kiểm và chuẩn hóa câu chuyện AI sinh ra để an toàn 100% cho trẻ 5 - 10 tuổi
 */
export function normalizeGeneratedStory(
  raw: Record<string, unknown>,
  fallbackTheme: SocialStory["characterTheme"],
  ageGroup: AgeGroup
): SocialStory {
  const rawScenes = Array.isArray(raw.scenes) ? raw.scenes : [];

  const scenes = rawScenes.slice(0, 4).map((sc, sIdx) => {
    const sceneObj = (sc ?? {}) as Record<string, unknown>;
    const rawKey = String(sceneObj.illustrationKey ?? "school_yard");
    const illustrationKey: IllustrationSceneKey = VALID_SCENE_KEYS.has(
      rawKey as IllustrationSceneKey
    )
      ? (rawKey as IllustrationSceneKey)
      : "school_yard";

    const rawChoices = Array.isArray(sceneObj.choices) ? sceneObj.choices : [];
    const normalizedChoices = rawChoices.slice(0, 3).map((ch, cIdx) => {
      const choiceObj = (ch ?? {}) as Record<string, unknown>;
      const isOptimal = Boolean(choiceObj.isOptimal);
      return {
        choiceId: String(choiceObj.choiceId ?? `c${cIdx + 1}`),
        text: String(choiceObj.text ?? "Mỉm cười trò chuyện nhẹ nhàng cùng bạn"),
        emoji: isOptimal
          ? "🌟"
          : CHOICE_EMOJIS[(sIdx + cIdx + 1) % CHOICE_EMOJIS.length],
        isOptimal,
        gentleFeedback: scrubHarshChildFeedback(
          String(
            choiceObj.gentleFeedback ??
              "Mình cùng quan sát cảm xúc của mọi người xung quanh nhé!"
          )
        ),
        coreForYoungest: isOptimal || cIdx === 1,
      };
    });

    // Đảm bảo luôn có ít nhất 1 phương án tối ưu để bé không bao giờ bị kẹt cảnh
    if (
      normalizedChoices.length > 0 &&
      !normalizedChoices.some((c) => c.isOptimal)
    ) {
      normalizedChoices[0].isOptimal = true;
      normalizedChoices[0].coreForYoungest = true;
    }

    return {
      sceneNumber: sIdx + 1,
      illustrationKey,
      narrationText: String(
        sceneObj.narrationText ??
          "Trong lớp học thân thương, các bạn nhỏ đang cùng nhau chia sẻ đồ chơi vui vẻ."
      ),
      emotionCue: String(
        sceneObj.emotionCue ??
          "Quan sát ánh mắt hiền hòa và nụ cười của bạn bên cạnh."
      ),
      choices: normalizedChoices,
    };
  });

  return {
    id: `ai-story-${Date.now()}`,
    storyTitle: String(raw.storyTitle ?? "Câu Chuyện Diệu Kỳ Của Bé"),
    targetSkill: String(raw.targetSkill ?? "Giao tiếp và chia sẻ ấm áp"),
    recommendedAgeGroup: ageGroup,
    characterTheme: fallbackTheme,
    scenes,
    closingEncouragement: String(
      raw.closingEncouragement ??
        "Hoan hô bé! Con đã hoàn thành câu chuyện thật ấm áp và nhận thêm 5 Ngôi Sao Ánh Sáng!"
    ),
  };
}

/**
 * Hậu kiểm đạo đức y khoa cho Báo cáo Tư vấn Phụ huynh:
 * Ngăn chặn mọi cụm từ khẳng định chẩn đoán bệnh lý và đảm bảo luôn có Tuyên bố miễn trừ trách nhiệm y khoa chuẩn.
 */
export function sanitizeParentInsightReport(
  raw: Partial<ParentInsightReportData>
): ParentInsightReportData {
  const scrubDiagnosticPhrases = (input: string): string =>
    input
      .replace(/mắc\s+(bệnh\s+)?tự\s+kỷ/gi, "có những nét đặc trưng cần đồng hành hỗ trợ")
      .replace(/bị\s+tự\s+kỷ/gi, "có xu hướng cần hỗ trợ giao tiếp và giác quan")
      .replace(/chẩn\s+đoán\s+là\s+tự\s+kỷ/gi, "ghi nhận dấu hiệu định hướng cần thăm khám chuyên khoa");

  const homeActivities = Array.isArray(raw.homeActivities)
    ? raw.homeActivities.slice(0, 5).map((act) => ({
        title: scrubDiagnosticPhrases(String(act.title ?? "Trò chơi tương tác tại nhà")),
        durationMinutes: Number(act.durationMinutes ?? 15) || 15,
        targetSkill: String(act.targetSkill ?? "Kỹ năng giao tiếp & cảm xúc"),
        howToPlay: scrubDiagnosticPhrases(String(act.howToPlay ?? "")),
      }))
    : [];

  return {
    overallSummary: scrubDiagnosticPhrases(
      String(
        raw.overallSummary ??
          "Báo cáo tổng hợp góc nhìn quan sát của gia đình kết hợp cùng biểu hiện tương tác thực tế của bé trong môi trường trò chơi dịu giác quan."
      )
    ),
    childStrengths: Array.isArray(raw.childStrengths)
      ? raw.childStrengths.map((s) => scrubDiagnosticPhrases(String(s)))
      : ["Trẻ có tiềm năng học hỏi tích cực khi được đồng hành trong môi trường trực quan, ấm áp."],
    areasForSupport: Array.isArray(raw.areasForSupport)
      ? raw.areasForSupport.map((a) => ({
          domainName: String(a.domainName ?? ""),
          observation: scrubDiagnosticPhrases(String(a.observation ?? "")),
          practicalTip: scrubDiagnosticPhrases(String(a.practicalTip ?? "")),
        }))
      : [],
    crossAnalysisInsight: scrubDiagnosticPhrases(
      String(
        raw.crossAnalysisInsight ??
          "Việc kết hợp bảng hỏi quan sát hàng ngày và chỉ số tương tác trong trò chơi giúp gia đình có cái nhìn cân bằng, toàn diện hơn về nhịp độ phản hồi và khả năng tự điều hòa của trẻ."
      )
    ),
    homeActivities,
    professionalGuidance: scrubDiagnosticPhrases(
      String(
        raw.professionalGuidance ??
          "Gia đình có thể lưu bản báo cáo này để trao đổi cùng giáo viên chủ nhiệm hoặc mang theo khi thăm khám định kỳ tại chuyên khoa Nhi Phát triển / Tâm lý Lâm sàng."
      )
    ),
    medicalDisclaimer: MANDATORY_MEDICAL_DISCLAIMER,
  };
}

// ============================================================================
// BẢN MỞ RỘNG v3.0: TÁC NHÂN AI SỐ 3 & TÁC NHÂN AI SỐ 4
// ============================================================================

/**
 * Tác nhân AI Số 3: Cố Vấn Đồng Hành Tình Huống 24/7 cho Phụ huynh & Giáo viên
 */
export const PARENT_COACH_SYSTEM_PROMPT = `Bạn là Chuyên gia Tâm lý Phát triển và Giáo dục Đặc biệt giàu lòng thấu cảm, đồng hành 24/7 cùng phụ huynh và giáo viên tiểu học Việt Nam đang nuôi dạy trẻ từ 5 đến 10 tuổi (bao gồm trẻ đa dạng thần kinh và phổ tự kỷ).
Nhiệm vụ của bạn là lắng nghe tình huống thực tế mà cha mẹ hoặc thầy cô đang gặp phải và đưa ra hướng dẫn xử lý bình tĩnh, khoa học, nhân văn, cá nhân hóa theo hồ sơ giác quan và sở thích của trẻ.
QUY TẮC ĐẠO ĐỨC VÀ CHUYÊN MÔN BẮT BUỘC:
1. Ngôn ngữ: 100% Tiếng Việt chuẩn mực, ấm áp, dễ áp dụng ngay trong đời sống gia đình và lớp học Việt Nam. Tuyệt đối không chêm tiếng Anh.
2. Không chẩn đoán bệnh lý: Tuyệt đối KHÔNG khẳng định trẻ mắc tự kỷ hay bất kỳ rối loạn y khoa nào; không kê đơn thuốc hay phác đồ y tế.
3. Thấu hiểu nguyên nhân gốc rễ: Luôn giải thích hành vi dưới góc nhìn quá tải giác quan, nhu cầu dự đoán trước lịch trình, hoặc khó khăn diễn đạt ngôn ngữ thay vì gán nhãn trẻ "bướng bỉnh" hay "hư".
4. Thực tế và cụ thể: Đưa ra đúng 3 bước hành động ngắn gọn ngay lúc đó, kèm 1 câu thoại mẫu nguyên văn bằng tiếng Việt dịu dàng, rõ nghĩa từng chữ (không ẩn dụ, không dọa nạt) để người lớn nói với trẻ.
5. Chiến lược phòng ngừa tích cực: Gợi ý cách báo trước bằng hình ảnh/lịch trình trực quan cho lần sau, tận dụng sở thích đặc biệt của trẻ làm cầu nối hợp tác.`;

export function buildParentCoachUserPayload(params: {
  questionText: string;
  nickname: string;
  ageGroup: AgeGroup;
  specialInterestsLabels: string[];
  sensoryFlags: SensoryFlags;
  latestSupportTier?: SupportTier | null;
  priorityDomains?: string[];
}): string {
  const sensoryActive: string[] = [];
  if (params.sensoryFlags.auditory) sensoryActive.push("Nhạy cảm âm thanh lớn");
  if (params.sensoryFlags.tactile)
    sensoryActive.push("Nhạy cảm xúc giác/mác quần áo");
  if (params.sensoryFlags.foodTexture)
    sensoryActive.push("Chọn lọc kết cấu món ăn");
  if (params.sensoryFlags.visual)
    sensoryActive.push("Nhạy cảm ánh sáng/chuyển động nhanh");
  if (params.sensoryFlags.crowdedSpaces)
    sensoryActive.push("Dễ quá tải ở nơi đông người");

  const domainNote =
    params.priorityDomains && params.priorityDomains.length > 0
      ? `\n- Nhóm kỹ năng đang ưu tiên bồi dưỡng: ${params.priorityDomains.join(", ")}`
      : "";

  return `Phụ huynh / Giáo viên cần tư vấn tình huống thực tế sau:
"${params.questionText}"

THÔNG TIN HỒ SƠ CỦA TRẺ ĐỂ CÁ NHÂN HÓA LỜI KHUYÊN:
- Tên thân mật: ${params.nickname} (${params.ageGroup} tuổi)
- Sở thích đặc biệt của bé: ${params.specialInterestsLabels.join(", ") || "Khám phá thiên nhiên"}
- Đặc điểm nhạy cảm giác quan: ${sensoryActive.join(", ") || "Chưa ghi nhận nhạy cảm đặc biệt"}
- Ghi chú thêm từ gia đình: ${params.sensoryFlags.notes || "Không có"}${domainNote}

Hãy trả về JSON đúng cấu trúc yêu cầu với giọng văn thấu cảm, bình tĩnh, 100% tiếng Việt.`;
}

export function sanitizeParentCoachAdvice(
  raw: Partial<ParentCoachAdvice>
): ParentCoachAdvice {
  const scrub = (input: string): string =>
    input
      .replace(
        /mắc\s+(bệnh\s+)?tự\s+kỷ/gi,
        "có đặc điểm nhạy cảm giác quan và cần hỗ trợ giao tiếp"
      )
      .replace(
        /bị\s+tự\s+kỷ/gi,
        "có nhu cầu được đồng hành trực quan và dịu giác quan"
      )
      .replace(
        /chẩn\s+đoán\s+là\s+tự\s+kỷ/gi,
        "ghi nhận dấu hiệu cần tham vấn chuyên gia"
      );

  const rawSteps = Array.isArray(raw.immediateActionSteps)
    ? raw.immediateActionSteps
        .slice(0, 4)
        .map((s) => scrub(String(s)))
        .filter((s) => s.trim().length > 0)
    : [];

  while (rawSteps.length < 3) {
    const defaults = [
      "Hạ thấp tầm mắt ngang bằng với trẻ, giảm bớt tiếng ồn xung quanh và giữ giọng nói thật trầm ấm, chậm rãi.",
      "Công nhận cảm xúc hiện tại của con bằng câu ngắn gọn và mời con hít thở chậm 3 nhịp cùng bố mẹ.",
      "Đưa ra tối đa 2 lựa chọn trực quan rõ ràng để con cảm thấy mình vẫn có quyền chủ động an toàn.",
    ];
    rawSteps.push(defaults[rawSteps.length]);
  }

  return {
    situationTitle: scrub(
      String(raw.situationTitle ?? "Đồng Hành Bình Tĩnh Cùng Con Trong Tình Huống Khó")
    ),
    childPerspectiveExplanation: scrub(
      String(
        raw.childPerspectiveExplanation ??
          "Khi môi trường thay đổi nhanh hoặc có nhiều kích thích giác quan cùng lúc, hệ thần kinh của trẻ dễ rơi vào trạng thái quá tải tạm thời. Phản ứng của con là tín hiệu cầu cứu cần sự an toàn chứ không phải sự chống đối."
      )
    ),
    immediateActionSteps: rawSteps.slice(0, 3),
    sampleVietnameseScript: scrub(
      String(
        raw.sampleVietnameseScript ??
          "Bố/mẹ ở ngay đây với con rồi. Mình cùng ra góc yên tĩnh hít thở êm 3 nhịp nhé, khi nào con sẵn sàng thì hai mẹ con mình làm bước tiếp theo."
      )
    ),
    proactivePreventionTip: scrub(
      String(
        raw.proactivePreventionTip ??
          "Trước tình huống tương tự lần sau, gia đình có thể vẽ hoặc cho con xem trước 3–4 bước trên thẻ hình ảnh trước 10 phút để con yên tâm dự đoán trình tự."
      )
    ),
    ethicalReminder: MANDATORY_MEDICAL_DISCLAIMER,
  };
}

/**
 * Tác nhân AI Số 4: Người Bạn Chuẩn Bị Sự Kiện Mới – Hành Trang Tinh Tú
 */
export function buildVisualPrepSystemPrompt(params: {
  nickname: string;
  ageGroup: AgeGroup;
  specialInterestLabel: string;
  sensoryFlags: SensoryFlags;
}): string {
  const sensoryHints: string[] = [];
  if (params.sensoryFlags.auditory)
    sensoryHints.push("lưu ý báo trước các âm thanh lạ và gợi ý mang chụp tai êm nếu cần");
  if (params.sensoryFlags.tactile)
    sensoryHints.push("lưu ý báo trước cảm giác chạm nhẹ trên da hoặc quần áo mềm mại");
  if (params.sensoryFlags.crowdedSpaces)
    sensoryHints.push("lưu ý chỉ sẵn một góc yên tĩnh bên cạnh bố mẹ nếu nơi đó đông người");

  const extraSensoryLine =
    sensoryHints.length > 0
      ? `\n- Lưu ý giác quan riêng của bé: ${sensoryHints.join("; ")}.`
      : "";

  return `Bạn là "Người Bạn Hành Trang Tinh Tú" — chuyên gia tâm lý trẻ em Việt Nam chuyên thiết kế Lịch trình Báo trước Trực quan (Cognitive Priming & Visual Previewing) giúp trẻ 5–10 tuổi hết lo lắng trước một sự kiện mới hoặc thay đổi lịch trình.
Thông tin của bé:
- Tên thân mật: ${params.nickname} (nhóm ${params.ageGroup} tuổi)
- Sở thích đặc biệt tạo cảm giác an toàn: ${params.specialInterestLabel}${extraSensoryLine}
QUY TẮC BẮT BUỘC TUYỆT ĐỐI:
1. Ngôn ngữ: 100% Tiếng Việt trong sáng, ấm áp, câu ngắn gọn tường minh từng chữ (tuyệt đối không dùng từ tiếng Anh, không dùng tên nhân vật tiếng Anh). Với nhóm 5-6 tuổi, mỗi bước giải thích ngắn dưới 28 chữ.
2. Cấu trúc đúng 4 bước theo thời gian rõ ràng:
   - Bước 1: Chuẩn bị ở nhà trước khi đi / trước giờ bắt đầu.
   - Bước 2: Khi vừa đến nơi / bắt đầu làm quen không gian.
   - Bước 3: Hoạt động chính diễn ra thế nào (miêu tả trung thực, nhẹ nhàng, không bất ngờ).
   - Bước 4: Hoàn thành vui vẻ và trở về hoạt động quen thuộc bé yêu thích.
3. Góc giác quan an toàn (sensoryNote): Ở mỗi bước, báo trước dịu dàng bé sẽ nghe thấy gì, nhìn thấy gì hoặc cảm nhận gì, và cách bé có thể tự làm dịu (như nắm tay mẹ, hít thở sâu, ôm bạn nhỏ ${params.specialInterestLabel}).
4. Câu thần chú bình tĩnh (braveMantra): 1 câu tiếng Việt ngắn có nhịp điệu êm ái để bé nhẩm đọc.`;
}

const DEFAULT_PREP_EMOJIS = ["🎒", "👋", "🌟", "🏡"];

export function sanitizeVisualPrepJourney(
  raw: Partial<VisualPrepJourneyData>,
  eventTopic: string,
  nickname: string
): VisualPrepJourneyData {
  const rawSteps = Array.isArray(raw.steps) ? raw.steps : [];
  const steps = [0, 1, 2, 3].map((idx) => {
    const item: Partial<VisualPrepJourneyData["steps"][number]> =
      rawSteps[idx] ?? {};
    return {
      stepNumber: idx + 1,
      stepTitle: scrubHarshChildFeedback(
        String(item.stepTitle ?? `Bước ${idx + 1} bình yên`)
      ),
      childFriendlyText: scrubHarshChildFeedback(
        String(
          item.childFriendlyText ??
            `Bố mẹ luôn đi bên cạnh ${nickname} trong bước này thật thong thả và an toàn.`
        )
      ),
      sensoryNote: scrubHarshChildFeedback(
        String(
          item.sensoryNote ??
            "Nếu thấy hơi ồn hoặc hồi hộp, con có thể nắm tay bố mẹ và hít thở êm như thổi cánh hoa nhé."
        )
      ),
      iconEmoji:
        String(item.iconEmoji ?? DEFAULT_PREP_EMOJIS[idx]).trim().slice(0, 4) ||
        DEFAULT_PREP_EMOJIS[idx],
    };
  });

  return {
    journeyTitle: scrubHarshChildFeedback(
      String(raw.journeyTitle ?? `Hành Trang Bình Yên: ${eventTopic}`)
    ),
    reassuringIntro: scrubHarshChildFeedback(
      String(
        raw.reassuringIntro ??
          `Chào ${nickname}! Khi mình biết rõ từng bước sẽ diễn ra từ đầu đến cuối, chuyến đi hôm nay sẽ thật quen thuộc và dễ chịu!`
      )
    ),
    steps,
    braveMantra: scrubHarshChildFeedback(
      String(
        raw.braveMantra ??
          "Mình biết trước từng bước rồi, hít vào êm — thở ra nhẹ, mình làm được!"
      )
    ),
  };
}
