import { create } from 'zustand'
import { version as currentVersion } from '../../package.json'
import { useUIStore } from '../store/uiStore'

export { currentVersion }

const SEEN_KEY = 'visapp.gezieneVersie'
const HIDE_KEY = 'visapp.wijzigingenNietTonen'

/** true als versie a nieuwer is dan b (semver, alleen cijfers). */
export function isNewerVersion(a: string, b: string): boolean {
  const pa = a.split('.').map(n => parseInt(n, 10) || 0)
  const pb = b.split('.').map(n => parseInt(n, 10) || 0)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0)
    if (d !== 0) return d > 0
  }
  return false
}

interface AppUpdateState {
  onlineVersion: string | null
  updateAvailable: boolean
  changesOpen: boolean
  message: string | null
  openChanges: () => void
  closeChanges: (hideAuto?: boolean) => void
}

export const useAppUpdateStore = create<AppUpdateState>()((set) => ({
  onlineVersion: null,
  updateAvailable: false,
  changesOpen: false,
  message: null,
  openChanges: () => set({ changesOpen: true }),
  closeChanges: (hideAuto) => {
    try {
      localStorage.setItem(SEEN_KEY, currentVersion)
      if (hideAuto) localStorage.setItem(HIDE_KEY, '1')
    } catch { /* opslag vol of uit: niets aan de hand */ }
    set({ changesOpen: false })
  },
}))

/** Na een update één keer de wijzigingen tonen; bij de eerste keer openen niet. */
export function showChangesAfterUpdate() {
  try {
    const seen = localStorage.getItem(SEEN_KEY)
    if (!seen) { localStorage.setItem(SEEN_KEY, currentVersion); return }
    if (seen !== currentVersion && isNewerVersion(currentVersion, seen) && localStorage.getItem(HIDE_KEY) !== '1') {
      useAppUpdateStore.setState({ changesOpen: true })
    } else if (seen !== currentVersion) {
      localStorage.setItem(SEEN_KEY, currentVersion)
    }
  } catch { /* geen opslag: niets tonen */ }
}

async function checkOnlineVersion() {
  if (document.visibilityState !== 'visible' || !navigator.onLine) return
  try {
    const url = new URL('version.json', new URL(import.meta.env.BASE_URL, window.location.origin))
    url.searchParams.set('t', String(Date.now()))
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) return
    const { version } = await res.json()
    if (typeof version === 'string' && isNewerVersion(version, currentVersion)) {
      useAppUpdateStore.setState({ onlineVersion: version, updateAvailable: true })
    }
  } catch { /* offline: volgende keer opnieuw */ }
}

let started = false
/** Kijkt bij openen, bij terugkomen in de app en elk halfuur. Herlaadt nooit vanzelf. */
export function initializeAppUpdates() {
  if (started) return
  started = true
  void checkOnlineVersion()
  document.addEventListener('visibilitychange', () => void checkOnlineVersion())
  window.setInterval(() => void checkOnlineVersion(), 30 * 60 * 1000)
}

/** Alleen op verzoek: nooit midden in invoer. Gegevens (localStorage, IndexedDB, inlog) blijven staan. */
export function applyUpdate(): boolean {
  const ui = useUIStore.getState()
  if (ui.catchFormOpen || ui.spotFormOpen) {
    useAppUpdateStore.setState({ message: 'Sla je vangst of stek eerst op, dan kun je bijwerken.' })
    return false
  }
  const url = new URL(window.location.href)
  url.searchParams.set('v', useAppUpdateStore.getState().onlineVersion || String(Date.now()))
  window.location.replace(url.href)
  return true
}
