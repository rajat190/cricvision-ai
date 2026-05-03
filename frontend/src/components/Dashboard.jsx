import React from 'react'
import { motion } from 'framer-motion'
import StatsCards from './StatsCards'
import WagonWheel from './WagonWheel'
import { ShotDistribution, BallTypeChart, ScoringZones, DirectionChart } from './Charts'
import DeliveryTable from './DeliveryTable'
import PlayerStats from './PlayerStats'

export default function Dashboard({ analysis }) {
  const stats = analysis?.computed_stats
  const deliveries = analysis?.deliveries || []
  const summary = analysis?.summary || {}
  const context = analysis?.match_context || {}

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="py-8 space-y-8"
    >
      {/* Match Context Header */}
      <div className="bg-gradient-to-r from-blue-600/10 via-emerald-600/10 to-amber-600/10 border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">
              Match Analysis: {analysis?.file_name}
            </h2>
            <div className="flex flex-wrap gap-3 text-sm text-slate-400">
              {context.format && <span className="px-3 py-1 rounded-full bg-white/5">{context.format}</span>}
              {context.venue && <span className="px-3 py-1 rounded-full bg-white/5">{context.venue}</span>}
              {context.teams && context.teams.length === 2 && (
                <span className="px-3 py-1 rounded-full bg-white/5">
                  {context.teams[0]} vs {context.teams[1]}
                </span>
              )}
              {context.innings && <span className="px-3 py-1 rounded-full bg-white/5">Innings {context.innings}</span>}
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-500">{deliveries.length} deliveries analyzed</p>
            <p className="text-xs text-slate-600">{analysis?.media_type} analysis</p>
          </div>
        </div>
        {context.match_situation && (
          <p className="mt-3 text-sm text-slate-400">{context.match_situation}</p>
        )}
      </div>

      {/* Score Cards */}
      {stats && <StatsCards stats={stats} />}

      {/* Key Observations */}
      {summary.key_observations && summary.key_observations.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-3 text-slate-200">Key Observations</h3>
          <ul className="space-y-2">
            {summary.key_observations.map((obs, i) => (
              <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                <span className="text-blue-400 mt-1">&#x2022;</span>
                {obs}
              </li>
            ))}
          </ul>
          {summary.batting_assessment && (
            <div className="mt-4 p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
              <p className="text-xs text-blue-400 mb-1 font-medium">Batting Assessment</p>
              <p className="text-sm text-slate-300">{summary.batting_assessment}</p>
            </div>
          )}
          {summary.bowling_assessment && (
            <div className="mt-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
              <p className="text-xs text-emerald-400 mb-1 font-medium">Bowling Assessment</p>
              <p className="text-sm text-slate-300">{summary.bowling_assessment}</p>
            </div>
          )}
        </motion.div>
      )}

      {/* Wagon Wheel + Ball Type (side by side) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WagonWheel deliveries={deliveries} />
        {stats && <BallTypeChart data={stats.ball_type_distribution} />}
      </div>

      {/* Shot Distribution + Scoring Zones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {stats && <ShotDistribution data={stats.shot_distribution} />}
        {stats && <ScoringZones data={stats.scoring_zones} />}
      </div>

      {/* Direction Chart */}
      {stats && <DirectionChart data={stats.direction_distribution} />}

      {/* Player Stats */}
      {stats && <PlayerStats batsman_stats={stats.batsman_stats} bowler_stats={stats.bowler_stats} />}

      {/* Ball-by-Ball Table */}
      <DeliveryTable deliveries={deliveries} />

      {/* Footer */}
      <div className="text-center py-6 border-t border-white/5">
        <p className="text-xs text-slate-600">
          Powered by Google Gemini 2.0 Flash | Deployed on Google Cloud Run | CricVision AI
        </p>
      </div>
    </motion.div>
  )
}
