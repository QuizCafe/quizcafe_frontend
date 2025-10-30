import { create } from 'zustand'
import type { QuizBook, QuizBookStats, QuizBookFilter, DifficultyLevel, SortOption } from './types'
import { getQuizBooks, getQuizBookStats, deleteQuizBook } from './api'

interface QuizBookState {
  // State
  quizBooks: QuizBook[]
  stats: QuizBookStats | null
  filter: QuizBookFilter
  isLoading: boolean
  error: string | null
  
  // Actions
  loadQuizBooks: () => Promise<void>
  loadStats: () => Promise<void>
  setSearchQuery: (query: string) => void
  setSort: (sort: SortOption) => void
  deleteQuizBook: (id: number) => Promise<void>
}

export const useQuizBookStore = create<QuizBookState>((set, get) => ({
  // 초기 상태
  quizBooks: [],
  stats: null,
  filter: {
    searchQuery: '',
    difficulty: 'all',
    sort: 'latest'
  },
  isLoading: false,
  error: null,
  
  // 퀴즈북 목록 로드 (백엔드에서 필터링된 결과 받기)
  loadQuizBooks: async () => {
    set({ isLoading: true, error: null })
    try {
      const { filter } = get()
      const quizBooks = await getQuizBooks(
        filter.searchQuery || undefined,
        filter.difficulty !== 'all' ? filter.difficulty : undefined,
        filter.sort
      )
      set({ quizBooks, isLoading: false })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : '퀴즈북을 불러오는데 실패했습니다',
        isLoading: false 
      })
    }
  },
  
  // 통계 로드
  loadStats: async () => {
    try {
      const stats = await getQuizBookStats()
      set({ stats })
    } catch (error) {
      console.error('통계 로드 실패:', error)
    }
  },
  
  // 검색어 설정 + 자동으로 퀴즈북 다시 로드
  setSearchQuery: (query: string) => {
    set((state) => ({
      filter: { ...state.filter, searchQuery: query }
    }))
    // 검색어 변경 시 자동으로 API 호출
    get().loadQuizBooks()
  },
  
  // 난이도 필터 설정 + 자동으로 퀴즈북 다시 로드
  setDifficulty: (difficulty: 'all' | DifficultyLevel) => {
    set((state) => ({
      filter: { ...state.filter, difficulty }
    }))
    // 난이도 변경 시 자동으로 API 호출
    get().loadQuizBooks()
  },
  
  // 정렬 설정 + 자동으로 퀴즈북 다시 로드
  setSort: (sort: SortOption) => {
    set((state) => ({
      filter: { ...state.filter, sort }
    }))
    // 정렬 변경 시 자동으로 API 호출
    get().loadQuizBooks()
  },
  
  // 퀴즈북 삭제
  deleteQuizBook: async (id: number) => {
    try {
      await deleteQuizBook(id)
      // 삭제 후 목록 다시 로드
      get().loadQuizBooks()
    } catch (error) {
      console.error('퀴즈북 삭제 실패:', error)
      throw error
    }
  }
}))