import { I } from '../icons.jsx'
import { CHECKLISTS, proj } from '../data.js'
import { useStore, usePersona } from '../store.jsx'
import { SAMPLE_ROWS, decline, sampleBlockers, sigsFor, sign } from '../workflow.js'
import { PageHead, Seg, StPill } from '../components/ui.jsx'

const SUMMARY = [
  ['Cabinet carcass level within ±2 mm', 'FTQ', '', '', 'WoodCraft Cabinets', 2],
  ['Door hinges aligned, doors close flush', 'FIXED', 'Unit 1204 door rubbing', '0.04 Re-adjusted hinge', 'WoodCraft Cabinets', 3],
  ['Countertop joint sealant applied', 'FTQ', '', '', 'WoodCraft Cabinets', 1],
  ['Backsplash tiles grouted', 'FTQ', '', '', 'SGR Construction Team', 2],
  ['Sink cut-out reinforced', 'FIXED', 'No bracing, Unit 1207', '1.01 Added bracing', 'WoodCraft Cabinets', 2],
  ['Under-sink plumbing access provided', 'NA', 'By others (MEPF)', '', '—', 0],
]

export default function Approvals() {
  const { S, set, modal, toast } = useStore()
  const persona = usePersona()
  const mine = sigsFor(S, persona)
  const rows = mine.filter(s => (S.appTab === 'pending' ? s.pending : s.done))
  const chain = SAMPLE_ROWS()
  const signLive = r => {
    const i = chain.findIndex(c => c.id === r.cpid)
    const blockers = /Issued by|QC Inspector/i.test(r.sig) ? sampleBlockers(S) : []
    if (blockers.length) { toast(`Can't sign yet: ${blockers.join(' · ')}. Open the inspection to fix.`); return }
    const v = S.cps[r.cpid] === 'Corrected' ? 'Corrected' : 'Approved'
    sign(S, set, r.cpid, persona.who ? persona.name : r.appr, v)
    const next = chain.slice(i + 1).find(c => !/Subcontractor/.test(c.t))
    toast(next ? `Signed · ${next.who} notified` : 'Signed · inspection approved')
  }
  const declineLive = r => { decline(S, set, chain, r.cpid); toast('Declined · sent back to the inspector') }

  return (
    <>
      <PageHead
        title="Pending Approvals"
        sub={`Approvals are signature checkpoints inside each checklist (Issued by / Reviewed by / Received by). ${mine.filter(s => s.pending).length} waiting${persona.who ? ` for ${persona.name}` : ''}.`}
      >
        <Seg k="appTab" opts={[['pending', 'Pending'], ['done', 'Signed']]} />
      </PageHead>

      <div className="card">
        <div className="tw">
          <table className="t" style={{ minWidth: 1200 }}>
            <thead>
              <tr>
                <th>Insp. ID</th><th>Signature Chkpt. ID</th><th>Approver</th><th>Chkpt.</th><th>Proj.</th>
                <th>Phase</th><th>Loc</th><th>Chklst.</th><th>Created</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? rows.map(s => (
                <tr key={s.cpid}>
                  <td><a className="id" href={`#/inspection/${s.ins}`}>{s.ins}</a></td>
                  <td>{s.cpid}</td>
                  <td className="m">{s.appr}</td>
                  <td className="m">{s.sig}</td>
                  <td>{proj(s.proj).name}</td>
                  <td>{s.ph}</td><td>{s.loc}</td>
                  <td style={{ maxWidth: 240 }}>{CHECKLISTS[s.cl].name}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{s.created}</td>
                  <td>
                    <div className="acts">
                      <a className="lnk" href={`#/inspection/${s.ins}`}>{I('eye', 'sm')} Review</a>
                      {s.done ? <span className="pill green">Signed{s.by ? ` · ${s.by}` : ''}</span> : (
                        <>
                          <button className="lnk" style={{ color: 'var(--ok700)' }} onClick={() => (s.live ? signLive(s) : modal('approve'))}>{I('pen', 'sm')} Sign</button>
                          {!/Subcontractor/.test(s.sig) && <button className="lnk" style={{ color: 'var(--er700)' }} onClick={() => (s.live ? declineLive(s) : modal('return'))}>{I('x', 'sm')} Decline</button>}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )) : <tr><td colSpan={10} className="empty">No items are available.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card mt">
        <div className="ch">
          <h3>{I('clip')} Tabulated summary — QMD-3111210 · Architectural – Kitchen Cabinet Installation Checklist</h3>
          <span className="sub">Checkpoint-by-checkpoint view for the approver</span>
        </div>
        <div className="tw">
          <table className="t">
            <thead>
              <tr><th>#</th><th>Checkpoint</th><th>Status</th><th>Observations</th><th>Corrective action</th><th>Resp. party</th><th>Photos</th></tr>
            </thead>
            <tbody>
              {SUMMARY.map((r, i) => (
                <tr key={r[0]}>
                  <td>{i + 1}</td><td className="m">{r[0]}</td><td><StPill s={r[1]} /></td>
                  <td>{r[2] || '—'}</td><td>{r[3] || '—'}</td><td>{r[4]}</td><td>{r[5] || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
