import { I } from '../icons.jsx'
import { useStore } from '../store.jsx'
import { PageHead } from '../components/ui.jsx'

const QUEUE = [
  ['QMD-3111220', 'Checkpoint statuses (4) + 3 photos', '2.4 MB', 'Pending'],
  ['QMD-3111222', 'New inspection — Drywall Ceiling Works, 6F', '0.8 MB', 'Pending'],
  ['QMD-3111219', 'Rectification photos (2)', '1.9 MB', 'Failed — retry'],
  ['CQC-3111215', 'Signature checkpoint (Reviewed by)', '12 KB', 'Synced'],
]

const rowIcon = st => (st === 'Synced' ? 'check' : st.startsWith('Failed') ? 'alert' : 'clock')
const rowPill = st => (st === 'Synced' ? 'green' : st.startsWith('Failed') ? 'red' : 'amber')

export default function Sync() {
  const { S, set, toast } = useStore()
  return (
    <>
      <PageHead title="Offline Sync" sub="Work done without internet is kept on this device until it's sent to the server.">
        <button className="btn pri" onClick={() => { set({ online: true }); toast('Sync started — 3 items uploading') }}>
          {I('sync', 'sm')} Sync now
        </button>
      </PageHead>

      <div className="stats">
        <div className="stat">
          <div className={`ic ${S.online ? 'g' : 'a'}`}>{I(S.online ? 'wifi' : 'wifioff')}</div>
          <div>
            <small>Connection</small>
            <b style={{ fontSize: 18 }}>{S.online ? 'Online' : 'Offline'}</b>
            <em>{S.online ? 'Last sync 14:52' : 'Since 13:40'}</em>
          </div>
        </div>
        <div className="stat"><div className="ic a">{I('up2')}</div><div><small>Waiting to upload</small><b>3</b></div></div>
        <div className="stat"><div className="ic r">{I('alert')}</div><div><small>Failed</small><b>1</b></div></div>
        <div className="stat"><div className="ic">{I('dl')}</div><div><small>Available offline</small><b>12</b><em>checklists cached</em></div></div>
      </div>

      <div className="card mt">
        <div className="ch">
          <h3>Upload queue</h3>
          <span className="sub">Conflicts are resolved per checkpoint — other inspectors' entries are never overwritten.</span>
        </div>
        {QUEUE.map(r => (
          <div className="sync-row" key={r[0]}>
            {I(rowIcon(r[3]))}
            <div><span className="id">{r[0]}</span><div className="sub">{r[1]}</div></div>
            <span className="sp" />
            <span className="sub">{r[2]}</span>
            <span className={`pill ${rowPill(r[3])}`}>{r[3]}</span>
          </div>
        ))}
      </div>

      <div className="card mt">
        <div className="ch"><h3>Available offline</h3></div>
        <div className="cb sub" style={{ lineHeight: 1.7 }}>
          Start new inspection · Select category &amp; checklist · Select responsible party · Fill out and save checklist ·
          Sign approval checkpoints. <br />
          PDF, Email and Archive need the inspection saved to the server with all attachments uploaded.
        </div>
      </div>
    </>
  )
}
