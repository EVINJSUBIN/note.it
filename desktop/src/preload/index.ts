import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const vaultAPI = {
  readFile: (fileName: string) => ipcRenderer.invoke('vault:read', fileName),
  writeFile: (fileName: string, content: string) => ipcRenderer.invoke('vault:write', fileName, content),
  listFiles: () => ipcRenderer.invoke('vault:list')
}

const api = {}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
    contextBridge.exposeInMainWorld('vaultAPI', vaultAPI)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
  // @ts-ignore
  window.vaultAPI = vaultAPI
}
