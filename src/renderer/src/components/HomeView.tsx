import {
  Play,
  Square,
  FolderOpen,
  Globe,
  Wifi,
  WifiOff,
  Wrench,
  Sparkles,
  ShoppingBag
} from 'lucide-react'
import {
  Account,
  LauncherManifest,
  LaunchProgress,
  ModpackProfile,
  ServerStatus
} from '@shared/types'
import logoUrl from '../assets/logo.png'
import discordIconUrl from '../assets/discord.png'

interface HomeViewProps {
  profile: ModpackProfile
  manifest: LauncherManifest
  serverStatus: ServerStatus
  account: Account | null
  progress: LaunchProgress
  onLaunch: () => void
  onStop: () => void
  onOpenAccountModal: () => void
}

export function HomeView({
  profile,
  manifest,
  serverStatus,
  account,
  progress,
  onLaunch,
  onStop,
  onOpenAccountModal
}: HomeViewProps): JSX.Element {
  const isBusy =
    progress.stage === 'java' ||
    progress.stage === 'sync' ||
    progress.stage === 'minecraft' ||
    progress.stage === 'loader' ||
    progress.stage === 'launching'
  const isRunning = progress.stage === 'running'

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Scrollable Main Hero + News */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
        {/* Hero Banner */}
        <section className="relative rounded-2xl border border-obsidian-600/80 nr-hero-backdrop p-7 overflow-hidden">
          <div className="absolute -right-12 -top-12 w-72 h-72 rounded-full bg-crimson-500/10 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col gap-3 max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-crimson-500/20 text-crimson-400 border border-crimson-500/30">
                  {profile.subtitle}
                </span>
                {profile.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-obsidian-900/80 text-gold-400 border border-obsidian-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <img
                src={logoUrl}
                alt={profile.name}
                className="w-72 sm:w-80 h-auto object-contain my-1 drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
              />

              <p className="text-sm text-ivory-300 leading-relaxed">{profile.description}</p>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  onClick={() => window.nrAPI.openProfileFolder(profile.id)}
                  className="px-3.5 py-2 rounded-lg bg-obsidian-800/90 hover:bg-obsidian-700 border border-obsidian-600 text-xs font-semibold text-ivory-200 flex items-center gap-2 transition-colors"
                >
                  <FolderOpen className="w-4 h-4 text-gold-400" />
                  Carpeta del Modpack
                </button>
                {manifest.links.discord && (
                  <button
                    onClick={() => window.nrAPI.openExternal(manifest.links.discord!)}
                    className="px-3.5 py-2 rounded-lg bg-[#5865F2]/20 hover:bg-[#5865F2]/30 border border-[#5865F2]/45 text-xs font-semibold text-ivory-100 flex items-center gap-2 transition-colors"
                  >
                    <img src={discordIconUrl} alt="Discord" className="w-4 h-4 object-contain" />
                    Discord
                  </button>
                )}
                {manifest.links.website && (
                  <button
                    onClick={() => window.nrAPI.openExternal(manifest.links.website!)}
                    className="px-3.5 py-2 rounded-lg bg-obsidian-800/90 hover:bg-obsidian-700 border border-obsidian-600 hover:border-crimson-500/50 text-xs font-semibold text-ivory-200 flex items-center gap-2 transition-colors"
                  >
                    <Globe className="w-4 h-4 text-crimson-400" />
                    Página Web
                  </button>
                )}
                {manifest.links.store && (
                  <button
                    onClick={() => window.nrAPI.openExternal(manifest.links.store!)}
                    className="px-3.5 py-2 rounded-lg bg-gold-500/15 hover:bg-gold-500/25 border border-gold-500/40 text-xs font-semibold text-gold-300 flex items-center gap-2 transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4 text-gold-400" />
                    Tienda
                  </button>
                )}
              </div>
            </div>

            {/* Live Server Status Card */}
            <div className="w-full lg:w-64 rounded-xl bg-obsidian-900/85 border border-obsidian-700 p-4 flex flex-col gap-3 shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-ivory-500">
                  Estado del Servidor
                </span>
                {serverStatus.state === 'online' && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <Wifi className="w-3.5 h-3.5" /> Online
                  </span>
                )}
                {serverStatus.state === 'offline' && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-crimson-400">
                    <WifiOff className="w-3.5 h-3.5" /> Offline
                  </span>
                )}
                {serverStatus.state === 'development' && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-gold-400">
                    <Wrench className="w-3.5 h-3.5" /> En desarrollo
                  </span>
                )}
                {serverStatus.state === 'checking' && (
                  <span className="text-xs text-ivory-400">Comprobando...</span>
                )}
              </div>

              {serverStatus.state === 'online' ? (
                <div className="flex items-baseline justify-between">
                  <div>
                    <div className="text-2xl font-bold text-ivory-100 font-mono">
                      {serverStatus.playersOnline}
                      <span className="text-sm text-ivory-500">/{serverStatus.playersMax}</span>
                    </div>
                    <div className="text-[11px] text-ivory-400">Ninjas conectados</div>
                  </div>
                  {serverStatus.latencyMs !== undefined && (
                    <span className="text-xs font-mono text-emerald-400">
                      {serverStatus.latencyMs} ms
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-xs text-ivory-400 leading-relaxed">
                  {serverStatus.motd ||
                    'Cuando el hosting esté activo, aquí verás los jugadores en vivo y el ping.'}
                </p>
              )}

              <div className="pt-2 border-t border-obsidian-700/80 flex items-center justify-between text-[11px] text-ivory-400">
                <span>Java requerido</span>
                <span className="font-mono text-gold-400">Temurin {profile.javaVersion}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-ivory-400">
                <span>Mods en manifiesto</span>
                <span className="font-mono text-ivory-200">{profile.files.length}</span>
              </div>
            </div>
          </div>
        </section>

        {/* News & Updates */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gold-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-ivory-200">
              Novedades de Ninja&apos;s Rise
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {manifest.news.map((item) => (
              <article
                key={item.id}
                className="rounded-xl bg-obsidian-800/80 border border-obsidian-700/80 hover:border-crimson-500/40 p-4 flex flex-col gap-2 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-crimson-950 text-gold-400 border border-gold-500/20">
                    {item.tag}
                  </span>
                  <span className="text-[11px] text-ivory-500">{item.date}</span>
                </div>
                <h4 className="text-sm font-bold text-ivory-100">{item.title}</h4>
                <p className="text-xs text-ivory-400 leading-relaxed">{item.summary}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Play Bar */}
      <footer className="px-6 py-4 bg-obsidian-950/95 border-t border-obsidian-700/80 flex items-center justify-between gap-6 shrink-0">
        <div className="flex-1 min-w-0">
          {progress.stage === 'error' ? (
            <div className="text-xs text-crimson-400 font-medium truncate">{progress.message}</div>
          ) : isBusy ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ivory-200 font-medium truncate">
                  {progress.message}
                  {progress.detail ? (
                    <span className="text-ivory-500 ml-2 font-mono text-[11px]">
                      {progress.detail}
                    </span>
                  ) : null}
                </span>
                <span className="font-mono text-gold-400 ml-3">{progress.percent}%</span>
              </div>
              <div className="h-2 rounded-full bg-obsidian-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-crimson-500 to-gold-400 transition-all duration-300"
                  style={{ width: `${Math.max(4, progress.percent)}%` }}
                />
              </div>
            </div>
          ) : isRunning ? (
            <div className="flex items-center gap-2 text-sm text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {progress.message}
            </div>
          ) : (
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-ivory-100">
                {profile.name} <span className="text-gold-400 font-mono text-xs">v{profile.version}</span>
              </span>
              <span className="text-xs text-ivory-400">
                Minecraft {profile.minecraftVersion} • {profile.loader.type.toUpperCase()}{' '}
                {profile.loader.version}
              </span>
            </div>
          )}
        </div>

        <div className="shrink-0">
          {!account ? (
            <button
              onClick={onOpenAccountModal}
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-obsidian-950 font-extrabold text-sm tracking-wide uppercase shadow-gold transition-all"
            >
              Elegir Cuenta
            </button>
          ) : isRunning ? (
            <button
              onClick={onStop}
              className="px-7 py-3.5 rounded-xl bg-obsidian-700 hover:bg-crimson-600 text-ivory-100 font-extrabold text-sm tracking-wide uppercase flex items-center gap-2 transition-all"
            >
              <Square className="w-4 h-4 fill-current" />
              Detener
            </button>
          ) : (
            <button
              onClick={onLaunch}
              disabled={isBusy}
              className="px-9 py-3.5 rounded-xl bg-gradient-to-r from-crimson-600 via-crimson-500 to-crimson-500 hover:from-crimson-500 hover:to-crimson-400 text-white font-extrabold text-sm tracking-widest uppercase flex items-center gap-2.5 shadow-crimson transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-current" />
              {isBusy ? 'Preparando...' : 'Jugar'}
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}
