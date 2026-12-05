import crypto from 'crypto'
import { Auth } from 'msmc'
import { Account } from '@shared/types'

/**
 * Generates the standard Minecraft offline UUID (UUID v3 from "OfflinePlayer:<name>").
 * Compatible with CatServer / Spigot / Forge offline-mode servers.
 */
export function generateOfflineUuid(username: string): string {
  const hash = crypto.createHash('md5').update(`OfflinePlayer:${username}`, 'utf8').digest()
  hash[6] = (hash[6] & 0x0f) | 0x30
  hash[8] = (hash[8] & 0x3f) | 0x80
  const hex = hash.toString('hex')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

export function createOfflineAccount(rawUsername: string): Account {
  const username = rawUsername.trim()
  if (!/^[a-zA-Z0-9_]{3,16}$/.test(username)) {
    throw new Error('El nombre debe tener entre 3 y 16 caracteres (letras, números o guion bajo).')
  }
  const uuid = generateOfflineUuid(username)
  return {
    id: `offline:${uuid}`,
    type: 'offline',
    username,
    uuid
  }
}

export async function loginWithMicrosoft(): Promise<Account> {
  const authManager = new Auth('select_account')
  const xboxManager = await authManager.launch('electron')
  const token = await xboxManager.getMinecraft()

  if (!token.profile) {
    throw new Error('Esta cuenta de Microsoft no tiene un perfil de Minecraft Java Edition.')
  }

  return {
    id: `microsoft:${token.profile.id}`,
    type: 'microsoft',
    username: token.profile.name,
    uuid: token.profile.id,
    accessToken: token.mcToken,
    refreshToken: xboxManager.msToken?.refresh_token,
    expiresAt: Date.now() + 1000 * 60 * 60 * 12
  }
}

export async function refreshMicrosoftAccount(account: Account): Promise<Account> {
  if (account.type !== 'microsoft' || !account.refreshToken) {
    return account
  }
  if (account.expiresAt && account.expiresAt > Date.now() + 1000 * 60 * 10) {
    return account
  }
  const authManager = new Auth('select_account')
  const xboxManager = await authManager.refresh(account.refreshToken)
  const token = await xboxManager.getMinecraft()
  if (!token.profile) {
    throw new Error('No se pudo renovar la sesión de Microsoft. Vuelve a iniciar sesión.')
  }
  return {
    ...account,
    username: token.profile.name,
    uuid: token.profile.id,
    accessToken: token.mcToken,
    refreshToken: xboxManager.msToken?.refresh_token ?? account.refreshToken,
    expiresAt: Date.now() + 1000 * 60 * 60 * 12
  }
}
