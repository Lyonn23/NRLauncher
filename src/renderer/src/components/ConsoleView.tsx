import { useEffect, useRef } from 'react'
import { Terminal, Trash2, Copy } from 'lucide-react'
import { LogEntry } from '@shared/types'

interface ConsoleViewProps {
  logs: LogEntry[]
  onClear: () => void
}

export function ConsoleView({ logs, onClear }: ConsoleViewProps): JSX.Element {
  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs.length])

  const handleCopy = (): void => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.level.toUpperCase()}] ${l.message}`).join('\n')
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-6 gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-ivory-100 flex items-center gap-2">
            <Terminal className="w-5 h-5 text-gold-400" />
            Consola de Depuración
          </h2>
          <p className="text-xs text-ivory-400">
            Registro en vivo de descargas, Forge y consola de Minecraft
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 border border-obsidian-600 text-xs text-ivory-200 flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            Copiar
          </button>
          <button
            onClick={onClear}
            className="px-3 py-1.5 rounded-lg bg-obsidian-800 hover:bg-crimson-600 border border-obsidian-600 text-xs text-ivory-200 flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Limpiar
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto rounded-xl bg-obsidian-950 border border-obsidian-700 p-4 font-mono text-xs leading-relaxed select-text">
        {logs.length === 0 ? (
          <div className="text-ivory-500">Sin registros todavía. Inicia el juego para ver la salida en vivo.</div>
        ) : (
          logs.map((entry, idx) => {
            const color =
              entry.level === 'error'
                ? 'text-crimson-400'
                : entry.level === 'warn'
                  ? 'text-gold-400'
                  : entry.level === 'info'
                    ? 'text-emerald-400'
                    : 'text-ivory-300'
            return (
              <div key={idx} className="whitespace-pre-wrap break-all">
                <span className="text-ivory-500 mr-2">[{entry.timestamp}]</span>
                <span className={color}>{entry.message}</span>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
