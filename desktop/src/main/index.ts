import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join, basename, relative } from 'path'
import * as fs from 'fs/promises'
import { existsSync } from 'fs'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  // --- Vault FS Implementation ---
  const vaultPath = join(app.getPath('documents'), 'MindifyVault')
  
  if (!existsSync(vaultPath)) {
    fs.mkdir(vaultPath, { recursive: true }).catch(console.error)
  }

  ipcMain.handle('vault:read', async (_, fileName: string) => {
    try {
      const filePath = join(vaultPath, fileName)
      return await fs.readFile(filePath, 'utf-8')
    } catch (e: any) {
      if (e.code === 'ENOENT') return ''
      throw e
    }
  })

  ipcMain.handle('vault:write', async (_, fileName: string, content: string) => {
    const filePath = join(vaultPath, fileName)
    await fs.writeFile(filePath, content, 'utf-8')
    return true
  })

  ipcMain.handle('vault:list', async () => {
    const getFiles = async (dir: string): Promise<any[]> => {
      const entries = await fs.readdir(dir, { withFileTypes: true })
      const files = await Promise.all(entries.map(async (entry) => {
        const fullPath = join(dir, entry.name)
        if (entry.isDirectory()) {
          return { name: entry.name, isDirectory: true, children: await getFiles(fullPath) }
        } else if (entry.name.endsWith('.md')) {
          return { name: entry.name, isDirectory: false, path: relative(vaultPath, fullPath) }
        }
        return null
      }))
      return files.filter(f => f !== null)
    }
    
    try {
      return await getFiles(vaultPath)
    } catch (e) {
      return []
    }
  })

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
