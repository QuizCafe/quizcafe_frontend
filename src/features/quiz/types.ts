import type {QuizType} from "@/components/quiz/QuizPreviewCard.tsx";

export type DifficultyLevel = '쉬움' | '보통' | '어려움'

export type SortOption =
  | 'latest'           // 최신순 (기본)
  | 'oldest'           // 오래된순
  | 'participants'     // 참여자 많은 순
  | 'difficulty_asc'   // 난이도 낮은 순
  | 'difficulty_desc'  // 난이도 높은 순

export type SearchType = 'title' | 'tag'

export interface QuizBook {
  id: number
  title: string
  tags: string[]
  difficulty: DifficultyLevel
  coverImageUrl: string
  createdAt: string
  quizCount: number
  participantCount: number
}

export interface Summary {
  totalQuizBookCount: number
  totalQuizCount: number
  totalParticipantCount: number
}

export interface QuizBookFilter {
  searchType: SearchType
  searchQuery: string
  difficulty: 'all' | DifficultyLevel
  sort: SortOption
}

export  interface Quiz {
  id: number
  type: QuizType
  question: string
  image?: string | null
  choices?: string[]
  correctAnswer?: number | boolean | string
  explanation?: string
}

export interface QuizBookDetail extends QuizBook {
  quizzes: Quiz[]
}