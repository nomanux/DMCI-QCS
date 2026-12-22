import { I } from '../icons.jsx'
import Select from '../components/Select.jsx'
import { useStore } from '../store.jsx'
import { PageHead } from '../components/ui.jsx'

/** [username, name, email, project access, inspector, role, position, active, merged-from] */
const USERS = [
  ['rsantos', 'Rafael Santos', 'rsantos@example.com', 'SGR, ALD', '✓', 'Checklist Officer', 'CAS Engineer', 1, 'rsantos, rsantosSGR, rsantosALD'],
  ['cmendoza', 'Carla Mendoza', 'cmendoza@example.com', 'All projects', '✓', 'Quality Inspector', 'QMD QC Inspector', 1, ''],
  ['mbautista', 'Miguel Bautista', 'mbautista@example.com', 'SGR, MPP2', '✓', 'Quality Inspector', 'CQC Architectural Inspector', 1, 'mbautista, mbautistaMPP2'],
  ['dramos', 'Dante Ramos', 'dramos@example.com', 'SGR, ALD, MPP2', '✓', 'Inspection Approver', 'Inspector Supervisor', 1, ''],
  ['lgarcia', 'Lorna Garcia', 'lgarcia@example.com', 'SGR', '', 'Quality Approver', 'Construction Manager', 1, ''],
  ['gtan', 'Grace Tan', 'gtan@example.com', 'ALD, SLC', '✓', 'Quality Inspector', 'Safety Officer', 1, ''],
  ['kuy', 'Kevin Uy', 'kuy@powergen.example.com', 'MPP2', '✓', 'Checklist Officer', 'MEPFS Subcon Engineer', 1, 'kuyMPP2, kuy-PGM'],
  ['alim', 'Anna Lim', 'alim@example.com', 'All projects', '', 'Office Admin', 'Dept. Admin – QMD', 1, ''],
  ['itadmin', 'IT Support', 'itsupport@example.com', '—', '', 'Super Admin', 'IT Personnel', 1, ''],
  ['jtan', 'Jose Tan', 'jtan@example.com', 'MPP2', '✓', 'Checklist Officer', 'MEPFS Subcon', 0, ''],
]

/** [module, view, create, edit, sign, admin] */
const PERMS = [
  ['Inspection Requests', 1, 1, 1, 0, 0],
  ['Inspection Checklist', 1, 1, 1, 1, 0],
  ['Sign-off checkpoints', 1, 0, 0, 1, 0],
  ['Approve', 1, 0, 0, 0, 0],
  ['Delegate', 0, 0, 0, 0, 0],
  ['System Admin', 1, 0, 0, 0, 0],
]

export default function Users() {
  const { S, set, toast } = useStore()
  const u = USERS[S.userSel]

  return (
    <>
      <PageHead title="User Setup"
        sub="FTQ360 has 1,857 user records (99 paid licences, 1,197 free). QCS has no per-user licence and one account per person.">
        <button className="btn sec">{I('shield', 'sm')} Manage Roles</button>
        <button className="btn pri">{I('plus', 'sm')} Add New</button>
      </PageHead>

      <div className="note amber" style={{ marginBottom: 14 }}>
        {I('merge', 'sm')}
        <div>
          <b>Migration:</b> many people have one FTQ360 username per project (e.g. <span className="kbd">rsantos</span>,{' '}
          <span className="kbd">rsantosSGR</span>, <span className="kbd">rsantosALD</span>). These are merged into one QCS
          account with access to several projects.
        </div>
      </div>

      <div className="split">
        <div className="card">
          <div className="ch">
            <div style={{ display: 'flex', gap: 8, flex: 1, flexWrap: 'wrap' }}>
              <input className="in" style={{ maxWidth: 240 }} placeholder="Search users…" />
              <Select className="in" style={{ width: 180 }}><option>All Roles</option></Select>
            </div>
            <span className="sub">Show: Active</span>
          </div>
          <div className="tw">
            <table className="t">
              <thead>
                <tr><th>Username</th><th>Name</th><th>Email</th><th>Proj. Access</th><th>Inspector</th><th>Role</th><th>Status</th></tr>
              </thead>
              <tbody>
                {USERS.map((x, i) => (
                  <tr key={x[0]} className={i === S.userSel ? 'sel' : ''} style={{ cursor: 'pointer' }} onClick={() => set({ userSel: i })}>
                    <td className="m">
                      {x[0]}
                      {x[8] ? <span className="pill violet" title={`Merged from ${x[8]}`}>{I('merge', 'sm')} {x[8].split(',').length}</span> : null}
                    </td>
                    <td>{x[1]}</td><td>{x[2]}</td><td>{x[3]}</td><td>{x[4]}</td>
                    <td><span className={`pill ${x[5].includes('Admin') ? 'violet' : 'blue'}`}>{x[5]}</span></td>
                    <td><span className={`pill ${x[7] ? 'green' : ''}`}>{x[7] ? 'Active' : 'Disabled'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" key={u[0]}>
          <div className="ch"><h3>{u[1]}</h3><span className="pill blue">{u[5]}</span></div>
          <div className="cb" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {u[8] && (
              <div className="note" style={{ background: 'var(--vi50)', borderColor: 'var(--vi200)', color: 'var(--vi700)' }}>
                {I('merge', 'sm')}<div>Merged from FTQ360 usernames: <b>{u[8]}</b></div>
              </div>
            )}
            <div className="g2e">
              <div className="f"><label>Username</label><input className="in" defaultValue={u[0]} /></div>
              <div className="f"><label>Role</label><Select className="in"><option>{u[5]}</option></Select></div>
            </div>
            <div className="g2e">
              <div className="f"><label>Position</label><input className="in" defaultValue={u[6]} /></div>
              <div className="f"><label>Responsible party</label><Select className="in"><option>QMD – Area QC</option></Select></div>
            </div>
            <div className="f"><label>Project / phase access</label><input className="in" defaultValue={u[3]} /></div>
            <label className="chk"><input type="checkbox" defaultChecked={!!u[4]} /> Inspector (can be assigned inspections)</label>
            <div>
              <div className="f"><label>Permissions</label></div>
              <table className="t perm">
                <thead><tr><th>Module</th><th>View</th><th>Create</th><th>Edit</th><th>Sign</th><th>Admin</th></tr></thead>
                <tbody>
                  {PERMS.map(p => (
                    <tr key={p[0]}>
                      <td className="m">{p[0]}</td>
                      {p.slice(1).map((v, i) => <td key={i}><input type="checkbox" defaultChecked={!!v} /></td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn sec" onClick={() => toast('Password reset link sent')}>Reset password</button>
              <button className="btn dan">Disable</button>
              <button className="btn pri" onClick={() => toast('User updated')}>Save</button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
