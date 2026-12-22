import { Fragment, useEffect, useRef, useState } from 'react'
import { I } from '../icons.jsx'
import { CATS, CHECKLISTS, PARTIES, PEOPLE, PROJECTS } from '../data.js'
import { go, useStore } from '../store.jsx'
import { PageHead, StPill } from '../components/ui.jsx'
import { ActiveSwitch, Access, AccessPicker, Field, GoTo, More, Pick, RowMenu, Toggle } from '../components/setupUi.jsx'
import { checklistAccess, partyAccessRows, projectAccessRows, userAccessRows } from '../setup.js'
import { FTQ_ACCESS, FTQ_CHECKLISTS, FTQ_SYNCED_AT, FTQ_SYNCED_CHECKPOINTS, FTQ_TOTALS, ftqCheckpointsOf } from '../ftq360Sync.js'
import {
  CHECKLIST_TYPES, CP_TYPES, VERSIONS, catLabel, checkpointsOf, detailsOf, kindOf, statusSetOf, typeOfChecklist,
} from '../checklistSetup.js'

/*
 * Checklist Setup, following FTQ360 (see database/FTQ360-MAPPING.md §2.7–2.8):
 *   Checklists → Go to Checkpoints
 * Checkpoints are typed (Header, Quality, Safety, Data, Approval, Dynamic Checkpoint Button…).
 * Dynamic buttons hold child checkpoints that the inspector adds on site. The QCS additions
 * from the BRD (workflow type, segment locking, prerequisites, PC / ABR, versions) sit in their own
 * sections so it's clear what is new compared with FTQ360.
 */

const CAT_OPTS = CATS.map(c => `${c[0]} (${c[1]})`)
const ALL_USERS = PEOPLE.qc.length + PEOPLE.eng.length + PEOPLE.sup.length + PEOPLE.appr.length

/** The status buttons an inspector sees for a checkpoint type. */
function Buttons({ type }) {
  const set = statusSetOf(type)
  if (!set.length) return <span className="sub">{{ layout: 'No buttons — shown as a heading or note', data: 'Text, number or option entry', score: '1–5 stars', dynamic: 'One button that adds its child checkpoints' }[kindOf(type)]}</span>
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {set.map(s => ['FTQ', 'FIXED', 'OPN', 'NA', 'PC', 'ABR'].includes(s) ? <StPill key={s} s={s} />
        : <span key={s} className={`pill ${{ SAFE: 'green', Approved: 'green', FAILED: 'blue', Corrected: 'blue', OPEN: 'red', Open: 'red' }[s] || ''}`}>{s}</span>)}
    </div>
  )
}

/** "Create" button for FTQ360's formula fields. */
const Formula = ({ label }) => {
  const { toast } = useStore()
  return (
    <div className="f">
      <label>{label}</label>
      <button className="btn sec" style={{ height: 30 }} onClick={() => toast(`${label} editor opens here`)}>{I('pen', 'sm')} Create</button>
    </div>
  )
}

/* ---------- modals ---------- */

function Modal({ title, onClose, foot, width = 560, children }) {
  return (
    <div className="ov" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="mo" style={{ width }}>
        <div className="mh"><h3>{title}</h3><button className="x" onClick={onClose}>{I('x')}</button></div>
        <div className="mb">{children}</div>
        <div className="mf">{foot}</div>
      </div>
    </div>
  )
}

function AddModal({ lvl, nextCode, parent, onClose, onCreate }) {
  const [title, setTitle] = useState('')
  const [type, setType] = useState(lvl === 'checklists' ? 'Standard Checklist' : 'Quality')
  const [err, setErr] = useState(false)
  const lines = title.split('\n').map(s => s.trim()).filter(Boolean)
  const one = lvl === 'checklists' ? 'Checklist' : parent ? 'dynamic Checkpoint' : 'Checkpoint'
  const create = () => (!lines.length || lines.length > 100 ? setErr(true) : onCreate({ names: lines, type }))
  return (
    <Modal title={`Add ${one}${lines.length > 1 ? 's' : ''}`} onClose={onClose}
      foot={<><button className="btn sec" onClick={onClose}>Cancel</button><button className="btn pri" onClick={create}>Create {one}</button></>}>
      {parent && <p className="sub" style={{ marginTop: 0 }}>Adds child checkpoints under the button “{parent.text}”.</p>}
      <div className="f">
        <label>{lvl === 'checklists' ? 'Title' : 'Checkpoint Text'} <i>*</i></label>
        <textarea className="in" rows={4} value={title} style={err ? { borderColor: 'var(--er500)' } : undefined}
          onChange={e => { setTitle(e.target.value); setErr(false) }}
          placeholder={`If multiple ${one}s will be created, add one line per each ${one} (up to 100).`} />
        {err && <p className="sub" style={{ color: 'var(--er500)', marginTop: 6 }}>Enter 1 to 100 lines.</p>}
      </div>
      <div className="f"><label>Code</label><input className="in" defaultValue={nextCode} /></div>
      {lvl === 'checklists' ? (
        <>
          <div className="f"><label>Type</label>
            <select className="in" value={type} onChange={e => setType(e.target.value)}>{CHECKLIST_TYPES.map(t => <option key={t}>{t}</option>)}</select>
          </div>
          <Pick label="Category" v={CAT_OPTS[0]} opts={CAT_OPTS} />
        </>
      ) : (
        <div className="f"><label>Type</label>
          <select className="in" value={type} onChange={e => setType(e.target.value)}>
            {CP_TYPES.map(([g, ts]) => <optgroup key={g} label={g}>{ts.filter(t => !parent || !t.startsWith('Dynamic')).map(t => <option key={t}>{t}</option>)}</optgroup>)}
          </select>
        </div>
      )}
    </Modal>
  )
}

/** Add New ▾ → "Add from Checklist" (checkpoints) or "Browse Library" (checklists). */
function CopyModal({ lvl, current, onClose, onCopy }) {
  const others = CHECKLISTS.filter(c => c.code !== current)
  const [src, setSrc] = useState(others[0].code)
  const [picked, setPicked] = useState({})
  const rows = checkpointsOf(src).filter(r => !r.parent)
  const n = Object.values(picked).filter(Boolean).length
  if (lvl === 'checklists') return (
    <Modal title="Browse Library" onClose={onClose} width={640}
      foot={<><button className="btn sec" onClick={onClose}>Cancel</button><button className="btn pri" onClick={() => onCopy({ src })}>Copy to my checklists</button></>}>
      <p className="sub" style={{ marginTop: 0 }}>Start from an existing template. The copy gets a new code and keeps every checkpoint.</p>
      <div className="tree" style={{ border: '1px solid var(--g200)', borderRadius: 8, maxHeight: 340, overflow: 'auto' }}>
        {CHECKLISTS.map(c => (
          <label className="trow chk" key={c.code} style={{ cursor: 'pointer' }}>
            <input type="radio" name="lib" checked={src === c.code} onChange={() => setSrc(c.code)} />
            <span style={{ flex: 1 }}>{c.name}</span><span className="sub">{c.code} · {checkpointsOf(c.code).length} checkpoints</span>
          </label>
        ))}
      </div>
    </Modal>
  )
  return (
    <Modal title="Add from Checklist" onClose={onClose} width={640}
      foot={<><button className="btn sec" onClick={onClose}>Cancel</button><button className="btn pri" disabled={!n} onClick={() => onCopy({ src, ids: Object.keys(picked).filter(k => picked[k]).map(Number) })}>Add {n || ''} checkpoint{n === 1 ? '' : 's'}</button></>}>
      <div className="f">
        <label>Source checklist</label>
        <select className="in" value={src} onChange={e => { setSrc(e.target.value); setPicked({}) }}>
          {others.map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
        </select>
      </div>
      <div className="tree" style={{ border: '1px solid var(--g200)', borderRadius: 8, maxHeight: 300, overflow: 'auto' }}>
        {rows.map(r => (
          <label className="trow chk" key={r.id} style={{ cursor: 'pointer', fontWeight: r.type === 'Header' ? 600 : 400 }}>
            <input type="checkbox" checked={!!picked[r.id]} onChange={e => setPicked(p => ({ ...p, [r.id]: e.target.checked }))} />
            <span style={{ flex: 1 }}>{r.text}</span><span className="sub">{r.type}</span>
          </label>
        ))}
      </div>
      <p className="sub">Dynamic buttons are copied with their child checkpoints.</p>
    </Modal>
  )
}

/** Eye icon: how the checklist looks to the inspector. */
function Preview({ c, rows, onClose }) {
  const [opened, setOpened] = useState({})
  const kids = id => rows.filter(r => r.parent === id && r.active)
  const Row = ({ r }) => {
    const k = kindOf(r.type)
    if (k === 'layout') return <div className="trow" style={{ background: 'var(--g50)', fontWeight: 600 }}>{r.text}</div>
    if (k === 'dynamic') return (
      <>
        <div className="trow"><button className="btn sec" style={{ height: 30 }} onClick={() => setOpened(o => ({ ...o, [r.id]: (o[r.id] || 0) + 1 }))}>{I('plus', 'sm')} {r.text}</button>
          {opened[r.id] ? <span className="sub">added {opened[r.id]}×</span> : null}</div>
        {Array.from({ length: opened[r.id] || 0 }).map((_, n) => kids(r.id).map(ch => <div key={`${ch.id}-${n}`} style={{ paddingLeft: 24 }}><Row r={ch} /></div>))}
      </>
    )
    return (
      <div className="trow" style={{ flexWrap: 'wrap' }}>
        <span style={{ flex: 1, minWidth: 220 }}>{r.text}{r.mand.checkpoint ? <i style={{ color: 'var(--er500)', fontStyle: 'normal' }}> *</i> : null}
          {r.hint && <div className="sub">{r.hint}</div>}</span>
        {k === 'data' ? (r.options ? <span style={{ display: 'flex', gap: 6 }}>{r.options.split('|').map(o => <span key={o} className="pill">{o}</span>)}</span>
          : <input className="in" style={{ width: r.type === 'Half-width Data' ? 120 : 220 }} placeholder="Observations" />)
          : k === 'score' ? <span style={{ color: 'var(--wa500, #f5a524)', letterSpacing: 2 }}>☆☆☆☆☆</span>
          : <Buttons type={r.type} />}
      </div>
    )
  }
  return (
    <Modal title={`Preview · ${c.name}`} onClose={onClose} width={760}
      foot={<button className="btn pri" onClick={onClose}>Close</button>}>
      <p className="sub" style={{ marginTop: 0 }}>What the inspector sees. Press a dynamic button to add its checkpoints.</p>
      <div className="tree" style={{ border: '1px solid var(--g200)', borderRadius: 8 }}>
        {rows.filter(r => !r.parent && r.active).map(r => <Row key={r.id} r={r} />)}
      </div>
    </Modal>
  )
}

/**
 * FTQ360's eye-icon quick preview: a popover listing the checklist's checkpoints in order.
 * Headers are bold, dynamic buttons are grey pills with their (not yet added) children greyed
 * underneath, status checkpoints show four empty answer boxes, and every answerable row shows
 * a camera. It lists the first 20; "Show all.." expands (and is remembered), "Show less.." collapses.
 * Clicking outside or pressing Escape closes it.
 */
function QuickPreview({ c, rows, at, all, setAll, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    // Eye buttons (data-peek) toggle the popover themselves, so ignore them here.
    const down = e => { if (ref.current && !ref.current.contains(e.target) && !e.target.closest('[data-peek]')) onClose() }
    const key = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key) }
  }, [onClose])
  const list = []
  rows.filter(r => !r.parent && r.active).forEach(r => {
    list.push(r)
    if (kindOf(r.type) === 'dynamic') rows.filter(k => k.parent === r.id && k.active).forEach(k => list.push(k))
  })
  const shown = all ? list : list.slice(0, 20)
  const W = 560
  const left = Math.max(12, Math.min(at.x, window.innerWidth - W - 12))
  // Open below the eye when there's room, otherwise above it; never past the screen edge.
  const below = window.innerHeight - at.bottom - 18
  const above = at.top - 72
  const down = below >= 360 || below >= above
  const place = down ? { top: at.bottom + 6, maxHeight: Math.min(560, below) } : { bottom: window.innerHeight - at.top + 6, maxHeight: Math.min(560, above) }
  const box = { width: 12, height: 12, border: '1px solid var(--g300)', borderRadius: 2, display: 'inline-block' }
  return (
    <div ref={ref} role="dialog" aria-label={`Preview of ${c.name}`}
      style={{ position: 'fixed', left, ...place, width: W, maxWidth: 'calc(100vw - 24px)', zIndex: 60, background: '#fff', border: '1px solid var(--g200)',
        borderRadius: 10, boxShadow: '0 16px 40px rgba(0,0,0,.18)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '12px 16px 8px', fontWeight: 600, fontSize: 14 }}>{c.name} ({c.code})</div>
      <div style={{ overflow: 'auto', padding: '0 16px', fontSize: 12 }}>
        {shown.map(r => {
          const k = kindOf(r.type)
          const child = !!r.parent
          const muted = child ? { color: 'var(--g400)' } : null
          if (k === 'layout') return <div key={r.id} style={{ fontWeight: 600, padding: '6px 0 3px', paddingLeft: child ? 12 : 0, ...muted }}>{r.text}</div>
          if (k === 'dynamic') return <div key={r.id} style={{ padding: '4px 0' }}><span style={{ background: 'var(--g500)', color: '#fff', borderRadius: 4, padding: '2px 8px', fontSize: 12 }}>{r.text}</span></div>
          const answers = k === 'status' || k === 'approval'
          return (
            <div key={r.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '4px 0', paddingLeft: child ? 12 : 0, ...muted }}>
              <span style={{ flex: 1 }}>{r.text}{child && r.cat ? `: (${catLabel(r.cat).replace(/ \(.*\)$/, '')})` : ''}</span>
              {answers && <span style={{ display: 'inline-flex', gap: 2, opacity: child ? .5 : 1 }}>{[0, 1, 2, 3].map(i => <i key={i} style={box} />)}</span>}
              {k !== 'score' && <span style={{ color: 'var(--p400, #3b82f6)', opacity: child ? .5 : 1, display: 'inline-flex' }}>{I('cam', 'sm')}</span>}
              {k === 'score' && <span style={{ color: 'var(--g400)', letterSpacing: 1 }}>☆☆☆☆☆</span>}
            </div>
          )
        })}
      </div>
      <div style={{ padding: '8px 16px 12px', textAlign: 'right', fontSize: 12, color: 'var(--g600)', borderTop: '1px solid var(--g100)', marginTop: 6 }}>
        {!list.length ? (c.ftq ? `${c.cps} checkpoints in FTQ360 — not synced in this sample.` : 'No checkpoints yet.')
          : list.length <= 20 ? `All ${list.length} checkpoints shown.`
          : all ? <>All {list.length} checkpoints shown. <button className="id" style={{ fontSize: 12 }} onClick={() => setAll(false)}>Show less..</button></>
          : <>First 20 of {list.length} checkpoints shown. <button className="id" style={{ fontSize: 12 }} onClick={() => setAll(true)}>Show all..</button></>}
      </div>
    </div>
  )
}

/* ---------- page ---------- */

export default function Checklists({ id }) {
  const { toast } = useStore()
  // The checkpoints drilldown lives in the hash (#/checklists/<code>) so the
  // browser's Back button returns to the checklist list, not the previous page.
  const clCode = id || null
  const [selKey, setSelKey] = useState(null)
  const [q, setQ] = useState('')
  const [show, setShow] = useState('Active')
  const [cat, setCat] = useState('All Categories')
  const [modal, setModal] = useState(null)   // 'add' | 'copy' | 'preview' | {addTo: id}
  const [addMenu, setAddMenu] = useState(false)
  const [src, setSrc] = useState('qcs')        // 'qcs' = QCS sample, 'ftq' = read-only sample synced from FTQ360
  const readOnly = () => toast('This is read-only data synced from FTQ360. Switch the source to "QCS sample" to add or edit.')
  const [added, setAdded] = useState({})
  const [inactive, setInactive] = useState({})
  const [expanded, setExpanded] = useState({})
  const [peek, setPeek] = useState(null)       // { code, at:{x,y} } for the eye-icon preview
  const [peekAll, setPeekAll] = useState(false) // "Show all.." is remembered, as in FTQ360
  const [access, setAccess] = useState({})      // edited access lists, by checklist code
  const [picker, setPicker] = useState(null)    // { code, kind: 'projects' | 'parties' | 'users' }
  const accessOf = c => access[c.code] || (() => {
    const base = CHECKLISTS.find(x => x.code === c.code) || CHECKLISTS.find(x => x.code === added[`src:${c.code}`]) || c
    const a = CHECKLISTS.includes(base) ? checklistAccess(base) : { projects: [], parties: [], users: [] }
    return { projects: new Set(a.projects), parties: new Set(a.parties), users: new Set(a.users) }
  })()
  const openPeek = (code, e) => {
    e.stopPropagation()
    const r = e.currentTarget.getBoundingClientRect()
    setPeek(p => (p && p.code === code ? null : { code, at: { x: r.left - 8, top: r.top, bottom: r.bottom } }))
  }

  const ftq = src === 'ftq'
  const allCl = ftq ? FTQ_CHECKLISTS : [...CHECKLISTS, ...(added.checklists || [])]
  const cl = allCl.find(c => c.code === clCode)
  // An unknown or stale code (e.g. after switching source) falls back to the list.
  const lvl = cl ? 'checkpoints' : 'checklists'
  const cpsOf = code => {
    if (ftq) return (ftqCheckpointsOf(code) || []).map(r => (`cp:${r.id}` in inactive ? { ...r, active: !inactive[`cp:${r.id}`] } : r))
    const base = CHECKLISTS.some(c => c.code === code) ? checkpointsOf(code) : (added[`src:${code}`] ? checkpointsOf(added[`src:${code}`]) : [])
    return [...base, ...(added[`cps:${code}`] || [])].map(r => (`cp:${r.id}` in inactive ? { ...r, active: !inactive[`cp:${r.id}`] } : r))
  }
  const clRows = allCl.map(c => (`cl:${c.code}` in inactive ? { ...c, active: !inactive[`cl:${c.code}`] } : c))
    .filter(c => (show === 'All' || (show === 'Active') === !!c.active) && (cat === 'All Categories' || c.cat === cat) &&
      (!q || `${c.name} ${c.code}`.toLowerCase().includes(q.toLowerCase())))
  const cps = cl ? cpsOf(cl.code) : []
  const visible = cps.filter(r => (show === 'All' || (show === 'Active') === !!r.active) && (!q || `${r.text} ${r.code}`.toLowerCase().includes(q.toLowerCase())))
  const top = visible.filter(r => !r.parent)

  const selCl = lvl === 'checklists' ? (clRows.find(c => c.code === selKey) || clRows[0]) : null
  const selCp = lvl === 'checkpoints' ? (cps.find(r => r.id === selKey) || top[0]) : null

  const openCps = code => { setSelKey(null); setQ(''); setExpanded({}); go('checklists/' + code) }
  const backToLists = () => { setSelKey(clCode); setQ(''); go('checklists') }

  const nextCl = `CT${255 + (added.checklists || []).length}`
  const prefix = cl ? `CT${101 + Math.max(0, CHECKLISTS.findIndex(c => c.code === cl.code))}` : ''
  const nextCp = parent => parent ? `${parent.code}-${cps.filter(r => r.parent === parent.id).length + 1}` : `${prefix}-${cps.filter(r => !r.parent).length + 1}`

  const create = ({ names, type }) => {
    const parent = modal && modal.addTo ? cps.find(r => r.id === modal.addTo) : null
    setModal(null)
    if (lvl === 'checklists') {
      const made = names.map((name, i) => ({ code: `CT${255 + (added.checklists || []).length + i}`, name, cat: CATS[0][0], cps: 0, flow: 'Sequential', ver: 'v1.0', active: true, type }))
      setAdded(s => ({ ...s, checklists: [...(s.checklists || []), ...made] }))
      setSelKey(made[0].code); setShow('Active')
      return toast(`${made.length} checklist${made.length === 1 ? '' : 's'} created — Go to Checkpoints to add its items`)
    }
    const key = `cps:${cl.code}`
    let id = Date.now()
    const start = parent ? cps.filter(r => r.parent === parent.id).length : cps.filter(r => !r.parent).length
    const made = names.map((text, i) => ({
      id: id++, text, type, cat: null, parent: parent ? parent.id : null, hint: '', options: '', copyMode: 'All data', active: true,
      code: parent ? `${parent.code}-${start + i + 1}` : `${prefix}-${start + i + 1}`, seq: start + i + 1,
      mand: { checkpoint: 0, attachment: type === 'Approval' ? 1 : 0, observation: 0, communication: 0, reason: 0, correction: 0 },
    }))
    setAdded(s => ({ ...s, [key]: [...(s[key] || []), ...made] }))
    if (parent) setExpanded(e => ({ ...e, [parent.id]: true }))
    setSelKey(made[0].id); setShow('Active')
    toast(`${made.length} checkpoint${made.length === 1 ? '' : 's'} added`)
  }
  const copy = ({ src, ids }) => {
    setModal(null)
    if (lvl === 'checklists') {
      const s = CHECKLISTS.find(c => c.code === src)
      const made = { ...s, code: `CT${255 + (added.checklists || []).length}`, name: `${s.name} (copy)`, active: true }
      setAdded(a => ({ ...a, checklists: [...(a.checklists || []), made], [`src:${made.code}`]: src }))
      setSelKey(made.code)
      return toast(`Copied ${s.code} as ${made.code}`)
    }
    const srcRows = checkpointsOf(src)
    const pick = srcRows.filter(r => ids.includes(r.id) || ids.includes(r.parent))
    let id = Date.now()
    let n = cps.filter(r => !r.parent).length
    const map = {}
    const made = pick.map(r => {
      const nid = id++
      map[r.id] = nid
      if (!r.parent) n += 1
      return { ...r, id: nid, parent: r.parent ? map[r.parent] : null, code: r.parent ? null : `${prefix}-${n}` }
    })
    made.forEach(r => { if (r.parent) { const p = made.find(x => x.id === r.parent); const k = made.filter(x => x.parent === r.parent).indexOf(r) + 1; r.code = `${p.code}-${k}` } })
    setAdded(s => ({ ...s, [`cps:${cl.code}`]: [...(s[`cps:${cl.code}`] || []), ...made] }))
    toast(`${made.length} checkpoints copied from ${src}`)
  }

  const L = lvl === 'checklists' ? { one: 'Checklist', many: 'Checklists' } : { one: 'Checkpoint', many: 'Checkpoints' }
  const cpCount = c => (c.ftq ? c.cps : cpsOf(c.code).length)
  const catOpts = ftq ? [...new Set(FTQ_CHECKLISTS.map(c => c.cat))].sort() : CATS.map(t => t[0])

  return (
    <>
      <PageHead title={lvl === 'checklists' ? 'Checklist Setup' : <>{cl.name} ({cl.code}) › Checkpoints{' '}
        <button className="x" style={{ width: 26, height: 26, verticalAlign: 'middle', display: 'inline-flex' }} data-peek title="Preview checkpoints"
          aria-label="Preview checkpoints" onClick={e => openPeek(cl.code, e)}>{I('eye', 'sm')}</button></>}
        sub={lvl === 'checklists'
          ? (ftq ? `Read-only sample synced from FTQ360 on ${FTQ_SYNCED_AT}: all ${FTQ_CHECKLISTS.length} active checklists with real types, categories and counts. Checkpoints and access were synced for ${FTQ_SYNCED_CHECKPOINTS.length} of them (marked ✓).`
            : `310 checklists in FTQ360 (sample of ${CHECKLISTS.length}). A checklist is a template; each inspection copies it, so past inspections keep their version.`)
          : 'Headers group checkpoints. Dynamic buttons add their child checkpoints on site, e.g. one finding per defect.'}>
        {lvl === 'checkpoints' && <button className="btn sec" onClick={() => setModal('preview')}>{I('eye', 'sm')} Inspector view</button>}
        {lvl === 'checkpoints' && <button className="btn sec" onClick={backToLists}>{I('left', 'sm')} Back to Checklists</button>}
        <div style={{ position: 'relative', display: 'inline-flex' }}>
          <button className="btn pri" style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }} onClick={() => (ftq ? readOnly() : setModal('add'))}>{I('plus', 'sm')} Add New</button>
          <button className="btn pri" aria-label="More add options" style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderLeft: '1px solid rgba(255,255,255,.35)', padding: '0 8px' }}
            onClick={() => setAddMenu(!addMenu)}>{I('down', 'sm')}</button>
          {addMenu && (
            <div className="menu" style={{ top: 42 }} onMouseLeave={() => setAddMenu(false)}>
              <button onClick={() => { setAddMenu(false); ftq ? readOnly() : setModal('copy') }}>{I('list', 'sm')} {lvl === 'checklists' ? 'Browse Library' : 'Add from Checklist'}</button>
            </div>
          )}
        </div>
      </PageHead>

      {lvl === 'checkpoints' && (
        <div className="crumb" style={{ marginBottom: 12 }}>
          <span className="id" onClick={backToLists}>Checklists</span>{I('right', 'sm')}<span className="id" onClick={backToLists}>{cl.name}</span>{I('right', 'sm')}<b>Checkpoints</b>
        </div>
      )}

      <div className="split">
        <div className="card">
          <div className="ch">
            <div style={{ display: 'flex', gap: 8, flex: 1, flexWrap: 'wrap' }}>
              {lvl === 'checklists' && (
                <select className="in" style={{ width: 210 }} aria-label="Source" value={src}
                  onChange={e => { setSrc(e.target.value); setCat('All Categories'); setSelKey(null); setPeek(null) }}>
                  <option value="qcs">Source: QCS sample ({CHECKLISTS.length})</option>
                  <option value="ftq">Source: FTQ360 synced ({FTQ_CHECKLISTS.length})</option>
                </select>
              )}
              <input className="in" style={{ maxWidth: 240 }} placeholder={`Search ${L.many}…`} value={q} onChange={e => setQ(e.target.value)} />
              {lvl === 'checklists' && (
                <select className="in" style={{ width: 200 }} value={cat} onChange={e => setCat(e.target.value)}>
                  <option>All Categories</option>{catOpts.map(t => <option key={t}>{t}</option>)}
                </select>
              )}
              <select className="in" style={{ width: 120 }} value={show} onChange={e => setShow(e.target.value)}>
                <option>Active</option><option>Inactive</option><option>All</option>
              </select>
            </div>
            <span className="sub">{lvl === 'checklists' ? `${clRows.length} of ${allCl.length} checklists` : `${visible.length} of ${cps.length} checkpoints`}</span>
          </div>

          <div className="tw">
            {lvl === 'checklists' ? (
              <table className="t">
                <thead><tr><th>Checklist Name</th><th>Code</th><th>Checkpoints</th><th>Type</th><th>Category</th><th>Workflow</th><th>Version</th></tr></thead>
                <tbody>
                  {clRows.map(c => (
                    <tr key={c.code} className={c === selCl ? 'sel' : ''} style={{ cursor: 'pointer' }} onClick={() => setSelKey(c.code)}>
                      <td className="m"><span className={`dotc ${c.active ? '' : 'off'}`} />{c.name}
                        {c.ftq && FTQ_SYNCED_CHECKPOINTS.includes(c.code) && <span className="pill green" style={{ marginLeft: 6 }} title="Checkpoints and access synced">✓ synced</span>}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{c.code}</td>
                      <td><div style={{ display: 'inline-flex', alignItems: 'center', gap: 2, whiteSpace: 'nowrap' }}>
                        <button className="x" style={{ width: 24, height: 24, verticalAlign: 'middle', color: peek && peek.code === c.code ? 'var(--g900)' : 'var(--g400)' }}
                          data-peek title="Preview checkpoints" aria-label={`Preview checkpoints of ${c.name}`} onClick={e => openPeek(c.code, e)}>{I('eye', 'sm')}</button>
                        <span className="id" title="Open checkpoints" onClick={e => { e.stopPropagation(); openCps(c.code) }}>{cpCount(c)} Checkpoints</span>
                      </div></td>
                      <td>{c.type || typeOfChecklist(c)}</td>
                      <td>{c.ftq ? c.cat : catLabel((CATS.find(x => x[0] === c.cat) || [])[1])}</td>
                      <td>{c.ftq ? <span className="sub">—</span> : <span className={`pill ${c.flow === 'Sequential' ? '' : 'violet'}`}>{c.flow}</span>}</td>
                      <td>{c.ftq ? <span className="sub">FTQ360</span> : c.ver}</td>
                    </tr>
                  ))}
                  {!clRows.length && <tr><td colSpan={7} className="sub" style={{ textAlign: 'center', padding: 28 }}>No checklists match.</td></tr>}
                </tbody>
              </table>
            ) : (
              <table className="t">
                <thead><tr><th style={{ width: 54 }} /><th>Checkpoint Text</th><th>Code</th><th>Type</th><th>Category</th></tr></thead>
                <tbody>
                  {top.map(r => {
                    const dyn = kindOf(r.type) === 'dynamic'
                    const kids = visible.filter(k => k.parent === r.id)
                    const head = kindOf(r.type) === 'layout'
                    return (
                      <Fragment key={r.id}>
                        <tr className={r === selCp ? 'sel' : ''} style={{ cursor: 'pointer', background: head && r !== selCp ? 'var(--g50)' : undefined }} onClick={() => setSelKey(r.id)}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <span className="grab" title="Drag to reorder" style={{ color: 'var(--g300)', display: 'inline-flex' }}>{I('grip', 'sm')}</span>
                              {dyn && <button className="x" style={{ width: 22, height: 22 }} aria-label="Show child checkpoints"
                                onClick={e => { e.stopPropagation(); setExpanded(x => ({ ...x, [r.id]: !x[r.id] })) }}>{I(expanded[r.id] ? 'down' : 'right', 'sm')}</button>}
                            </div>
                          </td>
                          <td className="m" style={{ fontWeight: head ? 600 : undefined }}><span className={`dotc ${r.active ? '' : 'off'}`} />{r.text}
                            {dyn && <span className="sub"> · {cps.filter(k => k.parent === r.id).length} inside</span>}</td>
                          <td style={{ whiteSpace: 'nowrap' }}>{r.code}</td>
                          <td>{dyn ? <span className="pill violet">Dynamic button</span> : r.type === 'Approval' ? <span className="pill blue">Approval</span> : r.type}</td>
                          <td>{catLabel(r.cat)}</td>
                        </tr>
                        {dyn && expanded[r.id] && (
                          <>
                            {kids.map(k => (
                              <tr key={k.id} className={k === selCp ? 'sel' : ''} style={{ cursor: 'pointer' }} onClick={() => setSelKey(k.id)}>
                                <td />
                                <td style={{ paddingLeft: 36, fontWeight: kindOf(k.type) === 'layout' ? 600 : undefined }}><span className={`dotc ${k.active ? '' : 'off'}`} />{k.text}</td>
                                <td style={{ whiteSpace: 'nowrap' }}>{k.code}</td><td>{k.type}</td><td>{catLabel(k.cat)}</td>
                              </tr>
                            ))}
                            <tr><td /><td colSpan={4} style={{ paddingLeft: 36 }}>
                              <button className="lnk" onClick={() => (ftq ? readOnly() : setModal({ addTo: r.id }))}>{I('plus', 'sm')} Add dynamic Checkpoints</button>
                            </td></tr>
                          </>
                        )}
                      </Fragment>
                    )
                  })}
                  {!top.length && <tr><td colSpan={5} className="sub" style={{ textAlign: 'center', padding: 28 }}>
                    {cl && cl.ftq ? `This checklist has ${cl.cps} checkpoints in FTQ360, but only ${FTQ_SYNCED_CHECKPOINTS.length} checklists were synced in full (marked ✓ synced).`
                      : 'No checkpoints yet. Use Add New, or Add from Checklist to copy some.'}</td></tr>}
                </tbody>
              </table>
            )}
          </div>
          <div className="pag" style={{ justifyContent: 'flex-start' }}>
            <button className="lnk" onClick={() => (ftq ? readOnly() : setModal('add'))}>{I('plus', 'sm')} Add {L.many}</button>
          </div>
        </div>

        {lvl === 'checklists' && selCl && selCl.ftq && <FtqChecklistPanel key={selCl.code} c={selCl} onGo={() => openCps(selCl.code)}
          onProjects={() => setPicker({ code: selCl.code, kind: 'ftqProjects' })} />}
        {lvl === 'checklists' && selCl && !selCl.ftq && <ChecklistPanel key={selCl.code} c={selCl} n={cpCount(selCl)} onGo={() => openCps(selCl.code)}
          acc={accessOf(selCl)} onPick={kind => setPicker({ code: selCl.code, kind })}
          onToggle={() => setInactive(s => ({ ...s, [`cl:${selCl.code}`]: selCl.active }))} />}
        {lvl === 'checkpoints' && selCp && <CheckpointPanel key={selCp.id} r={selCp} cl={cl}
          onToggle={() => setInactive(s => ({ ...s, [`cp:${selCp.id}`]: selCp.active }))} onAddChild={() => (ftq ? readOnly() : setModal({ addTo: selCp.id }))} />}
        {lvl === 'checkpoints' && !selCp && <div className="card"><div className="cb sub" style={{ textAlign: 'center', padding: 40 }}>No checkpoint selected.</div></div>}
      </div>

      {(modal === 'add' || (modal && modal.addTo)) && <AddModal lvl={lvl} onClose={() => setModal(null)} onCreate={create}
        parent={modal.addTo ? cps.find(r => r.id === modal.addTo) : null}
        nextCode={lvl === 'checklists' ? nextCl : nextCp(modal.addTo ? cps.find(r => r.id === modal.addTo) : null)} />}
      {modal === 'copy' && <CopyModal lvl={lvl} current={cl && cl.code} onClose={() => setModal(null)} onCopy={copy} />}
      {modal === 'preview' && <Preview c={cl} rows={cps} onClose={() => setModal(null)} />}
      {picker && picker.kind === 'ftqProjects' && (() => {
        const names = FTQ_ACCESS[picker.code].projects
        return <AccessPicker title="Projects > Phases filter (synced from FTQ360)" column={`Project · ${names.length} of ${FTQ_TOTALS.projects} ticked in FTQ360`}
          rows={names.map(n => ({ key: n, label: n }))} selected={names} onClose={() => setPicker(null)}
          onSave={() => { setPicker(null); readOnly() }} />
      })()}
      {picker && picker.kind !== 'ftqProjects' && (() => {
        const c = allCl.find(x => x.code === picker.code)
        const cfg = {
          projects: ['Projects > Phases filter', 'Project', projectAccessRows()],
          parties: ['Resp. Parties filter', 'Responsible Party', partyAccessRows()],
          users: ['Inspectors filter', 'Inspector', userAccessRows()],
        }[picker.kind]
        return <AccessPicker title={cfg[0]} column={cfg[1]} rows={cfg[2]} selected={accessOf(c)[picker.kind]}
          onClose={() => setPicker(null)}
          onSave={(sel, n) => {
            setAccess(a => ({ ...a, [c.code]: { ...accessOf(c), [picker.kind]: sel } }))
            setPicker(null)
            const noun = { projects: ['project', 'projects'], parties: ['responsible party', 'responsible parties'], users: ['inspector', 'inspectors'] }[picker.kind]
            toast(`${c.code}: access saved for ${n} ${noun[n === 1 ? 0 : 1]}`)
          }} />
      })()}
      {peek && <QuickPreview c={allCl.find(x => x.code === peek.code)} rows={cpsOf(peek.code)} at={peek.at}
        all={peekAll} setAll={setPeekAll} onClose={() => setPeek(null)} />}
    </>
  )
}

/* ---------- detail panels ---------- */

/** Read-only panel for a checklist synced from FTQ360. */
function FtqChecklistPanel({ c, onGo, onProjects }) {
  const { toast } = useStore()
  const a = FTQ_ACCESS[c.code]
  const synced = FTQ_SYNCED_CHECKPOINTS.includes(c.code)
  const names = kind => toast(`${kind} names weren't synced: they are people's names. FTQ360 shows the count only here.`)
  return (
    <div className="card">
      <div className="ch" style={{ gap: 8 }}>
        <GoTo main="cps" opts={[]} label={() => `Checkpoints (${c.cps})`} onGo={onGo} />
        <span className="pill">FTQ360 · read-only</span>
      </div>
      <div className="cb" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <dl className="kv">
          <dt>Checklist Title</dt><dd>{c.name}</dd>
          <dt>Code</dt><dd>{c.code}</dd>
          <dt>Type</dt><dd>{c.type}</dd>
          <dt>Category</dt><dd>{c.cat}</dd>
          <dt>Checkpoints</dt><dd>{c.cps}{synced ? ' · synced in full' : ' · count only'}</dd>
        </dl>
        <div className="f">
          <label>Checklists Access</label>
          {a ? (
            <dl className="kv">
              <dt>Projects</dt><dd><span className="id" role="button" onClick={onProjects}>Some ({a.projects.length} of {FTQ_TOTALS.projects})</span></dd>
              <dt>Resp. Parties</dt><dd><span className="id" role="button" onClick={() => names('Responsible party')}>Some ({a.parties} of {FTQ_TOTALS.parties})</span></dd>
              <dt>Inspectors</dt><dd><span className="id" role="button" onClick={() => names('Inspector')}>Some ({a.inspectors} of {FTQ_TOTALS.inspectors})</span></dd>
            </dl>
          ) : <p className="sub" style={{ margin: 0 }}>Not synced for this checklist (minimum sync covered {FTQ_SYNCED_CHECKPOINTS.length} checklists).</p>}
        </div>
        <p className="sub">Synced from FTQ360 on {FTQ_SYNCED_AT}. Read-only: nothing here changes FTQ360 or the QCS sample.</p>
      </div>
    </div>
  )
}

function ChecklistPanel({ c, n, onGo, onToggle, acc, onPick }) {
  const d = detailsOf(c)
  const catCode = (CATS.find(x => x[0] === c.cat) || [])[1]
  return (
    <div className="card">
      <div className="ch" style={{ gap: 8 }}>
        <GoTo main="cps" opts={[]} label={() => `Checkpoints (${n})`} onGo={onGo} />
        <RowMenu name={c.code} onToggle={onToggle} />
      </div>
      <div className="cb" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <ActiveSwitch on={c.active} onToggle={onToggle} />
        <Field label="Checklist Title" v={c.name} />
        <Field label="Code" v={c.code} />
        <div className="g2e">
          <Pick label="Type" v={c.type || d.type} opts={CHECKLIST_TYPES} />
          <Pick label="Category" v={catLabel(catCode)} opts={CAT_OPTS} />
        </div>
        <Access title="Checklists Access" rows={[
          ['Projects', new Set([...acc.projects].map(k => k.split(':')[0])).size, PROJECTS.length, () => onPick('projects')],
          ['Resp. Parties', acc.parties.size, PARTIES.length, () => onPick('parties')],
          ['Inspectors', acc.users.size, ALL_USERS, () => onPick('users')]]} />
        <div className="f"><label>References</label><button className="lnk" style={{ padding: 0 }}>{I('plus', 'sm')} Add reference (file, link or note)</button></div>
        <More>
          <div className="g2e"><Field label="Sequence" v={String(d.sequence)} /><Field label="Version" v={d.version} /></div>
          <div className="g2e"><Field label="Author" v={d.author} /><div className="f"><label>Effective Date</label><input className="in" type="date" defaultValue={d.effective} /></div></div>
          <Field label="Approved By" v={d.approvedBy} />
          {[1, 2, 3, 4, 5].map(k => <Field key={k} label={`User Field ${k}`} />)}
        </More>
        <More title="QCS workflow (new in QCS)">
          <div className="f">
            <label>Workflow type</label>
            <select className="in" defaultValue={c.flow}>
              {['Sequential', 'Non-sequential', 'With prerequisites', 'Segmented'].map(o => <option key={o}>{o}</option>)}
            </select>
            <p className="hint">Prerequisites let some segments run in parallel while others wait.</p>
          </div>
          <div className="f"><label>Allowed checkpoint statuses</label><Buttons type="Quality" /></div>
          <Toggle label="Mandatory checkpoints must be answered before endorsing" on />
          <Toggle label="Require a photo for compliant and non-compliant checkpoints" on />
          <Toggle label="Lock segments to assigned personnel" on={c.flow !== 'Sequential'} />
        </More>
        <More title="Versions">
          <div className="tree">
            {VERSIONS(c).map(v => (
              <div className="trow" key={v[0]}>
                <b>{v[0]}</b><span className={`pill ${v[1] === 'Current' ? 'green' : ''}`}>{v[1]}</span>
                <span style={{ flex: 1 }}>{v[3]}</span><span className="sub">{v[2]}</span>
              </div>
            ))}
          </div>
        </More>
        <p className="sub">Changes save automatically and make a new version; past inspections keep theirs.</p>
      </div>
    </div>
  )
}

function CheckpointPanel({ r, cl, onToggle, onAddChild }) {
  const [type, setType] = useState(r.type)
  const k = kindOf(type)
  const dyn = k === 'dynamic'
  const answers = k === 'status' || k === 'data' || k === 'approval' || k === 'score'
  return (
    <div className="card">
      <div className="ch" style={{ gap: 8 }}>
        <h3>Checkpoint {r.code}</h3>
        <RowMenu name={r.code} onToggle={onToggle} />
      </div>
      <div className="cb" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <ActiveSwitch on={r.active} onToggle={onToggle} />
        <Field label="Checkpoint Text" v={r.text} area />
        <Field label="Code" v={r.code} />
        <div className="f">
          <label>Type</label>
          <select className="in" value={type} disabled={dyn && r.type === type} onChange={e => setType(e.target.value)}>
            {CP_TYPES.map(([g, ts]) => <optgroup key={g} label={g}>{ts.map(t => <option key={t}>{t}</option>)}</optgroup>)}
          </select>
        </div>
        <div className="f"><label>Inspector sees</label><Buttons type={type} /></div>
        <Pick label="Category" v={catLabel(r.cat)} opts={['(Same as Checklist)', ...CAT_OPTS, 'Signatory (sig)']} />
        {dyn && <button className="btn sec" onClick={onAddChild}>{I('plus', 'sm')} Add dynamic Checkpoints</button>}

        <More title="Behavior">
          {dyn && <Toggle label="Group with adjacent buttons" on={r.groupAdjacent} />}
          {dyn && <Toggle label="Use Once" on={r.useOnce} />}
          <Formula label="Visibility Formula" />
          <Formula label="Edit Access Formula" />
          <div className="f">
            <label>Copy mode</label>
            {(dyn ? ['All data (default)', 'Remove dynamically created items'] : ['All data (default)', 'All data, except attachments', 'Nothing (reset to original state)']).map((o, i) => (
              <label className="chk" key={o} style={{ marginBottom: 6 }}><input type="radio" name={`cm-${r.id}`} defaultChecked={r.copyMode === 'Nothing' ? i === 2 : r.copyMode.startsWith('All except') ? i === 1 : i === 0} /> {o}</label>
            ))}
            <p className="hint">What carries over when an inspection is duplicated.</p>
          </div>
        </More>
        {answers && <More title="Key Metrics"><p className="sub" style={{ margin: 0 }}>No Key Metrics are active for {cl.cat}. Set them up in System Tables → Key Metrics.</p></More>}
        {answers && (
          <More title="Note Options">
            <Field label="Default Note" v="" area />
            <Field label="Options" v={(r.options || '').split('|').filter(Boolean).join('\n')} ph="One option per line" area />
            <Toggle label="Auto options as Buttons" on={r.autoButtons} />
            <Formula label="Note Formula" />
          </More>
        )}
        {answers && (
          <More title="Mandatory Options">
            <Toggle label="Checkpoint" on={r.mand.checkpoint} hint="(must be answered)" />
            <Toggle label="Attachment" on={r.mand.attachment} hint={type === 'Approval' ? '(signature)' : '(photo or file)'} />
            <Toggle label="Observation Notes" on={r.mand.observation} />
            <Toggle label="Communication Notes" on={r.mand.communication} />
            <Toggle label="Reason Classification" on={r.mand.reason} />
            <Toggle label="Correction Classification" on={r.mand.correction} />
          </More>
        )}
        <div className="f"><label>References</label><button className="lnk" style={{ padding: 0 }}>{I('plus', 'sm')} Add reference</button></div>
        <More>
          <Toggle label="Job Ready" on={r.jobReady} hint="(checks prior work)" />
          <Field label="Sequence" v={String(r.seq)} />
        </More>
        {!r.parent && (
          <More title="QCS options (new in QCS)">
            <Field label="Hint shown to the inspector" v={r.hint} />
            <Field label="Segment locked to" v={r.lockedTo} ph="e.g. CAS Engineer" />
            <Field label="Prerequisite" v={r.prereq} ph="e.g. After: Formworks" />
          </More>
        )}
        <p className="sub">Changes save automatically.</p>
      </div>
    </div>
  )
}
