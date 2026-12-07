import { useEffect, useRef, useState } from 'react'
import { Trash2, Copy, Check } from 'lucide-react'
import { LogEntry } from '@shared/types'

interface ConsoleViewProps {
  logs: LogEntry[]
  onClear: () => void
}

export function ConsoleView({ logs, onClear }: ConsoleViewProps): JSX.Element {
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs.length])

  const handleCopy = (): void => {
    const text = logs
      .map((l) => `[${l.timestamp}] [${l.level.toUpperCase()}] ${l.message}`)
      .join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden px-6 py-5 gap-4 bg-[#141313]">
      <div className="nr-stagger-1 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-base font-semibold text-white">Consola de salida</h1>
          <p className="text-xs text-[#8e8380] mt-0.5 tabular-nums">
            Registro en vivo · {logs.length} líneas
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="mc-btn-stone h-8 px-3 rounded-[2px] text-xs font-medium text-[#e6dfdc] flex items-center gap-1.5"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.8} />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#a89d9a]" strokeWidth={1.8} />
            )}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
          <button
            onClick={onClear}
            className="mc-btn-stone h-8 px-3 rounded-[2px] text-xs font-medium text-[#e6dfdc] flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#a89d9a]" strokeWidth={1.8} />
            Limpiar
          </button>
        </div>
      </div>

      <div className="nr-stagger-2 flex-1 overflow-y-auto bg-[#0c0b0b] border border-[#322e2e] p-4 font-mono text-xs leading-relaxed select-text">
        {logs.length === 0 ? (
          <div className="text-[#756b68]">
            Sin registros todavía. Inicia el juego para ver la salida en vivo.
          </div>
        ) : (
          logs.map((entry, idx) => {
            const color =
              entry.level === 'error'
                ? 'text-[#f08a8a]'
                : entry.level === 'warn'
                  ? 'text-[#f5b316]'
                  : entry.level === 'info'
                    ? 'text-emerald-400'
                    : 'text-[#d8cfcc]'
            return (
              <div key={idx} className="whitespace-pre-wrap break-all">
                <span className="text-[#69605d] tabular-nums mr-2">[{entry.timestamp}]</span>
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
