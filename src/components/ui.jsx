import { Fragment } from 'react'
import Select from './Select.jsx'
import { I } from '../icons.jsx'
import { ISTC, WF, WFL } from '../data.js'
import { useStore } from '../store.jsx'

/* ---------- pills ---------- */

export const WfPill = ({ w }) => (
  <span className={`pill ${WF[w]}`}><span className="d" />{WFL[w]}</span>
)

export const IsPill = ({ s }) => <span className={`pill ${ISTC[s] || ''}`}>{s}</span>

const CP_PILL = {
  FTQ: ['green', 'FTQ'], FIXED: ['blue', 'FIXED'], OPN: ['red', 'OPN'],
  NA: ['', 'NA'], PC: ['amber', 'PC'], ABR: ['dark', 'ABR'],
}

/** Checkpoint status pill (FTQ / FIXED / OPN / NA / PC / ABR). */
export function StPill({ s }) {
  const p = CP_PILL[s]
  if (!p) return <span className="sub">—</span>
  return <span className={`pill ${p[0]}`}>{p[1]}</span>
}

/* ---------- table footer ---------- */

export function Pag({ total }) {
  return (
    <div className="pag">
      Total {total.toLocaleString()} items <span style={{ width: 8 }} />
      {I('left', 'sm')}<b className="on">1</b><b>2</b><b>3</b><span>•••</span>
      <b>{Math.max(4, Math.ceil(total / 10))}</b>{I('right', 'sm')}
      <span className="ps">10 / page ⌄</span>
    </div>
  )
}

/* ---------- form fields ---------- */

/** Field label; `*` in the label text is rendered as the required marker. */
const Label = ({ text }) => {
  const req = text.endsWith(' *')
  return <label>{req ? text.slice(0, -2) : text} {req && <i>*</i>}</label>
}

export const FIn = ({ label, ph, v = '' }) => (
  <div className="f"><Label text={label} /><input className="in" placeholder={ph} defaultValue={v} /></div>
)

export const FSel = ({ label, opts }) => (
  <div className="f">
    <Label text={label} />
    <Select className="in">{opts.map((o, i) => <option key={i}>{o}</option>)}</Select>
  </div>
)

/** Collapsible "Search Filters" card. `children` are the fields. */
export function FilterCard({ children }) {
  const { S, set } = useStore()
  return (
    <div className="card">
      <div className="ch collapse" onClick={() => set({ filters: !S.filters })}
        style={S.filters ? undefined : { borderBottom: 0 }}>
        <h3>{I('filter')} Search Filters</h3>{I(S.filters ? 'up' : 'down')}
      </div>
      {S.filters && (
        <div className="cb">
          <div className="fl">
            {children}
            <div className="fbar">
              <button className="btn ter">{I('reset', 'sm')} Reset</button>
              <button className="btn pri" style={{ minWidth: 120 }}>{I('search', 'sm')} Search</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- segmented control ---------- */

/** `k` is the state key it drives; `opts` are `[value, label]` pairs. */
export function Seg({ k, opts }) {
  const { S, set } = useStore()
  return (
    <div className="seg">
      {opts.map(o => (
        <button key={o[0]} className={S[k] === o[0] ? 'on' : ''} onClick={() => set({ [k]: o[0] })}>{o[1]}</button>
      ))}
    </div>
  )
}

/* ---------- chart primitives ---------- */

/** Horizontal bar list. `rows` are `[label, value]` pairs. */
export function Bars({ rows, cls = '', suffix = '' }) {
  const mx = Math.max(...rows.map(r => r[1]), 1)
  return (
    <div className="bars">
      {rows.map((r, i) => (
        <div className="bar" key={i}>
          <span title={r[0]}>{r[0]}</span>
          <div className="tr"><i className={cls} style={{ width: `${r[1] / mx * 100}%` }} /></div>
          <b>{typeof r[1] === 'number' ? r[1].toLocaleString() : r[1]}{suffix}</b>
        </div>
      ))}
    </div>
  )
}

/** Dashboard tile: titled card with a download button. */
export const Tile = ({ t, children }) => (
  <div className="card">
    <div className="ch"><h3>{t}</h3><button className="x" title="Download">{I('dl', 'sm')}</button></div>
    <div className="cb">{children}</div>
  </div>
)

/* ---------- page header ---------- */

export const PageHead = ({ title, sub, children }) => (
  <div className="ph">
    <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
    {children && <div className="acts">{children}</div>}
  </div>
)

export { Fragment }
