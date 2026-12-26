import crypto from 'crypto'
import {
  createReadStream,
  createWriteStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync
} from 'fs'
import { dirname, join, normalize, relative } from 'path'
import { DEFAULT_MANIFEST } from '@shared/default-manifest'
import { LauncherManifest, ManifestFile, ModpackProfile } from '@shared/types'

async function hashFileSha256(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256')
    const stream = createReadStream(filePath)
    stream.on('data', (chunk) => hash.update(chunk))
    stream.on('end', () => resolve(hash.digest('hex')))
    stream.on('error', reject)
  })
}

function withCacheBust(url: string): string {
  try {
    const parsed = new URL(url)
    parsed.searchParams.set('_nr', String(Date.now()))
    return parsed.toString()
  } catch {
    return url
  }
}

async function downloadFile(url: string, destination: string): Promise<void> {
  mkdirSync(dirname(destination), { recursive: true })
  const tmpPath = `${destination}.nrpart`
  const response = await fetch(withCacheBust(url), {
    redirect: 'follow',
    cache: 'no-store',
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      Pragma: 'no-cache'
    }
  })
  if (!response.ok || !response.body) {
    throw new Error(`Error descargando ${url} (HTTP ${response.status})`)
  }
  const writer = createWriteStream(tmpPath)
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
  renameSync(tmpPath, destination)
}

function listFilesRecursive(dir: string): string[] {
  if (!existsSync(dir)) return []
  const result: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      result.push(...listFilesRecursive(full))
    } else if (entry.isFile()) {
      result.push(full)
    }
  }
  return result
}

export async function fetchManifest(
  manifestUrl: string,
  dataDir: string
): Promise<{ manifest: LauncherManifest; source: 'remote' | 'local' | 'fallback' }> {
  // 1. Try remote URL (bypassing GitHub/Fastly CDN cache for real-time updates)
  if (manifestUrl && /^https?:\/\//i.test(manifestUrl)) {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 10000)
      const res = await fetch(withCacheBust(manifestUrl), {
        signal: controller.signal,
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache'
        }
      })
      clearTimeout(timer)
      if (res.ok) {
        const parsed = (await res.json()) as LauncherManifest
        if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
          return { manifest: parsed, source: 'remote' }
        }
      }
    } catch {
      // Fall through to local/default manifest
    }
  }

  // 2. Try local manifest file (either custom path or <dataDir>/manifest.json)
  const localCandidate =
    manifestUrl && !/^https?:\/\//i.test(manifestUrl)
      ? manifestUrl
      : join(dataDir, 'manifest.json')
  if (existsSync(localCandidate)) {
    try {
      const parsed = JSON.parse(readFileSync(localCandidate, 'utf-8')) as LauncherManifest
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        return { manifest: parsed, source: 'local' }
      }
    } catch {
      // Ignore malformed local file
    }
  }

  // 3. Built-in fallback manifest
  return { manifest: DEFAULT_MANIFEST, source: 'fallback' }
}

export async function syncProfileFiles(
  profile: ModpackProfile,
  instanceDir: string,
  onProgress: (message: string, percent: number, detail?: string) => void
): Promise<{ downloaded: number; removed: number }> {
  mkdirSync(instanceDir, { recursive: true })

  if (!profile.files || profile.files.length === 0) {
    onProgress('Sin archivos remotos pendientes por sincronizar', 100)
    return { downloaded: 0, removed: 0 }
  }

  onProgress('Verificando archivos del modpack...', 5)

  const expectedPaths = new Set<string>()
  const toDownload: ManifestFile[] = []

  for (let i = 0; i < profile.files.length; i++) {
    const item = profile.files[i]
    const relNorm = normalize(item.path).replace(/^(\.\.(\/|\\|$))+/, '')
    const absPath = join(instanceDir, relNorm)
    expectedPaths.add(absPath.toLowerCase())

    const fileExists = existsSync(absPath)
    let needsDownload = !fileExists
    if (fileExists && item.onlyIfMissing) {
      needsDownload = false
    } else if (!needsDownload && item.sha256) {
      const currentHash = await hashFileSha256(absPath)
      needsDownload = currentHash.toLowerCase() !== item.sha256.toLowerCase()
    }
    if (needsDownload) {
      toDownload.push({ ...item, path: relNorm })
    }
  }

  // Remove obsolete files in managed directories (e.g. mods/)
  let removed = 0
  for (const managedDir of profile.managedDirs || ['mods']) {
    const absManaged = join(instanceDir, managedDir)
    const existingFiles = listFilesRecursive(absManaged)
    for (const filePath of existingFiles) {
      if (!expectedPaths.has(filePath.toLowerCase())) {
        rmSync(filePath, { force: true })
        removed++
      }
    }
  }

  // Download updated/missing files with bounded concurrency
  let completed = 0
  const total = toDownload.length
  const concurrency = 5

  const queue = [...toDownload]
  const worker = async (): Promise<void> => {
    while (queue.length > 0) {
      const item = queue.shift()
      if (!item) break
      const absPath = join(instanceDir, item.path)
      const relLabel = relative(instanceDir, absPath)
      onProgress(
        `Sincronizando mods (${completed + 1}/${total})...`,
        15 + Math.round((completed / Math.max(1, total)) * 80),
        relLabel
      )
      let attempts = 0
      while (attempts < 3) {
        attempts++
        await downloadFile(item.url, absPath)
        if (!item.sha256) break
        const downloadedHash = await hashFileSha256(absPath)
        if (downloadedHash.toLowerCase() === item.sha256.toLowerCase()) break
        rmSync(absPath, { force: true })
        if (attempts >= 3) {
          throw new Error(`El hash SHA-256 no coincide para ${item.path}`)
        }
        await new Promise((r) => setTimeout(r, 800))
      }
      completed++
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, total) }, () => worker()))

  onProgress(
    total > 0 ? `Modpack sincronizado (${total} actualizados)` : 'Modpack al día',
    100
  )

  return { downloaded: total, removed }
}
