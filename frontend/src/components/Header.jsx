import React from 'react'
import { motion } from 'framer-motion'

export default function Header({ onBack, onHistory, currentView }) {
  return (
    <header className="border-b border-white/5 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {onBack && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onBack}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </motion.button>
          )}
          <div className="flex items-center gap-3">
            <div className="text-3xl">🏏</div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 via-emerald-400 to-amber-400 bg-clip-text text-transparent">
                CricVision AI
              </h1>
              <p className="text-xs text-slate-500">Powered by Google Gemini + GCP</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {currentView !== 'history' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onHistory}
              className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm text-slate-300"
            >
              Past Analyses
            </motion.button>
          )}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs text-emerald-400">GCP Connected</span>
          </div>
        </div>
      </div>
    </header>
  )
}
