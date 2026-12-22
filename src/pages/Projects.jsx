import { useState } from 'react'
import { I } from '../icons.jsx'
import { CHECKLISTS, PARTIES, PEOPLE, PROJECTS } from '../data.js'
import { go, useStore } from '../store.jsx'
import { PageHead } from '../components/ui.jsx'
import {
  PLAN_DEF, planLabel, phasesOf, locsOf, equipOf, itpsOf, INSPECTORS, inspTypeFor,
} from '../setup.js'

/*
 * Project Setup, following FTQ360's flow (see database/FTQ360-MAPPING.md §1b):
 *   Projects → Phases (each linked to an ITP template) → Locations · Equipment · ITPs
 * Left: the list for the current level. Right: the selected row's detail panel, which
 * saves as you edit (as FTQ360 does). "Add New" takes one name per line for bulk creation.
 */

const LEVEL = {
  projects:  { one: 'Project',   many: 'Projects',  max: 20 },
  phases:    { one: 'Phase',     many: 'Phases',    max: 20 },
  locations: { one: 'Location',  many: 'Locations', max: 50 },
  equipment: { one: 'Equipment', many: 'Equipment', max: 100 },
  itps:      { one: 'ITP',       many: 'ITPs',      max: 50 },
}
const DIVISIONS = ['Construction', 'QMD']
const ALL = v => v || '(All)'
const low = L => L.many === 'ITPs' ? 'ITPs' : L.many.toLowerCase()

/* ---------- small building blocks ---------- */

const Field = ({ label, v, ph, area }) => (
  <div className="f">
    <label>{label}</label>
    {area ? <textarea className="in" rows={2} defaultValue={v} placeholder={ph || label} />
      : <input className="in" defaultValue={v} placeholder={ph || label} />}
  </div>
)
const Pick = ({ label, v, opts }) => (
  <div className="f">
    <label>{label}</label>
    <select className="in" defaultValue={v}>{opts.map(o => <option key={o}>{o}</option>)}</select>
  </div>
)
const ActiveSwitch = ({ on, onToggle }) => (
  <label className="chk" style={{ cursor: 'pointer' }} onClick={onToggle}>
    <span className={`switch ${on ? 'on' : ''}`} /> Active <span className="sub">(does not change access to past inspections)</span>
  </label>
)
function More({ title = 'Additional Details', children }) {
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
const Access = ({ title, rows }) => {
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
const FragmentKV = ({ k, v }) => <><dt>{k}</dt><dd>{v}</dd></>

/** Split "Go to …" button with a dropdown, like FTQ360's. */
function GoTo({ main, opts, onGo }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}>
      <button className="btn pri" style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }} onClick={() => onGo(main)}>
        Go to {LEVEL[main].many}
      </button>
      <button className="btn pri" style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderLeft: '1px solid rgba(255,255,255,.35)', padding: '0 8px' }}
        aria-label="More destinations" onClick={() => setOpen(!open)}>{I('down', 'sm')}</button>
      {open && (
        <div className="menu" style={{ left: 0, right: 'auto', top: 42 }} onMouseLeave={() => setOpen(false)}>
          {opts.map(o => <button key={o} onClick={() => { setOpen(false); onGo(o) }}>{I('list', 'sm')} {LEVEL[o].many}</button>)}
        </div>
      )}
    </div>
  )
}
function RowMenu({ name, onToggle }) {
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

/* ---------- Add New (bulk) ---------- */

function AddModal({ lvl, nextCode, phases, plan, onClose, onCreate }) {
  const L = LEVEL[lvl]
  const [title, setTitle] = useState('')
  const [count, setCount] = useState(1)
  const [checklist, setChecklist] = useState('(All)')
  const [err, setErr] = useState(false)
  const lines = title.split('\n').map(s => s.trim()).filter(Boolean)
  const planCls = CHECKLISTS.filter(c => ((PLAN_DEF.find(p => p[0] === plan) || [])[3] || []).includes(c.cat))

  const create = () => {
    if (lvl === 'itps') return onCreate({ count: Math.max(1, +count || 1), checklist })
    if (!lines.length || lines.length > L.max) return setErr(true)
    onCreate({ names: lines })
  }
  return (
    <div className="ov" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="mo" style={{ width: 560 }}>
        <div className="mh"><h3>Add {L.one}</h3><button className="x" onClick={onClose}>{I('x')}</button></div>
        <div className="mb">
          {lvl === 'projects' && <Pick label="Division" opts={DIVISIONS} />}
          {lvl === 'itps' ? (
            <>
              <div className="f"><label>ITPs to create</label><input className="in" type="number" min="1" value={count} onChange={e => setCount(e.target.value)} /></div>
              <div className="f"><label>Code</label><input className="in" defaultValue={nextCode} /></div>
              <div className="f">
                <label>Checklist</label>
                <select className="in" value={checklist} onChange={e => setChecklist(e.target.value)}>
                  <option>(All)</option>
                  {CHECKLISTS.map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
                </select>
                <p className="sub" style={{ marginTop: 6 }}>(All) adds one ITP for each checklist in this phase's template that isn't listed yet ({planCls.length} in {plan || 'no template'}).</p>
              </div>
            </>
          ) : (
            <>
              <div className="f">
                <label>Title <i>*</i></label>
                <textarea className="in" rows={4} value={title} style={err ? { borderColor: 'var(--er500)' } : undefined}
                  onChange={e => { setTitle(e.target.value); setErr(false) }}
                  placeholder={`If multiple ${L.many} will be created, add one line per each ${L.one} (up to ${L.max}).`} />
                {err && <p className="sub" style={{ color: 'var(--er500)', marginTop: 6 }}>Enter 1 to {L.max} names, one per line.</p>}
                {lines.length > 1 && !err && <p className="sub" style={{ marginTop: 6 }}>{lines.length} {low(L)} will be created, codes from {nextCode}.</p>}
              </div>
              <div className="f"><label>Code</label><input className="in" defaultValue={nextCode} /></div>
              {lvl === 'phases' && <Pick label="Plan (ITP template)" opts={['(None)', ...PLAN_DEF.map(p => `${p[1]} (${p[0]})`)]} />}
              {lvl === 'locations' && <Pick label="Phase" opts={['(All Phase)', ...phases.map(p => `${p.name} (${p.code})`)]} />}
            </>
          )}
        </div>
        <div className="mf">
          <button className="btn sec" onClick={onClose}>Cancel</button>
          <button className="btn pri" onClick={create}>Create {L.one}</button>
        </div>
      </div>
    </div>
  )
}

/* ---------- page ---------- */

export default function Projects() {
  const { set, toast } = useStore()
  const [lvl, setLvl] = useState('projects')
  const [projCode, setProj] = useState(null)
  const [phSeq, setPh] = useState(null)
  const [sel, setSel] = useState(0)
  const [q, setQ] = useState('')
  const [show, setShow] = useState('Active')
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState({})   // rows created in this session, by list key
  const [inactive, setInactive] = useState({})  // toggled Active flags, by row key

  const proj = [...PROJECTS, ...(added.projects || [])].find(p => p.code === projCode)
  const phases = proj ? [...phasesOf(proj), ...(added[`phases:${projCode}`] || [])] : []
  const phase = phases.find(p => p.seq === phSeq)
  const listKey = lvl === 'projects' ? 'projects' : lvl === 'phases' || lvl === 'locations' ? `${lvl}:${projCode}` : `${lvl}:${projCode}:${phSeq}`

  const base = {
    projects: () => PROJECTS.map(p => ({ ...p, active: p.active })),
    phases: () => phasesOf(proj),
    locations: () => locsOf(proj),
    equipment: () => equipOf(proj, phase),
    itps: () => itpsOf(proj, phase),
  }[lvl]()
  const all = [...base, ...(added[listKey] || [])].map(r => {
    const k = `${listKey}:${r.code}`
    return k in inactive ? { ...r, active: !inactive[k] } : r
  })
  const rows = all.filter(r => (show === 'All' || (show === 'Active') === !!r.active) &&
    (!q || `${r.name || r.checklistName} ${r.code}`.toLowerCase().includes(q.toLowerCase())))
  const row = rows[Math.min(sel, rows.length - 1)]
  const toggle = r => setInactive(s => ({ ...s, [`${listKey}:${r.code}`]: r.active }))

  const open = (to, code, seq) => {
    if (code !== undefined) setProj(code)
    if (seq !== undefined) setPh(seq)
    setLvl(to); setSel(0); setQ('')
  }
  const nextCode = (() => {
    const n = all.length + 1
    if (lvl === 'projects') return String(1000 + PROJECTS.length + (added.projects || []).length + 17)
    if (lvl === 'phases' || lvl === 'locations') return `${projCode}-${n}`
    return `${phase.code}-${n}`
  })()

  const create = ({ names, count, checklist }) => {
    let made = []
    if (lvl === 'itps') {
      const have = all.map(r => r.checklist)
      const planCls = CHECKLISTS.filter(c => ((PLAN_DEF.find(p => p[0] === phase.plan) || [])[3] || []).includes(c.cat))
      const cls = checklist === '(All)' ? planCls.filter(c => !have.includes(c.code)) : Array(count).fill(CHECKLISTS.find(c => c.code === checklist))
      made = cls.map((c, i) => ({ code: `${phase.code}-${all.length + i + 1}`, checklist: c.code, checklistName: c.name, notes: '', qty: 1, inspections: [], pct: 0, active: true, seq: all.length + i + 1 }))
    } else {
      made = names.map((name, i) => {
        const n = all.length + i + 1
        const code = lvl === 'projects' ? String(+nextCode + i) : lvl === 'phases' || lvl === 'locations' ? `${projCode}-${n}` : `${phase.code}-${n}`
        return lvl === 'projects' ? { code, name, div: 'Construction', loc: '', active: true, ins: 0, phases: [] }
          : lvl === 'phases' ? { seq: phases.length + i + 1, name, code, plan: null, active: true }
          : { name, code, active: true, location: null }
      })
    }
    setAdding(false)
    if (!made.length) return toast('Every checklist in the template already has an ITP')
    setAdded(s => ({ ...s, [listKey]: [...(s[listKey] || []), ...made] }))
    setShow('Active'); setSel(all.length)
    toast(`${made.length} ${made.length === 1 ? LEVEL[lvl].one : LEVEL[lvl].many} created`)
  }

  /* ----- header & trail ----- */
  const trail = [['Projects', () => open('projects')]]
  if (proj) trail.push([`${proj.name} (${proj.code})`, () => open('phases')])
  if (phase && lvl !== 'phases' && lvl !== 'locations') trail.push([`${phase.name} (${phase.code})`, () => open('phases')])
  if (lvl !== 'projects') trail.push([LEVEL[lvl].many, null])
  const back = lvl === 'projects' ? null : lvl === 'phases' ? ['Back to Projects', () => open('projects')] : ['Back to Phases', () => open('phases')]
  const L = LEVEL[lvl]

  /* ----- table columns per level ----- */
  const cols = {
    projects: ['Project Name', 'Code', 'Division', 'Phases'],
    phases: ['Phase Name', 'Code', 'Plan (ITP template)', 'ITPs'],
    locations: ['Location Name', 'Code', 'Phase'],
    equipment: ['Equipment Name', 'Code', 'Phase', 'Location'],
    itps: ['Code', 'Checklist', 'Qty', 'Location', 'Resp. Party', 'Inspector', '% Done'],
  }[lvl]
  const cells = r => ({
    projects: () => [<><span className={`dotc ${r.active ? '' : 'off'}`} />{r.name}</>, r.code, r.div,
      <span className="id" onClick={e => { e.stopPropagation(); open('phases', r.code) }}>{phasesOf(r).length + (added[`phases:${r.code}`] || []).length} Phases</span>],
    phases: () => [<><span className={`dotc ${r.active ? '' : 'off'}`} />{r.name}</>, r.code, r.plan ? planLabel(r.plan) : <span className="sub">(None)</span>,
      <span className="id" onClick={e => { e.stopPropagation(); open('itps', undefined, r.seq) }}>{itpsOf(proj, r).length ? `${itpsOf(proj, r).length} ITP${itpsOf(proj, r).length === 1 ? '' : 's'}` : '—'}</span>],
    locations: () => [<><span className={`dotc ${r.active ? '' : 'off'}`} />{r.name}</>, r.code, r.phase || '(All)'],
    equipment: () => [<><span className={`dotc ${r.active ? '' : 'off'}`} />{r.name}</>, r.code, `${phase.name} (${phase.code})`, ALL(r.location)],
    itps: () => [<><span className={`dotc ${r.active ? '' : 'off'}`} />{r.code}</>, <span title={r.notes}>{r.checklistName}<div className="sub">{r.checklist}{r.notes ? ` · ${r.notes}` : ''}</div></span>,
      r.qty, ALL(r.location), ALL(r.party), ALL(r.inspector),
      <span className={`pill ${r.pct >= 100 ? 'green' : r.inspections.length ? 'amber' : ''}`}>{r.pct}%</span>],
  }[lvl]())

  return (
    <>
      <PageHead title={lvl === 'projects' ? 'Project Setup' : trail.slice(1).map(t => t[0]).join(' › ')}
        sub={lvl === 'projects'
          ? `122 projects in FTQ360 (sample of ${PROJECTS.length}). Set up a project, then its phases, locations, equipment and ITPs. Inspectors can't see a project until access is given.`
          : { phases: 'Phases are inspection streams (Structural, Architectural, MEPFS, T&C, Safety…). Each links to an ITP template.',
              locations: 'Locations belong to the project and apply to all phases unless a phase is chosen.',
              equipment: 'Fixed equipment for this phase (gensets, elevator cars, pumps), used by T&C checklists.',
              itps: 'Which checklists this phase uses. "(All)" leaves location, party and inspector open. Dates are optional.' }[lvl]}>
        {back && <button className="btn sec" onClick={back[1]}>{I('left', 'sm')} {back[0]}</button>}
        <button className="btn pri" onClick={() => setAdding(true)}>{I('plus', 'sm')} Add New</button>
      </PageHead>

      <div className="crumb" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
        {trail.map(([t, fn], i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {i > 0 && I('right', 'sm')}
            {fn ? <span className="id" onClick={fn}>{t}</span> : <b>{t}</b>}
          </span>
        ))}
      </div>

      <div className="split">
        <div className="card">
          <div className="ch">
            <div style={{ display: 'flex', gap: 8, flex: 1, flexWrap: 'wrap' }}>
              <input className="in" style={{ maxWidth: 260 }} placeholder={`Search ${L.many}…`} value={q} onChange={e => { setQ(e.target.value); setSel(0) }} />
              <select className="in" style={{ width: 140 }} value={show} onChange={e => { setShow(e.target.value); setSel(0) }}>
                <option>Active</option><option>Inactive</option><option>All</option>
              </select>
            </div>
            <span className="sub">{rows.length} of {all.length} {low(L)}</span>
          </div>
          <div className="tw">
            <table className="t">
              <thead><tr>{cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.code} className={r === row ? 'sel' : ''} style={{ cursor: 'pointer' }} onClick={() => setSel(i)}>
                    {cells(r).map((c, j) => <td key={j} className={j === 0 ? 'm' : ''}>{c}</td>)}
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={cols.length} className="sub" style={{ textAlign: 'center', padding: 28 }}>No {low(L)} yet. Use Add New to create them.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="pag" style={{ justifyContent: 'flex-start' }}>
            <button className="lnk" onClick={() => setAdding(true)}>{I('plus', 'sm')} Add {L.one}</button>
          </div>
        </div>

        {row ? <Panel key={`${listKey}:${row.code}`} lvl={lvl} r={row} proj={proj} phase={phase} phases={phases}
          onToggle={() => toggle(row)} open={open} set={set} toast={toast} />
          : <div className="card"><div className="cb sub" style={{ textAlign: 'center', padding: 40 }}>No {L.one} selected. Pick a row to see its details.</div></div>}
      </div>

      {adding && <AddModal lvl={lvl} nextCode={nextCode} phases={phases} plan={phase && phase.plan}
        onClose={() => setAdding(false)} onCreate={create} />}
    </>
  )
}

/* ---------- detail panels ---------- */

function Panel({ lvl, r, proj, phase, phases, onToggle, open, set, toast }) {
  const users = [...PEOPLE.eng, ...PEOPLE.qc, ...PEOPLE.sup, ...PEOPLE.appr].map(p => p[0])
  const head = (goto, opts) => (
    <div className="ch" style={{ gap: 8 }}>
      {goto ? <GoTo main={goto} opts={opts} onGo={to => open(to, lvl === 'projects' ? r.code : undefined, lvl === 'phases' ? r.seq : undefined)} /> : <h3>{LEVEL[lvl].one} details</h3>}
      <RowMenu name={r.name || r.code} onToggle={onToggle} />
    </div>
  )
  const body = children => <div className="cb" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>

  if (lvl === 'projects') return (
    <div className="card">
      {head('phases', ['phases', 'locations'])}
      {body(<>
        <ActiveSwitch on={r.active} onToggle={onToggle} />
        <Field label="Project Name" v={r.name} />
        <div className="g2e"><Field label="Code" v={r.code} /><Pick label="Division" v={r.div} opts={DIVISIONS} /></div>
        <label className="chk"><span className={`switch ${r.active ? 'on' : ''}`} /> Activate access for automated Print Outs</label>
        <Field label="Email" v={`${r.code.toLowerCase()}_construction@example.com`} />
        <Pick label="Plan (project-level ITP template)" v="(None)" opts={['(None)', ...PLAN_DEF.map(p => `${p[1]} (${p[0]})`)]} />
        <Access title="Projects Access" rows={[['Checklists', CHECKLISTS.filter(c => c.active).length, CHECKLISTS.length],
          ['Resp. Parties', PARTIES.filter(p => !/^(SGR|ALD)-/.test(p.c) || p.c.startsWith(r.code)).length, PARTIES.length],
          ['Inspectors', 4 + (r.code.length % 3), PEOPLE.qc.length + PEOPLE.eng.length]]} />
        <div className="f"><label>References</label><button className="lnk" style={{ padding: 0 }} onClick={() => toast('Add a file, link or note')}>{I('plus', 'sm')} Add reference</button></div>
        <More>
          <Field label="Sequence" v={String((PROJECTS.findIndex(p => p.code === r.code) + 1 || PROJECTS.length + 1) * 100)} />
          <Field label="Project Information" area />
          <Field label="Private Notes" area />
          <Field label="Location" v={r.loc} />
          <Field label="Project Address" ph="Project Address (up to 3 lines)" area />
          <div className="g2e"><Field label="Government Authority" /><Field label="Application Number" /></div>
          <div className="g2e"><Field label="Permit Number" /><Field label="File Number" /></div>
          <div className="g2e"><Field label="Plan Number" /><Field label="Plan Version Number" /></div>
          <div className="g2e"><Field label="Project Number" /><Field label="Project Type" v="Residential condominium" /></div>
          <Pick label="Client Resp. Party" v="(Unspecified)" opts={['(Unspecified)', ...PARTIES.map(p => p.n)]} />
          <div className="g2e"><Field label="Client Company Name" /><Field label="Client Contact Name" /></div>
          <div className="g2e"><Field label="Client Contact Email" /><Field label="Client Contact Phone" /></div>
          <div className="g2e"><Field label="Engineer" /><Field label="Architect" /></div>
          {[1, 2, 3, 4, 5].map(n => <Field key={n} label={`User Field ${n}`} />)}
          {['Project Manager', 'Superintendent', 'Quality Manager'].map(k => (
            <div className="f" key={k}>
              <label>{k}</label>
              <select className="in" defaultValue={k === 'Quality Manager' ? 'Lorna Garcia' : '(Unspecified/Manual)'}>
                {['(Unspecified/Manual)', ...users].map(u => <option key={u}>{u}</option>)}
              </select>
              <input className="in" style={{ marginTop: 6 }} placeholder={`${k} (if not a user)`} />
            </div>
          ))}
          <Field label="Office Address" ph="Office Address (up to 3 lines)" area />
        </More>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button className="btn sec" onClick={() => { set({ prProj: r.code }); go('progress') }}>{I('trend', 'sm')} ITP Progress</button>
        </div>
        <p className="sub">Changes save automatically.</p>
      </>)}
    </div>
  )

  if (lvl === 'phases') {
    const itps = itpsOf(proj, r)
    return (
      <div className="card">
        {head('locations', ['locations', 'equipment', 'itps'])}
        {body(<>
          <ActiveSwitch on={r.active} onToggle={onToggle} />
          <Field label="Phase Name" v={r.name} />
          <Field label="Code" v={r.code} />
          <div className="f">
            <label>Plan (ITP template)</label>
            <select className="in" defaultValue={r.plan ? planLabel(r.plan) : '(None)'}
              onChange={e => toast(e.target.value === '(None)' ? 'Plan removed — existing ITPs are kept' : `Plan set — ITPs for its checklists will be added to ${r.code}`)}>
              {['(None)', ...PLAN_DEF.map(p => `${p[1]} (${p[0]})`)].map(o => <option key={o}>{o}</option>)}
            </select>
            <p className="sub" style={{ marginTop: 6 }}>{itps.length} ITPs · {itps.filter(t => t.inspections.length).length} with inspections</p>
          </div>
          <Access title="Phases Access" rows={[['Checklists', itps.length, CHECKLISTS.length], ['Resp. Parties', 3, PARTIES.length], ['Inspectors', 4, PEOPLE.qc.length + PEOPLE.eng.length]]} />
          <div className="f"><label>References</label><button className="lnk" style={{ padding: 0 }} onClick={() => toast('Add a file, link or note')}>{I('plus', 'sm')} Add reference</button></div>
          <More>
            <Field label="Sequence" v={String(r.seq)} />
            <Field label="Email" />
            <Field label="Notes" area />
          </More>
          <p className="sub">Changes save automatically.</p>
        </>)}
      </div>
    )
  }

  if (lvl === 'locations') return (
    <div className="card">
      {head(null)}
      {body(<>
        <ActiveSwitch on={r.active} onToggle={onToggle} />
        <Field label="Location Name" v={r.name} />
        <Field label="Code" v={r.code} />
        <Pick label="Phase" v="(All Phase)" opts={['(All Phase)', ...phases.map(p => `${p.name} (${p.code})`)]} />
        <div className="f"><label>References</label><button className="lnk" style={{ padding: 0 }} onClick={() => toast('Add a file, link or note')}>{I('plus', 'sm')} Add reference (e.g. floor plan)</button></div>
        <More><Field label="Sequence" v={String(r.seq || '')} /></More>
      </>)}
    </div>
  )

  if (lvl === 'equipment') return (
    <div className="card">
      {head(null)}
      {body(<>
        <ActiveSwitch on={r.active} onToggle={onToggle} />
        <Field label="Equipment Name" v={r.name} />
        <Field label="Code" v={r.code} />
        <Pick label="Phase" v={`${phase.name} (${phase.code})`} opts={phases.map(p => `${p.name} (${p.code})`)} />
        <Pick label="Location" v={ALL(r.location)} opts={['(All)', ...locsOf(proj).map(l => l.name)]} />
      </>)}
    </div>
  )

  /* ITP */
  const cl = CHECKLISTS.find(c => c.code === r.checklist)
  const siblings = itpsOf(proj, phase).filter(t => t.code !== r.code)
  return (
    <div className="card">
      {head(null)}
      {body(<>
        <ActiveSwitch on={r.active} onToggle={onToggle} />
        <Field label="Code" v={r.code} />
        <Pick label="Checklist" v={`${cl.name} (${cl.code})`} opts={CHECKLISTS.map(c => `${c.name} (${c.code})`)} />
        <Field label="Notes" v={r.notes} area />
        <div className="g2e">
          <Field label="Num. of Inspections" v={String(r.qty)} />
          <Pick label="Phase" v={`${phase.name} (${phase.code})`} opts={phases.map(p => `${p.name} (${p.code})`)} />
        </div>
        <Pick label="Location" v="(All Locations)" opts={['(All Locations)', ...locsOf(proj).map(l => l.name)]} />
        <Pick label="Responsible Party" v="(All Resp. Parties)" opts={['(All Resp. Parties)', ...PARTIES.map(p => p.n)]} />
        <Pick label="Equipment" v="(All Equipment)" opts={['(All Equipment)', ...equipOf(proj, phase).map(e => e.name)]} />
        <Pick label="Inspector" v="(All Inspectors)" opts={['(All Inspectors)', ...INSPECTORS]} />
        <div className="g2e">
          <Pick label="Insp. Affiliation" v="(All Affiliation)" opts={['(All Affiliation)', 'QMD', 'Construction']} />
          <Pick label="Insp. Type" v="(All Insp. Types)" opts={['(All Insp. Types)', inspTypeFor(cl.code)].filter(Boolean)} />
        </div>
        <div className="f">
          <label>Inspections</label>
          {r.inspections.length ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {r.inspections.map(id => <span key={id} className="id" onClick={() => go(`inspection/${id}`)}>{id}</span>)}
              <span className="sub">· {r.pct}% done</span>
            </div>
          ) : <span className="sub">None yet</span>}
        </div>
        <More>
          <Field label="GPS Location" />
          <Field label="Sequence" v={String(r.seq)} />
          <Pick label="Predecessor ITP" v="(None)" opts={['(None)', ...siblings.map(t => `${t.code} – ${t.checklistName}`)]} />
          <div className="g2e"><div className="f"><label>Start Date</label><input className="in" type="date" /></div><div className="f"><label>Due Date</label><input className="in" type="date" /></div></div>
          <Field label="Location/Ref#" area />
        </More>
        <p className="sub">Changes save automatically.</p>
      </>)}
    </div>
  )
}
