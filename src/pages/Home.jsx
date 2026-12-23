import { useState } from 'react'
import '../home.css'
import { I } from '../icons.jsx'
import Select from '../components/Select.jsx'
import { PROJECTS, proj } from '../data.js'
import { go, useStore, usePersona } from '../store.jsx'
import { sigsFor, allSigs } from '../workflow.js'
import { NOTIFS } from '../components/Shell.jsx'
import { BarList, Columns, DEF_ROWS, INS_ROWS, ITP_ROWS, avg, count } from './Dashboard.jsx'

/*
 * FTQ360 Homepage (/Home/Start), checked on ftq360.net Dec 2026: a blue header with
 * "Project Focus" and a round button that opens "Manage Panels' Visibility and Order
 * (Maximum 5)". The panels below are the ones the user picked; FTQ360's default is
 * My Pending Approvals + Help Videos.
 */

export const HOME_PANELS = [
  ['defMe', 'Open Deficiencies Reported by Me'],
  ['defAff', 'Open Deficiencies Assigned to My Affiliation'],
  ['prints', 'Recent Print Outs'],
  ['apprMe', 'My Pending Approvals'],
  ['apprAff', 'My Affiliation Pending Approvals'],
  ['notifs', 'Recent Notifications'],
  ['insMe', 'My Recent Inspections'],
  ['itpMe', 'ITPs Assigned to Me'],
  ['itpCust', 'ITPs Assigned to My Affiliation as Customer'],
  ['itpSupp', 'ITPs Assigned to My Affiliation as Supplier'],
  ['help', 'Help Videos'],
  ['rpAcc', 'Responsible Party %FTQ Accuracy on My Inspections'],
  ['defCnt', 'Deficiency Counts on My Inspection Checkpoints'],
  ['avgFix', 'Average Days to Fix My Inspection Checkpoints'],
  ['insTrend', 'Inspection Count Trends'],
  ['insByInsp', 'Inspection Counts by Inspector'],
]
const DEFAULT = ['apprMe', 'help']
const MAX = 5

/* Which responsible party each demo user belongs to ("My Affiliation"). */
const AFFIL = { admin: 'QMD – Area QC', inspector: 'QMD – Area QC', supervisor: 'QMD – Area QC', approver: 'SGR Construction Team' }

const HELP = [
  ['Tutorial', 'How to set up a project'], ['Tips & ideas', 'Combine multiple inspections into one report'],
  ['Tips & ideas', 'Language capabilities'], ['Tutorial', 'Set up a checklist template'],
  ['Tutorial', 'Set up a responsible party (part 1)'], ['Tutorial', 'How to run reports online'],
]

/* As in FTQ360: "Division - Project (Code)", only the projects this user can access. */
const focusOpts = p => [['', 'All Projects'], ...PROJECTS.filter(x => !p.projs || p.projs.includes(x.code))
  .map(x => [x.code, `${x.div || 'Construction'} - ${x.name} (${x.code})`])]

function Table({ cols, rows, empty = 'No items are available.' }) {
  if (!rows.length) return <p className="hp-empty">{empty}</p>
  return (
    <div className="hp-tw">
      <table className="t">
        <thead><tr>{cols.map(c => <th key={c[0]}>{c[0]}</th>)}</tr></thead>
        <tbody>
          {rows.slice(0, 8).map((r, i) => <tr key={i}>{cols.map(c => <td key={c[0]}>{c[1](r)}</td>)}</tr>)}
        </tbody>
      </table>
      {rows.length > 8 && <p className="hp-more">Showing 8 of {rows.length}</p>}
    </div>
  )
}

const insLink = id => <a className="id" href={`#/inspection/${id}`}>{id}</a>

function PanelBody({ k, S, p, persona, focusName }) {
  const inFocus = r => !focusName || r.Project === focusName
  const myDefs = DEF_ROWS.filter(inFocus)
  const myIns = INS_ROWS.filter(inFocus)
  const aff = AFFIL[persona] || ''
  const mine = r => r.Inspector === p.name || r['Checkpoint Inspector'] === p.name
  const sigCols = [['Insp. ID', r => insLink(r.ins)], ['Approver', r => r.appr], ['Chkpt.', r => r.sig], ['Proj.', r => proj(r.proj).name], ['Created', r => r.created]]
  const defCols = [['Insp. ID', r => insLink(r.ins)], ['Def. ID', r => r.id], ['Chkpt.', r => r.Checkpoint], ['Resp. Party', r => r['Deficiency Responsible Party/User']], ['Age', r => `${r.age} d`]]
  const itpCols = [['Insp. ID', r => insLink(r.id)], ['Checklist', r => r.Checklist], ['Proj.', r => r.Project], ['Status', r => r.Status], ['Due', r => r['Due Dates']]]
  const itps = ITP_ROWS.filter(inFocus).filter(r => !r.passed)

  switch (k) {
    case 'defMe': return <Table cols={defCols} rows={myDefs.filter(r => r.open && mine(r))} />
    case 'defAff': return <Table cols={defCols} rows={myDefs.filter(r => r.open && r['Deficiency Responsible Party/User'] === aff)} />
    case 'prints': return <p className="hp-empty">No items are available.</p>
    case 'apprMe': return <Table cols={sigCols} rows={sigsFor(S, p).filter(r => r.pending && (!focusName || proj(r.proj).name === focusName))} />
    case 'apprAff': return <Table cols={sigCols} rows={allSigs(S).filter(r => r.pending && (!focusName || proj(r.proj).name === focusName))} />
    case 'notifs': return (
      <div className="hp-notifs">
        {NOTIFS.map((n, i) => (
          <button key={i} onClick={() => go(n[4])}><b>{n[0]}</b><span>{n[1]}</span><time>{n[2]}</time></button>
        ))}
      </div>
    )
    case 'insMe': return <Table cols={[['Insp. ID', r => insLink(r.id)], ['Status', r => r.Status], ['Checklist', r => r.Checklist], ['Proj.', r => r.Project], ['Loc', r => r.Location]]} rows={myIns.filter(mine)} />
    case 'itpMe': return <Table cols={itpCols} rows={itps.filter(mine)} />
    case 'itpCust': return <Table cols={itpCols} rows={itps.filter(r => r.Project && aff === 'SGR Construction Team' && r.Project === 'Sage Residences')} />
    case 'itpSupp': return <Table cols={itpCols} rows={itps.filter(r => r['Responsible Party'] === aff)} />
    case 'help': return (
      <div className="hp-help">
        {HELP.map(([kind, t]) => (
          <button key={t} className="hp-vid" title={t} onClick={() => go('home')}>
            <span className="tag">{kind}</span><span className="tt">{t}</span><span className="pl">{I('arrow', 'sm')}</span>
          </button>
        ))}
      </div>
    )
    case 'rpAcc': {
      const rs = myIns.filter(mine)
      const list = count(rs, 'Responsible Party').map(([n]) => {
        const x = rs.filter(r => r['Responsible Party'] === n)
        return [n, Math.round(x.filter(r => r.ftq).length / x.length * 100)]
      })
      return list.length ? <BarList list={list} max={100} onPick={() => {}} fmt={(a, v) => `${v}%`} /> : <p className="hp-empty">No items are available.</p>
    }
    case 'defCnt': {
      const list = count(myDefs.filter(mine), 'Responsible Party')
      return list.length ? <BarList list={list} onPick={() => {}} /> : <p className="hp-empty">No items are available.</p>
    }
    case 'avgFix': {
      const rs = myDefs.filter(r => mine(r) && !r.open)
      const list = count(rs, 'Responsible Party').map(([n]) => [n, avg(rs.filter(r => r['Responsible Party'] === n).map(r => r.fix))])
      return list.length ? <BarList list={list} onPick={() => {}} fmt={(a, v) => `${v} d`} /> : <p className="hp-empty">No items are available.</p>
    }
    case 'insTrend': {
      const order = ['Oct', 'Nov', 'Dec']
      const list = order.map(m => [m, myIns.filter(r => r.month === m).length]).filter(x => x[1])
      return <Columns list={list} colors={Object.fromEntries(list.map(l => [l[0], '#7C8AA0']))} h={150} />
    }
    case 'insByInsp': return <BarList list={count(myIns, 'Inspector')} onPick={() => {}} />
    default: return null
  }
}

const LINKS = {
  defMe: ['deficiencies', { defTab: 'open' }], defAff: ['deficiencies', { defTab: 'open' }], prints: ['reports'],
  apprMe: ['approvals'], apprAff: ['approvals'], insMe: ['inspections', { insTab: 'recent' }], itpMe: ['progress', { prTab: 'itp' }],
  itpCust: ['progress', { prTab: 'itp' }], itpSupp: ['progress', { prTab: 'itp' }], rpAcc: ['dashboard', { dashTab: 'accuracy' }],
  defCnt: ['dashboard', { dashTab: 'def' }], avgFix: ['dashboard', { dashTab: 'avgdays' }], insTrend: ['dashboard', { dashTab: 'ins' }],
  insByInsp: ['dashboard', { dashTab: 'ins' }],
}

function ManagePanels({ cur, onChange, onSave, onClose }) {
  const [sel, setSelRaw] = useState(cur)
  // Show each change on the Homepage straight away; Save keeps it, Cancel puts it back.
  const setSel = f => setSelRaw(s => { const n = typeof f === 'function' ? f(s) : f; onChange(n); return n })
  const toggle = k => setSel(s => (s.includes(k) ? s.filter(x => x !== k) : s.length >= MAX ? s : [...s, k]))
  const move = (k, d) => setSel(s => {
    const i = s.indexOf(k), j = i + d
    if (j < 0 || j >= s.length) return s
    const n = [...s];[n[i], n[j]] = [n[j], n[i]]
    return n
  })
  return (
    <div className="ov" onClick={onClose}>
      <div className="mo hp-mo" onClick={e => e.stopPropagation()}>
        <div className="hp-mo-h">Manage Panels' Visibility and Order (Maximum {MAX})</div>
        <div className="hp-mo-b">
          {sel.length > 0 && (
            <div className="hp-order">
              <h6>Order on the Homepage</h6>
              {sel.map((k, i) => (
                <div key={k} className="hp-ord">
                  <span>{i + 1}. {HOME_PANELS.find(x => x[0] === k)[1]}</span>
                  <button disabled={i === 0} onClick={() => move(k, -1)} title="Move up">{I('up2', 'sm')}</button>
                  <button disabled={i === sel.length - 1} onClick={() => move(k, 1)} title="Move down">{I('down', 'sm')}</button>
                </div>
              ))}
            </div>
          )}
          {HOME_PANELS.map(([k, t]) => {
            const on = sel.includes(k), full = !on && sel.length >= MAX
            return (
              <button key={k} className={`hp-opt ${on ? 'on' : ''} ${full ? 'full' : ''}`} onClick={() => toggle(k)} disabled={full}>
                <span>{t}</span><i className="ck">{on && I('ok', 'sm')}</i>
              </button>
            )
          })}
        </div>
        <div className="hp-mo-f">
          <span className="sub">{sel.length} of {MAX} selected</span>
          <button className="btn sec" onClick={onClose}>Cancel</button>
          <button className="btn pri" onClick={() => onSave(sel)}>Save</button>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const { S, set, toast } = useStore()
  const p = usePersona()
  const [manage, setManage] = useState(false)
  const [draft, setDraft] = useState(null)
  const panels = draft || S.homePanels || DEFAULT
  const focusName = S.focus ? proj(S.focus).name : ''
  const persona = S.viewAs || 'admin'
  const save = sel => {
    try { localStorage.setItem('qcs.homePanels', JSON.stringify(sel)) } catch { /* private mode */ }
    set({ homePanels: sel }); setDraft(null); setManage(false)
  }
  const setFocus = v => {
    try { localStorage.setItem('qcs.focus', v) } catch { /* private mode */ }
    set({ focus: v })
  }

  return (
    <div className="hp">
      <div className="dh hp-h">
        <h2>Homepage</h2>
        <div className="dh-r">
          <label className="hp-fl">Project Focus:</label>
          <Select className="in dh-sel hp-focus" value={S.focus || ''} onChange={e => setFocus(e.target.value)}>
            {focusOpts(p).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </Select>
          <button className="dh-tb" title="Manage panels" aria-label="Manage panels" onClick={() => setManage(true)}>{I('panels')}</button>
        </div>
      </div>

      <div className="hp-list">
        {panels.map(k => {
          const t = HOME_PANELS.find(x => x[0] === k)?.[1]
          if (!t) return null
          const link = LINKS[k]
          return (
            <section key={k} className="card hp-p">
              <header>
                <h3>{t}{link && <button className="hp-ext" title="Open" onClick={() => { set(link[1] || {}); go(link[0]) }}>{I('arrow', 'sm')}</button>}</h3>
                <button className="hp-rf" title="Refresh" onClick={() => toast(`${t} refreshed`)}>{I('sync', 'sm')}</button>
              </header>
              <PanelBody k={k} S={S} p={p} persona={persona} focusName={focusName} />
            </section>
          )
        })}
        {!panels.length && <p className="hp-empty">No panels selected. Use the button at the top right to choose up to {MAX}.</p>}
      </div>

      {manage && <ManagePanels cur={panels} onChange={setDraft} onSave={save} onClose={() => { setDraft(null); setManage(false) }} />}
    </div>
  )
}
