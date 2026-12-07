import { useState, useEffect } from 'react'
import { Save, FolderOpen, Check, RefreshCw, Download } from 'lucide-react'
import { LauncherSettings, SystemInfo, UpdaterStatus } from '@shared/types'

interface SettingsViewProps {
  settings: LauncherSettings
  systemInfo: SystemInfo | null
  updaterStatus: UpdaterStatus
  onSave: (partial: Partial<LauncherSettings>) => Promise<void>
}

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

  const maxSystemRam = Math.max(4096, Math.min(systemInfo?.totalMemoryMb ?? 16384, 32768))

  const handleSave = async (): Promise<void> => {
    await onSave(draft)
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-5 bg-[#141313]">
      <div className="max-w-2xl flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-base font-semibold text-white">Ajustes</h1>
            <p className="text-xs text-[#8e8380] mt-0.5">
              Memoria RAM, ventana, Java y origen del modpack
            </p>
          </div>
          <button
            onClick={handleSave}
            className="mc-btn-play h-9 px-4 rounded-[2px] text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0"
          >
            {saved ? <Check className="w-3.5 h-3.5" strokeWidth={2.2} /> : <Save className="w-3.5 h-3.5" strokeWidth={1.8} />}
            {saved ? 'Guardado' : 'Guardar'}
          </button>
        </div>

        {/* RAM & Java */}
        <section className="nr-stagger-1 bg-[#201e1e] border border-[#322e2e] p-5 flex flex-col gap-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#f5b316]">
            Memoria y Java
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#b2a8a5]">RAM mínima</span>
                <span className="font-mono tabular-nums text-white">{draft.minRamMb} MB</span>
              </div>
              <input
                type="range"
                min={1024}
                max={Math.min(draft.maxRamMb, maxSystemRam)}
                step={512}
                value={draft.minRamMb}
                onChange={(e) => setDraft({ ...draft, minRamMb: Number(e.target.value) })}
                className="nr-range"
              />
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#b2a8a5]">RAM máxima</span>
                <span className="font-mono tabular-nums text-white">{draft.maxRamMb} MB</span>
              </div>
              <input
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
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[#b2a8a5]">
              Ruta de Java personalizada (vacío para Temurin automático)
            </label>
            <input
              type="text"
              value={draft.customJavaPath}
              onChange={(e) => setDraft({ ...draft, customJavaPath: e.target.value })}
              placeholder="Automático"
              className="h-9 px-3 bg-[#141313] border border-[#383434] focus:border-[#f5b316] focus:outline-none text-xs font-mono text-white placeholder:text-[#6e6461]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[#b2a8a5]">Argumentos JVM</label>
            <input
              type="text"
              value={draft.jvmArgs}
              onChange={(e) => setDraft({ ...draft, jvmArgs: e.target.value })}
              className="h-9 px-3 bg-[#141313] border border-[#383434] focus:border-[#f5b316] focus:outline-none text-xs font-mono text-white"
            />
          </div>
        </section>

        {/* Window & Behavior */}
        <section className="nr-stagger-2 bg-[#201e1e] border border-[#322e2e] p-5 flex flex-col gap-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#f5b316]">
            Ventana y comportamiento
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-[#b2a8a5]">Ancho (px)</label>
              <input
                type="number"
                value={draft.width}
                onChange={(e) => setDraft({ ...draft, width: Number(e.target.value) })}
                className="h-9 px-3 bg-[#141313] border border-[#383434] focus:border-[#f5b316] focus:outline-none text-xs font-mono tabular-nums text-white"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-[#b2a8a5]">Alto (px)</label>
              <input
                type="number"
                value={draft.height}
                onChange={(e) => setDraft({ ...draft, height: Number(e.target.value) })}
                className="h-9 px-3 bg-[#141313] border border-[#383434] focus:border-[#f5b316] focus:outline-none text-xs font-mono tabular-nums text-white"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            {[
              {
                key: 'fullscreen' as const,
                label: 'Iniciar Minecraft en pantalla completa'
              },
              {
                key: 'autoConnect' as const,
                label: "Conectar automáticamente al servidor de Ninja's Rise al iniciar"
              },
              {
                key: 'closeOnLaunch' as const,
                label: 'Ocultar NRLauncher mientras el juego esté abierto'
              }
            ].map((opt) => (
              <label
                key={opt.key}
                className="flex items-center gap-2.5 text-[13px] text-[#e6dfdc] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={draft[opt.key]}
                  onChange={(e) => setDraft({ ...draft, [opt.key]: e.target.checked })}
                  className="w-4 h-4 accent-[#c82828]"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </section>

        {/* Manifest & Data Dir */}
        <section className="nr-stagger-3 bg-[#201e1e] border border-[#322e2e] p-5 flex flex-col gap-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#f5b316]">
            Distribución y archivos
          </h2>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[#b2a8a5]">URL o ruta local de manifest.json</label>
            <input
              type="text"
              value={draft.manifestUrl}
              onChange={(e) => setDraft({ ...draft, manifestUrl: e.target.value })}
              className="h-9 px-3 bg-[#141313] border border-[#383434] focus:border-[#f5b316] focus:outline-none text-xs font-mono text-white"
            />
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#2d2a2a]">
            <div className="min-w-0">
              <div className="text-xs text-[#b2a8a5]">Carpeta de datos</div>
              <div className="text-xs font-mono text-[#8e8380] truncate mt-0.5">{draft.dataDir}</div>
            </div>
            <button
              onClick={() => window.nrAPI.openDataFolder()}
              className="mc-btn-stone h-8 px-3 rounded-[2px] text-xs font-medium text-[#f4f0ed] flex items-center gap-1.5 shrink-0"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#f5b316]" strokeWidth={1.8} />
              Abrir carpeta
            </button>
          </div>
        </section>

        {/* In-App Launcher Updates */}
        <section className="nr-stagger-3 bg-[#201e1e] border border-[#322e2e] p-5 flex flex-col gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#f5b316]">
            Actualizaciones de NRLauncher
          </h2>

          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs text-[#e6dfdc] font-medium tabular-nums">
                Versión instalada: <span className="font-mono text-[#f5b316]">v{systemInfo?.appVersion ?? '1.0.4'}</span>
              </div>
              <div className="text-xs text-[#8e8380] mt-0.5">
                {updaterStatus.state === 'checking' && 'Buscando nueva versión en GitHub...'}
                {updaterStatus.state === 'available' &&
                  `Nueva versión v${updaterStatus.version} encontrada, iniciando descarga...`}
                {updaterStatus.state === 'downloading' &&
                  `Descargando actualización (${updaterStatus.percent ?? 0}%)...`}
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
                onClick={() => window.nrAPI.installUpdateNow()}
                className="mc-btn-gold h-9 px-3.5 rounded-[2px] text-[#0b0a0a] font-bold text-xs uppercase tracking-wide flex items-center gap-1.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5" strokeWidth={2} />
                Instalar ahora
              </button>
            ) : (
              <button
                onClick={() => window.nrAPI.checkForUpdates()}
                disabled={
                  updaterStatus.state === 'checking' || updaterStatus.state === 'downloading'
                }
                className="mc-btn-stone h-9 px-3.5 rounded-[2px] text-xs font-medium text-[#f4f0ed] flex items-center gap-1.5 shrink-0 disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#f5b316] ${
                    updaterStatus.state === 'checking' || updaterStatus.state === 'downloading'
                      ? 'animate-spin'
                      : ''
                  }`}
                  strokeWidth={1.8}
                />
                Buscar actualizaciones
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
