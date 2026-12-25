export type InstrumentId = "trung" | "piano" | "lithophone" | "kalimba";

export interface MusicNoteDef {
  id: string; // VD: "C4", "C#4", "D4" ... "C6"
  label: string; // VD: "Đô1"
  freq: number;
  octave: 1 | 2;
  isSharp: boolean;
  dotColor: string;
  keyHint?: string;
}

export interface InstrumentMeta {
  id: InstrumentId;
  name: string;
  emoji: string;
  frameImg: string;
  noteImg: string;
  accentColor: string;
}

export interface MusicChallengeQuestion {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  notes: string[];
  extendedNotes?: string[]; // Cho bé 8-10 tuổi ở Câu 5
  tempoMs: number;
  isRhythmDrop?: boolean;
  isOctaveJump?: boolean;
  introLineId: string;
  introText: string;
}

export interface SongbookEntry {
  id: string;
  title: string;
  emoji: string;
  notes: string[];
}

export const INSTRUMENTS_META: InstrumentMeta[] = [
  {
    id: "trung",
    name: "Đàn T'rưng Tre",
    emoji: "🎋",
    frameImg: "/images/stories/music/frame-trung.png",
    noteImg: "/images/stories/music/note-trung-tube.png",
    accentColor: "#10B981",
  },
  {
    id: "piano",
    name: "Đại Dương Cầm Mây",
    emoji: "🎹",
    frameImg: "/images/stories/music/frame-piano.png",
    noteImg: "/images/stories/music/note-piano-keys.png",
    accentColor: "#38BDF8",
  },
  {
    id: "lithophone",
    name: "Đàn Đá Pha Lê",
    emoji: "💎",
    frameImg: "/images/stories/music/frame-lithophone.png",
    noteImg: "/images/stories/music/note-crystal-bar.png",
    accentColor: "#A78BFA",
  },
  {
    id: "kalimba",
    name: "Kalimba Sao Mai",
    emoji: "🌙",
    frameImg: "/images/stories/music/frame-kalimba.png",
    noteImg: "/images/stories/music/note-kalimba-tine.png",
    accentColor: "#F59E0B",
  },
];

export const NATURAL_NOTES_2_OCTAVES: MusicNoteDef[] = [
  // Quãng 1 (C4 -> B4)
  { id: "C4", label: "Đô1", freq: 261.63, octave: 1, isSharp: false, dotColor: "#FB7185", keyHint: "Z" },
  { id: "D4", label: "Rê1", freq: 293.66, octave: 1, isSharp: false, dotColor: "#FB923C", keyHint: "X" },
  { id: "E4", label: "Mi1", freq: 329.63, octave: 1, isSharp: false, dotColor: "#FBBF24", keyHint: "C" },
  { id: "F4", label: "Fa1", freq: 349.23, octave: 1, isSharp: false, dotColor: "#34D399", keyHint: "V" },
  { id: "G4", label: "Sol1", freq: 392.0, octave: 1, isSharp: false, dotColor: "#38BDF8", keyHint: "B" },
  { id: "A4", label: "La1", freq: 440.0, octave: 1, isSharp: false, dotColor: "#818CF8", keyHint: "N" },
  { id: "B4", label: "Si1", freq: 493.88, octave: 1, isSharp: false, dotColor: "#E879F9", keyHint: "M" },
  // Quãng 2 (C5 -> C6)
  { id: "C5", label: "Đô2", freq: 523.25, octave: 2, isSharp: false, dotColor: "#FB7185", keyHint: "Q" },
  { id: "D5", label: "Rê2", freq: 587.33, octave: 2, isSharp: false, dotColor: "#FB923C", keyHint: "W" },
  { id: "E5", label: "Mi2", freq: 659.25, octave: 2, isSharp: false, dotColor: "#FBBF24", keyHint: "E" },
  { id: "F5", label: "Fa2", freq: 698.46, octave: 2, isSharp: false, dotColor: "#34D399", keyHint: "R" },
  { id: "G5", label: "Sol2", freq: 783.99, octave: 2, isSharp: false, dotColor: "#38BDF8", keyHint: "T" },
  { id: "A5", label: "La2", freq: 880.0, octave: 2, isSharp: false, dotColor: "#818CF8", keyHint: "Y" },
  { id: "B5", label: "Si2", freq: 987.77, octave: 2, isSharp: false, dotColor: "#E879F9", keyHint: "U" },
  { id: "C6", label: "Đô3", freq: 1046.5, octave: 2, isSharp: false, dotColor: "#F43F5E", keyHint: "I" },
];

export const SHARP_NOTES_2_OCTAVES: MusicNoteDef[] = [
  { id: "C#4", label: "Đô#1", freq: 277.18, octave: 1, isSharp: true, dotColor: "#64748B" },
  { id: "D#4", label: "Rê#1", freq: 311.13, octave: 1, isSharp: true, dotColor: "#64748B" },
  { id: "F#4", label: "Fa#1", freq: 369.99, octave: 1, isSharp: true, dotColor: "#64748B" },
  { id: "G#4", label: "Sol#1", freq: 415.3, octave: 1, isSharp: true, dotColor: "#64748B" },
  { id: "A#4", label: "La#1", freq: 466.16, octave: 1, isSharp: true, dotColor: "#64748B" },
  { id: "C#5", label: "Đô#2", freq: 554.37, octave: 2, isSharp: true, dotColor: "#64748B" },
  { id: "D#5", label: "Rê#2", freq: 622.25, octave: 2, isSharp: true, dotColor: "#64748B" },
  { id: "F#5", label: "Fa#2", freq: 739.99, octave: 2, isSharp: true, dotColor: "#64748B" },
  { id: "G#5", label: "Sol#2", freq: 830.61, octave: 2, isSharp: true, dotColor: "#64748B" },
  { id: "A#5", label: "La#2", freq: 932.33, octave: 2, isSharp: true, dotColor: "#64748B" },
];

export const ALL_NOTES_MAP: Record<string, MusicNoteDef> = Object.fromEntries(
  [...NATURAL_NOTES_2_OCTAVES, ...SHARP_NOTES_2_OCTAVES].map((n) => [n.id, n])
);

export const MUSIC_CHALLENGES: MusicChallengeQuestion[] = [
  {
    id: "q1-morning-breeze",
    order: 1,
    title: "Gió Sớm Mai",
    subtitle: "Khởi động • 3 nốt • Chậm rãi Quãng 1",
    notes: ["C4", "D4", "E4"],
    tempoMs: 680,
    introLineId: "q1_intro",
    introText:
      "Câu 1 khởi động nhé: Nghe Đom Đóm gõ 3 tiếng gọi sớm mai từ trên xuống rồi con bấm theo nào!",
  },
  {
    id: "q2-sunny-skip",
    order: 2,
    title: "Nắng Chân Sáo",
    subtitle: "Bước nhảy • 4 nốt • Vừa phải Quãng 1",
    notes: ["C4", "E4", "G4", "E4"],
    tempoMs: 560,
    introLineId: "q2_intro",
    introText:
      "Giỏi lắm! Sang Câu 2 nhảy cách nốt tươi vui hơn nha: Đô, Mi, Sol, Mi!",
  },
  {
    id: "q3-butterfly-garden",
    order: 3,
    title: "Đàn Bướm Dạo Vườn",
    subtitle: "Bắt nhịp • 5 nốt • Nhanh hơn có vòng nhịp",
    notes: ["C4", "D4", "E4", "C4", "E4"],
    tempoMs: 480,
    introLineId: "q3_intro",
    introText:
      "Câu 3 nhanh tay hơn với 5 nốt Đàn Bướm Dạo Vườn theo nhịp phách nhé!",
  },
  {
    id: "q4-rainbow-clouds",
    order: 4,
    title: "Cầu Vồng Hai Tầng Mây",
    subtitle: "Vượt quãng • 6 nốt • Xuyên Quãng 1 lên Quãng 2",
    notes: ["C4", "E4", "G4", "C5", "E5", "C5"],
    tempoMs: 430,
    isOctaveJump: true,
    introLineId: "q4_intro",
    introText:
      "Tới Câu 4 rồi! Giai điệu sắp nhảy từ Quãng Trầm vọt lên Quãng Cao lấp lánh phía trên đấy!",
  },
  {
    id: "q5-twinkle-drop",
    order: 5,
    title: "Vũ Điệu Ngôi Sao Nhỏ",
    subtitle: "Đại Nhạc Trưởng • 7 nốt • Thác Sao Nhịp Điệu",
    notes: ["C5", "C5", "G5", "G5", "A5", "A5", "G5"],
    extendedNotes: ["C5", "C5", "G5", "G5", "A5", "A5", "G5", "F4", "E4", "D4", "C4"],
    tempoMs: 460,
    isRhythmDrop: true,
    introLineId: "q5_intro",
    introText:
      "Câu 5 Đại Nhạc Trưởng! Chạm đúng lúc các Hạt Sao Nhịp Điệu rơi xuống từng nốt để mở khóa Giao Hưởng Cầu Vồng nào!",
  },
];

export const FREE_PLAY_SONGBOOK: SongbookEntry[] = [
  {
    id: "song-butterfly",
    title: "Kìa Con Bướm Vàng",
    emoji: "🦋",
    notes: ["C4", "D4", "E4", "C4", "C4", "D4", "E4", "C4", "E4", "F4", "G4"],
  },
  {
    id: "song-twinkle",
    title: "Ngôi Sao Nhỏ Lấp Lánh",
    emoji: "⭐",
    notes: ["C5", "C5", "G5", "G5", "A5", "A5", "G5", "F5", "F5", "E5", "E5", "D5", "D5", "C5"],
  },
  {
    id: "song-birthday",
    title: "Chúc Mừng Sinh Nhật",
    emoji: "🎂",
    notes: ["G4", "G4", "A4", "G4", "C5", "B4", "G4", "G4", "A4", "G4", "D5", "C5"],
  },
  {
    id: "song-backimthang",
    title: "Bắc Kim Thang",
    emoji: "🎋",
    notes: ["G4", "A4", "C5", "A4", "G4", "E4", "G4", "A4", "G4", "E4", "D4", "C4"],
  },
];
