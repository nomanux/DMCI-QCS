import { useState } from 'react'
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
    <select className="in" defaultValue={v}>{opts.map(o => <option key={o}>{o}</option>)}</select>
  </div>
)
export const ActiveSwitch = ({ on, onToggle }) => (
  <label className="chk" style={{ cursor: 'pointer' }} onClick={onToggle}>
    <span className={`switch ${on ? 'on' : ''}`} /> Active <span className="sub">(does not change access to past inspections)</span>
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
        {rows.map(([k, n, of]) => (
          <FragmentKV key={k} k={k} v={<span className="id" onClick={() => toast(`${k} access opens a pick list`)}>{n >= of ? `All (${of})` : `Some (${n} of ${of})`}</span>} />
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
      <button className="btn pri" style={opts.length ? { borderTopRightRadius: 0, borderBottomRightRadius: 0 } : undefined} onClick={() => onGo(main)}>
        Go to {label(main)}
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
