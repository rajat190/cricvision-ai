import React from 'react'
import { motion } from 'framer-motion'

const DIRECTIONS = {
  third_man:        { angle: -150, label: 'Third Man' },
  point:            { angle: -120, label: 'Point' },
  cover:            { angle: -80,  label: 'Cover' },
  mid_off:          { angle: -45,  label: 'Mid Off' },
  long_off:         { angle: -45,  label: 'Long Off' },
  straight:         { angle: 0,    label: 'Straight' },
  mid_on:           { angle: 45,   label: 'Mid On' },
  long_on:          { angle: 45,   label: 'Long On' },
  mid_wicket:       { angle: 80,   label: 'Mid Wicket' },
  deep_mid_wicket:  { angle: 80,   label: 'Deep Mid Wicket' },
  square_leg:       { angle: 120,  label: 'Square Leg' },
  fine_leg:         { angle: 150,  label: 'Fine Leg' },
  behind:           { angle: 180,  label: 'Behind' },
}

function getLineEnd(angleDeg, runs, maxRuns) {
  const rad = (angleDeg - 90) * (Math.PI / 180)
  const minLen = 40
  const maxLen = 120
  const len = minLen + ((runs / Math.max(maxRuns, 1)) * (maxLen - minLen))
  return {
    x: 150 + Math.cos(rad) * len,
    y: 150 + Math.sin(rad) * len,
  }
}

export default function WagonWheel({ deliveries }) {
  if (!deliveries || deliveries.length === 0) return null

  const scoringShots = deliveries.filter(d => d.runs_scored > 0 && d.shot_direction !== 'unknown')
  const maxRuns = Math.max(...scoringShots.map(d => d.runs_scored), 1)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/[0.03] border border-white/10 rounded-2xl p-6"
    >
      <h3 className="text-lg font-bold mb-4 text-slate-200">Wagon Wheel</h3>
      <div className="flex justify-center">
        <svg viewBox="0 0 300 300" className="w-full max-w-[320px]">
          {/* Ground */}
          <circle cx="150" cy="150" r="140" fill="#1a472a" stroke="#2d5a3a" strokeWidth="2" />
          <circle cx="150" cy="150" r="100" fill="none" stroke="#2d5a3a" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx="150" cy="150" r="60" fill="none" stroke="#2d5a3a" strokeWidth="1" strokeDasharray="4 4" />

          {/* Pitch */}
          <rect x="145" y="120" width="10" height="60" rx="2" fill="#c4a44a" opacity="0.6" />

          {/* Direction labels */}
          {Object.entries(DIRECTIONS).map(([key, { angle, label }]) => {
            const rad = (angle - 90) * (Math.PI / 180)
            const x = 150 + Math.cos(rad) * 132
            const y = 150 + Math.sin(rad) * 132
            return (
              <text key={key} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
                fontSize="6" fill="#64748b" fontWeight="500">
                {label}
              </text>
            )
          })}

          {/* Shot lines */}
          {scoringShots.map((d, i) => {
            const dir = DIRECTIONS[d.shot_direction]
            if (!dir) return null
            const jitter = (i % 5 - 2) * 5
            const end = getLineEnd(dir.angle + jitter, d.runs_scored, maxRuns)
            const color = d.is_six ? '#f59e0b' : d.is_boundary ? '#3b82f6' : '#10b981'
            const width = d.is_six ? 2.5 : d.is_boundary ? 2 : 1.2

            return (
              <motion.line
                key={i}
                x1="150" y1="150"
                x2={end.x} y2={end.y}
                stroke={color}
                strokeWidth={width}
                strokeLinecap="round"
                opacity="0.8"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              />
            )
          })}

          {/* Batsman dot */}
          <circle cx="150" cy="150" r="4" fill="#fff" />
        </svg>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 mt-4">
        {[
          { color: '#10b981', label: 'Singles/Doubles' },
          { color: '#3b82f6', label: 'Boundaries (4s)' },
          { color: '#f59e0b', label: 'Sixes (6s)' },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ background: l.color }}></div>
            <span className="text-xs text-slate-400">{l.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
