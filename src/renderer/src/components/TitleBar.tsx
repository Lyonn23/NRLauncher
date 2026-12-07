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
        : 'Sin conexión remota'

  const sourceDot =
    manifestSource === 'remote'
      ? 'bg-emerald-400'
      : manifestSource === 'local'
        ? 'bg-[#f5b316]'
        : 'bg-amber-400'

  return (
    <header className="titlebar-drag h-9 bg-[#111010] border-b border-[#070606] flex items-center justify-between pl-3.5 pr-1 shrink-0">
      <div className="flex items-center gap-2.5">
        <span className="text-xs font-semibold tracking-wide text-[#f4f0ed]">NRLauncher</span>
        <span className="text-[11px] text-[#7d7370] font-mono tabular-nums">v{appVersion}</span>
        <span className="h-3 w-px bg-[#2f2b2b]" aria-hidden="true" />
        <div className="titlebar-no-drag flex items-center gap-1.5 text-[11px] text-[#a89d9a]">
          <span className={`w-1.5 h-1.5 ${sourceDot}`} />
          <span>{sourceLabel}</span>
          <button
            onClick={onRefreshManifest}
            disabled={refreshing}
            title="Actualizar manifiesto"
            className="nr-press p-1 text-[#7d7370] hover:text-[#f4f0ed] hover:bg-white/[0.06] disabled:opacity-40"
          >
            <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      <div className="titlebar-no-drag flex items-center">
        <button
          onClick={() => window.nrAPI.minimizeWindow()}
          className="w-10 h-8 flex items-center justify-center text-[#9d928f] hover:text-white hover:bg-white/[0.08] transition-colors"
          aria-label="Minimizar"
        >
          <Minus className="w-3.5 h-3.5" strokeWidth={1.8} />
        </button>
        <button
          onClick={() => window.nrAPI.maximizeWindow()}
          className="w-10 h-8 flex items-center justify-center text-[#9d928f] hover:text-white hover:bg-white/[0.08] transition-colors"
          aria-label="Maximizar"
        >
          <Square className="w-3 h-3" strokeWidth={1.8} />
        </button>
        <button
          onClick={() => window.nrAPI.closeWindow()}
          className="w-10 h-8 flex items-center justify-center text-[#9d928f] hover:text-white hover:bg-[#c82828] transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4" strokeWidth={1.8} />
        </button>
      </div>
    </header>
  )
}
