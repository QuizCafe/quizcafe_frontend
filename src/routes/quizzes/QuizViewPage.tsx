import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react'
import { getQuizBookById } from '@/features/quiz/api'
import { getQuizBookDetail } from '@/features/quizbook/api'
import type { QuizBookQuizzes} from '@/features/quiz/types'
import type { QuizBookDetail } from '@/features/quizbook/types'
import { FcIdea } from "react-icons/fc";

export default function QuizViewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [currentIndex, setCurrentIndex] = useState(0)
  const [quizBook, setQuizBook] = useState<QuizBookQuizzes | null>(null)
  const [quizBookInfo, setQuizBookInfo] = useState<QuizBookDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // 퀴즈북 데이터 로드
  useEffect(() => {
    const loadQuizBook = async () => {
      if (!id) return

      try {
        setIsLoading(true)
        const [quizData, infoData] = await Promise.all([
          getQuizBookById(Number(id)),
          getQuizBookDetail(Number(id))
        ])
        setQuizBook(quizData ?? null)
        setQuizBookInfo(infoData)
      } catch (error) {
        console.error('퀴즈북 로드 실패:', error)
        alert('퀴즈북을 불러오는데 실패했습니다.')
        navigate('/quizzes')
      } finally {
        setIsLoading(false)
      }
    }

    loadQuizBook()
  }, [id, navigate])

  if (isLoading || !quizBook) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">퀴즈북을 불러오는 중...</p>
        </div>
      </div>
    )
  }

  const quizzes = quizBook.quizzes
  const currentQuiz = quizzes[currentIndex]
  const totalQuizzes = quizzes.length

  // 다음 문제로 이동
  const handleNext = () => {
    if (currentIndex < totalQuizzes - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  // 이전 문제로 이동
  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  // 문제 번호 클릭으로 직접 이동
  const handleQuizNumberClick = (index: number) => {
    setCurrentIndex(index)
  }

  // 퀴즈북 목록으로 돌아가기
  const handleGoBack = () => {
    navigate('/quizzes')
  }

  // 편집 페이지로 이동
  const handleEdit = () => {
    navigate(`/quizzes/${id}/edit`)
  }

  if (!currentQuiz) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">문제가 없습니다.</p>
          <button
            onClick={handleGoBack}
            className="mt-4 px-4 py-2 bg-quiz-light-purple text-white rounded-lg hover:bg-quiz-light-purple-hover active:bg-quiz-purple-hover transition-colors"
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={handleGoBack}
              className="flex items-center gap-2 text-quiz-light-purple hover:text-quiz-light-purple-hover transition-colors"
            >
              <ChevronLeft size={20} />
              <span>목록으로</span>
            </button>
            <button
              onClick={handleEdit}
              className="flex items-center gap-2 px-4 py-2 bg-quiz-light-purple text-white rounded-lg hover:bg-quiz-light-purple-hover transition-colors"
            >
              <Pencil className="w-5 h-5" />
              <span>편집하기</span>
            </button>
          </div>

          {/* 퀴즈북 정보 */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">
                {quizBookInfo?.title || '퀴즈북'}
              </h1>
              {quizBookInfo?.difficulty && (
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${quizBookInfo.difficulty === 'EASY'
                    ? 'bg-green-100 text-green-800'
                    : quizBookInfo.difficulty === 'MEDIUM'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                  {quizBookInfo.difficulty}
                </span>
              )}
            </div>
            {quizBookInfo?.description && (
              <p className="text-gray-600 text-sm">
                {quizBookInfo.description}
              </p>
            )}
          </div>

          {/* 진행률 바 */}
          <div>
            <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
              <span>진행률</span>
              <span>{(((currentIndex + 1) / totalQuizzes) * 100).toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-quiz-light-purple h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / totalQuizzes) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 메인 콘텐츠 */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl border border-[#E5D5EE] p-8 shadow-sm">
          {/* 문제 타입 표시 */}
          <div className="mb-6">
            <span className="inline-flex items-center rounded-lg bg-quiz-light-purple/10 px-3 py-1.5 text-sm font-semibold text-quiz-light-purple">
              {currentQuiz.type === 'MULTIPLE_CHOICE' && '객관식'}
              {currentQuiz.type === 'OX' && 'OX'}
              {currentQuiz.type === 'SHORT_ANSWER' && '주관식'}
            </span>
          </div>

          {/* 문제 */}
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            {currentQuiz.body.question}
          </h2>

          {/* 문제 이미지 (있는 경우) */}
          {currentQuiz.imageS3Url && (
            <div className="mb-6 rounded-lg border border-gray-200 overflow-hidden bg-gray-50">
              <img
                src={currentQuiz.imageS3Url}
                alt="문제 이미지"
                className="w-full max-h-96 object-contain"
              />
            </div>
          )}

          {/* 객관식 보기 */}
          {currentQuiz.type === 'MULTIPLE_CHOICE' && currentQuiz.body.type === 'MULTIPLE_CHOICE' && (
            <div className="space-y-3">
              {(() => {
                const multipleChoiceBody = currentQuiz.body
                return multipleChoiceBody.choices.map((choice, index) => {
                  const isCorrect = multipleChoiceBody.answerIndex === index

                  return (
                    <div
                      key={index}
                      className={`px-4 py-3 rounded-lg border-2 transition-all ${isCorrect
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-300 bg-white'
                        }`}
                    >
                      <span className={`font-medium ${isCorrect ? 'text-green-700' : 'text-gray-700'}`}>
                        {index + 1}. {choice}
                      </span>
                    </div>
                  )
                })
              })()}
            </div>
          )}

          {/* OX 퀴즈 */}
          {currentQuiz.type === 'OX' && currentQuiz.body.type === 'OX' && (
            <div className="flex gap-4 justify-center">
              {(() => {
                const oxBody = currentQuiz.body
                return [
                  { value: true, label: 'O', sublabel: '맞음' },
                  { value: false, label: 'X', sublabel: '틀림' }
                ].map((option) => {
                  const isCorrect = oxBody.answer === option.value

                  return (
                    <div
                      key={option.label}
                      className={`flex-1 max-w-xs px-8 py-12 rounded-lg border-2 transition-all ${isCorrect
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-300 bg-white'
                        }`}
                    >
                      <div className="flex flex-col items-center gap-4">
                        <span className={`text-5xl font-bold ${isCorrect ? 'text-green-700' : 'text-gray-400'}`}>
                          {option.label}
                        </span>
                        <span className={`text-base font-medium ${isCorrect ? 'text-green-600' : 'text-gray-500'}`}>
                          {option.sublabel}
                        </span>
                      </div>
                    </div>
                  )
                })
              })()}
            </div>
          )}

          {/* 주관식 */}
          {currentQuiz.type === 'SHORT_ANSWER' && currentQuiz.body.type === 'SHORT_ANSWER' && (
            (() => {
              const shortAnswerBody = currentQuiz.body
              return (
                <div className="p-4 bg-green-50 border-2 border-green-500 rounded-lg">
                  <div className="font-semibold text-green-900 mb-1">정답</div>
                  <div className="text-green-800">{shortAnswerBody.answer}</div>
                </div>
              )
            })()
          )}

          {/* 해설 */}
          {currentQuiz.explanation && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">
                  <FcIdea className="w-8 h-8" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-800 mb-1">해설</div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {currentQuiz.explanation}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 네비게이션 */}
        <div className="mt-8 flex items-center justify-between gap-4">
          {/* 이전 버튼 */}
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="flex items-center justify-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 hover:bg-gray-100 active:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-gray-300 transition-colors"
          >
            <ChevronLeft size={20} />
            <span>이전</span>
          </button>

          {/* 문제 번호 */}
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {(() => {
              // 현재 페이지 계산 (10개 단위)
              const currentPage = Math.floor(currentIndex / 10)
              const startIndex = currentPage * 10
              const endIndex = Math.min(startIndex + 10, totalQuizzes)

              const pageNumbers: number[] = []
              for (let i = startIndex; i < endIndex; i++) {
                pageNumbers.push(i)
              }

              return pageNumbers.map((index) => (
                <button
                  key={index}
                  onClick={() => handleQuizNumberClick(index)}
                  className={`w-10 h-10 rounded-full border-2 text-sm font-semibold transition-all ${index === currentIndex
                      ? 'border-quiz-light-purple bg-quiz-light-purple text-white'
                      : 'border-gray-300 bg-white text-gray-600 hover:border-quiz-light-purple/50 hover:bg-quiz-light-purple/5 active:bg-quiz-light-purple/10'
                    }`}
                >
                  {index + 1}
                </button>
              ))
            })()}
          </div>

          {/* 다음 버튼 */}
          <button
            onClick={handleNext}
            disabled={currentIndex === totalQuizzes - 1}
            className="flex items-center justify-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 hover:bg-gray-100 active:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-gray-300 transition-colors"
          >
            <span>다음</span>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}