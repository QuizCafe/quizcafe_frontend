import type {QuizBook, QuizBookStats, QuizBookDetail, Quiz, SortOption} from './types'

// import { apiClient } from '../../lib/api'

// 임시 Mock 데이터 (실제 API 연결 전까지)
const MOCK_QUIZ_BOOKS: QuizBook[] = [
  {
    id: 1.0,
    title: '한국사 기초',
    description: '조선시대부터 현대까지의 주요 역사적 사건들을 다루는 퀴즈입니다.',
    tags: ['역사', '한국사', '기초'],
    difficulty: '쉬움',
    questionCount: 5,
    participantCount: 142,
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: 2.0,
    title: '영어 문법 마스터',
    description: '중급 수준의 영어 문법 문제들로 구성된 퀴즈북입니다.',
    tags: ['영어', '문법', '중급'],
    difficulty: '보통',
    questionCount: 40,
    participantCount: 89,
    createdAt: '2024-01-10',
    updatedAt: '2024-01-10'
  },
  {
    id: 3.0,
    title: '고급 수학 문제집',
    description: '미적분과 통계학을 포함한 고급 수학 문제들입니다.',
    tags: ['수학', '미적분', '통계'],
    difficulty: '어려움',
    questionCount: 30,
    participantCount: 56,
    createdAt: '2024-01-08',
    updatedAt: '2024-01-08'
  },
  {
    id: 4.0,
    title: '과학 상식 퀴즈',
    description: '일반적인 과학 지식을 테스트하는 재미있는 퀴즈입니다.',
    tags: ['과학', '상식', '재미'],
    difficulty: '쉬움',
    questionCount: 20,
    participantCount: 203,
    createdAt: '2024-01-05',
    updatedAt: '2024-01-05'
  },
  {
    id: 5.0,
    title: '프로그래밍 기초',
    description: 'JavaScript와 Python의 기본 개념을 다루는 퀴즈입니다.',
    tags: ['프로그래밍', 'JavaScript', 'Python'],
    difficulty: '보통',
    questionCount: 35,
    participantCount: 78,
    createdAt: '2024-01-03',
    updatedAt: '2024-01-03'
  }
]

// Mock 퀴즈 데이터
const MOCK_QUIZZES: Record<number, Quiz[]> = {
  1: [
    {
      id: 1,
      type: 'MCQ',
      question: '조선을 건국한 인물은 누구인가요?',
      choices: ['이성계', '정도전', '이방원', '세종대왕'],
      correctAnswer: 0,
      explanation: '이성계(태조)가 1392년에 조선을 건국했습니다.'
    },
    {
      id: 2,
      type: 'OX',
      question: '한글은 세종대왕이 만들었다.',
      correctAnswer: true,
      explanation: '세종대왕이 1443년에 훈민정음(한글)을 창제했습니다.'
    },
    {
      id: 3,
      type: 'SA',
      question: '임진왜란이 일어난 연도는?',
      correctAnswer: '1592',
      explanation: '임진왜란은 1592년에 발생했습니다.'
    },
    {
      id: 4,
      type: 'MCQ',
      question: '대한민국 임시정부가 설립된 도시는 어디인가요?',
      choices: ['이성계', '정도전', '이방원', '세종대왕'],
      correctAnswer: 0,
      explanation: '이성계(태조)가 1392년에 조선을 건국했습니다.'
    },
    {
      id: 5,
      type: 'OX',
      question: '한글은 세종대왕이 만들었다.',
      correctAnswer: true,
      explanation: '세종대왕이 1443년에 훈민정음(한글)을 창제했습니다.'
    }
  ]
}

const MOCK_STATS: QuizBookStats = {
  totalQuizBooks: 5,
  totalQuestions: 150,
  totalParticipants: 568
}

/**
 * 퀴즈북 목록 조회
 * @param searchQuery 검색어 (쉼표 없으면 제목 검색, 쉼표 있으면 태그 검색)
 * @param difficulty 난이도 필터
 * @param sort 정렬 옵션
 */
export async function getQuizBooks(
  searchQuery?: string,
  difficulty?: string,
  sort?: SortOption
): Promise<QuizBook[]> {
  // 실제 API 호출 시:
  // const params = new URLSearchParams()
  // if (searchQuery) params.append('search', searchQuery)
  // if (difficulty && difficulty !== 'all') params.append('difficulty', difficulty)
  // if (sort) params.append('sort', sort)
  // const response = await apiClient.get(`/quiz-books?${params}`)
  // return response.data

  // Mock 데이터 필터링 및 정렬 (실제로는 백엔드에서 처리)
  return new Promise((resolve) => {
    setTimeout(() => {
      let filtered = [...MOCK_QUIZ_BOOKS]

      // 검색어 필터링 (백엔드 로직 시뮬레이션)
      if (searchQuery && searchQuery.trim() !== '') {
        const query = searchQuery.trim()

        if (query.includes(',')) {
          // 태그 검색: 쉼표로 분리 → 공백 제거
          const searchTags = query
            .split(',')
            .map(tag => tag.replace(/\s/g, '').toLowerCase())
            .filter(tag => tag.length > 0)

          filtered = filtered.filter(book =>
            searchTags.some(searchTag =>
              book.tags.some(bookTag =>
                bookTag.replace(/\s/g, '').toLowerCase().includes(searchTag)
              )
            )
          )
        } else {
          // 제목 검색: 공백 포함
          filtered = filtered.filter(book =>
            book.title.toLowerCase().includes(query.toLowerCase())
          )
        }
      }

      // 난이도 필터링 (백엔드 로직 시뮬레이션)
      if (difficulty && difficulty !== 'all') {
        filtered = filtered.filter(book => book.difficulty === difficulty)
      }

      // 정렬 (백엔드 로직 시뮬레이션)
      if (sort) {
        switch (sort) {
          case 'latest':
            // 최신순 (createdAt 기준 내림차순)
            filtered.sort((a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            )
            break
          case 'oldest':
            // 오래된순
            filtered.sort((a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            )
            break
          case 'participants':
            // 참여자 많은 순
            filtered.sort((a, b) => b.participantCount - a.participantCount)
            break
          case 'difficulty_asc':
            // 난이도 낮은 순 (쉬움 → 보통 → 어려움)
          { const difficultyOrder = {'쉬움': 1, '보통': 2, '어려움': 3}
            filtered.sort((a, b) =>
              difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]
            )
            break }
          case 'difficulty_desc':
            // 난이도 높은 순 (어려움 → 보통 → 쉬움)
          { const difficultyOrderDesc = {'쉬움': 3, '보통': 2, '어려움': 1}
            filtered.sort((a, b) =>
              difficultyOrderDesc[a.difficulty] - difficultyOrderDesc[b.difficulty]
            )
            break }
        }
      }

      resolve(filtered)
    }, 500)
  })
}

/**
 * 퀴즈북 상세 조회 (문제 포함)
 * @param id 퀴즈북 ID
 */
export async function getQuizBookById(id: number): Promise<QuizBookDetail> {
  // 실제 API 호출 시:
  // const response = await apiClient.get(`/quiz-books/${id}`)
  // return response.data

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const book = MOCK_QUIZ_BOOKS.find(b => b.id === id)
      if (!book) {
        reject(new Error('퀴즈북을 찾을 수 없습니다.'))
        return
      }

      const quizzes = MOCK_QUIZZES[id] || []

      resolve({
        ...book,
        quizzes
      })
    }, 500)
  })
}

/**
 * 퀴즈북 통계 조회
 */
export async function getQuizBookStats(): Promise<QuizBookStats> {
  // 실제 API 호출 시:
  // const response = await apiClient.get('/quiz-books/stats')
  // return response.data

  // Mock 데이터 반환
  return new Promise((resolve) => {
    setTimeout(() => resolve(MOCK_STATS), 500)
  })
}

/**
 * 퀴즈북 삭제
 */
export async function deleteQuizBook(id: number): Promise<void> {
  // 실제 API 호출 시:
  // await apiClient.delete(`/quiz-books/${id}`)

  return new Promise((resolve) => {
    setTimeout(() => resolve(), 300)
  })
}