import { create } from 'zustand'
import type { QuizBook, Summary, QuizBookFilter, Difficulty, SortOption, SearchType } from '../quizbook/types.ts'
import { getQuizBooksWithFilter, deleteQuizBook } from '../quizbook/api.ts'

interface QuizBookState {
  // State
  quizBooks: QuizBook[]
  stats: Summary | null
  filter: QuizBookFilter
  isLoading: boolean
  error: string | null

  // Actions
  loadQuizBooks: () => Promise<void>
  setSearchType: (type: SearchType) => void
  setSearchQuery: (query: string) => void
  setSort: (sort: SortOption) => void
  deleteQuizBook: (id: number) => Promise<void>
}

// 퀴즈북 정렬 함수
function sortQuizBooks(quizBooks: QuizBook[], sortOption: SortOption): QuizBook[] {
  const sorted = [...quizBooks]

  switch (sortOption) {
    case 'latest':
      // 최신순 (createdAt 기준 내림차순)
      return sorted.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )

    case 'oldest':
      // 오래된순 (createdAt 기준 오름차순)
      return sorted.sort((a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      )

    case 'participants':
      // 참여자 많은 순
      return sorted.sort((a, b) => b.participantCount - a.participantCount)

    case 'difficulty_asc':
      // 난이도 낮은 순 (쉬움 → 보통 → 어려움)
      { const difficultyOrderAsc: Record<Difficulty, number> = {
        'EASY': 1,
        'MEDIUM': 2,
        'HARD': 3
      }
      return sorted.sort((a, b) =>
        difficultyOrderAsc[a.difficulty] - difficultyOrderAsc[b.difficulty]
      ) }

    case 'difficulty_desc':
      // 난이도 높은 순 (어려움 → 보통 → 쉬움)
      { const difficultyOrderDesc: Record<Difficulty, number> = {
        'EASY': 3,
        'MEDIUM': 2,
        'HARD': 1
      }
      return sorted.sort((a, b) =>
        difficultyOrderDesc[a.difficulty] - difficultyOrderDesc[b.difficulty]
      ) }

    default:
      return sorted
  }
}

export const useQuizBookStore = create<QuizBookState>((set, get) => ({
  // 초기 상태
  quizBooks: [],
  stats: null,
  filter: {
    searchType: 'title',
    searchQuery: '',
    difficulty: 'all',
    sort: 'latest'
  },
  isLoading: false,
  error: null,

  // 퀴즈북 목록 로드 (summary도 함께 로드)
  loadQuizBooks: async () => {
    set({ isLoading: true, error: null })
    try {
      const { filter } = get()
      const { quizBooks, summary } = await getQuizBooksWithFilter(
        filter.searchType,
        filter.searchQuery || undefined,
        filter.difficulty !== 'all' ? filter.difficulty : undefined
      )
      const sortedQuizBooks = sortQuizBooks(quizBooks, filter.sort)
      set({ quizBooks: sortedQuizBooks, stats: summary, isLoading: false })
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '퀴즈북을 불러오는데 실패했습니다',
        isLoading: false
      })
    }
  },

  // 검색 타입 설정 (상태만 업데이트)
  setSearchType: (searchType: SearchType) => {
    set((state) => ({
      filter: { ...state.filter, searchType }
    }))
  },

  // 검색어 설정 (상태만 업데이트)
  setSearchQuery: (query: string) => {
    set((state) => ({
      filter: { ...state.filter, searchQuery: query }
    }))
  },
  
  // 정렬 설정 (프론트엔드에서 정렬만 수행, API 호출 없음)
  setSort: (sort: SortOption) => {
    const { quizBooks } = get()
    const sortedQuizBooks = sortQuizBooks(quizBooks, sort)
    set((state) => ({
      filter: { ...state.filter, sort },
      quizBooks: sortedQuizBooks
    }))
  },
  
  // 퀴즈북 삭제
  deleteQuizBook: async (id: number) => {
    try {
      await deleteQuizBook(id)
      // 삭제 후 목록 다시 로드
      await get().loadQuizBooks()
    } catch (error) {
      console.error('퀴즈북 삭제 실패:', error)
      throw error
    }
  }
}))