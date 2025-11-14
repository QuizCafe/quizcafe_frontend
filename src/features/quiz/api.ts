import type {QuizBookQuizzes,} from './types'
import { api } from '@/lib/api.ts'
import type { ApiResponse } from '@/types/api'

/**
 * 퀴즈북 상세 조회 (문제 포함)
 * @param id 퀴즈북 ID
 */
export async function getQuizBookById(id: number) {
  const response = await api<ApiResponse<QuizBookQuizzes>>(`/web/quiz-books/${id}/quizzes`, {
    method: 'GET',

  })
  return response.data
}