import type { QuizBook } from '@/features/quizbook/types.ts'
import { useNavigate } from 'react-router-dom'
import { Trash2, HelpCircle } from 'lucide-react'
import { BsFillPeopleFill } from "react-icons/bs";
import { MdQuiz, MdCalendarMonth  } from "react-icons/md";

interface QuizBookCardProps {
  quizBook: QuizBook
  onDelete?: (id: number) => void
}

export default function QuizBookCard({ quizBook, onDelete }: QuizBookCardProps) {
  const navigate = useNavigate()

  // 난이도별 색상
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY': return 'bg-emerald-500/90 text-white'
      case 'MEDIUM': return 'bg-amber-500/90 text-white'
      case 'HARD': return 'bg-rose-500/90 text-white'
      default: return 'bg-gray-500/90 text-white'
    }
  }

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY': return '쉬움'
      case 'MEDIUM': return '보통'
      case 'HARD': return '어려움'
      default: return difficulty
    }
  }

  const handleEdit = () => {
    navigate(`/quizzes/${quizBook.id}/edit`)
  }

  const handleView = () => {
    navigate(`/quizzes/${quizBook.id}/view`)
  }

  return (
    <div className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 border border-gray-100">
      {/* 커버 이미지 */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-purple-100 via-blue-50 to-pink-100">
        {quizBook.coverImageUrl ? (
          <img
            src={quizBook.coverImageUrl}
            alt={quizBook.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <HelpCircle size={64} className="text-purple-200" />
          </div>
        )}

        {/* 그라디언트 오버레이 */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

        {/* 난이도 배지 */}
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1.5 text-xs font-bold rounded-full backdrop-blur-sm ${getDifficultyColor(quizBook.difficulty)}`}>
            {getDifficultyLabel(quizBook.difficulty)}
          </span>
        </div>

        {/* 삭제 버튼 */}
        {onDelete && (
          <button
            onClick={() => onDelete(quizBook.id)}
            className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:bg-red-500 hover:text-white transition-all duration-200 opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={18} />
          </button>
        )}

        {/* 제목 (이미지 위에 오버레이) */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-xl font-bold text-white line-clamp-2 drop-shadow-lg">
            {quizBook.title}
          </h3>
        </div>
      </div>

      {/* 카드 본문 */}
      <div className="p-5">
        {/* 태그 */}
        {quizBook.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {quizBook.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700 text-xs font-medium rounded-full border border-purple-100"
              >
                #{tag}
              </span>
            ))}
            {quizBook.tags.length > 3 && (
              <span className="px-3 py-1 bg-gray-50 text-gray-500 text-xs font-medium rounded-full">
                +{quizBook.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* 정보 */}
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <div className="flex items-center gap-1.5">
            <MdQuiz size={16} className="text-purple-500" />
            <span className="font-medium">{quizBook.quizCount}</span>
            <span className="text-gray-400">문제</span>
          </div>
          <div className="flex items-center gap-1.5">
            <BsFillPeopleFill size={16} className="text-purple-500" />
            <span className="font-medium">{quizBook.participantCount}</span>
            <span className="text-gray-400">참여</span>
          </div>
        </div>

        {/* 생성일 */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
          <MdCalendarMonth  size={14} />
          <span>{quizBook.createdAt}</span>
        </div>

        {/* 액션 버튼 */}
        <div className="flex gap-2">
          <button
            onClick={handleEdit}
            className="flex-1 px-4 py-2.5 border border-purple-200 text-purple-600 rounded-xl hover:bg-purple-50 hover:border-purple-300 active:bg-purple-100 transition-all duration-200 flex items-center justify-center gap-2 font-medium"
          >
            <span>편집</span>
          </button>
          <button
            onClick={handleView}
            className="flex-1 px-4 py-2.5 bg-gradient-to-r bg-purple-500 text-white rounded-xl hover:bg-purple-600  active:bg-purple-700 transition-all duration-200 flex items-center justify-center gap-2 font-medium shadow-lg shadow-purple-200"
          >
            <span>보기</span>
          </button>
        </div>
      </div>
    </div>
  )
}