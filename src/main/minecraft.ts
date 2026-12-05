import { existsSync, mkdirSync } from 'fs'
import { join } from 'path'
import { ChildProcess } from 'child_process'
import { launch, Version } from '@xmcl/core'
import {
  getVersionList,
  install,
  installDependencies,
  installForge,
  installFabric,
  getFabricLoaderArtifact
} from '@xmcl/installer'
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
  const minecraftRoot = join(dataDir, 'minecraft')
  const instanceDir = join(dataDir, 'instances', profile.id)

  mkdirSync(minecraftRoot, { recursive: true })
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

  // 4. Install Minecraft base version if missing
  onProgress({
    stage: 'minecraft',
    message: `Verificando Minecraft ${profile.minecraftVersion}...`,
    percent: 25
  })
  const versionList = await getVersionList()
  const mcMeta = versionList.versions.find((v) => v.id === profile.minecraftVersion)
  if (!mcMeta) {
    throw new Error(`No se encontró Minecraft ${profile.minecraftVersion} en el manifiesto de Mojang.`)
  }

  await install(mcMeta, minecraftRoot)
  onLog('info', `Minecraft ${profile.minecraftVersion} verificado.`)

  // 5. Install Mod Loader (Forge / Fabric / Vanilla)
  let launchVersionId = profile.minecraftVersion

  if (profile.loader.type === 'forge') {
    onProgress({
      stage: 'loader',
      message: `Verificando Forge ${profile.loader.version}...`,
      percent: 55
    })
    launchVersionId = await installForge(
      {
        mcversion: profile.minecraftVersion,
        version: profile.loader.version
      },
      minecraftRoot,
      { java: javaPath }
    )
    const resolved = await Version.parse(minecraftRoot, launchVersionId)
    await installDependencies(resolved)
    onLog('info', `Forge listo: ${launchVersionId}`)
  } else if (profile.loader.type === 'fabric') {
    onProgress({
      stage: 'loader',
      message: `Verificando Fabric ${profile.loader.version}...`,
      percent: 55
    })
    const artifact = await getFabricLoaderArtifact(profile.minecraftVersion, profile.loader.version)
    launchVersionId = await installFabric(artifact, minecraftRoot)
    const resolved = await Version.parse(minecraftRoot, launchVersionId)
    await installDependencies(resolved)
    onLog('info', `Fabric listo: ${launchVersionId}`)
  }

  // 6. Build extra arguments (JVM + Auto-connect)
  const extraJVMArgs = settings.jvmArgs
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean)

  const extraMCArgs: string[] = []
  if (settings.autoConnect && profile.server?.host) {
    const port = profile.server.port ?? 25565
    if (isModernQuickPlayVersion(profile.minecraftVersion)) {
      extraMCArgs.push('--quickPlayMultiplayer', `${profile.server.host}:${port}`)
    } else {
      extraMCArgs.push('--server', profile.server.host, '--port', String(port))
    }
  }

  // 7. Launch Minecraft!
  onProgress({
    stage: 'launching',
    message: `Iniciando ${profile.name}...`,
    percent: 92
  })
  onLog('info', `Lanzando ${launchVersionId} en ${instanceDir} con ${settings.maxRamMb} MB RAM`)

  const proc = await launch({
    gamePath: instanceDir,
    resourcePath: minecraftRoot,
    javaPath,
    version: launchVersionId,
    minMemory: settings.minRamMb,
    maxMemory: settings.maxRamMb,
    resolution: {
      width: settings.width,
      height: settings.height,
      fullscreen: settings.fullscreen
    },
    accessToken: activeAccount.accessToken || '0',
    gameProfile: {
      id: activeAccount.uuid.replace(/-/g, ''),
      name: activeAccount.username
    },
    extraJVMArgs,
    extraMCArgs
  })

  activeGameProcess = proc

  onProgress({
    stage: 'running',
    message: `${profile.name} está en ejecución`,
    percent: 100
  })

  proc.stdout?.on('data', (chunk: Buffer) => {
    const lines = chunk.toString('utf-8').split(/\r?\n/).filter(Boolean)
    for (const line of lines) {
      onLog('game', line)
    }
  })

  proc.stderr?.on('data', (chunk: Buffer) => {
    const lines = chunk.toString('utf-8').split(/\r?\n/).filter(Boolean)
    for (const line of lines) {
      onLog('error', line)
    }
  })

  proc.on('exit', (code) => {
    activeGameProcess = null
    onLog(code === 0 ? 'info' : 'warn', `Minecraft finalizó con código ${code ?? 'desconocido'}.`)
    onGameExit(code)
  })
}
