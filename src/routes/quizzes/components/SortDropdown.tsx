import type { SortOption } from '@/features/quizbook/types.ts'
import { SlidersHorizontal } from 'lucide-react'

interface SortDropdownProps {
  selected: SortOption
  onChange: (sort: SortOption) => void
}

type SortOptionItem = {
  value: SortOption
  label: string
}

const sortOptions: SortOptionItem[] = [
  { value: 'latest', label: '최신순' },
  { value: 'oldest', label: '오래된순'},
  { value: 'participants', label: '참여자 많은 순' },
  { value: 'difficulty_asc', label: '난이도 낮은 순' },
  { value: 'difficulty_desc', label: '난이도 높은 순' }
]

export default function SortDropdown({ selected, onChange }: SortDropdownProps) {
  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="w-8 h-8 text-gray-400" />
        <select
          value={selected}
          onChange={(e) => onChange(e.target.value as SortOption)}
          className="w-full pl-2 pr-8 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white cursor-pointer appearance-none"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}