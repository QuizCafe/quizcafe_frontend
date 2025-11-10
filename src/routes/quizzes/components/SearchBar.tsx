import React from 'react'
import { Search, ChevronDown } from 'lucide-react'
import type { SearchType } from '@/features/quiz/types'

interface SearchBarProps {
  searchType: SearchType
  value: string
  onSearchTypeChange: (type: SearchType) => void
  onChange: (value: string) => void
  onSearch: () => void
  placeholder?: string
}

export default function SearchBar({
  searchType,
  value,
  onSearchTypeChange,
  onChange,
  onSearch,
  placeholder = '퀴즈북 검색...'
}: SearchBarProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearch()
    }
  }

  return (
    <div className="flex gap-2">
      {/* 검색 타입 드롭다운 */}
      <div className="relative">
        <select
          value={searchType}
          onChange={(e) => onSearchTypeChange(e.target.value as SearchType)}
          className="h-full px-4 py-3 pr-10 border border-gray-300 rounded-lg bg-white appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="title">제목</option>
          <option value="tag">태그</option>
        </select>
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* 검색 입력 */}
      <div className="relative flex-1">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-gray-400" />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            searchType === 'title'
              ? '제목으로 검색 (공백 포함)...'
              : '태그로 검색 (쉼표로 구분, 공백 무시)...'
          }
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>
    </div>
  )
}