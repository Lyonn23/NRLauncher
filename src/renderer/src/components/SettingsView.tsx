import { useState, useEffect } from 'react'
import { Save, FolderOpen, Cpu, Monitor, Link2, CheckCircle2 } from 'lucide-react'
import { LauncherSettings, SystemInfo } from '@shared/types'

interface SettingsViewProps {
  settings: LauncherSettings
  systemInfo: SystemInfo | null
  onSave: (partial: Partial<LauncherSettings>) => Promise<void>
}

export function SettingsView({ settings, systemInfo, onSave }: SettingsViewProps): JSX.Element {
  const [draft, setDraft] = useState<LauncherSettings>(settings)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setDraft(settings)
  }, [settings])

  const maxSystemRam = Math.max(4096, Math.min(systemInfo?.totalMemoryMb ?? 16384, 32768))

  const handleSave = async (): Promise<void> => {
    await onSave(draft)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-ivory-100">Ajustes del Launcher</h2>
            <p className="text-xs text-ivory-400">
              Configura la memoria RAM, resolución, Java y origen del modpack
            </p>
          </div>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-xl bg-crimson-500 hover:bg-crimson-400 text-white font-semibold text-xs flex items-center gap-2 shadow-crimson transition-all"
          >
            {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? 'Guardado' : 'Guardar cambios'}
          </button>
        </div>

        {/* RAM & Java */}
        <section className="rounded-xl bg-obsidian-850 border border-obsidian-700 p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-gold-400">
            <Cpu className="w-4 h-4" />
            Memoria RAM y Java
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-ivory-300">RAM Mínima</span>
                <span className="font-mono text-gold-400">{draft.minRamMb} MB</span>
              </div>
              <input
                type="range"
                min={1024}
                max={Math.min(draft.maxRamMb, maxSystemRam)}
                step={512}
                value={draft.minRamMb}
                onChange={(e) => setDraft({ ...draft, minRamMb: Number(e.target.value) })}
                className="accent-crimson-500"
              />
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-ivory-300">RAM Máxima</span>
                <span className="font-mono text-gold-400">{draft.maxRamMb} MB</span>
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
                className="accent-crimson-500"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-ivory-300">
              Ruta de Java personalizada (déjalo vacío para descarga automática de Temurin 8/17/21)
            </label>
            <input
              type="text"
              value={draft.customJavaPath}
              onChange={(e) => setDraft({ ...draft, customJavaPath: e.target.value })}
              placeholder="Automático (recomendado)"
              className="px-3 py-2 rounded-lg bg-obsidian-900 border border-obsidian-700 focus:border-crimson-500 focus:outline-none text-xs font-mono text-ivory-100"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-ivory-300">Argumentos JVM</label>
            <input
              type="text"
              value={draft.jvmArgs}
              onChange={(e) => setDraft({ ...draft, jvmArgs: e.target.value })}
              className="px-3 py-2 rounded-lg bg-obsidian-900 border border-obsidian-700 focus:border-crimson-500 focus:outline-none text-xs font-mono text-ivory-100"
            />
          </div>
        </section>

        {/* Window & Behavior */}
        <section className="rounded-xl bg-obsidian-850 border border-obsidian-700 p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-gold-400">
            <Monitor className="w-4 h-4" />
            Ventana y Comportamiento
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-ivory-300">Ancho (px)</label>
              <input
                type="number"
                value={draft.width}
                onChange={(e) => setDraft({ ...draft, width: Number(e.target.value) })}
                className="px-3 py-2 rounded-lg bg-obsidian-900 border border-obsidian-700 text-xs font-mono text-ivory-100"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-ivory-300">Alto (px)</label>
              <input
                type="number"
                value={draft.height}
                onChange={(e) => setDraft({ ...draft, height: Number(e.target.value) })}
                className="px-3 py-2 rounded-lg bg-obsidian-900 border border-obsidian-700 text-xs font-mono text-ivory-100"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            {[
              {
                key: 'fullscreen' as const,
                label: 'Iniciar Minecraft en pantalla completa'
              },
              {
                key: 'autoConnect' as const,
                label: 'Conectar automáticamente al servidor de Ninja\'s Rise al iniciar'
              },
              {
                key: 'closeOnLaunch' as const,
                label: 'Ocultar NRLauncher mientras el juego esté abierto'
              }
            ].map((opt) => (
              <label key={opt.key} className="flex items-center gap-3 text-xs text-ivory-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft[opt.key]}
                  onChange={(e) => setDraft({ ...draft, [opt.key]: e.target.checked })}
                  className="w-4 h-4 rounded accent-crimson-500"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </section>

        {/* Manifest & Data Dir */}
        <section className="rounded-xl bg-obsidian-850 border border-obsidian-700 p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-gold-400">
            <Link2 className="w-4 h-4" />
            Distribución y Carpeta de Datos
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-ivory-300">
              URL o ruta local de <code className="text-gold-400">manifest.json</code>
            </label>
            <input
              type="text"
              value={draft.manifestUrl}
              onChange={(e) => setDraft({ ...draft, manifestUrl: e.target.value })}
              className="px-3 py-2 rounded-lg bg-obsidian-900 border border-obsidian-700 focus:border-crimson-500 focus:outline-none text-xs font-mono text-ivory-100"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="min-w-0">
              <div className="text-xs text-ivory-300">Directorio del launcher</div>
              <div className="text-[11px] font-mono text-ivory-500 truncate">{draft.dataDir}</div>
            </div>
            <button
              onClick={() => window.nrAPI.openDataFolder()}
              className="px-3 py-2 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 border border-obsidian-600 text-xs text-ivory-200 flex items-center gap-1.5 shrink-0"
            >
              <FolderOpen className="w-3.5 h-3.5 text-gold-400" />
              Abrir carpeta
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
