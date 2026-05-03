import React from 'react'
import { motion } from 'framer-motion'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Legend
} from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#84cc16', '#6366f1']

function formatLabel(str) {
  return str.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

export function ShotDistribution({ data }) {
  if (!data || Object.keys(data).length === 0) return null
  const chartData = Object.entries(data)
    .filter(([k]) => k !== 'unknown')
    .map(([name, value]) => ({ name: formatLabel(name), value }))
    .sort((a, b) => b.value - a.value)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
      <h3 className="text-lg font-bold mb-4 text-slate-200">Shot Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
          <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} />
          <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={100} />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  )
}

export function BallTypeChart({ data }) {
  if (!data || Object.keys(data).length === 0) return null
  const chartData = Object.entries(data)
    .filter(([k]) => k !== 'unknown')
    .map(([name, value]) => ({ name: formatLabel(name), value }))

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
      <h3 className="text-lg font-bold mb-4 text-slate-200">Ball Type Breakdown</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie data={chartData} cx="50%" cy="50%" innerRadius={50} outerRadius={90}
            paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </motion.div>
  )
}

export function ScoringZones({ data }) {
  if (!data || Object.keys(data).length === 0) return null
  const chartData = Object.entries(data)
    .filter(([k]) => k !== 'unknown')
    .map(([name, value]) => ({ zone: formatLabel(name), runs: value }))

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
      <h3 className="text-lg font-bold mb-4 text-slate-200">Scoring Zones</h3>
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={chartData}>
          <PolarGrid stroke="#334155" />
          <PolarAngleAxis dataKey="zone" tick={{ fill: '#94a3b8', fontSize: 10 }} />
          <PolarRadiusAxis tick={{ fill: '#64748b', fontSize: 10 }} />
          <Radar name="Runs" dataKey="runs" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
        </RadarChart>
      </ResponsiveContainer>
    </motion.div>
  )
}

export function DirectionChart({ data }) {
  if (!data || Object.keys(data).length === 0) return null
  const chartData = Object.entries(data)
    .filter(([k]) => k !== 'unknown')
    .map(([name, value]) => ({ name: formatLabel(name), count: value }))
    .sort((a, b) => b.count - a.count)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
      <h3 className="text-lg font-bold mb-4 text-slate-200">Shot Direction Frequency</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} angle={-45} textAnchor="end" height={80} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }}
          />
          <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  )
}
