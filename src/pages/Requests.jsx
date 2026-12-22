import { I } from '../icons.jsx'
import { AllProj, CATS, IRFS, pp, proj } from '../data.js'
import { useStore } from '../store.jsx'
import { FIn, FSel, FilterCard, Pag, PageHead } from '../components/ui.jsx'

const STC = {
  'Inspecting': 'blue', 'Awaiting inspector': '', 'Checklist draft': '',
  'Overdue (24h)': 'red', 'Delegation requested': 'amber', 'Done': 'green',
}

export default function Requests() {
  const { modal, toast } = useStore()
  return (
    <>
      <PageHead title="Inspection Requests (IRF)"
        sub={`${IRFS.length} requests this week · Inspection must start within 24 h; escalation after 2 business days.`}>
        <button className="btn pri" onClick={() => modal('irf')}>{I('plus', 'sm')} Create IRF</button>
      </PageHead>

      <FilterCard>
        <FIn label="IRF No." ph="Enter IRF number" />
        <FSel label="Project" opts={AllProj} />
        <FSel label="Category" opts={['All Categories', ...CATS.map(c => c[0])]} />
        <FSel label="Status" opts={['All Status', 'Awaiting inspector', 'Inspecting', 'Overdue', 'Delegation requested', 'Done']} />
      </FilterCard>

      <div className="card mt">
        <div className="tw">
          <table className="t" style={{ minWidth: 1350 }}>
            <thead>
              <tr>
                <th>IRF No.</th><th>Project</th><th>Activity</th><th>Location</th><th>Balance</th>
                <th>Category</th><th>Requested by</th><th>Inspector</th><th>Date</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {IRFS.map(r => (
                <tr key={r.no}>
                  <td><span className="id">{r.no}</span></td>
                  <td className="m">{proj(r.proj).name}</td>
                  <td className="m">{r.act}</td>
                  <td style={{ maxWidth: 220 }}>{r.loc}</td>
                  <td>{r.bal}</td>
                  <td><span className="pill plain">{r.trade}</span></td>
                  <td>{pp('eng', r.by)[0]}</td>
                  <td>{r.to === null ? <span className="sub">Unassigned</span> : pp('qc', r.to)[0]}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{r.date}</td>
                  <td><span className={`pill ${STC[r.st]}`}>{r.st}</span></td>
                  <td>
                    <div className="acts">
                      <a className="lnk" href="#/inspection/QMD-3111220">{I('eye', 'sm')} View</a>
                      <button className="lnk" onClick={() => modal('delegate')}>{I('swap', 'sm')} Delegate</button>
                      <button className="lnk" onClick={() => toast('Reminder sent to inspector via Email, Teams and SMS')}>{I('send', 'sm')} Remind</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pag total={48} />
      </div>
    </>
  )
}
