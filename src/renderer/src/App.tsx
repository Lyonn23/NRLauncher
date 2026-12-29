import { useCallback, useEffect, useMemo, useState } from 'react'
import { Download, RefreshCw } from 'lucide-react'
import {
  Account,
  LauncherManifest,
  LauncherSettings,
  LaunchProgress,
  LogEntry,
  ServerStatus,
  SystemInfo,
  UpdaterStatus
} from '@shared/types'
import { DEFAULT_MANIFEST } from '@shared/default-manifest'
import { TitleBar } from './components/TitleBar'
import { NavTab, Sidebar } from './components/Sidebar'
import { HomeView } from './components/HomeView'
import { ModsView } from './components/ModsView'
import { SettingsView } from './components/SettingsView'
import { ConsoleView } from './components/ConsoleView'
import { AccountModal } from './components/AccountModal'

export function App(): JSX.Element {
  const [activeTab, setActiveTab] = useState<NavTab>('home')
  const [manifest, setManifest] = useState<LauncherManifest>(DEFAULT_MANIFEST)
  const [manifestSource, setManifestSource] = useState<'remote' | 'local' | 'fallback'>('fallback')
  const [selectedProfileId, setSelectedProfileId] = useState<string>(DEFAULT_MANIFEST.profiles[0].id)
  const [refreshingManifest, setRefreshingManifest] = useState(false)

  const [accounts, setAccounts] = useState<Account[]>([])
  const [activeAccountId, setActiveAccountId] = useState<string | null>(null)
  const [accountModalOpen, setAccountModalOpen] = useState(false)

  const [settings, setSettings] = useState<LauncherSettings | null>(null)
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null)
  const [serverStatus, setServerStatus] = useState<ServerStatus>({ state: 'checking' })

  const [progress, setProgress] = useState<LaunchProgress>({
    stage: 'idle',
    message: 'Listo para jugar',
    percent: 0
  })
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [unreadErrors, setUnreadErrors] = useState(0)
  const [updaterStatus, setUpdaterStatus] = useState<UpdaterStatus>({ state: 'idle' })

  const selectedProfile = useMemo(
    () => manifest.profiles.find((p) => p.id === selectedProfileId) || manifest.profiles[0],
    [manifest.profiles, selectedProfileId]
  )

  const activeAccount = useMemo(
    () => accounts.find((a) => a.id === activeAccountId) || null,
    [accounts, activeAccountId]
  )

  const loadManifest = useCallback(async (silent = false) => {
    if (!silent) setRefreshingManifest(true)
    try {
      const res = await window.nrAPI.getManifest()
      setManifest(res.manifest)
      setManifestSource(res.source)
      if (
        res.selectedProfileId &&
        res.manifest.profiles.some((p) => p.id === res.selectedProfileId)
      ) {
        setSelectedProfileId(res.selectedProfileId)
      } else if (res.manifest.profiles[0]) {
        setSelectedProfileId((prev) =>
          res.manifest.profiles.some((p) => p.id === prev) ? prev : res.manifest.profiles[0].id
        )
      }
    } finally {
      if (!silent) setRefreshingManifest(false)
    }
  }, [])

  useEffect(() => {
    const boot = async (): Promise<void> => {
      const [sys, cfg, accs] = await Promise.all([
        window.nrAPI.getSystemInfo(),
        window.nrAPI.getSettings(),
        window.nrAPI.getAccounts()
      ])
      setSystemInfo(sys)
      setSettings(cfg)
      setAccounts(accs.accounts)
      setActiveAccountId(accs.activeAccountId)
      await loadManifest()
    }
    boot()

    const unsubProgress = window.nrAPI.onLaunchProgress((p) => setProgress(p))
    const unsubLog = window.nrAPI.onLog((entry) => {
      setLogs((prev) => [...prev.slice(-600), entry])
      if (entry.level === 'error') {
        setUnreadErrors((n) => n + 1)
      }
    })
    const unsubUpdater = window.nrAPI.onUpdaterStatus((st) => setUpdaterStatus(st))

    // Real-time manifest polling every 60s and when returning focus to NRLauncher
    const manifestPoll = setInterval(() => {
      loadManifest(true)
    }, 60000)
    const onFocus = (): void => {
      loadManifest(true)
    }
    window.addEventListener('focus', onFocus)

    return () => {
      unsubProgress()
      unsubLog()
      unsubUpdater()
      clearInterval(manifestPoll)
      window.removeEventListener('focus', onFocus)
    }
  }, [loadManifest])

  useEffect(() => {
    if (!selectedProfile) return
    let active = true
    const check = async (): Promise<void> => {
      setServerStatus({ state: 'checking' })
      const st = await window.nrAPI.getServerStatus(
        selectedProfile.server?.host,
        selectedProfile.server?.port
      )
      if (active) setServerStatus(st)
    }
    check()
    const timer = setInterval(check, 30000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [selectedProfile])

  const handleSelectProfile = (profileId: string): void => {
    setSelectedProfileId(profileId)
    window.nrAPI.setSelectedProfile(profileId)
  }

  const handleSelectTab = (tab: NavTab): void => {
    setActiveTab(tab)
    if (tab === 'console') setUnreadErrors(0)
  }

  const handleLaunch = async (): Promise<void> => {
    if (!selectedProfile) return
    try {
      setProgress({
        stage: 'sync',
        message: 'Comprobando actualizaciones del modpack...',
        percent: 3
      })
      const latest = await window.nrAPI.getManifest()
      setManifest(latest.manifest)
      setManifestSource(latest.source)
      const freshProfile =
        latest.manifest.profiles.find((p) => p.id === selectedProfile.id) ||
        latest.manifest.profiles[0] ||
        selectedProfile
      await window.nrAPI.launchGame(freshProfile)
    } catch {
      // Progress and console already show the error
    }
  }

  const handleSaveSettings = async (partial: Partial<LauncherSettings>): Promise<void> => {
    const updated = await window.nrAPI.updateSettings(partial)
    setSettings(updated)
    if (partial.manifestUrl && partial.manifestUrl !== settings?.manifestUrl) {
      await loadManifest()
    }
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#090b10] text-[#f4f1ee] overflow-hidden">
      <TitleBar
        manifestSource={manifestSource}
        appVersion={systemInfo?.appVersion ?? '1.0.0'}
        onRefreshManifest={() => loadManifest(false)}
        refreshing={refreshingManifest}
      />

      {(updaterStatus.state === 'downloading' || updaterStatus.state === 'downloaded') && (
        <div
          aria-live="polite"
          className="px-4 py-2 bg-[#131722] border-b border-[#d92b38]/35 flex items-center justify-between text-xs shrink-0"
        >
          <span className="flex items-center gap-2 text-[#f4f1ee]">
            {updaterStatus.state === 'downloading' ? (
              <>
                <Download className="w-3.5 h-3.5 text-[#ffd86b]" strokeWidth={1.8} aria-hidden="true" />
                <span className="tabular-nums">
                  Descargando actualización de NRLauncher
                  {updaterStatus.percent !== undefined ? ` (${updaterStatus.percent}%)` : ''}…
                </span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5 text-[#3ddc84] animate-spin" strokeWidth={1.8} aria-hidden="true" />
                <span>
                  NRLauncher v{updaterStatus.version} descargado — instalando automáticamente…
                </span>
              </>
            )}
          </span>
          {updaterStatus.state === 'downloaded' && (
            <button
              type="button"
              onClick={() => window.nrAPI.installUpdateNow()}
              className="nr-btn-gold h-7 px-3 text-[#090b10] font-bold text-[11px] uppercase tracking-wide"
            >
              Reiniciar e instalar
            </button>
          )}
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          profiles={manifest.profiles}
          selectedProfileId={selectedProfile.id}
          onSelectProfile={handleSelectProfile}
          activeAccount={activeAccount}
          onOpenAccountModal={() => setAccountModalOpen(true)}
          unreadErrors={unreadErrors}
          links={manifest.links}
        />

        <main key={activeTab} className="nr-view-enter flex-1 flex flex-col overflow-hidden nr-grid-bg">
          {activeTab === 'home' && (
            <HomeView
              profile={selectedProfile}
              manifest={manifest}
              serverStatus={serverStatus}
              account={activeAccount}
              settings={settings}
              progress={progress}
              onLaunch={handleLaunch}
              onStop={() => window.nrAPI.stopGame()}
              onOpenAccountModal={() => setAccountModalOpen(true)}
              onNavigateTab={handleSelectTab}
            />
          )}
          {activeTab === 'mods' && <ModsView profile={selectedProfile} />}
          {activeTab === 'console' && (
            <ConsoleView logs={logs} onClear={() => setLogs([])} />
          )}
          {activeTab === 'settings' && settings && (
            <SettingsView
              settings={settings}
              systemInfo={systemInfo}
              updaterStatus={updaterStatus}
              onSave={handleSaveSettings}
            />
          )}
        </main>
      </div>

      <AccountModal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        accounts={accounts}
        activeAccountId={activeAccountId}
        onAccountsChanged={(data) => {
          setAccounts(data.accounts)
          setActiveAccountId(data.activeAccountId)
        }}
      />
    </div>
  )
}
