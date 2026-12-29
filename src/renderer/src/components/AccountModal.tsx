import { useEffect, useState } from 'react'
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

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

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
    <div
      className="nr-modal-backdrop fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        className="nr-modal-panel w-full max-w-md bg-[#10131c] border border-white/[0.14] shadow-2xl overflow-hidden rounded-[6px]"
      >
        <div className="flex items-center justify-between px-5 py-4 bg-[#0c0f16] border-b border-white/[0.085]">
          <div>
            <h2 id="account-modal-title" className="font-display-nr text-lg font-bold text-[#f4f1ee]">
              Cuentas de jugador
            </h2>
            <p className="text-xs text-[#b0abb4]">Microsoft oficial o perfil offline</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="nr-press p-1.5 rounded-[4px] bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-[#b0abb4] hover:text-white"
            aria-label="Cerrar ventana de cuentas"
          >
            <X className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {error && (
            <div
              role="alert"
              className="px-3 py-2.5 rounded-[4px] bg-[#d92b38]/15 border border-[#d92b38]/45 text-xs text-[#ffb3b8]"
            >
              {error}
            </div>
          )}

          {accounts.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-[#b0abb4]">Cuentas guardadas</span>
              <div className="flex flex-col gap-1.5 max-h-44 overflow-y-auto overscroll-contain">
                {accounts.map((acc) => {
                  const isActive = acc.id === activeAccountId
                  return (
                    <div
                      key={acc.id}
                      className={`flex items-center gap-2 rounded-[4px] border transition-colors ${
                        isActive
                          ? 'bg-[#181e2c] border-[#d92b38]/55'
                          : 'bg-[#0c0f16] border-white/[0.08] hover:border-white/[0.16]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={async () => {
                          const updated = await window.nrAPI.setActiveAccount(acc.id)
                          onAccountsChanged(updated)
                        }}
                        className="flex-1 flex items-center justify-between px-3 py-2 text-left min-w-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={`https://mc-heads.net/avatar/${encodeURIComponent(acc.username)}/32`}
                            alt={acc.username}
                            width={28}
                            height={28}
                            className="w-7 h-7 rounded-[3px] border border-white/[0.12] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-[13px] font-semibold text-[#f4f1ee] truncate">
                              {acc.username}
                            </div>
                            <div className="text-[11px] text-[#b0abb4]">
                              {acc.type === 'microsoft' ? 'Microsoft Premium' : 'Offline'}
                            </div>
                          </div>
                        </div>
                        {isActive && (
                          <Check className="w-4 h-4 text-[#3ddc84] shrink-0" strokeWidth={2.2} aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const updated = await window.nrAPI.removeAccount(acc.id)
                          onAccountsChanged(updated)
                        }}
                        aria-label={`Eliminar cuenta ${acc.username}`}
                        title="Eliminar cuenta"
                        className="nr-press mr-2 p-1.5 rounded-[4px] text-[#787482] hover:text-[#ff6b74] hover:bg-[#d92b38]/15"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleMicrosoftLogin}
            disabled={loadingMs}
            className="nr-btn-gold w-full h-10 px-4 text-[#090b10] font-semibold text-[13px] flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loadingMs ? (
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            )}
            {loadingMs ? 'Abriendo Microsoft…' : 'Iniciar con Microsoft'}
          </button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/[0.085]" />
            <span className="text-xs text-[#787482]">o modo offline</span>
            <div className="flex-1 h-px bg-white/[0.085]" />
          </div>

          <form onSubmit={handleOfflineSubmit} className="flex gap-2">
            <input
              type="text"
              name="offlineUsername"
              aria-label="Nombre de usuario offline"
              spellCheck={false}
              autoComplete="off"
              value={offlineName}
              onChange={(e) => setOfflineName(e.target.value)}
              placeholder="Ej. ShinobiPlayer…"
              maxLength={16}
              className="flex-1 h-10 px-3 rounded-[4px] bg-[#090b10] border border-white/[0.12] focus:border-[#ff6b74] text-[13px] text-[#f4f1ee] placeholder:text-[#787482]"
            />
            <button
              type="submit"
              className="nr-btn-surface h-10 px-4 text-[#f4f1ee] font-semibold text-[13px] flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4 text-[#ff6b74]" strokeWidth={1.8} aria-hidden="true" />
              Entrar
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
