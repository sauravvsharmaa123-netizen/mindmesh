// Storage service for managing localStorage
const STORAGE_KEYS = {
  MATERIALS: 'mindmesh_materials',
  FLASHCARDS: 'mindmesh_flashcards',
  GRAPH_DATA: 'mindmesh_graph_data',
  SETTINGS: 'mindmesh_settings',
}

class StorageService {
  constructor() {
    this.useApi = (import.meta?.env?.VITE_USE_API === 'true')
    this.base = '/api'
  }

  async apiGet(path, fallback) {
    if (!this.useApi) return fallback
    try {
      const res = await fetch(`${this.base}${path}`)
      if (!res.ok) throw new Error('bad status')
      return await res.json()
    } catch (e) {
      return fallback
    }
  }

  async apiPut(path, body, okFallback = true) {
    if (!this.useApi) return okFallback
    try {
      const res = await fetch(`${this.base}${path}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      return res.ok
    } catch (e) {
      return false
    }
  }

  // Materials
  async getMaterials() {
    try {
      const ls = (() => {
        const data = localStorage.getItem(STORAGE_KEYS.MATERIALS)
        return data ? JSON.parse(data) : []
      })()
      return await this.apiGet('/materials', ls)
    } catch (error) {
      console.error('Error getting materials:', error)
      return []
    }
  }

  async saveMaterials(materials) {
    try {
      localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(materials))
      const ok = await this.apiPut('/materials', materials)
      return ok ?? true
    } catch (error) {
      console.error('Error saving materials:', error)
      return false
    }
  }

  // Flashcards
  async getFlashcards() {
    try {
      const ls = (() => {
        const data = localStorage.getItem(STORAGE_KEYS.FLASHCARDS)
        return data ? JSON.parse(data) : []
      })()
      return await this.apiGet('/flashcards', ls)
    } catch (error) {
      console.error('Error getting flashcards:', error)
      return []
    }
  }

  async saveFlashcards(flashcards) {
    try {
      localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(flashcards))
      const ok = await this.apiPut('/flashcards', flashcards)
      return ok ?? true
    } catch (error) {
      console.error('Error saving flashcards:', error)
      return false
    }
  }

  // Graph Data
  async getGraphData() {
    try {
      const ls = (() => {
        const data = localStorage.getItem(STORAGE_KEYS.GRAPH_DATA)
        return data ? JSON.parse(data) : { nodes: [], links: [] }
      })()
      return await this.apiGet('/graph-data', ls)
    } catch (error) {
      console.error('Error getting graph data:', error)
      return { nodes: [], links: [] }
    }
  }

  async saveGraphData(graphData) {
    try {
      localStorage.setItem(STORAGE_KEYS.GRAPH_DATA, JSON.stringify(graphData))
      const ok = await this.apiPut('/graph-data', graphData)
      return ok ?? true
    } catch (error) {
      console.error('Error saving graph data:', error)
      return false
    }
  }

  // Settings
  async getSettings() {
    try {
      const ls = (() => {
        const data = localStorage.getItem(STORAGE_KEYS.SETTINGS)
        return data ? JSON.parse(data) : {
          apiProvider: 'mock',
          apiKey: '',
          theme: 'light'
        }
      })()
      return await this.apiGet('/settings', ls)
    } catch (error) {
      console.error('Error getting settings:', error)
      return {
        apiProvider: 'mock',
        apiKey: '',
        theme: 'light'
      }
    }
  }

  async saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
      const ok = await this.apiPut('/settings', settings)
      return ok ?? true
    } catch (error) {
      console.error('Error saving settings:', error)
      return false
    }
  }

  // Clear all data
  async clearAll() {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key)
      })
      return true
    } catch (error) {
      console.error('Error clearing data:', error)
      return false
    }
  }

  // Export data as JSON
  async exportData() {
    try {
      if (this.useApi) {
        try {
          const res = await fetch(`${this.base}/export`)
          if (res.ok) {
            const data = await res.json()
            return JSON.stringify(data, null, 2)
          }
        } catch {}
      }
      const data = {
        materials: await this.getMaterials(),
        flashcards: await this.getFlashcards(),
        graphData: await this.getGraphData(),
        settings: await this.getSettings(),
        exportDate: new Date().toISOString()
      }
      return JSON.stringify(data, null, 2)
    } catch (error) {
      console.error('Error exporting data:', error)
      return null
    }
  }

  // Import data from JSON
  async importData(jsonString) {
    try {
      const data = JSON.parse(jsonString)
      if (this.useApi) {
        try {
          const res = await fetch(`${this.base}/import`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          })
          if (res.ok) return true
        } catch {}
      }
      if (data.materials) await this.saveMaterials(data.materials)
      if (data.flashcards) await this.saveFlashcards(data.flashcards)
      if (data.graphData) await this.saveGraphData(data.graphData)
      if (data.settings) await this.saveSettings(data.settings)
      
      return true
    } catch (error) {
      console.error('Error importing data:', error)
      return false
    }
  }
}

export const storageService = new StorageService()

