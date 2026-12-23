import { I } from '../icons.jsx'
import Select from './Select.jsx'
import {
  AllProj, CATS, CHECKLISTS, CORRS, ME, PARTIES, PEOPLE, PERIODS, PROJECTS, REASONS, dOff,
} from '../data.js'
import { go, useStore } from '../store.jsx'
import { FSel, StPill } from './ui.jsx'
import { SECTIONS } from '../pages/sections.js'

function MWrap({ title, foot, width, children }) {
  const { modal } = useStore()
  return (
    <div className="ov" onClick={e => { if (e.target === e.currentTarget) modal(null) }}>
      <div className="mo" style={width ? { width } : undefined}>
        <div className="mh"><h3>{title}</h3><button className="x" onClick={() => modal(null)}>{I('x')}</button></div>
        <div className="mb">{children}</div>
        <div className="mf">{foot}</div>
      </div>
    </div>
  )
}

/** Single-choice list used by the Reason / Correction pickers. */
const PickList = ({ items }) => (
  <div className="tree" style={{ border: '1px solid var(--g200)', borderRadius: 8, maxHeight: 320, overflow: 'auto' }}>
    {items.map((r, i) => (
      <label className="trow chk" style={{ cursor: 'pointer' }} key={i}>
        <input type="radio" name="pk" defaultChecked={i === 0} /> <span style={{ flex: 1 }}>{r}</span>
      </label>
    ))}
  </div>
)

/** Renders whichever modal `S.modal` names; nothing when it is null. */
export default function Modals() {
  const { S, modal, toast, setCp } = useStore()
  const m = S.modal
  if (!m) return null

  const Cancel = <button className="btn sec" onClick={() => modal(null)}>Cancel</button>
  const Done = ({ label, msg, cls = 'pri' }) => (
    <button className={`btn ${cls}`} onClick={() => { modal(null); toast(msg) }}>{label}</button>
  )

  if (m === 'irf') return (
    <MWrap title="Create Inspection Request (IRF)" width={640}
      foot={<>{Cancel}<Done label={<>{I('send', 'sm')} Submit IRF</>} msg="IRF-SGR-0414 created · Inspector notified" /></>}>
      <div className="g2e">
        <FSel label="Project *" opts={PROJECTS.map(p => p.name)} />
        <FSel label="Phase *" opts={PROJECTS[0].phases} />
      </div>
      <div className="g2e">
        <FSel label="Category *" opts={CATS.map(c => c[0])} />
        <FSel label="Checklist *" opts={CHECKLISTS.map(c => c.name)} />
      </div>
      <div className="f"><label>Activity <i>*</i></label><input className="in" defaultValue="Ceiling Board Installation" /></div>
      <div className="g2e">
        <div className="f"><label>Location <i>*</i></label><input className="in" defaultValue="Tower 1 · 5F" /></div>
        <div className="f"><label>Location/Ref#</label><input className="in" defaultValue="Units 501–508" /></div>
      </div>
      <div className="g2e">
        <div className="f"><label>Balance (not yet ready)</label><input className="in" placeholder="e.g. Units 509, 510" /></div>
        <FSel label="Responsible party" opts={PARTIES.map(p => p.n)} />
      </div>
      <FSel label="Assign inspector" opts={['Auto-assign by category', ...PEOPLE.qc.map(p => `${p[0]} — ${p[2]}`)]} />
      <div className="note amber">{I('clock', 'sm')}<div>Inspector will be notified by Email, Teams and SMS. Inspection must start within <b>24 h</b>.</div></div>
    </MWrap>
  )

  if (m === 'delegate') return (
    <MWrap title="Request Delegation"
      foot={<>{Cancel}<Done label="Send to Office Admin" msg="Delegation request sent to Office Admin" /></>}>
      <dl className="kv"><dt>IRF</dt><dd>IRF-KLH-0035 · Column Layout</dd><dt>Current</dt><dd>Unassigned</dd></dl>
      <FSel label="Delegate to *" opts={PEOPLE.qc.map(p => `${p[0]} — ${p[2]}`)} />
      <div className="f"><label>Reason <i>*</i></label><textarea className="in" defaultValue="Assigned inspector on leave until Dec 28." /></div>
      <p className="hint">Delegation is approved by the Office Admin and recorded in the Activity Log.</p>
    </MWrap>
  )

  if (m === 'abort') return (
    <MWrap title="Mark checkpoint as Aborted (ABR)"
      foot={<>{Cancel}<Done label="Mark as Aborted" msg="Checkpoint marked ABR · Supervisor notified" cls="dan" /></>}>
      <div className="note">{I('alert', 'sm')}<div><b>This records that the normal QC process was not completed.</b> The inspection status becomes “Aborted QC” and never shows as Pass. A reason and evidence are required.</div></div>
      <FSel label="Nonconformity type *" opts={['Major nonconformity', 'Stop-work condition']} />
      <div className="f"><label>Reason / remarks <i>*</i></label><textarea className="in" placeholder="Describe the issue and who decided to continue the activity" /></div>
      <div className="f"><label>Decision by <i>*</i></label><Select className="in"><option>Lorna Garcia — Construction Manager</option></Select></div>
      <div className="f"><label>Supporting evidence <i>*</i></label>
        <div style={{ border: '1px dashed var(--g300)', borderRadius: 8, padding: 18, textAlign: 'center', color: 'var(--g500)', fontSize: 13 }}>
          {I('up2')}<br />Drop photos or files · up to 10 files, 50 MB each
        </div>
      </div>
    </MWrap>
  )

  if (m === 'return') return (
    <MWrap title="Return for Rectification"
      foot={<>{Cancel}<Done label={<>{I('left', 'sm')} Return to Rafael Santos</>} msg="Returned · Section B unlocked for Rafael Santos" cls="dan" /></>}>
      <p style={{ fontSize: 13, color: 'var(--g600)' }}>Only the sections with open items are unlocked for the Checklist Officer.</p>
      <div className="tree" style={{ border: '1px solid var(--g200)', borderRadius: 8 }}>
        {[['B. Primer coverage uniform', 'OPN'], ['B. Pipe penetrations sealed', 'PC']].map(r => (
          <label className="trow chk" key={r[0]}>
            <input type="checkbox" defaultChecked /> <span style={{ flex: 1 }}>{r[0]}</span><StPill s={r[1]} />
          </label>
        ))}
      </div>
      <FSel label="Reason classification" opts={REASONS} />
      <div className="f"><label>Comment</label><textarea className="in" defaultValue="Re-apply primer at Unit 421 pipe chase. Attach after photo." /></div>
    </MWrap>
  )

  if (m === 'submit') return (
    <MWrap title="Sign: Issued by (QMD QC Inspector)"
      foot={<>{Cancel}
        <button className="btn pri" onClick={() => { setCp(102233581, 'signed'); modal(null); toast('Signed · Dante Ramos notified · Section B locked') }}>
          {I('pen', 'sm')} Sign &amp; Endorse
        </button></>}>
      <dl className="kv">
        <dt>Inspection</dt><dd>QMD-3111220</dd>
        <dt>Signature chkpt.</dt><dd>102233581</dd>
        <dt>Next approver</dt><dd>Dante Ramos — Reviewed by (Inspector Supervisor)</dd>
      </dl>
      <div className="note amber">{I('alert', 'sm')}<div>1 checkpoint is <b>OPN</b>, 1 is <b>PC</b> and 1 mandatory checkpoint is unanswered. Status will be <b>Incomplete (w/Open)</b>.</div></div>
      <div className="f"><label>Signature</label>
        <div style={{ height: 120, border: '1px solid var(--g300)', borderRadius: 8, background: 'var(--input)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Brush Script MT', cursive", fontSize: 36, color: 'var(--p600)', position: 'relative' }}>
          C. Mendoza<button className="lnk" style={{ position: 'absolute', right: 6, bottom: 6 }}>Clear</button>
        </div>
      </div>
      <label className="chk"><input type="checkbox" defaultChecked /> Also sign attached IRF</label>
    </MWrap>
  )

  if (m === 'approve') return (
    <MWrap title="Sign approval checkpoint"
      foot={<>{Cancel}<Done label={<>{I('pen', 'sm')} Sign</>} msg="Signed · Office Admin and trades notified" cls="ok" /></>}>
      <p style={{ fontSize: 13, color: 'var(--g600)' }}>All forms and the inspection summary have been validated. Your signature completes this sign-off checkpoint.</p>
      <div className="f"><label>Comment (optional)</label><textarea className="in" /></div>
      <label className="chk"><input type="checkbox" defaultChecked /> Sign attached IRF</label>
    </MWrap>
  )

  if (m === 'reason') return (
    <MWrap title="Reason Classification" foot={<>{Cancel}<Done label="Select" msg="Reason set" /></>}>
      <PickList items={REASONS} />
    </MWrap>
  )

  if (m === 'corr') return (
    <MWrap title="Correction Classification" foot={<>{Cancel}<Done label="Select" msg="Correction classification set" /></>}>
      <PickList items={CORRS.map(c => `${c[0]} — ${c[1]}`)} />
    </MWrap>
  )

  if (m === 'ca') return (
    <MWrap title="Add Corrective Action" foot={<>{Cancel}<Done label="Add" msg="Corrective action added" /></>}>
      <div className="f"><label>Description <i>*</i></label><textarea className="in" placeholder="What must be corrected" /></div>
      <div className="g2e">
        <FSel label="Responsible party" opts={PARTIES.map(p => p.n)} />
        <div className="f"><label>Due date</label><input className="in" defaultValue={dOff(-3)} /></div>
      </div>
      <div className="g2e">
        <FSel label="Correction classification" opts={CORRS.map(c => `${c[0]} ${c[1]}`)} />
        <div className="f"><label>Risk factor</label><input className="in" defaultValue="2" /></div>
      </div>
    </MWrap>
  )

  if (m === 'delinsp') return (
    <MWrap title="Delete inspection"
      foot={<>{Cancel}<Done label={<>{I('trash', 'sm')} Delete</>} msg="Inspection deleted" cls="dan" /></>}>
      <p style={{ fontSize: 14, lineHeight: 1.5 }}>Delete this inspection? Its checkpoints, photos and signatures are removed with it.</p>
    </MWrap>
  )

  if (m === 'archive') return (
    <MWrap title="Archive inspection"
      foot={<>{Cancel}<Done label={<>{I('arch', 'sm')} Archive</>} msg="Inspection archived (can be restored)" cls="dan" /></>}>
      <p style={{ fontSize: 14, lineHeight: 1.5 }}>The inspection is hidden from lists but kept with its history and attachments, and can be restored by an admin.</p>
      <FSel label="Reason *" opts={['Wrong checklist type', 'Duplicate inspection', 'Created by mistake', 'Other']} />
    </MWrap>
  )

  if (m === 'columns') return (
    <MWrap title="Manage columns" foot={<>{Cancel}<Done label="Apply" msg="Columns updated" /></>}>
      {['Insp. ID', 'Last Activity', 'Insp. Date', 'Status', 'Routing', 'Checklist', 'Resp. Party', 'User', 'Proj.', 'Phase', 'Loc', 'Equip.', 'Location/Ref#', 'First Insp.', 'Last Insp.', 'Insp. Notes'].map((c, i) => (
        <label className="chk" key={c}><input type="checkbox" defaultChecked={i < 15 && i !== 7 && i !== 11} /> {c}</label>
      ))}
    </MWrap>
  )

  if (m === 'checkpoint') return (
    <MWrap title="Add Checkpoint" foot={<>{Cancel}<Done label="Create Checkpoint" msg="Checkpoint added" /></>}>
      <div className="f"><label>Text <i>*</i></label><textarea className="in" placeholder="If multiple checkpoints will be created, add one line per checkpoint (up to 100)." /></div>
      <div className="g2e">
        <div className="f"><label>Code</label><input className="in" defaultValue="CT104-32" /></div>
        <FSel label="Segment" opts={['Formworks', 'Rebar', 'MEP Sleeves', 'Pour', 'Sign-off']} />
      </div>
      <div className="g2e">
        <FSel label="Type" opts={['Quality', 'Safety', 'Signature (approval)']} />
        <FSel label="Prerequisite" opts={['None', 'After: Formworks', 'After: Rebar + MEP Sleeves']} />
      </div>
      <div className="g2e">
        <FSel label="Category" opts={['(Same as Checklist)', ...CATS.map(c => c[0])]} />
        <div className="f"><label>Default risk factor</label><input className="in" defaultValue="1" /></div>
      </div>
      <label className="chk"><input type="checkbox" defaultChecked /> Mandatory</label>
      <label className="chk"><input type="checkbox" defaultChecked /> Photo required</label>
    </MWrap>
  )

  if (m === 'checklist') return (
    <MWrap title="Add Checklist" foot={<>{Cancel}<Done label="Create Checklist" msg="Checklist created" /></>}>
      <div className="f"><label>Title <i>*</i></label><textarea className="in" placeholder="If multiple checklists will be created, add one line per checklist (up to 100)." /></div>
      <div className="g2e">
        <div className="f"><label>Code</label><input className="in" defaultValue="CT255" /></div>
        <FSel label="Category" opts={CATS.map(c => c[0])} />
      </div>
      <FSel label="Type" opts={['Standard Checklist', 'Safety Checklist', 'Nonconformance Report']} />
      <FSel label="Workflow type" opts={['Sequential', 'Non-sequential with prerequisites', 'Segmented / multi-stage']} />
    </MWrap>
  )

  if (m === 'planitem') return (
    <MWrap title="Add Plan Item" foot={<>{Cancel}<Done label="Create" msg="Plan item added" /></>}>
      <div className="g2e">
        <div className="f"><label>Plan items to create</label><input className="in" defaultValue="1" /></div>
        <div className="f"><label>Code</label><input className="in" defaultValue="P-3-90" /></div>
      </div>
      <FSel label="Checklist" opts={CHECKLISTS.map(c => c.name)} />
      <div className="g2e">
        <div className="f"><label>Num. of inspections</label><input className="in" defaultValue="1" /></div>
        <FSel label="Responsible party" opts={['(All)', ...PARTIES.map(p => p.n)]} />
      </div>
    </MWrap>
  )

  if (m === 'project') return (
    <MWrap title="Add Project" foot={<>{Cancel}<Done label="Create Project" msg="Project created" /></>}>
      <FSel label="Division" opts={['Construction', 'Construction-DPMC']} />
      <div className="f"><label>Title <i>*</i></label><textarea className="in" placeholder="If multiple projects will be created, add one line per project (up to 20)." /></div>
      <div className="g2e">
        <div className="f"><label>Code</label><input className="in" defaultValue="LUM" /></div>
        <div className="f"><label>Email</label><input className="in" defaultValue="lum_construction@example.com" /></div>
      </div>
      <FSel label="ITP templates" opts={['P-3, P-4, P-8']} />
      <label className="chk"><input type="checkbox" defaultChecked /> Activate access for automated print outs</label>
    </MWrap>
  )

  if (m === 'runpo') return (
    <MWrap title="Run Print Out" foot={<>{Cancel}<Done label="Run" msg="Print out queued — you will be notified when ready" /></>}>
      <FSel label="Project" opts={AllProj} />
      <FSel label="Period" opts={PERIODS} />
      <FSel label="Format" opts={['PDF', 'Excel (XLSX)', 'CSV']} />
      <label className="chk"><input type="checkbox" defaultChecked /> Include photos</label>
      <p className="hint">Large print outs run in the background — you'll get a notification and it will appear in Report History.</p>
    </MWrap>
  )

  if (m === 'profile') return (
    <MWrap title="My Profile"
      foot={<>
        <button className="btn dan" onClick={() => { modal(null); go('login') }}>Log out</button>
        <span style={{ flex: 1 }} />{Cancel}<Done label="Save" msg="Profile updated" />
      </>}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <div className="av">{ME.ini}</div>
        <div><b>{ME.name}</b><div className="sub">{ME.user} · {ME.role} · {ME.dept}</div></div>
      </div>
      <div className="g2e">
        <div className="f"><label>Email</label><input className="in" defaultValue="cmendoza@example.com" /></div>
        <div className="f"><label>Mobile (for SMS)</label><input className="in" defaultValue="+63 9•• ••• 4412" /></div>
      </div>
      <div className="f"><label>Notify me by</label>
        <div style={{ display: 'flex', gap: 16 }}>
          <label className="chk"><input type="checkbox" defaultChecked /> Email</label>
          <label className="chk"><input type="checkbox" defaultChecked /> Teams</label>
          <label className="chk"><input type="checkbox" /> SMS</label>
        </div>
      </div>
      <div className="g2e">
        <div className="f"><label>Current password</label><input className="in" type="password" /></div>
        <div className="f"><label>New password</label><input className="in" type="password" /></div>
      </div>
    </MWrap>
  )

  if (m === 'password') return (
    <MWrap title="Change Password" foot={<>{Cancel}<Done label="Update password" msg="Password updated" /></>}>
      <div className="f"><label>Current password <i>*</i></label><input className="in" type="password" /></div>
      <div className="f"><label>New password <i>*</i></label><input className="in" type="password" /></div>
      <div className="f"><label>Confirm new password <i>*</i></label><input className="in" type="password" /></div>
      <p className="hint">At least 12 characters, with a number and a symbol. You stay signed in on this device.</p>
    </MWrap>
  )

  if (m === 'forgot') return (
    <MWrap title="Reset forgotten password" foot={<>{Cancel}<Done label="Send link" msg="Reset link sent" /></>}>
      <div className="f"><label>User ID or email</label><input className="in" defaultValue="cmendoza" /></div>
      <p className="hint">We'll email a reset link to the address on your account.</p>
    </MWrap>
  )

  if (m === 'pdf') return (
    <MWrap title="Preview PDF — QMD-3111220" width={620}
      foot={<>
        <button className="btn sec" onClick={() => { modal(null); toast('Emailed to project team') }}>{I('mail', 'sm')} Email</button>
        <Done label={<>{I('dl', 'sm')} Get PDF</>} msg="Downloaded QMD-3111220.pdf" />
      </>}>
      <div style={{ background: 'var(--g100)', padding: 18, borderRadius: 8 }}>
        <div style={{ background: '#fff', padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,.08)', fontSize: 11, lineHeight: 1.6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid var(--p500)', paddingBottom: 8, marginBottom: 10 }}>
            <b style={{ color: 'var(--p500)', fontSize: 13 }}>DMCI HOMES · QC-CW-005.7</b><span>QMD-3111220</span>
          </div>
          <b>Architectural – Pre-waterproofing Checklist</b><br />
          Sage Residences · Tower 1 · 4F · IRF-SGR-0412 · Status: Incomplete (w/Open)
          <table className="t" style={{ marginTop: 10, fontSize: 11 }}>
            <tbody>
              {SECTIONS[1].cps.map(c => (
                <tr key={c.id}><td>{c.t}</td><td>{(S.cps[c.id] ?? c.s) || '—'}</td><td>{c.obs || ''}</td></tr>
              ))}
            </tbody>
          </table>
          <div style={{ display: 'flex', gap: 30, marginTop: 20, flexWrap: 'wrap' }}>
            <div>Prepared by: <i style={{ fontFamily: 'cursive', color: 'var(--p600)' }}>R. Santos</i></div>
            <div>Issued by: ____</div><div>Received by: ____</div>
          </div>
        </div>
      </div>
    </MWrap>
  )

  return null
}
