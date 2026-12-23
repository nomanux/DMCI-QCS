import { I } from '../icons.jsx'
import { pendingCount } from '../workflow.js'
import { DASHBOARDS, MENU_DASH } from '../pages/Dashboard.jsx'
import { go, hashFor, useStore, usePersona } from '../store.jsx'

/**
 * Top menu, grouped the same way as FTQ360's menu bar so users find things where
 * they expect them. Each item is [label, route, state patch, icon, count, submenu].
 */
export const MENU = [
  { id: 'start', t: 'Start New', items: [
    ['Create Inspection Request (IRF)', null, null, 'file', null, null, 'irf'],
    ['Start New Inspection', null, null, 'plus', null, null, 'irf'],
    ['List Recent Inspections', 'inspections', { insTab: 'recent' }, 'clip'],
  ] },
  { id: 'insp', t: 'Inspections', routes: ['inspections', 'inspection', 'requests', 'approvals'], items: [
    ['Inspection Requests', 'requests', null, 'file'],
    ['List Recent', 'inspections', { insTab: 'recent' }, 'clip'],
    ['List All', 'inspections', { insTab: 'all' }, 'list'],
    ['Project Progress', 'progress', { prTab: 'prog' }, 'trend'],
    ['Activity Dashboard', 'dashboard', { dashTab: 'ins', dashFilt: null }, 'chart'],
    ['Pending Approvals', 'approvals', null, 'sig', (S, p) => pendingCount(S, p)],
    ['Pending Approvals Dashboard', 'dashboard', { dashTab: 'appr', dashFilt: null }, 'chart'],
  ] },
  { id: 'def', t: 'Deficiencies', routes: ['deficiencies'], items: [
    ['List Recent', 'deficiencies', { defTab: 'recent' }, 'alert'],
    ['Open Only', 'deficiencies', { defTab: 'open' }, 'flag', () => '1.2k'],
    ['List All', 'deficiencies', { defTab: 'all' }, 'list'],
    ['Priority Dashboard', 'dashboard', { dashTab: 'priority', dashFilt: null }, 'chart'],
    ['Aging Dashboard', 'dashboard', { dashTab: 'aging', dashFilt: null }, 'clock'],
  ] },
  { id: 'itp', t: 'Project ITP', routes: ['progress'], items: [
    ['Project ITP Progress', 'progress', { prTab: 'itp' }, 'trend'],
    ['List Planned ITP Inspections', 'progress', { prTab: 'itp' }, 'list'],
    ['ITP Timeline', 'progress', { prTab: 'time' }, 'clock'],
    ['ITP Progress Dashboard', 'dashboard', { dashTab: 'itp', dashFilt: null }, 'chart'],
  ] },
  /* Dashboards: the user's favorites (set on View All Dashboards), else the default set. */
  { id: 'dash', t: 'Dashboards', routes: ['dashboard'], items: S => [
    ...((S.dashFav && S.dashFav.length ? S.dashFav : MENU_DASH).map(k => DASHBOARDS.find(d => d.k === k))
      .filter(Boolean).map(d => [d.t, 'dashboard', { dashTab: d.k, dashFilt: null }, 'chart'])),
    ['View All Dashboards', 'dashboard', { dashTab: 'explore' }, 'grid'],
  ] },
  { id: 'po', t: 'Print Outs', routes: ['reports'], items: [
    ['Run New', 'reports', null, 'print'],
    ['List Recent', 'reports', null, 'hist'],
  ] },
  { id: 'admin', t: 'System Admin', routes: ['checklists', 'plans', 'projects', 'parties', 'users', 'settings', 'activity'], items: [
    ['Checklist Setup', 'checklists', null, 'list'],
    ['Project Setup', 'projects', null, 'build'],
    ['Responsible Party Setup', 'parties', null, 'idc'],
    ['User Setup', 'users', null, 'users'],
    ['ITP Template Setup', 'plans', null, 'layers'],
    ['System Tables Setup', 'settings', { sysTab: 'cat' }, 'cog', null, [
      ['Category Setup', 'cat'], ['Reason Classifications', 'reason'], ['Correction Classifications', 'corr'],
      ['Checklist Statuses', 'status'], ['Notifications & Escalation', 'notif'], ['Custom Terms', 'terms'],
      ['Storage & Retention', 'storage'],
    ]],
    ['Activity Log', 'activity', null, 'hist'],
  ] },
  { id: 'help', t: 'Help', items: [
    ['User guide', null, null, 'file', null, null, null, 'Opening the QCS user guide'],
    ["What's new in QCS", null, null, 'flag', null, null, null, 'Release notes'],
    ['Contact IT support', null, null, 'msg', null, null, null, 'IT support ticket form'],
  ] },
]

/** Returns a click handler for a menu item: opens a modal, shows a toast, or navigates. */
export function useMenuAction() {
  const { set, modal, toast } = useStore()
  return (route, patch, modalId, msg) => () => {
    document.activeElement?.blur?.()
    set({ mopen: false, menu: null, ...(patch || {}) })
    if (modalId) return modal(modalId)
    if (msg) return toast(msg)
    if (route) go(route)
  }
}

/**
 * One menu row. Anything that navigates is a real `<a href="#/…">` so the browser
 * offers "Open link in new tab" on right-click and honours middle-click or
 * ctrl/cmd-click; a plain click just follows the hash, and the store picks the
 * item's state patch back out of the query string. Items that open a modal or a
 * toast have no destination, so they stay buttons.
 */
export function MenuLink({ it, act, children }) {
  const [, route, patch, , , , modalId, msg] = it
  const close = useMenuClose()
  if (!route || modalId || msg) {
    return <button className="ddi" onClick={act(route, patch, modalId, msg)}>{children}</button>
  }
  return <a className="ddi" href={hashFor(route, patch)} onClick={close}>{children}</a>
}

/** Closes the open dropdown without touching navigation — the href does that. */
function useMenuClose() {
  const { set } = useStore()
  return () => { document.activeElement?.blur?.(); set({ mopen: false, menu: null }) }
}

function Item({ it, act }) {
  const { S } = useStore()
  const p = usePersona()
  const [label, route, patch, ic, count, sub, modalId, msg] = it
  const c = count ? count(S, p) : null
  if (sub) {
    return (
      <div className="ddi has" tabIndex={0}>
        {I(ic, 'sm')}<span>{label}</span>{I('right', 'sm')}
        <div className="dd2">
          {sub.map(([l, tab]) => (
            <MenuLink key={tab} it={[l, 'settings', { sysTab: tab }]} act={act}><span>{l}</span></MenuLink>
          ))}
        </div>
      </div>
    )
  }
  return (
    <MenuLink it={it} act={act}>
      {I(ic, 'sm')}<span>{label}</span>{c ? <b className="nb">{c}</b> : null}
    </MenuLink>
  )
}

const itemsOf = (m, S) => (typeof m.items === 'function' ? m.items(S) : m.items)

/** Desktop menu bar: each group opens a dropdown on hover or keyboard focus. */
export default function TopNav({ page }) {
  const { S } = useStore()
  const act = useMenuAction()
  const p = usePersona()
  return (
    <nav className="tnav">
      {MENU.filter(m => !p.hide.includes(m.id)).map(m => (
        <div key={m.id} className={`tm ${(m.routes || []).includes(page) ? 'on' : ''}`}>
          <button className="tmb" aria-haspopup="menu">{m.t}{I('down', 'sm')}</button>
          <div className="dd" role="menu">
            {itemsOf(m, S).map((it, i) => <Item key={i} it={it} act={act} />)}
          </div>
        </div>
      ))}
    </nav>
  )
}

/** Small screens: every group listed in one panel under the ☰ button. */
export function MobileNav() {
  const { S } = useStore()
  const act = useMenuAction()
  const p = usePersona()
  return (
    <div className="mnav">
      {MENU.filter(m => !p.hide.includes(m.id)).map(m => (
        <div key={m.id} className="mg">
          <b>{m.t}</b>
          {itemsOf(m, S).map((it, i) => (
            <MenuLink key={i} it={it} act={act}>
              {I(it[3], 'sm')}<span>{it[0]}</span>
            </MenuLink>
          ))}
        </div>
      ))}
    </div>
  )
}
