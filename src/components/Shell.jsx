import { useEffect, useRef, useState } from 'react'
import { I } from '../icons.jsx'
import { TITLES } from '../data.js'
import { pendingCount } from '../workflow.js'
import { ADMIN_ROUTES, PERSONAS, go, useStore, usePersona } from '../store.jsx'
import { LogoMark } from './Logo.jsx'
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
          <button onClick={pick(() => go('sync'))}>{I('sync', 'sm')} Offline Sync <b className="nb">3</b></button>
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
        <button
          className={`net ${S.online ? '' : 'off'}`}
          title="Toggle to preview offline mode"
          onClick={() => {
            set({ online: !S.online })
            toast(S.online ? 'Offline mode — changes will be saved on this device' : 'Back online — 3 drafts queued for sync')
          }}
        ><i />{S.online ? 'Online' : 'Offline'}</button>
        {S.viewAs !== 'admin' && (
          <button className="viewas" title="Demo only: switch back from the account menu" onClick={() => set({ viewAs: 'admin' })}>
            Viewing as {persona.role.split(' (')[0]} {I('x', 'sm')}
          </button>
        )}
        <Clock />
        <a className="bell" href="#/sync" title="Offline sync">{I('sync')}<b className="bg">3</b></a>
        <a className="bell" href="#/approvals" title="Pending approvals">{I('sig')}<b className="bg">{pending}</b></a>
        <button className="bell" title="Notifications" onClick={() => set({ notif: !S.notif })}>{I('bell')}<b>5</b></button>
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
