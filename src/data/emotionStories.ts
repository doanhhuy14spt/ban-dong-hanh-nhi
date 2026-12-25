import rawData from "./emotionStories.data.json";

export type AgeMode = "preschool" | "primary"; // 3-5 tuổi vs 6-10 tuổi

export interface ClueHotspot {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  clueText: string;
}

export interface EmotionChoice {
  id: string;
  label: string;
  emoji: string;
  isCorrect: boolean;
  gentleHint?: string;
  showInPreschool: boolean;
}

export interface WarmActionChoice {
  id: string;
  label: string;
  emoji: string;
  isWarm: boolean;
  gentleHint?: string;
}

export interface EmotionStoryScene {
  id: string;
  order: number;
  title: string;
  targetEmotion: string;
  themeColor: string;
  assets: {
    beforeImage: string;
    afterImage: string;
    beforePrompt: string;
    afterPrompt: string;
  };
  voiceover: {
    introText: string;
    characterThankYou: string;
    characterPitch?: number;
  };
  hotspots: ClueHotspot[];
  emotionChoices: EmotionChoice[];
  warmActions: WarmActionChoice[];
}

export const EMOTION_STYLE_ANCHOR: string = rawData.styleAnchor;
export const EMOTION_CHARACTER_ANCHOR: string = rawData.characterAnchor;

export const EMOTION_STORIES: EmotionStoryScene[] = rawData.scenes.map(
  (scene) => ({
    ...scene,
    assets: {
      ...scene.assets,
      beforePrompt: `${rawData.styleAnchor} ${rawData.characterAnchor} ${scene.assets.beforePrompt}`,
      afterPrompt: `${rawData.styleAnchor} ${rawData.characterAnchor} ${scene.assets.afterPrompt}`,
    },
  })
);
