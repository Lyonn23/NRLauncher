import { createWriteStream, existsSync, mkdirSync, writeFileSync } from 'fs'
import { join } from 'path'
import { ChildProcess } from 'child_process'
import { Client, ILauncherOptions } from 'minecraft-launcher-core'
import { Account, LaunchProgress, LauncherSettings, ModpackProfile } from '@shared/types'
import { ensureJavaRuntime } from './java'
import { syncProfileFiles } from './manifest'
import { refreshMicrosoftAccount } from './auth'
import { getStore } from './store'

let activeGameProcess: ChildProcess | null = null

export function isGameRunning(): boolean {
  return activeGameProcess !== null && !activeGameProcess.killed
}

export function killActiveGame(): boolean {
  if (activeGameProcess && !activeGameProcess.killed) {
    activeGameProcess.kill()
    activeGameProcess = null
    return true
  }
  return false
}

function isModernQuickPlayVersion(mcVersion: string): boolean {
  const parts = mcVersion.split('.').map((n) => parseInt(n, 10))
  const minor = parts[1] ?? 0
  return minor >= 20
}

async function downloadBinary(url: string, dest: string): Promise<void> {
  const response = await fetch(url, { redirect: 'follow' })
  if (!response.ok || !response.body) {
    throw new Error(`No se pudo descargar ${url} (HTTP ${response.status})`)
  }
  const writer = createWriteStream(dest)
  const reader = response.body.getReader()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (value) writer.write(Buffer.from(value))
  }
  await new Promise<void>((resolve, reject) => {
    writer.on('finish', () => resolve())
    writer.on('error', reject)
    writer.end()
  })
}

async function ensureForgeArtifact(
  mcVersion: string,
  forgeVersion: string,
  dataDir: string
): Promise<string> {
  const loadersDir = join(dataDir, 'loaders')
  mkdirSync(loadersDir, { recursive: true })
  const minor = parseInt(mcVersion.split('.')[1] ?? '0', 10)
  const buildNum = parseInt(forgeVersion.split('.').pop() ?? '0', 10)
  // MCLC expects -installer.jar (contains version.json & install_profile.json) for Forge 1.12.2 (2851+) and 1.13+
  const useUniversal = minor < 12 || (mcVersion === '1.12.2' && buildNum > 0 && buildNum <= 2847)
  const artifactType = useUniversal ? 'universal' : 'installer'
  const fileName = `forge-${mcVersion}-${forgeVersion}-${artifactType}.jar`
  const targetPath = join(loadersDir, fileName)

  if (existsSync(targetPath)) return targetPath

  const mavenCoord = `${mcVersion}-${forgeVersion}`
  const urls = [
    `https://maven.minecraftforge.net/net/minecraftforge/forge/${mavenCoord}/${fileName}`,
    `https://maven.minecraftforge.net/net/minecraftforge/forge/${mavenCoord}-${mcVersion}/${fileName}`
  ]

  let lastError: unknown = null
  for (const url of urls) {
    try {
      await downloadBinary(url, targetPath)
      return targetPath
    } catch (err) {
      lastError = err
    }
  }
  throw new Error(
    `No se pudo descargar Forge ${mcVersion}-${forgeVersion}: ${lastError instanceof Error ? lastError.message : String(lastError)}`
  )
}

async function ensureFabricProfile(
  mcVersion: string,
  fabricVersion: string,
  instanceDir: string
): Promise<string> {
  const customId = `fabric-loader-${fabricVersion}-${mcVersion}`
  const versionDir = join(instanceDir, 'versions', customId)
  const jsonPath = join(versionDir, `${customId}.json`)
  if (existsSync(jsonPath)) return customId

  mkdirSync(versionDir, { recursive: true })
  const url = `https://meta.fabricmc.net/v2/versions/loader/${mcVersion}/${fabricVersion}/profile/json`
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`No se pudo obtener el perfil de Fabric ${fabricVersion} (HTTP ${res.status})`)
  }
  const jsonText = await res.text()
  writeFileSync(jsonPath, jsonText, 'utf-8')
  return customId
}

export interface LaunchCallbacks {
  onProgress: (progress: LaunchProgress) => void
  onLog: (level: 'info' | 'warn' | 'error' | 'game', message: string) => void
  onGameExit: (code: number | null) => void
}

export async function launchProfile(
  profile: ModpackProfile,
  account: Account,
  settings: LauncherSettings,
  callbacks: LaunchCallbacks
): Promise<void> {
  if (isGameRunning()) {
    throw new Error('Ya hay una instancia de Minecraft ejecutándose.')
  }

  const { onProgress, onLog, onGameExit } = callbacks
  const dataDir = settings.dataDir
  const instanceDir = join(dataDir, 'instances', profile.id)
  mkdirSync(instanceDir, { recursive: true })

  // 1. Refresh Microsoft token if needed
  let activeAccount = account
  if (activeAccount.type === 'microsoft') {
    onLog('info', `Verificando sesión de Microsoft para ${activeAccount.username}...`)
    activeAccount = await refreshMicrosoftAccount(activeAccount)
    getStore().upsertAccount(activeAccount)
  }

  // 2. Ensure Java Runtime (Java 8 for 1.12.2, 17/21 for newer versions)
  let javaPath = settings.customJavaPath.trim()
  if (!javaPath || !existsSync(javaPath)) {
    onProgress({
      stage: 'java',
      message: `Comprobando Java ${profile.javaVersion}...`,
      percent: 5
    })
    javaPath = await ensureJavaRuntime(profile.javaVersion, dataDir, (message, percent) => {
      onProgress({ stage: 'java', message, percent })
    })
  }
  onLog('info', `Usando Java: ${javaPath}`)

  // 3. Sync Modpack files (mods, configs, resourcepacks)
  onProgress({
    stage: 'sync',
    message: `Sincronizando ${profile.name}...`,
    percent: 10
  })
  const syncResult = await syncProfileFiles(profile, instanceDir, (message, percent, detail) => {
    onProgress({ stage: 'sync', message, percent, detail })
  })
  onLog(
    'info',
    `Sincronización completada: ${syncResult.downloaded} descargados, ${syncResult.removed} eliminados.`
  )

  // 4. Prepare Mod Loader (Forge / Fabric / Vanilla)
  let forgePath: string | undefined
  let customVersion: string | undefined

  if (profile.loader.type === 'forge') {
    onProgress({
      stage: 'loader',
      message: `Preparando Forge ${profile.loader.version}...`,
      percent: 45
    })
    forgePath = await ensureForgeArtifact(profile.minecraftVersion, profile.loader.version, dataDir)
    onLog('info', `Forge listo: ${forgePath}`)
  } else if (profile.loader.type === 'fabric') {
    onProgress({
      stage: 'loader',
      message: `Preparando Fabric ${profile.loader.version}...`,
      percent: 45
    })
    customVersion = await ensureFabricProfile(
      profile.minecraftVersion,
      profile.loader.version,
      instanceDir
    )
    onLog('info', `Fabric listo: ${customVersion}`)
  }

  // 5. Build MCLC launch options
  const customArgs = settings.jvmArgs
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean)

  const options: ILauncherOptions = {
    authorization: {
      access_token: activeAccount.accessToken || '0',
      client_token: activeAccount.uuid,
      uuid: activeAccount.uuid.replace(/-/g, ''),
      name: activeAccount.username,
      user_properties: {},
      meta: {
        type: activeAccount.type === 'microsoft' ? 'msa' : 'mojang',
        demo: false
      }
    },
    root: instanceDir,
    javaPath,
    version: {
      number: profile.minecraftVersion,
      type: 'release',
      ...(customVersion ? { custom: customVersion } : {})
    },
    ...(forgePath ? { forge: forgePath } : {}),
    memory: {
      min: `${settings.minRamMb}M`,
      max: `${settings.maxRamMb}M`
    },
    window: {
      width: settings.width,
      height: settings.height,
      fullscreen: settings.fullscreen
    },
    overrides: {
      url: {
        mavenForge: 'https://maven.minecraftforge.net/'
      }
    },
    customArgs
  }

  if (settings.autoConnect && profile.server?.host) {
    const port = profile.server.port ?? 25565
    if (isModernQuickPlayVersion(profile.minecraftVersion)) {
      options.quickPlay = {
        type: 'multiplayer',
        identifier: `${profile.server.host}:${port}`
      }
    } else {
      options.customLaunchArgs = ['--server', profile.server.host, '--port', String(port)]
    }
  }

  // 6. Launch Minecraft
  const launcher = new Client()

  launcher.on('debug', (msg: string) => {
    onLog('info', msg)
  })

  launcher.on('data', (chunk: string) => {
    const lines = chunk.split(/\r?\n/).filter(Boolean)
    for (const line of lines) {
      onLog('game', line)
    }
  })

  launcher.on('progress', (e: { type: string; task: number; total: number }) => {
    const pct = e.total > 0 ? Math.min(95, Math.round((e.task / e.total) * 100)) : 50
    onProgress({
      stage: 'minecraft',
      message: `Descargando ${e.type} (${e.task}/${e.total})...`,
      percent: pct
    })
  })

  launcher.on('close', (code: number) => {
    activeGameProcess = null
    onLog(code === 0 ? 'info' : 'warn', `Minecraft finalizó con código ${code}.`)
    onGameExit(code)
  })

  onProgress({
    stage: 'launching',
    message: `Iniciando ${profile.name}...`,
    percent: 90
  })
  onLog('info', `Lanzando ${profile.name} (${profile.minecraftVersion}) con ${settings.maxRamMb} MB RAM`)

  const proc = await launcher.launch(options)
  if (!proc) {
    throw new Error('No se pudo iniciar el proceso de Minecraft.')
  }

  activeGameProcess = proc
  onProgress({
    stage: 'running',
    message: `${profile.name} está en ejecución`,
    percent: 100
  })
}
