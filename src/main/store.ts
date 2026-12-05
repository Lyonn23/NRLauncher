import { app } from 'electron'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import os from 'os'
import { Account, LauncherSettings } from '@shared/types'
import { LAUNCHER_CONFIG } from '@shared/config'

interface PersistedState {
  settings: LauncherSettings
  accounts: Account[]
  activeAccountId: string | null
  selectedProfileId: string | null
}

function getDefaultDataDir(): string {
  const home = os.homedir()
  if (process.platform === 'win32') {
    const appData = process.env.APPDATA || join(home, 'AppData', 'Roaming')
    return join(appData, LAUNCHER_CONFIG.defaultDataFolderName)
  }
  if (process.platform === 'darwin') {
    return join(home, 'Library', 'Application Support', 'NRLauncher')
  }
  return join(home, LAUNCHER_CONFIG.defaultDataFolderName)
}

function getDefaultSettings(): LauncherSettings {
  const totalRamMb = Math.floor(os.totalmem() / (1024 * 1024))
  const defaultMax = Math.min(Math.max(4096, Math.floor(totalRamMb * 0.4)), 8192)
  return {
    minRamMb: 2048,
    maxRamMb: defaultMax,
    width: 1280,
    height: 720,
    fullscreen: false,
    closeOnLaunch: false,
    autoConnect: true,
    manifestUrl: LAUNCHER_CONFIG.defaultManifestUrl,
    dataDir: getDefaultDataDir(),
    customJavaPath: '',
    jvmArgs: '-XX:+UseG1GC -XX:+UnlockExperimentalVMOptions -XX:G1NewSizePercent=20 -XX:G1ReservePercent=20'
  }
}

class LauncherStore {
  private state: PersistedState
  private filePath: string

  constructor() {
    const userData = app.getPath('userData')
    if (!existsSync(userData)) {
      mkdirSync(userData, { recursive: true })
    }
    this.filePath = join(userData, 'nrlauncher-state.json')
    this.state = this.load()
  }

  private load(): PersistedState {
    const defaults: PersistedState = {
      settings: getDefaultSettings(),
      accounts: [],
      activeAccountId: null,
      selectedProfileId: null
    }
    if (!existsSync(this.filePath)) {
      return defaults
    }
    try {
      const raw = readFileSync(this.filePath, 'utf-8')
      const parsed = JSON.parse(raw) as Partial<PersistedState>
      const mergedSettings = { ...defaults.settings, ...(parsed.settings || {}) }
      if (
        mergedSettings.manifestUrl.includes('imarriaga20/Ninja-s-Rise-Proyect') ||
        mergedSettings.manifestUrl.includes('imarriaga20/NRModpack-Client')
      ) {
        mergedSettings.manifestUrl = LAUNCHER_CONFIG.defaultManifestUrl
      }
      return {
        settings: mergedSettings,
        accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
        activeAccountId: parsed.activeAccountId ?? null,
        selectedProfileId: parsed.selectedProfileId ?? null
      }
    } catch {
      return defaults
    }
  }

  private save(): void {
    writeFileSync(this.filePath, JSON.stringify(this.state, null, 2), 'utf-8')
  }

  getSettings(): LauncherSettings {
    return { ...this.state.settings }
  }

  updateSettings(partial: Partial<LauncherSettings>): LauncherSettings {
    this.state.settings = { ...this.state.settings, ...partial }
    this.save()
    return this.getSettings()
  }

  getAccounts(): { accounts: Account[]; activeAccountId: string | null } {
    return {
      accounts: [...this.state.accounts],
      activeAccountId: this.state.activeAccountId
    }
  }

  upsertAccount(account: Account): { accounts: Account[]; activeAccountId: string | null } {
    const idx = this.state.accounts.findIndex(
      (a) => a.id === account.id || (a.type === account.type && a.username.toLowerCase() === account.username.toLowerCase())
    )
    if (idx >= 0) {
      this.state.accounts[idx] = account
    } else {
      this.state.accounts.push(account)
    }
    this.state.activeAccountId = account.id
    this.save()
    return this.getAccounts()
  }

  setActiveAccount(accountId: string): { accounts: Account[]; activeAccountId: string | null } {
    if (this.state.accounts.some((a) => a.id === accountId)) {
      this.state.activeAccountId = accountId
      this.save()
    }
    return this.getAccounts()
  }

  removeAccount(accountId: string): { accounts: Account[]; activeAccountId: string | null } {
    this.state.accounts = this.state.accounts.filter((a) => a.id !== accountId)
    if (this.state.activeAccountId === accountId) {
      this.state.activeAccountId = this.state.accounts[0]?.id ?? null
    }
    this.save()
    return this.getAccounts()
  }

  getSelectedProfileId(): string | null {
    return this.state.selectedProfileId
  }

  setSelectedProfileId(profileId: string): void {
    this.state.selectedProfileId = profileId
    this.save()
  }
}

let storeInstance: LauncherStore | null = null

export function getStore(): LauncherStore {
  if (!storeInstance) {
    storeInstance = new LauncherStore()
  }
  return storeInstance
}
