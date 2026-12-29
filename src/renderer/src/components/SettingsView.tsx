import { useState, useEffect, useMemo } from 'react'
import { Save, Check, RefreshCw, Download } from 'lucide-react'
import { LauncherSettings, SystemInfo, UpdaterStatus } from '@shared/types'
import { IconFolder } from './icons/DuotoneIcons'

interface SettingsViewProps {
  settings: LauncherSettings
  systemInfo: SystemInfo | null
  updaterStatus: UpdaterStatus
  onSave: (partial: Partial<LauncherSettings>) => Promise<void>
}

const RES_PRESETS = [
  { label: '1280 × 720', width: 1280, height: 720 },
  { label: '1600 × 900', width: 1600, height: 900 },
  { label: '1920 × 1080', width: 1920, height: 1080 }
]

export function SettingsView({
  settings,
  systemInfo,
  updaterStatus,
  onSave
}: SettingsViewProps): JSX.Element {
  const [draft, setDraft] = useState<LauncherSettings>(settings)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setDraft(settings)
  }, [settings])

  const isDirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(settings), [draft, settings])
  const maxSystemRam = Math.max(4096, Math.min(systemInfo?.totalMemoryMb ?? 16384, 32768))

  const handleSave = async (): Promise<void> => {
    await onSave(draft)
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  const minRamPct = Math.round(((draft.minRamMb - 1024) / Math.max(1, maxSystemRam - 1024)) * 100)
  const maxRamPct = Math.round(((draft.maxRamMb - 2048) / Math.max(1, maxSystemRam - 2048)) * 100)

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Sticky Top Header (always accessible even when scrolling) */}
      <div className="px-6 py-4 bg-[#0c0f16] border-b border-white/[0.085] flex items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="font-display-nr text-xl font-bold text-[#f4f1ee]">
            Ajustes del <span className="text-[#ff6b74]">launcher</span>
          </h1>
          <p className="text-xs text-[#b0abb4] mt-0.5">
            Memoria RAM, ventana, Java y actualizaciones
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isDirty && !saved && (
            <span className="text-xs text-[#ffd86b] font-medium">Cambios sin guardar</span>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={!isDirty && !saved}
            className={`h-9 px-4 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 ${
              isDirty || saved
                ? 'nr-btn-primary text-white'
                : 'nr-btn-surface text-[#787482] opacity-70 cursor-not-allowed'
            }`}
          >
            {saved ? (
              <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Save className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
            )}
            {saved ? 'Guardado' : 'Guardar'}
          </button>
        </div>
      </div>

      {/* Responsive 2-Column Desktop Grid (eliminates right-side dead void) */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
          {/* RAM & Java */}
          <section className="nr-stagger-1 rounded-[6px] bg-[#0f1219] border border-white/[0.085] p-5 flex flex-col gap-4">
            <h2 className="font-display-nr text-base font-bold text-[#f4f1ee]">
              Memoria <span className="text-[#ff6b74]">y Java</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-xs">
                  <label htmlFor="nr-min-ram" className="text-[#b0abb4]">
                    RAM mínima
                  </label>
                  <span className="font-mono tabular-nums text-[#f4f1ee]">{draft.minRamMb} MB</span>
                </div>
                <input
                  id="nr-min-ram"
                  type="range"
                  min={1024}
                  max={Math.min(draft.maxRamMb, maxSystemRam)}
                  step={512}
                  value={draft.minRamMb}
                  onChange={(e) => setDraft({ ...draft, minRamMb: Number(e.target.value) })}
                  className="nr-range"
                  style={{
                    background: `linear-gradient(to right, #d92b38 0%, #d92b38 ${minRamPct}%, #181e2c ${minRamPct}%, #181e2c 100%)`
                  }}
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-xs">
                  <label htmlFor="nr-max-ram" className="text-[#b0abb4]">
                    RAM máxima
                  </label>
                  <span className="font-mono tabular-nums text-[#f4f1ee]">{draft.maxRamMb} MB</span>
                </div>
                <input
                  id="nr-max-ram"
                  type="range"
                  min={2048}
                  max={maxSystemRam}
                  step={512}
                  value={draft.maxRamMb}
                  onChange={(e) => {
                    const nextMax = Number(e.target.value)
                    setDraft({
                      ...draft,
                      maxRamMb: nextMax,
                      minRamMb: Math.min(draft.minRamMb, nextMax)
                    })
                  }}
                  className="nr-range"
                  style={{
                    background: `linear-gradient(to right, #d92b38 0%, #d92b38 ${maxRamPct}%, #181e2c ${maxRamPct}%, #181e2c 100%)`
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="nr-java-path" className="text-xs text-[#b0abb4]">
                Ruta de Java personalizada (vacío para Temurin automático)
              </label>
              <input
                id="nr-java-path"
                type="text"
                spellCheck={false}
                autoComplete="off"
                value={draft.customJavaPath}
                onChange={(e) => setDraft({ ...draft, customJavaPath: e.target.value })}
                placeholder="Automático…"
                className="h-9 px-3 rounded-[4px] bg-[#090b10] border border-white/[0.12] focus:border-[#ff6b74] text-xs font-mono text-[#f4f1ee] placeholder:text-[#787482]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="nr-jvm-args" className="text-xs text-[#b0abb4]">
                Argumentos JVM
              </label>
              <input
                id="nr-jvm-args"
                type="text"
                spellCheck={false}
                autoComplete="off"
                value={draft.jvmArgs}
                onChange={(e) => setDraft({ ...draft, jvmArgs: e.target.value })}
                className="h-9 px-3 rounded-[4px] bg-[#090b10] border border-white/[0.12] focus:border-[#ff6b74] text-xs font-mono text-[#f4f1ee]"
              />
            </div>
          </section>

          {/* Window & Behavior */}
          <section className="nr-stagger-2 rounded-[6px] bg-[#0f1219] border border-white/[0.085] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display-nr text-base font-bold text-[#f4f1ee]">
                Ventana y <span className="text-[#ff6b74]">comportamiento</span>
              </h2>
              <div className="flex items-center gap-1">
                {RES_PRESETS.map((preset) => {
                  const active = draft.width === preset.width && draft.height === preset.height
                  return (
                    <button
                      type="button"
                      key={preset.label}
                      onClick={() =>
                        setDraft({ ...draft, width: preset.width, height: preset.height })
                      }
                      className={`nr-press px-2 py-1 rounded-[3px] text-[10px] font-mono tabular-nums border ${
                        active
                          ? 'bg-[#d92b38]/20 border-[#d92b38]/45 text-[#ff6b74]'
                          : 'bg-[#151923] border-white/[0.08] text-[#b0abb4] hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="nr-win-w" className="text-xs text-[#b0abb4]">
                  Ancho (px)
                </label>
                <input
                  id="nr-win-w"
                  type="number"
                  value={draft.width}
                  onChange={(e) => setDraft({ ...draft, width: Number(e.target.value) })}
                  className="h-9 px-3 rounded-[4px] bg-[#090b10] border border-white/[0.12] focus:border-[#ff6b74] text-xs font-mono tabular-nums text-[#f4f1ee]"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="nr-win-h" className="text-xs text-[#b0abb4]">
                  Alto (px)
                </label>
                <input
                  id="nr-win-h"
                  type="number"
                  value={draft.height}
                  onChange={(e) => setDraft({ ...draft, height: Number(e.target.value) })}
                  className="h-9 px-3 rounded-[4px] bg-[#090b10] border border-white/[0.12] focus:border-[#ff6b74] text-xs font-mono tabular-nums text-[#f4f1ee]"
                />
              </div>
            </div>

            {/* Custom Dark Toggle Switches (replaces jarring white native checkboxes) */}
            <div className="flex flex-col gap-2.5 pt-1">
              {[
                {
                  key: 'fullscreen' as const,
                  label: 'Iniciar Minecraft en pantalla completa'
                },
                {
                  key: 'autoConnect' as const,
                  label: "Conectar automáticamente al servidor de Ninja's Rise"
                },
                {
                  key: 'closeOnLaunch' as const,
                  label: 'Ocultar NRLauncher mientras el juego esté abierto'
                }
              ].map((opt) => {
                const enabled = draft[opt.key]
                return (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    key={opt.key}
                    onClick={() => setDraft({ ...draft, [opt.key]: !enabled })}
                    className="flex items-center justify-between gap-3 py-1.5 px-2.5 rounded-[4px] hover:bg-white/[0.03] text-left transition-colors"
                  >
                    <span className="text-[13px] text-[#e4e0e6]">{opt.label}</span>
                    <span
                      aria-hidden="true"
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                        enabled ? 'bg-[#d92b38]' : 'bg-[#1c2230] border border-white/[0.12]'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full bg-white transition-transform duration-150 ${
                          enabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Manifest & Data Dir */}
          <section className="nr-stagger-3 rounded-[6px] bg-[#0f1219] border border-white/[0.085] p-5 flex flex-col gap-4">
            <h2 className="font-display-nr text-base font-bold text-[#f4f1ee]">
              Distribución y <span className="text-[#ff6b74]">archivos</span>
            </h2>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="nr-manifest-url" className="text-xs text-[#b0abb4]">
                URL o ruta local de manifest.json
              </label>
              <input
                id="nr-manifest-url"
                type="text"
                spellCheck={false}
                autoComplete="off"
                value={draft.manifestUrl}
                onChange={(e) => setDraft({ ...draft, manifestUrl: e.target.value })}
                className="h-9 px-3 rounded-[4px] bg-[#090b10] border border-white/[0.12] focus:border-[#ff6b74] text-xs font-mono text-[#f4f1ee]"
              />
            </div>

            <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/[0.07]">
              <div className="min-w-0">
                <div className="text-xs text-[#b0abb4]">Carpeta de datos</div>
                <div className="text-xs font-mono text-[#787482] truncate mt-0.5">{draft.dataDir}</div>
              </div>
              <button
                type="button"
                onClick={() => window.nrAPI.openDataFolder()}
                className="nr-btn-surface h-8 px-3 text-xs font-medium text-[#f4f1ee] flex items-center gap-1.5 shrink-0 group"
              >
                <IconFolder className="w-4 h-4" />
                Abrir carpeta
              </button>
            </div>
          </section>

          {/* In-App Launcher Updates */}
          <section className="nr-stagger-3 rounded-[6px] bg-[#0f1219] border border-white/[0.085] p-5 flex flex-col gap-3.5">
            <h2 className="font-display-nr text-base font-bold text-[#f4f1ee]">
              Actualizaciones de <span className="text-[#ff6b74]">NRLauncher</span>
            </h2>

            <div className="flex items-center justify-between gap-4" aria-live="polite">
              <div className="min-w-0">
                <div className="text-xs text-[#f4f1ee] font-medium tabular-nums">
                  Versión instalada:{' '}
                  <span className="font-mono text-[#ff6b74]">
                    v{systemInfo?.appVersion ?? '1.0.7'}
                  </span>
                </div>
                <div className="text-xs text-[#b0abb4] mt-1 leading-relaxed">
                  {updaterStatus.state === 'checking' && 'Buscando nueva versión en GitHub…'}
                  {updaterStatus.state === 'available' &&
                    `Nueva versión v${updaterStatus.version} encontrada, iniciando descarga…`}
                  {updaterStatus.state === 'downloading' &&
                    `Descargando actualización (${updaterStatus.percent ?? 0}%)…`}
                  {updaterStatus.state === 'downloaded' &&
                    `v${updaterStatus.version} descargada y lista para instalar sin desinstalar nada.`}
                  {updaterStatus.state === 'up-to-date' &&
                    (updaterStatus.message || 'Ya tienes la última versión instalada.')}
                  {updaterStatus.state === 'error' &&
                    `Error al comprobar: ${updaterStatus.message || 'sin conexión'}`}
                  {updaterStatus.state === 'idle' &&
                    'Las actualizaciones se descargan e instalan directamente sobre tu instalación actual.'}
                </div>
              </div>

              {updaterStatus.state === 'downloaded' ? (
                <button
                  type="button"
                  onClick={() => window.nrAPI.installUpdateNow()}
                  className="nr-btn-gold h-9 px-3.5 text-[#090b10] font-bold text-xs uppercase tracking-wide flex items-center gap-1.5 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                  Instalar ahora
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => window.nrAPI.checkForUpdates()}
                  disabled={
                    updaterStatus.state === 'checking' || updaterStatus.state === 'downloading'
                  }
                  className="nr-btn-surface h-9 px-3.5 text-xs font-medium text-[#f4f1ee] flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 text-[#ff6b74] ${
                      updaterStatus.state === 'checking' || updaterStatus.state === 'downloading'
                        ? 'animate-spin'
                        : ''
                    }`}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  Buscar actualizaciones
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
