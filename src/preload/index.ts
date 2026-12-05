import { contextBridge, ipcRenderer } from 'electron'
import {
  Account,
  LauncherManifest,
  LauncherSettings,
  LaunchProgress,
  LogEntry,
  ModpackProfile,
  ServerStatus,
  SystemInfo,
  UpdaterStatus
} from '@shared/types'

const nrAPI = {
  // Window controls
  minimizeWindow: (): Promise<void> => ipcRenderer.invoke('window:minimize'),
  maximizeWindow: (): Promise<void> => ipcRenderer.invoke('window:maximize'),
  closeWindow: (): Promise<void> => ipcRenderer.invoke('window:close'),

  // System & shell
  getSystemInfo: (): Promise<SystemInfo> => ipcRenderer.invoke('system:info'),
  openExternal: (url: string): Promise<void> => ipcRenderer.invoke('shell:open-external', url),
  openProfileFolder: (profileId: string): Promise<void> =>
    ipcRenderer.invoke('shell:open-profile-folder', profileId),
  openDataFolder: (): Promise<void> => ipcRenderer.invoke('shell:open-data-folder'),

  // Settings
  getSettings: (): Promise<LauncherSettings> => ipcRenderer.invoke('settings:get'),
  updateSettings: (partial: Partial<LauncherSettings>): Promise<LauncherSettings> =>
    ipcRenderer.invoke('settings:update', partial),

  // Accounts
  getAccounts: (): Promise<{ accounts: Account[]; activeAccountId: string | null }> =>
    ipcRenderer.invoke('auth:get-accounts'),
  loginOffline: (
    username: string
  ): Promise<{ accounts: Account[]; activeAccountId: string | null }> =>
    ipcRenderer.invoke('auth:login-offline', username),
  loginMicrosoft: (): Promise<{ accounts: Account[]; activeAccountId: string | null }> =>
    ipcRenderer.invoke('auth:login-microsoft'),
  setActiveAccount: (
    accountId: string
  ): Promise<{ accounts: Account[]; activeAccountId: string | null }> =>
    ipcRenderer.invoke('auth:set-active', accountId),
  removeAccount: (
    accountId: string
  ): Promise<{ accounts: Account[]; activeAccountId: string | null }> =>
    ipcRenderer.invoke('auth:remove', accountId),

  // Manifest & Profiles
  getManifest: (): Promise<{
    manifest: LauncherManifest
    source: 'remote' | 'local' | 'fallback'
    selectedProfileId: string | null
  }> => ipcRenderer.invoke('manifest:get'),
  setSelectedProfile: (profileId: string): Promise<void> =>
    ipcRenderer.invoke('manifest:select-profile', profileId),

  // Server status
  getServerStatus: (host?: string, port?: number): Promise<ServerStatus> =>
    ipcRenderer.invoke('server:status', host, port),

  // Launch & process
  launchGame: (profile: ModpackProfile): Promise<void> =>
    ipcRenderer.invoke('game:launch', profile),
  stopGame: (): Promise<boolean> => ipcRenderer.invoke('game:stop'),

  // Auto-updater
  installUpdateNow: (): Promise<void> => ipcRenderer.invoke('updater:install-now'),
  checkForUpdates: (): Promise<void> => ipcRenderer.invoke('updater:check'),

  // Subscriptions
  onLaunchProgress: (callback: (progress: LaunchProgress) => void): (() => void) => {
    const listener = (_: Electron.IpcRendererEvent, data: LaunchProgress): void => callback(data)
    ipcRenderer.on('game:progress', listener)
    return () => ipcRenderer.removeListener('game:progress', listener)
  },
  onLog: (callback: (entry: LogEntry) => void): (() => void) => {
    const listener = (_: Electron.IpcRendererEvent, data: LogEntry): void => callback(data)
    ipcRenderer.on('game:log', listener)
    return () => ipcRenderer.removeListener('game:log', listener)
  },
  onUpdaterStatus: (callback: (status: UpdaterStatus) => void): (() => void) => {
    const listener = (_: Electron.IpcRendererEvent, data: UpdaterStatus): void => callback(data)
    ipcRenderer.on('updater:status', listener)
    return () => ipcRenderer.removeListener('updater:status', listener)
  }
}

export type NRLauncherAPI = typeof nrAPI

contextBridge.exposeInMainWorld('nrAPI', nrAPI)
