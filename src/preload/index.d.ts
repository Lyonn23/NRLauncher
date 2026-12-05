import type { NRLauncherAPI } from './index'

declare global {
  interface Window {
    nrAPI: NRLauncherAPI
  }
}
