import { useMemo, useState } from 'react'
import { FolderOpen, Package, Search, FileArchive } from 'lucide-react'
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
    <div className="flex-1 flex flex-col overflow-hidden p-6 gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ivory-100 flex items-center gap-2">
            <Package className="w-5 h-5 text-gold-400" />
            Archivos y Mods — {profile.name}
          </h2>
          <p className="text-xs text-ivory-400">
            Sincronización automática por SHA-256 · {profile.files.length} archivos en el manifiesto
          </p>
        </div>

        <button
          onClick={() => window.nrAPI.openProfileFolder(profile.id)}
          className="px-3.5 py-2 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 border border-obsidian-600 text-xs font-semibold text-ivory-100 flex items-center gap-2 transition-colors self-start"
        >
          <FolderOpen className="w-4 h-4 text-gold-400" />
          Abrir carpeta local
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-ivory-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar mod o archivo de configuración..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-obsidian-850 border border-obsidian-700 focus:border-crimson-500 focus:outline-none text-sm text-ivory-100 placeholder:text-ivory-500"
        />
      </div>

      <div className="flex-1 overflow-y-auto rounded-xl border border-obsidian-700/80 bg-obsidian-850/70">
        {filtered.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-crimson-950/80 border border-crimson-500/30 flex items-center justify-center">
              <FileArchive className="w-6 h-6 text-gold-400" />
            </div>
            <h3 className="text-sm font-bold text-ivory-100">
              {profile.files.length === 0
                ? 'Aún no hay un manifest.json publicado en Ninja-s-Rise-Proyect'
                : 'No se encontraron coincidencias'}
            </h3>
            <p className="text-xs text-ivory-400 max-w-md leading-relaxed">
              {profile.files.length === 0
                ? 'Usa el script scripts/generate-manifest.mjs o el GitHub Action incluido en este proyecto para generar manifest.json en tu repo de mods y NRLauncher descargará todos los mods automáticamente.'
                : 'Prueba con otro término de búsqueda.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-obsidian-700/60">
            {filtered.map((file) => (
              <div
                key={file.path}
                className="px-4 py-3 flex items-center justify-between gap-4 hover:bg-obsidian-800/60 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-ivory-100 truncate font-mono">
                    {file.path}
                  </div>
                  <div className="text-[11px] text-ivory-500 font-mono truncate">
                    SHA-256: {file.sha256 ? `${file.sha256.slice(0, 16)}…` : 'sin hash'}
                  </div>
                </div>
                <span className="text-xs font-mono text-gold-400 shrink-0">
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
