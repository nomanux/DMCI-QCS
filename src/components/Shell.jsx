import { useEffect, useRef, useState } from 'react'
import { I } from '../icons.jsx'
import { TITLES } from '../data.js'
import { pendingCount } from '../workflow.js'
import { ADMIN_ROUTES, PERSONAS, go, useStore, usePersona } from '../store.jsx'
import { LogoMark } from './Logo.jsx'
import '../home.css'
import { DASHBOARDS } from '../pages/Dashboard.jsx'
import TopNav, { MobileNav } from './TopNav.jsx'

export const NOTIFS = [
  ['Request for Inspection', 'Sage Residences · Primer Application · 4F Unit 411, 421, 427 · Balance: 424–426 · IRF-SGR-0412', '5 min ago', 1, 'inspection/QMD-3111220'],
  ['Approval needed: Issued by (QMD QC Inspector)', 'Sign-off checkpoint on QMD-3111220 is waiting for your signature.', '20 min ago', 1, 'approvals'],
  ['Escalation: no movement in 24h', 'IRF-MPP2-0158 Conduit Roughing-in has not been started. Reminder #2 sent.', '1 h ago', 1, 'requests'],
  ['Deficiency ready for review (R4R)', 'AquaSeal Waterproofing marked a deficiency on QMD-3111219 as ready for review.', '3 h ago', 0, 'deficiencies'],
  ['Your print out is ready', '“Inspection Report – QMD-3111198” is available for download.', 'Yesterday', 0, 'reports'],
]

function NotifPanel() {
  return (
    <div className="notif" onClick={e => e.stopPropagation()}>
      <div className="ch">
        <h3>Notifications</h3>
        <button className="btn ter" style={{ height: 26, fontSize: 12 }}>Mark all read</button>
      </div>
      {NOTIFS.map((x, i) => (
        <div key={i} className={`it ${x[3] ? 'un' : ''}`} onClick={() => go(x[4])}>
          <div className="av s">{I('bell', 'sm')}</div>
          <div><b>{x[0]}</b><p>{x[1]}</p><time>{x[2]}</time></div>
        </div>
      ))}
    </div>
  )
}

/**
 * Online / Offline: the header pill opens a small popup with a toggle switch.
 * Waiting to sync = inspections saved on this device but not yet on the server
 * (FTQ360 works the same way). Editing an inspection while offline queues it;
 * going back online uploads the queue one by one until it reaches 0.
 */
const ago = t => {
  const m = Math.round((Date.now() - t) / 60000)
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`
}

function useSyncQueue() {
  const { S, set, toast } = useStore()
  const q = S.devQ || []
  const cpsRef = useRef(S.cps)
  // Offline edits on an inspection page queue that inspection.
  useEffect(() => {
    if (cpsRef.current === S.cps) return
    cpsRef.current = S.cps
    if (S.online) return
    const [page, id] = window.location.hash.replace(/^#\/?/, '').split('/')
    if (page === 'inspection' && id && !q.includes(id)) set({ devQ: [...q, decodeURIComponent(id)] })
  }, [S.cps, S.online, q, set])
  // Online with a queue: upload one item at a time.
  useEffect(() => {
    if (!S.online || !q.length) return
    if (!S.syncing) { set({ syncing: true }); return }
    const t = setTimeout(() => {
      const rest = q.slice(1)
      set(rest.length ? { devQ: rest } : { devQ: [], syncing: false, lastSync: Date.now() })
      if (!rest.length) toast('All inspections synced to the server')
    }, 1100)
    return () => clearTimeout(t)
  }, [S.online, S.syncing, q, set, toast])
}

function NetSwitch() {
  const { S, set, toast } = useStore()
  const [open, setOpen] = useState(false)
  const [, tick] = useState(0)
  const ref = useRef(null)
  useSyncQueue()
  useEffect(() => {
    if (!open) return
    const onDoc = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    const iv = setInterval(() => tick(n => n + 1), 30000)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => { clearInterval(iv); document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey) }
  }, [open])
  const waiting = (S.devQ || []).length
  const flip = () => {
    set({ online: !S.online })
    toast(S.online ? 'Offline mode: inspections will be saved on this device' : waiting ? `Back online: syncing ${waiting} inspection${waiting > 1 ? 's' : ''}` : 'Back online')
  }
  const openList = () => { setOpen(false); set({ insTab: 'device' }); go('inspections') }
  const state = waiting === 0 ? 'ok' : S.online ? 'sync' : 'wait'
  return (
    <div className="netw" ref={ref}>
      <button className={`net ${S.online ? '' : 'off'} ${open ? 'open' : ''}`} aria-haspopup="dialog" aria-expanded={open}
        onClick={() => setOpen(!open)}>
        <i />{S.online ? 'Online' : 'Offline'}{waiting > 0 && <em className="net-n">{waiting}</em>}{I('down', 'sm')}
      </button>
      {open && (
        <div className="netpop" role="dialog" aria-label="Connection mode">
          <div className="np-row">
            <div>
              <b>{S.online ? 'You are online' : 'You are offline'}</b>
              <p>{S.online ? 'Changes are saved to the server straight away.' : 'Inspections are kept on this device and sync when you go back online.'}</p>
            </div>
            <button role="switch" aria-checked={S.online} aria-label="Online" className={`np-sw ${S.online ? 'on' : ''}`} onClick={flip}><span /></button>
          </div>
          <button className={`np-foot ${state}`} onClick={openList} disabled={!waiting} title={waiting ? 'Show the inspections saved on this device' : undefined}>
            <span className="np-l">
              <span className="np-t">
                {state === 'ok' && <>{I('check', 'sm')} All synced</>}
                {state === 'sync' && <><i className="np-spin" /> Syncing…</>}
                {state === 'wait' && <>Waiting to sync</>}
              </span>
              <small>Last synced {ago(S.lastSync || Date.now())}</small>
            </span>
            <b>{waiting}</b>{waiting > 0 && I('right', 'sm')}
          </button>
        </div>
      )}
    </div>
  )
}

/** Live clock in the header, ticking once a second. */
function Clock() {
  const [t, setT] = useState('--:--')
  const [d, setD] = useState('')
  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setT(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
      setD(now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return <div className="clock">{I('clock')}<span>{t}</span><em>{d}</em></div>
}

/**
 * Avatar at the right of the top bar. Clicking it opens the account menu
 * (View Profile / Offline Sync / Change Password / Sign Out).
 */
function AccountMenu() {
  const { S, set, modal } = useStore()
  const open = S.menu === 'acct'
  const pick = fn => () => { set({ menu: null }); fn() }
  const ME = usePersona()

  return (
    <div className="mewrap tacct">
      <button
        className={`avbtn ${open ? 'open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title={ME.name}
        onClick={e => { e.stopPropagation(); set({ menu: open ? null : 'acct' }) }}
      >
        <span className="av">{ME.ini}</span>{I('down', 'sm')}
      </button>
      {open && (
        <div className="menu acctm" onClick={e => e.stopPropagation()}>
          <div className="ddh"><span className="av">{ME.ini}</span><div><b>{ME.name}</b><span>{ME.role} · {ME.dept}</span></div></div>
          <div className="msep" />
          <div className="vah">View as (demo only)</div>
          {Object.entries(PERSONAS).map(([k, p]) => (
            <button key={k} className={S.viewAs === k ? 'on' : ''} onClick={pick(() => set({ viewAs: k }))}>
              {I(S.viewAs === k ? 'check' : 'user', 'sm')} {p.role.split(' (')[0]}
            </button>
          ))}
          <div className="msep" />
          <button onClick={pick(() => modal('profile'))}>{I('user', 'sm')} View Profile</button>
          <button onClick={pick(() => go('sync'))}>{I('cloudsync', 'sm')} Offline Sync <b className="nb">3</b></button>
          <button onClick={pick(() => modal('password'))}>{I('lock', 'sm')} Change Password</button>
          <div className="msep" />
          <button onClick={pick(() => go('login'))}>{I('logout', 'sm')} Sign Out</button>
        </div>
      )}
    </div>
  )
}

/** App frame: top menu bar and the scrolling main area. */
export default function Shell({ page, children }) {
  const { S, set, toast, modal } = useStore()
  const arg = decodeURIComponent(window.location.hash.split('/')[2] || '')
  const dk = S.dashTab === 'open' ? 'priority' : S.dashTab
  const crumbs = page === 'inspection' && arg ? ['Inspections', arg]
    : page === 'home' ? ['Homepage']
    : page === 'dashboard' ? ['Dashboards', dk === 'explore' ? 'View All Dashboards' : (DASHBOARDS.find(d => d.k === dk) || DASHBOARDS[3]).t]
      : TITLES[page] || [page]
  const mainRef = useRef(null)

  // Close the notification panel and any open checkpoint menu on an outside click.
  useEffect(() => {
    if (!S.notif && !S.menu) return
    const onDoc = e => {
      const patch = {}
      if (S.notif && !e.target.closest('.notif') && !e.target.closest('.bell')) patch.notif = false
      if (S.menu && !e.target.closest('.menu')) patch.menu = null
      if (Object.keys(patch).length) set(patch)
    }
    document.addEventListener('click', onDoc)
    return () => document.removeEventListener('click', onDoc)
  }, [S.notif, S.menu, set])

  // Scroll back to the top when the route changes.
  useEffect(() => { if (mainRef.current) mainRef.current.scrollTop = 0; set({ mopen: false }) }, [page, set])

  const pending = pendingCount(S, usePersona())
  const persona = usePersona()
  const blocked = ADMIN_ROUTES.includes(page) && persona.hide.includes('admin')

  return (
    <div className="app top-layout">
      <header className="top">
        <button className="ham mh" aria-label="Menu" onClick={() => set({ mopen: !S.mopen })}>{I(S.mopen ? 'x' : 'menu')}</button>
        <a className="brand" href="#/home" aria-label="DMCI Homes QCS home">
          <LogoMark className="tlogo" /><small>QCS</small>
        </a>
        <TopNav page={page} />
        <div className="sp" />
        {S.viewAs !== 'admin' && (
          <button className="viewas" title="Demo only: switch back from the account menu" onClick={() => set({ viewAs: 'admin' })}>
            Viewing as {persona.role.split(' (')[0]} {I('x', 'sm')}
          </button>
        )}
        <div className="hgrp hstat">
          <Clock />
          <NetSwitch />
        </div>
        <span className="hdiv" aria-hidden="true" />
        <div className="hacts">
          <a className="hact" href="#/sync" title={`Offline sync · ${(S.devQ || []).length} waiting`} aria-label={`Offline sync, ${(S.devQ || []).length} waiting`}>
            {I('cloudsync')}{(S.devQ || []).length > 0 && <b className="amber">{(S.devQ || []).length}</b>}
          </a>
          <a className="hact" href="#/approvals" title={`Pending approvals · ${pending}`} aria-label={`Pending approvals, ${pending}`}>
            {I('clip')}{pending > 0 && <b className="blue">{pending}</b>}
          </a>
          <button className={`hact bell ${S.notif ? 'on' : ''}`} title="Notifications · 5 new" aria-label="Notifications, 5 new" onClick={() => set({ notif: !S.notif })}>
            {I('bell')}<b className="red">5</b>
          </button>
        </div>
        <span className="hdiv" aria-hidden="true" />
        <AccountMenu />
        {S.notif && <NotifPanel />}
      </header>
      {S.mopen && <MobileNav />}
      <div className="body">
        <main ref={mainRef}>
          <div className="crumb">
            <a href="#/home" aria-label="Home">{I('build', 'sm')}</a>
            {crumbs.map((x, i) => (
              <span key={i} style={{ display: 'contents' }}>
                {I('right', 'sm')}
                {i === crumbs.length - 1 ? <b>{x}</b> : <span>{x}</span>}
              </span>
            ))}
          </div>
          {blocked
            ? <div className="card" style={{ padding: 24 }}><h2 style={{ margin: 0 }}>No access</h2><p>System Admin is only for admins. Switch to Office Admin from the account menu.</p></div>
            : children}
        </main>
      </div>
    </div>
  )
}
