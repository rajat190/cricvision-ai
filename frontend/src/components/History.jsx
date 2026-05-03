import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export default function History({ onSelect }) {
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/analyses')
      .then(r => r.json())
      .then(setAnalyses)
      .catch(() => setAnalyses([]))
      .finally(() => setLoading(false))
  }, [])

  const handleSelect = async (id) => {
    try {
      const resp = await fetch(`/api/analyses/${id}`)
      const data = await resp.json()
      onSelect(data)
    } catch (err) {
      console.error('Failed to load analysis:', err)
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-8 h-8 border-2 border-blue-500/30 rounded-full animate-spin border-t-blue-500 mx-auto"></div>
        <p className="mt-4 text-slate-500">Loading history...</p>
      </div>
    )
  }

  if (analyses.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-4xl mb-4">📭</p>
        <p className="text-slate-400 text-lg">No analyses yet</p>
        <p className="text-slate-600 text-sm mt-1">Upload a cricket video or image to get started</p>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-8">
      <h2 className="text-2xl font-bold text-slate-200 mb-6">Past Analyses</h2>
      <div className="grid gap-4">
        {analyses.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => handleSelect(a.id)}
            className="p-5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-blue-500/30 cursor-pointer transition-all hover:bg-white/[0.05]"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-200">{a.file_name}</p>
                <p className="text-sm text-slate-500 mt-1">
                  {a.media_type} &middot; {a.total_deliveries} deliveries &middot; {a.total_runs} runs
                </p>
              </div>
              <div className="text-right">
                <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs">
                  {a.media_type}
                </span>
                {a.created_at && (
                  <p className="text-xs text-slate-600 mt-2">
                    {new Date(a.created_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
