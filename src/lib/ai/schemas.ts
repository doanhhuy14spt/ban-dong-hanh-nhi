import { Type, type Schema } from "@google/genai";

/**
 * JSON Schema Đầu ra cho Tác nhân AI Số 1: SocialStoryResponseSchema (Hạng mục 6.2 - MASTER BLUEPRINT)
 */
export const SOCIAL_STORY_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: [
    "storyTitle",
    "targetSkill",
    "characterTheme",
    "scenes",
    "closingEncouragement",
  ],
  properties: {
    storyTitle: {
      type: Type.STRING,
      description: "Tiêu đề câu chuyện tiếng Việt ấm áp, ngắn gọn dưới 12 chữ",
    },
    targetSkill: {
      type: Type.STRING,
      description: "Tên kỹ năng xã hội trọng tâm của câu chuyện",
    },
    characterTheme: {
      type: Type.STRING,
      description: "Chủ đề nhân vật minh họa khớp với sở thích của bé",
    },
    scenes: {
      type: Type.ARRAY,
      description: "Danh sách gồm đúng 4 cảnh truyện liên tiếp",
      items: {
        type: Type.OBJECT,
        required: [
          "sceneNumber",
          "illustrationKey",
          "narrationText",
          "emotionCue",
          "choices",
        ],
        properties: {
          sceneNumber: { type: Type.INTEGER },
          illustrationKey: {
            type: Type.STRING,
            description:
              "Mã bối cảnh minh họa: school_yard, classroom, canteen, home_living, park",
          },
          narrationText: {
            type: Type.STRING,
            description:
              "Lời kể tiếng Việt rõ ràng để phát qua giọng đọc tự động",
          },
          emotionCue: {
            type: Type.STRING,
            description:
              "Gợi ý quan sát nét mặt hoặc cảm xúc của nhân vật trong cảnh",
          },
          choices: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ["choiceId", "text", "isOptimal", "gentleFeedback"],
              properties: {
                choiceId: { type: Type.STRING },
                text: { type: Type.STRING },
                isOptimal: { type: Type.BOOLEAN },
                gentleFeedback: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
    closingEncouragement: {
      type: Type.STRING,
      description:
        "Lời khen khích lệ ấm áp khi bé hoàn thành trọn vẹn câu chuyện",
    },
  },
};

/**
 * JSON Schema Đầu ra cho Tác nhân AI Số 2: ParentInsightReportSchema (Hạng mục 6.3 - MASTER BLUEPRINT)
 */
export const PARENT_INSIGHT_REPORT_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: [
    "overallSummary",
    "childStrengths",
    "areasForSupport",
    "crossAnalysisInsight",
    "homeActivities",
    "professionalGuidance",
    "medicalDisclaimer",
  ],
  properties: {
    overallSummary: { type: Type.STRING },
    childStrengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    areasForSupport: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["domainName", "observation", "practicalTip"],
        properties: {
          domainName: { type: Type.STRING },
          observation: { type: Type.STRING },
          practicalTip: { type: Type.STRING },
        },
      },
    },
    crossAnalysisInsight: { type: Type.STRING },
    homeActivities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["title", "durationMinutes", "targetSkill", "howToPlay"],
        properties: {
          title: { type: Type.STRING },
          durationMinutes: { type: Type.INTEGER },
          targetSkill: { type: Type.STRING },
          howToPlay: { type: Type.STRING },
        },
      },
    },
    professionalGuidance: { type: Type.STRING },
    medicalDisclaimer: { type: Type.STRING },
  },
};

/**
 * JSON Schema Đầu ra cho Tác nhân AI Số 3: Cố Vấn Đồng Hành Tình Huống 24/7 cho Phụ huynh & Giáo viên (v3.0)
 */
export const PARENT_COACH_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: [
    "situationTitle",
    "childPerspectiveExplanation",
    "immediateActionSteps",
    "sampleVietnameseScript",
    "proactivePreventionTip",
    "ethicalReminder",
  ],
  properties: {
    situationTitle: {
      type: Type.STRING,
      description:
        "Tiêu đề tóm tắt tình huống bằng tiếng Việt ấm áp, ngắn gọn dưới 14 chữ",
    },
    childPerspectiveExplanation: {
      type: Type.STRING,
      description:
        "Giải thích dưới góc nhìn tâm lý phát triển & giác quan: vì sao trẻ có phản ứng như vậy (không phán xét, không chẩn đoán bệnh)",
    },
    immediateActionSteps: {
      type: Type.ARRAY,
      description:
        "Danh sách đúng 3 bước hành động bình tĩnh ngay tại thời điểm đó cho cha mẹ hoặc giáo viên",
      items: { type: Type.STRING },
    },
    sampleVietnameseScript: {
      type: Type.STRING,
      description:
        "Nguyên văn câu nói mẫu tiếng Việt ngắn gọn, rõ nghĩa, dịu dàng để người lớn nói trực tiếp với trẻ",
    },
    proactivePreventionTip: {
      type: Type.STRING,
      description:
        "Chiến lược chuẩn bị trực quan trước cho lần sau (tận dụng sở thích đặc biệt của trẻ)",
    },
    ethicalReminder: {
      type: Type.STRING,
      description:
        "Lời nhắc đạo đức chuyên môn: hướng dẫn mang tính giáo dục đồng hành, không thay thế chẩn đoán lâm sàng",
    },
  },
};

/**
 * JSON Schema Đầu ra cho Tác nhân AI Số 4: Người Bạn Chuẩn Bị Sự Kiện Mới – Hành Trang Tinh Tú (v3.0)
 */
export const VISUAL_PREP_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: ["journeyTitle", "reassuringIntro", "steps", "braveMantra"],
  properties: {
    journeyTitle: {
      type: Type.STRING,
      description: "Tên hành trình chuẩn bị sự kiện bằng tiếng Việt tươi sáng",
    },
    reassuringIntro: {
      type: Type.STRING,
      description:
        "Lời chào trấn an dịu dàng giúp bé thấy an toàn khi biết trước lịch trình",
    },
    steps: {
      type: Type.ARRAY,
      description:
        "Đúng 4 bước chuẩn bị trực quan theo trình tự thời gian (Trước khi đi -> Khi vừa tới -> Trong lúc diễn ra -> Khi hoàn thành)",
      items: {
        type: Type.OBJECT,
        required: [
          "stepNumber",
          "stepTitle",
          "childFriendlyText",
          "sensoryNote",
          "iconEmoji",
        ],
        properties: {
          stepNumber: { type: Type.INTEGER },
          stepTitle: { type: Type.STRING },
          childFriendlyText: {
            type: Type.STRING,
            description:
              "Lời giải thích ngắn gọn, rõ nghĩa từng chữ để phát giọng đọc tiếng Việt cho bé",
          },
          sensoryNote: {
            type: Type.STRING,
            description:
              "Báo trước nhẹ nhàng về âm thanh, ánh sáng hoặc cảm giác xúc giác và cách bé tự làm dịu",
          },
          iconEmoji: {
            type: Type.STRING,
            description: "1 biểu tượng emoji thân thiện minh họa cho bước này",
          },
        },
      },
    },
    braveMantra: {
      type: Type.STRING,
      description:
        "Một câu thần chú bình tĩnh ngắn gọn bằng tiếng Việt để bé nhẩm đọc cùng bố mẹ",
    },
  },
};
