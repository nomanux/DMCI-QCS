import { I } from '../icons.jsx'
import { useStore } from '../store.jsx'
import { PageHead } from '../components/ui.jsx'

const PLANS = [
  ['P-3', 'Architectural QC Inspection Checklists', 86],
  ['P-4', 'MEPFS Inspection Checklists', 54],
  ['P-8', 'Structural Works Inspection', 41],
  ['P-7', 'Safety Inspection Checklists', 22],
  ['P-6', 'Testing and Commissioning – CAS', 18],
  ['P-5', 'Testing and Commissioning – MEPFS', 27],
  ['P-10', 'Post-Construction Turnover', 12],
  ['P-1', 'Std. Single Family', 33],
]

const ITEMS = ['Pre-waterproofing (Non-Unit Areas)', 'Post-installed Jamb', 'T&B Zocalo & Blockout Pouring', 'Swimming Pool Tile Installation', 'Kitchen Cabinet Installation', 'Granite Countertop Installation', 'Drywall Ceiling Works', 'Pipe Chase Closure']
const QTY = [1, 1, 1, 1, 240, 240, 120, 24]

export default function Plans() {
  const { modal } = useStore()
  return (
    <>
      <PageHead title="ITP Template Setup" sub={`Inspection & Test Plans group checklists for a project type. ${PLANS.length} plan templates.`}>
        <button className="btn pri">{I('plus', 'sm')} Add New</button>
      </PageHead>

      <div className="split">
        <div className="card">
          <div className="tw">
            <table className="t">
              <thead><tr><th>Code</th><th>Plan Template</th><th>Plan Items</th><th>Used by</th><th>Actions</th></tr></thead>
              <tbody>
                {PLANS.map((p, i) => (
                  <tr key={p[0]} className={i === 0 ? 'sel' : ''}>
                    <td className="m">{p[0]}</td><td className="m">{p[1]}</td>
                    <td><span className="id">{p[2]} items</span></td>
                    <td>{(i % 3) + 2} projects</td>
                    <td>
                      <div className="acts">
                        <button className="lnk">{I('edit', 'sm')} Edit</button>
                        <button className="lnk">{I('copy', 'sm')} Duplicate</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="ch">
            <h3>P-3 · Plan Items</h3>
            <button className="btn ter" style={{ height: 28 }} onClick={() => modal('planitem')}>{I('plus', 'sm')} Add Plan Item</button>
          </div>
          <div className="tw">
            <table className="t">
              <thead><tr><th>Code</th><th>Checklist</th><th>Qty</th><th>Resp. Party</th><th>Insp. Type</th></tr></thead>
              <tbody>
                {ITEMS.map((n, i) => (
                  <tr key={n}>
                    <td>P-3-{i + 1}</td><td className="m">Architectural – {n}</td>
                    <td>{QTY[i]}</td><td>(All)</td><td>(All)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
