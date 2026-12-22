import { I } from '../icons.jsx'
import { CHECKLISTS, SIGS, proj } from '../data.js'
import { go, useStore } from '../store.jsx'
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
  const { S, modal } = useStore()
  const rows = SIGS.filter(s => (S.appTab === 'pending' ? !s.done : s.done))

  return (
    <>
      <PageHead
        title="Pending Approvals"
        sub={`Approvals are signature checkpoints inside each checklist (Issued by / Reviewed by / Received by). ${SIGS.filter(s => !s.done).length} waiting.`}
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
                  <td><span className="id" onClick={() => go(`inspection/${s.ins}`)}>{s.ins}</span></td>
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
                      {s.done ? <span className="pill green">Signed</span> : (
                        <>
                          <button className="lnk" style={{ color: 'var(--ok700)' }} onClick={() => modal('approve')}>{I('pen', 'sm')} Sign</button>
                          <button className="lnk" style={{ color: 'var(--er700)' }} onClick={() => modal('return')}>{I('x', 'sm')} Decline</button>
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
