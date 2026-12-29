import { useEffect, useState } from 'react'
import {
  Play,
  Square,
  Pause,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  SlidersHorizontal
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
import { IconConsole, IconFolder, IconMods, IconServer } from './icons/DuotoneIcons'
import logoRedUrl from '../assets/logo-red.png'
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
  const [carouselPaused, setCarouselPaused] = useState(false)
  const [copiedIp, setCopiedIp] = useState(false)

  useEffect(() => {
    if (carouselPaused) return
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 7500)
    return () => clearInterval(timer)
  }, [carouselPaused])

  const isBusy =
    progress.stage === 'java' ||
    progress.stage === 'sync' ||
    progress.stage === 'minecraft' ||
    progress.stage === 'loader' ||
    progress.stage === 'launching'
  const isRunning = progress.stage === 'running'

  const statusDot =
    serverStatus.state === 'online'
      ? 'bg-[#3ddc84]'
      : serverStatus.state === 'offline'
        ? 'bg-[#d92b38]'
        : serverStatus.state === 'development'
          ? 'bg-[#ffd86b]'
          : 'bg-[#787482]'

  const statusText =
    serverStatus.state === 'online'
      ? 'En línea'
      : serverStatus.state === 'offline'
        ? 'Desconectado'
        : serverStatus.state === 'development'
          ? 'En desarrollo'
          : 'Comprobando…'

  const displayHost = profile.server?.host?.trim() || 'PLAY.NINJASRISE.NET'
  const hasLiveHost = Boolean(profile.server?.host?.trim())

  const handleCopyIp = (): void => {
    navigator.clipboard.writeText(displayHost.toLowerCase())
    setCopiedIp(true)
    setTimeout(() => setCopiedIp(false), 1800)
  }

  const prevSlide = (): void =>
    setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
  const nextSlide = (): void => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)

  const ramPercent = settings
    ? Math.min(100, Math.round((settings.maxRamMb / Math.max(settings.maxRamMb, 12288)) * 100))
    : 45

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Clean Top Context Bar with Copyable IP Pill (matches ninjasrise.com) */}
      <div className="h-11 px-6 bg-[#0c0f16] border-b border-white/[0.085] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display-nr text-base font-bold text-[#f4f1ee] truncate">
            {profile.name}
          </span>
          <span className="px-2 py-0.5 rounded-[4px] bg-[#d92b38]/14 border border-[#d92b38]/35 font-pixel-nr text-[10px] text-[#ff6b74] shrink-0">
            JAVA {profile.minecraftVersion}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopyIp}
            title="Copiar dirección del servidor"
            className={`nr-press h-7 px-2.5 rounded-[4px] border flex items-center gap-2 text-[11px] font-pixel-nr ${
              copiedIp
                ? 'bg-[#3ddc84]/15 border-[#3ddc84]/45 text-[#8af0b6]'
                : 'bg-[#131722] hover:bg-[#1a202e] border-white/[0.12] text-[#f4f1ee]'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} aria-hidden="true" />
            <span>{copiedIp ? 'IP COPIADA' : displayHost.toUpperCase()}</span>
            {copiedIp ? (
              <Check className="w-3 h-3 text-[#3ddc84]" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Copy className="w-3 h-3 text-[#b0abb4]" strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>

          <span className="hidden sm:inline text-xs text-[#b0abb4]">{statusText}</span>
        </div>
      </div>

      {/* Scrollable Main Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Contained Hero Banner (272px on 720p, 316px on 1080p — never clips cards below) */}
        <section className="nr-stagger-1 relative h-[272px] xl:h-[316px] w-full overflow-hidden bg-[#07090d] border-b border-white/[0.085]">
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
                  active
                    ? `opacity-100 nr-hero-active ${carouselPaused ? 'nr-hero-paused' : ''}`
                    : 'opacity-0'
                }`}
              />
            )
          })}

          {/* Multi-edge scrims keep logo & copy crisp even on bright sky slides */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#090b10] via-[#090b10]/25 to-[#090b10]/40 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090b10]/90 via-[#090b10]/40 to-transparent pointer-events-none" />

          <div className="relative z-10 h-full px-7 py-5 flex flex-col justify-between">
            {/* Top-right Accessible Carousel Controls (with Pause/Resume) */}
            <div className="flex justify-end">
              <div className="flex items-center gap-1 bg-[#090b10]/75 backdrop-blur-sm border border-white/[0.14] rounded-[4px] px-1.5 py-1">
                <button
                  type="button"
                  onClick={() => setCarouselPaused((p) => !p)}
                  aria-label={carouselPaused ? 'Reanudar carrusel' : 'Pausar carrusel'}
                  title={carouselPaused ? 'Reanudar carrusel' : 'Pausar carrusel'}
                  className="p-1 text-[#b0abb4] hover:text-white transition-colors"
                >
                  {carouselPaused ? (
                    <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                  ) : (
                    <Pause className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                  )}
                </button>
                <span className="h-3 w-px bg-white/[0.12]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Escena anterior"
                  className="p-1 text-[#b0abb4] hover:text-white transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
                <div className="flex items-center gap-1.5 px-1">
                  {HERO_SLIDES.map((_, idx) => {
                    const active = idx === slideIndex
                    return (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`Ver escena ${idx + 1}`}
                        aria-pressed={active}
                        className={`w-3.5 h-1.5 rounded-[2px] transition-[transform,opacity,background-color] duration-200 ${
                          active
                            ? 'bg-[#ff6b74] scale-x-100 opacity-100'
                            : 'bg-white/40 scale-x-50 opacity-65 hover:opacity-100'
                        }`}
                      />
                    )
                  })}
                </div>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Escena siguiente"
                  className="p-1 text-[#b0abb4] hover:text-white transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Official Red Pixel Logo + Short Description */}
            <div className="max-w-lg flex flex-col items-start gap-2">
              <img
                src={logoRedUrl}
                alt="Ninja's Rise"
                width={260}
                height={122}
                className="w-60 sm:w-64 h-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]"
              />
              <p className="text-[13px] text-[#e4e0e6] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] max-w-md leading-relaxed">
                {profile.description}
              </p>
            </div>
          </div>
        </section>

        {/* Below Banner: Balanced 2-Column Workspace (fits cleanly without clipping) */}
        <div className="px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: News + Quick Actions */}
          <div className="nr-stagger-2 lg:col-span-7 flex flex-col gap-5">
            <section className="flex flex-col gap-2.5">
              <h2 className="font-display-nr text-sm font-bold tracking-wide text-[#f4f1ee]">
                Últimas <span className="text-[#ff6b74]">novedades</span>
              </h2>
              <div className="rounded-[6px] bg-[#0f1219] border border-white/[0.085] divide-y divide-white/[0.07]">
                {manifest.news.map((item) => (
                  <article
                    key={item.id}
                    className="p-4 flex flex-col gap-1.5 hover:bg-[#151923]/70 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 rounded-[3px] bg-[#d92b38]/15 border border-[#d92b38]/35 text-[10px] font-semibold uppercase tracking-wide text-[#ff6b74] shrink-0">
                          {item.tag}
                        </span>
                        <h3 className="text-sm font-semibold text-[#f4f1ee] truncate">
                          {item.title}
                        </h3>
                      </div>
                      <span className="text-xs text-[#787482] font-mono tabular-nums shrink-0">
                        {item.date}
                      </span>
                    </div>
                    <p className="text-xs text-[#b0abb4] leading-relaxed">{item.summary}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-2.5">
              <h2 className="font-display-nr text-sm font-bold tracking-wide text-[#f4f1ee]">
                Acciones rápidas
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => window.nrAPI.openProfileFolder(profile.id)}
                  className="nr-btn-surface h-11 px-3.5 flex items-center gap-2.5 text-left group"
                >
                  <IconFolder className="w-4 h-4" />
                  <span className="text-xs font-medium text-[#f4f1ee] truncate">Carpeta local</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('mods')}
                  className="nr-btn-surface h-11 px-3.5 flex items-center gap-2.5 text-left group"
                >
                  <IconMods className="w-4 h-4" active />
                  <span className="text-xs font-medium text-[#f4f1ee] tabular-nums truncate">
                    Archivos ({profile.files.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('console')}
                  className="nr-btn-surface h-11 px-3.5 flex items-center gap-2.5 text-left group"
                >
                  <IconConsole className="w-4 h-4" />
                  <span className="text-xs font-medium text-[#f4f1ee] truncate">Ver consola</span>
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Single Consolidated Server & Team Panel (zero clipping, say it once) */}
          <div className="nr-stagger-3 lg:col-span-5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display-nr text-sm font-bold tracking-wide text-[#f4f1ee] flex items-center gap-2">
                <IconServer className="w-4 h-4" active={serverStatus.state === 'online'} />
                Estado y <span className="text-[#ff6b74]">equipo</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('settings')}
                className="text-xs text-[#b0abb4] hover:text-[#ff6b74] flex items-center gap-1 transition-colors"
              >
                <SlidersHorizontal className="w-3 h-3" strokeWidth={1.8} aria-hidden="true" />
                Ajustes
              </button>
            </div>

            <div className="rounded-[6px] bg-[#0f1219] border border-white/[0.085] p-4 flex flex-col gap-3.5">
              {/* Live Server Row */}
              {serverStatus.state === 'online' ? (
                <div className="flex items-baseline justify-between pb-3 border-b border-white/[0.07]">
                  <div>
                    <span className="text-xl font-bold font-mono tabular-nums text-white">
                      {serverStatus.playersOnline}
                    </span>
                    <span className="text-sm font-mono tabular-nums text-[#787482]">
                      /{serverStatus.playersMax}
                    </span>
                    <span className="ml-2 text-xs text-[#b0abb4]">ninjas en línea</span>
                  </div>
                  {serverStatus.latencyMs !== undefined && (
                    <span className="px-2 py-0.5 rounded-[3px] bg-[#3ddc84]/15 text-xs font-mono tabular-nums text-[#3ddc84]">
                      {serverStatus.latencyMs} ms
                    </span>
                  )}
                </div>
              ) : (
                <div className="pb-3 border-b border-white/[0.07] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#b0abb4]">
                    {hasLiveHost
                      ? serverStatus.motd || 'Servidor desconectado'
                      : 'Servidor en fase de desarrollo'}
                  </span>
                  <span className="px-2 py-0.5 rounded-[3px] bg-[#ffd86b]/12 border border-[#ffd86b]/35 text-[11px] font-medium text-[#ffd86b] shrink-0">
                    {statusText}
                  </span>
                </div>
              )}

              {/* Compact Key-Value Summary (zero repetition of MC/Forge) */}
              <dl className="flex flex-col gap-2 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-[#787482]">Runtime Java</dt>
                  <dd className="font-mono tabular-nums text-[#f4f1ee]">
                    Temurin {profile.javaVersion}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#787482]">Resolución</dt>
                  <dd className="font-mono tabular-nums text-[#f4f1ee]">
                    {settings
                      ? settings.fullscreen
                        ? 'Pantalla completa'
                        : `${settings.width} × ${settings.height}`
                      : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#787482]">Sincronización</dt>
                  <dd className="text-[#3ddc84] font-medium">Automática al jugar</dd>
                </div>
              </dl>

              {/* RAM visual meter */}
              <div className="pt-2.5 border-t border-white/[0.07] flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#787482]">Memoria RAM asignada</span>
                  <span className="font-mono tabular-nums text-[#f4f1ee]">
                    {settings ? `${settings.minRamMb}–${settings.maxRamMb} MB` : '—'}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                  <div
                    className="h-full bg-[#d92b38] origin-left transition-transform duration-300"
                    style={{ transform: `scaleX(${ramPercent / 100})` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pinned Bottom Play Bar — strictly contained, GPU scaleX progress bar */}
      <footer className="relative z-20 bg-[#0c0f16] border-t border-white/[0.085] px-6 py-3 shrink-0">
        <div className="flex items-center justify-between gap-6">
          <div className="flex-1 min-w-0" aria-live="polite">
            {progress.stage === 'error' ? (
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs text-[#ffb3b8] truncate">{progress.message}</span>
                <button
                  type="button"
                  onClick={() => onNavigateTab('console')}
                  className="nr-btn-surface h-7 px-2.5 text-[11px] font-medium text-[#f4f1ee] shrink-0"
                >
                  Ver consola
                </button>
              </div>
            ) : isBusy ? (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs gap-4">
                  <span className="text-[#f4f1ee] truncate">
                    {progress.message}
                    {progress.detail ? (
                      <span className="text-[#787482] ml-2 font-mono">{progress.detail}</span>
                    ) : null}
                  </span>
                  <span className="font-mono tabular-nums text-[#ff6b74] shrink-0">
                    {progress.percent}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={progress.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={progress.message}
                  className="relative h-2 rounded-[2px] bg-[#07090d] border border-white/[0.1] overflow-hidden"
                >
                  <div
                    className="relative h-full w-full bg-[#d92b38] origin-left transition-transform duration-200 overflow-hidden"
                    style={{ transform: `scaleX(${Math.max(0.04, progress.percent / 100)})` }}
                  >
                    <div className="nr-progress-sheen absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                  </div>
                </div>
              </div>
            ) : isRunning ? (
              <div className="flex items-center gap-2 text-xs text-[#3ddc84] font-medium">
                <span className="w-2 h-2 rounded-full bg-[#3ddc84]" aria-hidden="true" />
                {progress.message}
              </div>
            ) : (
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={nrIconUrl}
                  alt=""
                  width={36}
                  height={36}
                  className="w-9 h-9 object-contain rounded-[4px] border border-white/[0.1] bg-[#090b10] shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#f4f1ee] truncate">
                    {profile.name}{' '}
                    <span className="text-[#ff6b74] font-mono tabular-nums text-xs">
                      v{profile.version}
                    </span>
                  </div>
                  <div className="text-xs text-[#787482] font-mono tabular-nums truncate">
                    Minecraft {profile.minecraftVersion} · Forge {profile.loader.version}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="shrink-0">
            {!account ? (
              <button
                type="button"
                onClick={onOpenAccountModal}
                className="nr-btn-gold h-11 px-8 text-[#090b10] font-bold text-sm uppercase tracking-wider"
              >
                Elegir cuenta
              </button>
            ) : isRunning ? (
              <button
                type="button"
                onClick={onStop}
                className="nr-btn-surface h-11 px-8 text-[#f4f1ee] font-bold text-sm uppercase tracking-wider flex items-center gap-2"
              >
                <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                Detener
              </button>
            ) : (
              <button
                type="button"
                onClick={onLaunch}
                disabled={isBusy}
                className="nr-btn-primary h-11 px-11 text-white font-bold text-sm uppercase tracking-[0.14em] flex items-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                {isBusy ? 'Preparando…' : 'Jugar'}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}
