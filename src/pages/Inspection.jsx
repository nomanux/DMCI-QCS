import { useEffect, useRef, useState } from 'react'
import { I } from '../icons.jsx'
import Select from '../components/Select.jsx'
import { CHECKLISTS, INS, IST, PARTIES, WF, WFL, dOff, proj } from '../data.js'
import { go, useStore } from '../store.jsx'
import { IsPill, Seg, WfPill } from '../components/ui.jsx'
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
const BAR = [['FTQ', 'var(--ok500)'], ['FIXED', 'var(--p500)'], ['Approved', '#0B7A57'], ['Corrected', 'var(--p400)'], ['OPN', 'var(--er500)'], ['Open', '#F59E0B'], ['NA', 'var(--g300)']]
const STEPS = ['IRF raised', 'Checklist prepared', 'QC inspection', 'Supervisor review', 'PO approval']
const STEP_OF = { Draft: 1, ForQC: 2, Returned: 2, Partial: 2, ForReview: 3, ForApproval: 4, Approved: 5, Aborted: 2 }
const HISTORY = [
  ['CM', 'Carla Mendoza', 'marked checkpoint 102233569 OPN with 2 photos', '14:48'],
  ['MB', 'Miguel Bautista', 'updated Section A — surface moisture reading', '14:31'],
  ['SYS', 'System', 'locked Section A after endorsement', '10:06'],
  ['RS', 'Rafael Santos', 'signed “Prepared by” and endorsed to QC', '10:05'],
  ['RS', 'Rafael Santos', 'created inspection from IRF-SGR-0412', '09:20'],
]
const initials = s => {
  const role = (s.match(/\(([^)]*)\)/) || [])[1]
  const w = (role || s).split(/\s+/).filter(x => /^[A-Za-z]/.test(x))
  return ((w[0] || '–')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase()
}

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
  // compact bar: shown once the top section has scrolled away; tracks the section in view
  const topRef = useRef(null)
  const [compact, setCompact] = useState(false)
  const [secIdx, setSecIdx] = useState(0)
  const [findOpen, setFindOpen] = useState(false)
  useEffect(() => {
    const main = topRef.current?.closest('main')
    if (!main) return
    const onScroll = () => {
      const top = main.getBoundingClientRect().top
      const t = topRef.current
      setCompact(!!t && t.getBoundingClientRect().bottom < top)
      const hs = [...main.querySelectorAll('.fi-h[data-sec]')]
      let k = 0
      hs.forEach((h, i) => { if (h.getBoundingClientRect().top - top < 90) k = i })
      setSecIdx(k)
    }
    onScroll()
    main.addEventListener('scroll', onScroll, { passive: true })
    return () => main.removeEventListener('scroll', onScroll)
  }, [id])
  const jumpTo = i => {
    const main = topRef.current?.closest('main')
    const h = main?.querySelectorAll('.fi-h[data-sec]')[i]
    if (!h) return
    main.scrollTo({ top: main.scrollTop + h.getBoundingClientRect().top - main.getBoundingClientRect().top - 70, behavior: 'smooth' })
    set({ menu: null })
  }
  const ins = INS.find(x => x.id === id) || INS[0]
  const cl = CHECKLISTS[ins.cl] || CHECKLISTS[0]
  const cps0 = checkpointsFor(cl)
  // an approved inspection has all its sign-offs
  const cps = cps0 && ins.wf === 'Approved' ? cps0.map(c => (c.type === 'Approval' ? { ...c, s: 'Approved' } : c)) : cps0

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
    if (c.type === 'Header') return filtering ? null : <h3 className="fi-h" data-sec="1" key={uid}>{c.text}</h3>
    if (c.type === 'Data') return <DataCp c={c} uid={uid} gps={gps} key={uid} />
    if (c.type === 'Approval') return <ApprovalCp c={c} uid={uid} key={uid} />
    if (c.type === 'Inspector Instructions') return <div className="fi-note" key={uid}>{I('alert', 'sm')}<span>{c.text}</span></div>
    if (c.type === 'Dynamic Checkpoint Button') return <DynamicCp c={c} render={render} key={uid} />
    if (c.type === 'Dynamic Table Button') return <TableCp c={c} key={uid} />
    return <QualityCp c={c} uid={uid} gps={gps} key={uid} />
  }

  // routing stage, sign-offs and history for the side panel
  const cur = STEP_OF[ins.wf] ?? 2
  const approvals = shown.filter(([c]) => c.type === 'Approval')
  const firstOpen = approvals.findIndex(x => valueOf(x) !== 'Approved')
  const isSample = cl.code === CHECKLISTS[0].code
  const cnt = k => shown.filter(x => valueOf(x) === k).length
  const openN = cnt('OPN') + cnt('Open')
  const sections = filtering ? [] : (cps || []).filter(c => c.type === 'Header')

  return (
    <div className="fi-page">
      <div className="fi-wrap">
        <div className="fi-main">
          <div className="fi-mini-wrap">
            <div className={`fi-mini ${compact ? 'show' : ''}`} aria-hidden={!compact}>
              <span className="fi-mini-id"><b>{ins.id}</b><span>· {cl.code}</span></span>
              <span className={`pill ${WF[ins.wf]}`}><span className="d" />{WFL[ins.wf]} · Step {Math.min(cur + 1, 5)}/5</span>
              <span className="fi-mini-prog"><span className="tr">{BAR.map(([k, col]) => <i key={k} style={{ width: `${tot ? cnt(k) / tot * 100 : 0}%`, background: col }} />)}</span><b>{ans}/{tot}</b></span>
              <button className={`fi-chip red ${S.fst === 'Open' ? 'on' : ''}`} onClick={() => set({ fst: S.fst === 'Open' ? 'All' : 'Open' })}><i />{openN} OPN</button>
              <button className={`fi-chip ${S.fst === 'Unanswered' ? 'on' : ''}`} onClick={() => set({ fst: S.fst === 'Unanswered' ? 'All' : 'Unanswered' })}><i />{tot - ans} left</button>
              <span className="sp" />
              {sections.length > 0 && (
                <span className="fi-mini-sec">
                  <button onClick={e => { e.stopPropagation(); set({ menu: S.menu === 'sec' ? null : 'sec' }) }}>{sections[secIdx]?.text}{I('down', 'sm')}</button>
                  {S.menu === 'sec' && (
                    <div className="menu fi-secmenu" onClick={e => e.stopPropagation()}>
                      {sections.map((h, i) => <button key={h.id} className={i === secIdx ? 'on' : ''} onClick={() => jumpTo(i)}>{h.text}</button>)}
                    </div>
                  )}
                </span>
              )}
              {findOpen || S.q
                ? <div className="srch fi-mini-find">{I('search', 'sm')}<input autoFocus placeholder="Search checkpoints…" value={S.q} onChange={e => set({ q: e.target.value })} onBlur={() => !S.q && setFindOpen(false)} /></div>
                : <button className="fi-ib" title="Search checkpoints" onClick={() => setFindOpen(true)}>{I('search', 'sm')}</button>}
            </div>
          </div>
          <div className="ihead2 fi-head">
            <div className="fi-bar" onClick={() => set({ hdr: !S.hdr })}>
              {I(S.hdr ? 'down' : 'right')}
              <h2>{cl.name} <span className="fi-code">({cl.code})</span></h2>
              <span className="fi-insp">Inspection <b>{ins.id}</b></span>
              <span className="sp" />
              <span className="fi-pills" onClick={e => e.stopPropagation()}><IsPill s={ins.st} /><WfPill w={ins.wf} /></span>
            </div>
            {S.hdr && (
              <>
                <div className="hgrid" onClick={e => e.stopPropagation()}>
                  <span>Project</span><b>{proj(ins.proj).name} ({ins.proj})</b>
                  <span>Phase</span><b>{ins.ph}</b>
                  <span>ITP</span><Select className="in"><option>{isSample ? '[P-3-1] Architectural – Pre-waterproofing (Non-Unit Areas)' : `${ins.ph} – ${cl.name}`}</option></Select>
                  <span>Responsible Party</span><b>{PARTIES[ins.rp]?.n}</b>
                  <span>Location</span><Select className="in"><option>{ins.loc}</option></Select>
                  <span>Location/Ref#</span><input className="in" defaultValue={ins.ref} />
                  <span>Status</span>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <Select className="in" disabled={!S.ovr} value={S.ovr && S.ovrVal ? S.ovrVal : ins.st} onChange={e => set({ ovrVal: e.target.value })}>
                      {IST.map(o => <option key={o}>{o}</option>)}
                    </Select>
                    <label className="chk" style={{ whiteSpace: 'nowrap' }}>
                      <input type="checkbox" checked={S.ovr} onChange={e => set({ ovr: e.target.checked, ovrVal: '' })} /> Override
                    </label>
                  </div>
                  <span>Due Date</span><input className="in" defaultValue={dOff(ins.d - 1)} />
                  <span>Notes</span><input className="in" placeholder="Inspection notes" />
                  <span />
                  <span className="sub">Inspection {ins.id} created on {dOff(ins.d)} · Status is calculated from checkpoints unless overridden</span>
                </div>
                <div className="cabar">
                  <span>Corrective Actions {openN ? <b className="pill red" style={{ marginLeft: 6 }}>{openN} open</b> : <b className="pill green" style={{ marginLeft: 6 }}>none open</b>}</span>
                  <button className="lnk" onClick={() => modal('ca')}>{I('plus', 'sm')} Add New</button>
                </div>
              </>
            )}
          </div>

          <div className="fi-card fi-progress">
            <div className="prog">
              <span><b style={{ color: 'var(--g900)' }}>{tot ? Math.round(ans / tot * 100) : 0}% complete</b> ({ans} of {tot})</span>
              <div className="tr">{BAR.map(([k, col]) => <i key={k} style={{ width: `${tot ? cnt(k) / tot * 100 : 0}%`, background: col }} />)}</div>
            </div>
            <div className="srch">
              {I('search', 'sm')}
              <input placeholder="Search checkpoints…" value={S.q} onChange={e => set({ q: e.target.value })} />
            </div>
            <Seg k="fst" opts={[['All', 'All'], ['Open', 'OPN'], ['Fixed', 'FIXED'], ['Unanswered', 'Unanswered']]} />
          </div>

          <div className="fi-card stepper fi-stepper" ref={topRef}>
            {STEPS.map((st, i) => (
              <div className={`st ${i < cur ? 'done' : i === cur ? 'cur' : ''}`} key={st}>
                <span className="n">{i < cur ? '✓' : i + 1}</span>{st}
              </div>
            ))}
          </div>

          <div className="fi-form">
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
        </div>

        <aside className="fi-side">
          <div className="card cb">
            <h5>Inspection Request</h5>
            <dl className="kv">
              <dt>IRF No.</dt><dd>{ins.irf || '—'}</dd>
              <dt>Activity</dt><dd>{isSample ? 'Primer Application' : cl.name}</dd>
              <dt>Location</dt><dd>{isSample ? '4F Units 411, 421, 427, 429, 432, LDK' : `${ins.loc}${ins.ref ? ' · ' + ins.ref : ''}`}</dd>
              {isSample && <><dt>Balance</dt><dd>Units 424, 425, 426</dd></>}
              <dt>Requested</dt><dd>{dOff(ins.d)} · 09:12</dd>
              <dt>Start by</dt><dd style={{ color: 'var(--wa700)' }}>{dOff(ins.d - 1)} · 09:12 (24h)</dd>
            </dl>
          </div>

          <div className="card cb">
            <h5>Sign-off (approval checkpoints)</h5>
            {approvals.length ? (
              <div className="sigs">
                {approvals.map(([c, uid], i) => {
                  const done = valueOf([c, uid]) === 'Approved'
                  const name = c.who || c.text.replace(/\s*\(Signatory.*$/, '')
                  return (
                    <div className={`sig ${done ? 'done' : ''}`} key={uid}>
                      <div className="av s">{initials(c.who || c.text)}</div>
                      <div style={{ minWidth: 0 }}>
                        <b>{name}</b>
                        {c.who && <div className="sub">{c.text.replace(/[()]/g, '')}</div>}
                      </div>
                      {done ? <span className="sg">✓</span>
                        : i === firstOpen ? <button className="btn ter" style={{ marginLeft: 'auto', height: 26 }} onClick={() => modal('submit')}>{I('pen', 'sm')} Sign</button>
                          : <span style={{ marginLeft: 'auto' }}>{I('lock', 'sm')}</span>}
                    </div>
                  )
                })}
              </div>
            ) : <p className="sub">This checklist has no approval checkpoints.</p>}
          </div>

          <div className="card cb">
            <h5>History &amp; Comments</h5>
            <div className="tl">
              {(isSample ? HISTORY : [['SYS', 'System', `created inspection ${ins.id}`, '09:20']]).map((h, i) => (
                <div className="tli" key={i}>
                  <div className="av">{h[0]}</div>
                  <div>
                    <b>{h[1]}</b> <span style={{ color: 'var(--g600)' }}>{h[2]}</span><br />
                    <time>{dOff(ins.d).replace(/, \d{4}$/, '')} · {h[3]}</time>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
              <input className="in" placeholder="Add a comment…" />
              <button className="btn pri" style={{ width: 36, padding: 0 }}>{I('send', 'sm')}</button>
            </div>
          </div>
        </aside>
      </div>

      <div className="fi-bar2">
        <div className="fi-bar2-in">
          <div className="fi-bar2-l">
            <button className="fi-b2 del" onClick={() => modal('delinsp')}>{I('trash', 'sm')} Delete</button>
            <button className="fi-b2" onClick={() => modal('pdf')}>{I('mail', 'sm')} Email</button>
            <button className="fi-b2" onClick={() => modal('pdf')}>{I('dl', 'sm')} Get PDF</button>
          </div>
          <div className="fi-bar2-c">
            {mandLeft
              ? <button className="fi-m2" onClick={() => set({ fst: 'Unanswered' })}>{I('alert', 'sm')} Mandatory ({mandLeft})</button>
              : <span className="fi-m2 ok">{I('check', 'sm')} Mandatory done</span>}
          </div>
          <div className="fi-bar2-r">
            <span className={`fi-s2 ${S.online ? '' : 'off'}`}><i />{S.online ? 'Synced to server' : 'Saved on device'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
