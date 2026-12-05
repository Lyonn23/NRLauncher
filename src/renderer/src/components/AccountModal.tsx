import { useState } from 'react'
import { X, ShieldCheck, UserPlus, Trash2, Check, Loader2 } from 'lucide-react'
import { Account } from '@shared/types'

interface AccountModalProps {
  open: boolean
  onClose: () => void
  accounts: Account[]
  activeAccountId: string | null
  onAccountsChanged: (data: { accounts: Account[]; activeAccountId: string | null }) => void
}

export function AccountModal({
  open,
  onClose,
  accounts,
  activeAccountId,
  onAccountsChanged
}: AccountModalProps): JSX.Element | null {
  const [offlineName, setOfflineName] = useState('')
  const [loadingMs, setLoadingMs] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!open) return null

  const handleOfflineSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    setError(null)
    try {
      const updated = await window.nrAPI.loginOffline(offlineName)
      onAccountsChanged(updated)
      setOfflineName('')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear cuenta offline.')
    }
  }

  const handleMicrosoftLogin = async (): Promise<void> => {
    setError(null)
    setLoadingMs(true)
    try {
      const updated = await window.nrAPI.loginMicrosoft()
      onAccountsChanged(updated)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo completar el inicio de sesión con Microsoft.'
      )
    } finally {
      setLoadingMs(false)
    }
  }

  return (
    <div className="nr-modal-backdrop fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="nr-modal-panel w-full max-w-md bg-obsidian-850 border border-obsidian-600 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-obsidian-700">
          <div>
            <h2 className="text-base font-bold text-ivory-100">Cuentas de Jugador</h2>
            <p className="text-xs text-ivory-400">
              Compatible con cuentas Microsoft Premium y modo Offline
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-ivory-400 hover:text-ivory-100 hover:bg-obsidian-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          {error && (
            <div className="px-3 py-2.5 rounded-lg bg-crimson-500/15 border border-crimson-500/40 text-xs text-crimson-300">
              {error}
            </div>
          )}

          {/* Saved Accounts */}
          {accounts.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ivory-500">
                Cuentas guardadas
              </span>
              <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
                {accounts.map((acc) => {
                  const isActive = acc.id === activeAccountId
                  return (
                    <div
                      key={acc.id}
                      onClick={async () => {
                        const updated = await window.nrAPI.setActiveAccount(acc.id)
                        onAccountsChanged(updated)
                      }}
                      className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all ${
                        isActive
                          ? 'bg-crimson-950/60 border-gold-500/40'
                          : 'bg-obsidian-800 border-obsidian-700 hover:border-obsidian-600'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={`https://mc-heads.net/avatar/${encodeURIComponent(acc.username)}/32`}
                          alt={acc.username}
                          className="w-8 h-8 rounded border border-obsidian-600"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-ivory-100 truncate">
                            {acc.username}
                          </div>
                          <div className="text-[11px] text-ivory-400">
                            {acc.type === 'microsoft' ? 'Microsoft Premium' : 'Offline / No-Premium'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {isActive && <Check className="w-4 h-4 text-gold-400" />}
                        <button
                          onClick={async (e) => {
                            e.stopPropagation()
                            const updated = await window.nrAPI.removeAccount(acc.id)
                            onAccountsChanged(updated)
                          }}
                          className="p-1.5 rounded text-ivory-500 hover:text-crimson-400 hover:bg-obsidian-700 transition-colors"
                          title="Eliminar cuenta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Microsoft Login */}
          <button
            onClick={handleMicrosoftLogin}
            disabled={loadingMs}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-obsidian-950 font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-gold disabled:opacity-60"
          >
            {loadingMs ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            {loadingMs ? 'Abriendo ventana de Microsoft...' : 'Iniciar con Microsoft (Premium)'}
          </button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-obsidian-700" />
            <span className="text-[11px] uppercase tracking-wider text-ivory-500">o modo offline</span>
            <div className="flex-1 h-px bg-obsidian-700" />
          </div>

          {/* Offline Login */}
          <form onSubmit={handleOfflineSubmit} className="flex gap-2">
            <input
              type="text"
              value={offlineName}
              onChange={(e) => setOfflineName(e.target.value)}
              placeholder="Tu nombre de jugador..."
              maxLength={16}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-obsidian-900 border border-obsidian-600 focus:border-crimson-500 focus:outline-none text-sm text-ivory-100 placeholder:text-ivory-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-obsidian-700 hover:bg-crimson-500 text-ivory-100 font-semibold text-sm flex items-center gap-1.5 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Entrar
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
