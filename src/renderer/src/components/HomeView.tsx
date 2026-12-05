import { useEffect, useState } from 'react'
import {
  Play,
  Square,
  FolderOpen,
  Wifi,
  WifiOff,
  Wrench,
  Sparkles,
  Package,
  Cpu,
  SlidersHorizontal,
  ShieldCheck,
  User,
  Layers,
  Coffee,
  Flame,
  ScrollText,
  RefreshCw
} from 'lucide-react'
import {
  Account,
  LauncherManifest,
  LauncherSettings,
  LaunchProgress,
  ModpackProfile,
  ServerStatus
} from '@shared/types'
import { NavTab } from './Sidebar'
import slide0 from '../assets/slides/slide-0.jpg'
import slide1 from '../assets/slides/slide-1.jpg'
import slide2 from '../assets/slides/slide-2.jpg'
import slide3 from '../assets/slides/slide-3.jpg'
import slide4 from '../assets/slides/slide-4.jpg'

const HERO_SLIDES = [slide0, slide1, slide2, slide3, slide4]

interface HomeViewProps {
  profile: ModpackProfile
  manifest: LauncherManifest
  serverStatus: ServerStatus
  account: Account | null
  settings: LauncherSettings | null
  progress: LaunchProgress
  onLaunch: () => void
  onStop: () => void
  onOpenAccountModal: () => void
  onNavigateTab: (tab: NavTab) => void
}

export function HomeView({
  profile,
  manifest,
  serverStatus,
  account,
  settings,
  progress,
  onLaunch,
  onStop,
  onOpenAccountModal,
  onNavigateTab
}: HomeViewProps): JSX.Element {
  const [slideIndex, setSlideIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 7000)
    return () => clearInterval(timer)
  }, [])

  const isBusy =
    progress.stage === 'java' ||
    progress.stage === 'sync' ||
    progress.stage === 'minecraft' ||
    progress.stage === 'loader' ||
    progress.stage === 'launching'
  const isRunning = progress.stage === 'running'

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
        {/* Cinematic Animated Hero */}
        <section className="nr-stagger-1 relative rounded-2xl border border-obsidian-600/90 nr-hero-backdrop p-6 overflow-hidden shadow-2xl">
          {/* Crossfading Background Artwork */}
          {HERO_SLIDES.map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt=""
              aria-hidden="true"
              className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-1000 pointer-events-none ${
                idx === slideIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian-950/95 via-obsidian-950/75 to-obsidian-950/35 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-transparent to-obsidian-950/40 pointer-events-none" />
          <div className="nr-aura-crimson absolute -right-14 -top-14 w-80 h-80 rounded-full bg-crimson-500/20 blur-3xl pointer-events-none" />
          <div className="nr-aura-gold absolute -left-14 -bottom-16 w-72 h-72 rounded-full bg-gold-500/14 blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Info */}
            <div className="lg:col-span-8 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-crimson-500/20 text-crimson-300 border border-crimson-500/40">
                    {profile.subtitle}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-obsidian-950/85 text-gold-400 border border-gold-500/30">
                    v{profile.version}
                  </span>
                </div>

                <div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ivory-100">
                    {profile.name}
                  </h1>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-400 mt-1">
                    Forja tu camino Shinobi
                  </p>
                  <p className="mt-2.5 text-sm text-ivory-300 leading-relaxed max-w-2xl">
                    {profile.description}
                  </p>
                </div>
              </div>

              {/* Tech Specs Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="nr-card-lift rounded-xl bg-obsidian-900/80 border border-obsidian-700/80 hover:border-crimson-500/40 px-3 py-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-ivory-500 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-crimson-400" /> Versión
                  </div>
                  <div className="mt-0.5 text-sm font-bold font-mono text-ivory-100">
                    {profile.minecraftVersion}
                  </div>
                </div>
                <div className="nr-card-lift rounded-xl bg-obsidian-900/80 border border-obsidian-700/80 hover:border-gold-500/40 px-3 py-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-ivory-500">Loader</div>
                  <div className="mt-0.5 text-sm font-bold font-mono text-gold-400 truncate">
                    {profile.loader.type.toUpperCase()}
                  </div>
                </div>
                <div className="nr-card-lift rounded-xl bg-obsidian-900/80 border border-obsidian-700/80 hover:border-gold-500/40 px-3 py-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-ivory-500 flex items-center gap-1">
                    <Coffee className="w-3 h-3 text-gold-400" /> Java
                  </div>
                  <div className="mt-0.5 text-sm font-bold font-mono text-ivory-100">
                    Temurin {profile.javaVersion}
                  </div>
                </div>
                <div className="nr-card-lift rounded-xl bg-obsidian-900/80 border border-obsidian-700/80 hover:border-crimson-500/40 px-3 py-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-ivory-500 flex items-center gap-1">
                    <Package className="w-3 h-3 text-crimson-400" /> Archivos
                  </div>
                  <div className="mt-0.5 text-sm font-bold font-mono text-ivory-100">
                    {profile.files.length}
                  </div>
                </div>
              </div>

              {/* Action Row */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => window.nrAPI.openProfileFolder(profile.id)}
                  className="nr-btn-press px-3.5 py-2 rounded-lg bg-obsidian-800/90 hover:bg-obsidian-700 border border-obsidian-600 hover:border-gold-400/50 text-xs font-semibold text-ivory-200 flex items-center gap-2"
                >
                  <FolderOpen className="w-4 h-4 text-gold-400" />
                  Carpeta del Modpack
                </button>
                <button
                  onClick={() => onNavigateTab('mods')}
                  className="nr-btn-press px-3.5 py-2 rounded-lg bg-obsidian-800/90 hover:bg-obsidian-700 border border-obsidian-600 hover:border-crimson-400/50 text-xs font-semibold text-ivory-200 flex items-center gap-2"
                >
                  <Package className="w-4 h-4 text-crimson-400" />
                  Ver Mods ({profile.files.length})
                </button>
              </div>
            </div>

            {/* Right Live Server Card */}
            <div className="lg:col-span-4 rounded-xl bg-obsidian-950/80 backdrop-blur-md border border-obsidian-700/90 p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-ivory-400">
                    Estado del Servidor
                  </span>
                  {serverStatus.state === 'online' && (
                    <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[11px] font-semibold text-emerald-300">
                      <Wifi className="w-3 h-3" /> Online
                    </span>
                  )}
                  {serverStatus.state === 'offline' && (
                    <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-crimson-500/20 border border-crimson-500/40 text-[11px] font-semibold text-crimson-300">
                      <WifiOff className="w-3 h-3" /> Offline
                    </span>
                  )}
                  {serverStatus.state === 'development' && (
                    <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gold-500/20 border border-gold-500/40 text-[11px] font-semibold text-gold-300">
                      <Wrench className="w-3 h-3" /> En desarrollo
                    </span>
                  )}
                  {serverStatus.state === 'checking' && (
                    <span className="text-xs text-ivory-400">Comprobando...</span>
                  )}
                </div>

                {serverStatus.state === 'online' ? (
                  <div className="flex items-baseline justify-between pt-1">
                    <div>
                      <div className="text-3xl font-extrabold text-ivory-100 font-mono">
                        {serverStatus.playersOnline}
                        <span className="text-base text-ivory-500">/{serverStatus.playersMax}</span>
                      </div>
                      <div className="text-xs text-ivory-400">Ninjas conectados</div>
                    </div>
                    {serverStatus.latencyMs !== undefined && (
                      <span className="text-xs font-mono px-2 py-1 rounded bg-emerald-500/15 text-emerald-300">
                        {serverStatus.latencyMs} ms
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-ivory-400 leading-relaxed">
                    {serverStatus.motd ||
                      'Cuando el hosting esté activo, aquí verás los jugadores conectados y el ping en vivo.'}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-obsidian-700/80 flex flex-col gap-2 text-xs">
                <div className="flex items-center justify-between text-ivory-400">
                  <span>Dirección IP</span>
                  <span className="font-mono text-ivory-200">
                    {profile.server?.host || 'Próximamente'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-ivory-400">
                  <span>Forge exacto</span>
                  <span className="font-mono text-gold-400">{profile.loader.version}</span>
                </div>
                <div className="flex items-center justify-between text-ivory-400">
                  <span>RAM recomendada</span>
                  <span className="font-mono text-ivory-200">
                    {(profile.recommendedRamMb / 1024).toFixed(0)} GB
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom 3-Column Bento Grid: News + Highlights + Your Config */}
        <section className="nr-stagger-2 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* News Column */}
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-ivory-200">
                Novedades
              </h3>
            </div>
            <div className="flex flex-col gap-3 flex-1">
              {manifest.news.map((item) => (
                <article
                  key={item.id}
                  className="nr-card-lift rounded-xl bg-obsidian-800/80 border border-obsidian-700/80 hover:border-crimson-500/45 p-4 flex flex-col gap-2 relative overflow-hidden flex-1"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-crimson-500 to-gold-500" />
                  <div className="pl-2 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-crimson-950 text-gold-400 border border-gold-500/20">
                        {item.tag}
                      </span>
                      <span className="text-[11px] text-ivory-500">{item.date}</span>
                    </div>
                    <h4 className="text-sm font-bold text-ivory-100">{item.title}</h4>
                    <p className="text-xs text-ivory-400 leading-relaxed">{item.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Modpack Highlights */}
          <div className="lg:col-span-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-crimson-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-ivory-200">
                Incluye el Modpack
              </h3>
            </div>
            <div className="nr-card-lift rounded-xl bg-obsidian-800/80 border border-obsidian-700/80 hover:border-gold-500/35 p-4 flex flex-col justify-between gap-3 flex-1">
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-crimson-500/15 border border-crimson-500/30 flex items-center justify-center shrink-0">
                  <Flame className="w-4 h-4 text-crimson-400" />
                </span>
                <div>
                  <div className="text-xs font-bold text-ivory-100">Jutsus, Dojutsus y Clanes</div>
                  <div className="text-[11px] text-ivory-400">
                    Sistema propio de jutsus, dojutsus, clanes y progresión balanceada.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-gold-500/15 border border-gold-500/30 flex items-center justify-center shrink-0">
                  <ScrollText className="w-4 h-4 text-gold-400" />
                </span>
                <div>
                  <div className="text-xs font-bold text-ivory-100">UI Pergamino & Texturas</div>
                  <div className="text-[11px] text-ivory-400">
                    Menú personalizado, resourcepacks y libros guía ya configurados.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <RefreshCw className="w-4 h-4 text-emerald-400" />
                </span>
                <div>
                  <div className="text-xs font-bold text-ivory-100">Actualización Automática</div>
                  <div className="text-[11px] text-ivory-400">
                    Sincronización SHA-256 al pulsar Jugar sin perder tus ajustes.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Session & System Summary */}
          <div className="nr-stagger-3 lg:col-span-3 flex flex-col gap-2.5">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-gold-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-ivory-200">
                Tu Configuración
              </h3>
            </div>
            <div className="nr-card-lift rounded-xl bg-obsidian-800/80 border border-obsidian-700/80 hover:border-crimson-500/40 p-4 flex flex-col justify-between gap-3 flex-1">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ivory-400 flex items-center gap-1.5">
                    {account?.type === 'microsoft' ? (
                      <ShieldCheck className="w-3.5 h-3.5 text-gold-400" />
                    ) : (
                      <User className="w-3.5 h-3.5 text-ivory-400" />
                    )}
                    Cuenta
                  </span>
                  <button
                    onClick={onOpenAccountModal}
                    className="font-semibold text-ivory-100 hover:text-gold-400 transition-colors truncate max-w-[110px]"
                  >
                    {account ? account.username : 'Elegir'}
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-ivory-400">RAM</span>
                  <span className="font-mono text-gold-400">
                    {settings ? `${settings.minRamMb}–${settings.maxRamMb} MB` : '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-ivory-400">Ventana</span>
                  <span className="font-mono text-ivory-200">
                    {settings
                      ? settings.fullscreen
                        ? 'Completa'
                        : `${settings.width}×${settings.height}`
                      : '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-ivory-400">Auto-sync</span>
                  <span className="text-emerald-400 font-semibold">Activo</span>
                </div>
              </div>

              <button
                onClick={() => onNavigateTab('settings')}
                className="nr-btn-press w-full py-2 px-3 rounded-lg bg-obsidian-900 hover:bg-obsidian-750 border border-obsidian-700 hover:border-crimson-500/40 text-xs font-semibold text-ivory-200 flex items-center justify-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-gold-400" />
                Ajustes
              </button>
            </div>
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
              <div className="relative h-2 rounded-full bg-obsidian-800 overflow-hidden">
                <div
                  className="relative h-full bg-gradient-to-r from-crimson-500 to-gold-400 transition-all duration-300 overflow-hidden"
                  style={{ width: `${Math.max(4, progress.percent)}%` }}
                >
                  <div className="nr-progress-sheen absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                </div>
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
                {profile.name}{' '}
                <span className="text-gold-400 font-mono text-xs">v{profile.version}</span>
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
              className="nr-play-btn px-7 py-3.5 rounded-xl bg-gradient-to-r from-gold-600 to-gold-500 text-obsidian-950 font-extrabold text-sm tracking-wide uppercase shadow-gold"
            >
              Elegir Cuenta
            </button>
          ) : isRunning ? (
            <button
              onClick={onStop}
              className="nr-btn-press px-7 py-3.5 rounded-xl bg-obsidian-700 hover:bg-crimson-600 text-ivory-100 font-extrabold text-sm tracking-wide uppercase flex items-center gap-2"
            >
              <Square className="w-4 h-4 fill-current" />
              Detener
            </button>
          ) : (
            <button
              onClick={onLaunch}
              disabled={isBusy}
              className="nr-play-btn px-9 py-3.5 rounded-xl bg-gradient-to-r from-crimson-600 via-crimson-500 to-crimson-500 text-white font-extrabold text-sm tracking-widest uppercase flex items-center gap-2.5 shadow-crimson disabled:opacity-50 disabled:cursor-not-allowed"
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
