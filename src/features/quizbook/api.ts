import { api } from '@/lib/api';
import type {
  CreateQuizbookReq,
  QuizbookId,
  Summary,
  SearchType,
  QuizBook,
  QuizBookDetail,
  QuizBookDetailsWithSummary
} from './types';
import type { ApiResponse } from '@/types/api';

export async function postCreateQuizbook(body: CreateQuizbookReq) {
    return api<ApiResponse<QuizbookId>>('/web/quiz-books', {
        method: 'POST',
        body: JSON.stringify(body),
    });
}

export async function getQuizbook(id: number) {
    return api<ApiResponse<QuizBookDetail>>(`/web/quiz-books/${id}`, {
        method: 'GET',

    })
}

/**
 * 퀴즈북 목록 조회 (summary 포함)
 * @param searchType 검색 타입 ('title' 또는 'tag')
 * @param keyword 검색 키워드
 * @param difficulty 난이도 필터
 */
export async function getQuizBooksWithFilter(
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

  const response = await api<ApiResponse<QuizBookDetailsWithSummary>>(`/web/quiz-books?${params}`)

  if (!response.data) {
    throw new Error('데이터를 반환 받지 못하였습니다.')
  }
  return {
    quizBooks: response.data.quizBooks,
    summary: response.data.summary
  }
}

/**
 * 퀴즈북 기본 정보 조회
 * @param id 퀴즈북 ID
 */
export async function getQuizBookDetail(id: number) {
  const response = await api<ApiResponse<QuizBookDetail>>(`/web/quiz-books/${id}`,{
    method: 'GET',
  })

  if (!response.data) {
    throw new Error('데이터를 반환 받지 못하였습니다.')
  }
  return response.data
}

/**
 * 퀴즈북 삭제
 */
export async function deleteQuizBook(id: number) {
  const response = await api(`/web/quiz-books/${id}`, {
    method: 'DELETE'
  })
  if(!response.data) {
    throw new Error('데이터를 삭제 하지 못하였습니다.')
  }
}

/**
 * 퀴즈북 배포하기
 */

export async function publishQuizBook(id: number) {
  const response = await api<ApiResponse<QuizbookId>>(`/web/quiz-books/${id}/publish`, {
    method: 'POST'
  })
  return response.data
}

/**
 * 퀴즈북 배포 취소하기
 */
export async function unpublishQuizBook(id: number) {
const response = await api<ApiResponse<QuizbookId>>(`/web/quiz-books/${id}/unpublish`, {
  method: 'POST'
  })
  return response.data
}