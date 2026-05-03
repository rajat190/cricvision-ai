import React from 'react'
import { motion } from 'framer-motion'

export default function PlayerStats({ batsman_stats, bowler_stats }) {
  const hasBatting = batsman_stats && Object.keys(batsman_stats).length > 0
  const hasBowling = bowler_stats && Object.keys(bowler_stats).length > 0

  if (!hasBatting && !hasBowling) return null

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {hasBatting && (
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-4 text-slate-200 flex items-center gap-2">
            <span>🏏</span> Batting Stats
          </h3>
          <div className="space-y-4">
            {Object.entries(batsman_stats).map(([name, s]) => (
              <div key={name} className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                <p className="font-semibold text-blue-400 mb-2">{name}</p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 text-center">
                  <StatItem label="Runs" value={s.runs} />
                  <StatItem label="Balls" value={s.balls} />
                  <StatItem label="SR" value={s.strike_rate} />
                  <StatItem label="4s" value={s['4s']} />
                  <StatItem label="6s" value={s['6s']} />
                  <StatItem label="Dots" value={s.dots} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {hasBowling && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-4 text-slate-200 flex items-center gap-2">
            <span>⚾</span> Bowling Stats
          </h3>
          <div className="space-y-4">
            {Object.entries(bowler_stats).map(([name, s]) => (
              <div key={name} className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                <p className="font-semibold text-emerald-400 mb-2">{name}</p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 text-center">
                  <StatItem label="Overs" value={s.overs} />
                  <StatItem label="Runs" value={s.runs_conceded} />
                  <StatItem label="Wkts" value={s.wickets} />
                  <StatItem label="Econ" value={s.economy} />
                  <StatItem label="Dots" value={s.dots} />
                  <StatItem label="Wides" value={s.wides} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

function StatItem({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-lg font-bold text-white">{value ?? '-'}</p>
    </div>
  )
}
