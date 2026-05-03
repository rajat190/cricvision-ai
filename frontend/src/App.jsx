import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Upload from './components/Upload'
import Dashboard from './components/Dashboard'
import Header from './components/Header'
import History from './components/History'

export default function App() {
  const [view, setView] = useState('upload') // 'upload' | 'analyzing' | 'dashboard' | 'history'
  const [analysis, setAnalysis] = useState(null)
  const [error, setError] = useState(null)

  const handleAnalysisComplete = useCallback((data) => {
    setAnalysis(data)
    setView('dashboard')
    setError(null)
  }, [])

  const handleAnalyzing = useCallback(() => {
    setView('analyzing')
    setError(null)
  }, [])

  const handleError = useCallback((err) => {
    setError(err)
    setView('upload')
  }, [])

  const handleBack = useCallback(() => {
    setView('upload')
    setAnalysis(null)
    setError(null)
  }, [])

  const handleViewHistory = useCallback(() => {
    setView('history')
  }, [])

  const handleSelectAnalysis = useCallback((data) => {
    setAnalysis(data)
    setView('dashboard')
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0f1c] via-[#111827] to-[#0a0f1c]">
      <Header
        onBack={view !== 'upload' ? handleBack : null}
        onHistory={handleViewHistory}
        currentView={view}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400"
            >
              {error}
            </motion.div>
          )}

          {view === 'upload' && (
            <Upload
              key="upload"
              onAnalysisComplete={handleAnalysisComplete}
              onAnalyzing={handleAnalyzing}
              onError={handleError}
            />
          )}

          {view === 'analyzing' && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center justify-center py-32"
            >
              <div className="relative">
                <div className="w-24 h-24 border-4 border-blue-500/30 rounded-full animate-spin border-t-blue-500"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl">🏏</span>
                </div>
              </div>
              <h2 className="mt-8 text-2xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                Analyzing Cricket Footage...
              </h2>
              <p className="mt-3 text-slate-400 text-center max-w-md">
                Gemini AI is examining every delivery, identifying shots, ball types,
                and generating detailed statistics. This may take 30-60 seconds for videos.
              </p>
              <div className="mt-6 flex gap-2">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="w-3 h-3 bg-blue-500 rounded-full"
                    animate={{ y: [0, -12, 0] }}
                    transition={{ duration: 0.6, delay: i * 0.2, repeat: Infinity }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {view === 'dashboard' && analysis && (
            <Dashboard key="dashboard" analysis={analysis} />
          )}

          {view === 'history' && (
            <History
              key="history"
              onSelect={handleSelectAnalysis}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
