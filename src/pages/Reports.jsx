import { I } from '../icons.jsx'
import { dOff } from '../data.js'
import { useStore } from '../store.jsx'
import { PageHead } from '../components/ui.jsx'

const PRINTOUTS = [
  ['Inspection Report', 'One inspection with checkpoints, photos and signatures', 'Inspection'],
  ['Inspection Summary (499x)', 'Batch of inspection reports for a project / date range', 'Inspection'],
  ['Open Deficiency Report', 'Open items by responsible party with due dates', 'Deficiency'],
  ['Deficiency Report with Photos', 'All deficiencies with before/after photos', 'Deficiency'],
  ['Responsible Party Performance', '% FTQ, deficiencies and days to fix per party', 'Performance & Trend'],
  ['ITP Progress Report', 'Planned vs. done vs. passed per project', 'Performance & Trend'],
  ['Inspection Data Query', 'Raw inspection data export (Excel / CSV)', 'Data Query'],
]

const HISTORY = [
  [dOff(0) + ' 11:44', 'Inspection Summary (499x) – Sage Residences', 'PDF', 'Ready'],
  [dOff(1) + ' 14:48', 'Open Deficiency Report – AquaSeal Waterproofing', 'PDF', 'Ready'],
  [dOff(2) + ' 10:48', 'Inspection Data Query – Dec 2026', 'XLSX', 'Ready'],
  [dOff(2) + ' 10:47', 'Inspection Report – QMD-3111198', 'PDF', 'Expired'],
]

export default function Reports() {
  const { modal, toast } = useStore()
  return (
    <>
      <PageHead title="Print Outs" sub="Run print outs and download them from your report history. Limited to inspections your groups handle." />
      <div className="g2e">
        <div className="card">
          <div className="ch"><h3>{I('print')} Run Print Out</h3></div>
          <div className="tw">
            <table className="t">
              <thead><tr><th>Print Out</th><th>Description</th><th>Type</th><th /></tr></thead>
              <tbody>
                {PRINTOUTS.map(r => (
                  <tr key={r[0]}>
                    <td className="m">{r[0]}</td><td>{r[1]}</td>
                    <td><span className="pill plain">{r[2]}</span></td>
                    <td><button className="btn ter" style={{ height: 28 }} onClick={() => modal('runpo')}>Run</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="ch"><h3>{I('hist')} Report History</h3></div>
          <div className="tw">
            <table className="t">
              <thead><tr><th>Requested</th><th>Report</th><th>Format</th><th>Status</th><th /></tr></thead>
              <tbody>
                {HISTORY.map(r => (
                  <tr key={r[1]}>
                    <td style={{ whiteSpace: 'nowrap' }}>{r[0]}</td>
                    <td className="m">{r[1]}</td><td>{r[2]}</td>
                    <td><span className={`pill ${r[3] === 'Ready' ? 'green' : ''}`}>{r[3]}</span></td>
                    <td>{r[3] === 'Ready' && (
                      <button className="lnk" onClick={() => toast('Downloaded')}>{I('dl', 'sm')} Download</button>
                    )}</td>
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
