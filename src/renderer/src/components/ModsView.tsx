import { useMemo, useState } from 'react'
import { Search, X, FileArchive } from 'lucide-react'
import { ModpackProfile } from '@shared/types'
import { IconFolder } from './icons/DuotoneIcons'

interface ModsViewProps {
  profile: ModpackProfile
}

type FileCategory = 'all' | 'mods' | 'config' | 'resources' | 'other'

function getCategory(filePath: string): Exclude<FileCategory, 'all'> {
  const lower = filePath.toLowerCase()
  if (lower.startsWith('mods/')) return 'mods'
  if (lower.startsWith('config/') || lower.startsWith('fancymenu')) return 'config'
  if (
    lower.startsWith('resourcepacks/') ||
    lower.startsWith('shaderpacks/') ||
    lower.startsWith('patchouli_books/')
  ) {
    return 'resources'
  }
  return 'other'
}

function splitPath(filePath: string): { folder: string; name: string } {
  const idx = filePath.lastIndexOf('/')
  if (idx === -1) return { folder: 'raíz', name: filePath }
  return { folder: filePath.slice(0, idx), name: filePath.slice(idx + 1) }
}

function formatBytes(bytes?: number): string {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function ModsView({ profile }: ModsViewProps): JSX.Element {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<FileCategory>('all')

  const counts = useMemo(() => {
    const c = { all: profile.files.length, mods: 0, config: 0, resources: 0, other: 0 }
    for (const f of profile.files) {
      c[getCategory(f.path)]++
    }
    return c
  }, [profile.files])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return profile.files.filter((f) => {
      if (category !== 'all' && getCategory(f.path) !== category) return false
      if (q && !f.path.toLowerCase().includes(q)) return false
      return true
    })
  }, [profile.files, category, query])

  const tabs: { id: FileCategory; label: string; count: number }[] = [
    { id: 'all', label: 'Todos', count: counts.all },
    { id: 'mods', label: 'Mods', count: counts.mods },
    { id: 'config', label: 'Configs', count: counts.config },
    { id: 'resources', label: 'Recursos', count: counts.resources },
    { id: 'other', label: 'Otros', count: counts.other }
  ]

  return (
    <div className="flex-1 flex flex-col overflow-hidden px-6 py-5 gap-4">
      <div className="nr-stagger-1 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display-nr text-xl font-bold text-[#f4f1ee]">
            Archivos y <span className="text-[#ff6b74]">mods</span>
          </h1>
          <p className="text-xs text-[#b0abb4] mt-0.5 tabular-nums">
            {profile.name} · {filtered.length} de {profile.files.length} archivos verificados por SHA-256
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.nrAPI.openProfileFolder(profile.id)}
          className="nr-btn-surface h-9 px-3.5 text-xs font-medium text-[#f4f1ee] flex items-center gap-2 shrink-0 group"
        >
          <IconFolder className="w-4 h-4" />
          Abrir carpeta
        </button>
      </div>

      {/* Category Filter Tabs + Accessible Search */}
      <div className="nr-stagger-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filtrar por tipo de archivo">
          {tabs.map((t) => {
            const active = category === t.id
            return (
              <button
                type="button"
                role="tab"
                aria-selected={active}
                key={t.id}
                onClick={() => setCategory(t.id)}
                className={`nr-press h-8 px-3 rounded-[4px] text-xs font-medium flex items-center gap-1.5 border ${
                  active
                    ? 'bg-[#d92b38]/16 border-[#d92b38]/45 text-[#f4f1ee]'
                    : 'bg-[#0f1219] border-white/[0.085] text-[#b0abb4] hover:text-white hover:border-white/[0.16]'
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    active ? 'text-[#ff6b74]' : 'text-[#787482]'
                  }`}
                >
                  {t.count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-[#787482] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Buscar archivo o mod"
            spellCheck={false}
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar mod o archivo…"
            className="w-full h-8 pl-9 pr-8 rounded-[4px] bg-[#0f1219] border border-white/[0.1] focus:border-[#ff6b74] text-xs text-[#f4f1ee] placeholder:text-[#787482]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="p-1 text-[#787482] hover:text-white absolute right-1.5 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Virtualized-by-CSS File List */}
      <div className="nr-stagger-3 flex-1 overflow-y-auto rounded-[6px] border border-white/[0.085] bg-[#0f1219]">
        {filtered.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center gap-2">
            <FileArchive className="w-6 h-6 text-[#787482]" strokeWidth={1.8} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#f4f1ee]">
              {profile.files.length === 0 ? 'Sin archivos en el manifiesto' : 'Sin coincidencias'}
            </h2>
            <p className="text-xs text-[#b0abb4] max-w-sm">
              {profile.files.length === 0
                ? 'Publica manifest.json en NRModpack-Client para sincronizar los archivos automáticamente.'
                : 'Prueba limpiando el filtro o buscando otro nombre.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {filtered.map((file) => {
              const { folder, name } = splitPath(file.path)
              return (
                <div
                  key={file.path}
                  title={file.sha256 ? `SHA-256: ${file.sha256}` : file.path}
                  className="nr-mod-row px-4 py-2.5 flex items-center justify-between gap-4 hover:bg-[#151923] transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="px-1.5 py-0.5 rounded-[3px] bg-white/[0.05] border border-white/[0.07] text-[10px] font-mono text-[#b0abb4] shrink-0">
                      {folder}
                    </span>
                    <span className="text-[13px] text-[#f4f1ee] truncate font-mono">{name}</span>
                    {file.onlyIfMissing && (
                      <span className="px-1.5 py-0.5 rounded-[3px] bg-[#ffd86b]/12 text-[10px] text-[#ffd86b] shrink-0">
                        solo 1ª vez
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#787482] shrink-0">
                    {formatBytes(file.size)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
