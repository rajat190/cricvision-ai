import React, { useState } from 'react'
import { motion } from 'framer-motion'

function formatLabel(str) {
  if (!str) return '-'
  return str.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

function ConfidenceBadge({ score }) {
  if (!score && score !== 0) return null
  const pct = Math.round(score * 100)
  const color = pct >= 80 ? 'text-emerald-400 bg-emerald-500/10' :
                pct >= 60 ? 'text-amber-400 bg-amber-500/10' :
                'text-red-400 bg-red-500/10'
  return <span className={`px-2 py-0.5 rounded-full text-xs ${color}`}>{pct}%</span>
}

export default function DeliveryTable({ deliveries }) {
  const [expanded, setExpanded] = useState(null)

  if (!deliveries || deliveries.length === 0) return null

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
      <h3 className="text-lg font-bold mb-4 text-slate-200">
        Ball-by-Ball Analysis ({deliveries.length} deliveries)
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-slate-400 border-b border-white/10">
              <th className="py-3 px-3 text-left">#</th>
              <th className="py-3 px-3 text-left">Over</th>
              <th className="py-3 px-3 text-left">Ball Type</th>
              <th className="py-3 px-3 text-left">Shot</th>
              <th className="py-3 px-3 text-left">Direction</th>
              <th className="py-3 px-3 text-left">Runs</th>
              <th className="py-3 px-3 text-left">Result</th>
              <th className="py-3 px-3 text-left">Conf</th>
            </tr>
          </thead>
          <tbody>
            {deliveries.map((d, i) => (
              <React.Fragment key={i}>
                <tr
                  onClick={() => setExpanded(expanded === i ? null : i)}
                  className={`
                    border-b border-white/5 cursor-pointer transition-colors
                    ${d.is_wicket ? 'bg-red-500/5' : d.is_six ? 'bg-amber-500/5' : d.is_boundary ? 'bg-blue-500/5' : 'hover:bg-white/[0.02]'}
                  `}
                >
                  <td className="py-3 px-3 text-slate-500">{d.delivery_number || i + 1}</td>
                  <td className="py-3 px-3 text-slate-300">{d.over_number || '-'}</td>
                  <td className="py-3 px-3 text-slate-300">{formatLabel(d.ball_type)}</td>
                  <td className="py-3 px-3 text-slate-200 font-medium">{formatLabel(d.shot_type)}</td>
                  <td className="py-3 px-3 text-slate-300">{formatLabel(d.shot_direction)}</td>
                  <td className="py-3 px-3">
                    <span className={`font-bold ${d.is_six ? 'text-amber-400' : d.is_boundary ? 'text-blue-400' : 'text-slate-200'}`}>
                      {d.runs_scored}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    {d.is_wicket && <span className="px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-400">W</span>}
                    {d.is_six && <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/20 text-amber-400">SIX</span>}
                    {d.is_boundary && !d.is_six && <span className="px-2 py-0.5 rounded-full text-xs bg-blue-500/20 text-blue-400">FOUR</span>}
                    {d.is_wide && <span className="px-2 py-0.5 rounded-full text-xs bg-orange-500/20 text-orange-400">Wide</span>}
                    {d.is_no_ball && <span className="px-2 py-0.5 rounded-full text-xs bg-orange-500/20 text-orange-400">NB</span>}
                    {d.is_dot_ball && <span className="px-2 py-0.5 rounded-full text-xs bg-slate-500/20 text-slate-400">Dot</span>}
                  </td>
                  <td className="py-3 px-3"><ConfidenceBadge score={d.confidence_score} /></td>
                </tr>

                {expanded === i && (
                  <tr>
                    <td colSpan={8} className="p-4 bg-white/[0.02]">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                        {d.ball_line && <Detail label="Line" value={d.ball_line} />}
                        {d.ball_length && <Detail label="Length" value={d.ball_length} />}
                        {d.ball_speed_kmh && <Detail label="Speed" value={`${d.ball_speed_kmh} km/h`} />}
                        {d.swing_or_spin && <Detail label="Movement" value={d.swing_or_spin} />}
                        {d.bowler_type && <Detail label="Bowler Type" value={formatLabel(d.bowler_type)} />}
                        {d.bowler_name && <Detail label="Bowler" value={d.bowler_name} />}
                        {d.batsman_name && <Detail label="Batsman" value={d.batsman_name} />}
                        {d.batting_hand && <Detail label="Batting Hand" value={d.batting_hand} />}
                        {d.foot_movement && <Detail label="Footwork" value={d.foot_movement} />}
                        {d.shot_elevation && <Detail label="Elevation" value={d.shot_elevation} />}
                        {d.dismissal_type && <Detail label="Dismissal" value={formatLabel(d.dismissal_type)} />}
                        {d.bowler_action && <Detail label="Action" value={d.bowler_action} />}
                      </div>
                      {d.commentary && (
                        <p className="mt-3 text-sm text-slate-400 italic">"{d.commentary}"</p>
                      )}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  )
}

function Detail({ label, value }) {
  return (
    <div>
      <span className="text-slate-500">{label}:</span>
      <span className="ml-1 text-slate-300">{value}</span>
    </div>
  )
}
