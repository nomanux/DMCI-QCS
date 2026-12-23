import { I } from '../icons.jsx'
import Select from '../components/Select.jsx'
import { CHECKLISTS, DEFS, INS, MON, PARTIES, PEOPLE, PROJECTS, proj } from '../data.js'
import { go, useStore } from '../store.jsx'
import { allSigs } from '../workflow.js'

/*
 * Dashboards, laid out panel for panel like FTQ360's (checked on ftq360.net, Dec 2026):
 * a blue header with the "Show …" button, refresh, Category Type / Project / Period
 * filters and a table toggle, then a grid of panels with a download button each.
 * Clicking a bar filters the whole dashboard by that value, as in FTQ360.
 */

/* ---------- reference lists ---------- */

export const PERIODS = [
  ['Today (until now)', 0], ['Last 7 days (until now)', 7], ['Last 30 days (until now)', 30],
  ['Last 90 days (until now)', 90], ['Last 365 days (until now)', 365], ['This week (until now)', 1],
  ['This month (until now)', 20], ['This year (until now)', 355], ['Yesterday (only)', 1],
  ['Last week (only)', 7], ['Last month (only)', 30], ['Prior 12 weeks (not this)', 84],
  ['Prior 3 months (not this)', 90], ['Prior 12 months (not this)', 365], ['Prior 12 months (+ this)', 385],
]
const ITP_SCOPES = ['All ITPs', 'All ITPs on active Projects/Phases', 'Active ITPs on active Projects/Phases', 'Active ITPs on all Projects/Phases']

/* All dashboards, grouped the way "View All Dashboards" groups them. */
export const DASHBOARDS = [
  { k: 'appr', t: 'Pending Approvals Dashboard', g: 'Approval' },
  { k: 'priority', t: 'Priority Open Deficiency Dashboard', g: 'Deficiency' },
  { k: 'aging', t: 'Aging Open Deficiency Dashboard', g: 'Deficiency' },
  { k: 'ins', t: 'Inspections Activity Dashboard', g: 'Inspection' },
  { k: 'itpcount', t: 'ITP Count of Passed Dashboard', g: 'ITP' },
  { k: 'itp', t: 'ITP % of Inspections Passed Dashboard', g: 'ITP' },
  { k: 'def', t: 'Deficiency Analysis Dashboard', g: 'Key Metric' },
  { k: 'keymetric', t: 'Key Metric Overview Dashboard', g: 'Key Metric' },
  { k: 'rp', t: 'Responsible Party Performance Dashboard', g: 'Performance' },
  { k: 'ftqn', t: '# FTQ Inspections by Checklist Dashboard', g: 'Performance' },
  { k: 'ftqpct', t: '% FTQ Inspections by Checklist Dashboard', g: 'Performance' },
  { k: 'avgdays', t: 'Average Days To Fix Dashboard', g: 'Performance' },
  { k: 'totdays', t: 'Total Days To Fix Dashboard', g: 'Performance' },
  { k: 'accuracy', t: '% FTQ Accuracy Dashboard', g: 'Performance' },
]
/* The Dashboards menu when the user has no favorites (configured by the account manager). */
export const MENU_DASH = ['aging', 'priority', 'ins', 'itp', 'rp', 'def', 'avgdays']
const GROUPS = ['Approval', 'Deficiency', 'Inspection', 'ITP', 'Key Metric', 'Performance', 'Monthly']
const GCOL = { Approval: '#F0A040', Deficiency: '#D9531E', Inspection: '#3FA535', ITP: '#5B2C8F', 'Key Metric': '#8FD3E6', Performance: '#1F4FA8' }

/* ---------- data rows ---------- */

const NOW = new Date(2026, 11, 21)
const daysAgo = s => Math.round((NOW - new Date(s)) / 864e5)
const monthOf = d => { const x = new Date(NOW); x.setDate(x.getDate() - d); return MON[x.getMonth()] }
const person = i => PEOPLE.qc[i] || PEOPLE.qc[0]
const affil = role => (/QMD/.test(role) ? 'DMCI QMD' : /CQC/.test(role) ? 'DMCI CQC' : 'DMCI Homes')
const PRIORITY = { 1: '3 - Low', 2: '2 - Medium', 3: '1 - High' }
const insById = Object.fromEntries(INS.map(i => [i.id, i]))

export const INS_ROWS = INS.map(i => {
  const cl = CHECKLISTS[i.cl] || {}, p = proj(i.proj), q = person(i.qc)
  return {
    id: i.id, d: i.d, month: monthOf(i.d), type: /Safety/.test(cl.cat) ? 'Safety' : 'Quality',
    Division: p.div || 'Construction', Project: p.name, Phase: i.ph, Location: i.loc, Status: i.st,
    Category: cl.cat, Checklist: cl.name, 'Responsible Party': PARTIES[i.rp]?.n, 'Inspector Type': q[2],
    'Inspector Affiliation': affil(q[2]), Inspector: q[0], notes: i.def, ftq: i.def === 0 && i.st === 'Pass',
  }
})

export const DEF_ROWS = DEFS.map(x => {
  const i = insById[x.ins] || {}, cl = CHECKLISTS[x.cl] || {}, p = proj(x.proj), q = person(i.qc ?? 0)
  const d = daysAgo(x.created), fix = x.st === 'FIXED' ? 1 + (x.id % 9) : 0
  return {
    id: x.id, ins: x.ins, d, month: monthOf(d), type: /Safety/.test(cl.cat) ? 'Safety' : 'Quality',
    Division: p.div || 'Construction', Project: p.name, Phase: x.ph, Location: x.loc, Status: x.st === 'OPN' ? 'Open' : 'Fixed',
    'Inspection Responsible Party/User': PARTIES[i.rp]?.n || x.rp, 'Deficiency Responsible Party/User': x.rp,
    'Checkpoint Responsible Party': x.rp, 'Inspection Responsible Party': PARTIES[i.rp]?.n || x.rp, 'Responsible Party': x.rp,
    'Deficiency Inspector': q[0], 'Checkpoint Inspector': q[0], Inspector: q[0], 'Checkpoint Inspector Type': q[2],
    'Checkpoint Inspector Affiliation': affil(q[2]), 'Inspector Affiliation': affil(q[2]),
    'Inspection Category': cl.cat, Category: cl.cat, 'Deficiency Category': cl.cat, 'Category of Deficiency': cl.cat,
    Checklist: cl.name, Checkpoint: x.cp, Priority: PRIORITY[x.risk] || '2 - Medium', risk: x.risk,
    'Reason Classification': x.reason, 'Correction Classification': x.corr, open: x.st === 'OPN', age: x.days, fix,
  }
})

export const ITP_ROWS = INS.map(i => {
  const r = INS_ROWS.find(x => x.id === i.id), done = i.st === 'Pass'
  return {
    ...r, Phase: 'Any', Location: 'Any', 'Checklist Category': r.Category, Checklist: `${r.Category} - ${r.Checklist}`,
    Status: done ? 'Passed' : i.st === 'Draft' ? 'Insp. Planned' : 'In Progress', passed: done,
    'Due Dates': i.d > 30 ? 'Past due' : i.d > 7 ? 'Due within 7 days' : 'Future (due after 7 days)',
  }
})

const apprRows = S => allSigs(S).filter(r => r.pending).map(r => {
  const cl = CHECKLISTS[r.cl] || {}, i = insById[r.ins] || {}
  return {
    id: `${r.ins}-${r.cpid}`, d: daysAgo(r.created), type: 'Quality', Project: proj(r.proj).name, Phase: r.ph, Location: r.loc,
    Status: r.sig.replace(/:.*$/, ''), 'Inspection Responsible Party/User': PARTIES[i.rp]?.n, Approver: r.appr,
    'Inspection Category': cl.cat, Checklist: cl.name, Category: cl.cat, Priority: '2 - Medium',
  }
})

/* ---------- small helpers ---------- */

export const count = (rows, f) => {
  const m = {}
  rows.forEach(r => { const k = typeof f === 'function' ? f(r) : r[f]; if (k != null) m[k] = (m[k] || 0) + 1 })
  return Object.entries(m).sort((a, b) => b[1] - a[1])
}
export const avg = a => (a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length * 10) / 10 : 0)
const months = rows => [...new Set(rows.map(r => r.month))].sort((a, b) => MON.indexOf(a) - MON.indexOf(b))
const AGE = r => (r.age <= 7 ? '0–7 days' : r.age <= 14 ? '8–14 days' : r.age <= 30 ? '15–30 days' : '30+ days')
const AGE_COL = { '0–7 days': '#98B9FF', '8–14 days': '#F5B547', '15–30 days': '#EE7A3A', '30+ days': '#C8102E' }
const PRI_COL = { '1 - High': '#C8102E', '2 - Medium': '#F5B547', '3 - Low': '#98B9FF' }
const FIXB = r => (r.fix <= 2 ? '1–2' : r.fix <= 5 ? '3–5' : r.fix <= 7 ? '6–7' : '8+')

function csv(title, rows) {
  const body = [['Label', 'Value'], ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' }))
  a.download = `${title.replace(/[^\w]+/g, '_')}.csv`
  a.click()
}

/* ---------- panels ---------- */

function Panel({ t, rows, data, filt, onClear, children, az, setAz, tall, span }) {
  return (
    <section className={`dp ${tall ? 'tall' : ''}`} style={span ? { gridColumn: `span ${span}` } : null}>
      <header>
        <h4 title={t}>{t}</h4>
        <div className="dp-act">
          {filt && <button title="Clear filter" className="dp-ib red" onClick={onClear}>{I('unfilter', 'sm')}</button>}
          {setAz && <button title="Sort A–Z" className={`dp-ib ${az ? 'on' : ''}`} onClick={() => setAz(!az)}>{I('az', 'sm')}</button>}
          <button title="Download CSV" className="dp-ib" onClick={() => csv(t, data || [])}>{I('dl2', 'sm')}</button>
        </div>
      </header>
      <div className="dp-b">{rows === 0 ? null : children}</div>
    </section>
  )
}

/* Horizontal bar list (label · count). Click a row to filter the dashboard by it. */
export function BarList({ list, max, active, onPick, stack, colors, fmt }) {
  const top = max || Math.max(1, ...list.map(r => r[1]))
  return (
    <div className="dp-bars">
      {list.map(([k, v, parts]) => (
        <button key={k} className={`dp-row ${active === k ? 'on' : ''}`} onClick={() => onPick(k)}>
          <span className="l" title={k}>{k}</span><span className="v">{fmt ? fmt(k, v) : v}</span>
          <span className="trk">
            {stack && parts
              ? parts.map(([s, n]) => <i key={s} style={{ width: `${n / top * 100}%`, background: colors[s] }} title={`${s}: ${n}`} />)
              : <i style={{ width: `${v / top * 100}%` }} />}
          </span>
        </button>
      ))}
    </div>
  )
}

export function Columns({ list, colors, h = 170 }) {
  const top = Math.max(1, ...list.map(r => r[1]))
  const step = top <= 5 ? 1 : top <= 10 ? 2 : Math.ceil(top / 5)
  const ticks = []
  for (let v = 0; v <= top + (top % step ? step : 0); v += step) ticks.push(v)
  const mx = ticks[ticks.length - 1] || 1
  return (
    <div className="dp-cols" style={{ height: h }}>
      <div className="ax">{[...ticks].reverse().map(t => <span key={t}>{t} –</span>)}</div>
      <div className="cs">
        {list.map(([k, v]) => (
          <div key={k} className="c" title={`${k}: ${v}`}>
            <i style={{ height: `${v / mx * 100}%`, background: colors?.[k] }} /><b>{k}</b>
          </div>
        ))}
      </div>
    </div>
  )
}

function Donut({ list, total, colors }) {
  const R = 58, C = 2 * Math.PI * R
  let a = 0
  return (
    <div className="dp-donut">
      <svg viewBox="0 0 150 150">
        <circle cx="75" cy="75" r={R} fill="none" stroke="#EEF0F3" strokeWidth="22" />
        {list.map(([k, v]) => {
          const len = C * v / (total || 1), el = (
            <circle key={k} cx="75" cy="75" r={R} fill="none" stroke={colors[k] || '#9AA3AE'} strokeWidth="22"
              strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-a} transform="rotate(-90 75 75)" />
          )
          a += len
          return el
        })}
        <text x="75" y="76" textAnchor="middle" fontSize="26" fill="#1F2937">{total}</text>
        <text x="75" y="94" textAnchor="middle" fontSize="11" fill="#6B7280">total</text>
      </svg>
      <div className="lg">{list.map(([k, v]) => <div key={k}><i style={{ background: colors[k] || '#9AA3AE' }} />{k}<b>{v}</b></div>)}</div>
    </div>
  )
}

function Stats({ big, label, items }) {
  return (
    <div className="dp-stats">
      <div className="big">{big}</div><div className="lb">{label}</div>
      <div className="g">{items.map(([l, v]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
    </div>
  )
}

const ST_COL = {
  Pass: '#0B7A57', 'Incomplete (w/Open)': '#F5B547', Incomplete: '#98B9FF', 'Complete (w/Open)': '#EE7A3A', Draft: '#C9CED6',
  'Partially Completed': '#B58BE0', 'Aborted QC': '#374151', Open: '#C8102E', Fixed: '#0B7A57', Passed: '#0B7A57',
  'Insp. Planned': '#C9CED6', 'In Progress': '#98B9FF',
}

/* ---------- dashboard definitions ---------- */
/*
 * Each layout row is a list of panels; a row's panels share its width equally, like
 * FTQ360. Panel: [title, kind, field|fn, options]. kinds: bars, stack, col, donut,
 * stats, trend, hist, pct.
 */
const INS_STATS = rs => [<Stats key="s" big={rs.length} label="Inspections" items={[
  ['Checklists', new Set(rs.map(r => r.Checklist)).size], ['Notes', rs.reduce((s, r) => s + r.notes, 0)], ['Pictures', rs.length * 2],
  ['Inspectors', new Set(rs.map(r => r.Inspector)).size], ['Projects', new Set(rs.map(r => r.Project)).size],
  ['Resp. Parties', new Set(rs.map(r => r['Responsible Party'])).size],
]} />, rs.length]
const DEF_STATS = label => rs => [<Stats key="s" big={rs.length} label={label} items={[
  ['Open', rs.filter(r => r.open).length], ['Fixed', rs.filter(r => !r.open).length], ['Inspections', new Set(rs.map(r => r.ins)).size],
  ['Avg. age (open)', avg(rs.filter(r => r.open).map(r => r.age))], ['Avg. days to fix', avg(rs.filter(r => !r.open).map(r => r.fix))],
  ['Projects', new Set(rs.map(r => r.Project)).size],
]} />, rs.length]
const FTQ_STATS = rs => [<Stats key="s" big={rs.length * 18} label="FTQ Checkpoints" items={[
  ['% FTQ', `${Math.round(100 - rs.filter(r => r.notes).length / Math.max(1, rs.length) * 22)}%`], ['Deficiencies', rs.reduce((s, r) => s + r.notes, 0)],
  ['Inspections', rs.length], ['Resp. Parties', new Set(rs.map(r => r['Responsible Party'])).size],
]} />, rs.length]

const pctFtq = rs => (rs.length ? Math.round(rs.filter(r => r.ftq).length / rs.length * 100) : 0)
const byPct = (rs, f) => count(rs, f).map(([k]) => [k, pctFtq(rs.filter(r => r[f] === k))]).sort((a, b) => b[1] - a[1])

const ACTIVITY_COL = { ...ST_COL }

export const LAYOUTS = {
  ins: { title: 'Inspections', show: ['Show Inspections', 'inspections', { insTab: 'all' }], src: 'ins', rows: [
    { tall: true, p: [['Time Period', 'trend'], ['Inspections', 'donut', 'Status'], ['Stats', 'stats', INS_STATS], ['Status', 'col', 'Status']] },
    { p: [['Division', 'bars', 'Division'], ['Project', 'bars', 'Project'], ['Phase', 'bars', 'Phase'], ['Location', 'bars', 'Location']] },
    { p: [['Category', 'bars', 'Category', { az: true }], ['Checklist', 'bars', 'Checklist', { az: true }], ['Responsible Party', 'bars', 'Responsible Party']] },
    { p: [['Inspector Type', 'bars', 'Inspector Type'], ['Inspector Affiliation', 'bars', 'Inspector Affiliation'], ['Inspector', 'bars', 'Inspector']] },
  ] },
  appr: { title: 'Pending Approvals', show: ['Show Pending Approvals', 'approvals', null], src: 'appr', rows: [
    { tall: true, p: [['Project', 'bars', 'Project'], ['Phase', 'bars', 'Phase'], ['Location', 'bars', 'Location'], ['Status', 'col', 'Status']] },
    { p: [['Inspection Responsible Party/User', 'bars', 'Inspection Responsible Party/User'], ['Approver', 'bars', 'Approver']] },
    { p: [['Inspection Category', 'bars', 'Inspection Category'], ['Checklist', 'bars', 'Checklist'], ['Category', 'bars', 'Category'], ['Priority', 'bars', 'Priority'],
      ['Stats', 'stats', rs => [<Stats key="s" big={rs.length} label="Approvals" items={[['Inspections', new Set(rs.map(r => r.id.split('-').slice(0, 2).join('-'))).size], ['Approvers', new Set(rs.map(r => r.Approver)).size]]} />, rs.length]]] },
  ] },
  priority: { title: 'Priority Open Deficiencies', show: ['Show Deficiencies', 'deficiencies', { defTab: 'open' }], src: 'open', stack: 'pri', rows: [
    { tall: true, p: [['Project', 'stack', 'Project'], ['Phase', 'stack', 'Phase'], ['Location', 'stack', 'Location'], ['Status', 'col', 'Priority', { colors: PRI_COL }]] },
    { p: [['Inspection Responsible Party/User', 'stack', 'Inspection Responsible Party/User'], ['Deficiency Responsible Party/User', 'stack', 'Deficiency Responsible Party/User'], ['Deficiency Inspector', 'stack', 'Deficiency Inspector']] },
    { p: [['Inspection Category', 'stack', 'Inspection Category'], ['Checklist', 'stack', 'Checklist'], ['Category of Deficiency', 'stack', 'Category of Deficiency'], ['Priority', 'bars', 'Priority'], ['Stats', 'stats', DEF_STATS('Deficiencies')]] },
  ] },
  aging: { title: 'Aging Open Deficiencies', show: ['Show Deficiencies', 'deficiencies', { defTab: 'open' }], src: 'open', stack: 'age', rows: [
    { tall: true, p: [['Project', 'stack', 'Project'], ['Phase', 'stack', 'Phase'], ['Location', 'stack', 'Location'], ['Status', 'col', AGE, { colors: AGE_COL }]] },
    { p: [['Inspection Responsible Party/User', 'stack', 'Inspection Responsible Party/User'], ['Deficiency Responsible Party/User', 'stack', 'Deficiency Responsible Party/User'], ['Deficiency Inspector', 'stack', 'Deficiency Inspector']] },
    { p: [['Inspection Category', 'stack', 'Inspection Category'], ['Checklist', 'stack', 'Checklist'], ['Category of Deficiency', 'stack', 'Category of Deficiency'], ['Priority', 'bars', 'Priority'], ['Stats', 'stats', DEF_STATS('Deficiencies')]] },
  ] },
  itp: { title: 'ITP % of Inspections Passed', show: ['Show ITPs', 'progress', { prTab: 'itp' }], src: 'itp', itp: true, rows: [
    { tall: true, p: [['Project', 'pct', 'Project'], ['Phase', 'pct', 'Phase'], ['ITP Inspection Activity', 'trend'], ['Status', 'col', 'Status']] },
    { p: [['Location', 'pct', 'Location'], ['Checklist Category', 'pct', 'Checklist Category'], ['Checklist', 'pct', 'Checklist', { az: true }]] },
    { p: [['Responsible Party', 'pct', 'Responsible Party'], ['Inspector Type', 'pct', 'Inspector Type']] },
  ] },
  itpcount: { title: 'ITP Count of Passed', show: ['Show ITPs', 'progress', { prTab: 'itp' }], src: 'itp', itp: true, rows: [
    { tall: true, p: [['Project', 'bars', 'Project'], ['Phase', 'bars', 'Phase'], ['Status', 'col', 'Status'], ['Due Dates', 'col', 'Due Dates']] },
    { p: [['Checklist Category', 'bars', 'Checklist Category'], ['Checklist', 'bars', 'Checklist', { az: true }]] },
  ] },
  def: { title: 'Deficiency Analysis', show: ['Show Deficiencies', 'deficiencies', { defTab: 'all' }], src: 'def', rows: [
    { p: [['Deficiencies Trend', 'trend'], ['Checkpoint Responsible Party', 'bars', 'Checkpoint Responsible Party'], ['Inspection Responsible Party', 'bars', 'Inspection Responsible Party'], ['Stats', 'stats', DEF_STATS('Deficiencies Total')]] },
    { p: [['Inspection Category', 'bars', 'Inspection Category'], ['Deficiency Category', 'bars', 'Deficiency Category'], ['Checklist', 'bars', 'Checklist'], ['Checkpoint', 'bars', 'Checkpoint']] },
    { p: [['Division', 'bars', 'Division'], ['Project', 'bars', 'Project'], ['Phase', 'bars', 'Phase'], ['Location', 'bars', 'Location']] },
    { p: [['Reason Classification', 'bars', 'Reason Classification'], ['Correction Classification', 'bars', 'Correction Classification']] },
    { p: [['Checkpoint Inspector Type', 'bars', 'Checkpoint Inspector Type'], ['Checkpoint Inspector Affiliation', 'bars', 'Checkpoint Inspector Affiliation'], ['Checkpoint Inspector', 'bars', 'Checkpoint Inspector']] },
  ] },
  keymetric: { title: 'Key Metric Overview', src: 'def', rows: [
    { tall: true, p: [['Project', 'bars', 'Project'], ['Phase', 'bars', 'Phase'], ['Key Metrics', 'col', 'Status']] },
    { p: [['Key Metric Trends', 'trend'], ['Inspections with Key Metrics', 'bars', 'ins'], ['Deficiency Trend', 'trend'], ['Stats', 'stats', DEF_STATS('Deficiencies')]] },
  ] },
  rp: { title: 'Responsible Party Performance', src: 'ins', rows: [
    { p: [['% FTQ Trend', 'trend', null, { pct: true }], ['% FTQ Checkpoints By Category', 'ftq', 'Category'], ['% FTQ Checkpoints By Responsible Party', 'ftq', 'Responsible Party']] },
    { p: [['# Deficiencies Trend', 'trend', null, { src: 'def' }], ['# Deficiencies By Responsible Party', 'bars', 'Responsible Party', { src: 'def' }], ['Avg. Days To R4R By Responsible Party', 'avg', 'Responsible Party', { src: 'def' }]] },
    { p: [['Recurring Deficiencies By Checkpoint', 'bars', 'Checkpoint', { src: 'def', min: 2 }], ['Total RiskFactor Exposure By Responsible Party', 'risk', 'Responsible Party', { src: 'def' }], ['Stats', 'stats', FTQ_STATS]] },
  ] },
  ftqn: { title: '# FTQ Inspections by Checklist', src: 'ins', period: 'This month (until now)', rows: [
    { tall: true, p: [['# FTQ Inspection Trend', 'trend', null, { only: r => r.ftq }], ['# FTQ Inspections By Category', 'bars', 'Category', { only: r => r.ftq }], ['#FTQ Inspections By Checklist', 'bars', 'Checklist', { only: r => r.ftq }]] },
  ] },
  ftqpct: { title: '% FTQ Inspections by Checklist', src: 'ins', period: 'This month (until now)', rows: [
    { tall: true, p: [['% FTQ Inspection Trend', 'trend', null, { pct: true }], ['% FTQ Inspections By Category', 'ftq', 'Category'], ['% FTQ Inspections By Checklist', 'ftq', 'Checklist']] },
  ] },
  avgdays: { title: 'Average Days To Fix', show: ['Show Deficiencies', 'deficiencies', { defTab: 'all' }], src: 'fixed', rows: [
    { p: [['Division', 'avg', 'Division'], ['Project', 'avg', 'Project'], ['Phase', 'avg', 'Phase'], ['Average Days To Fix Trend', 'trend', null, { avg: true }], ['Number of Deficiencies by Days to Fix', 'hist']] },
    { p: [['Responsible Party', 'avg', 'Responsible Party'], ['Category', 'avg', 'Category'], ['Checklist', 'avg', 'Checklist'], ['Checkpoint', 'avg', 'Checkpoint']] },
    { p: [['Reason Classification', 'avg', 'Reason Classification'], ['Correction Classification', 'avg', 'Correction Classification'], ['Inspections with Deficiencies', 'bars', 'ins'], ['Deficiency Count Trend', 'trend']] },
    { tall: true, p: [['Inspector', 'avg', 'Inspector'], ['Inspector Affiliation', 'avg', 'Inspector Affiliation'], ['Status', 'col', 'Status'], ['Stats', 'stats', DEF_STATS('Deficiencies Total')]] },
  ] },
  totdays: { title: 'Total Days To Fix', show: ['Show Deficiencies', 'deficiencies', { defTab: 'all' }], src: 'fixed', rows: [
    { p: [['Division', 'sum', 'Division'], ['Project', 'sum', 'Project'], ['Phase', 'sum', 'Phase'], ['Total Days To Fix Trend', 'trend', null, { sum: true }], ['Number of Deficiencies by Days to Fix', 'hist']] },
    { p: [['Responsible Party', 'sum', 'Responsible Party'], ['Category', 'sum', 'Category'], ['Checklist', 'sum', 'Checklist'], ['Checkpoint', 'sum', 'Checkpoint']] },
    { p: [['Reason Classification', 'sum', 'Reason Classification'], ['Correction Classification', 'sum', 'Correction Classification'], ['Inspections with Deficiencies', 'bars', 'ins'], ['Deficiency Count Trend', 'trend']] },
    { tall: true, p: [['Inspector', 'sum', 'Inspector'], ['Inspector Affiliation', 'sum', 'Inspector Affiliation'], ['Status', 'col', 'Status'], ['Stats', 'stats', DEF_STATS('Deficiencies Total')]] },
  ] },
  accuracy: { title: '% FTQ Checkpoint Accuracy', show: ['Show Deficiencies', 'deficiencies', { defTab: 'all' }], src: 'def', rows: [
    { p: [['Division', 'bars', 'Division'], ['Project', 'bars', 'Project'], ['Phase', 'bars', 'Phase'], ['% FTQ Checkpoint Accuracy Trend', 'trend']] },
    { p: [['Inspection Responsible Party', 'bars', 'Inspection Responsible Party'], ['Inspection Category', 'bars', 'Inspection Category'], ['Checklist', 'bars', 'Checklist']] },
    { p: [['Checkpoint Responsible Party', 'bars', 'Checkpoint Responsible Party'], ['Category', 'bars', 'Category'], ['Checkpoint', 'bars', 'Checkpoint']] },
    { p: [['Reason Classification', 'bars', 'Reason Classification'], ['Correction Classification', 'bars', 'Correction Classification'], ['Checkpoint Inspector', 'bars', 'Checkpoint Inspector'], ['Checkpoint Inspector Affiliation', 'bars', 'Checkpoint Inspector Affiliation']] },
    { tall: true, p: [['Status', 'col', 'Status'], ['Inspections with Deficiencies', 'bars', 'ins'], ['Stats', 'stats', DEF_STATS('Items Total')]] },
  ] },
}

/* ---------- one panel ---------- */

function PanelView({ spec, rows, filt, setFilt, stackBy, az, setAz, tall, span }) {
  const [t, kind, f, o = {}] = spec
  let rs = o.src && o.srcRows ? o.srcRows : rows
  if (o.only) rs = rs.filter(o.only)
  const key = typeof f === 'string' ? f : t
  const active = filt?.[0] === key ? filt[1] : null
  const pick = k => setFilt(active === k ? null : [key, k])
  const clear = active ? () => setFilt(null) : null
  const sorted = l => (az ? [...l].sort((a, b) => String(a[0]).localeCompare(String(b[0]))) : l)
  let body = null, data = []

  if (kind === 'bars') {
    data = sorted(count(rs, f).filter(r => !o.min || r[1] >= o.min))
    body = <BarList list={data} active={active} onPick={pick} />
  } else if (kind === 'stack') {
    const sk = stackBy === 'age' ? AGE : r => r.Priority, colors = stackBy === 'age' ? AGE_COL : PRI_COL
    const order = Object.keys(colors)
    data = sorted(count(rs, f)).map(([k, v]) => [k, v, order.map(s => [s, rs.filter(r => r[f] === k && sk(r) === s).length]).filter(x => x[1])])
    body = <><BarList list={data} active={active} onPick={pick} stack colors={colors} />
      {data.length > 0 && <div className="dp-key">{order.map(s => <span key={s}><i style={{ background: colors[s] }} />{s}</span>)}</div>}</>
  } else if (kind === 'pct') {
    data = sorted(count(rs, f)).map(([k, v]) => [k, v, rs.filter(r => r[f] === k && r.passed).length])
    body = <BarList list={data.map(([k, v, p]) => [k, p])} max={Math.max(1, ...data.map(d => d[1]))} active={active} onPick={pick}
      fmt={k => { const d = data.find(x => x[0] === k); return `${d[2]} / ${Math.round(d[2] / d[1] * 100)}%` }} />
  } else if (kind === 'ftq') {
    data = byPct(rs, f)
    body = <BarList list={data} max={100} active={active} onPick={pick} fmt={(k, v) => `${v}%`} />
  } else if (kind === 'avg' || kind === 'sum') {
    data = count(rs, f).map(([k]) => {
      const xs = rs.filter(r => r[f] === k).map(r => (r.open ? r.age : r.fix))
      return [k, kind === 'avg' ? avg(xs) : xs.reduce((s, x) => s + x, 0)]
    }).sort((a, b) => b[1] - a[1])
    data = sorted(data)
    body = <BarList list={data} active={active} onPick={pick} fmt={(k, v) => `${v} d`} />
  } else if (kind === 'risk') {
    data = count(rs, f).map(([k]) => [k, rs.filter(r => r[f] === k).reduce((s, r) => s + r.risk, 0)]).sort((a, b) => b[1] - a[1])
    body = <BarList list={data} active={active} onPick={pick} />
  } else if (kind === 'col') {
    data = count(rs, f)
    body = <Columns list={data} colors={o.colors || ST_COL} h={tall ? 190 : 150} />
  } else if (kind === 'donut') {
    data = count(rs, f)
    body = <Donut list={data} total={rs.length} colors={ACTIVITY_COL} />
  } else if (kind === 'stats') {
    const [el, n] = f(rs)
    data = [['Total', n]]
    body = el
  } else if (kind === 'trend') {
    data = months(rs).map(m => {
      const xs = rs.filter(r => r.month === m)
      return [m, o.pct ? pctFtq(xs) : o.avg ? avg(xs.map(r => r.fix)) : o.sum ? xs.reduce((s, r) => s + r.fix, 0) : xs.length]
    })
    body = <Columns list={data} colors={Object.fromEntries(data.map(d => [d[0], '#7C8AA0']))} h={tall ? 190 : 140} />
  } else if (kind === 'hist') {
    data = ['1–2', '3–5', '6–7', '8+'].map(b => [b, rs.filter(r => FIXB(r) === b).length])
    body = <Columns list={data} colors={Object.fromEntries(data.map(d => [d[0], '#7C8AA0']))} h={140} />
  }

  const empty = kind !== 'stats' && kind !== 'col' && !data.length
  return (
    <Panel t={t} rows={empty ? 0 : 1} data={data} filt={active} onClear={clear} az={az}
      setAz={o.az ? setAz : null} tall={tall} span={span}>{body}</Panel>
  )
}

/* ---------- View All Dashboards ---------- */

function Explore() {
  const { S, set } = useStore()
  const fav = S.dashFav || []
  const g = S.dashGroup || 'All'
  const list = DASHBOARDS.filter(d => (g === 'All' ? true : g === 'My Favorites' ? fav.includes(d.k) : d.g === g))
  const toggle = k => {
    const next = fav.includes(k) ? fav.filter(x => x !== k) : fav.length >= 6 ? fav : [...fav, k]
    try { localStorage.setItem('qcs.dashFav', JSON.stringify(next)) } catch { /* private mode */ }
    set({ dashFav: next })
  }
  return (
    <div className="dx">
      <h2>All Dashboards</h2>
      <p>Please select up to 6 favorite dashboards to include in your Dashboards menu by clicking on the stars once to set a favorite and a second time to unset it. If you have no selected favorites, the menu will have all dashboards configured by the administrator/account manager.</p>
      <div className="dx-wrap">
        <div className="dx-f">
          <h5>Filter by:</h5>
          {['All', 'My Favorites', ...GROUPS].map(x => <button key={x} className={g === x ? 'on' : ''} onClick={() => set({ dashGroup: x })}>{x}</button>)}
        </div>
        <div className="dx-l">
          {GROUPS.map(gr => {
            const ds = list.filter(d => d.g === gr)
            return ds.length ? (
              <div key={gr} className="dx-row">
                {ds.map(d => (
                  <div key={d.k} className="dx-c" style={{ borderColor: GCOL[d.g] }}>
                    <button className="nm" onClick={() => { set({ dashTab: d.k, dashFilt: null }); go('dashboard') }}>{d.t}</button>
                    <button className={`dx-star ${fav.includes(d.k) ? 'on' : ''}`} title={fav.includes(d.k) ? 'Unset favorite' : 'Set favorite'} onClick={() => toggle(d.k)}>{I('star', 'sm')}</button>
                  </div>
                ))}
              </div>
            ) : null
          })}
          {!list.length && <p className="sub">No dashboards here yet.</p>}
        </div>
      </div>
    </div>
  )
}

/* ---------- page ---------- */

const PROJ_OPTS = ['All Projects', ...PROJECTS.map(p => p.name)]

export default function Dashboard() {
  const { S, set, toast } = useStore()
  const k = S.dashTab === 'open' ? 'priority' : S.dashTab
  if (k === 'explore') return <div className="dpg"><Explore /></div>
  const L = LAYOUTS[k] || LAYOUTS.ins
  const st = (S.dashF && S.dashF[k]) || {}
  const period = st.period || L.period || (L.src === 'ins' || L.src === 'appr' || k === 'rp' ? 'Last 30 days (until now)' : 'Last 90 days (until now)')
  const type = st.type || 'All Category Types'
  const pj = st.proj || (L.itp ? PROJ_OPTS[1] : 'All Projects')
  const scope = st.scope || ITP_SCOPES[2]
  const upd = patch => set({ dashF: { ...(S.dashF || {}), [k]: { ...st, ...patch } } })
  const filt = S.dashFilt && S.dashFilt.k === k ? S.dashFilt.f : null
  const setFilt = f => set({ dashFilt: f ? { k, f } : null })
  const az = S.dashAz || {}

  const days = (PERIODS.find(p => p[0] === period) || [0, 30])[1]
  const base = { ins: INS_ROWS, def: DEF_ROWS, open: DEF_ROWS.filter(r => r.open), fixed: DEF_ROWS, itp: ITP_ROWS, appr: apprRows(S) }
  const scoped = src => base[src]
    .filter(r => L.itp || src === 'open' || r.d == null || r.d <= days)
    .filter(r => type === 'All Category Types' || r.type === type)
    .filter(r => pj === 'All Projects' || r.Project === pj)
  const apply = rs => (filt ? rs.filter(r => String(r[filt[0]]) === String(filt[1])) : rs)
  const rows = apply(scoped(L.src))
  const defRows = apply(scoped('def'))

  return (
    <div className="dpg">
      <div className="dh">
        <h2>{L.title}</h2>
        <div className="dh-r">
          {L.show && <button className="dh-btn" onClick={() => { set(L.show[2] || {}); go(L.show[1]) }}>{L.show[0]}</button>}
          <button className="dh-ib" title="Refresh" onClick={() => toast('Dashboard refreshed')}>{I('sync', 'sm')}</button>
          <Select className="in dh-sel" value={type} onChange={e => upd({ type: e.target.value })}>
            {['All Category Types', 'Quality', 'Safety'].map(o => <option key={o}>{o}</option>)}
          </Select>
          {L.itp && (
            <Select className="in dh-sel" value={scope} onChange={e => upd({ scope: e.target.value })}>{ITP_SCOPES.map(o => <option key={o}>{o}</option>)}</Select>
          )}
          <Select className="in dh-sel" value={pj} onChange={e => upd({ proj: e.target.value })}>
            {(L.itp ? PROJ_OPTS.slice(1) : PROJ_OPTS).map(o => <option key={o}>{o}</option>)}
          </Select>
          {!L.itp && (
            <Select className="in dh-sel" value={period} onChange={e => upd({ period: e.target.value })}>{PERIODS.map(([o]) => <option key={o}>{o}</option>)}</Select>
          )}
          <button className={`dh-tb ${S.dashTable ? 'on' : ''}`} title="Table view" onClick={() => set({ dashTable: !S.dashTable })}>{I('table', 'sm')}</button>
        </div>
      </div>

      {filt && (
        <div className="dfilt">Filtered by <b>{filt[0]}</b>: {filt[1]} <button onClick={() => setFilt(null)}>{I('x', 'sm')} Clear</button></div>
      )}

      {S.dashTable ? (
        <div className="card dtab">
          <table className="t">
            <thead><tr>{['ID', 'Project', 'Phase', 'Location', 'Status', 'Checklist'].map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td>{r.ins || String(r.id).startsWith('QMD') || String(r.id).startsWith('CQC') ? <a className="id" href={`#/inspection/${r.ins || String(r.id).split('-').slice(0, 2).join('-')}`}>{r.id}</a> : r.id}</td>
                  <td>{r.Project}</td><td>{r.Phase}</td><td>{r.Location}</td><td>{r.Status}</td><td className="sub">{r.Checklist}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan="6" className="sub">No records for these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="dgrid">
          {L.rows.map((row, ri) => {
            const span = 60 / row.p.length
            return row.p.map((spec, pi) => {
              const o = spec[3] || {}
              const src = o.src ? { ...o, srcRows: o.src === 'def' ? defRows : rows } : o
              return (
                <PanelView key={`${ri}-${pi}`} spec={[spec[0], spec[1], spec[2], src]} rows={rows} filt={filt} setFilt={setFilt}
                  stackBy={L.stack} tall={row.tall} span={span}
                  az={az[`${k}:${spec[0]}`]} setAz={v => set({ dashAz: { ...az, [`${k}:${spec[0]}`]: v } })} />
              )
            })
          })}
        </div>
      )}
    </div>
  )
}
