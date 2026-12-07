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
      setError(err instanceof Error ? err.message : 'No se pudo crear la cuenta offline')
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
          : 'No se pudo completar el inicio de sesión con Microsoft'
      )
    } finally {
      setLoadingMs(false)
    }
  }

  return (
    <div className="nr-modal-backdrop fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="nr-modal-panel w-full max-w-md bg-[#1e1c1c] border-2 border-[#0b0a0a] shadow-2xl overflow-hidden rounded-[2px]">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#171616] border-b border-[#2f2b2b]">
          <div>
            <h2 className="text-sm font-semibold text-[#f4f0ed]">Cuentas de jugador</h2>
            <p className="text-xs text-[#8e8380] mt-0.5">
              Microsoft oficial o perfil offline
            </p>
          </div>
          <button
            onClick={onClose}
            className="nr-press p-1.5 text-[#8e8380] hover:text-white hover:bg-white/[0.08]"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {error && (
            <div className="px-3 py-2 bg-[#c82828]/20 border border-[#c82828]/50 text-xs text-[#f4b8b8]">
              {error}
            </div>
          )}

          {accounts.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-[#8e8380]">Cuentas guardadas</span>
              <div className="flex flex-col gap-1.5 max-h-44 overflow-y-auto">
                {accounts.map((acc) => {
                  const isActive = acc.id === activeAccountId
                  return (
                    <div
                      key={acc.id}
                      onClick={async () => {
                        const updated = await window.nrAPI.setActiveAccount(acc.id)
                        onAccountsChanged(updated)
                      }}
                      className={`flex items-center justify-between px-3 py-2 border cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#2a2727] border-[#f5b316]/60'
                          : 'bg-[#171616] border-[#2f2b2b] hover:border-[#494343]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={`https://mc-heads.net/avatar/${encodeURIComponent(acc.username)}/32`}
                          alt={acc.username}
                          className="w-7 h-7 border border-[#0b0a0a]"
                        />
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[#f4f0ed] truncate">
                            {acc.username}
                          </div>
                          <div className="text-[11px] text-[#8e8380]">
                            {acc.type === 'microsoft' ? 'Microsoft' : 'Offline'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {isActive && <Check className="w-4 h-4 text-[#f5b316]" strokeWidth={2.2} />}
                        <button
                          onClick={async (e) => {
                            e.stopPropagation()
                            const updated = await window.nrAPI.removeAccount(acc.id)
                            onAccountsChanged(updated)
                          }}
                          className="nr-press p-1.5 text-[#8e8380] hover:text-[#ef4444]"
                          title="Eliminar cuenta"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <button
            onClick={handleMicrosoftLogin}
            disabled={loadingMs}
            className="mc-btn-gold w-full h-10 px-4 rounded-[2px] text-[#0b0a0a] font-semibold text-[13px] flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loadingMs ? (
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
            ) : (
              <ShieldCheck className="w-4 h-4" strokeWidth={2} />
            )}
            {loadingMs ? 'Abriendo Microsoft...' : 'Iniciar con Microsoft'}
          </button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[#2f2b2b]" />
            <span className="text-xs text-[#7d7370]">o modo offline</span>
            <div className="flex-1 h-px bg-[#2f2b2b]" />
          </div>

          <form onSubmit={handleOfflineSubmit} className="flex gap-2">
            <input
              type="text"
              value={offlineName}
              onChange={(e) => setOfflineName(e.target.value)}
              placeholder="Nombre de usuario"
              maxLength={16}
              className="flex-1 h-10 px-3 bg-[#121111] border border-[#383434] focus:border-[#f5b316] focus:outline-none text-[13px] text-[#f4f0ed] placeholder:text-[#6e6461]"
            />
            <button
              type="submit"
              className="mc-btn-stone h-10 px-4 rounded-[2px] text-[#f4f0ed] font-semibold text-[13px] flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4 text-[#c8bfbc]" strokeWidth={1.8} />
              Entrar
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
