import { useState } from 'react'
import Select from '../components/Select.jsx'
import { I } from '../icons.jsx'
import { PARTIES } from '../data.js'
import { FTQ_CHECKLISTS } from '../ftq360Sync.js'
import { useStore } from '../store.jsx'
import { ActiveSwitch, More } from '../components/setupUi.jsx'
import { PLAN_DEF, ftqChecklistLabel, inspTypeFor, planItemsOf } from '../setup.js'

/*
 * ITP Template Setup, following FTQ360 (/NewSettings/PlanSetup):
 *   Plan Templates → Go to Plan Items
 * Left: the list for the current level. Right: the selected row's panel, which saves as you edit.
 */

const CL_LABEL = Object.fromEntries(FTQ_CHECKLISTS.map(c => [c.code, ftqChecklistLabel(c)]))
const CL_OPTS = [...FTQ_CHECKLISTS].sort((a, b) => CL_LABEL[a.code].localeCompare(CL_LABEL[b.code]))
const clLabel = code => CL_LABEL[code] || '(All)'
const INSP_TYPES = [...new Set(['QMD', 'CQC', 'TNC', 'SFT', 'PCG', 'LNG'].map(p => inspTypeFor(`${p}-`)))].filter(Boolean)
const MAX = 20
/** Next number after the highest `<prefix>-<n>` in use. */
const nextNo = (rows, prefix) => 1 + Math.max(0, ...rows.map(r => r.code.startsWith(`${prefix}-`) ? parseInt(r.code.slice(prefix.length + 1), 10) || 0 : 0))

const Text = ({ label, value, onChange, area, type = 'text' }) => (
  <div className="f">
    <label>{label}</label>
    {area ? <textarea className="in" rows={2} value={value} placeholder={label} onChange={e => onChange(e.target.value)} />
      : <input className="in" type={type} min={type === 'number' ? 1 : undefined} value={value} placeholder={label} onChange={e => onChange(e.target.value)} />}
  </div>
)
const Choice = ({ label, value, opts, onChange }) => (
  <div className="f">
    <label>{label}</label>
    <Select className="in" value={value} onChange={e => onChange(e.target.value)}>
      {opts.map(o => <option key={o} value={o}>{o}</option>)}
    </Select>
  </div>
)
const ChecklistPick = ({ value, onChange }) => (
  <div className="f">
    <label>Checklist</label>
    <Select className="in" value={value} onChange={e => onChange(e.target.value)}>
      <option value="">(All)</option>
      {CL_OPTS.map(c => <option key={c.code} value={c.code}>{CL_LABEL[c.code]}</option>)}
    </Select>
  </div>
)

function Menu({ items }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ position: 'relative' }}>
      <button className="x" aria-label="More actions" onClick={() => setOpen(!open)}>{I('dots')}</button>
      {open && (
        <div className="menu" onMouseLeave={() => setOpen(false)}>
          {items.map(([ic, t, fn]) => <button key={t} onClick={() => { setOpen(false); fn() }}>{I(ic, 'sm')} {t}</button>)}
        </div>
      )}
    </div>
  )
}

/* ---------- Add New ---------- */

function AddModal({ level, nextCode, taken, onClose, onCreate }) {
  const items = level === 'items'
  const one = items ? 'Plan Item' : 'Plan Template'
  const [title, setTitle] = useState('')
  const [count, setCount] = useState('1')
  const [code, setCode] = useState(nextCode)
  const [checklist, setChecklist] = useState('')
  const [err, setErr] = useState('')
  const create = () => {
    const names = title.split('\n').map(s => s.trim()).filter(Boolean)
    const n = items ? parseInt(count, 10) || 0 : names.length
    if (n < 1 || n > MAX) return setErr(items ? `Enter a number from 1 to ${MAX}.` : `Enter 1 to ${MAX} names, one per line.`)
    if (!code.trim()) return setErr('Enter a code.')
    // The first row takes the typed code; the rest count up from its trailing number.
    const m = code.trim().match(/^(.*?)(\d+)$/)
    const codes = Array.from({ length: n }, (_, i) => (i === 0 ? code.trim() : m ? `${m[1]}${+m[2] + i}` : `${code.trim()}-${i + 1}`))
    const dup = codes.find(c => taken.includes(c))
    if (dup) return setErr(`Code ${dup} is already in use.`)
    onCreate(codes, names, checklist)
  }
  return (
    <div className="ov" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="mo">
        <div className="mh"><h3>Add {one}</h3><button className="x" aria-label="Close" onClick={onClose}>{I('x')}</button></div>
        <div className="mb">
          {items ? <Text label="Plan items to create" type="number" value={count} onChange={setCount} />
            : <div className="f"><label>Title <i>*</i></label>
                <textarea className="in" rows={4} value={title} onChange={e => { setTitle(e.target.value); setErr('') }}
                  placeholder={`If multiple Plan Templates will be created, add one line per each Plan Template (up to ${MAX}).`} /></div>}
          <Text label="Code" value={code} onChange={v => { setCode(v); setErr('') }} />
          {items && <ChecklistPick value={checklist} onChange={setChecklist} />}
          {err && <p className="sub" role="alert" style={{ color: 'var(--er500)' }}>{err}</p>}
        </div>
        <div className="mf">
          <button className="btn sec" onClick={onClose}>Cancel</button>
          <button className="btn pri" onClick={create}>Create {one}</button>
        </div>
      </div>
    </div>
  )
}

/* ---------- page ---------- */

export default function Plans() {
  const { toast } = useStore()
  const [plans, setPlans] = useState(() => PLAN_DEF.map(([code, name, phase, , desc]) => ({ id: code, code, name, desc, phase })))
  const [items, setItems] = useState(() => Object.fromEntries(PLAN_DEF.map(([code]) => [code, planItemsOf(code).map(r => ({ ...r, id: r.code }))])))
  const [planId, setPlanId] = useState(null)   // set = showing that template's Plan Items
  const [sel, setSel] = useState([])           // selected row ids
  const [q, setQ] = useState('')
  const [show, setShow] = useState('Active')
  const [desc, setDesc] = useState(false)      // name sort direction
  const [adding, setAdding] = useState(false)

  const plan = plans.find(p => p.id === planId)
  const one = plan ? 'Plan Item' : 'Plan Template'
  const many = `${one}s`
  const all = plan ? items[plan.id] || [] : plans
  const hit = r => `${plan ? clLabel(r.checklist) : r.name} ${r.code} ${plan ? r.notes : r.desc}`.toLowerCase().includes(q.trim().toLowerCase())
  const rows = plan ? all.filter(r => hit(r) && (show === 'All' || (show === 'Active') === r.active))
    : all.filter(hit).sort((a, b) => a.name.localeCompare(b.name) * (desc ? -1 : 1))
  const picked = rows.filter(r => sel.includes(r.id))
  const row = picked.length === 1 ? picked[0] : null

  const save = fn => (plan ? setItems(s => ({ ...s, [plan.id]: fn(s[plan.id] || []) })) : setPlans(fn))
  const edit = patch => save(rs => rs.map(r => (r.id === row.id ? { ...r, ...patch } : r)))
  const goTo = id => { setPlanId(id); setSel([]); setQ(''); setShow('Active') }
  const pick = r => setSel(s => (plan ? (s.includes(r.id) ? s.filter(x => x !== r.id) : [...s, r.id]) : s.includes(r.id) ? [] : [r.id]))
  const prefix = plan ? plan.code : 'P'
  // P-9 … P-12 are taken in the live account, so new templates start at P-13.
  const nextCode = `${prefix}-${plan ? nextNo(all, prefix) : Math.max(13, nextNo(all, prefix))}`

  const create = (codes, names, checklist) => {
    const made = codes.map((code, i) => ({ id: `new-${Date.now()}-${i}`, code, ...(plan
      ? { checklist, notes: '', qty: '1', party: '(All)', affiliation: '(All)', inspType: '(All)', active: true }
      : { name: names[i], desc: '', phase: null }) }))
    save(rs => [...rs, ...made])
    setAdding(false); setQ(''); setShow('Active'); setSel([made[0].id])
    toast(`${made.length} ${made.length === 1 ? one : many} created`)
  }
  const duplicate = () => {
    const id = `new-${Date.now()}`
    save(rs => [...rs, { ...row, id, code: nextCode, ...(plan ? {} : { name: `${row.name} (copy)`, phase: null }) }])
    if (!plan) setItems(s => ({ ...s, [id]: (s[row.id] || []).map((r, i) => ({ ...r, id: `${id}-${i}`, code: `${nextCode}-${i + 1}` })) }))
    setSel([id]); toast(`${row.code} duplicated as ${nextCode}`)
  }
  const remove = () => {
    if (!plan && row.phase) return toast(`${row.code} is used by project phases, so it can't be deleted.`)
    save(rs => rs.filter(r => r.id !== row.id)); setSel([]); toast(`${row.code} deleted`)
  }

  const cols = plan ? ['Code', 'Checklist', 'Notes', 'Qty', 'Responsible Party'] : ['Plan Template Name', 'Code', 'Description']
  const cells = r => (plan
    ? [<span style={{ whiteSpace: 'nowrap' }}><span className={`dotc ${r.active ? '' : 'off'}`} />{r.code}</span>, clLabel(r.checklist), r.notes, r.qty, r.party]
    : [<><span className="dotc" />{r.name}</>, r.code, r.desc])
  const allOn = rows.length > 0 && picked.length === rows.length

  return (
    <>
      <div className="split">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, minHeight: 36 }}>
            <h1 style={{ fontSize: 20, fontWeight: 600, flex: 1, margin: 0 }}>{plan ? `${plan.name} (${plan.code}) > Plan Items` : 'Plan Templates'}</h1>
            {plan && <button className="btn pri" onClick={() => goTo(null)}>Back to Plan Templates</button>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            <button className="btn pri" onClick={() => setAdding(true)}>Add New</button>
            <button className="btn sec" disabled style={{ opacity: picked.length ? 1 : .6 }}>Selected: {picked.length} {picked.length === 1 ? one : many}</button>
            {plan && <button className="btn sec" title="Reorder" aria-label="Reorder" onClick={() => toast('Drag rows to change the sequence')} style={{ padding: '0 10px' }}>{I('grip', 'sm')}</button>}
            <span style={{ flex: 1 }} />
            {plan && <label className="sub" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>Show:
              <Select className="in" style={{ width: 100, height: 32 }} value={show} onChange={e => { setShow(e.target.value); setSel([]) }}>
                <option>Active</option><option>Inactive</option><option>All</option>
              </Select>
            </label>}
            <input className="in" style={{ width: 220 }} aria-label={`Search ${many}`} placeholder={`Search ${many}...`} value={q} onChange={e => { setQ(e.target.value); setSel([]) }} />
          </div>
          <div className="card" style={{ marginTop: 0 }}>
            <div className="tw">
              <table className="t">
                <thead><tr>
                  <th style={{ width: 36 }}>{plan && <input type="checkbox" aria-label="Select all" checked={allOn}
                    ref={el => { if (el) el.indeterminate = picked.length > 0 && !allOn }} onChange={() => setSel(allOn ? [] : rows.map(r => r.id))} />}</th>
                  {cols.map((c, i) => (
                    <th key={c}>{!plan && i === 0
                      ? <button style={{ font: 'inherit', color: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 4 }} onClick={() => setDesc(!desc)}>{c} {I(desc ? 'down' : 'up2', 'sm')}</button>
                      : c}</th>
                  ))}
                  <th style={{ width: 36 }}><span title="Columns">{I('cog', 'sm')}</span></th>
                </tr></thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.id} className={sel.includes(r.id) ? 'sel' : ''} style={{ cursor: 'pointer' }} onClick={() => pick(r)}>
                      <td><input type={plan ? 'checkbox' : 'radio'} aria-label={`Select ${r.name || r.code}`} checked={sel.includes(r.id)} readOnly /></td>
                      {cells(r).map((c, j) => <td key={j} className={j === 0 ? 'm' : ''}>{c}</td>)}
                      <td />
                    </tr>
                  ))}
                  {!rows.length && <tr><td colSpan={cols.length + 2} className="sub" style={{ textAlign: 'center' }}>No {many} to show.</td></tr>}
                  <tr><td colSpan={cols.length + 2}>
                    <button className="lnk" onClick={() => setAdding(true)}>{I('plus', 'sm')} Add {one}</button>
                  </td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {row ? (
          <div className="card" key={row.id}>
            <div className="ch" style={{ gap: 8 }}>
              {plan ? <span /> : <button className="btn pri" onClick={() => goTo(row.id)}>Go to Plan Items</button>}
              <Menu items={[['copy', 'Duplicate', duplicate],
                ...(plan ? [['lock', row.active ? 'Deactivate' : 'Activate', () => edit({ active: !row.active })]] : []),
                ['trash', 'Delete', remove]]} />
            </div>
            <div className="cb" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {plan ? <>
                <ActiveSwitch on={row.active} onToggle={() => edit({ active: !row.active })} />
                <Text label="Code" value={row.code} onChange={code => edit({ code })} />
                <ChecklistPick value={row.checklist} onChange={checklist => edit({ checklist })} />
                <Text label="Notes" area value={row.notes} onChange={notes => edit({ notes })} />
                <Text label="Num. of Inspections" type="number" value={row.qty} onChange={qty => edit({ qty })} />
                <Choice label="Responsible Party" value={row.party} opts={['(All)', ...PARTIES.map(p => `${p.n} (${p.c})`)]} onChange={party => edit({ party })} />
                <Choice label="Insp. Affiliation" value={row.affiliation} opts={['(All)', 'QMD', 'Construction']} onChange={affiliation => edit({ affiliation })} />
                <Choice label="Insp. Type" value={row.inspType} opts={['(All)', ...INSP_TYPES]} onChange={inspType => edit({ inspType })} />
                <More><Text label="Sequence" value={row.seq ?? String(all.indexOf(row) + 1)} onChange={seq => edit({ seq })} /></More>
              </> : <>
                <Text label="Plan Template Name" value={row.name} onChange={name => edit({ name })} />
                <Text label="Code" value={row.code} onChange={code => edit({ code })} />
                <Text label="Description" area value={row.desc} onChange={d => edit({ desc: d })} />
              </>}
            </div>
          </div>
        ) : (
          <div className="card"><div className="cb" style={{ textAlign: 'center', padding: '28px 20px' }}>
            <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 12px', paddingBottom: 12, borderBottom: '1px solid var(--g200)' }}>
              {all.length} {all.length === 1 ? one : many}{rows.length !== all.length && ` (${rows.length} listed)`}</h2>
            <p className="sub">{picked.length > 1 ? `${picked.length} ${many} selected.` : `No ${many} selected yet - start by clicking a ${one} row.`}</p>
          </div></div>
        )}
      </div>

      {adding && <AddModal level={plan ? 'items' : 'templates'} nextCode={nextCode} taken={all.map(r => r.code)} onClose={() => setAdding(false)} onCreate={create} />}
    </>
  )
}
