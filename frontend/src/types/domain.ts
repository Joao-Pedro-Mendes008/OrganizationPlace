export type TrackId =
  | 'java-backend'
  | 'python-backend'
  | 'js-backend'
  | 'databases-mysql'
  | 'github-workflow';

export type SupportedLanguage = 'pt-BR' | 'en' | 'es' | 'fr' | 'de';

export interface DocReference {
  title: string;
  url: string;
  provider: string;
}

export interface CodeExample {
  id: string;
  title: string;
  language: 'java' | 'python' | 'typescript' | 'sql' | 'yaml' | 'bash' | 'xml' | 'tsx' | 'properties';
  description: string;
  code: string;
  requiresProject?: boolean;
  hideSolution?: boolean;
  expectedOutput?: string;
  explanationSteps?: string[];
  lineGuide?: [firstLine: number, explanation: string][];
  usage?: string;
  securityTip?: string;
}

export interface InteractiveChallenge {
  id: string;
  prompt: string;
  codeContext: string;
  options: { id: string; text: string; explanation: string }[];
  correctOptionId: string;
  expReward: number;
}

export type ModuleLevel = 'Iniciante' | 'Intermediário' | 'Avançado';

export interface Lesson {
  diagram?: {
    after: { exampleId: string } | { sectionHeading: string } | 'solution';
    title: string;
    steps: [marks: ({ d: string } | { x: number; y: number; label: string })[], name: string, detail: string][];
  };
  primer?: import('../data/primers').LessonPrimer;
  id: string;
  trackId: TrackId;
  moduleId: string;
  order: number;
  title: string;
  category: 'Fundamentos' | 'Implementação & Frameworks' | 'Segurança & Produção' | 'Dados, ETL & Tempo Real';
  estimatedMinutes: number;
  expReward: number;
  summary: string;
  introduction?: { question: string; definition: string; example: string };
  review?: { question: string; answer: string };
  deepDiveSections: {
    heading: string;
    content: string;
    keyTakeaways: string[];
  }[];
  codeExamples: CodeExample[];
  httpWalkthrough?: 'post' | 'lista' | 'diagnostico';
  practice?: { prompt: string; solution: string; hint?: string };
  proTips: string[];
  officialDocs: DocReference[];
  challenge: InteractiveChallenge;
}

export interface TrackModule {
  id: string;
  order: number;
  level: ModuleLevel;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface Track {
  id: TrackId;
  shortName: string;
  title: string;
  subtitle: string;
  accentColor: string;
  badgeLabel: string;
  iconKey: 'java' | 'python' | 'javascript' | 'database' | 'github';
  marketFocus: string;
  coreTechnologies: string[];
  modules: TrackModule[];
  lessons: Lesson[];
}

export type ShopCategory = 'frame' | 'title' | 'banner' | 'badge';

export interface ShopItem {
  id: string;
  name: string;
  category: ShopCategory;
  description: string;
  costExp: number;
  previewToken: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
}

export interface DailyPerformance {
  dayLabel: string;
  isoDate: string;
  expEarned: number;
  lessonsCompleted: number;
  challengesSolved: number;
}

export interface StudyProgressState {
  totalExp: number;
  availableExp: number;
  streakDays: number;
  completedActivities: string[];
  ownedShopItems: string[];
  equippedFrame: string;
  equippedTitle: string;
  equippedBanner: string;
  equippedBadge: string;
  weeklyHistory: DailyPerformance[];
}

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  phoneMasked: string;
  photoUrl?: string;
  twoFactorEnabled: boolean;
  inviteCode: string;
  preferredLang: SupportedLanguage;
  publicKeyJwk: string;
  keyFingerprint: string;
  authProvider: 'local' | 'google';
}

export interface EncryptedChatFrame {
  messageId: string;
  roomId: string;
  senderId: string;
  senderName: string;
  ciphertext: string;
  iv: string;
  keyFingerprint: string;
  sourceLang: SupportedLanguage;
  sentAt: string;
}

export interface ChatRoom {
  ownPublicKeyJwk?: string;
  peerUid?: string;
  roomId: string;
  name: string;
  peerName: string;
  peerInviteCode: string;
  peerPublicKeyJwk: string;
  peerKeyFingerprint: string;
  peerLang: SupportedLanguage;
  createdAt: string;
}
