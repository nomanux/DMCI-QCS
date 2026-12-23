import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

/** Initial UI state — the same shape as the original prototype's `S` object. */
const INITIAL = {
  devQ: [], syncing: false, lastSync: Date.now() - 2 * 60000,
  side: false, mopen: false, online: true, notif: false, filters: true, dashTab: 'ins',
  adminSel: 3, clTab: 'cp', modal: null, toast: null, cps: {}, userSel: 1,
  partySel: 0, hdr: false, ovr: false, ovrVal: '', menu: null, fst: 'All',
  q: '', prTab: 'prog', prProj: 'B-SGR', sysTab: 'cat', appTab: 'pending',
  defTab: 'recent', insTab: 'recent', open: {}, signed: {}, returned: {}, signing: null,
  focus: (() => { try { return localStorage.getItem('qcs.focus') || '' } catch { return '' } })(),
  homePanels: (() => { try { return JSON.parse(localStorage.getItem('qcs.homePanels') || 'null') } catch { return null } })(),
  dashFav: (() => { try { return JSON.parse(localStorage.getItem('qcs.dashFav') || '[]') } catch { return [] } })(),
  dashFilt: null, dashF: {}, dashAz: {}, dashTable: false, dashGroup: 'All',
  viewAs: (() => { try { return localStorage.getItem('qcs.viewAs') || 'admin' } catch { return 'admin' } })(),
}

/**
 * DEMO ONLY (not part of the FTQ360 clone): lets one browser show the app the way
 * different users see it. In FTQ360 this comes from who logs in and their access.
 * `projs` = projects this user has access to (null = all); `hide` = menu groups not shown.
 */
export const PERSONAS = {
  admin:     { name: 'Office Admin', ini: 'OA', role: 'Office Admin', dept: 'QMD', projs: null, hide: [] },
  inspector:  { name: 'Carla Mendoza', ini: 'CM', role: 'Quality Inspector', dept: 'QMD', projs: ['B-SGR', 'A-KLH'], hide: ['admin'], who: true },
  supervisor: { name: 'Dante Ramos', ini: 'DR', role: 'Inspector Supervisor', dept: 'QMD', projs: ['B-SGR', 'A-KLH'], hide: ['admin', 'start'], who: true },
  approver:   { name: 'Lorna Garcia', ini: 'LG', role: 'Quality Approver (Construction Manager)', dept: 'Construction', projs: ['B-SGR'], hide: ['admin', 'start'], who: true },
}
export const ADMIN_ROUTES = ['checklists', 'plans', 'projects', 'parties', 'users', 'settings', 'activity']

const Ctx = createContext(null)

/** Reads the hash route as `[page, arg]`, e.g. `#/inspection/QMD-3111220`. */
export function useRoute() {
  const read = () => (window.location.hash.replace(/^#\/?/, '') || 'login').split('/')
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onHash = () => setRoute(read())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}

export const go = h => { window.location.hash = '#/' + h }

export function StoreProvider({ children, initial }) {
  const [S, setS] = useState(initial ? { ...INITIAL, ...initial } : INITIAL)
  const toastTimer = useRef(null)

  /** `set({k: v})` or `set(prev => next)`. */
  const set = useCallback(patch => {
    setS(prev => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }))
  }, [])

  const toast = useCallback(msg => {
    set({ toast: msg })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => set({ toast: null }), 2400)
  }, [set])

  const modal = useCallback(m => set({ modal: m, menu: null }), [set])

  /** Sets a checkpoint's status, e.g. FTQ / OPN / signed. */
  const setCp = useCallback((id, v) => {
    setS(prev => ({ ...prev, cps: { ...prev.cps, [id]: v } }))
  }, [])

  /** Reveals the corrective-action fields on a checkpoint. */
  const openCp = useCallback(id => {
    setS(prev => ({ ...prev, open: { ...prev.open, [id]: 1 } }))
  }, [])

  useEffect(() => () => clearTimeout(toastTimer.current), [])
  useEffect(() => { try { localStorage.setItem('qcs.viewAs', S.viewAs) } catch { /* ignore */ } }, [S.viewAs])

  const value = useMemo(() => ({ S, set, toast, modal, setCp, openCp }), [S, set, toast, modal, setCp, openCp])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

/** The demo user currently shown (see PERSONAS). */
export function usePersona() {
  const { S } = useStore()
  return PERSONAS[S.viewAs] || PERSONAS.admin
}

/** Keeps only rows whose project the current demo user can access. */
export const byAccess = (rows, p) => (p.projs ? rows.filter(r => p.projs.includes(r.proj)) : rows)
