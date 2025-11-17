import { api } from '@/lib/api';
import type {
  CreateQuizbookReq,
  QuizbookId,
  Summary,
  SearchType,
  QuizBook,
  QuizBookDetail,
  DifficultyUI,
  QuizBookResponse,
  QuizBookDetailResponse
} from './types';
import { toApiDifficulty, fromApiDifficulty } from './types';
import type { ApiResponse } from '@/types/api';

export async function postCreateQuizbook(body: CreateQuizbookReq) {
    return api<ApiResponse<QuizbookId>>('/web/quiz-books', {
        method: 'POST',
        body: JSON.stringify(body),
    });
}

export async function getQuizbook(id: number): Promise<ApiResponse<QuizBookDetail>> {
    const response = await api<ApiResponse<QuizBookDetailResponse>>(`/web/quiz-books/${id}`, {
        method: 'GET',
    })

    // 영어 difficulty를 한글로 변환
    if (response.data) {
        return {
            ...response,
            data: {
                ...response.data,
                difficulty: fromApiDifficulty(response.data.difficulty)
            }
        } as ApiResponse<QuizBookDetail>
    }
    return response as unknown as ApiResponse<QuizBookDetail>
}

/**
 * 퀴즈북 목록 조회 (summary 포함)
 * @param searchType 검색 타입 ('title' 또는 'tag')
 * @param keyword 검색 키워드
 * @param difficulty 난이도 필터 (한글)
 */
export async function getQuizBooksWithFilter(
  searchType?: SearchType,
  keyword?: string,
  difficulty?: DifficultyUI
): Promise<{ quizBooks: QuizBook[], summary: Summary }> {
  const params = new URLSearchParams()
  if (searchType && keyword) {
    params.append('type', searchType)
    params.append('keyword', keyword)
  }
  // 한글 → 영어 변환 후 전송
  if (difficulty) params.append('difficulty', toApiDifficulty(difficulty))

  interface QuizBookDetailsWithSummaryAPI {
    summary: Summary;
    quizBooks: QuizBookResponse[];
  }

  const response = await api<ApiResponse<QuizBookDetailsWithSummaryAPI>>(`/web/quiz-books?${params}`)

  if (!response.data) {
    throw new Error('데이터를 반환 받지 못하였습니다.')
  }

  // 응답 받은 영어 difficulty를 한글로 변환
  const quizBooksWithKoreanDifficulty: QuizBook[] = response.data.quizBooks.map(book => ({
    ...book,
    difficulty: fromApiDifficulty(book.difficulty)
  }))

  return {
    quizBooks: quizBooksWithKoreanDifficulty,
    summary: response.data.summary
  }
}

/**
 * 퀴즈북 기본 정보 조회
 * @param id 퀴즈북 ID
 */
export async function getQuizBookDetail(id: number): Promise<QuizBookDetail> {
  const response = await api<ApiResponse<QuizBookDetailResponse>>(`/web/quiz-books/${id}`,{
    method: 'GET',
  })

  if (!response.data) {
    throw new Error('데이터를 반환 받지 못하였습니다.')
  }

  // 영어 difficulty를 한글로 변환
  return {
    ...response.data,
    difficulty: fromApiDifficulty(response.data.difficulty)
  }
}

/**
 * 퀴즈북 삭제
 */
export async function deleteQuizBook(id: number) {
  const response = await api<ApiResponse<null>>(`/web/quiz-books/${id}`, {
    method: 'DELETE'
  })
  if(!response.success) {
    throw new Error(response.message || '데이터를 삭제 하지 못하였습니다.')
  }
  return response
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