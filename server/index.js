import express from 'express'
import cors from 'cors'
import { getValue, setValue, exportAll, importAll } from './db.js'

const app = express()
app.use(cors())
app.use(express.json({ limit: '5mb' }))

const KEYS = {
  materials: 'mindmesh_materials',
  flashcards: 'mindmesh_flashcards',
  graphData: 'mindmesh_graph_data',
  settings: 'mindmesh_settings'
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.get('/api/materials', (req, res) => {
  res.json(getValue(KEYS.materials, []))
})

app.put('/api/materials', (req, res) => {
  setValue(KEYS.materials, req.body || [])
  res.json({ ok: true })
})

app.get('/api/flashcards', (req, res) => {
  res.json(getValue(KEYS.flashcards, []))
})

app.put('/api/flashcards', (req, res) => {
  setValue(KEYS.flashcards, req.body || [])
  res.json({ ok: true })
})

app.get('/api/graph-data', (req, res) => {
  res.json(getValue(KEYS.graphData, { nodes: [], links: [] }))
})

app.put('/api/graph-data', (req, res) => {
  setValue(KEYS.graphData, req.body || { nodes: [], links: [] })
  res.json({ ok: true })
})

app.get('/api/settings', (req, res) => {
  res.json(
    getValue(KEYS.settings, { apiProvider: 'mock', apiKey: '', theme: 'light' })
  )
})

app.put('/api/settings', (req, res) => {
  setValue(
    KEYS.settings,
    req.body || { apiProvider: 'mock', apiKey: '', theme: 'light' }
  )
  res.json({ ok: true })
})

app.get('/api/export', (req, res) => {
  const data = exportAll()
  data.exportDate = new Date().toISOString()
  res.json(data)
})

app.post('/api/import', (req, res) => {
  const payload = req.body || {}
  importAll(payload)
  res.json({ ok: true })
})

const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`)
})
