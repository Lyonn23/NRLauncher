import { User, ShieldCheck, ArrowUpRight, SlidersHorizontal } from 'lucide-react'
import { Account, LauncherManifest, ModpackProfile } from '@shared/types'
import {
  IconConsole,
  IconGlobe,
  IconHome,
  IconMods,
  IconSettings,
  IconStore,
  IconWiki
} from './icons/DuotoneIcons'
import discordIconUrl from '../assets/discord.png'
import nrIconUrl from '../assets/icon.png'

export type NavTab = 'home' | 'mods' | 'console' | 'settings'

interface SidebarProps {
  activeTab: NavTab
  onSelectTab: (tab: NavTab) => void
  profiles: ModpackProfile[]
  selectedProfileId: string
  onSelectProfile: (profileId: string) => void
  activeAccount: Account | null
  onOpenAccountModal: () => void
  unreadErrors: number
  links: LauncherManifest['links']
}

const WIKI_URL = 'https://ninjasrise.com/wiki.html'
const OFFICIAL_STORE_URL = 'https://ninjasrise.com/tienda.html'

export function Sidebar({
  activeTab,
  onSelectTab,
  profiles,
  selectedProfileId,
  onSelectProfile,
  activeAccount,
  onOpenAccountModal,
  unreadErrors,
  links
}: SidebarProps): JSX.Element {
  const navItems: {
    id: NavTab
    label: string
    renderIcon: (active: boolean) => JSX.Element
    badge?: number
  }[] = [
    { id: 'home', label: 'Inicio', renderIcon: (a) => <IconHome active={a} /> },
    { id: 'mods', label: 'Mods', renderIcon: (a) => <IconMods active={a} /> },
    {
      id: 'console',
      label: 'Consola',
      renderIcon: (a) => <IconConsole active={a} />,
      badge: unreadErrors
    },
    { id: 'settings', label: 'Ajustes', renderIcon: (a) => <IconSettings active={a} /> }
  ]

  const activeNavIndex = Math.max(
    0,
    navItems.findIndex((item) => item.id === activeTab)
  )

  const storeUrl = OFFICIAL_STORE_URL || links.store

  return (
    <aside className="w-60 bg-[#0c0f16] border-r border-white/[0.085] flex flex-col justify-between shrink-0">
      <div className="flex flex-col overflow-y-auto">
        {/* Account Card */}
        <div className="p-3 border-b border-white/[0.07]">
          <button
            type="button"
            onClick={onOpenAccountModal}
            aria-label="Administrar cuentas de jugador"
            className="nr-press w-full flex items-center gap-2.5 p-2 bg-[#131722] hover:bg-[#1a202e] border border-white/[0.09] hover:border-white/[0.18] rounded-[4px] group"
          >
            {activeAccount ? (
              <img
                src={`https://mc-heads.net/avatar/${encodeURIComponent(activeAccount.username)}/36`}
                alt={activeAccount.username}
                width={32}
                height={32}
                className="w-8 h-8 rounded-[3px] border border-white/[0.12] bg-[#090b10] shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-[3px] bg-[#090b10] border border-white/[0.1] flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-[#b0abb4]" strokeWidth={1.8} aria-hidden="true" />
              </div>
            )}
            <div className="flex-1 min-w-0 text-left">
              <div className="text-[13px] font-semibold text-[#f4f1ee] truncate leading-tight">
                {activeAccount ? activeAccount.username : 'Iniciar sesión'}
              </div>
              <div className="flex items-center gap-1 text-[11px] mt-0.5">
                {activeAccount ? (
                  activeAccount.type === 'microsoft' ? (
                    <span className="text-[#ffd86b] flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" strokeWidth={1.9} aria-hidden="true" />
                      Microsoft
                    </span>
                  ) : (
                    <span className="text-[#b0abb4]">Cuenta offline</span>
                  )
                ) : (
                  <span className="text-[#ff6b74]">Elegir cuenta</span>
                )}
              </div>
            </div>
            <SlidersHorizontal
              className="w-3.5 h-3.5 text-[#787482] group-hover:text-[#f4f1ee] shrink-0 transition-colors"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Modpacks / Installations */}
        <div className="py-3 border-b border-white/[0.07]">
          <div className="px-4 pb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-[#787482]">Modpacks</span>
            <span className="text-xs font-mono tabular-nums text-[#787482]">{profiles.length}</span>
          </div>
          <div className="flex flex-col px-2 gap-1">
            {profiles.map((profile) => {
              const selected = profile.id === selectedProfileId
              return (
                <button
                  type="button"
                  key={profile.id}
                  onClick={() => {
                    onSelectProfile(profile.id)
                    onSelectTab('home')
                  }}
                  className={`nr-press relative px-2.5 py-2 rounded-[4px] flex items-center gap-2.5 text-left border ${
                    selected
                      ? 'bg-[#151923] border-[#d92b38]/40 text-white'
                      : 'border-transparent text-[#b0abb4] hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <img
                    src={nrIconUrl}
                    alt=""
                    width={28}
                    height={28}
                    className="w-7 h-7 object-contain shrink-0 rounded-[3px] border border-white/[0.1] bg-[#090b10]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold truncate leading-tight">
                      {profile.name}
                    </div>
                    <div className="text-[11px] text-[#787482] font-mono tabular-nums mt-0.5">
                      {profile.minecraftVersion} · {profile.loader.type}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Navigation with Kubai Duotone icons + sliding crimson indicator */}
        <nav className="relative py-2.5 px-2 flex flex-col gap-1" aria-label="Navegación principal">
          <span
            aria-hidden="true"
            className="nr-nav-indicator absolute left-0 top-2.5 w-[3px] h-6 rounded-r bg-[#ff6b74] pointer-events-none z-10"
            style={{ transform: `translate3d(0, ${activeNavIndex * 40 + 6}px, 0)` }}
          />
          {navItems.map((item) => {
            const isActive = activeTab === item.id
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`nr-press h-9 px-3 rounded-[4px] text-[13px] font-medium flex items-center justify-between group border ${
                  isActive
                    ? 'bg-[#d92b38]/14 border-[#d92b38]/30 text-[#f4f1ee]'
                    : 'border-transparent text-[#b0abb4] hover:bg-white/[0.04] hover:text-[#f4f1ee]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.renderIcon(isActive)}
                  <span>{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="px-1.5 py-0.5 text-[11px] font-mono tabular-nums rounded-[3px] bg-[#d92b38] text-white leading-none">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom Official Ecosystem Links */}
      <div className="p-3 border-t border-white/[0.08] bg-[#090b10]/70 flex flex-col gap-1.5">
        <span className="px-1 pb-0.5 text-[11px] font-medium text-[#787482]">Ecosistema oficial</span>

        {links.discord && (
          <button
            type="button"
            onClick={() => window.nrAPI.openExternal(links.discord!)}
            className="nr-btn-surface h-9 px-2.5 flex items-center justify-between gap-2 group"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-6 h-6 rounded-[4px] bg-[#5865f2]/18 border border-[#5865f2]/35 flex items-center justify-center shrink-0">
                <img src={discordIconUrl} alt="" width={13} height={13} className="w-3.5 h-3.5 object-contain" />
              </span>
              <span className="text-xs font-medium text-[#f4f1ee] truncate">Discord</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#787482] group-hover:text-[#8b95ff] shrink-0" strokeWidth={1.8} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={() => window.nrAPI.openExternal(WIKI_URL)}
          className="nr-btn-surface h-9 px-2.5 flex items-center justify-between gap-2 group"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="w-6 h-6 rounded-[4px] bg-white/[0.04] border border-white/[0.08] group-hover:border-[#d92b38]/40 flex items-center justify-center shrink-0 transition-colors">
              <IconWiki className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-medium text-[#f4f1ee] truncate">Wiki oficial</span>
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#787482] group-hover:text-[#ff6b74] shrink-0" strokeWidth={1.8} aria-hidden="true" />
        </button>

        {storeUrl && (
          <button
            type="button"
            onClick={() => window.nrAPI.openExternal(storeUrl)}
            className="nr-btn-surface h-9 px-2.5 flex items-center justify-between gap-2 group"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-6 h-6 rounded-[4px] bg-white/[0.04] border border-white/[0.08] group-hover:border-[#ffd86b]/40 flex items-center justify-center shrink-0 transition-colors">
                <IconStore className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs font-medium text-[#f4f1ee] truncate">Tienda</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#787482] group-hover:text-[#ffd86b] shrink-0" strokeWidth={1.8} aria-hidden="true" />
          </button>
        )}

        {links.website && (
          <button
            type="button"
            onClick={() => window.nrAPI.openExternal(links.website!)}
            className="nr-btn-surface h-9 px-2.5 flex items-center justify-between gap-2 group"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-6 h-6 rounded-[4px] bg-white/[0.04] border border-white/[0.08] group-hover:border-[#d92b38]/40 flex items-center justify-center shrink-0 transition-colors">
                <IconGlobe className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs font-medium text-[#f4f1ee] truncate">Página web</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#787482] group-hover:text-[#ff6b74] shrink-0" strokeWidth={1.8} aria-hidden="true" />
          </button>
        )}
      </div>
    </aside>
  )
}
