import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuizBookStore } from '@/features/quizbook/store.ts'
import { publishQuizBook, unpublishQuizBook } from '@/features/quizbook/api'
import StatsCard from './components/StatsCard'
import QuizBookCard from './components/QuizBookCard.tsx'
import SearchBar from './components/SearchBar'
import SortDropdown from './components/SortDropdown'
import { Plus, Loader2, AlertCircle, BookMarked } from 'lucide-react'
import { GiSpellBook  } from "react-icons/gi";
import { MdQuiz } from "react-icons/md";
import { BsFillPeopleFill } from "react-icons/bs";

export default function QuizListPage() {
  const navigate = useNavigate()
  
  // Store에서 상태와 액션 가져오기
  const {
    quizBooks,
    stats,
    filter,
    isLoading,
    error,
    loadQuizBooks,
    setSearchType,
    setSearchQuery,
    setSort,
    deleteQuizBook
  } = useQuizBookStore()

  // 컴포넌트 마운트 시 데이터 로드
  useEffect(() => {
    loadQuizBooks()
  }, [loadQuizBooks])
  
  // 새 퀴즈북 만들기
  const handleCreateNew = () => {
    navigate('/create_quizbook')
  }
  
  // 퀴즈북 삭제
  const handleDelete = async (id: number) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      try {
        await deleteQuizBook(id)
        // deleteQuizBook 액션 내부에서 loadQuizBooks()를 호출하므로
        // summary도 자동으로 업데이트됨
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        alert('삭제에 실패했습니다.')
      }
    }
  }

  // 퀴즈북 배포/배포 취소
  const handlePublish = async (id: number, isPublished: boolean) => {
    try {
      if (isPublished) {
        // 배포하기
        await publishQuizBook(id)
        alert('퀴즈북이 배포되었습니다.')
      } else {
        // 배포 취소하기
        await unpublishQuizBook(id)
        alert('퀴즈북 배포가 취소되었습니다.')
      }
      // 목록 새로고침
      await loadQuizBooks()
    } catch (error) {
      alert('배포 상태 변경에 실패했습니다.')
    }
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">내 퀴즈북</h1>
              <p className="text-gray-600">생성한 퀴즈북을 관리하고 편집하세요</p>
            </div>
            <button
              onClick={handleCreateNew}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl hover:from-purple-600 hover:to-blue-600 transition-all duration-200 flex items-center gap-2 font-medium shadow-lg shadow-purple-200"
            >
              <Plus size={20} />
              <span>새 퀴즈북 만들기</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* 메인 콘텐츠 */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* 검색 및 필터 */}
        <div className="mb-6 space-y-4">
          {/* 검색바와 정렬 드롭다운 */}
          <div className="flex gap-4">
            <div className="flex-1">
              <SearchBar
                searchType={filter.searchType}
                value={filter.searchQuery}
                onSearchTypeChange={setSearchType}
                onChange={setSearchQuery}
                onSearch={loadQuizBooks}
              />
            </div>
            <div className="w-48">
              <SortDropdown
                selected={filter.sort}
                onChange={setSort}
              />
            </div>
          </div>

        </div>
        
        {/* 통계 카드 */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <StatsCard
              icon={<GiSpellBook size={22} />}
              label="총 퀴즈북"
              value={stats.totalQuizBookCount}
              gradient="bg-gradient-to-br from-purple-400 to-purple-500"
            />
            <StatsCard
              icon={<MdQuiz size={22} />}
              label="총 문제 수"
              value={stats.totalQuizCount}
              gradient="bg-gradient-to-br from-blue-400 to-blue-500"
            />
            <StatsCard
              icon={<BsFillPeopleFill size={22} />}
              label="총 참여자"
              value={stats.totalParticipantCount}
              gradient="bg-gradient-to-br from-emerald-400 to-emerald-500"
            />
          </div>
        )}
        
        {/* 로딩 상태 */}
        {isLoading && (
          <div className="text-center py-12">
            <Loader2 className="inline-block animate-spin h-12 w-12 text-purple-600" />
            <p className="mt-4 text-gray-600">퀴즈북을 불러오는 중...</p>
          </div>
        )}
        
        {/* 에러 상태 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 text-red-800">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}
        
        {/* 퀴즈북 목록 */}
        {!isLoading && !error && (
          <>
            {quizBooks.length === 0 ? (
              <div className="text-center py-12">
                <BookMarked className="mx-auto mb-4 text-gray-400" size={64} />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {filter.searchQuery || filter.difficulty !== 'all' 
                    ? '검색 결과가 없습니다' 
                    : '아직 퀴즈북이 없습니다'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {filter.searchQuery || filter.difficulty !== 'all'
                    ? '다른 검색어나 필터로 다시 시도해보세요'
                    : '첫 번째 퀴즈북을 생성해보세요'}
                </p>
                {!(filter.searchQuery || filter.difficulty !== 'all') && (
                  <button
                    onClick={handleCreateNew}
                    className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl hover:from-purple-600 hover:to-blue-600 transition-all duration-200 flex items-center gap-2 mx-auto font-medium shadow-lg shadow-purple-200"
                  >
                    <Plus size={20} />
                <span>새 퀴즈북 만들기</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {quizBooks.map((quizBook) => (
                  <QuizBookCard
                    key={quizBook.id}
                    quizBook={quizBook}
                    onDelete={handleDelete}
                    onPublish={handlePublish}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}