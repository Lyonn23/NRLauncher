import {
  Home,
  Package,
  Settings,
  Terminal,
  User,
  ShieldCheck,
  ChevronRight,
  Globe,
  ShoppingBag,
  ExternalLink
} from 'lucide-react'
import { Account, LauncherManifest, ModpackProfile } from '@shared/types'
import logoUrl from '../assets/logo.png'
import discordIconUrl from '../assets/discord.png'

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

        {/* Community Links (positioned right below Modpacks) */}
        <div className="flex flex-col gap-2">
          <div className="px-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ivory-500">
              Comunidad
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {links.discord && (
              <button
                onClick={() => window.nrAPI.openExternal(links.discord!)}
                className="nr-btn-press nr-card-lift w-full px-3.5 py-3 rounded-xl bg-[#5865F2]/20 hover:bg-[#5865F2]/30 border border-[#5865F2]/45 hover:border-[#7984F5] flex items-center justify-between gap-3 group"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[#5865F2] flex items-center justify-center shrink-0 shadow-sm">
                    <img
                      src={discordIconUrl}
                      alt="Discord"
                      className="w-5 h-5 object-contain"
                    />
                  </span>
                  <span className="text-left min-w-0">
                    <span className="block text-sm font-bold text-ivory-100 leading-tight">
                      Discord
                    </span>
                    <span className="block text-[11px] text-ivory-300 truncate">
                      Únete al servidor
                    </span>
                  </span>
                </span>
                <ExternalLink className="w-4 h-4 text-[#99A3FF] group-hover:text-white transition-colors shrink-0" />
              </button>
            )}

            {links.website && (
              <button
                onClick={() => window.nrAPI.openExternal(links.website!)}
                className="nr-btn-press nr-card-lift w-full px-3.5 py-3 rounded-xl bg-crimson-500/15 hover:bg-crimson-500/25 border border-crimson-500/35 hover:border-crimson-400 flex items-center justify-between gap-3 group"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-crimson-600/90 flex items-center justify-center shrink-0 shadow-sm">
                    <Globe className="w-4 h-4 text-white" />
                  </span>
                  <span className="text-left min-w-0">
                    <span className="block text-sm font-bold text-ivory-100 leading-tight">
                      Página Web
                    </span>
                    <span className="block text-[11px] text-ivory-300 truncate">
                      ninjasrise.com
                    </span>
                  </span>
                </span>
                <ExternalLink className="w-4 h-4 text-crimson-400 group-hover:text-ivory-100 transition-colors shrink-0" />
              </button>
            )}

            {links.store && (
              <button
                onClick={() => window.nrAPI.openExternal(links.store!)}
                className="nr-btn-press nr-card-lift w-full px-3.5 py-3 rounded-xl bg-gold-500/15 hover:bg-gold-500/25 border border-gold-500/40 hover:border-gold-400 flex items-center justify-between gap-3 group"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-gold-500 flex items-center justify-center shrink-0 shadow-sm">
                    <ShoppingBag className="w-4 h-4 text-obsidian-950" />
                  </span>
                  <span className="text-left min-w-0">
                    <span className="block text-sm font-bold text-gold-300 leading-tight">
                      Tienda
                    </span>
                    <span className="block text-[11px] text-ivory-300 truncate">
                      Rangos y mejoras
                    </span>
                  </span>
                </span>
                <ExternalLink className="w-4 h-4 text-gold-400 group-hover:text-gold-300 transition-colors shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Account Footer */}
      <div className="p-3 border-t border-obsidian-700/80 bg-obsidian-900/60">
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
