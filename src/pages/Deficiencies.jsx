import { I } from '../icons.jsx'
import { AllProj, CATS, CHECKLISTS, CORRS, DEFS, PARTIES, REASONS, proj } from '../data.js'
import { byAccess, go, useStore, usePersona } from '../store.jsx'
import { FSel, FilterCard, Pag, PageHead, Seg, StPill } from '../components/ui.jsx'

export default function Deficiencies() {
  const { S, modal, toast } = useStore()
  const mine = byAccess(DEFS, usePersona())
  const rows = S.defTab === 'open' ? mine.filter(d => d.st === 'OPN') : mine

  return (
    <>
      <PageHead title="Deficiencies" sub={`532,643 total · 1,284 open · Showing ${rows.length} sample records`}>
        <button className="btn sec" onClick={() => toast('Exported to DeficiencyData-20261221.xlsx')}>{I('dl', 'sm')} Export Excel</button>
        <button className="btn sec" onClick={() => modal('columns')}>{I('cog', 'sm')} Columns</button>
      </PageHead>

      <div style={{ marginBottom: 14 }}>
        <Seg k="defTab" opts={[['recent', 'List Recent'], ['open', 'Open only'], ['all', 'List All']]} />
      </div>

      <FilterCard>
        <FSel label="Project" opts={AllProj} />
        <FSel label="Status" opts={['All', 'OPN', 'OPN · Ready for review', 'FIXED']} />
        <FSel label="Category" opts={['All Categories', ...CATS.map(c => c[0])]} />
        <FSel label="Resp. Party" opts={['All Parties', ...PARTIES.map(p => p.n)]} />
        <FSel label="Reason" opts={['All', ...REASONS]} />
        <FSel label="Correction" opts={['All', ...CORRS.map(c => `${c[0]} ${c[1]}`)]} />
      </FilterCard>

      <div className="card mt">
        <div className="tw">
          <table className="t" style={{ minWidth: 1700 }}>
            <thead>
              <tr>
                <th>Insp. ID</th><th>Def. ID</th><th>Created</th><th>Due</th><th>Fixed</th><th>Status</th><th>R4R</th>
                <th>Chklst.</th><th>Chkpt.</th><th>Notes</th><th>Resp. Party</th><th>Proj.</th><th>Phase</th>
                <th>Loc</th><th>Reason</th><th>Correction</th><th>Risk</th><th>Approver</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(d => (
                <tr key={d.id}>
                  <td><span className="id" onClick={() => go(`inspection/${d.ins}`)}>{d.ins}</span></td>
                  <td className="m">{d.id}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{d.created}</td>
                  <td style={{ whiteSpace: 'nowrap', ...(d.st === 'OPN' && d.days > 3 ? { color: 'var(--er700)', fontWeight: 600 } : null) }}>{d.due}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{d.fixed || '—'}</td>
                  <td><StPill s={d.st} /></td>
                  <td>{d.r4r && d.st === 'OPN' ? <span className="pill violet">R4R</span> : d.r4r ? <span className="sub">R4R</span> : ''}</td>
                  <td style={{ maxWidth: 200 }}>{CHECKLISTS[d.cl].code}</td>
                  <td className="m" style={{ maxWidth: 220 }}>{d.cp}</td>
                  <td style={{ maxWidth: 180 }}>{d.notes}</td>
                  <td>{d.rp}</td>
                  <td>{proj(d.proj).name}</td>
                  <td>{d.ph}</td><td>{d.loc}</td><td>{d.reason}</td><td>{d.corr}</td><td>{d.risk}</td><td>{d.appr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pag total={S.defTab === 'open' ? 1284 : S.defTab === 'all' ? 532643 : 1000} />
      </div>
    </>
  )
}
