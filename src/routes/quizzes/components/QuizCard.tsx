import type { QuizBook } from '@/features/quiz/types.ts'
import { useNavigate } from 'react-router-dom'
import { Eye, Pencil, Trash2, HelpCircle, Users } from 'lucide-react'

interface QuizCardProps {
  quizBook: QuizBook
  onDelete?: (id: number) => void
}

export default function QuizCard({ quizBook, onDelete }: QuizCardProps) {
  const navigate = useNavigate()

  // 난이도별 색상
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case '쉬움': return 'bg-green-100 text-green-800'
      case '보통': return 'bg-yellow-100 text-yellow-800'
      case '어려움': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const handleEdit = () => {
    navigate(`/quizzes/${quizBook.id}/edit`)
  }

  const handleView = () => {
    // 퀴즈 풀이 페이지로 이동
    navigate(`/quizzes/${quizBook.id}/view`)
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      {/* 헤더 */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {quizBook.title}
            </h3>
            <span className={`px-2 py-1 text-xs font-medium rounded whitespace-nowrap ${getDifficultyColor(quizBook.difficulty)}`}>
              {quizBook.difficulty}
            </span>
          </div>
        </div>
        {onDelete && (
          <button
            onClick={() => onDelete(quizBook.id)}
            className="text-gray-400 hover:text-red-600 transition-colors p-1 ml-2"
          >
            <Trash2 size={20} />
          </button>
        )}
      </div>

      {/* 태그 */}
      <div className="flex flex-wrap gap-2 mb-4">
        {quizBook.tags.map((tag, index) => (
          <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded">
            {tag}
          </span>
        ))}
      </div>

      {/* 정보 */}
      <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
        <div className="flex items-center gap-1">
          <HelpCircle size={16} />
          <span>{quizBook.questionCount}문제</span>
        </div>
        <div className="flex items-center gap-1">
          <Users size={16} />
          <span>{quizBook.participantCount}명 참여</span>
        </div>
      </div>

      {/* 생성일 */}
      <p className="text-xs text-gray-500 mb-4">
        생성일: {quizBook.createdAt}
      </p>

      {/* 액션 버튼 */}
      <div className="flex gap-2">
        <button
          onClick={handleEdit}
          className="flex-1 px-4 py-2 border-2 border-quiz-light-purple text-quiz-light-purple rounded-lg hover:bg-quiz-light-purple/10 active:bg-quiz-light-purple/20 transition-colors flex items-center justify-center gap-2"
        >
          <Pencil size={16} />
          <span>편집</span>
        </button>
        <button
          onClick={handleView}
          className="flex-1 px-4 py-2 bg-quiz-light-purple text-white rounded-lg hover:bg-quiz-light-purple-hover active:bg-quiz-purple transition-colors flex items-center justify-center gap-2"
        >
          <Eye size={16} />
          <span>보기</span>
        </button>
      </div>
    </div>
  )
}