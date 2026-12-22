import { I } from '../icons.jsx'
import Select from '../components/Select.jsx'
import {
  AllProj, CHECKLISTS, DEFS, INS, MON, PARTIES, PERIODS, PROJECTS, SIGS, countBy, proj, sc,
} from '../data.js'
import { go, useStore } from '../store.jsx'
import { Bars, PageHead, Seg, Tile } from '../components/ui.jsx'

const TABS = [
  ['ins', 'Inspection Activity'], ['def', 'Deficiency Analysis'],
  ['open', 'Open Deficiencies (Priority & Aging)'], ['rp', 'Responsible Party Performance'],
  ['appr', 'Pending Approvals'],
]

const STATS = [
  ['Inspections (2026)', '53,654', 'clip', '', '▲ 8.2% vs 2025'],
  ['Open deficiencies', '1,284', 'alert', 'r', '▼ 3.1% this month'],
  ['Awaiting my action', '7', 'clock', 'a', '2 overdue > 24h'],
  ['Pass this week', '412', 'check', 'g', '▲ 12% vs last week'],
]

function DashFilters() {
  const { toast } = useStore()
  return (
    <div className="card cb" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', padding: '12px 16px' }}>
      <Select className="in" style={{ width: 170 }}><option>All Category Types</option><option>Quality</option><option>Safety</option></Select>
      <Select className="in" style={{ width: 210 }}>{AllProj.map(o => <option key={o}>{o}</option>)}</Select>
      <Select className="in" style={{ width: 220 }}>{PERIODS.map(o => <option key={o}>{o}</option>)}</Select>
      <span className="sp" style={{ flex: 1 }} />
      <button className="btn sec" onClick={() => go('deficiencies')}>{I('list', 'sm')} Show list</button>
      <button className="btn sec" style={{ width: 32, padding: 0 }} onClick={() => toast('Dashboard refreshed')}>{I('reset', 'sm')}</button>
    </div>
  )
}

/* ---------- tab bodies ---------- */

function InspectionActivity() {
  const dist = [['FTQ', 58, 'var(--ok500)'], ['FIXED', 21, 'var(--p500)'], ['OPN', 9, 'var(--er500)'], ['PC', 6, 'var(--wa500)'], ['NA', 5, 'var(--g300)'], ['ABR', 1, '#1F2937']]
  const R = 54, C = 2 * Math.PI * R
  let a = 0
  const arcs = dist.map(([label, pct, color]) => {
    const len = C * pct / 100
    const arc = { label, color, len, off: -a }
    a += len
    return arc
  })
  const v = [3.9, 4.1, 4.6, 4.2, 4.8, 5.0, 4.7, 5.3, 4.4, 4.9, 4.6, 3.1]
  const vd = [1.1, 1.0, 1.3, 1.2, 1.4, 1.2, 1.1, 1.5, 1.0, 1.2, 1.1, 0.8]

  return (
    <>
      <div className="g2 mt">
        <div className="card">
          <div className="ch">
            <h3>Inspections by month (2026)</h3>
            <div className="legend" style={{ flexDirection: 'row', gap: 14 }}>
              <div><i style={{ background: '#07389D' }} />Inspections</div>
              <div><i style={{ background: '#98B9FF' }} />With deficiencies</div>
            </div>
          </div>
          <div className="cb">
            <svg viewBox="0 0 600 220" style={{ width: '100%', height: 220 }}>
              {[0, 1, 2, 3].map(i => (
                <g key={i}>
                  <line x1="34" x2="595" y1={20 + i * 55} y2={20 + i * 55} stroke="#F3F4F6" />
                  <text x="26" y={24 + i * 55} fontSize="10" fill="#9CA3AF" textAnchor="end">{6 - i * 2}k</text>
                </g>
              ))}
              {v.map((x, i) => {
                const X = 48 + i * 46, h = x / 6 * 165, hd = vd[i] / 6 * 165
                return (
                  <g key={i}>
                    <rect x={X} y={185 - h} width="16" height={h} rx="3" fill="#07389D" />
                    <rect x={X + 18} y={185 - hd} width="16" height={hd} rx="3" fill="#98B9FF" />
                    <text x={X + 17} y="203" fontSize="10" fill="#6B7280" textAnchor="middle">{MON[i]}</text>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>
        <div className="card">
          <div className="ch"><h3>Checkpoint status mix</h3></div>
          <div className="cb" style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
            <svg width="160" height="160" viewBox="0 0 140 140">
              <g transform="rotate(-90 70 70)">
                {arcs.map(d => (
                  <circle key={d.label} cx="70" cy="70" r={R} fill="none" stroke={d.color} strokeWidth="16"
                    strokeDasharray={`${d.len} ${C - d.len}`} strokeDashoffset={d.off} />
                ))}
              </g>
              <text x="70" y="66" textAnchor="middle" fontSize="18" fontWeight="700" fill="#111827">532k</text>
              <text x="70" y="84" textAnchor="middle" fontSize="10" fill="#6B7280">checkpoints</text>
            </svg>
            <div className="legend" style={{ flex: 1 }}>
              {dist.map(d => <div key={d[0]}><i style={{ background: d[2] }} />{d[0]}<b>{d[1]}%</b></div>)}
            </div>
          </div>
        </div>
      </div>

      <div className="tiles mt">
        <Tile t="Inspections per project"><Bars rows={PROJECTS.slice(0, 5).map(p => [p.name, p.ins])} /></Tile>
        <Tile t="Inspections per phase"><Bars rows={[['Architectural QC', 3120], ['Structural QC', 2410], ['MEPFS QC', 1380], ['Testing & Commissioning', 990], ['Post-Construction', 540]]} /></Tile>
        <Tile t="Inspections per inspector type"><Bars rows={[['QMD QC Inspector', 2980], ['CQC Architectural', 2210], ['CQC MEPFS', 1310], ['T&C Engineer', 820], ['Safety Officer', 420]]} /></Tile>
        <Tile t="Inspections per status"><Bars rows={[['Pass', 41230], ['Incomplete (w/Open)', 4120], ['Complete (w/Open)', 3380], ['Incomplete', 2410], ['Partially Completed', 1290], ['Draft', 980], ['Aborted QC', 244]]} /></Tile>
      </div>

      <div className="tiles mt">
        <Tile t="Inspections per checklist"><Bars rows={sc(countBy(INS, x => CHECKLISTS[x.cl].name.split(' – ')[1] || CHECKLISTS[x.cl].name).slice(0, 5), 1490)} /></Tile>
        <Tile t="Inspections per responsible party"><Bars rows={sc(countBy(INS, x => PARTIES[x.rp].n).slice(0, 5), 1490)} /></Tile>
        <Tile t="Inspections per location"><Bars rows={sc(countBy(INS, x => x.loc.split(' · ')[0]).slice(0, 5), 1490)} /></Tile>
        <Tile t="Stats">
          <dl className="kv" style={{ gridTemplateColumns: '1fr auto' }}>
            <dt>Inspections</dt><dd>189,444</dd><dt>Checklists</dt><dd>302</dd>
            <dt>Pictures</dt><dd>1.42 M</dd><dt>Inspectors</dt><dd>1,296</dd>
            <dt>Projects</dt><dd>122</dd><dt>Resp. parties</dt><dd>137</dd>
          </dl>
        </Tile>
      </div>
    </>
  )
}

function DeficiencyAnalysis() {
  return (
    <>
      <div className="stats mt">
        {[['Total deficiencies', '532,643'], ['Open', '1,284'], ['Fixed', '531,359'], ['Avg. days to fix', '3.4']].map(s => (
          <div className="stat" key={s[0]}><div><small>{s[0]}</small><b>{s[1]}</b></div></div>
        ))}
      </div>
      <div className="tiles mt">
        <Tile t="By division"><Bars rows={[['Construction', 498210], ['Construction-DPMC', 34433]]} cls="r" /></Tile>
        <Tile t="By project"><Bars rows={PROJECTS.slice(0, 5).map((p, i) => [p.name, [6120, 5480, 4410, 3920, 2210][i]])} cls="r" /></Tile>
        <Tile t="By deficiency category"><Bars rows={sc(countBy(DEFS, d => CHECKLISTS[d.cl].ftqCat).slice(0, 5), 1800)} cls="r" /></Tile>
        <Tile t="By checklist"><Bars rows={sc(countBy(DEFS, d => CHECKLISTS[d.cl].code).slice(0, 5), 1800)} cls="r" /></Tile>
      </div>
      <div className="tiles mt">
        <Tile t="By reason classification"><Bars rows={sc(countBy(DEFS, d => d.reason).slice(0, 5), 1800)} cls="r" /></Tile>
        <Tile t="By correction classification"><Bars rows={sc(countBy(DEFS, d => d.corr).slice(0, 5), 1800)} cls="r" /></Tile>
        <Tile t="By checkpoint item"><Bars rows={sc(countBy(DEFS, d => d.cp).slice(0, 5), 1800)} cls="r" /></Tile>
        <Tile t="By checkpoint inspector type"><Bars rows={[['QMD QC Inspector', 212], ['CQC Architectural', 164], ['CQC MEPFS', 97], ['T&C Engineer', 41]]} cls="r" /></Tile>
      </div>
    </>
  )
}

function OpenDeficiencies() {
  const open = DEFS.filter(d => d.st === 'OPN')
  return (
    <>
      <div className="g2e mt">
        <Tile t="Aging of open deficiencies"><Bars rows={[['0–2 days', 620], ['3–7 days', 401], ['8–14 days', 182], ['15–30 days', 61], ['> 30 days', 20]]} cls="r" /></Tile>
        <Tile t="Priority (risk factor)"><Bars rows={[['3 – High', 214], ['2 – Medium', 577], ['1 – Low', 493]]} cls="r" /></Tile>
      </div>
      <div className="tiles mt">
        <Tile t="Project"><Bars rows={countBy(open, d => proj(d.proj).name)} cls="r" /></Tile>
        <Tile t="Phase"><Bars rows={countBy(open, d => d.ph)} cls="r" /></Tile>
        <Tile t="Location"><Bars rows={countBy(open, d => d.loc.split(' · ')[0])} cls="r" /></Tile>
        <Tile t="Status"><Bars rows={[['OPN', open.filter(d => !d.r4r).length], ['OPN · Ready for review', open.filter(d => d.r4r).length]]} cls="r" /></Tile>
      </div>
      <div className="tiles mt">
        <Tile t="Deficiency responsible party"><Bars rows={countBy(open, d => d.rp)} cls="r" /></Tile>
        <Tile t="Checklist"><Bars rows={countBy(open, d => CHECKLISTS[d.cl].code)} cls="r" /></Tile>
        <Tile t="Category of deficiency"><Bars rows={countBy(open, d => CHECKLISTS[d.cl].ftqCat)} cls="r" /></Tile>
        <Tile t="Stats">
          <dl className="kv" style={{ gridTemplateColumns: '1fr auto' }}>
            <dt>Open deficiencies</dt><dd>1,284</dd>
            <dt>Ready for review</dt><dd>312</dd>
            <dt>Past due</dt><dd style={{ color: 'var(--er700)' }}>263</dd>
            <dt>Oldest</dt><dd>41 days</dd>
          </dl>
        </Tile>
      </div>
    </>
  )
}

function PartyPerformance() {
  const tr = [88, 87, 89, 86, 90, 91, 89, 92, 90, 91, 93, 92]
  const y = v => 160 - (v - 80) * 10
  return (
    <>
      <div className="g2 mt">
        <Tile t="% FTQ trend (all responsible parties)">
          <svg viewBox="0 0 600 180" style={{ width: '100%', height: 180 }}>
            <polyline fill="none" stroke="#07389D" strokeWidth="2.5" points={tr.map((v, i) => `${30 + i * 50},${y(v)}`).join(' ')} />
            {tr.map((v, i) => (
              <g key={i}>
                <circle cx={30 + i * 50} cy={y(v)} r="3.5" fill="#07389D" />
                <text x={30 + i * 50} y="176" fontSize="10" fill="#6B7280" textAnchor="middle">{MON[i]}</text>
              </g>
            ))}
            <text x="30" y={y(tr[0]) - 10} fontSize="10" fill="#6B7280">{tr[0]}%</text>
            <text x="580" y={y(tr[11]) - 10} fontSize="10" fill="#07389D" textAnchor="end" fontWeight="700">{tr[11]}%</text>
          </svg>
        </Tile>
        <Tile t="% FTQ checkpoints by category">
          <Bars rows={[['Electrical', 96], ['Concrete', 93], ['Architectural', 91], ['Waterproofing', 87], ['Drywall Ceiling Works', 84]]} suffix="%" />
        </Tile>
      </div>
      <div className="tiles mt">
        <Tile t="% FTQ checkpoints by responsible party"><Bars rows={PARTIES.slice(0, 6).map((p, i) => [p.n, [86, 83, 95, 90, 92, 94][i]])} suffix="%" /></Tile>
        <Tile t="# deficiencies by responsible party"><Bars rows={sc(countBy(DEFS, d => d.rp).slice(0, 6), 1800)} cls="r" /></Tile>
        <Tile t="Avg. days to R4R by responsible party"><Bars rows={PARTIES.slice(0, 6).map((p, i) => [p.n, [2.8, 4.1, 1.9, 3.2, 2.2, 1.6][i]])} suffix=" d" /></Tile>
        <Tile t="Total risk-factor exposure"><Bars rows={PARTIES.slice(0, 6).map((p, i) => [p.n, [42, 57, 18, 26, 15, 9][i]])} cls="r" /></Tile>
      </div>
      <div className="card mt">
        <div className="ch">
          <h3>Recurring deficiencies by checkpoint</h3>
          <span className="sub">Same checkpoint failed 3+ times in the period</span>
        </div>
        <div className="tw">
          <table className="t">
            <thead><tr><th>Checkpoint</th><th>Checklist</th><th>Responsible party</th><th>Occurrences</th><th>Avg. days to fix</th></tr></thead>
            <tbody>
              {[['Hanger rod spacing ≤ 1.2 m', 'QC-FW-002A.08', 'BuildRite Ceiling Systems', 9, 4.3],
              ['Primer coverage uniform, no missed areas', 'QC-CW-005.7', 'AquaSeal Waterproofing', 7, 2.1],
              ['Surface free from honeycomb after stripping', 'QC-CW-001.09', 'Civil Works – In-house', 5, 3.6],
              ['Paint finish free from runs / sags', 'PCG-FM-046.6', 'ColorPro Painting', 4, 1.8]].map(r => (
                <tr key={r[0]}>
                  <td className="m">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td>
                  <td><span className="pill red">{r[3]}</span></td><td>{r[4]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

function PendingApprovalsTab() {
  const pend = SIGS.filter(s => !s.done)
  return (
    <div className="tiles mt">
      <Tile t="Pending by approver"><Bars rows={countBy(pend, s => s.appr)} /></Tile>
      <Tile t="Pending by sign-off type"><Bars rows={countBy(pend, s => s.sig.replace(/\(|\)/g, ''))} /></Tile>
      <Tile t="Pending by project"><Bars rows={countBy(pend, s => proj(s.proj).name)} /></Tile>
      <Tile t="Waiting time"><Bars rows={[['< 1 day', 4], ['1–2 days', 3], ['3–5 days', 2], ['> 5 days', 1]]} /></Tile>
    </div>
  )
}

export default function Dashboard() {
  const { S, modal } = useStore()
  const BODY = { ins: InspectionActivity, def: DeficiencyAnalysis, open: OpenDeficiencies, rp: PartyPerformance, appr: PendingApprovalsTab }
  const Body = BODY[S.dashTab] || PendingApprovalsTab

  return (
    <>
      <PageHead title="Good afternoon, Carla" sub="Quality overview across all projects you have access to.">
        <button className="btn pri" onClick={() => modal('irf')}>{I('plus', 'sm')} Start New Inspection</button>
      </PageHead>
      <div className="stats">
        {STATS.map(s => (
          <div className="stat" key={s[0]}>
            <div className={`ic ${s[3]}`}>{I(s[2])}</div>
            <div>
              <small>{s[0]}</small><b>{s[1]}</b>
              <em className={s[3] === 'r' || !s[4].startsWith('▼') ? '' : 'dn'}>{s[4]}</em>
            </div>
          </div>
        ))}
      </div>
      <div style={{ margin: '14px 0', overflowX: 'auto' }}><Seg k="dashTab" opts={TABS} /></div>
      <DashFilters />
      <Body />
    </>
  )
}
