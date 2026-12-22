import { I } from '../icons.jsx'
import Select from '../components/Select.jsx'
import { CATS, DEFS, PARTIES } from '../data.js'
import { go, useStore } from '../store.jsx'
import { PageHead } from '../components/ui.jsx'

export default function Parties() {
  const { S, set, toast } = useStore()
  const p = PARTIES[S.partySel]

  return (
    <>
      <PageHead title="Responsible Party Setup"
        sub={`137 responsible parties in FTQ360 (sample of ${PARTIES.length}) — subcontractors and company departments who own checkpoints and deficiencies.`}>
        <button className="btn pri">{I('plus', 'sm')} Add New</button>
      </PageHead>

      <div className="split">
        <div className="card">
          <div className="ch">
            <div style={{ display: 'flex', gap: 8, flex: 1, flexWrap: 'wrap' }}>
              <input className="in" style={{ maxWidth: 260 }} placeholder="Search responsible parties…" />
              <Select className="in" style={{ width: 200 }}>
                <option>All org. types</option><option>Subcontractor</option><option>Company Department</option>
              </Select>
            </div>
            <span className="sub">Show: Active</span>
          </div>
          <div className="tw">
            <table className="t">
              <thead>
                <tr><th>Responsible Party Name</th><th>Code</th><th>Org. Type</th><th>Category</th><th>Email</th><th>Open def.</th></tr>
              </thead>
              <tbody>
                {PARTIES.map((x, i) => (
                  <tr key={x.c} className={i === S.partySel ? 'sel' : ''} style={{ cursor: 'pointer' }} onClick={() => set({ partySel: i })}>
                    <td className="m"><span className={`dotc ${x.on ? '' : 'off'}`} />{x.n}</td>
                    <td>{x.c}</td>
                    <td><span className={`pill ${x.org === 'Subcontractor' ? 'violet' : 'blue'}`}>{x.org}</span></td>
                    <td>{x.cat}</td><td>{x.em}</td>
                    <td>{DEFS.filter(d => d.rp === x.n && d.st === 'OPN').length || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" key={p.c}>
          <div className="ch"><h3>{p.n}</h3><span className={`switch ${p.on ? 'on' : ''}`} /></div>
          <div className="cb" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="f"><label>Responsible Party Name</label><input className="in" defaultValue={p.n} /></div>
            <div className="g2e">
              <div className="f"><label>Code</label><input className="in" defaultValue={p.c} /></div>
              <div className="f">
                <label>Org. Type</label>
                <Select className="in">
                  <option>{p.org}</option>
                  <option>{p.org === 'Subcontractor' ? 'Company Department' : 'Subcontractor'}</option>
                </Select>
              </div>
            </div>
            <div className="f">
              <label>Category</label>
              <Select className="in"><option>{p.cat}</option>{CATS.map(c => <option key={c[1]}>{c[0]}</option>)}</Select>
            </div>
            <div className="f"><label>Email (comma-separated)</label><input className="in" defaultValue={p.em} /></div>
            <div className="f"><label>Responsible Party Notes</label><input className="in" placeholder="Notes" /></div>
            <label className="chk"><span className="switch on" /> Print outs sent to this party</label>
            <div className="f">
              <label>Resp. Party Access</label>
              <dl className="kv">
                <dt>Projects</dt><dd><span className="id">Some ({p.pj} of 122)</span></dd>
                <dt>Checklists</dt><dd><span className="id">Some ({p.cl} of 302)</span></dd>
              </dl>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn sec" onClick={() => { set({ dashTab: 'rp' }); go('dashboard') }}>{I('chart', 'sm')} Performance</button>
              <button className="btn pri" onClick={() => toast('Responsible party saved')}>Save</button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
