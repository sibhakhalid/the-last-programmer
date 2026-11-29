import type { WorldActionCommand } from '../combat/worldActionBridge';
import type { PythonLesson } from './game';

export type CurriculumStageId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type DifficultyTier = 'Beginner' | 'Easy' | 'Intermediate' | 'Advanced' | 'Expert';

export interface TeachingLineExplanation {
  line: string;
  explanation: string;
}

export interface TeachingGuide {
  /** 1. Concept Introduction */
  conceptIntro: string;
  /** 2. Why It Matters */
  whyItMatters: string;
  /** 3. Simple Explanation (beginner-friendly, zero jargon) */
  simpleExplanation: string;
  /** 4. Syntax pattern */
  syntax: string;
  /** 5. Simple working example */
  exampleCode: string;
  /** 6. Line-by-line code explanation */
  lineByLine: TeachingLineExplanation[];
  /** 9. Real-world software application */
  realWorldUse: string;
}

export interface HelpLadder {
  /** Explain Concept button: re-explains in even simpler everyday words */
  simplerExplanation: string;
  /** Show Example button: second distinct working example */
  extraExampleCode: string;
  extraExampleNote: string;
  /** Give Hint button: progressive small clues without revealing the full answer */
  hints: string[];
  /** Step-by-Step Help button: numbered breakdown */
  stepByStep: string[];
  /** Optional complete solution — only revealed if explicitly requested after attempts/hints */
  solutionCode: string;
}

export interface PythonMissionLesson extends PythonLesson {
  stageId: CurriculumStageId;
  orderInStage: number;
  conceptTag: string;
  difficulty: DifficultyTier;
  isRevision?: boolean;
  usesInput?: boolean;
  defaultStdinLines?: string[];
  /** Optional Chapter Crystal ID this lesson belongs to */
  crystalChapterId?: number;
  /** Safe gameplay event triggered upon real Python validation */
  worldAction?: WorldActionCommand;
  teaching: TeachingGuide;
  help: HelpLadder;
}

export interface CurriculumStageMeta {
  id: CurriculumStageId;
  title: string;
  subtitle: string;
  summary: string;
  status: 'active' | 'upcoming';
  crystalChapterId?: number;
  topics: string[];
}

export interface MissionAttemptStats {
  correct: number;
  incorrect: number;
  consecutiveWrong: number;
  lastErrorType?: string;
  needsRevision: boolean;
}

export interface LearningProgressState {
  completedConcepts: string[];
  completedMissionIds: string[];
  attemptStats: Record<string, MissionAttemptStats>;
  currentDifficulty: DifficultyTier;
  unlockedStage: CurriculumStageId;
}
