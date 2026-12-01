export type Jenjang = 'SD' | 'SMP' | 'SMA';
export type Kurikulum = 'Kurikulum Merdeka' | 'Kurikulum 2013' | 'Tes Masuk';
export type SubjectId =
  | 'matematika'
  | 'ipa'
  | 'bindo'
  | 'bing'
  | 'ppkn'
  | 'bjawa'
  | 'ips'
  | 'pai'
  | 'pjok'
  | 'seni'
  | 'informatika';

export type Difficulty = 'mudah' | 'sedang' | 'sulit' | 'campuran';
export type QuestionType =
  | 'pg'
  | 'pg_kompleks'
  | 'benar_salah'
  | 'menjodohkan'
  | 'isian'
  | 'uraian';

export type PracticeMode = 'santai' | 'simulasi';
export type ErrorDiagnosis = 'Salah Hitung' | 'Salah Konsep' | 'Kurang Teliti';

export interface ChildProfile {
  id: string;
  nickname: string;
  jenjang: Jenjang;
  kelas: number; // 1-12
  kurikulum: Kurikulum;
  stars: number;
  streak: number;
  lastActiveDate: string;
  badges: string[];
}

export interface TopicSummary {
  intiMateri: string[];
  rumusKunci: { label: string; formula: string; note?: string }[];
  contohSingkat: { soal: string; langkah: string[]; hasil: string };
  kesalahanUmum: string[];
  tipsMengingat: string[];
  sumberRujukan: string;
  diagramType?: 'pecahan' | 'bangun_ruang' | 'siklus_air' | 'aljabar' | 'none';
}

export interface Topic {
  id: string;
  subjectId: SubjectId;
  jenjang: Jenjang;
  kelasRange: [number, number];
  title: string;
  cpCode: string;
  summary: TopicSummary;
}

export interface MatchingPair {
  left: string;
  right: string;
}

export interface Question {
  id: string;
  topicId: string;
  subjectId: SubjectId;
  jenjang: Jenjang;
  kelasRange: [number, number];
  type: QuestionType;
  bentukSoalLabel?: string; // Label asli dari kisi-kisi, misal "Uraian Terstruktur" atau "Menjodohkan"
  difficulty: Exclude<Difficulty, 'campuran'>;
  stimulus?: string; // Bacaan / teks prastawa / geguritan / kutipan cerita rakyat / tabel
  prompt: string;
  options?: string[];
  correctAnswer: string;
  correctAnswers?: string[]; // Untuk PG Kompleks
  matchingPairs?: MatchingPair[]; // Untuk soal Menjodohkan
  keywords?: string[]; // Kata kunci penilaian untuk soal Uraian
  cognitiveLevel?: string; // L1/L2/L3 atau C1-C6
  indicatorText?: string; // Indikator soal dari kisi-kisi
  kisiItemNumber?: number; // Nomor butir pada kisi-kisi
  explanation: {
    singkat: {
      jawabanBenar: string;
      langkah: string[];
      alasanSalah: string;
      tips: string;
    };
    mudah: {
      analogi: string;
      langkahRinci: string[];
    };
    kemungkinanError: ErrorDiagnosis;
  };
  sourceLabel: string;
  fromKisiKisi?: boolean;
}

export interface PracticeAnswerRecord {
  questionId: string;
  topicId: string;
  userAnswer: string;
  isCorrect: boolean;
  timeSpentSec: number;
  diagnosis?: ErrorDiagnosis;
}

export interface PracticeSession {
  id: string;
  childId: string;
  dateIso: string;
  subjectId: SubjectId;
  topicIds: string[];
  mode: PracticeMode;
  difficulty: Difficulty;
  totalQuestions: number;
  correctCount: number;
  durationSec: number;
  answers: PracticeAnswerRecord[];
  kisiKisiId?: string;
}

export interface MistakeEntry {
  id: string;
  childId: string;
  question: Question;
  lastWrongAnswer: string;
  wrongCount: number;
  createdAtIso: string;
}

export interface SourceReference {
  sourceName: string;
  title: string;
  snippet: string;
  url: string;
}

export interface SynthesizedItemMaterial {
  bahasaAnak: string; // Penjelasan super sederhana dengan analogi anak
  ringkasan: string;
  poinKunci: string[];
  trikHafal: string; // Jembatan keledai / rumus cepat 5 detik
  contohPenerapan: string;
  tipsMenjawab: string;
  sources?: SourceReference[];
  generatedByAi?: boolean;
}

export interface KisiKisiItem {
  id: string;
  nomor: number;
  elemen?: string;
  cp?: string;
  topicTitle: string; // Tujuan pembelajaran / Materi pokok
  matchedTopicId?: string;
  indikator: string;
  cognitiveLevel?: string;
  bentukSoalRaw?: string;
  questionType: QuestionType;
  questionCount: number;
  bobotNilai?: number;
  status: 'belum_dilatih' | 'perlu_latihan' | 'sudah_dikuasai';
  synthesizedMaterial?: SynthesizedItemMaterial;
  synthesizedQuestion?: Question;
}

export interface KisiKisiRecord {
  id: string;
  childId: string;
  title: string;
  subjectId: SubjectId;
  kelasLabel?: string;
  examDateIso?: string;
  fileNames: string[];
  redactedPiiCount: number;
  items: KisiKisiItem[];
  createdAtIso: string;
  expiresAtIso: string;
  isPinned: boolean;
}

export interface QuestionReport {
  id: string;
  questionId: string;
  reason: string;
  createdAtIso: string;
}

export interface ParentSettings {
  pinHash: string;
  plan: 'Gratis' | 'Premium Keluarga' | 'Paket Musim Ujian';
  dailyTargetMinutes: number;
  examCountdownTitle?: string;
  examDateIso?: string;
  reminderEnabled: boolean;
}

export interface AccessibilitySettings {
  fontSize: 'normal' | 'large' | 'xlarge';
  highContrast: boolean;
  ttsEnabled: boolean;
}
