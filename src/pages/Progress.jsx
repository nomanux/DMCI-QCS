import { I } from '../icons.jsx'
import Select from '../components/Select.jsx'
import { LOCS, PROJECTS, proj } from '../data.js'
import { go, useStore } from '../store.jsx'
import { PageHead, Seg } from '../components/ui.jsx'

const COLS = ['Formworks', 'Rebar', 'Concrete Pouring', 'Drywall Ceiling', 'Pre-waterproofing', 'Painting', 'Cabinet', 'Unit Turnover']
const ST = ['Pass', 'Pass', 'Pass', 'Complete (w/Open)', 'Incomplete', 'Incomplete (w/Open)', '—', '—']
const FLOORS = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3]
const CELL_CLASS = { 'Pass': 'cg', 'Complete (w/Open)': 'ca', 'Incomplete': 'cb2', 'Incomplete (w/Open)': 'cr', '—': 'cn' }
const CELL_MARK = { 'Pass': '✓', 'Complete (w/Open)': '!', 'Incomplete': '…', 'Incomplete (w/Open)': 'OPN', '—': '' }
const LEGEND = [['cg', 'Pass'], ['ca', 'Complete (w/Open)'], ['cb2', 'Incomplete'], ['cr', 'Incomplete (w/Open)'], ['cn', 'Not started']]

/** Status shown in the floor × checklist matrix. Invented, but stable per cell. */
function cellStatus(f, ci) {
  let s = ci <= (12 - f) + 2 ? (ci <= (12 - f) ? 'Pass' : ST[3 + ((f + ci) % 3)]) : '—'
  if (f <= 4 && ci <= 5) s = 'Pass'
  if (f <= 3 && ci === 6) s = 'Incomplete'
  return s
}

function ProgressMatrix({ p, code }) {
  const { toast } = useStore()
  return (
    <>
      <div className="card">
        <div className="ch">
          <h3>{I('build')} {p.name} · {LOCS[code][0]} — inspection progress by floor</h3>
          <div className="legend" style={{ flexDirection: 'row', gap: 14, flexWrap: 'wrap' }}>
            {LEGEND.map(l => (
              <div key={l[1]}><span className={`cell ${l[0]}`} style={{ width: 14, height: 14 }} />{l[1]}</div>
            ))}
          </div>
        </div>
        <div className="tw">
          <table className="t mx">
            <thead>
              <tr><th>Location</th>{COLS.map(c => <th key={c} style={{ textAlign: 'center' }}>{c}</th>)}<th>Complete</th></tr>
            </thead>
            <tbody>
              {FLOORS.map(f => {
                const done = COLS.filter((c, ci) => ci <= (12 - f) || (f <= 4 && ci <= 5)).length
                return (
                  <tr key={f}>
                    <td className="m">{f}F</td>
                    {COLS.map((c, ci) => {
                      const s = cellStatus(f, ci)
                      return (
                        <td key={c}>
                          <span className={`cell ${CELL_CLASS[s] || 'cn'}`}
                            title={`${p.name} · ${LOCS[code][0]} ${f}F · ${c}: ${s}`}
                            onClick={() => (s === '—' ? toast('Not started — no inspection yet') : go('inspection/QMD-3111220'))}>
                            {CELL_MARK[s]}
                          </span>
                        </td>
                      )
                    })}
                    <td><b>{Math.round(done / COLS.length * 100)}%</b></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="stats mt" style={{ marginTop: 14 }}>
        {[['Inspections in project', p.ins.toLocaleString()], ['Pass', '78%'], ['With open items', '9%'], ['Not started (planned)', '184']].map(s => (
          <div className="stat" key={s[0]}><div><small>{s[0]}</small><b>{s[1]}</b></div></div>
        ))}
      </div>
    </>
  )
}

const ITP_ITEMS = [
  ['P-3-1', 'Architectural – Pre-waterproofing (Non-Unit Areas)', 24, 19, 17],
  ['P-3-5', 'Architectural – Kitchen Cabinet Installation', 240, 168, 151],
  ['P-3-7', 'Architectural – Drywall Ceiling Works', 120, 96, 80],
  ['P-8-2', 'Structural – Concrete Pouring', 60, 58, 55],
  ['P-4-3', 'Electrical – Lightning Arrester / Grounding', 4, 2, 2],
  ['P-5-9', 'T&C – Elevator Acceptance', 6, 3, 2],
  ['P-6-2', 'Post-Construction – Unit Turnover Punchlist', 240, 42, 30],
]

const ItpProgress = ({ p }) => (
  <div className="card">
    <div className="ch">
      <h3>Planned ITP inspections — {p.name}</h3>
      <span className="sub">Planned vs. done vs. passed, per ITP plan item</span>
    </div>
    <div className="tw">
      <table className="t">
        <thead>
          <tr><th>Plan item</th><th>Checklist</th><th>Planned</th><th>Done</th><th>Passed</th><th style={{ width: 260 }}>% of planned passed</th></tr>
        </thead>
        <tbody>
          {ITP_ITEMS.map(r => (
            <tr key={r[0]}>
              <td className="m">{r[0]}</td><td className="m">{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td>
              <td>
                <div className="bar" style={{ gridTemplateColumns: '1fr 46px' }}>
                  <div className="tr"><i style={{ width: `${r[4] / r[2] * 100}%` }} /></div>
                  <b>{Math.round(r[4] / r[2] * 100)}%</b>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)

const GANTT = [
  ['Structural QC Inspection', 0, 5, '#07389D'],
  ['Architectural QC Inspection', 3, 10, '#2B5CC4'],
  ['MEPFS Inspection', 4, 10, '#6D28D9'],
  ['Testing & Commissioning MEPFS', 9, 12, '#047857'],
  ['Post-Construction', 11, 12, '#B45309'],
]

const Timeline = ({ p }) => (
  <div className="card">
    <div className="ch"><h3>ITP timeline — {p.name} (2026–2027)</h3></div>
    <div className="gantt">
      <div className="gr" style={{ fontSize: 11, color: 'var(--g500)' }}>
        <span>Phase</span>
        <div className="gm">{['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Jan 27'].map(m => <span key={m}>{m}</span>)}</div>
      </div>
      {GANTT.map(r => (
        <div className="gr" key={r[0]}>
          <span className="m">{r[0]}</span>
          <div className="gt">
            <i style={{ left: `${r[1] / 12 * 100}%`, width: `${(r[2] - r[1]) / 12 * 100}%`, background: r[3] }} />
            <b className="today" style={{ left: `${11.7 / 12 * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  </div>
)

export default function Progress() {
  const { S, set } = useStore()
  const p = proj(S.prProj)
  return (
    <>
      <PageHead title="Project & ITP Progress" sub="How far each project is through its planned inspections.">
        <Select className="in" style={{ width: 240 }} value={S.prProj} onChange={e => set({ prProj: e.target.value })}>
          {PROJECTS.map(x => <option value={x.code} key={x.code}>{x.name} ({x.code})</option>)}
        </Select>
      </PageHead>
      <div style={{ marginBottom: 14 }}>
        <Seg k="prTab" opts={[['prog', 'Project Inspection Progress'], ['itp', 'Project ITP Progress'], ['time', 'ITP Timeline']]} />
      </div>
      {S.prTab === 'prog' ? <ProgressMatrix p={p} code={S.prProj} />
        : S.prTab === 'itp' ? <ItpProgress p={p} />
          : <Timeline p={p} />}
    </>
  )
}
