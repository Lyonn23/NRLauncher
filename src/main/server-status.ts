import { status } from 'minecraft-server-util'
import { ServerStatus } from '@shared/types'

export async function queryServerStatus(host?: string, port = 25565): Promise<ServerStatus> {
  if (!host || host.trim().length === 0) {
    return {
      state: 'development',
      motd: 'Servidor en fase de desarrollo'
    }
  }

  try {
    const res = await status(host.trim(), port, { timeout: 5000 })
    return {
      state: 'online',
      host: host.trim(),
      playersOnline: res.players.online,
      playersMax: res.players.max,
      latencyMs: res.roundTripLatency,
      motd: res.motd.clean,
      version: res.version.name
    }
  } catch {
    return {
      state: 'offline',
      host: host.trim(),
      motd: 'Servidor desconectado o en mantenimiento'
    }
  }
}
