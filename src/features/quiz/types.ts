// 퀴즈 타입
export type QuizType = 'OX' | 'MULTIPLE_CHOICE' | 'SHORT_ANSWER'

export type QuizBody = OXQuizBody | MultipleChoiceQuizBody | ShortAnswerQuizBody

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