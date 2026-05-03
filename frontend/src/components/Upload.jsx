import React, { useState, useRef } from 'react'
import { motion } from 'framer-motion'

export default function Upload({ onAnalysisComplete, onAnalyzing, onError }) {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [context, setContext] = useState('')
  const fileRef = useRef(null)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(e.type === 'dragenter' || e.type === 'dragover')
  }

  const handleFile = (file) => {
    if (!file) return
    setSelectedFile(file)
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => setPreview(e.target.result)
      reader.readAsDataURL(file)
    } else {
      setPreview(null)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleSubmit = async () => {
    if (!selectedFile) return
    onAnalyzing()

    const formData = new FormData()
    formData.append('file', selectedFile)
    formData.append('additional_context', context)

    try {
      const resp = await fetch('/api/analyze', { method: 'POST', body: formData })
      if (!resp.ok) {
        const err = await resp.json()
        throw new Error(err.detail || 'Analysis failed')
      }
      const data = await resp.json()
      onAnalysisComplete(data)
    } catch (err) {
      onError(err.message)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="py-12"
    >
      <div className="text-center mb-10">
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-4xl sm:text-5xl font-extrabold mb-4"
        >
          <span className="bg-gradient-to-r from-blue-400 via-emerald-400 to-amber-400 bg-clip-text text-transparent">
            Analyze Cricket Like Never Before
          </span>
        </motion.h2>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          Upload a match video or image. Our AI identifies every delivery &mdash; shot type, ball type,
          speed, direction &mdash; and generates comprehensive statistics instantly.
        </p>
      </div>

      {/* Feature pills */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {['Shot Detection', 'Ball Type Analysis', 'Wagon Wheel', 'Speed Estimation', 'Scoring Zones', 'Player Stats'].map((f) => (
          <span key={f} className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-slate-300">
            {f}
          </span>
        ))}
      </div>

      {/* Upload zone */}
      <div className="max-w-2xl mx-auto">
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`
            relative cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-300
            ${dragActive
              ? 'border-blue-500 bg-blue-500/10 scale-[1.02]'
              : selectedFile
                ? 'border-emerald-500/50 bg-emerald-500/5'
                : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
            }
          `}
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />

          {preview ? (
            <div className="space-y-4">
              <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-xl shadow-2xl" />
              <p className="text-emerald-400 font-medium">{selectedFile.name}</p>
              <p className="text-slate-500 text-sm">Click to change file</p>
            </div>
          ) : selectedFile ? (
            <div className="space-y-4">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                <svg className="w-10 h-10 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-emerald-400 font-medium">{selectedFile.name}</p>
              <p className="text-slate-500 text-sm">{(selectedFile.size / (1024 * 1024)).toFixed(1)} MB &middot; Click to change</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-blue-500/10 flex items-center justify-center">
                <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <p className="text-lg font-medium text-slate-200">Drop cricket footage here</p>
                <p className="text-slate-500 mt-1">or click to browse &middot; Images & Videos supported</p>
              </div>
            </div>
          )}
        </div>

        {/* Context input */}
        <div className="mt-6">
          <label className="block text-sm text-slate-400 mb-2">Additional context (optional)</label>
          <input
            type="text"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="e.g., India vs Australia T20 World Cup 2024, 15th over..."
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-slate-200 placeholder:text-slate-600"
          />
        </div>

        {/* Submit button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          disabled={!selectedFile}
          className={`
            mt-6 w-full py-4 rounded-xl font-semibold text-lg transition-all
            ${selectedFile
              ? 'bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white shadow-lg shadow-blue-500/25'
              : 'bg-white/5 text-slate-600 cursor-not-allowed'
            }
          `}
        >
          {selectedFile ? 'Analyze with Gemini AI' : 'Select a file to begin'}
        </motion.button>

        {/* GCP services info */}
        <div className="mt-8 grid grid-cols-3 gap-4">
          {[
            { icon: '🤖', label: 'Gemini 2.0 Flash', desc: 'Multimodal AI Analysis' },
            { icon: '☁️', label: 'Cloud Storage', desc: 'Secure Media Storage' },
            { icon: '🚀', label: 'Cloud Run', desc: 'Serverless Deployment' },
          ].map((s) => (
            <div key={s.label} className="text-center p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-2xl mb-2">{s.icon}</div>
              <p className="text-sm font-medium text-slate-300">{s.label}</p>
              <p className="text-xs text-slate-500">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
