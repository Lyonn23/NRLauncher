import { useMemo, useState } from 'react'
import { FolderOpen, Search, FileArchive } from 'lucide-react'
import { ModpackProfile } from '@shared/types'

interface ModsViewProps {
  profile: ModpackProfile
}

function formatBytes(bytes?: number): string {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function ModsView({ profile }: ModsViewProps): JSX.Element {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return profile.files
    return profile.files.filter((f) => f.path.toLowerCase().includes(q))
  }, [profile.files, query])

  return (
    <div className="flex-1 flex flex-col overflow-hidden px-6 py-5 gap-4 bg-[#141313]">
      <div className="nr-stagger-1 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-base font-semibold text-white">Archivos y mods</h1>
          <p className="text-xs text-[#8e8380] mt-0.5 tabular-nums">
            {profile.name} · {profile.files.length} archivos verificados por SHA-256
          </p>
        </div>

        <button
          onClick={() => window.nrAPI.openProfileFolder(profile.id)}
          className="mc-btn-stone h-9 px-3.5 rounded-[2px] text-xs font-medium text-[#f4f0ed] flex items-center gap-2 shrink-0"
        >
          <FolderOpen className="w-3.5 h-3.5 text-[#f5b316]" strokeWidth={1.8} />
          Abrir carpeta
        </button>
      </div>

      <div className="nr-stagger-2 relative">
        <Search
          className="w-4 h-4 text-[#8e8380] absolute left-3 top-1/2 -translate-y-1/2"
          strokeWidth={1.8}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar archivo"
          className="w-full h-9 pl-9 pr-3 bg-[#1c1a1a] border border-[#353131] focus:border-[#f5b316] focus:outline-none text-[13px] text-[#f4f0ed] placeholder:text-[#756b68]"
        />
      </div>

      <div className="nr-stagger-3 flex-1 overflow-y-auto border border-[#322e2e] bg-[#1e1c1c]">
        {filtered.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center gap-2">
            <FileArchive className="w-6 h-6 text-[#8e8380]" strokeWidth={1.8} />
            <h2 className="text-sm font-semibold text-white">
              {profile.files.length === 0 ? 'Sin archivos en el manifiesto' : 'Sin resultados'}
            </h2>
            <p className="text-xs text-[#8e8380] max-w-sm">
              {profile.files.length === 0
                ? 'Publica manifest.json en NRModpack-Client para sincronizar los archivos automáticamente.'
                : 'Prueba con otro término de búsqueda.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#2b2828]">
            {filtered.map((file) => (
              <div
                key={file.path}
                className="px-4 py-2.5 flex items-center justify-between gap-4 hover:bg-[#262323] transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[13px] text-[#ece6e4] truncate font-mono">{file.path}</div>
                  <div className="text-[11px] text-[#7d7370] font-mono tabular-nums truncate">
                    {file.sha256 ? file.sha256.slice(0, 16) : 'sin hash'}
                    {file.onlyIfMissing ? ' · solo primera vez' : ''}
                  </div>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#a89d9a] shrink-0">
                  {formatBytes(file.size)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
