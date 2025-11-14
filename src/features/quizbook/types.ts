export type Difficulty = '쉬움' | '보통' | '어려움';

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
  difficulty: 'all' | Difficulty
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

export interface QuizBook {
  id: number
  title: string
  tags: string[]
  difficulty: Difficulty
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
  difficulty: Difficulty;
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

export interface QuizBookDetailsWithSummary {
  summary: Summary;
  quizBooks: QuizBook[];
}
