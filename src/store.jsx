import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

/** Initial UI state — the same shape as the original prototype's `S` object. */
const INITIAL = {
  side: false, mopen: false, online: true, notif: false, filters: true, dashTab: 'ins',
  adminSel: 3, clTab: 'cp', modal: null, toast: null, cps: {}, userSel: 1,
  partySel: 0, hdr: false, ovr: false, ovrVal: '', menu: null, fst: 'All',
  q: '', prTab: 'prog', prProj: 'B-SGR', sysTab: 'cat', appTab: 'pending',
  defTab: 'recent', insTab: 'recent', open: {},
}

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

  const value = useMemo(() => ({ S, set, toast, modal, setCp, openCp }), [S, set, toast, modal, setCp, openCp])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)
