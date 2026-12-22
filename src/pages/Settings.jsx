import { I } from '../icons.jsx'
import Select from '../components/Select.jsx'
import { CATS, CORRS, IST, REASONS } from '../data.js'
import { useStore } from '../store.jsx'
import { IsPill, PageHead, Seg, StPill } from '../components/ui.jsx'

const TABS = [
  ['cat', 'Category Setup'], ['reason', 'Reason Classifications'], ['corr', 'Correction Classifications'],
  ['status', 'Checklist Statuses'], ['notif', 'Notifications & Escalation'], ['terms', 'Custom Terms'],
  ['storage', 'Storage & Retention'],
]

const CP_STATUSES = [
  ['Checkpoint', 'FTQ', 'First Time Quality', 'No corrections required'],
  ['Checkpoint', 'FIXED', 'Fixed', 'Correction done and verified'],
  ['Checkpoint', 'OPN', 'Open', 'Correction outstanding'],
  ['Checkpoint', 'NA', 'Not Applicable', 'Checkpoint does not apply'],
  ['Checkpoint', 'PC', 'Partially Completed', 'New in QCS — some portions done; next activity may proceed'],
  ['Checkpoint', 'ABR', 'Aborted', 'New in QCS — major nonconformity but work continued; reason & evidence required'],
]

const IST_PURPOSE = {
  'Draft': 'Not yet started', 'Incomplete': 'Unanswered checkpoints',
  'Incomplete (w/Open)': 'Unanswered + open items', 'Fail (final)': 'Closed as failed',
  'Complete (w/Open)': 'All answered, open items remain', 'Pass': 'All answered, no open items',
  'Report Complete/WIP': 'Report issued, work in progress', 'Partially Completed': 'New in QCS',
  'Aborted QC': 'New in QCS',
}

const TERMS = [['Community', 'Project'], ['Plan', 'ITP'], ['Vendor', 'Responsible Party'], ['Trade', 'Category'], ['Fixed', 'FIXED'], ['Ready for review', 'R4R']]

const Categories = () => (
  <table className="t">
    <thead><tr><th>Category Name</th><th>Code</th><th>Type</th><th>Notes</th><th>Active</th></tr></thead>
    <tbody>
      {CATS.map(c => (
        <tr key={c[1]}>
          <td className="m">{c[0]}</td><td>{c[1]}</td>
          <td><span className={`pill ${c[2] === 'Safety' ? 'amber' : ''}`}>{c[2]}</span></td>
          <td>{c[3] || '—'}</td><td><span className="switch on" /></td>
        </tr>
      ))}
    </tbody>
  </table>
)

const Reasons = () => (
  <table className="t">
    <thead><tr><th>Code</th><th>Reason Classification Name</th><th>Category</th><th>Active</th></tr></thead>
    <tbody>
      {REASONS.map((r, i) => (
        <tr key={r}><td>{i + 2}</td><td className="m">{r}</td><td>(All)</td><td><span className="switch on" /></td></tr>
      ))}
    </tbody>
  </table>
)

const Corrections = () => (
  <table className="t">
    <thead><tr><th>Code</th><th>Correction Classification Name</th><th>Category</th><th>Active</th></tr></thead>
    <tbody>
      {CORRS.map(c => (
        <tr key={c[0] + c[1]}><td>{c[0]}</td><td className="m">{c[1]}</td><td>(All)</td><td><span className="switch on" /></td></tr>
      ))}
    </tbody>
  </table>
)

const Statuses = () => (
  <table className="t">
    <thead><tr><th>Level</th><th>Status</th><th>Name</th><th>Purpose</th></tr></thead>
    <tbody>
      {CP_STATUSES.map(s => (
        <tr key={s[1]}><td>{s[0]}</td><td><StPill s={s[1]} /></td><td className="m">{s[2]}</td><td>{s[3]}</td></tr>
      ))}
      {IST.map(s => (
        <tr key={s}><td>Inspection</td><td><IsPill s={s} /></td><td className="m">{s}</td><td>{IST_PURPOSE[s]}</td></tr>
      ))}
    </tbody>
  </table>
)

const Notifications = () => (
  <div className="cb" style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 640 }}>
    <div className="g2e">
      <div className="f"><label>Inspection must start within</label><Select className="in"><option>24 hours</option></Select></div>
      <div className="f"><label>Escalate after</label><Select className="in"><option>2 business days</option></Select></div>
    </div>
    <div className="f">
      <label>Channels</label>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <label className="chk"><input type="checkbox" defaultChecked /> Email (Outlook)</label>
        <label className="chk"><input type="checkbox" defaultChecked /> Microsoft Teams</label>
        <label className="chk"><input type="checkbox" defaultChecked /> SMS</label>
      </div>
    </div>
    <div className="f"><label>Escalate to</label><Select className="in"><option>Inspector Supervisor → Construction Manager</option></Select></div>
    <div className="f">
      <label>Email preview</label>
      <div className="mailp">
        <div><b>Subject:</b> Request for Inspection – Sage Residences – Primer Application</div>
        <div className="sub" style={{ margin: '6px 0 10px' }}>To: Carla Mendoza · Cc: Dante Ramos</div>
        <dl className="kv">
          <dt>Project</dt><dd>Sage Residences</dd>
          <dt>Date</dt><dd>December 21, 2026 (Monday)</dd>
          <dt>Activity</dt><dd>Primer Application</dd>
          <dt>Location</dt><dd>4th Floor Unit 411 (pipe chase), 421, 427, 429, 432, LDK</dd>
          <dt>Balance</dt><dd>Units 424, 425, 426</dd>
          <dt>IRF</dt><dd><span className="id">IRF-SGR-0412</span></dd>
          <dt>Checklist</dt><dd><span className="id">QMD-3111220</span></dd>
        </dl>
      </div>
    </div>
  </div>
)

const Terms = () => (
  <table className="t">
    <thead><tr><th>Default term</th><th>Shown in QCS as</th></tr></thead>
    <tbody>
      {TERMS.map(r => (
        <tr key={r[0]}><td>{r[0]}</td><td><input className="in" defaultValue={r[1]} style={{ maxWidth: 260 }} /></td></tr>
      ))}
    </tbody>
  </table>
)

const Storage = () => (
  <div className="cb" style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 640 }}>
    <div className="bar" style={{ gridTemplateColumns: '140px 1fr 110px' }}>
      <span>Attachments</span>
      <div className="tr"><i style={{ width: '86%', background: 'var(--wa500)' }} /></div>
      <b>859 / 1,000 GB</b>
    </div>
    <div className="note amber">
      {I('alert', 'sm')}
      <div>FTQ360 attachments alone are 859 GB (Dec 2026), up from 763 GB in Aug 2026. Plan for more than 1 TB at go-live.</div>
    </div>
    <dl className="kv">
      <dt>Inspections</dt><dd>189,444</dd>
      <dt>Deficiencies</dt><dd>532,643</dd>
      <dt>Users</dt><dd>1,857 records</dd>
      <dt>Retention</dt><dd>Records 15 years · Activity log 90 days</dd>
    </dl>
  </div>
)

export default function Settings() {
  const { S } = useStore()
  const BODY = { cat: Categories, reason: Reasons, corr: Corrections, status: Statuses, notif: Notifications, terms: Terms, storage: Storage }
  const Body = BODY[S.sysTab]

  return (
    <>
      <PageHead title="System Tables Setup" sub="Reference data used across checklists, inspections and deficiencies.">
        <button className="btn pri">{I('plus', 'sm')} Add New</button>
      </PageHead>
      <div style={{ marginBottom: 14, overflowX: 'auto' }}><Seg k="sysTab" opts={TABS} /></div>
      <div className="card"><div className="tw">{Body && <Body />}</div></div>
    </>
  )
}
