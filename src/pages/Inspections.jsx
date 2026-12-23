import { I } from '../icons.jsx'
import { AllProj, CHECKLISTS, INS, IST, PARTIES, WFL, dOff, pp, proj } from '../data.js'
import { byAccess, go, useStore, usePersona } from '../store.jsx'
import { FIn, FSel, FilterCard, IsPill, Pag, PageHead, Seg, WfPill } from '../components/ui.jsx'

export default function Inspections() {
  const { S, modal, toast } = useStore()
  const mine = byAccess(INS, usePersona())
  const devQ = S.devQ || []
  const rows = S.insTab === 'device' ? mine.filter(r => devQ.includes(r.id)) : S.insTab === 'recent' ? mine : mine.slice(0, 12)

  return (
    <>
      <PageHead
        title="Inspections"
        sub={<>{S.insTab === 'recent' ? 'Most recent 1,000 of 189,444 inspections' : 'All inspections (incl. migrated FTQ360 history)'} · Naming: <span className="kbd">xx-fm-yy</span></>}
      >
        <button className="btn sec" onClick={() => toast('Exported to InspectionData-20261221.xlsx')}>{I('dl', 'sm')} Export Excel</button>
        <button className="btn sec" onClick={() => modal('columns')}>{I('cog', 'sm')} Columns</button>
        <button className="btn pri" onClick={() => modal('irf')}>{I('plus', 'sm')} Start New</button>
      </PageHead>

      <div style={{ marginBottom: 14 }}>
        <Seg k="insTab" opts={[['recent', 'List Recent (1,000)'], ['all', 'List All'], ['device', `Saved to Device (${devQ.length})`]]} />
      </div>

      <FilterCard>
        <FIn label="Insp. ID / IRF" ph="e.g. QMD-3111220" />
        <FSel label="Project" opts={AllProj} />
        <FSel label="Checklist" opts={['All Checklists', ...CHECKLISTS.map(c => `${c.code} · ${c.name}`)]} />
        <FSel label="Status" opts={['All Status', ...IST]} />
        <FSel label="Routing stage" opts={['All', ...Object.values(WFL)]} />
        <FSel label="Phase" opts={['All Phases', 'Structural QC Inspection', 'Architectural QC Inspection', 'MEPFS Inspection', 'Testing & Commissioning MEPFS', 'Post-Construction']} />
        <FSel label="Resp. Party" opts={['All', ...PARTIES.map(p => p.n)]} />
        <div className="f"><label>Date range</label><input className="in" defaultValue="Nov 21, 2026 – Dec 21, 2026" /></div>
      </FilterCard>

      <div className="card mt">
        <div className="tw">
          <table className="t" style={{ minWidth: 1500 }}>
            <thead>
              <tr>
                <th>Insp. ID</th><th>Last Activity</th><th>Insp. Date</th><th>Status</th><th>Routing</th>
                <th>Checklist</th><th>Resp. Party</th><th>Proj.</th><th>Phase</th><th>Loc</th>
                <th>Location/Ref#</th><th>Progress</th><th>Def.</th><th>First Insp.</th><th>Last Insp.</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(i => (
                <tr key={i.id}>
                  <td><a className="id" href={`#/inspection/${i.id}`}>{i.id}</a></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{dOff(Math.max(0, i.d - 1))}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{dOff(i.d)}</td>
                  <td><IsPill s={i.st} /></td>
                  <td><WfPill w={i.wf} /></td>
                  <td className="m" style={{ maxWidth: 240 }}>
                    {CHECKLISTS[i.cl].name}
                    <div className="sub">{CHECKLISTS[i.cl].code}</div>
                  </td>
                  <td>{PARTIES[i.rp].n}</td>
                  <td className="m">{proj(i.proj).name}</td>
                  <td>{i.ph}</td><td>{i.loc}</td><td>{i.ref}</td>
                  <td style={{ minWidth: 100 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ flex: 1, height: 6, background: 'var(--g100)', borderRadius: 8, overflow: 'hidden' }}>
                        <i style={{ display: 'block', height: '100%', width: `${i.pct}%`, background: i.wf === 'Aborted' ? 'var(--er500)' : 'var(--p500)' }} />
                      </div>
                      <span className="sub">{i.pct}%</span>
                    </div>
                  </td>
                  <td>{i.def ? <span className="pill red">{i.def}</span> : <span className="sub">0</span>}</td>
                  <td>{pp('eng', i.eng)[0]}</td>
                  <td>{pp('qc', i.qc)[0]}</td>
                  <td>
                    <div className="acts">
                      <a className="lnk" href={`#/inspection/${i.id}`}>{I('eye', 'sm')} Open</a>
                      <button className="lnk" onClick={() => toast('Inspection copied as QMD-3111221')}>{I('copy', 'sm')} Copy</button>
                      <button className="lnk" onClick={() => modal('archive')}>{I('arch', 'sm')} Archive</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pag total={S.insTab === 'recent' ? 1000 : 189444} />
      </div>
    </>
  )
}
