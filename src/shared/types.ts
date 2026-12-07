export type ModLoaderType = 'forge' | 'neoforge' | 'fabric' | 'vanilla'

export interface ManifestFile {
  /** Relative path inside the profile directory, e.g. "mods/example.jar" */
  path: string
  /** Direct HTTPS download URL (GitHub raw, GitHub Release, Cloudflare R2, etc.) */
  url: string
  /** SHA-256 hex digest for integrity & delta sync */
  sha256: string
  /** File size in bytes */
  size?: number
  /** Whether the file is mandatory */
  required?: boolean
  /** If true, download only when the file does not exist locally (preserves player settings) */
  onlyIfMissing?: boolean
}

export interface ModpackProfile {
  id: string
  name: string
  subtitle: string
  description: string
  version: string
  minecraftVersion: string
  loader: {
    type: ModLoaderType
    version: string
  }
  javaVersion: 8 | 17 | 21
  recommendedRamMb: number
  server?: {
    host: string
    port?: number
    autoConnect?: boolean
  }
  tags: string[]
  managedDirs: string[]
  files: ManifestFile[]
  status?: 'active' | 'development' | 'coming-soon'
}

export interface NewsItem {
  id: string
  title: string
  date: string
  tag: string
  summary: string
  url?: string
}

export interface LauncherManifest {
  manifestVersion: number
  updatedAt: string
  links: {
    website?: string
    discord?: string
    store?: string
  }
  news: NewsItem[]
  profiles: ModpackProfile[]
}

export interface Account {
  id: string
  type: 'microsoft' | 'offline'
  username: string
  uuid: string
  accessToken?: string
  refreshToken?: string
  expiresAt?: number
}

export interface LauncherSettings {
  minRamMb: number
  maxRamMb: number
  width: number
  height: number
  fullscreen: boolean
  closeOnLaunch: boolean
  autoConnect: boolean
  manifestUrl: string
  dataDir: string
  customJavaPath: string
  jvmArgs: string
}

export interface ServerStatus {
  state: 'online' | 'offline' | 'development' | 'checking'
  host?: string
  playersOnline?: number
  playersMax?: number
  latencyMs?: number
  motd?: string
  version?: string
}

export interface LaunchProgress {
  stage: 'idle' | 'java' | 'sync' | 'minecraft' | 'loader' | 'launching' | 'running' | 'error'
  message: string
  percent: number
  detail?: string
}

export interface LogEntry {
  timestamp: string
  level: 'info' | 'warn' | 'error' | 'game'
  message: string
}

export interface SystemInfo {
  totalMemoryMb: number
  platform: NodeJS.Platform
  arch: string
  appVersion: string
}

export interface UpdaterStatus {
  state: 'idle' | 'checking' | 'available' | 'downloading' | 'downloaded' | 'up-to-date' | 'error'
  version?: string
  percent?: number
  message?: string
}

