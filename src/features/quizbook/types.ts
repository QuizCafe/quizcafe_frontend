export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type DifficultyUI = '쉬움' | '보통' | '어려움';

// 한글 → 영어 변환
export function toApiDifficulty(difficulty: DifficultyUI): Difficulty {
  const map: Record<DifficultyUI, Difficulty> = {
    '쉬움': 'EASY',
    '보통': 'MEDIUM',
    '어려움': 'HARD'
  };
  return map[difficulty];
}

// 영어 → 한글 변환
export function fromApiDifficulty(difficulty: Difficulty): DifficultyUI {
  const map: Record<Difficulty, DifficultyUI> = {
    'EASY': '쉬움',
    'MEDIUM': '보통',
    'HARD': '어려움'
  };
  return map[difficulty];
}

export type SortOption =
  | 'latest'           // 최신순 (기본)
  | 'oldest'           // 오래된순
  | 'participants'     // 참여자 많은 순
  | 'difficulty_asc'   // 난이도 낮은 순
  | 'difficulty_desc'  // 난이도 높은 순

export type SearchType = 'title' | 'tag'

export interface Summary {
  totalQuizBookCount: number
  totalQuizCount: number
  totalParticipantCount: number
}

export interface QuizBookFilter {
  searchType: SearchType
  searchQuery: string
  difficulty: 'all' | DifficultyUI
  sort: SortOption
}

export interface CreateQuizbookReq {
  title: string;
  description?: string;
  tags: string[];
  difficulty: Difficulty;
  coverImageS3Key?: string;
}

export interface QuizbookId {
  id: number;
}

export interface QuizBookResponse {
  id: number
  title: string
  tags: string[]
  difficulty: Difficulty  // 백엔드는 영어로 전송
  coverImageUrl: string
  createdAt: string
  quizCount: number
  participantCount: number
  isPublished: boolean
}

export interface QuizBookDetailResponse {
  id: number;
  title: string;
  description?: string;
  difficulty: Difficulty;  // 백엔드는 영어로 전송
  tags: string[];
  coverImageUrl: string;
  author: {
    id: number;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
  isPublished: true
}

export interface QuizBook {
  id: number
  title: string
  tags: string[]
  difficulty: DifficultyUI  // UI에서는 한글로 표시
  coverImageUrl: string
  createdAt: string
  quizCount: number
  participantCount: number
  isPublished: boolean
}

export interface QuizBookDetail {
  id: number;
  title: string;
  description?: string;
  difficulty: DifficultyUI;  // UI에서는 한글로 표시
  tags: string[];
  coverImageUrl: string;
  author: {
    id: number;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
  isPublished: true
}
