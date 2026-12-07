export const LAUNCHER_CONFIG = {
  appName: 'NRLauncher',
  brandName: "Ninja's Rise",
  /**
   * Remote manifest hosted in the mods repository.
   * When you push manifest.json to Ninja-s-Rise-Proyect (or move to Cloudflare R2 / your hosting),
   * NRLauncher will automatically pick up all modpack updates from here.
   */
  defaultManifestUrl:
    'https://raw.githubusercontent.com/Lyonn23/NRModpack-Client/main/manifest.json',
  modsRepoUrl: 'https://github.com/Lyonn23/NRModpack-Client',
  defaultDataFolderName: '.nrlauncher',
  /**
   * Discord Developer Portal Application ID for Rich Presence ("Jugando a Ninja's Rise").
   * Create an app at https://discord.com/developers/applications and paste its Application ID here.
   */
  discordClientId: '1557877419564863549',
  discordLinks: {
    invite: 'https://discord.com/invite/btfUdFeqmn',
    website: 'https://ninjasrise.com'
  }
} as const
