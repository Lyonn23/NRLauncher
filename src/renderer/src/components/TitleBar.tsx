import { Minus, Square, X, RefreshCw } from 'lucide-react'

interface TitleBarProps {
  manifestSource: 'remote' | 'local' | 'fallback'
  appVersion: string
  onRefreshManifest: () => void
  refreshing: boolean
}

export function TitleBar({
  manifestSource,
  appVersion,
  onRefreshManifest,
  refreshing
}: TitleBarProps): JSX.Element {
  const sourceLabel =
    manifestSource === 'remote'
      ? 'Sincronizado'
      : manifestSource === 'local'
        ? 'Manifiesto local'
        : 'Modo desarrollo'

  const sourceDot =
    manifestSource === 'remote'
      ? 'bg-emerald-400'
      : manifestSource === 'local'
        ? 'bg-gold-400'
        : 'bg-amber-400'

  return (
    <header className="titlebar-drag h-10 bg-obsidian-950 border-b border-obsidian-700/80 flex items-center justify-between px-4 shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-xs font-bold tracking-[0.2em] uppercase text-gold-400">
          NR<span className="text-ivory-100">Launcher</span>
        </span>
        <span className="text-[11px] text-ivory-500 font-mono">v{appVersion}</span>
        <div className="titlebar-no-drag flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-obsidian-800 border border-obsidian-700 text-[11px] text-ivory-300">
          <span className={`w-1.5 h-1.5 rounded-full ${sourceDot}`} />
          <span>{sourceLabel}</span>
          <button
            onClick={onRefreshManifest}
            disabled={refreshing}
            title="Actualizar manifiesto"
            className="ml-1 text-ivory-400 hover:text-gold-400 transition-colors disabled:opacity-40"
          >
            <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="titlebar-no-drag flex items-center gap-1">
        <button
          onClick={() => window.nrAPI.minimizeWindow()}
          className="w-8 h-7 flex items-center justify-center rounded hover:bg-obsidian-700 text-ivory-400 hover:text-ivory-100 transition-colors"
          aria-label="Minimizar"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => window.nrAPI.maximizeWindow()}
          className="w-8 h-7 flex items-center justify-center rounded hover:bg-obsidian-700 text-ivory-400 hover:text-ivory-100 transition-colors"
          aria-label="Maximizar"
        >
          <Square className="w-3 h-3" />
        </button>
        <button
          onClick={() => window.nrAPI.closeWindow()}
          className="w-8 h-7 flex items-center justify-center rounded hover:bg-crimson-500 text-ivory-400 hover:text-white transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </header>
  )
}
