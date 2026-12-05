import { createWriteStream, existsSync, mkdirSync, readdirSync, rmSync, chmodSync } from 'fs'
import { join } from 'path'
import { execFile } from 'child_process'
import { promisify } from 'util'
import extract from 'extract-zip'

const execFileAsync = promisify(execFile)

function getAdoptiumOs(): string {
  if (process.platform === 'win32') return 'windows'
  if (process.platform === 'darwin') return 'mac'
  return 'linux'
}

function getAdoptiumArch(): string {
  if (process.arch === 'arm64') return 'aarch64'
  if (process.arch === 'ia32') return 'x32'
  return 'x64'
}

function findJavaBinary(runtimeDir: string): string | null {
  if (!existsSync(runtimeDir)) return null
  const binaryName = process.platform === 'win32' ? 'java.exe' : 'java'

  const walk = (dir: string, depth: number): string | null => {
    if (depth > 4) return null
    const entries = readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = join(dir, entry.name)
      if (entry.isFile() && entry.name === binaryName && dir.endsWith('bin')) {
        return fullPath
      }
      if (entry.isDirectory()) {
        const found = walk(fullPath, depth + 1)
        if (found) return found
      }
    }
    return null
  }

  return walk(runtimeDir, 0)
}

export async function ensureJavaRuntime(
  javaVersion: 8 | 17 | 21,
  dataDir: string,
  onProgress: (message: string, percent: number) => void
): Promise<string> {
  const runtimeDir = join(dataDir, 'runtimes', `java-${javaVersion}`)
  const existing = findJavaBinary(runtimeDir)
  if (existing) {
    onProgress(`Java ${javaVersion} listo`, 100)
    return existing
  }

  mkdirSync(runtimeDir, { recursive: true })
  const osName = getAdoptiumOs()
  const arch = getAdoptiumArch()
  const isWindows = process.platform === 'win32'
  const archiveExt = isWindows ? 'zip' : 'tar.gz'
  const archivePath = join(runtimeDir, `temurin-${javaVersion}.${archiveExt}`)

  const url = `https://api.adoptium.net/v3/binary/latest/${javaVersion}/ga/${osName}/${arch}/jre/hotspot/normal/eclipse`
  onProgress(`Descargando Java ${javaVersion} (Eclipse Temurin)...`, 5)

  const response = await fetch(url, { redirect: 'follow' })
  if (!response.ok || !response.body) {
    throw new Error(`No se pudo descargar Java ${javaVersion} (HTTP ${response.status}).`)
  }

  const totalBytes = Number(response.headers.get('content-length') || '0')
  let downloaded = 0
  const fileStream = createWriteStream(archivePath)
  const reader = response.body.getReader()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (value) {
      downloaded += value.byteLength
      fileStream.write(Buffer.from(value))
      if (totalBytes > 0) {
        const pct = Math.min(80, Math.round((downloaded / totalBytes) * 80))
        onProgress(
          `Descargando Java ${javaVersion}... ${(downloaded / 1024 / 1024).toFixed(1)} MB`,
          pct
        )
      }
    }
  }

  await new Promise<void>((resolve, reject) => {
    fileStream.on('finish', () => resolve())
    fileStream.on('error', reject)
    fileStream.end()
  })

  onProgress(`Extrayendo Java ${javaVersion}...`, 85)
  if (isWindows) {
    await extract(archivePath, { dir: runtimeDir })
  } else {
    await execFileAsync('tar', ['-xzf', archivePath, '-C', runtimeDir])
  }

  rmSync(archivePath, { force: true })

  const binary = findJavaBinary(runtimeDir)
  if (!binary) {
    throw new Error(`No se encontró el ejecutable de Java ${javaVersion} tras extraer.`)
  }

  if (!isWindows) {
    chmodSync(binary, 0o755)
  }

  onProgress(`Java ${javaVersion} instalado correctamente`, 100)
  return binary
}
