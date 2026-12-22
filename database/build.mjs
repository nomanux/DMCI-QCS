/**
 * Builds the demo database from the same sample data the app shows (src/data.js),
 * so every ID, name and status in the database matches a screen in the prototype.
 *
 *   node database/build.mjs      → writes database/seed.sql and database/qcs-demo.db
 *
 * schema.sql is hand-written; seed.sql and qcs-demo.db are generated.
 * The .db file is written with Node's built-in `node:sqlite` (Node 22.13+). On older
 * Node versions only seed.sql is written; load it with: sqlite3 qcs-demo.db < schema.sql < seed.sql
 */
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  PROJECTS, CATS, CHECKLISTS, PARTIES, REASONS, CORRS, PEOPLE, INS, DEFS, IRFS, SIGS, WFL, IST, LOCS,
} from '../src/data.js'
import { SECTIONS } from '../src/pages/sections.js'

const here = dirname(fileURLToPath(import.meta.url))
const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 }

/** 'Dec 21, 2026' → '2026-12-21' (null for blanks). */
const iso = s => {
  const m = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(s || '')
  return m ? `${m[3]}-${String(MON[m[1]]).padStart(2, '0')}-${m[2].padStart(2, '0')}` : null
}
const q = v => v === null || v === undefined || v === '' ? 'NULL'
  : typeof v === 'number' ? String(v)
  : typeof v === 'boolean' ? (v ? '1' : '0')
  : `'${String(v).replace(/'/g, "''")}'`
const rows = (table, cols, data) => data.length
  ? `INSERT INTO ${table} (${cols.join(', ')}) VALUES\n` + data.map(r => '  (' + r.map(q).join(', ') + ')').join(',\n') + ';\n\n'
  : ''

const catCode = name => (CATS.find(c => c[0] === name) || [])[1] || null
const partyCode = name => (PARTIES.find(p => p.n === name) || {}).c || null
const routeCode = Object.fromEntries(Object.entries(WFL).map(([k, v]) => [k, v]))

/* ---------- reference data ---------- */
const statuses = [
  ['FTQ', 'checkpoint', 'First Time Quality', 'No corrections required'],
  ['FIXED', 'checkpoint', 'Fixed', 'Correction done and verified'],
  ['OPN', 'checkpoint', 'Open', 'Correction outstanding'],
  ['NA', 'checkpoint', 'Not Applicable', 'Checkpoint does not apply'],
  ['PC', 'checkpoint', 'Partially Completed', 'New in QCS: some portions done; next activity may proceed'],
  ['ABR', 'checkpoint', 'Aborted', 'New in QCS: major nonconformity but work continued; reason and evidence required'],
  ...IST.map(s => [s, 'inspection', s, null]),
  ...Object.entries(WFL).map(([k, v]) => [k, 'routing', v, null]),
]

/* ---------- people → users ---------- */
const people = [
  ...PEOPLE.eng.map(p => [...p, 'Checklist Officer']),
  ...PEOPLE.qc.map(p => [...p, 'Quality Inspector']),
  ...PEOPLE.sup.map(p => [...p, 'Inspection Approver']),
  ...PEOPLE.appr.map(p => [...p, 'Quality Approver']),
  ['Anna Lim', 'AL', 'Dept. Admin – QMD', 'Office Admin'],
  ['IT Support', 'IT', 'IT Personnel', 'Super Admin'],
]
const uname = n => n === 'IT Support' ? 'itadmin' : (n.split(' ')[0][0] + n.split(' ').slice(-1)[0]).toLowerCase()
/* FTQ360 inspector types, renamed by DMCI in Custom Terms (see custom_terms below). */
const inspType = (pos, role) =>
  /Safety/.test(pos) ? 'Construction-Safety Officers'
  : /T&C/.test(pos) ? 'QMD-T&C Engineer'
  : /^QMD/.test(pos) ? 'QMD-Inspector/Auditor'
  : /CQC/.test(pos) ? 'Construction-CQC Inspector'
  : /Survey/.test(pos) ? 'Construction-Survey'
  : /CAS/.test(pos) ? 'Construction-CAS Engineer (Create)'
  : /MEPFS/.test(pos) ? 'Construction-MEPF Engineer (Create)'
  : /Construction Manager/.test(pos) ? 'Construction Manager/MEPF Lead'
  : /Area Manager|Project Officer|Supervisor/.test(pos) ? 'Construction Area Managers/CQC Management/BIM//Earthworks/DHCS/PCG/QMD Management/IT'
  : role === 'Super Admin' ? 'FTQ360 Admin' : null
const users = people.map((p, i) => [i + 1, uname(p[0]), p[0], `${uname(p[0])}@example.com`, p[3], p[2],
  ['Quality Inspector', 'Checklist Officer'].includes(p[3]) ? 1 : 0, 1,
  /Subcon/.test(p[2]) ? 'PGM-MEPF' : 'QMD-QC', inspType(p[2], p[3]), p[3] === 'Super Admin' ? 0 : 1])
const userId = name => (users.find(u => u[2] === name) || [])[0] || null
const roles = ['Super Admin', 'Office Admin', 'Checklist Officer', 'Quality Inspector', 'Inspection Approver', 'Quality Approver']
const legacy = [['rsantos', 'rsantosSGR'], ['rsantos', 'rsantosALD'], ['mbautista', 'mbautistaMPP2'], ['kuy', 'kuyMPP2'], ['kuy', 'kuy-PGM']]
  .map(([u, l]) => [(users.find(x => x[1] === u) || [])[0], l]).filter(r => r[0])
const userProjects = []
users.forEach(u => {
  const all = ['Super Admin', 'Office Admin'].includes(u[4]) || u[2] === 'Carla Mendoza'
  ;(all ? PROJECTS : PROJECTS.filter((_, i) => (i + u[0]) % 3 === 0 || i === 0)).forEach(p => userProjects.push([u[0], p.code]))
})

/* ---------- checkpoint templates (from the inspection screen) ---------- */
const CPT_COLS = ['id', 'checklist_code', 'section', 'seq', 'text', 'hint', 'mandatory', 'is_signature', 'prerequisite',
  'code', 'type_code', 'category_code', 'parent_id', 'job_ready', 'note_options', 'copy_mode', 'mand_attachment', 'mand_observation', 'mand_reason', 'mand_correction']
const cpt = o => CPT_COLS.map(k => o[k] ?? (k.startsWith('mand') || k === 'job_ready' || k === 'is_signature' || k === 'mandatory' ? 0 : null))
const cpTemplates = []
SECTIONS.forEach(s => s.cps.forEach((c, ci) => cpTemplates.push(cpt({
  id: c.id, checklist_code: CHECKLISTS[0].code, section: s.t, seq: ci + 1, text: c.t, hint: c.h, mandatory: c.mand ? 1 : 0,
  is_signature: s.sig ? 1 : 0, prerequisite: s.dep, type_code: s.sig ? 'Approval' : 'Quality',
  job_ready: /Pre-requisites/.test(s.t) ? 1 : 0, mand_attachment: s.sig ? 1 : 0,
  mand_observation: c.mand ? 1 : 0, mand_reason: s.sig ? 0 : 1, copy_mode: 'All except attachments',
}))))
/* NCR form, shaped like the FTQ360 Non-Conformance Report checklist: Header, Data, Dynamic + child, Approval types. */
const NCR = CHECKLISTS.find(c => c.cat === 'Nonconformance (NCR)').code
;[
  [9001, 'A. Report details', 'Header', 'Non-Conformance Report'],
  [9002, 'A. Report details', 'Data', 'Non-Conformance Report No.', { mandatory: 1 }],
  [9003, 'A. Report details', 'Data', 'Project name'],
  [9004, 'A. Report details', 'Data', 'Party / parties involved', { note_options: 'In-house|Subcontractor' }],
  [9005, 'A. Report details', 'Data', 'Name of entity (responsible person)'],
  [9006, 'A. Report details', 'Data', 'Nature of non-conformance', { note_options: 'Major|Minor', mandatory: 1 }],
  [9007, 'B. Findings', 'Dynamic Checkpoint Button', 'Non-Conformance (Formworks)'],
  [9008, 'B. Findings', 'Quality', 'Non-conformance finding details (Formworks)', { parent_id: 9007, category_code: 'fw', mand_observation: 1, mand_attachment: 1 }],
  [9009, 'B. Findings', 'Dynamic Checkpoint Button', 'Non-Conformance (Concrete)'],
  [9010, 'B. Findings', 'Quality', 'Non-conformance finding details (Concrete)', { parent_id: 9009, category_code: 'cc', mand_observation: 1, mand_attachment: 1 }],
  [9011, 'B. Findings', 'Data', 'Clause / sub-clause of non-conformance'],
  [9012, 'B. Findings', 'Data', 'Recurring', { note_options: 'Yes|No' }],
  [9013, 'C. Estimated rectification cost', 'Header', 'Estimated rectification cost'],
  [9014, 'C. Estimated rectification cost', 'Half-width Data', 'Initial material wastage (PHP)'],
  [9015, 'C. Estimated rectification cost', 'Half-width Data', 'Material cost (PHP)'],
  [9016, 'C. Estimated rectification cost', 'Half-width Data', 'Duration of rectification (hours)'],
  [9017, 'C. Estimated rectification cost', 'Half-width Data', 'Labor cost (PHP)'],
  [9018, 'D. Sign-off', 'Approval', 'Issued by: (DMCI Structural QC Inspector)'],
  [9019, 'D. Sign-off', 'Approval', 'Received by: (Subcontractor)'],
  [9020, 'D. Sign-off', 'Approval', 'Received by: (DMCI Construction Engineer)'],
  [9021, 'D. Sign-off', 'Approval', 'Received by: (DMCI Construction Manager)'],
].forEach(([id, section, type, text, extra], i) => cpTemplates.push(cpt({
  id, checklist_code: NCR, section, seq: i + 1, text, type_code: type, code: `NCR-${String(i + 1).padStart(2, '0')}`,
  is_signature: type === 'Approval' ? 1 : 0, category_code: type === 'Approval' ? 'sig' : null,
  mand_attachment: type === 'Approval' ? 1 : 0, copy_mode: 'Nothing', ...extra,
})))

/* ---------- FTQ360 structure: plans, locations, equipment, ITPs, access ---------- */
const checkpointTypes = [
  ['Quality', 'status', 'FTQ/FIXED/OPN/NA', 1], ['Quality Deficiency', 'status', 'FTQ/FIXED/OPN/NA', 1],
  ['Quality Hotspot', 'status', 'FTQ/FIXED/OPN/NA', 1], ['Safety', 'status', 'SAFE/FAILED/OPEN/NA', 1],
  ['Safety Hotspot', 'status', 'SAFE/FAILED/OPEN/NA', 1], ['Safety Violation', 'status', 'SAFE/FAILED/OPEN/NA', 1],
  ['Approval', 'approval', 'Approved/Corrected/Open/NA', 0], ['Data', 'data', null, 0], ['Half-width Data', 'data', null, 0],
  ['Equipment', 'data', null, 0], ['Header', 'layout', null, 0], ['Safety Header', 'layout', null, 0],
  ['Inspector Instructions', 'layout', null, 0], ['Image', 'media', null, 0], ['Dynamic Checkpoint Button', 'dynamic', null, 0],
  ...['Budget', 'Cleanliness', 'Productivity', 'Project Management', 'Quality', 'Safety', 'Schedule', 'Teamwork'].map(k => [`Score-${k}`, 'score', '1–5 stars', 0]),
]
const extraCats = [['sig', 'Signatory', 'Quality', 'Signature checkpoints routed to Pending Approvals']]
const PLAN_DEF = [
  ['P-1', 'Structural QC Inspection Checklists', 'Structural QC Inspection', ['Concrete', 'Bored Pile', 'Line & Grade', 'Nonconformance (NCR)']],
  ['P-3', 'Architectural QC Inspection Checklists', 'Architectural QC Inspection', ['Waterproofing', 'Architectural', 'Drywall Ceiling Works']],
  ['P-4', 'MEPFS QC Inspection Checklists', 'MEPFS QC Inspection', ['Electrical', 'Plumbing / Sanitary']],
  ['P-5', 'Testing & Commissioning Checklists', 'Testing & Commissioning', ['Testing & Commissioning', 'Elevator']],
  ['P-6', 'Post-Construction Checklists', 'Post-Construction', ['Post-Construction']],
  ['P-7', 'Site Safety Checklists', null, ['Safety']],
]
const plans = PLAN_DEF.map(([c, n, ph]) => [c, n, ph ? `ITP for the ${ph} phase` : 'Project-level ITP (all phases)'])
const planFor = phase => (PLAN_DEF.find(p => p[2] === phase) || [])[0] || null
const affil = code => code.split('-')[0] === 'QMD' || code.startsWith('TNC') ? 'QMD' : 'Construction'
const typeFor = code => ({ QMD: 'QMD-Inspector/Auditor', CQC: 'Construction-CQC Inspector', NCR: 'Construction-CQC Inspector', TNC: 'QMD-T&C Engineer',
  SFT: 'Construction-Safety Officers', PCG: 'Construction-PC', LNG: 'Construction-Survey' })[code.split('-')[0]]
const planItems = []
PLAN_DEF.forEach(([pc, , , cats]) => CHECKLISTS.filter(c => cats.includes(c.cat)).forEach((c, i) => planItems.push([
  planItems.length + 1, pc, String((i + 1) * 10), c.code, c.cat === 'Nonconformance (NCR)' ? 1 : 3,
  partyCode((PARTIES.find(p => p.cat === c.cat) || {}).n), affil(c.code), typeFor(c.code), null,
])))

const LEVELS = ['Foundation', 'Basement', 'GF', ...Array.from({ length: 14 }, (_, i) => `${i + 2}F`), 'Roof Deck']
const abbr = b => b.split(' ').map(w => /^\d+$/.test(w) || w.length === 1 ? w : w[0]).join('').toUpperCase()
const locations = []
PROJECTS.forEach(p => (LOCS[p.code] || []).forEach(b => LEVELS.forEach((lv, i) =>
  locations.push([locations.length + 1, p.code, null, `${abbr(b)}-${lv}`, `${b} · ${lv}`, b, lv, i + 1]))))
const locId = (proj, name) => (locations.find(l => l[1] === proj && l[4] === name) || [])[0] || null

const equipment = []
PROJECTS.forEach(p => {
  const tc = p.phases.indexOf('Testing & Commissioning')
  if (tc < 0) return
  const b = (LOCS[p.code] || [])[0]
  ;[['GS-1', `Genset 1 (${b})`], ['ELV-1', `Elevator Car 1 (${b})`], ['ELV-2', `Elevator Car 2 (${b})`], ['FP-1', `Fire Pump 1 (${b})`]]
    .forEach(([c, n]) => equipment.push([equipment.length + 1, p.code, tc + 1, locId(p.code, `${b} · Roof Deck`), `${p.code}-${tc + 1}-${c}`, n]))
})

const addDays = (isoDate, n) => { const d = new Date(isoDate + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
const itps = []
const itpSeq = {}
const nextItp = (proj, ph) => { const k = `${proj}-${ph}`; itpSeq[k] = (itpSeq[k] || 0) + 1; return `${k}-${String(itpSeq[k]).padStart(2, '0')}` }
const insItp = {}
INS.forEach(x => {
  const p = PROJECTS.find(q => q.code === x.proj)
  const ph = p.phases.indexOf(x.ph) + 1
  const cl = CHECKLISTS[x.cl]
  const item = planItems.find(it => it[1] === planFor(x.ph) && it[3] === cl.code)
  const d = iso(dOff(x.d))
  const code = nextItp(x.proj, ph)
  insItp[x.id] = code
  itps.push([code, x.proj, ph, item ? item[0] : null, cl.code, locId(x.proj, x.loc), null, affil(cl.code), PARTIES[x.rp].c,
    userId(PEOPLE.qc[x.qc][0]), 1, addDays(d, -2), addDays(d, 5), item ? null : 'Added outside the ITP template'])
})
/* Planned but not started: the first item of each phase plan, at the first building's ground floor. */
PROJECTS.forEach(p => p.phases.forEach((phName, i) => {
  const pc = planFor(phName)
  planItems.filter(it => it[1] === pc).slice(0, 2).forEach((it, k) => {
    const b = (LOCS[p.code] || [])[0]
    const qcIdx = { 'Construction-Safety Officers': 4, 'QMD-T&C Engineer': 3, 'QMD-Inspector/Auditor': 0 }[it[7]] ?? 1
    itps.push([nextItp(p.code, i + 1), p.code, i + 1, it[0], it[3], locId(p.code, `${b} · GF`),
      phName === 'Testing & Commissioning' ? (equipment.find(e => e[1] === p.code) || [])[0] || null : null,
      it[6], it[5], userId(PEOPLE.qc[qcIdx][0]), it[4], addDays('2026-12-22', 7 * k), addDays('2026-12-22', 7 * k + 14), null])
  })
}))

const projChecklists = PROJECTS.flatMap(p => CHECKLISTS.filter(c => c.active).map(c => [p.code, c.code]))
const projParties = PROJECTS.flatMap(p => PARTIES.filter(r => !/^(SGR|ALD)-/.test(r.c) || r.c.startsWith(p.code + '-')).map(r => [p.code, r.c]))
const clParties = CHECKLISTS.flatMap(c => PARTIES.filter(r => r.cat === c.cat || r.org === 'Company Department').map(r => [c.code, r.c]))
const clUsers = CHECKLISTS.flatMap(c => users.filter(u => u[6] === 1).map(u => [c.code, u[0]]))
const refs = [
  ['checklist', CHECKLISTS[0].code, 'File', 'Waterproofing method statement (rev 2).pdf', 'files/ms-waterproofing-r2.pdf'],
  ['checklist', NCR, 'Note', 'Attach at least one photo per finding; cost fields in PHP', null],
  ['checkpoint', '102233575', 'Link', 'Flood test procedure', 'https://example.com/qmd/flood-test'],
  ['project', 'SGR', 'File', 'Sage Residences – approved ITP (signed).pdf', 'files/sgr-itp-signed.pdf'],
].map((r, i) => [i + 1, ...r])

/* ---------- System Tables: key metrics, custom terms, print outs ---------- */
const keyMetrics = [
  ['KM-1', 'First Time Quality %', 1, null, '90', 'Checkpoints passed FTQ ÷ checkpoints answered'],
  ['KM-2', 'Deficiencies per inspection', 2, null, '0.5', null],
  ['KM-3', 'Average days to fix', 3, null, '7', 'Created → FIXED'],
  ['KM-4', 'Overdue open deficiencies', 4, null, '0', null],
  ['KM-5', 'ITP inspections on schedule %', 5, null, '95', 'Inspections done by the ITP due date'],
]
const customTerms = [
  ['Responsible Party', 'Responsible Party', 'Resp. Parties', 'Resp. Party', 'Subcontractor, department or person who must act on a deficiency'],
  ['Correction Classification', 'Correction Classification', 'Correction Classifications', 'Corr.', 'Corrective action code'],
  ['QC', 'FIXED', 'FIXED', 'FIXED', 'Checkpoint status: corrected and now passing'],
  ['OPN', 'OPN', 'OPN', 'OPN', 'Checkpoint status: correction still required'],
  ['Corrective Action', 'Communication', 'Communications', 'Issue', 'Corrective action as shown on grids and Print Outs'],
  ['Division', 'Division', 'Divisions', 'Div.', 'Group of projects'],
  ['Phase', 'Phase', 'Phases', 'Phase', 'Sub-level of a project'],
  ['Location', 'Location', 'Locations', 'Loc', 'Pre-defined place inside a project or phase'],
  ['Equipment', 'Equipment', 'Equipment', 'Equip.', 'Fixed asset that belongs to one project'],
  ['ITP', 'ITP', 'ITPs', 'ITP', 'Inspection and Test Plan'],
  ['Print Out', 'Print Out', 'Print Outs', 'Print Out', 'Exported PDF report'],
  ['Inspector Type: Inspector (Gen)', 'Construction-CQC Inspector', null, null, 'Inspector type'],
  ['Inspector Type: Management', 'QMD-Inspector/Auditor', null, null, 'Inspector type'],
  ['Inspector Type: Third Party', 'QMD-T&C Engineer', null, null, 'Inspector type'],
  ['Inspector Type: Safety', 'Construction-Safety Officers', null, null, 'Inspector type'],
  ['Inspector Type: Supervisor', 'Construction-Survey', null, null, 'Inspector type'],
  ['Inspector Type: Client/Customer', 'Construction-PC', null, null, 'Inspector type'],
  ['Inspector Type: Project Manager', 'Construction Manager/MEPF Lead', null, null, 'Inspector type'],
  ['Inspector Type: Foreman', 'Construction-CAS Engineer (Create)', null, null, 'Inspector type'],
  ['Inspector Type: QA Dept.', 'Construction-MEPF Engineer (Create)', null, null, 'Inspector type'],
  ['Inspector Type: Lead', 'Construction Area Managers/CQC Management/BIM//Earthworks/DHCS/PCG/QMD Management/IT', null, null, 'Inspector type'],
  ['Inspector Type: User/Person', 'FTQ360 Admin', null, null, 'Inspector type'],
]
const printOuts = [
  ['FTQ-406f', 'Daily new deficiencies by Responsible Party', 'Open and fixed deficiencies logged today, with notes and photos', 'Daily', 'Responsible Party'],
  ['FTQ-406hx', 'Ready-for-review deficiencies by Responsible Party', 'Deficiencies marked R4R today; sent to the project mailbox', 'Daily', 'Responsible Party'],
  ['FTQ-406mx', 'Deficiencies by Project and Location', 'Week of open and fixed deficiencies per location', 'Weekly', 'Location'],
  ['FTQ-407bx', 'Overdue open deficiencies by Responsible Party', 'All overdue items including R4R', 'Daily', 'Responsible Party'],
  ['FTQ-439', 'Inspection activity report', 'Every inspection in the chosen projects and dates', 'On demand', 'Project'],
  ['FTQ-462a', 'Performance trend by Responsible Party / Checklist', 'Line graphs of scores and checkpoints, last 12 weeks', 'On demand', 'Responsible Party'],
]
const subs = [
  ...PROJECTS.filter(p => p.active).flatMap(p => [['FTQ-406hx', p.code, null], ['FTQ-406mx', p.code, null]]),
  ...PARTIES.filter(p => p.on && p.org === 'Subcontractor').slice(0, 5).flatMap(p => [['FTQ-406f', null, p.c], ['FTQ-407bx', null, p.c]]),
]
const runs = [
  [1, 'FTQ-406hx', null, '2026-12-21 18:00', 'Project = SGR', 'FTQ-406hx_SGR_20261221.pdf'],
  [2, 'FTQ-407bx', null, '2026-12-21 18:00', 'Responsible Party = AQS-WP', 'FTQ-407bx_AQS-WP_20261221.pdf'],
  [3, 'FTQ-439', userId('Carla Mendoza'), '2026-12-21 09:12', 'Project = SGR; 2026-12-01 → 2026-12-21', 'FTQ-439_SGR.pdf'],
]

/* ---------- inspection detail: NCR answers, attachments, messages, corrective actions ---------- */
const NCR_INS = (INS.find(x => CHECKLISTS[x.cl].code === NCR) || {}).id
const ncrAnswers = NCR_INS ? [
  [9102, 9002, null, 'NCR-KLH-0007'], [9104, 9004, null, 'Subcontractor'], [9106, 9006, null, 'Minor'],
  [9108, 9008, 'FIXED', null], [9112, 9012, null, 'No'], [9114, 9014, null, '0'], [9115, 9015, null, '12500'],
  [9116, 9016, null, '6'], [9117, 9017, null, '4800'],
].map(([id, t, st, v]) => [id, NCR_INS, t, st, st ? 'Formwork misaligned at grid C-4; re-aligned and re-checked' : null, null,
  st ? '0.08' : null, null, null, null, null, 0, st ? 2 : 0, v]) : []
const CARLA = userId('Carla Mendoza')
const attachments = []


/* ---------- transactional ---------- */
const irfRows = IRFS.map(r => [r.no, r.proj, r.act, r.loc, r.bal === '—' ? null : r.bal, catCode(r.trade),
  userId(PEOPLE.eng[r.by][0]), r.to === null ? null : userId(PEOPLE.qc[r.to][0]), iso(r.date), r.st])
const insRows = INS.map(x => [x.id, IRFS.some(r => r.no === x.irf) ? x.irf : null, x.irf, CHECKLISTS[x.cl].code, CHECKLISTS[x.cl].ver,
  x.proj, x.ph, x.loc, x.ref, PARTIES[x.rp].c, userId(PEOPLE.eng[x.eng][0]), userId(PEOPLE.qc[x.qc][0]),
  x.wf, x.st, x.pct, x.def, iso(dOff(x.d)), insItp[x.id], locId(x.proj, x.loc), (itps.find(t => t[0] === insItp[x.id]) || [])[12] || null])
const insCps = []
SECTIONS.filter(s => !s.sig).forEach(s => s.cps.forEach(c => insCps.push([
  c.id, 'QMD-3111220', c.id, c.s || null, c.obs || null, c.reason ? REASONS.indexOf(c.reason) + 1 || null : null,
  c.corr ? c.corr.split(' ')[0] : null, c.cn || null, partyCode(c.rp), iso(c.due), c.risk || null, c.r4r ? 1 : 0, c.ph || 0, null,
])))
insCps.push(...ncrAnswers)
insCps.filter(c => c[12] > 0).forEach(c => { for (let k = 1; k <= c[12]; k++) attachments.push(['photo', c[1], c[0], `IMG_${c[0]}_${k}.jpg`, 850 + k * 37, null, null, null]) })
attachments.push(['gps', 'QMD-3111220', 102233569, null, null, 14.5794, 121.0359, 'Tower 1 · 4F, unit 411'])
const messages = [
  [1, 'QMD-3111220', 102233570, CARLA, '2026-12-21 10:20', 'Primer missed near the drain at unit 421. Please redo before membrane.'],
  [2, 'QMD-3111220', 102233570, userId('Rafael Santos'), '2026-12-21 13:05', 'Noted, crew will redo this afternoon. Will mark ready for review.'],
  [3, NCR_INS, 9008, userId('Dante Ramos'), '2026-12-15 09:40', 'Add the re-check photo before I sign.'],
].filter(m => m[1])
const correctiveActions = [
  [1, 'QMD-3111220', 'Re-apply primer at drain areas of units 411/421; repeat coverage check', '4.01', 'AQS-WP', '2026-12-23', null, CARLA],
  [2, NCR_INS, 'Re-align formwork at grid C-4 and re-check verticality', '0.08', PARTIES.find(p => p.cat === 'Formworks')?.c || null, '2026-12-16', '2026-12-16', userId('Miguel Bautista')],
].filter(a => a[1])
const defRows = DEFS.map(d => [d.id, d.ins, d.cp, d.st, d.r4r ? 1 : 0, iso(d.created), iso(d.due), iso(d.fixed),
  partyCode(d.rp), userId(d.appr), REASONS.indexOf(d.reason) + 1 || null, d.corr.split(' ')[0], d.risk, d.notes])
const signoffs = [
  ...SECTIONS.find(s => s.sig).cps.map(c => [c.id, 'QMD-3111220', c.t, c.who, c.done ? '2026-12-21 10:05' : null]),
  ...SIGS.filter(s => s.ins !== 'QMD-3111220').map(s => [s.cpid, s.ins, s.sig, s.appr, s.done ? iso(s.created) + ' 16:00' : null]),
]
const activity = [
  ['2026-12-21 14:20', 'Anna Lim', 'Inspector', 'Updated project/phase permissions for Inspector mbautista'],
  ['2026-12-21 11:02', 'Anna Lim', 'Project', 'Updated project/phase permissions for Project SGR'],
  ['2026-12-21 10:40', 'Anna Lim', 'User', 'Created user gtan'],
  ['2026-12-20 16:15', 'Anna Lim', 'User', 'Modified user kuy (merged kuyMPP2, kuy-PGM)'],
  ['2026-12-20 09:30', 'IT Support', 'Correction Classification', 'Added Correction Classification 4.01'],
  ['2026-12-19 13:11', 'Anna Lim', 'Responsible Party', 'Updated access for AquaSeal Waterproofing (4 projects)'],
  ['2026-12-19 10:05', 'Anna Lim', 'Inspection', 'Delegated IRF-KLH-0035 to Nina Villanueva'],
  ['2026-12-18 17:44', 'Carla Mendoza', 'Inspection', 'Archived inspection QMD-3111105 (wrong checklist type)'],
].map((r, i) => [i + 1, r[0], userId(r[1]), r[2], r[3]])
signoffs.filter(s => s[4]).forEach(s => attachments.push(['signature', s[1], s[0], `sig_${s[0]}.png`, 12, null, null, s[2]]))
const attRows = attachments.map((a, i) => [i + 1, a[1], a[2], a[0], a[3], a[4], a[5], a[6], a[7], CARLA, '2026-12-21 10:00'])

function dOff(n) { const d = new Date(2026, 11, 21 - n); return `${Object.keys(MON)[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` }

/* ---------- write seed.sql ---------- */
let sql = '-- DMCI Homes QCS demo data. Generated by database/build.mjs from src/data.js — do not edit by hand.\n\n'
const corrCat = { 0: 'fw', 1: 'cc', 2: 'wp', 3: 'cc', 4: 'wp', 5: 'ar' }
sql += rows('status_ref', ['code', 'level', 'name', 'purpose'], statuses)
sql += rows('divisions', ['name'], [...new Set(PROJECTS.map(p => p.div).concat('QMD'))].map(d => [d]))
sql += rows('itp_plans', ['code', 'name', 'description'], plans)
sql += rows('projects', ['code', 'name', 'division', 'location', 'active', 'ftq360_inspection_count', 'email', 'printouts_enabled', 'plan_code', 'seq', 'project_type', 'project_number', 'quality_manager'],
  PROJECTS.map((p, i) => [p.code, p.name, p.div, p.loc, p.active ? 1 : 0, p.ins, `qc-${p.code.toLowerCase()}@example.com`, p.active ? 1 : 0, 'P-7',
    (i + 1) * 100, 'Residential condominium', `PRJ-2026-${String(i + 1).padStart(3, '0')}`, 'Lorna Garcia']))
sql += rows('project_phases', ['project_code', 'seq', 'name', 'code', 'plan_code'], PROJECTS.flatMap(p => p.phases.map((ph, i) => [p.code, i + 1, ph, `${p.code}-${i + 1}`, planFor(ph)])))
sql += rows('project_locations', ['id', 'project_code', 'phase_seq', 'code', 'name', 'building', 'level', 'seq'], locations)
sql += rows('project_equipment', ['id', 'project_code', 'phase_seq', 'location_id', 'code', 'name'], equipment)
sql += rows('categories', ['code', 'name', 'type', 'notes'], [...CATS.map(c => [c[1], c[0], c[2], c[3] || null]), ...extraCats])
sql += rows('checklists', ['code', 'name', 'category_code', 'workflow_type', 'version', 'checkpoint_count', 'active', 'checklist_type', 'author', 'effective_date', 'approved_by'],
  CHECKLISTS.map(c => [c.code, c.name, catCode(c.cat), c.flow, c.ver, c.cps, c.active ? 1 : 0, 'Standard Checklist', 'QMD Document Control', '2026-01-15', 'QMD Head']))
sql += rows('checkpoint_types', ['code', 'kind', 'status_set', 'can_create_deficiency'], checkpointTypes)
sql += rows('checkpoint_templates', CPT_COLS, cpTemplates)
sql += rows('responsible_parties', ['code', 'name', 'org_type', 'category_code', 'email', 'active', 'notes', 'printouts_enabled'],
  PARTIES.map(p => [p.c, p.n, p.org, catCode(p.cat), p.em, p.on ? 1 : 0, null, p.on && p.org === 'Subcontractor' ? 1 : 0]))
sql += rows('reason_classifications', ['id', 'name', 'code', 'category_code'], REASONS.map((r, i) => [i + 1, r, String(i + 2), null]))
sql += rows('correction_classifications', ['code', 'name', 'category_code', 'seq'], CORRS.map((c, i) => [c[0], c[1], corrCat[c[0][0]] || null, i + 1]))
sql += rows('itp_plan_items', ['id', 'plan_code', 'code', 'checklist_code', 'qty', 'responsible_party_code', 'insp_affiliation', 'insp_type', 'notes'], planItems)
sql += rows('key_metrics', ['code', 'name', 'seq', 'category_code', 'default_value', 'notes'], keyMetrics)
sql += rows('custom_terms', ['term_key', 'term', 'plural', 'abbreviation', 'usage'], customTerms)
sql += rows('roles', ['name'], roles.map(r => [r]))
sql += rows('users', ['id', 'username', 'full_name', 'email', 'role', 'position', 'is_inspector', 'active', 'affiliation_party_code', 'inspector_type', 'paid_license'], users)
sql += rows('user_projects', ['user_id', 'project_code'], userProjects)
sql += rows('legacy_usernames', ['user_id', 'ftq360_username'], legacy)
sql += rows('project_checklists', ['project_code', 'checklist_code'], projChecklists)
sql += rows('project_parties', ['project_code', 'responsible_party_code'], projParties)
sql += rows('checklist_parties', ['checklist_code', 'responsible_party_code'], clParties)
sql += rows('checklist_users', ['checklist_code', 'user_id'], clUsers)
sql += rows('reference_docs', ['id', 'owner_type', 'owner_key', 'kind', 'title', 'target'], refs)
sql += rows('project_itps', ['itp_code', 'project_code', 'phase_seq', 'plan_item_id', 'checklist_code', 'location_id', 'equipment_id', 'affiliation', 'responsible_party_code', 'inspector_id', 'qty', 'start_on', 'due_on', 'notes'], itps)
sql += rows('inspection_requests', ['irf_no', 'project_code', 'activity', 'location', 'balance', 'category_code', 'requested_by', 'assigned_to', 'requested_on', 'status'], irfRows)
sql += rows('inspections', ['id', 'irf_no', 'irf_ref', 'checklist_code', 'checklist_version', 'project_code', 'phase', 'location', 'location_ref', 'responsible_party_code', 'checklist_officer_id', 'inspector_id', 'routing_stage', 'status', 'progress_pct', 'deficiency_count', 'inspection_date', 'itp_code', 'location_id', 'due_date'], insRows)
sql += rows('inspection_checkpoints', ['id', 'inspection_id', 'template_id', 'status', 'observations', 'reason_id', 'correction_code', 'corrective_notes', 'responsible_party_code', 'due_date', 'risk_factor', 'ready_for_review', 'photo_count', 'data_value'], insCps)
sql += rows('deficiencies', ['id', 'inspection_id', 'checkpoint', 'status', 'ready_for_review', 'created_on', 'due_on', 'fixed_on', 'responsible_party_code', 'approver_id', 'reason_id', 'correction_code', 'risk_factor', 'notes'], defRows)
sql += rows('signoffs', ['id', 'inspection_id', 'label', 'signer', 'signed_at'], signoffs)
sql += rows('attachments', ['id', 'inspection_id', 'checkpoint_id', 'kind', 'filename', 'size_kb', 'latitude', 'longitude', 'notes', 'uploaded_by', 'uploaded_at'], attRows)
sql += rows('checkpoint_messages', ['id', 'inspection_id', 'checkpoint_id', 'sender_id', 'sent_at', 'body'], messages)
sql += rows('corrective_actions', ['id', 'inspection_id', 'description', 'correction_code', 'responsible_party_code', 'due_on', 'done_on', 'created_by'], correctiveActions)
sql += rows('print_outs', ['code', 'name', 'description', 'schedule', 'grouped_by'], printOuts)
sql += rows('print_out_subscriptions', ['print_out_code', 'project_code', 'responsible_party_code'], subs)
sql += rows('print_out_runs', ['id', 'print_out_code', 'run_by', 'run_at', 'filters', 'file_name'], runs)
sql += rows('activity_log', ['id', 'logged_at', 'user_id', 'entity', 'details'], activity)
writeFileSync(join(here, 'seed.sql'), sql)
console.log('wrote database/seed.sql')

/* ---------- write qcs-demo.db ---------- */
try {
  const { DatabaseSync } = await import('node:sqlite')
  const file = join(here, 'qcs-demo.db')
  if (existsSync(file)) rmSync(file)
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec(readFileSync(join(here, 'schema.sql'), 'utf8'))
  db.exec(sql)
  db.close()
  console.log('wrote database/qcs-demo.db')
} catch (e) {
  console.log('skipped qcs-demo.db (' + e.message + ') — load schema.sql then seed.sql with the sqlite3 tool instead')
}
