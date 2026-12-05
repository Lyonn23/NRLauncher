export const LAUNCHER_CONFIG = {
  appName: 'NRLauncher',
  brandName: "Ninja's Rise",
  /**
   * Remote manifest hosted in the mods repository.
   * When you push manifest.json to Ninja-s-Rise-Proyect (or move to Cloudflare R2 / your hosting),
   * NRLauncher will automatically pick up all modpack updates from here.
   */
  defaultManifestUrl:
    'https://raw.githubusercontent.com/imarriaga20/Ninja-s-Rise-Proyect/main/manifest.json',
  modsRepoUrl: 'https://github.com/imarriaga20/Ninja-s-Rise-Proyect',
  defaultDataFolderName: '.nrlauncher'
} as const
