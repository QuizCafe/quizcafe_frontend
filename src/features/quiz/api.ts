import type {QuizBook, Summary, QuizBookQuizzes, QuizBookDetail, SearchType} from './types'
import { api } from '@/lib/api.ts'

interface QuizBooksResponse {
  success: boolean
  message: string
  data: {
    summary: Summary
    quizBooks: QuizBook[]
  }
}

/**
 * 퀴즈북 목록 조회 (summary 포함)
 * @param searchType 검색 타입 ('title' 또는 'tag')
 * @param keyword 검색 키워드
 * @param difficulty 난이도 필터
 */
export async function getQuizBooks(
  searchType?: SearchType,
  keyword?: string,
  difficulty?: string
): Promise<{ quizBooks: QuizBook[], summary: Summary }> {
  const params = new URLSearchParams()
  if (searchType && keyword) {
    params.append('type', searchType)
    params.append('keyword', keyword)
  }
  if (difficulty && difficulty !== 'all') params.append('difficulty', difficulty)

  const response = await api<QuizBooksResponse>(`/web/quiz-books?${params}`)

  return {
    quizBooks: response.data.quizBooks,
    summary: response.data.summary
  }
}

/**
 * 퀴즈북 기본 정보 조회
 * @param id 퀴즈북 ID
 */
export async function getQuizBookDetail(id: number): Promise<QuizBookDetail> {
  const response = await api<{ success: boolean; message: string; data: QuizBookDetail }>(`/web/quiz-books/${id}`)
  return response.data
}

/**
 * 퀴즈북 상세 조회 (문제 포함)
 * @param id 퀴즈북 ID
 */
export async function getQuizBookById(id: number): Promise<QuizBookQuizzes> {
  const response = await api<{ success: boolean; message: string; data: QuizBookQuizzes }>(`/web/quiz-books/${id}/quizzes`)
  return response.data
}

/**
 * 퀴즈북 삭제
 */
export async function deleteQuizBook(id: number): Promise<void> {
  await api(`/web/quiz-books/${id}`, { method: 'DELETE' })
}