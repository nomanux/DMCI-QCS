import { I } from '../icons.jsx'
import Select from '../components/Select.jsx'
import { CHECKLISTS, INS, IST, PARTIES, dOff, proj } from '../data.js'
import { useStore } from '../store.jsx'
import { IsPill, Seg, WfPill } from '../components/ui.jsx'
import { SECTIONS } from './sections.js'

const STATUSES = ['FTQ', 'FIXED', 'OPN', 'NA', 'PC', 'ABR']
const TIPS = {
  FTQ: 'First Time Quality', FIXED: 'Correction done and verified', OPN: 'Open correction',
  NA: 'Not applicable', PC: 'Partially completed (QCS)',
  ABR: 'Aborted – nonconformity but work continued (QCS)',
}
const BAR_COLOR = { FTQ: 'var(--ok500)', FIXED: 'var(--p500)', PC: 'var(--wa500)', OPN: 'var(--er500)', ABR: '#1F2937' }
const MENU_ITEMS = [
  ['pin', 'Attach Files'], ['sig', 'Attach Signature'], ['paste', 'Attach from Clipboard'],
  ['gps', 'Attach GPS Position'], ['msg', 'Send a Message'], ['copy', 'Duplicate Checkpoint'],
]
const STEPS = ['IRF raised', 'Checklist prepared', 'QC inspection', 'Supervisor review', 'PO approval']
const STEP_OF = { Draft: 1, ForQC: 2, Returned: 2, Partial: 2, ForReview: 3, ForApproval: 4, Approved: 5, Aborted: 2 }

const HISTORY = [
  ['CM', 'Carla Mendoza', 'marked checkpoint 102233569 OPN with 2 photos', '14:48'],
  ['MB', 'Miguel Bautista', 'updated Section A — surface moisture reading', '14:31'],
  ['SYS', 'System', 'locked Section A after endorsement', '10:06'],
  ['RS', 'Rafael Santos', 'signed “Prepared by” and endorsed to QC', '10:05'],
  ['RS', 'Rafael Santos', 'created inspection from IRF-SGR-0412', '09:20'],
]

/** The ☰ menu on a checkpoint row. */
function CpMenu({ id }) {
  const { set, toast } = useStore()
  return (
    <div className="menu" onClick={e => e.stopPropagation()}>
      {MENU_ITEMS.map(m => (
        <button key={m[1]} onClick={() => { set({ menu: null }); toast(`${m[1]} — checkpoint ${id}`) }}>
          {I(m[0], 'sm')} {m[1]}
        </button>
      ))}
    </div>
  )
}

/** A signature (sign-off) checkpoint row. */
function SigCp({ c }) {
  const { S, modal } = useStore()
  const signed = c.done || S.cps[c.id] === 'signed'
  return (
    <div className="cp sigcp">
      <div className="q">{c.t} <span className="cpid">{c.id}</span><small>{c.who}</small></div>
      <div className="sts">
        {signed ? (
          <>
            <span className="sg">{c.who.split(' ')[0][0]}. {c.who.split(' ').slice(-1)}</span>
            <span className="pill green">Signed {c.done || 'just now'}</span>
          </>
        ) : c.me
          ? <button className="btn pri" style={{ height: 30 }} onClick={() => modal('submit')}>{I('pen', 'sm')} Sign</button>
          : <span className="pill">Pending</span>}
      </div>
    </div>
  )
}

/** A quality checkpoint row with its status buttons and corrective-action fields. */
function CpCard({ c }) {
  const { S, set, modal, toast, setCp, openCp } = useStore()
  const v = S.cps[c.id] ?? c.s
  const show = ['OPN', 'FIXED', 'PC', 'ABR'].includes(v) || S.open[c.id]

  return (
    <div className="cp" id={`cp${c.id}`}>
      <div className="q">
        {c.t} <span className="cpid">{c.id}</span>
        {c.mand ? <span className="mand" title="Mandatory">*</span> : null}
        {c.h && <small>{c.h}</small>}
      </div>

      <div className="sts">
        {STATUSES.map(o => (
          <button key={o} className={`${o} ${v === o ? 'on' : ''}`} title={TIPS[o]}
            onClick={() => (o === 'ABR' ? modal('abort') : setCp(c.id, o))}>
            {o === 'FIXED' ? I('ok', 'sm') : o}
          </button>
        ))}
        <button className="ib cam" title="Take photo" onClick={() => toast('Camera opened')}>{I('cam', 'sm')}</button>
        <span style={{ position: 'relative' }}>
          <button className="ib" title="More" onClick={e => { e.stopPropagation(); set({ menu: S.menu === c.id ? null : c.id }) }}>
            {I('menu', 'sm')}
          </button>
          {S.menu === c.id && <CpMenu id={c.id} />}
        </span>
      </div>

      {c.ph ? (
        <div className="tools">
          <div className="thumbs" style={{ marginLeft: 0 }}>
            {['', 'b', 'c'].slice(0, c.ph).map((x, i) => <span className={`thumb ${x}`} key={i} />)}
          </div>
          <span className="sub">{c.ph} photo{c.ph > 1 ? 's' : ''}</span>
        </div>
      ) : null}

      <div className="cpf">
        <input className="in ul" placeholder="Observations" defaultValue={c.obs || ''} />
        <button className="btn sec sm2" onClick={() => modal('reason')}>{c.reason ? `Reason: ${c.reason}` : 'Reason'}</button>
        {show ? (
          <>
            <input className="in ul" placeholder="Corrective Action Notes" defaultValue={c.cn || ''} />
            <button className="btn sec sm2" onClick={() => modal('corr')}>{c.corr ? `Corr.: ${c.corr.split(' ')[0]}` : 'Corr.'}</button>
            <div className="minis">
              <label className="r4r"><input type="checkbox" defaultChecked={!!c.r4r} /> Ready for review</label>
              <div className="mini">
                <label>Responsible Party</label>
                <Select className="in">
                  <option>{c.rp || 'AquaSeal Waterproofing'}</option>
                  {PARTIES.map(p => <option key={p.c}>{p.n}</option>)}
                </Select>
              </div>
              <div className="mini"><label>Location</label><Select className="in"><option>Tower 1 · 4F</option></Select></div>
              <div className="mini"><label>Due Date</label><input className="in" defaultValue={c.due || dOff(-2)} /></div>
              <div className="mini"><label>Risk Factor</label><input className="in" defaultValue={c.risk || 1} /></div>
            </div>
          </>
        ) : (
          <button className="lnk" style={{ gridColumn: '1/-1', justifySelf: 'start' }} onClick={() => openCp(c.id)}>
            {I('plus', 'sm')} Corrective action, responsible party, due date
          </button>
        )}
      </div>
    </div>
  )
}

export default function Inspection({ id }) {
  const { S, set, modal } = useStore()
  const ins = INS.find(x => x.id === id) || INS[0]
  const cl = CHECKLISTS[0]
  const cur = STEP_OF[ins.wf]

  const all = SECTIONS.filter(s => !s.sig).flatMap(s => s.cps)
  const vals = all.map(c => S.cps[c.id] ?? c.s)
  const cnt = k => vals.filter(v => v === k).length
  const tot = vals.length
  const ans = tot - cnt('')
  const calc = cnt('ABR') ? 'Aborted QC'
    : ans < tot ? (cnt('OPN') ? 'Incomplete (w/Open)' : 'Incomplete')
      : cnt('OPN') ? 'Complete (w/Open)' : cnt('PC') ? 'Partially Completed' : 'Pass'
  const status = S.ovr && S.ovrVal ? S.ovrVal : calc
  const mandLeft = all.filter(c => c.mand && !(S.cps[c.id] ?? c.s)).length

  /** Applies the search box and the All / OPN / FIXED / Unanswered filter. */
  const match = c => {
    const v = S.cps[c.id] ?? c.s
    if (S.fst === 'Open' && v !== 'OPN') return false
    if (S.fst === 'Unanswered' && v !== '') return false
    if (S.fst === 'Fixed' && v !== 'FIXED') return false
    if (S.q && !c.t.toLowerCase().includes(S.q.toLowerCase())) return false
    return true
  }

  return (
    <div className="ins">
      <div>
        <div className="ihead2">
          <div className="ihbar" onClick={() => set({ hdr: !S.hdr })}>
            {I(S.hdr ? 'down' : 'right')}
            <h2>{cl.name} <span className="hid">({cl.code})</span></h2>
            <span className="hid">Inspection {ins.id}</span>
            <span className="sp" style={{ flex: 1 }} />
            <IsPill s={status} /><WfPill w={ins.wf} />
          </div>
          {S.hdr && (
            <>
              <div className="hgrid" onClick={e => e.stopPropagation()}>
                <span>Project</span><b>{proj(ins.proj).name} ({ins.proj})</b>
                <span>Phase</span><b>{ins.ph}</b>
                <span>ITP</span><Select className="in"><option>[P-3-1] Architectural – Pre-waterproofing (Non-Unit Areas)</option></Select>
                <span>Responsible Party</span><b>AquaSeal Waterproofing (AQS-WP)</b>
                <span>Location</span><Select className="in"><option>{ins.loc}</option></Select>
                <span>Location/Ref#</span><input className="in" defaultValue={ins.ref} />
                <span>Status</span>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <Select className="in" disabled={!S.ovr} value={status} onChange={e => set({ ovrVal: e.target.value })}>
                    {IST.map(s => <option key={s}>{s}</option>)}
                  </Select>
                  <label className="chk" style={{ whiteSpace: 'nowrap' }}>
                    <input type="checkbox" checked={S.ovr} onChange={e => set({ ovr: e.target.checked, ovrVal: '' })} /> Override
                  </label>
                </div>
                <span>Due Date</span><input className="in" defaultValue={dOff(-1)} />
                <span>Notes</span><input className="in" placeholder="Inspection notes" />
                <span />
                <span className="sub">Inspection {ins.id} created on {dOff(0)} by Rafael Santos · Status is calculated from checkpoints unless overridden</span>
              </div>
              <div className="cabar">
                <span>Corrective Actions <b className="pill red" style={{ marginLeft: 6 }}>1 open</b></span>
                <button className="lnk" onClick={() => modal('ca')}>{I('plus', 'sm')} Add New</button>
              </div>
            </>
          )}
        </div>

        <div className="itool">
          <div className="prog" style={{ margin: 0, flex: 1, minWidth: 260 }}>
            <span><b style={{ color: 'var(--g900)' }}>{Math.round(ans / tot * 100)}% complete</b> ({ans} of {tot})</span>
            <div className="tr">
              {['FTQ', 'FIXED', 'PC', 'OPN', 'ABR'].map(k => (
                <i key={k} style={{ width: `${cnt(k) / tot * 100}%`, background: BAR_COLOR[k] }} />
              ))}
            </div>
          </div>
          <div className="srch">
            {I('search', 'sm')}
            <input placeholder="Search checkpoints…" value={S.q} onChange={e => set({ q: e.target.value })} />
          </div>
          <Seg k="fst" opts={[['All', 'All'], ['Open', 'OPN'], ['Fixed', 'FIXED'], ['Unanswered', 'Unanswered']]} />
        </div>

        <div className="stepper card cb" style={{ marginTop: 14 }}>
          {STEPS.map((s, i) => (
            <div className={`st ${i < cur ? 'done' : i === cur ? 'cur' : ''}`} key={s}>
              <span className="n">{i < cur ? '✓' : i + 1}</span>{s}
            </div>
          ))}
        </div>

        {!S.online && (
          <div className="note amber mt" style={{ marginTop: 14 }}>
            {I('wifioff')}
            <div><b>You're offline.</b> Changes are saved on this device and will sync when you're back online. PDF, Email and Archive need a server copy.</div>
          </div>
        )}

        {SECTIONS.map(s => {
          const cps = s.cps.filter(c => s.sig || match(c))
          if (!cps.length) return null
          return (
            <div className={`sect ${s.lock ? 'locked' : ''}`} key={s.t}>
              <div className="sh">
                {s.lock ? I('lock', 'sm') : s.sig ? I('sig', 'sm') : I('clip', 'sm')}
                <h4>{s.t} {s.dep && <span className="dep">{s.dep}</span>}</h4>
                <span className="sub">{s.who}</span>
                <span className={`pill ${s.st === 'Completed' ? 'green' : s.st === 'Locked' ? '' : 'blue'}`}>{s.st}</span>
              </div>
              {cps.map(c => (s.sig ? <SigCp c={c} key={c.id} /> : <CpCard c={c} key={c.id} />))}
            </div>
          )
        })}

        <div className="sticky">
          <button className="btn dan" onClick={() => modal('archive')}>{I('arch', 'sm')} Archive</button>
          <button className="btn sec" onClick={() => modal('pdf')}>{I('mail', 'sm')} Email</button>
          <button className="btn sec" onClick={() => modal('pdf')}>{I('dl', 'sm')} Get PDF</button>
          {mandLeft ? <span className="mandw">{I('alert', 'sm')} {mandLeft} mandatory unanswered</span> : null}
          <span className="sp" />
          <span className="saved">{I('check', 'sm')} {S.online ? 'Synced to server' : 'Saved on device'}</span>
          <button className="btn dan" onClick={() => modal('return')}>{I('left', 'sm')} Return</button>
          <button className="btn pri" onClick={() => modal('submit')}>Sign &amp; Endorse {I('arrow', 'sm')}</button>
        </div>
      </div>

      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card cb">
          <h5>Inspection Request</h5>
          <dl className="kv">
            <dt>IRF No.</dt><dd>{ins.irf}</dd>
            <dt>Activity</dt><dd>Primer Application</dd>
            <dt>Location</dt><dd>4F Units 411, 421, 427, 429, 432, LDK</dd>
            <dt>Balance</dt><dd>Units 424, 425, 426</dd>
            <dt>Requested</dt><dd>{dOff(0)} · 09:12</dd>
            <dt>Start by</dt><dd style={{ color: 'var(--wa700)' }}>{dOff(-1)} · 09:12 (24h)</dd>
          </dl>
        </div>

        <div className="card cb">
          <h5>Sign-off (approval checkpoints)</h5>
          <div className="sigs">
            {SECTIONS[4].cps.map(c => {
              const signed = c.done || S.cps[c.id] === 'signed'
              return (
                <div className={`sig ${signed ? 'done' : ''}`} key={c.id}>
                  <div className="av s">{c.who.split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
                  <div style={{ minWidth: 0 }}>
                    <b>{c.who}</b>
                    <div className="sub">{c.t.replace(/[()]/g, '')}</div>
                  </div>
                  {signed ? <span className="sg">✓</span>
                    : c.me ? <button className="btn ter" style={{ marginLeft: 'auto', height: 26 }} onClick={() => modal('submit')}>{I('pen', 'sm')} Sign</button>
                      : <span style={{ marginLeft: 'auto' }}>{I('lock', 'sm')}</span>}
                </div>
              )
            })}
          </div>
        </div>

        <div className="card cb">
          <h5>History &amp; Comments</h5>
          <div className="tl">
            {HISTORY.map((h, i) => (
              <div className="tli" key={i}>
                <div className="av">{h[0]}</div>
                <div>
                  <b>{h[1]}</b> <span style={{ color: 'var(--g600)' }}>{h[2]}</span><br />
                  <time>Dec 21 · {h[3]}</time>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
            <input className="in" placeholder="Add a comment…" />
            <button className="btn pri" style={{ width: 36, padding: 0 }}>{I('send', 'sm')}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
