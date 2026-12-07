import { app, BrowserWindow, ipcMain, nativeImage, shell } from 'electron'
import { join } from 'path'
import { mkdirSync } from 'fs'
import os from 'os'
import { autoUpdater } from 'electron-updater'
import { getStore } from './store'
import { createOfflineAccount, loginWithMicrosoft } from './auth'
import { fetchManifest } from './manifest'
import { queryServerStatus } from './server-status'
import { isGameRunning, killActiveGame, launchProfile } from './minecraft'
import { initDiscordPresence, setDiscordActivity, stopDiscordPresence } from './discord-rpc'
import {
  LaunchProgress,
  LauncherSettings,
  LogEntry,
  ModpackProfile,
  UpdaterStatus
} from '@shared/types'

let mainWindow: BrowserWindow | null = null

function sendProgress(progress: LaunchProgress): void {
  mainWindow?.webContents.send('game:progress', progress)
}

function sendLog(level: LogEntry['level'], message: string): void {
  const entry: LogEntry = {
    timestamp: new Date().toLocaleTimeString('es-ES', { hour12: false }),
    level,
    message
  }
  mainWindow?.webContents.send('game:log', entry)
}

function sendUpdaterStatus(status: UpdaterStatus): void {
  mainWindow?.webContents.send('updater:status', status)
}

function setupAutoUpdater(): void {
  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => {
    sendUpdaterStatus({ state: 'checking' })
  })

  autoUpdater.on('update-available', (info) => {
    sendLog('info', `Nueva versión de NRLauncher disponible: v${info.version}`)
    sendUpdaterStatus({ state: 'available', version: info.version })
  })

  autoUpdater.on('update-not-available', () => {
    sendLog('info', `NRLauncher v${app.getVersion()} está actualizado.`)
    sendUpdaterStatus({ state: 'up-to-date', version: app.getVersion() })
  })

  autoUpdater.on('download-progress', (progressObj) => {
    sendUpdaterStatus({
      state: 'downloading',
      percent: Math.round(progressObj.percent)
    })
  })

  autoUpdater.on('update-downloaded', (info) => {
    sendLog('info', `NRLauncher v${info.version} descargado. Instalando actualización...`)
    sendUpdaterStatus({ state: 'downloaded', version: info.version })
    if (!isGameRunning()) {
      setTimeout(() => {
        if (!isGameRunning()) {
          autoUpdater.quitAndInstall(true, true)
        }
      }, 2500)
    }
  })

  autoUpdater.on('error', (err) => {
    sendUpdaterStatus({ state: 'error', message: err.message })
  })
}

function getWindowIcon(): Electron.NativeImage {
  const iconFile = process.platform === 'win32' ? 'icon.ico' : 'icon.png'
  const iconPath = app.isPackaged
    ? join(process.resourcesPath, iconFile)
    : join(__dirname, `../../build/${iconFile}`)
  return nativeImage.createFromPath(iconPath)
}

function createWindow(): void {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.ninjasrise.launcher')
  }
  const windowIcon = getWindowIcon()
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 720,
    minWidth: 980,
    minHeight: 620,
    show: false,
    frame: false,
    backgroundColor: '#0C0A0A',
    icon: windowIcon,
    title: "NRLauncher — Ninja's Rise",
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })
  if (process.platform === 'win32' && !windowIcon.isEmpty()) {
    mainWindow.setIcon(windowIcon)
  }

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function registerIpcHandlers(): void {
  // Window controls
  ipcMain.handle('window:minimize', () => mainWindow?.minimize())
  ipcMain.handle('window:maximize', () => {
    if (!mainWindow) return
    if (mainWindow.isMaximized()) mainWindow.unmaximize()
    else mainWindow.maximize()
  })
  ipcMain.handle('window:close', () => mainWindow?.close())

  // System & shell
  ipcMain.handle('system:info', () => ({
    totalMemoryMb: Math.floor(os.totalmem() / (1024 * 1024)),
    platform: process.platform,
    arch: process.arch,
    appVersion: app.getVersion()
  }))

  ipcMain.handle('shell:open-external', async (_e, url: string) => {
    if (url && /^https?:\/\//i.test(url)) {
      await shell.openExternal(url)
    }
  })

  ipcMain.handle('shell:open-profile-folder', async (_e, profileId: string) => {
    const dir = join(getStore().getSettings().dataDir, 'instances', profileId)
    mkdirSync(dir, { recursive: true })
    await shell.openPath(dir)
  })

  ipcMain.handle('shell:open-data-folder', async () => {
    const dir = getStore().getSettings().dataDir
    mkdirSync(dir, { recursive: true })
    await shell.openPath(dir)
  })

  // Settings
  ipcMain.handle('settings:get', () => getStore().getSettings())
  ipcMain.handle('settings:update', (_e, partial: Partial<LauncherSettings>) =>
    getStore().updateSettings(partial)
  )

  // Accounts
  ipcMain.handle('auth:get-accounts', () => getStore().getAccounts())
  ipcMain.handle('auth:login-offline', (_e, username: string) => {
    const account = createOfflineAccount(username)
    sendLog('info', `Cuenta offline añadida: ${account.username}`)
    return getStore().upsertAccount(account)
  })
  ipcMain.handle('auth:login-microsoft', async () => {
    const account = await loginWithMicrosoft()
    sendLog('info', `Sesión de Microsoft iniciada: ${account.username}`)
    return getStore().upsertAccount(account)
  })
  ipcMain.handle('auth:set-active', (_e, accountId: string) =>
    getStore().setActiveAccount(accountId)
  )
  ipcMain.handle('auth:remove', (_e, accountId: string) => getStore().removeAccount(accountId))

  // Manifest
  ipcMain.handle('manifest:get', async () => {
    const settings = getStore().getSettings()
    const { manifest, source } = await fetchManifest(settings.manifestUrl, settings.dataDir)
    const selectedProfileId = getStore().getSelectedProfileId()
    return { manifest, source, selectedProfileId }
  })

  ipcMain.handle('manifest:select-profile', (_e, profileId: string) => {
    getStore().setSelectedProfileId(profileId)
  })

  // Server status
  ipcMain.handle('server:status', (_e, host?: string, port?: number) =>
    queryServerStatus(host, port)
  )

  // Launch game
  ipcMain.handle('game:launch', async (_e, profile: ModpackProfile) => {
    const store = getStore()
    const settings = store.getSettings()
    const { accounts, activeAccountId } = store.getAccounts()
    const account = accounts.find((a) => a.id === activeAccountId)

    if (!account) {
      throw new Error('Primero debes iniciar sesión o crear un perfil de jugador.')
    }

    try {
      setDiscordActivity({
        details: `Preparando ${profile.name}`,
        state: 'Sincronizando modpack...',
        startTimestamp: Date.now()
      })
      await launchProfile(profile, account, settings, {
        onProgress: (progress) => {
          sendProgress(progress)
          if (progress.stage === 'running') {
            setDiscordActivity({
              details: `Jugando en ${profile.name}`,
              state: `Minecraft ${profile.minecraftVersion} · ${profile.loader.type.toUpperCase()}`,
              startTimestamp: Date.now()
            })
            if (settings.closeOnLaunch) {
              mainWindow?.hide()
            }
          }
        },
        onLog: sendLog,
        onGameExit: () => {
          sendProgress({ stage: 'idle', message: 'Listo para jugar', percent: 0 })
          setDiscordActivity({
            details: 'En NRLauncher',
            state: `Listo para ${profile.name}`,
            startTimestamp: Date.now()
          })
          if (settings.closeOnLaunch) {
            mainWindow?.show()
          }
        }
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      sendLog('error', `Error al iniciar: ${message}`)
      sendProgress({ stage: 'error', message, percent: 0 })
      setDiscordActivity({
        details: 'En NRLauncher',
        state: `Listo para ${profile.name}`,
        startTimestamp: Date.now()
      })
      throw err
    }
  })

  ipcMain.handle('game:stop', () => {
    const stopped = killActiveGame()
    if (stopped) {
      sendLog('warn', 'Proceso de Minecraft detenido manualmente.')
      sendProgress({ stage: 'idle', message: 'Detenido', percent: 0 })
    }
    return stopped
  })

  // Auto-updater controls
  ipcMain.handle('updater:check', async () => {
    if (!app.isPackaged) {
      sendUpdaterStatus({
        state: 'up-to-date',
        version: app.getVersion(),
        message: 'Las actualizaciones automáticas solo funcionan en la versión instalada (.exe).'
      })
      return
    }
    sendUpdaterStatus({ state: 'checking' })
    try {
      await autoUpdater.checkForUpdates()
    } catch (err) {
      sendUpdaterStatus({
        state: 'error',
        message: err instanceof Error ? err.message : 'No se pudo comprobar actualizaciones.'
      })
    }
  })

  ipcMain.handle('updater:install-now', () => {
    autoUpdater.quitAndInstall(false, true)
  })
}

const gotSingleInstanceLock = app.requestSingleInstanceLock()
if (!gotSingleInstanceLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
    }
  })

  app.whenReady().then(() => {
    registerIpcHandlers()
    createWindow()
    initDiscordPresence()

    if (app.isPackaged) {
      setupAutoUpdater()
      autoUpdater.checkForUpdates().catch(() => {
        // Ignore update errors when offline
      })
      setInterval(() => {
        autoUpdater.checkForUpdates().catch(() => {})
      }, 1000 * 60 * 30)
    }

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })
}

app.on('window-all-closed', () => {
  stopDiscordPresence()
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
