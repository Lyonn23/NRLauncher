import {
  Home,
  Package,
  Settings,
  Terminal,
  User,
  ShieldCheck,
  ChevronRight,
  Globe,
  MessageCircle,
  ShoppingBag
} from 'lucide-react'
import { Account, LauncherManifest, ModpackProfile } from '@shared/types'
import logoUrl from '../assets/logo.png'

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

  return (
    <aside className="w-64 bg-obsidian-850 border-r border-obsidian-700/80 flex flex-col justify-between shrink-0">
      <div className="p-4 flex flex-col gap-6 overflow-y-auto">
        {/* Brand Emblem */}
        <div className="flex flex-col items-center pt-1 pb-2 border-b border-obsidian-700/60">
          <img
            src={logoUrl}
            alt="Ninja's Rise"
            className="w-44 h-auto object-contain drop-shadow-[0_6px_18px_rgba(217,38,38,0.28)]"
          />
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-crimson-500/15 text-ivory-100 border border-crimson-500/40'
                    : 'text-ivory-400 hover:text-ivory-100 hover:bg-obsidian-750 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-crimson-400' : 'text-ivory-500'}`} />
                  {item.label}
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-crimson-500 text-white">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            )
          })}
        </nav>

        {/* Modpack Profiles */}
        <div className="flex flex-col gap-2">
          <div className="px-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ivory-500">
              Modpacks
            </span>
            <span className="text-[10px] font-mono text-gold-500">{profiles.length}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {profiles.map((profile) => {
              const selected = profile.id === selectedProfileId
              return (
                <button
                  key={profile.id}
                  onClick={() => {
                    onSelectProfile(profile.id)
                    onSelectTab('home')
                  }}
                  className={`text-left px-3 py-2.5 rounded-lg border transition-all ${
                    selected
                      ? 'bg-gradient-to-r from-crimson-950/90 to-obsidian-750 border-gold-500/40 shadow-sm'
                      : 'bg-obsidian-800/60 border-obsidian-700/60 hover:border-obsidian-600 hover:bg-obsidian-750'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-ivory-100 truncate">
                      {profile.name}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-obsidian-950/80 text-gold-400 border border-gold-500/20">
                      {profile.minecraftVersion}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-ivory-400">
                    <span className="uppercase">{profile.loader.type}</span>
                    <span>•</span>
                    <span>v{profile.version}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Community Links + Account Footer */}
      <div className="p-3 border-t border-obsidian-700/80 bg-obsidian-900/60 flex flex-col gap-2.5">
        <div className="grid grid-cols-3 gap-1.5">
          {links.website && (
            <button
              onClick={() => window.nrAPI.openExternal(links.website!)}
              title="Página Web — ninjasrise.com"
              className="py-1.5 px-2 rounded-lg bg-obsidian-800 hover:bg-obsidian-750 border border-obsidian-700 hover:border-crimson-500/40 text-[11px] font-medium text-ivory-300 hover:text-ivory-100 flex items-center justify-center gap-1 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-crimson-400 shrink-0" />
              <span>Web</span>
            </button>
          )}
          {links.discord && (
            <button
              onClick={() => window.nrAPI.openExternal(links.discord!)}
              title="Unirse al Discord de Ninja's Rise"
              className="py-1.5 px-2 rounded-lg bg-[#5865F2]/15 hover:bg-[#5865F2]/25 border border-[#5865F2]/35 text-[11px] font-medium text-ivory-200 flex items-center justify-center gap-1 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#7984F5] shrink-0" />
              <span>Discord</span>
            </button>
          )}
          {links.store && (
            <button
              onClick={() => window.nrAPI.openExternal(links.store!)}
              title="Tienda oficial de Ninja's Rise"
              className="py-1.5 px-2 rounded-lg bg-gold-500/15 hover:bg-gold-500/25 border border-gold-500/35 text-[11px] font-medium text-gold-300 flex items-center justify-center gap-1 transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-gold-400 shrink-0" />
              <span>Tienda</span>
            </button>
          )}
        </div>

        <button
          onClick={onOpenAccountModal}
          className="w-full flex items-center gap-3 p-2 rounded-lg bg-obsidian-800 hover:bg-obsidian-750 border border-obsidian-700 hover:border-crimson-500/40 transition-all group"
        >
          {activeAccount ? (
            <img
              src={`https://mc-heads.net/avatar/${encodeURIComponent(activeAccount.username)}/40`}
              alt={activeAccount.username}
              className="w-9 h-9 rounded-md border border-obsidian-600 bg-obsidian-900 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-md bg-obsidian-900 border border-obsidian-600 flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-ivory-400" />
            </div>
          )}
          <div className="flex-1 min-w-0 text-left">
            <div className="text-sm font-semibold text-ivory-100 truncate">
              {activeAccount ? activeAccount.username : 'Iniciar sesión'}
            </div>
            <div className="flex items-center gap-1 text-[11px]">
              {activeAccount ? (
                activeAccount.type === 'microsoft' ? (
                  <span className="text-gold-400 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Microsoft Premium
                  </span>
                ) : (
                  <span className="text-ivory-400">Modo Offline</span>
                )
              ) : (
                <span className="text-crimson-400">Toca para configurar</span>
              )}
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-ivory-500 group-hover:text-ivory-100 transition-colors shrink-0" />
        </button>
      </div>
    </aside>
  )
}
