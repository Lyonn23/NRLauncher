import net from 'net'
import crypto from 'crypto'
import { join } from 'path'
import { LAUNCHER_CONFIG } from '@shared/config'

const OP_HANDSHAKE = 0
const OP_FRAME = 1
const OP_CLOSE = 2
const OP_PING = 3
const OP_PONG = 4

export interface RichPresenceActivity {
  details: string
  state?: string
  startTimestamp?: number
  largeImageKey?: string
  largeImageText?: string
}

function getIpcPath(index: number): string {
  if (process.platform === 'win32') {
    return `\\\\?\\pipe\\discord-ipc-${index}`
  }
  const base =
    process.env.XDG_RUNTIME_DIR ||
    process.env.TMPDIR ||
    process.env.TMP ||
    process.env.TEMP ||
    '/tmp'
  return join(base, `discord-ipc-${index}`)
}

function encodePacket(opcode: number, payload: unknown): Buffer {
  const data = Buffer.from(JSON.stringify(payload), 'utf8')
  const header = Buffer.alloc(8)
  header.writeInt32LE(opcode, 0)
  header.writeInt32LE(data.length, 4)
  return Buffer.concat([header, data])
}

class DiscordPresenceManager {
  private socket: net.Socket | null = null
  private ready = false
  private connecting = false
  private reconnectTimer: NodeJS.Timeout | null = null
  private currentActivity: RichPresenceActivity | null = null
  private readBuffer = Buffer.alloc(0)
  private clientId: string

  constructor(clientId: string) {
    this.clientId = clientId.trim()
  }

  start(): void {
    if (!this.clientId) return
    this.connect()
    if (!this.reconnectTimer) {
      this.reconnectTimer = setInterval(() => {
        if (!this.ready && !this.connecting) {
          this.connect()
        }
      }, 15000)
    }
  }

  stop(): void {
    if (this.reconnectTimer) {
      clearInterval(this.reconnectTimer)
      this.reconnectTimer = null
    }
    this.cleanupSocket()
  }

  setActivity(activity: RichPresenceActivity): void {
    this.currentActivity = activity
    if (this.ready) {
      this.sendActivity(activity)
    }
  }

  private connect(pipeIndex = 0): void {
    if (!this.clientId || pipeIndex > 9) {
      this.connecting = false
      return
    }
    this.connecting = true
    const sock = net.createConnection(getIpcPath(pipeIndex))

    const onError = (): void => {
      sock.destroy()
      if (!this.ready && pipeIndex < 9) {
        this.connect(pipeIndex + 1)
      } else {
        this.connecting = false
      }
    }

    sock.once('error', onError)

    sock.once('connect', () => {
      sock.removeListener('error', onError)
      this.socket = sock
      this.readBuffer = Buffer.alloc(0)

      sock.on('data', (chunk) => this.handleData(chunk))
      sock.on('close', () => this.cleanupSocket())
      sock.on('error', () => this.cleanupSocket())

      sock.write(encodePacket(OP_HANDSHAKE, { v: 1, client_id: this.clientId }))
    })
  }

  private handleData(chunk: Buffer): void {
    this.readBuffer = Buffer.concat([this.readBuffer, chunk])

    while (this.readBuffer.length >= 8) {
      const opcode = this.readBuffer.readInt32LE(0)
      const length = this.readBuffer.readInt32LE(4)
      if (this.readBuffer.length < 8 + length) break

      const body = this.readBuffer.subarray(8, 8 + length).toString('utf8')
      this.readBuffer = this.readBuffer.subarray(8 + length)

      if (opcode === OP_PING && this.socket) {
        this.socket.write(encodePacket(OP_PONG, {}))
        continue
      }
      if (opcode === OP_CLOSE) {
        this.cleanupSocket()
        return
      }
      if (opcode === OP_FRAME) {
        try {
          const msg = JSON.parse(body) as { cmd?: string; evt?: string }
          if (msg.cmd === 'DISPATCH' && msg.evt === 'READY') {
            this.ready = true
            this.connecting = false
            if (this.currentActivity) {
              this.sendActivity(this.currentActivity)
            }
          }
        } catch {
          // Ignore malformed IPC frame
        }
      }
    }
  }

  private sendActivity(activity: RichPresenceActivity): void {
    if (!this.socket || !this.ready) return

    const buttons: { label: string; url: string }[] = []
    if (LAUNCHER_CONFIG.discordLinks.invite) {
      buttons.push({ label: 'Unirse al Discord', url: LAUNCHER_CONFIG.discordLinks.invite })
    }
    if (LAUNCHER_CONFIG.discordLinks.website) {
      buttons.push({ label: 'Página Web', url: LAUNCHER_CONFIG.discordLinks.website })
    }

    const payload = {
      cmd: 'SET_ACTIVITY',
      args: {
        pid: process.pid,
        activity: {
          details: activity.details,
          ...(activity.state ? { state: activity.state } : {}),
          ...(activity.startTimestamp
            ? { timestamps: { start: Math.floor(activity.startTimestamp / 1000) } }
            : {}),
          assets: {
            large_image: activity.largeImageKey || 'nr_logo',
            large_text: activity.largeImageText || "Ninja's Rise"
          },
          ...(buttons.length > 0 ? { buttons } : {})
        }
      },
      nonce: crypto.randomUUID()
    }

    try {
      this.socket.write(encodePacket(OP_FRAME, payload))
    } catch {
      this.cleanupSocket()
    }
  }

  private cleanupSocket(): void {
    this.ready = false
    this.connecting = false
    if (this.socket) {
      this.socket.destroy()
      this.socket = null
    }
    this.readBuffer = Buffer.alloc(0)
  }
}

let rpcInstance: DiscordPresenceManager | null = null

export function initDiscordPresence(): void {
  if (!LAUNCHER_CONFIG.discordClientId) return
  if (!rpcInstance) {
    rpcInstance = new DiscordPresenceManager(LAUNCHER_CONFIG.discordClientId)
  }
  rpcInstance.start()
  rpcInstance.setActivity({
    details: 'En NRLauncher',
    state: "Preparando Ninja's Rise",
    startTimestamp: Date.now()
  })
}

export function setDiscordActivity(activity: RichPresenceActivity): void {
  rpcInstance?.setActivity(activity)
}

export function stopDiscordPresence(): void {
  rpcInstance?.stop()
}
