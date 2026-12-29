import { useEffect, useMemo, useRef, useState } from 'react'
import { Trash2, Copy, Check, Search, Terminal as TerminalIcon } from 'lucide-react'
import { LogEntry } from '@shared/types'

interface ConsoleViewProps {
  logs: LogEntry[]
  onClear: () => void
}

type LogFilter = 'all' | 'error' | 'warn'

function cleanDuplicateTimestamp(timestamp: string, message: string): {
  showPrefix: boolean
  text: string
} {
  if (/^\[\d{2}:\d{2}:\d{2}\]/.test(message)) {
    return { showPrefix: false, text: message }
  }
  return { showPrefix: true, text: `[${timestamp}] ${message}` }
}

export function ConsoleView({ logs, onClear }: ConsoleViewProps): JSX.Element {
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const [copied, setCopied] = useState(false)
  const [filter, setFilter] = useState<LogFilter>('all')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => {
    let error = 0
    let warn = 0
    for (const l of logs) {
      if (l.level === 'error') error++
      else if (l.level === 'warn') warn++
    }
    return { all: logs.length, error, warn }
  }, [logs])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return logs.filter((entry) => {
      if (filter === 'error' && entry.level !== 'error') return false
      if (filter === 'warn' && entry.level !== 'warn') return false
      if (q && !entry.message.toLowerCase().includes(q)) return false
      return true
    })
  }, [logs, filter, query])

  useEffect(() => {
    if (filter === 'all' && !query) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [logs.length, filter, query])

  const handleCopy = (): void => {
    if (logs.length === 0) return
    const text = logs
      .map((l) => `[${l.timestamp}] [${l.level.toUpperCase()}] ${l.message}`)
      .join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden px-6 py-5 gap-4">
      <div className="nr-stagger-1 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display-nr text-xl font-bold text-[#f4f1ee]">
            Consola de <span className="text-[#ff6b74]">salida</span>
          </h1>
          <p className="text-xs text-[#b0abb4] mt-0.5 tabular-nums">
            Registro en vivo · {filtered.length} de {logs.length} líneas
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={logs.length === 0}
            className="nr-btn-surface h-8 px-3 text-xs font-medium text-[#f4f1ee] flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#3ddc84]" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#b0abb4]" strokeWidth={1.8} aria-hidden="true" />
            )}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={logs.length === 0}
            className="nr-btn-surface h-8 px-3 text-xs font-medium text-[#f4f1ee] flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#b0abb4]" strokeWidth={1.8} aria-hidden="true" />
            Limpiar
          </button>
        </div>
      </div>

      {/* Filter Pills + Log Search */}
      <div className="nr-stagger-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Filtrar logs por severidad">
          {(
            [
              { id: 'all', label: 'Todos', count: counts.all },
              { id: 'error', label: 'Errores', count: counts.error },
              { id: 'warn', label: 'Avisos', count: counts.warn }
            ] as const
          ).map((tab) => {
            const active = filter === tab.id
            return (
              <button
                type="button"
                role="tab"
                aria-selected={active}
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`nr-press h-8 px-3 rounded-[4px] text-xs font-medium flex items-center gap-1.5 border ${
                  active
                    ? 'bg-[#d92b38]/16 border-[#d92b38]/45 text-[#f4f1ee]'
                    : 'bg-[#0f1219] border-white/[0.085] text-[#b0abb4] hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono tabular-nums text-[11px] text-[#787482]">
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-3.5 h-3.5 text-[#787482] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Filtrar texto en consola"
            spellCheck={false}
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar en consola…"
            className="w-full h-8 pl-8 pr-3 rounded-[4px] bg-[#0f1219] border border-white/[0.1] focus:border-[#ff6b74] text-xs text-[#f4f1ee] placeholder:text-[#787482]"
          />
        </div>
      </div>

      {/* Terminal Output */}
      <div className="nr-stagger-2 flex-1 overflow-y-auto rounded-[6px] bg-[#07090d] border border-white/[0.085] p-4 font-mono text-xs leading-relaxed select-text">
        {filtered.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-2">
            <TerminalIcon className="w-6 h-6 text-[#787482]" strokeWidth={1.6} aria-hidden="true" />
            <p className="text-xs font-medium text-[#b0abb4]">
              {logs.length === 0
                ? 'Sin registros todavía'
                : 'No hay líneas que coincidan con el filtro'}
            </p>
            <p className="text-[11px] text-[#787482] max-w-xs">
              {logs.length === 0
                ? 'Cuando inicies Ninja’s Rise, aquí verás en vivo las descargas, Forge y la salida de Minecraft.'
                : 'Cambia el filtro de severidad o borra el texto de búsqueda.'}
            </p>
          </div>
        ) : (
          filtered.map((entry, idx) => {
            const color =
              entry.level === 'error'
                ? 'text-[#ff858d]'
                : entry.level === 'warn'
                  ? 'text-[#ffd86b]'
                  : entry.level === 'info'
                    ? 'text-[#3ddc84]'
                    : 'text-[#d8d4de]'
            const cleaned = cleanDuplicateTimestamp(entry.timestamp, entry.message)
            return (
              <div key={idx} className="whitespace-pre-wrap break-all">
                {cleaned.showPrefix ? (
                  <>
                    <span className="text-[#5e6273] tabular-nums mr-2">[{entry.timestamp}]</span>
                    <span className={color}>{entry.message}</span>
                  </>
                ) : (
                  <span className={color}>{cleaned.text}</span>
                )}
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
