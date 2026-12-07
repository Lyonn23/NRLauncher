import {
  Home,
  Package,
  Settings,
  Terminal,
  User,
  ShieldCheck,
  ChevronDown,
  Globe,
  ShoppingBag,
  ArrowUpRight
} from 'lucide-react'
import { Account, LauncherManifest, ModpackProfile } from '@shared/types'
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
  const navItems: { id: NavTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: 'Inicio', icon: Home },
    { id: 'mods', label: 'Mods', icon: Package },
    { id: 'console', label: 'Consola', icon: Terminal, badge: unreadErrors },
    { id: 'settings', label: 'Ajustes', icon: Settings }
  ]

  const activeNavIndex = Math.max(
    0,
    navItems.findIndex((item) => item.id === activeTab)
  )

  return (
    <aside className="w-56 bg-[#1b1a1a] border-r border-[#0b0a0a] flex flex-col justify-between shrink-0">
      <div className="flex flex-col overflow-y-auto">
        {/* Classic Minecraft Launcher top account bar */}
        <div className="p-3 border-b border-[#2b2828]">
          <button
            onClick={onOpenAccountModal}
            className="nr-press w-full flex items-center gap-2.5 p-2 bg-[#232121] hover:bg-[#2c2929] border border-[#353131] rounded-[2px] group"
          >
            {activeAccount ? (
              <img
                src={`https://mc-heads.net/avatar/${encodeURIComponent(activeAccount.username)}/36`}
                alt={activeAccount.username}
                className="w-8 h-8 border border-[#0b0a0a] bg-[#141313] shrink-0"
              />
            ) : (
              <div className="w-8 h-8 bg-[#141313] border border-[#0b0a0a] flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-[#8e8380]" strokeWidth={1.8} />
              </div>
            )}
            <div className="flex-1 min-w-0 text-left">
              <div className="text-[13px] font-semibold text-[#f4f0ed] truncate leading-tight">
                {activeAccount ? activeAccount.username : 'Iniciar sesión'}
              </div>
              <div className="flex items-center gap-1 text-[11px] mt-0.5">
                {activeAccount ? (
                  activeAccount.type === 'microsoft' ? (
                    <span className="text-[#f5b316] flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" strokeWidth={1.8} />
                      Cuenta Microsoft
                    </span>
                  ) : (
                    <span className="text-[#9d928f]">Cuenta offline</span>
                  )
                ) : (
                  <span className="text-[#ef4444]">Elegir cuenta</span>
                )}
              </div>
            </div>
            <ChevronDown
              className="w-3.5 h-3.5 text-[#8e8380] group-hover:text-white shrink-0"
              strokeWidth={1.8}
            />
          </button>
        </div>

        {/* Modpacks / Installations list (like Minecraft Editions in Vanilla Launcher) */}
        <div className="py-3 border-b border-[#2b2828]">
          <div className="px-4 pb-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#8e8380]">Modpacks</span>
            <span className="text-[11px] font-mono tabular-nums text-[#7d7370]">
              {profiles.length}
            </span>
          </div>
          <div className="flex flex-col">
            {profiles.map((profile) => {
              const selected = profile.id === selectedProfileId
              return (
                <button
                  key={profile.id}
                  onClick={() => {
                    onSelectProfile(profile.id)
                    onSelectTab('home')
                  }}
                  className={`nr-press relative px-4 py-2.5 flex items-center gap-3 text-left transition-colors ${
                    selected
                      ? 'bg-[#262323] text-white'
                      : 'text-[#a89d9a] hover:bg-[#222020] hover:text-white'
                  }`}
                >
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#f5b316]"
                    />
                  )}
                  <img
                    src={nrIconUrl}
                    alt=""
                    className="w-7 h-7 object-contain shrink-0 border border-[#0b0a0a] bg-[#141313]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold truncate leading-tight">
                      {profile.name}
                    </div>
                    <div className="text-[11px] text-[#8e8380] font-mono tabular-nums mt-0.5">
                      {profile.minecraftVersion} · {profile.loader.type}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Navigation with smooth sliding crimson indicator */}
        <nav className="relative py-2 flex flex-col" aria-label="Navegación principal">
          <span
            aria-hidden="true"
            className="nr-nav-indicator absolute left-0 top-2 w-[3px] h-6 bg-[#d92626] pointer-events-none z-10"
            style={{ transform: `translate3d(0, ${activeNavIndex * 40 + 8}px, 0)` }}
          />
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`nr-press h-10 px-4 text-[13px] font-medium flex items-center justify-between group ${
                  isActive
                    ? 'bg-[#262323] text-white'
                    : 'text-[#a89d9a] hover:bg-[#222020] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#ef4444]' : 'text-[#8e8380] group-hover:text-[#d8cfcc]'
                    }`}
                    strokeWidth={1.8}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="px-1.5 py-0.5 text-[11px] font-mono tabular-nums bg-[#c82828] text-white leading-none">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom Community Links */}
      <div className="p-3 border-t border-[#2b2828] flex flex-col gap-1.5 bg-[#171616]">
        {links.discord && (
          <button
            onClick={() => window.nrAPI.openExternal(links.discord!)}
            className="mc-btn-stone h-9 px-2.5 rounded-[2px] flex items-center justify-between gap-2 group"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="w-5 h-5 bg-[#5865F2] flex items-center justify-center shrink-0">
                <img src={discordIconUrl} alt="" className="w-3.5 h-3.5 object-contain" />
              </span>
              <span className="text-xs font-medium text-[#e6dfdc] group-hover:text-white truncate">
                Discord
              </span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#8e8380] group-hover:text-white shrink-0" strokeWidth={1.8} />
          </button>
        )}

        {links.website && (
          <button
            onClick={() => window.nrAPI.openExternal(links.website!)}
            className="mc-btn-stone h-9 px-2.5 rounded-[2px] flex items-center justify-between gap-2 group"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="w-5 h-5 bg-[#c82828] flex items-center justify-center shrink-0">
                <Globe className="w-3 h-3 text-white" strokeWidth={2} />
              </span>
              <span className="text-xs font-medium text-[#e6dfdc] group-hover:text-white truncate">
                Página web
              </span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#8e8380] group-hover:text-white shrink-0" strokeWidth={1.8} />
          </button>
        )}

        {links.store && (
          <button
            onClick={() => window.nrAPI.openExternal(links.store!)}
            className="mc-btn-stone h-9 px-2.5 rounded-[2px] flex items-center justify-between gap-2 group"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="w-5 h-5 bg-[#e5a312] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-3 h-3 text-[#0b0a0a]" strokeWidth={2} />
              </span>
              <span className="text-xs font-medium text-[#e6dfdc] group-hover:text-[#f5b316] truncate">
                Tienda
              </span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#8e8380] group-hover:text-[#f5b316] shrink-0" strokeWidth={1.8} />
          </button>
        )}
      </div>
    </aside>
  )
}
