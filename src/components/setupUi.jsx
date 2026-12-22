import { useEffect, useRef, useState } from 'react'
import Select from './Select.jsx'
import { I } from '../icons.jsx'
import { useStore } from '../store.jsx'

/* Shared pieces of the FTQ360-style setup screens (Project Setup, Checklist Setup):
   a list on the left, the selected row's detail panel on the right. */

export const Field = ({ label, v, ph, area }) => (
  <div className="f">
    <label>{label}</label>
    {area ? <textarea className="in" rows={2} defaultValue={v} placeholder={ph || label} />
      : <input className="in" defaultValue={v} placeholder={ph || label} />}
  </div>
)
export const Pick = ({ label, v, opts }) => (
  <div className="f">
    <label>{label}</label>
    <Select className="in" defaultValue={v}>{opts.map(o => <option key={o}>{o}</option>)}</Select>
  </div>
)
export const ActiveSwitch = ({ on, onToggle, note }) => (
  <label className="chk" style={{ cursor: 'pointer' }} onClick={onToggle}>
    <span className={`switch ${on ? 'on' : ''}`} /> Active {note && <span>{note}</span>}
  </label>
)
export function More({ title = 'Additional Details', children }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button className="lnk" style={{ padding: '4px 0', fontWeight: 600, color: 'var(--g700)' }} onClick={() => setOpen(!open)}>
        {title} {I(open ? 'up' : 'down', 'sm')}
      </button>
      {open && <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>{children}</div>}
    </div>
  )
}
/** "Access to …" counts, as in FTQ360's panels. */
export const Access = ({ title, rows }) => {
  const { toast } = useStore()
  return (
    <div className="f">
      <label>{title}</label>
      <dl className="kv">
        {rows.map(([k, n, of, onOpen]) => (
          <FragmentKV key={k} k={k} v={<span className="id" role="button" tabIndex={0}
            onClick={() => (onOpen ? onOpen() : toast(`${k} access opens a pick list`))}
            onKeyDown={e => { if (e.key === 'Enter' && onOpen) onOpen() }}>{n === 0 ? `None (0 of ${of})` : n >= of ? `All (${of})` : `Some (${n} of ${of})`}</span>} />
        ))}
      </dl>
    </div>
  )
}
export const FragmentKV = ({ k, v }) => <><dt>{k}</dt><dd>{v}</dd></>

/** Split "Go to …" button with a dropdown, like FTQ360's. */
export function GoTo({ main, opts, label, onGo }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}>
      <button className="btn pri" style={opts.length ? { borderTopRightRadius: 0, borderBottomRightRadius: 0 } : undefined} onClick={() => (main ? onGo(main) : setOpen(!open))}>
        Go to {main ? label(main) : '...'}
      </button>
      {opts.length > 0 && <button className="btn pri" style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderLeft: '1px solid rgba(255,255,255,.35)', padding: '0 8px' }}
        aria-label="More destinations" onClick={() => setOpen(!open)}>{I('down', 'sm')}</button>}
      {open && (
        <div className="menu" style={{ left: 0, right: 'auto', top: 42 }} onMouseLeave={() => setOpen(false)}>
          {opts.map(o => <button key={o} onClick={() => { setOpen(false); onGo(o) }}>{I('list', 'sm')} {label(o)}</button>)}
        </div>
      )}
    </div>
  )
}
export function RowMenu({ name, onToggle }) {
  const { toast } = useStore()
  const [open, setOpen] = useState(false)
  return (
    <div style={{ position: 'relative' }}>
      <button className="x" aria-label="More actions" onClick={() => setOpen(!open)}>{I('dots')}</button>
      {open && (
        <div className="menu" onMouseLeave={() => setOpen(false)}>
          <button onClick={() => { setOpen(false); toast(`${name} duplicated`) }}>{I('copy', 'sm')} Duplicate</button>
          <button onClick={() => { setOpen(false); onToggle() }}>{I('lock', 'sm')} Deactivate / Activate</button>
          <button onClick={() => { setOpen(false); toast(`${name} can't be deleted — it has inspections. Deactivate it instead.`) }}>{I('x', 'sm')} Delete</button>
        </div>
      )}
    </div>
  )
}


/** Switch with a label that keeps its own on/off state (FTQ360 option toggles). */
export function Toggle({ label, on = false, hint }) {
  const [v, setV] = useState(!!on)
  return (
    <label className="chk" style={{ cursor: 'pointer' }} onClick={() => setV(!v)}>
      <span className={`switch ${v ? 'on' : ''}`} /> {label}{hint && <span className="sub"> {hint}</span>}
    </label>
  )
}

/** Checkbox that can show the "some selected" (–) state. */
function TriBox({ state, onChange, label }) {
  const ref = useRef(null)
  useEffect(() => { if (ref.current) ref.current.indeterminate = state === 'some' }, [state])
  return <input ref={ref} type="checkbox" aria-label={label} checked={state === 'all'} onChange={onChange} />
}

/**
 * FTQ360's access filter ("Projects > Phases filter", "Resp. Parties filter", "Inspectors filter").
 * rows: [{ key, label, sub, children?: [{ key, label, sub }] }]. Selection is a Set of leaf keys
 * (phase keys for projects). A parent shows ✓ when all its children are ticked and – when some are.
 */
export function AccessPicker({ title, column, rows, selected, onClose, onSave }) {
  const [sel, setSel] = useState(() => new Set(selected))
  const [q, setQ] = useState('')
  const [open, setOpen] = useState({})
  const leaves = r => (r.children && r.children.length ? r.children.map(c => c.key) : [r.key])
  const stateOf = keys => { const n = keys.filter(k => sel.has(k)).length; return n === 0 ? 'none' : n === keys.length ? 'all' : 'some' }
  const toggle = keys => setSel(s => {
    const next = new Set(s)
    const on = stateOf(keys) !== 'all'
    keys.forEach(k => (on ? next.add(k) : next.delete(k)))
    return next
  })
  const ql = q.toLowerCase()
  const shown = rows.filter(r => !q || `${r.label} ${r.sub || ''}`.toLowerCase().includes(ql) ||
    (r.children || []).some(c => c.label.toLowerCase().includes(ql)))
  const allKeys = shown.flatMap(leaves)
  const count = rows.filter(r => stateOf(leaves(r)) !== 'none').length
  return (
    <div className="ov" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="mo" style={{ width: 560 }}>
        <div className="mh"><h3>{title}</h3><button className="x" onClick={onClose}>{I('x')}</button></div>
        <div className="mb" style={{ gap: 10 }}>
          <input className="in" placeholder="Search" value={q} onChange={e => setQ(e.target.value)} autoFocus />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 4px', borderBottom: '1px solid var(--g200)', fontSize: 13, color: 'var(--g600)' }}>
            <span style={{ width: 18 }} />
            <TriBox state={stateOf(allKeys)} onChange={() => toggle(allKeys)} label="Select all" />
            <b style={{ flex: 1, fontWeight: 600 }}>Access · {column}</b>
            <span>{count} selected</span>
          </div>
          <div style={{ maxHeight: 380, overflow: 'auto' }}>
            {shown.map(r => {
              const kids = r.children || []
              const keys = leaves(r)
              const ex = open[r.key] || (q && kids.some(c => c.label.toLowerCase().includes(ql)))
              return (
                <div key={r.key}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 4px', borderBottom: '1px solid var(--g100)' }}>
                    {kids.length ? <button className="x" style={{ width: 18, height: 18 }} aria-label={`Show phases of ${r.label}`}
                      onClick={() => setOpen(o => ({ ...o, [r.key]: !o[r.key] }))}>{I(ex ? 'down' : 'right', 'sm')}</button> : <span style={{ width: 18 }} />}
                    <TriBox state={stateOf(keys)} onChange={() => toggle(keys)} label={r.label} />
                    <span style={{ flex: 1, cursor: 'pointer' }} onClick={() => toggle(keys)}>
                      <span style={{ color: 'var(--p500)', fontWeight: 500 }}>{r.label}</span>
                      {r.sub && <div className="sub">{r.sub}</div>}
                    </span>
                    {kids.length > 0 && <span className="sub">{keys.filter(k => sel.has(k)).length}/{kids.length}</span>}
                  </div>
                  {ex && kids.map(c => (
                    <label key={c.key} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 4px 5px 50px', borderBottom: '1px solid var(--g100)', cursor: 'pointer', fontSize: 13 }}>
                      <input type="checkbox" checked={sel.has(c.key)} onChange={() => toggle([c.key])} />
                      <span style={{ flex: 1 }}><b style={{ fontWeight: 500 }}>{c.label}</b>{c.sub && <div className="sub">{c.sub}</div>}</span>
                    </label>
                  ))}
                </div>
              )
            })}
            {!shown.length && <p className="sub" style={{ textAlign: 'center', padding: 20 }}>Nothing matches “{q}”.</p>}
          </div>
        </div>
        <div className="mf">
          <button className="btn sec" onClick={onClose}>Cancel</button>
          <button className="btn pri" onClick={() => onSave(sel, count)}>Continue</button>
        </div>
      </div>
    </div>
  )
}
