import { I } from '../icons.jsx'
import Select from '../components/Select.jsx'
import { CHECKLISTS, INS, IST, PARTIES, dOff, proj } from '../data.js'
import { go, useStore } from '../store.jsx'
import { ftqCheckpointsOf } from '../ftq360Sync.js'
import { SECTIONS } from './sections.js'

/*
 * The inspection screen, laid out as FTQ360's: one column of checkpoints in checklist order,
 * each drawn by its type (Header, Data, Quality, Safety, Approval, Dynamic buttons, Instructions),
 * then the footer links and an action bar that stays at the bottom of the screen.
 */

const QUALITY = ['FTQ', 'FIXED', 'OPN', 'NA']
const APPROVAL = ['Approved', 'Corrected', 'Open', 'NA']
const TIPS = { FTQ: 'First Time Quality', FIXED: 'Correction done and verified', OPN: 'Open correction', NA: 'Not applicable' }
const ANSWERABLE = ['Quality', 'Safety', 'Quality Deficiency', 'Equipment', 'Approval']
const MENU_ITEMS = [
  ['pin', 'Attach Files'], ['sig', 'Attach Signature'], ['paste', 'Attach from Clipboard'],
  ['gps', 'Attach GPS Position'], ['msg', 'Send a Message'], ['copy', 'Duplicate Checkpoint'],
]
// Option buttons and pick lists, as FTQ360 shows them on the NCR-ST checklist
const OPTIONS = {
  3720770: ['In-house', 'Subcontractor (Replace with the company name of the Subcontractor)'],
  3749156: ['Major', 'Minor'],
}
const PICK = { 3750632: ['Yes', 'No'] }

/** The checkpoints of a checklist: FTQ360's synced ones, or the sample answered on QMD-3111220. */
function checkpointsFor(cl) {
  if (cl.code === CHECKLISTS[0].code) {
    return SECTIONS.flatMap(s => [
      { id: 'h-' + s.t, type: 'Header', text: s.t },
      ...s.cps.map(c => s.sig
        ? { id: c.id, type: 'Approval', text: c.t, who: c.who, s: c.done ? 'Approved' : '' }
        : { id: c.id, type: 'Quality', text: c.t, hint: c.h, s: c.s, ph: c.ph, obs: c.obs, reason: c.reason, corr: c.corr, cn: c.cn, rp: c.rp, due: c.due, r4r: c.r4r, mand: c.mand }),
    ])
  }
  const rows = ftqCheckpointsOf(cl.code)
  if (!rows) return null
  const live = rows.filter(r => r.active)
  const kids = id => live.filter(r => r.parent === id)
  return live.filter(r => !r.parent).map(r => ({ ...r, kids: kids(r.id) }))
}

function CpMenu({ id }) {
  const { set, toast } = useStore()
  return (
    <div className="menu" onClick={e => e.stopPropagation()}>
      {MENU_ITEMS.map(m => (
        <button key={m[1]} onClick={() => { set({ menu: null }); toast(`${m[1]} — checkpoint ${id}`) }}>{I(m[0], 'sm')} {m[1]}</button>
      ))}
    </div>
  )
}

/** Camera / pen and ☰ buttons at the right of a checkpoint. */
function Tools({ id, pen, warm }) {
  const { S, set, toast, modal } = useStore()
  return (
    <>
      {pen
        ? <button className="fi-ib" title="Sign" onClick={() => modal('submit')}>{I('pen', 'sm')}</button>
        : <button className={`fi-ib ${warm ? 'warm' : ''}`} title="Take photo" onClick={() => toast('Camera opened')}>{I('cam', 'sm')}</button>}
      <span style={{ position: 'relative' }}>
        <button className={`fi-ib ${warm ? 'warm' : ''}`} title="More" onClick={e => { e.stopPropagation(); set({ menu: S.menu === id ? null : id }) }}>{I('menu', 'sm')}</button>
        {S.menu === id && <CpMenu id={id} />}
      </span>
    </>
  )
}

function Title({ c, uid }) {
  return (
    <div className="fi-q">
      {c.text}{c.cat ? <> ({c.cat})</> : null} <span className="cpid">{String(uid).replace(/^h-.*/, '')}</span>
      {c.mand && (c.mand === 1 || c.mand.checkpoint) ? <span className="mand" title="Mandatory">*</span> : null}
      {c.hint ? <small>{c.hint}</small> : null}
    </div>
  )
}

function Gps() {
  return <div className="fi-gps"><span>GPS</span>{I('gps', 'sm')}<b>14.58520, 121.06110</b></div>
}

function Photos({ n }) {
  if (!n) return null
  return (
    <div className="fi-photos">
      {['', 'b', 'c'].slice(0, n).map((x, i) => <span className={`thumb ${x}`} key={i} />)}
      <span className="sub">{n} photo{n > 1 ? 's' : ''}</span>
    </div>
  )
}

/** Data checkpoint: words, numbers or a choice, with photos and the menu. */
function DataCp({ c, uid, gps }) {
  const { S, set } = useStore()
  const pick = S.cps[uid]
  return (
    <div className="fi-cp">
      <div className="fi-top"><Title c={c} uid={uid} /><div className="fi-tools"><Tools id={uid} /></div></div>
      {gps && <Gps />}
      {PICK[c.id]
        ? <Select className="in ul fi-pick" value={pick || ''} onChange={e => set({ cps: { ...S.cps, [uid]: e.target.value } })}>
            <option value="">Click to see options</option>
            {PICK[c.id].map(o => <option key={o}>{o}</option>)}
          </Select>
        : <input className="in ul fi-obs" placeholder="Observations" />}
      {OPTIONS[c.id] && (
        <div className="fi-opts">
          {OPTIONS[c.id].map(o => (
            <button key={o} className={pick === o ? 'on' : ''} onClick={() => set({ cps: { ...S.cps, [uid]: pick === o ? '' : o } })}>{o}</button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Quality / Safety checkpoint: FTQ, FIXED, OPN, NA; corrective fields once it isn't FTQ. */
function QualityCp({ c, uid, gps }) {
  const { S, setCp, modal } = useStore()
  const v = S.cps[uid] ?? c.s ?? ''
  const open = v === 'OPN' || v === 'FIXED'
  return (
    <div className="fi-cp" id={`cp${uid}`}>
      <div className="fi-top">
        <Title c={c} uid={uid} />
        <div className="fi-tools">
          {QUALITY.map(o => (
            <button key={o} className={`fi-st ${o} ${v === o ? 'on' : ''}`} title={TIPS[o]} onClick={() => setCp(uid, v === o ? '' : o)}>{o}</button>
          ))}
          <Tools id={uid} warm />
        </div>
      </div>
      {gps && <Gps />}
      <button className="fi-refs">{I('right', 'sm')} References</button>
      <Photos n={c.ph} />
      <input className="in ul fi-obs" placeholder="Observations" defaultValue={c.obs || ''} />
      {open && (
        <div className="fi-ca">
          <div className="fi-row">
            <input className="in ul" placeholder="Corrective Action Notes" defaultValue={c.cn || ''} />
            <button className="btn sec sm2" onClick={() => modal('reason')}>{c.reason ? `Reason: ${c.reason}` : 'Reason'}</button>
            <button className="btn sec sm2" onClick={() => modal('corr')}>{c.corr ? `Corr.: ${c.corr.split(' ')[0]}` : 'Corr.'}</button>
          </div>
          <div className="fi-row">
            <label className="fi-r4r"><input type="checkbox" defaultChecked={!!c.r4r} /> Ready for review</label>
            <div className="mini">
              <label>Responsible Party</label>
              <Select className="in"><option>{c.rp || 'AquaSeal Waterproofing'}</option>{PARTIES.map(p => <option key={p.c}>{p.n}</option>)}</Select>
            </div>
            <div className="mini"><label>Due Date</label><input className="in" defaultValue={c.due || dOff(-2)} /></div>
          </div>
        </div>
      )}
    </div>
  )
}

/** Approval (signatory) checkpoint: Approved, Corrected, Open, NA; the pen signs. */
function ApprovalCp({ c, uid }) {
  const { S, setCp } = useStore()
  const v = S.cps[uid] ?? c.s ?? ''
  return (
    <div className="fi-cp">
      <div className="fi-top">
        <Title c={c} uid={uid} />
        <div className="fi-tools">
          {APPROVAL.map(o => (
            <button key={o} className={`fi-st ap ${o} ${v === o ? 'on' : ''}`} onClick={() => setCp(uid, v === o ? '' : o)}>{o}</button>
          ))}
          <Tools id={uid} pen />
        </div>
      </div>
      <input className="in ul fi-obs" placeholder="Approver Observation Notes" />
      <div className="fi-row">
        <label className="fi-r4r"><input type="checkbox" defaultChecked={v === 'Approved'} /> Ready for review</label>
        <div className="mini">
          <label>Inspection Report Approver</label>
          <Select className="in"><option>{c.who || 'Select approver'}</option></Select>
        </div>
      </div>
    </div>
  )
}

/** Dynamic Checkpoint Button: each press adds a copy of its checkpoints above it. */
function DynamicCp({ c, render }) {
  const { S, set } = useStore()
  const dyn = S.dyn || {}
  const n = dyn[c.id] || 0
  return (
    <>
      {Array.from({ length: n }, (_, k) => c.kids.map(kid => render(kid, `${kid.id}${k ? '-' + (k + 1) : ''}`)))}
      <button className="fi-dyn" onClick={() => set({ dyn: { ...dyn, [c.id]: n + 1 } })}>{I('plus', 'sm')}<span>{c.text}</span></button>
    </>
  )
}

/** Dynamic Table Button: each press adds a row under its columns. */
function TableCp({ c }) {
  const { S, set } = useStore()
  const dyn = S.dyn || {}
  const n = dyn[c.id] || 0
  return (
    <>
      {n > 0 && (
        <div className="fi-cp fi-table">
          <div className="fi-q">{c.text}</div>
          <table className="t"><thead><tr>{c.kids.map(k => <th key={k.id}>{k.text}</th>)}</tr></thead>
            <tbody>{Array.from({ length: n }, (_, r) => <tr key={r}>{c.kids.map(k => <td key={k.id}><input className="in ul" /></td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      <button className="fi-dyn" onClick={() => set({ dyn: { ...dyn, [c.id]: n + 1 } })}>{I('plus', 'sm')}<span>{c.text}</span></button>
    </>
  )
}

export default function Inspection({ id }) {
  const { S, set, modal, toast } = useStore()
  const ins = INS.find(x => x.id === id) || INS[0]
  const cl = CHECKLISTS[ins.cl] || CHECKLISTS[0]
  const cps = checkpointsFor(cl)

  // progress: answerable checkpoints on screen (dynamic copies included)
  const dyn = S.dyn || {}
  const shown = []
  ;(cps || []).forEach(c => {
    if (ANSWERABLE.includes(c.type)) shown.push([c, c.id])
    if (c.type === 'Dynamic Checkpoint Button') for (let k = 0; k < (dyn[c.id] || 0); k++) c.kids.forEach(kid => shown.push([kid, `${kid.id}${k ? '-' + (k + 1) : ''}`]))
  })
  const valueOf = ([c, uid]) => S.cps[uid] ?? c.s ?? ''
  const ans = shown.filter(x => valueOf(x)).length
  const tot = shown.length
  const mandLeft = shown.filter(([c, uid]) => (c.mand === 1 || c.mand?.checkpoint) && !valueOf([c, uid])).length

  const q = (S.q || '').toLowerCase()
  const keep = (c, uid) => {
    if (q && !String(c.text).toLowerCase().includes(q)) return false
    const v = S.cps[uid] ?? c.s ?? ''
    if (S.fst === 'Open') return v === 'OPN' || v === 'Open'
    if (S.fst === 'Fixed') return v === 'FIXED' || v === 'Corrected'
    if (S.fst === 'Unanswered') return ANSWERABLE.includes(c.type) && !v
    return true
  }
  const filtering = !!q || (S.fst && S.fst !== 'All')
  let first = true
  const render = (c, uid = c.id) => {
    if (c.type !== 'Header' && filtering && !keep(c, uid)) return null
    const gps = first && c.type !== 'Header'
    if (c.type !== 'Header') first = false
    if (c.type === 'Header') return filtering ? null : <h3 className="fi-h" key={uid}>{c.text}</h3>
    if (c.type === 'Data') return <DataCp c={c} uid={uid} gps={gps} key={uid} />
    if (c.type === 'Approval') return <ApprovalCp c={c} uid={uid} key={uid} />
    if (c.type === 'Inspector Instructions') return <div className="fi-note" key={uid}>{I('alert', 'sm')}<span>{c.text}</span></div>
    if (c.type === 'Dynamic Checkpoint Button') return <DynamicCp c={c} render={render} key={uid} />
    if (c.type === 'Dynamic Table Button') return <TableCp c={c} key={uid} />
    return <QualityCp c={c} uid={uid} gps={gps} key={uid} />
  }

  return (
    <div className="fi-page">
      <div className="fi-tool">
        <span className="fi-pct"><b>{tot ? Math.round(ans / tot * 100) : 0}% complete</b> ({ans} of {tot})</span>
        <div className="srch">
          {I('search', 'sm')}
          <input placeholder="Search..." value={S.q} onChange={e => set({ q: e.target.value })} />
        </div>
        <button className="fi-ib" title="Inspection details" onClick={() => set({ hdr: !S.hdr })}>{I('list', 'sm')}</button>
        <span style={{ position: 'relative' }}>
          <button className={`fi-ib ${S.fst && S.fst !== 'All' ? 'on' : ''}`} title="Filter" onClick={e => { e.stopPropagation(); set({ menu: S.menu === 'fst' ? null : 'fst' }) }}>{I('filter', 'sm')}</button>
          {S.menu === 'fst' && (
            <div className="menu fi-fmenu" onClick={e => e.stopPropagation()}>
              {[['All', 'All checkpoints'], ['Open', 'OPN only'], ['Fixed', 'FIXED only'], ['Unanswered', 'Unanswered']].map(([k, l]) => (
                <button key={k} onClick={() => set({ fst: k, menu: null })}>{S.fst === k ? I('check', 'sm') : <span style={{ width: 16 }} />} {l}</button>
              ))}
            </div>
          )}
        </span>
      </div>

      <div className="fi-bar" onClick={() => set({ hdr: !S.hdr })}>
        {I(S.hdr ? 'down' : 'right')}
        <h2>{cl.name} ({cl.code})</h2>
        <span className="fi-insp">Inspection <b>{ins.id}</b></span>
      </div>

      {S.hdr && (
        <div className="fi-col">
          <div className="hgrid fi-hgrid" onClick={e => e.stopPropagation()}>
            <span>Project</span><b>{proj(ins.proj).name} ({ins.proj})</b>
            <span>Phase</span><b>{ins.ph}</b>
            <span>Responsible Party</span><b>{PARTIES[ins.rp]?.n}</b>
            <span>Location</span><Select className="in"><option>{ins.loc}</option></Select>
            <span>Location/Ref#</span><input className="in" defaultValue={ins.ref} />
            <span>Status</span><Select className="in" value={ins.st}>{IST.map(s => <option key={s}>{s}</option>)}</Select>
            <span>Notes</span><input className="in" placeholder="Inspection notes" />
          </div>
        </div>
      )}

      <div className="fi-col">
        {cps
          ? cps.map(c => render(c))
          : <div className="fi-cp fi-empty">This checklist has {cl.cps} checkpoints in FTQ360. They aren't synced into the prototype yet.</div>}

        <div className="fi-links">
          <button className="lnk" onClick={() => modal('irf')}>Add new inspection</button>
          <span>|</span>
          <button className="lnk" onClick={() => go('inspections')}>View all inspections</button>
        </div>
        <div className="fi-links">
          <button className="btn sec" onClick={() => go('activity')}>{I('hist', 'sm')} Activity Log</button>
          <span className="sp" />
          <button className="fi-ib" title="Refresh from server" onClick={() => toast('Refreshed from server')}>{I('sync', 'sm')}</button>
        </div>
      </div>

      <div className="fi-sticky">
        <div className="fi-sticky-in">
          <button className="btn fi-del" onClick={() => modal('delinsp')}>{I('trash', 'sm')} Delete</button>
          <button className="btn sec" onClick={() => modal('pdf')}>{I('mail', 'sm')} Email</button>
          <button className="btn sec" onClick={() => modal('pdf')}>{I('dl', 'sm')} Get PDF</button>
          <span className="sp" />
          {mandLeft
            ? <button className="fi-mand" onClick={() => set({ fst: 'Unanswered' })}>{I('alert', 'sm')} Mandatory ({mandLeft})</button>
            : <span className="fi-mand ok">{I('check', 'sm')} Mandatory done</span>}
          <span className="sp" />
          <span className={`fi-sync ${S.online ? '' : 'off'}`}>{S.online ? 'Synced to server' : 'Saved on device'} {I(S.online ? 'check' : 'wifioff', 'sm')}</span>
        </div>
      </div>
    </div>
  )
}
