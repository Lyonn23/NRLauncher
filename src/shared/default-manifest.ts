import { LauncherManifest } from './types'

/**
 * Fallback manifest used while offline or before manifest.json is published
 * to https://github.com/imarriaga20/Ninja-s-Rise-Proyect
 */
export const DEFAULT_MANIFEST: LauncherManifest = {
  manifestVersion: 1,
  updatedAt: '2026-12-04T00:00:00.000Z',
  links: {
    website: 'https://ninjasrise.com',
    discord: 'https://discord.com/invite/btfUdFeqmn',
    store: 'https://ninjariseshop.tip4serv.com'
  },
  news: [
    {
      id: 'nr-dev-launch',
      title: "NRLauncher listo para Ninja's Rise 1.12.2",
      date: 'Dic 2026',
      tag: 'Desarrollo',
      summary:
        'Sincronización automática de mods desde Ninja-s-Rise-Proyect, Java 8 integrado y soporte multi-versión preparado para futuras migraciones.'
    },
    {
      id: 'nr-multi-profile',
      title: 'Arquitectura Multi-Modpack activada',
      date: 'Dic 2026',
      tag: 'Sistema',
      summary:
        'Podrás jugar el modpack principal en Forge 1.12.2 (CatServer) y cambiar a futuras versiones 1.20.1 / 1.21+ desde la barra lateral sin perder tus mundos.'
    }
  ],
  profiles: [
    {
      id: 'ninjas-rise-1.12.2',
      name: "Ninja's Rise",
      subtitle: 'Modpack Oficial · Forge 1.12.2',
      description:
        'El modpack oficial del servidor Ninja\'s Rise sobre Minecraft 1.12.2 (Forge + CatServer). Incluye descarga automática de Java 8, mods y configuraciones sincronizadas.',
      version: '1.0.0-dev',
      minecraftVersion: '1.12.2',
      loader: {
        type: 'forge',
        version: '14.23.5.2860'
      },
      javaVersion: 8,
      recommendedRamMb: 4096,
      server: {
        host: '',
        port: 25565,
        autoConnect: true
      },
      tags: ['1.12.2', 'Forge', 'CatServer', 'Java 8'],
      managedDirs: ['mods'],
      files: [],
      status: 'development'
    }
  ]
}
