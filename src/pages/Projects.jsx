import { I } from '../icons.jsx'
import { PROJECTS } from '../data.js'
import { go, useStore } from '../store.jsx'
import { FIn, FSel, FilterCard, Pag, PageHead } from '../components/ui.jsx'

export default function Projects() {
  const { set, modal } = useStore()
  return (
    <>
      <PageHead title="Project Setup"
        sub={`122 projects in FTQ360 (sample of ${PROJECTS.length}) · Inspectors can't see a project until access is given.`}>
        <button className="btn pri" onClick={() => modal('project')}>{I('plus', 'sm')} Add New</button>
      </PageHead>

      <FilterCard>
        <FIn label="Project name or code" ph="Enter project" />
        <FSel label="Division" opts={['All Divisions', 'Construction', 'Construction-DPMC']} />
        <FSel label="Show" opts={['Active', 'Inactive', 'All']} />
      </FilterCard>

      <div className="card mt">
        <div className="tw">
          <table className="t">
            <thead>
              <tr><th>Code</th><th>Project Name</th><th>Division</th><th>Location</th><th>Phases</th><th>ITP Templates</th><th>Inspections</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {PROJECTS.map(p => (
                <tr key={p.code}>
                  <td className="m">{p.code}</td>
                  <td className="m">{p.name}</td>
                  <td>{p.div}</td><td>{p.loc}</td>
                  <td>
                    <span className="id" title={p.phases.join(', ')}>{p.phases.length} phases</span>
                    <div className="sub">{p.phases.join(' · ')}</div>
                  </td>
                  <td>P-3, P-4, P-8</td>
                  <td>{p.ins.toLocaleString()}</td>
                  <td><span className={`pill ${p.active ? 'blue' : ''}`}>{p.active ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div className="acts">
                      <button className="lnk" onClick={() => { set({ prProj: p.code }); go('progress') }}>{I('trend', 'sm')} Progress</button>
                      <button className="lnk">{I('users', 'sm')} Access</button>
                      <button className="lnk">{I('edit', 'sm')} Edit</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pag total={122} />
      </div>
    </>
  )
}
