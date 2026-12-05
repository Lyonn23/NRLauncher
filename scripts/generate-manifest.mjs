#!/usr/bin/env node
/**
 * Generador automático de manifest.json para Ninja's Rise (NRLauncher)
 *
 * Uso:
 *   node generate-manifest.mjs --dir /ruta/a/Ninja-s-Rise-Proyect \
 *     --base-url https://raw.githubusercontent.com/imarriaga20/Ninja-s-Rise-Proyect/main \
 *     --out /ruta/a/Ninja-s-Rise-Proyect/manifest.json
 *
 * Escanea las carpetas `mods`, `config`, `scripts`, `resourcepacks`, `shaderpacks`
 * (si existen) y calcula el SHA-256 y tamaño de cada archivo.
 */

import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

function parseArgs(argv) {
  const args = {}
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2)
      args[key] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true'
    }
  }
  return args
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256')
  hash.update(fs.readFileSync(filePath))
  return hash.digest('hex')
}

function walkDir(rootDir, currentDir, results = []) {
  if (!fs.existsSync(currentDir)) return results
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const fullPath = path.join(currentDir, entry.name)
    if (entry.isDirectory()) {
      walkDir(rootDir, fullPath, results)
    } else if (entry.isFile()) {
      const rel = path.relative(rootDir, fullPath).split(path.sep).join('/')
      results.push({ fullPath, rel })
    }
  }
  return results
}

const args = parseArgs(process.argv)
const sourceDir = path.resolve(args.dir || process.cwd())
const baseUrl = (
  args['base-url'] || 'https://raw.githubusercontent.com/imarriaga20/Ninja-s-Rise-Proyect/main'
).replace(/\/+$/, '')
const outPath = path.resolve(args.out || path.join(sourceDir, 'manifest.json'))
const packVersion = args.version || '1.0.0'
const serverHost = args.host || ''
const serverPort = Number(args.port || 25565)

const includeFolders = ['mods', 'config', 'scripts', 'resourcepacks', 'shaderpacks']
const files = []

for (const folder of includeFolders) {
  const folderPath = path.join(sourceDir, folder)
  const found = walkDir(sourceDir, folderPath)
  for (const item of found) {
    const stat = fs.statSync(item.fullPath)
    const encodedPath = item.rel
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/')
    files.push({
      path: item.rel,
      url: `${baseUrl}/${encodedPath}`,
      sha256: sha256File(item.fullPath),
      size: stat.size,
      required: true
    })
  }
}

const manifest = {
  manifestVersion: 1,
  updatedAt: new Date().toISOString(),
  links: {
    website: 'https://ninjasrise.com',
    discord: 'https://discord.com/invite/btfUdFeqmn',
    store: 'https://ninjariseshop.tip4serv.com'
  },
  news: [
    {
      id: `release-${packVersion}`,
      title: `Ninja's Rise v${packVersion}`,
      date: new Date().toLocaleDateString('es-ES', { month: 'short', year: 'numeric' }),
      tag: 'Actualización',
      summary: `Modpack sincronizado con ${files.length} archivos listos para jugar en Forge 1.12.2.`
    }
  ],
  profiles: [
    {
      id: 'ninjas-rise-1.12.2',
      name: "Ninja's Rise",
      subtitle: 'Modpack Oficial · Forge 1.12.2',
      description:
        "Modpack oficial del servidor Ninja's Rise (Forge 1.12.2 + CatServer). Los mods se actualizan automáticamente al iniciar.",
      version: packVersion,
      minecraftVersion: '1.12.2',
      loader: {
        type: 'forge',
        version: '14.23.5.2860'
      },
      javaVersion: 8,
      recommendedRamMb: 4096,
      server: {
        host: serverHost,
        port: serverPort,
        autoConnect: Boolean(serverHost)
      },
      tags: ['1.12.2', 'Forge', 'CatServer', 'Java 8'],
      managedDirs: ['mods'],
      files,
      status: serverHost ? 'active' : 'development'
    }
  ]
}

fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2), 'utf-8')
console.log(`manifest.json generado en ${outPath} con ${files.length} archivos.`)
