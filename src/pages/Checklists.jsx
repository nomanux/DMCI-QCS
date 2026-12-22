import { I } from '../icons.jsx'
import { CATS, CHECKLISTS, dOff } from '../data.js'
import { useStore } from '../store.jsx'
import { PageHead, Seg, StPill } from '../components/ui.jsx'

const CPS = [
  ['Formworks properly aligned and braced', 'Formworks', ''],
  ['Formwork cleaned, release agent applied', 'Formworks', ''],
  ['Rebar size and spacing per approved drawing', 'Rebar', 'After: Formworks'],
  ['Rebar cover / spacers in place', 'Rebar', 'After: Formworks'],
  ['MEP sleeves and embedded conduits installed', 'MEP Sleeves', 'Parallel with Rebar'],
  ['MEP sign-off obtained', 'MEP Sleeves', ''],
  ['Pre-pour clearance signed by all trades', 'Pour', 'After: Rebar + MEP Sleeves'],
  ['Issued by: (CQC Structural Inspector)', 'Sign-off', 'Signature'],
  ['Received by: (DMCI Construction Manager)', 'Sign-off', 'Signature'],
]

const VERSIONS = [
  ['v4.0', 'Current', dOff(19), 'Added MEP Sleeves segment + prerequisites'],
  ['v3.2', 'Retired', 'Aug 14, 2026', 'Updated rebar cover tolerance'],
  ['v3.1', 'Retired', 'Mar 03, 2026', 'Migrated from FTQ360'],
]

const lockedTo = seg => (seg === 'MEP Sleeves' ? 'MEPFS Engineer' : 'CAS Engineer')

function Checkpoints() {
  const { modal } = useStore()
  return (
    <div className="tree" style={{ marginTop: 10 }}>
      {CPS.map((p, i) => (
        <div key={p[0]} style={{ display: 'contents' }}>
          {(i === 0 || CPS[i - 1][1] !== p[1]) && (
            <div className="trow" style={{ background: 'var(--g50)', fontWeight: 600 }}>
              {I(p[1] === 'Sign-off' ? 'sig' : 'layers', 'sm')} Segment: {p[1]}
              <span style={{ flex: 1 }} />
              <span className="sub">{p[1] === 'Sign-off' ? 'Approval checkpoints' : `Locked to: ${lockedTo(p[1])}`}</span>
            </div>
          )}
          <div className="trow child">
            <span className="grab">{I('grip', 'sm')}</span>
            <span style={{ flex: 1 }}>{p[0]}</span>
            {p[2] && <span className="dep">{p[2]}</span>}
            <button className="x" style={{ width: 26, height: 26 }}>{I('edit', 'sm')}</button>
          </div>
        </div>
      ))}
      <div style={{ padding: '12px 16px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button className="btn ter" onClick={() => modal('checkpoint')}>{I('plus', 'sm')} Add Checkpoint</button>
        <button className="btn ter" onClick={() => modal('checkpoint')}>{I('sig', 'sm')} Add Signature Checkpoint</button>
      </div>
    </div>
  )
}

const Settings = ({ c }) => (
  <div className="cb" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
    <div className="f"><label>Checklist name</label><input className="in" defaultValue={c.name} /></div>
    <div className="g2e">
      <div className="f"><label>Code</label><input className="in" defaultValue={c.code} /></div>
      <div className="f"><label>Category</label><select className="in"><option>{c.cat}</option></select></div>
    </div>
    <div className="f">
      <label>Workflow type</label>
      <select className="in" defaultValue={c.flow !== 'Sequential' ? 'Non-sequential with prerequisites' : 'Sequential (Step 1 → 2 → 3)'}>
        <option>Sequential (Step 1 → 2 → 3)</option>
        <option>Non-sequential with prerequisites</option>
        <option>Segmented / multi-stage</option>
      </select>
      <p className="hint">Prerequisites let some segments run in parallel while others wait.</p>
    </div>
    <div className="f">
      <label>Allowed checkpoint statuses</label>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {['FTQ', 'FIXED', 'OPN', 'NA', 'PC', 'ABR'].map(s => <StPill s={s} key={s} />)}
      </div>
    </div>
    <label className="chk"><input type="checkbox" defaultChecked /> Mandatory checkpoints must be answered before endorsing</label>
    <label className="chk"><input type="checkbox" defaultChecked /> Require photo for compliant and non-compliant checkpoints</label>
    <label className="chk"><input type="checkbox" defaultChecked /> Lock segments to assigned personnel</label>
    <div className="f"><label>Responsible party access</label><input className="in" defaultValue="Some (14 of 137)" /></div>
  </div>
)

const Versions = () => (
  <div className="tree" style={{ marginTop: 10 }}>
    {VERSIONS.map(v => (
      <div className="trow" key={v[0]}>
        <b>{v[0]}</b>
        <span className={`pill ${v[1] === 'Current' ? 'green' : ''}`}>{v[1]}</span>
        <span style={{ flex: 1 }}>{v[3]}</span>
        <span className="sub">{v[2]}</span>
      </div>
    ))}
  </div>
)

export default function Checklists() {
  const { S, set, modal, toast } = useStore()
  const c = CHECKLISTS[S.adminSel]

  return (
    <>
      <PageHead title="Checklist Setup"
        sub={`302 checklists in FTQ360 (sample of ${CHECKLISTS.length}) · Changes create a new version; past inspections keep theirs.`}>
        <button className="btn sec">{I('up2', 'sm')} Import</button>
        <button className="btn pri" onClick={() => modal('checklist')}>{I('plus', 'sm')} Add New</button>
      </PageHead>

      <div className="split">
        <div className="card">
          <div className="ch">
            <div style={{ display: 'flex', gap: 8, flex: 1, flexWrap: 'wrap' }}>
              <input className="in" style={{ maxWidth: 260 }} placeholder="Search checklists…" />
              <select className="in" style={{ width: 200 }}>
                <option>All Categories</option>
                {CATS.map(t => <option key={t[1]}>{t[0]}</option>)}
              </select>
            </div>
            <span className="sub">Grouping: By Sequence · Show: Active</span>
          </div>
          <div className="tw">
            <table className="t">
              <thead>
                <tr><th>Code</th><th>Checklist Name</th><th>Category</th><th>Checkpoints</th><th>Type</th><th>Workflow</th><th>Version</th><th>Active</th></tr>
              </thead>
              <tbody>
                {CHECKLISTS.map((x, i) => (
                  <tr key={x.code} className={i === S.adminSel ? 'sel' : ''} style={{ cursor: 'pointer' }} onClick={() => set({ adminSel: i })}>
                    <td className="m" style={{ whiteSpace: 'nowrap' }}>{x.code}</td>
                    <td className="m">{x.name}</td>
                    <td>{x.cat}</td>
                    <td><span className="id">{x.cps} checkpoints</span></td>
                    <td>{x.cat === 'Safety' ? <span className="pill amber">Safety</span> : <span className="pill">Quality</span>}</td>
                    <td><span className={`pill ${x.flow === 'Sequential' ? '' : 'violet'}`}>{x.flow}</span></td>
                    <td>{x.ver}</td>
                    <td><span className={`switch ${x.active ? 'on' : ''}`} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="ch">
            <h3>{c.code}</h3>
            <button className="btn pri" style={{ height: 28 }} onClick={() => toast('Saved as new draft version')}>Save</button>
          </div>
          <div style={{ padding: '10px 20px 0' }}>
            <Seg k="clTab" opts={[['cp', 'Checkpoints'], ['set', 'Settings'], ['ver', 'Versions']]} />
          </div>
          {S.clTab === 'cp' ? <Checkpoints /> : S.clTab === 'set' ? <Settings c={c} /> : <Versions />}
        </div>
      </div>
    </>
  )
}
