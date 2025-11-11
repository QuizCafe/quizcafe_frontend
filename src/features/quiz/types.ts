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

// 퀴즈 타입
export type QuizType = 'OX' | 'MULTIPLE_CHOICE' | 'SHORT_ANSWER'

// 타입별 퀴즈 본문 구조
export type OXQuizBody = {
  type: 'OX'
  question: string
  answer: boolean
}

export type MultipleChoiceQuizBody = {
  type: 'MULTIPLE_CHOICE'
  question: string
  choices: string[]
  answerIndex: number
}

export type ShortAnswerQuizBody = {
  type: 'SHORT_ANSWER'
  question: string
  answer: string
}

export type QuizBody = OXQuizBody | MultipleChoiceQuizBody | ShortAnswerQuizBody

export interface Quiz {
  id: number
  type: QuizType
  body: QuizBody
  imageS3Url: string | null
  explanation: string
}

export interface QuizBookQuizzes {
  quizzes: Quiz[]
}

export interface QuizBookDetail {
  id: number
  title: string
  description: string
  difficulty: DifficultyLevel
  tags: string[]
  coverImageUrl: string
  author: {
    id: number
    name: string
  }
  createdAt: string
  updatedAt: string
}