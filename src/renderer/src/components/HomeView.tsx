import { useEffect, useState } from 'react'
import {
  Play,
  Square,
  FolderOpen,
  Package,
  SlidersHorizontal,
  Terminal,
  ChevronLeft,
  ChevronRight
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
import logoUrl from '../assets/logo.png'
import nrIconUrl from '../assets/icon.png'
import slide0 from '../assets/slides/slide-0.jpg'
import slide1 from '../assets/slides/slide-1.jpg'
import slide2 from '../assets/slides/slide-2.jpg'
import slide3 from '../assets/slides/slide-3.jpg'
import slide4 from '../assets/slides/slide-4.jpg'

const HERO_SLIDES = [
  { src: slide1, position: '62% 24%' },
  { src: slide0, position: '50% 20%' },
  { src: slide2, position: '54% 24%' },
  { src: slide4, position: '50% 30%' },
  { src: slide3, position: '50% 36%' }
]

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
    }, 7500)
    return () => clearInterval(timer)
  }, [])

  const isBusy =
    progress.stage === 'java' ||
    progress.stage === 'sync' ||
    progress.stage === 'minecraft' ||
    progress.stage === 'loader' ||
    progress.stage === 'launching'
  const isRunning = progress.stage === 'running'

  const statusDot =
    serverStatus.state === 'online'
      ? 'bg-emerald-400'
      : serverStatus.state === 'offline'
        ? 'bg-[#d92626]'
        : serverStatus.state === 'development'
          ? 'bg-[#f5b316]'
          : 'bg-[#7d7370]'

  const statusText =
    serverStatus.state === 'online'
      ? 'En línea'
      : serverStatus.state === 'offline'
        ? 'Desconectado'
        : serverStatus.state === 'development'
          ? 'En desarrollo'
          : 'Comprobando'

  const prevSlide = (): void =>
    setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
  const nextSlide = (): void => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#141313]">
      {/* Clean Top Context Bar (no duplicated sidebar tabs) */}
      <div className="h-10 px-6 bg-[#1e1c1c] border-b border-[#0b0a0a] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="font-semibold text-white">{profile.name}</span>
          <span className="text-[#5e5654]">/</span>
          <span className="font-mono tabular-nums text-[#a89d9a]">
            Minecraft {profile.minecraftVersion} · Forge {profile.loader.version}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#d8cfcc]">
          <span className={`w-2 h-2 ${statusDot}`} />
          <span>{statusText}</span>
          {serverStatus.state === 'online' && serverStatus.playersOnline !== undefined && (
            <span className="font-mono tabular-nums text-[#f5b316]">
              · {serverStatus.playersOnline}/{serverStatus.playersMax}
            </span>
          )}
        </div>
      </div>

      {/* Scrollable Main Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Contained Key Art Banner (h-[320px], clean framing, not full-screen) */}
        <section className="nr-stagger-1 relative h-[320px] w-full overflow-hidden bg-[#0e0d0d] border-b border-[#0b0a0a]">
          {HERO_SLIDES.map((slide, idx) => {
            const active = idx === slideIndex
            return (
              <img
                key={idx}
                src={slide.src}
                alt=""
                aria-hidden="true"
                style={{ objectPosition: slide.position }}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 pointer-events-none ${
                  active ? 'opacity-100 nr-hero-active' : 'opacity-0'
                }`}
              />
            )
          })}

          <div className="absolute inset-0 bg-gradient-to-t from-[#141313] via-black/25 to-black/20 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/25 to-transparent pointer-events-none" />

          <div className="relative z-10 h-full px-8 py-6 flex flex-col justify-between">
            <div className="flex justify-end">
              <div className="flex items-center gap-1 bg-black/60 border border-white/15 px-1.5 py-1">
                <button
                  onClick={prevSlide}
                  aria-label="Escena anterior"
                  className="p-0.5 text-[#d8cfcc] hover:text-white transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
                <div className="flex items-center gap-1 px-1">
                  {HERO_SLIDES.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`Escena ${idx + 1}`}
                      className={`h-1.5 transition-all duration-200 ${
                        idx === slideIndex
                          ? 'w-4 bg-[#f5b316]'
                          : 'w-1.5 bg-white/40 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={nextSlide}
                  aria-label="Escena siguiente"
                  className="p-0.5 text-[#d8cfcc] hover:text-white transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="max-w-lg flex flex-col items-start gap-2.5">
              <img
                src={logoUrl}
                alt={profile.name}
                className="w-72 sm:w-80 h-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]"
              />
              <p className="text-[13px] text-[#e6dfdc] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] max-w-md leading-relaxed">
                {profile.description}
              </p>
            </div>
          </div>
        </section>

        {/* Below Banner: Structured Vanilla Stone Content Grid */}
        <div className="px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: News + Quick Actions */}
          <div className="nr-stagger-2 lg:col-span-7 flex flex-col gap-5">
            <section className="flex flex-col gap-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#9d928f]">
                Novedades
              </h2>
              <div className="bg-[#201e1e] border border-[#322e2e] divide-y divide-[#2d2a2a]">
                {manifest.news.map((item) => (
                  <article
                    key={item.id}
                    className="p-4 flex flex-col gap-1.5 hover:bg-[#262323] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 bg-[#2d2929] border border-[#3f3939] text-[10px] font-semibold uppercase text-[#f5b316] shrink-0">
                          {item.tag}
                        </span>
                        <h3 className="text-sm font-semibold text-[#f4f0ed] truncate">
                          {item.title}
                        </h3>
                      </div>
                      <span className="text-xs text-[#8e8380] font-mono tabular-nums shrink-0">
                        {item.date}
                      </span>
                    </div>
                    <p className="text-xs text-[#b2a8a5] leading-relaxed">{item.summary}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#9d928f]">
                Acciones rápidas
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  onClick={() => window.nrAPI.openProfileFolder(profile.id)}
                  className="mc-btn-stone h-11 px-3 rounded-[2px] flex items-center gap-2.5 text-left"
                >
                  <FolderOpen className="w-4 h-4 text-[#f5b316] shrink-0" strokeWidth={1.8} />
                  <span className="text-xs font-medium text-[#f4f0ed] truncate">
                    Carpeta local
                  </span>
                </button>
                <button
                  onClick={() => onNavigateTab('mods')}
                  className="mc-btn-stone h-11 px-3 rounded-[2px] flex items-center gap-2.5 text-left"
                >
                  <Package className="w-4 h-4 text-[#ef4444] shrink-0" strokeWidth={1.8} />
                  <span className="text-xs font-medium text-[#f4f0ed] tabular-nums truncate">
                    Mods ({profile.files.length})
                  </span>
                </button>
                <button
                  onClick={() => onNavigateTab('console')}
                  className="mc-btn-stone h-11 px-3 rounded-[2px] flex items-center gap-2.5 text-left"
                >
                  <Terminal className="w-4 h-4 text-[#c8bfbc] shrink-0" strokeWidth={1.8} />
                  <span className="text-xs font-medium text-[#f4f0ed] truncate">
                    Ver consola
                  </span>
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Server + Session */}
          <div className="nr-stagger-3 lg:col-span-5 flex flex-col gap-5">
            <section className="flex flex-col gap-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#9d928f]">
                Servidor e instancia
              </h2>
              <div className="bg-[#201e1e] border border-[#322e2e] p-4 flex flex-col gap-3">
                {serverStatus.state === 'online' ? (
                  <div className="flex items-baseline justify-between pb-3 border-b border-[#2d2a2a]">
                    <div>
                      <span className="text-xl font-bold font-mono tabular-nums text-white">
                        {serverStatus.playersOnline}
                      </span>
                      <span className="text-sm font-mono tabular-nums text-[#8e8380]">
                        /{serverStatus.playersMax}
                      </span>
                      <span className="ml-2 text-xs text-[#a89d9a]">jugadores</span>
                    </div>
                    {serverStatus.latencyMs !== undefined && (
                      <span className="text-xs font-mono tabular-nums text-emerald-400">
                        {serverStatus.latencyMs} ms
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-[#a89d9a] pb-3 border-b border-[#2d2a2a] leading-relaxed">
                    {serverStatus.motd ||
                      'Cuando el servidor esté abierto, aquí verás los jugadores conectados y el ping.'}
                  </p>
                )}

                <dl className="flex flex-col gap-2 text-xs">
                  <div className="flex items-center justify-between">
                    <dt className="text-[#8e8380]">Dirección IP</dt>
                    <dd className="font-mono text-[#f4f0ed]">
                      {profile.server?.host || 'Próximamente'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#8e8380]">Forge</dt>
                    <dd className="font-mono tabular-nums text-[#f5b316]">
                      {profile.loader.version}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#8e8380]">Java</dt>
                    <dd className="font-mono tabular-nums text-[#f4f0ed]">
                      Temurin {profile.javaVersion}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#8e8380]">Archivos</dt>
                    <dd className="font-mono tabular-nums text-[#f4f0ed]">{profile.files.length}</dd>
                  </div>
                </dl>
              </div>
            </section>

            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#9d928f]">
                  Tu configuración
                </h2>
                <button
                  onClick={() => onNavigateTab('settings')}
                  className="text-xs text-[#a89d9a] hover:text-[#f5b316] flex items-center gap-1 transition-colors"
                >
                  <SlidersHorizontal className="w-3 h-3" strokeWidth={1.8} />
                  Editar
                </button>
              </div>
              <div className="bg-[#201e1e] border border-[#322e2e] p-4">
                <dl className="flex flex-col gap-2 text-xs">
                  <div className="flex items-center justify-between">
                    <dt className="text-[#8e8380]">Cuenta</dt>
                    <dd className="text-[#f4f0ed] font-medium">
                      {account ? account.username : 'Sin configurar'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#8e8380]">Memoria RAM</dt>
                    <dd className="font-mono tabular-nums text-[#f5b316]">
                      {settings ? `${settings.minRamMb} – ${settings.maxRamMb} MB` : '—'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-[#8e8380]">Resolución</dt>
                    <dd className="font-mono tabular-nums text-[#f4f0ed]">
                      {settings
                        ? settings.fullscreen
                          ? 'Pantalla completa'
                          : `${settings.width} × ${settings.height}`
                        : '—'}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Pinned Bottom Play Bar — JUGAR strictly contained inside the bar (zero border overflow) */}
      <footer className="relative z-20 bg-[#1e1c1c] border-t border-[#0b0a0a] px-6 py-3 shrink-0">
        <div className="flex items-center justify-between gap-6">
          {/* Left: Profile or Live Progress */}
          <div className="flex-1 min-w-0">
            {progress.stage === 'error' ? (
              <div className="text-xs text-[#f4b8b8] truncate">{progress.message}</div>
            ) : isBusy ? (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs gap-4">
                  <span className="text-[#e6dfdc] truncate">
                    {progress.message}
                    {progress.detail ? (
                      <span className="text-[#8e8380] ml-2 font-mono">{progress.detail}</span>
                    ) : null}
                  </span>
                  <span className="font-mono tabular-nums text-[#f5b316] shrink-0">
                    {progress.percent}%
                  </span>
                </div>
                <div className="relative h-2 bg-[#111010] border border-[#070606] overflow-hidden">
                  <div
                    className="relative h-full bg-[#c82828] transition-[width] duration-200 overflow-hidden"
                    style={{ width: `${Math.max(4, progress.percent)}%` }}
                  >
                    <div className="nr-progress-sheen absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                  </div>
                </div>
              </div>
            ) : isRunning ? (
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
                <span className="w-2 h-2 bg-emerald-400" />
                {progress.message}
              </div>
            ) : (
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={nrIconUrl}
                  alt=""
                  className="w-9 h-9 object-contain border border-[#0b0a0a] bg-[#141313] shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-white truncate">
                    {profile.name}{' '}
                    <span className="text-[#f5b316] font-mono tabular-nums text-xs">
                      v{profile.version}
                    </span>
                  </div>
                  <div className="text-xs text-[#9d928f] font-mono tabular-nums truncate">
                    {profile.minecraftVersion} · Forge {profile.loader.version}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Cleanly Contained 3D Beveled JUGAR Button */}
          <div className="shrink-0">
            {!account ? (
              <button
                onClick={onOpenAccountModal}
                className="mc-btn-gold h-11 px-8 rounded-[2px] text-[#0b0a0a] font-bold text-sm uppercase tracking-wider"
              >
                Elegir cuenta
              </button>
            ) : isRunning ? (
              <button
                onClick={onStop}
                className="mc-btn-stone h-11 px-8 rounded-[2px] text-white font-bold text-sm uppercase tracking-wider flex items-center gap-2"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Detener
              </button>
            ) : (
              <button
                onClick={onLaunch}
                disabled={isBusy}
                className="mc-btn-play h-11 px-11 rounded-[2px] text-white font-bold text-sm uppercase tracking-[0.14em] flex items-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Play className="w-4 h-4 fill-current" />
                {isBusy ? 'Preparando...' : 'Jugar'}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}
