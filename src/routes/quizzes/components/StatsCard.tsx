import React from 'react'

interface StatsCardProps {
  icon: React.ReactNode
  label: string
  value: string | number
  color: string
}

export default function StatsCard({ icon, label, value, color }: StatsCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-4">
        {/* 아이콘 */}
        <div 
          className="flex items-center justify-center w-12 h-12 rounded-lg flex-shrink-0" 
          style={{ backgroundColor: color + '20' }}
        >
          <div style={{ color }}>
            {icon}
          </div>
        </div>
        {/* 텍스트 */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-600 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  )
}