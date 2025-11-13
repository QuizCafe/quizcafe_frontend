import React from 'react'

interface StatsCardProps {
  icon: React.ReactNode
  label: string
  value: string | number
  gradient: string
}

export default function StatsCard({ icon, label, value, gradient }: StatsCardProps) {
  return (
    <div className="group relative bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
      {/* 배경 그라디언트 (호버 시 표시) */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300 ${gradient}`}
      />

      <div className="relative flex items-center gap-4">
        {/* 아이콘 */}
        <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${gradient} transition-opacity duration-300 group-hover:opacity-90`}>
          <div className="text-white">
            {icon}
          </div>
        </div>

        {/* 텍스트 */}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
            {label}
          </p>
          <p className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
        </div>
      </div>

    </div>
  )
}