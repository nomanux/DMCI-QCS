import { I } from '../icons.jsx'
import { go, useStore } from '../store.jsx'
import { StPill } from '../components/ui.jsx'

const PREVIEW = [
  ['Shop drawings on site', 'FTQ'],
  ['Material submittal approved', 'FTQ'],
  ['Surface dry, moisture ≤ 5%', 'FIXED'],
  ['Primer coverage uniform', 'OPN'],
  ['Pipe penetrations sealed', 'PC'],
]

export default function Login() {
  const { modal } = useStore()
  return (
    <div className="login">
      <div className="lf">
        <div className="brand">
          <svg width="26" height="26" viewBox="0 0 24 24">
            <rect width="24" height="24" rx="5" fill="#07389D" />
            <path d="M7 17V7h4a5 5 0 0 1 0 10z" fill="none" stroke="#fff" strokeWidth="2" />
          </svg>
          DMCI HOMES <span style={{ fontWeight: 500, color: 'var(--g500)', fontSize: 13 }}>QCS</span>
        </div>
        <div className="frm">
          <h1>Build it right the first time</h1>
          <p>Sign in to the Quality Control System to create checklists, inspect on site, and track deficiencies to closure.</p>
          <div className="tabs2">
            <button className="on">{I('user', 'sm')} Site User</button>
            <button>{I('shield', 'sm')} Admin</button>
          </div>
          <div className="f"><label>User ID <i>*</i></label><input className="in lg" placeholder="Enter your User ID" defaultValue="cmendoza" /></div>
          <div className="f" style={{ marginTop: 14 }}>
            <label style={{ display: 'flex', justifyContent: 'space-between' }}>
              Password <i>*</i>
              <a style={{ marginLeft: 'auto', color: 'var(--p500)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }} onClick={() => modal('forgot')}>Forgot password?</a>
            </label>
            <input className="in lg" type="password" defaultValue="••••••••••" />
          </div>
          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 12, border: '1px solid var(--g300)', borderRadius: 8, padding: '10px 12px', background: 'var(--input)' }}>
            <input type="checkbox" defaultChecked style={{ width: 18, height: 18, accentColor: 'var(--p500)' }} />
            <span style={{ fontSize: 13 }}>I'm not a robot</span>
            <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--g400)' }}>captcha</span>
          </div>
          <label className="chk" style={{ marginTop: 14 }}>
            <input type="checkbox" defaultChecked /> Keep me signed in on this device (needed for offline mode)
          </label>
          <button className="btn pri lg" style={{ width: '100%', marginTop: 18 }} onClick={() => go('dashboard')}>Login {I('arrow', 'sm')}</button>
          <button className="btn sec lg" style={{ width: '100%', marginTop: 10 }} onClick={() => go('dashboard')}>Sign in with Microsoft</button>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--g500)' }}>
          <span>{I('lock', 'sm')} Secure sign-in · Session times out after 30 min idle</span>
          <span>DMCI Homes QCS © 2026</span>
        </div>
      </div>

      <div className="lr">
        <div className="bd">
          <b style={{ fontSize: 14 }}>Pre-waterproofing Checklist</b>
          <div className="sub" style={{ margin: '2px 0 8px' }}>Sage Residences · Tower 1 · 4F</div>
          {PREVIEW.map(r => (
            <div className="r" key={r[0]}><span>{r[0]}</span><StPill s={r[1]} /></div>
          ))}
        </div>
        <span className="tag">⌂ DMCI Homes Quality Control</span>
        <h2>Every checkpoint, every unit,<br />first time quality.</h2>
        <p>Replacing FTQ360 with one platform for QMD and Construction QC.</p>
      </div>
    </div>
  )
}
