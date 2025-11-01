import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const dataDir = path.resolve(process.cwd(), 'data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const dbPath = path.join(dataDir, 'mindmesh.db')
const db = new Database(dbPath)

db.pragma('journal_mode = WAL')

db.prepare(
  `CREATE TABLE IF NOT EXISTS kv (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`
).run()

export function getValue(key, defaultValue) {
  const row = db.prepare('SELECT value FROM kv WHERE key = ?').get(key)
  if (!row) return defaultValue
  try {
    return JSON.parse(row.value)
  } catch (_) {
    return defaultValue
  }
}

export function setValue(key, value) {
  const json = JSON.stringify(value)
  db.prepare(
    `INSERT INTO kv (key, value) VALUES (?, ?) 
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(key, json)
  return true
}

export function exportAll() {
  const rows = db.prepare('SELECT key, value FROM kv').all()
  const out = {}
  for (const r of rows) {
    try { out[r.key] = JSON.parse(r.value) } catch { out[r.key] = null }
  }
  return out
}

export function importAll(obj) {
  const insert = db.prepare(
    `INSERT INTO kv (key, value) VALUES (?, ?) 
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  )
  const tx = db.transaction((o) => {
    for (const [k, v] of Object.entries(o)) {
      insert.run(k, JSON.stringify(v))
    }
  })
  tx(obj)
}

export default db
