import { I } from '../icons.jsx'
import { dOff } from '../data.js'
import { useStore } from '../store.jsx'
import { FSel, FilterCard, Pag, PageHead } from '../components/ui.jsx'

const LOG = [
  [dOff(0) + ' 14:20', 'Anna Lim', 'Inspector', 'Updated project/phase permissions for Inspector mbautista'],
  [dOff(0) + ' 11:02', 'Anna Lim', 'Project', 'Updated project/phase permissions for Project SGR under Division Construction'],
  [dOff(0) + ' 10:40', 'Anna Lim', 'User', 'Created User gtan'],
  [dOff(1) + ' 16:15', 'Anna Lim', 'User', 'Modified User kuy (merged kuyMPP2, kuy-PGM)'],
  [dOff(1) + ' 15:02', 'Romeo Dizon', 'Checklist', 'Modified Checklist CQC-FM-021 (v4.0 draft)'],
  [dOff(1) + ' 09:30', 'Romeo Dizon', 'Correction Classification', 'Added Correction Classification 4.01'],
  [dOff(2) + ' 13:11', 'Anna Lim', 'Responsible Party', 'Updated access for AquaSeal Waterproofing (4 projects)'],
  [dOff(2) + ' 10:05', 'Anna Lim', 'Inspection', 'Delegated IRF-KLH-0035 to Nina Villanueva'],
  [dOff(3) + ' 17:44', 'Carla Mendoza', 'Inspection', 'Archived Inspection QMD-3111105 (wrong checklist type)'],
  [dOff(3) + ' 08:12', 'IT Support', 'System', 'Changed escalation rule to 2 business days'],
]

export default function Activity() {
  const { toast } = useStore()
  return (
    <>
      <PageHead title="Activity Log" sub="Who changed setup data and when · kept 90 days">
        <button className="btn sec" onClick={() => toast('Exported')}>{I('dl', 'sm')} Export</button>
      </PageHead>

      <FilterCard>
        <FSel label="User" opts={['All users', 'Anna Lim', 'Romeo Dizon', 'Carla Mendoza', 'IT Support']} />
        <FSel label="Entity" opts={['All', 'User', 'Inspector', 'Project', 'Checklist', 'Responsible Party', 'Inspection', 'System']} />
        <div className="f"><label>Date range</label><input className="in" defaultValue="Last 30 days" /></div>
      </FilterCard>

      <div className="card mt">
        <div className="tw">
          <table className="t">
            <thead><tr><th>Date</th><th>User</th><th>Entity</th><th>Details</th></tr></thead>
            <tbody>
              {LOG.map((r, i) => (
                <tr key={i}>
                  <td style={{ whiteSpace: 'nowrap' }}>{r[0]}</td>
                  <td className="m">{r[1]}</td>
                  <td><span className="pill plain">{r[2]}</span></td>
                  <td>{r[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pag total={412} />
      </div>
    </>
  )
}
