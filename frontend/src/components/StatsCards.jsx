import React from 'react'
import { motion } from 'framer-motion'

export default function StatsCards({ stats }) {
  if (!stats) return null

  const cards = [
    { label: 'Total Runs', value: stats.total_runs, icon: '🏏', color: 'from-blue-500/20 to-blue-600/20', border: 'border-blue-500/30' },
    { label: 'Balls', value: stats.total_balls, icon: '⚾', color: 'from-emerald-500/20 to-emerald-600/20', border: 'border-emerald-500/30' },
    { label: 'Wickets', value: stats.total_wickets, icon: '🎯', color: 'from-red-500/20 to-red-600/20', border: 'border-red-500/30' },
    { label: 'Boundaries', value: stats.total_boundaries, icon: '4️⃣', color: 'from-amber-500/20 to-amber-600/20', border: 'border-amber-500/30' },
    { label: 'Sixes', value: stats.total_sixes, icon: '6️⃣', color: 'from-purple-500/20 to-purple-600/20', border: 'border-purple-500/30' },
    { label: 'Run Rate', value: stats.run_rate?.toFixed(2), icon: '📈', color: 'from-cyan-500/20 to-cyan-600/20', border: 'border-cyan-500/30' },
    { label: 'Dot Ball %', value: `${stats.dot_ball_percentage?.toFixed(1)}%`, icon: '⭕', color: 'from-slate-500/20 to-slate-600/20', border: 'border-slate-500/30' },
    { label: 'Extras', value: stats.total_extras, icon: '➕', color: 'from-orange-500/20 to-orange-600/20', border: 'border-orange-500/30' },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className={`bg-gradient-to-br ${card.color} border ${card.border} rounded-xl p-4`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 uppercase tracking-wide">{card.label}</span>
            <span className="text-lg">{card.icon}</span>
          </div>
          <p className="text-2xl font-bold text-white">{card.value}</p>
        </motion.div>
      ))}
    </div>
  )
}
