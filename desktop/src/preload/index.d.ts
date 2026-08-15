import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: unknown
    vaultAPI: {
      readFile: (fileName: string) => Promise<string>
      writeFile: (fileName: string, content: string) => Promise<boolean>
      listFiles: () => Promise<any[]>
    }
  }
}
