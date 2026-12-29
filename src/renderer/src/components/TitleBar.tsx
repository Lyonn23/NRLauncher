import { Minus, Square, X, RefreshCw } from 'lucide-react'
import nrIconUrl from '../assets/icon.png'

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
      ? 'bg-[#3ddc84]'
      : manifestSource === 'local'
        ? 'bg-[#ffd86b]'
        : 'bg-amber-400'

  return (
    <header className="titlebar-drag h-10 bg-[#07090d] border-b border-white/[0.085] flex items-center justify-between pl-3.5 pr-1.5 shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2" translate="no">
          <img src={nrIconUrl} alt="" width={18} height={18} className="w-[18px] h-[18px] object-contain" />
          <span className="font-display-nr text-sm font-bold tracking-wide text-[#f4f1ee]">
            NINJAS <span className="text-[#ff6b74]">RISE</span>
          </span>
          <span className="text-[11px] text-[#787482] font-mono tabular-nums">v{appVersion}</span>
        </div>

        <span className="h-3.5 w-px bg-white/[0.085]" aria-hidden="true" />

        <div
          className="titlebar-no-drag flex items-center gap-2 text-xs text-[#b0abb4]"
          aria-live="polite"
        >
          <span className={`w-2 h-2 rounded-full ${sourceDot}`} aria-hidden="true" />
          <span>{sourceLabel}</span>
          <button
            type="button"
            onClick={onRefreshManifest}
            disabled={refreshing}
            aria-label="Actualizar manifiesto del modpack"
            title="Actualizar manifiesto"
            className="nr-press p-1 rounded text-[#b0abb4] hover:text-white hover:bg-white/[0.08] disabled:opacity-40"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div className="titlebar-no-drag flex items-center gap-0.5">
        <button
          type="button"
          onClick={() => window.nrAPI.minimizeWindow()}
          className="w-9 h-8 rounded flex items-center justify-center text-[#b0abb4] hover:text-white hover:bg-white/[0.08] transition-colors"
          aria-label="Minimizar ventana"
        >
          <Minus className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => window.nrAPI.maximizeWindow()}
          className="w-9 h-8 rounded flex items-center justify-center text-[#b0abb4] hover:text-white hover:bg-white/[0.08] transition-colors"
          aria-label="Maximizar o restaurar ventana"
        >
          <Square className="w-3 h-3" strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => window.nrAPI.closeWindow()}
          className="w-9 h-8 rounded flex items-center justify-center text-[#b0abb4] hover:text-white hover:bg-[#d92b38] transition-colors"
          aria-label="Cerrar ventana"
        >
          <X className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
