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
  PROJECTS, CATS, CHECKLISTS, PARTIES, REASONS, CORRS, PEOPLE, INS, DEFS, IRFS, SIGS, WFL, IST,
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
const users = people.map((p, i) => [i + 1, uname(p[0]), p[0], `${uname(p[0])}@example.com`, p[3], p[2],
  ['Quality Inspector', 'Checklist Officer'].includes(p[3]) ? 1 : 0, 1])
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
const cpTemplates = []
SECTIONS.forEach((s, si) => s.cps.forEach((c, ci) => cpTemplates.push([
  c.id, CHECKLISTS[0].code, s.t, ci + 1, c.t, c.h || null, c.mand ? 1 : 0, s.sig ? 1 : 0, s.dep || null,
])))

/* ---------- transactional ---------- */
const irfRows = IRFS.map(r => [r.no, r.proj, r.act, r.loc, r.bal === '—' ? null : r.bal, catCode(r.trade),
  userId(PEOPLE.eng[r.by][0]), r.to === null ? null : userId(PEOPLE.qc[r.to][0]), iso(r.date), r.st])
const insRows = INS.map(x => [x.id, IRFS.some(r => r.no === x.irf) ? x.irf : null, x.irf, CHECKLISTS[x.cl].code, CHECKLISTS[x.cl].ver,
  x.proj, x.ph, x.loc, x.ref, PARTIES[x.rp].c, userId(PEOPLE.eng[x.eng][0]), userId(PEOPLE.qc[x.qc][0]),
  x.wf, x.st, x.pct, x.def, iso(dOff(x.d))])
const insCps = []
SECTIONS.filter(s => !s.sig).forEach(s => s.cps.forEach(c => insCps.push([
  c.id, 'QMD-3111220', c.id, c.s || null, c.obs || null, c.reason ? REASONS.indexOf(c.reason) + 1 || null : null,
  c.corr ? c.corr.split(' ')[0] : null, c.cn || null, partyCode(c.rp), iso(c.due), c.risk || null, c.r4r ? 1 : 0, c.ph || 0,
])))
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

function dOff(n) { const d = new Date(2026, 11, 21 - n); return `${Object.keys(MON)[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` }

/* ---------- write seed.sql ---------- */
let sql = '-- DMCI Homes QCS demo data. Generated by database/build.mjs from src/data.js — do not edit by hand.\n\n'
sql += rows('status_ref', ['code', 'level', 'name', 'purpose'], statuses)
sql += rows('projects', ['code', 'name', 'division', 'location', 'active', 'ftq360_inspection_count'], PROJECTS.map(p => [p.code, p.name, p.div, p.loc, p.active ? 1 : 0, p.ins]))
sql += rows('project_phases', ['project_code', 'seq', 'name'], PROJECTS.flatMap(p => p.phases.map((ph, i) => [p.code, i + 1, ph])))
sql += rows('categories', ['code', 'name', 'type', 'notes'], CATS.map(c => [c[1], c[0], c[2], c[3] || null]))
sql += rows('checklists', ['code', 'name', 'category_code', 'workflow_type', 'version', 'checkpoint_count', 'active'], CHECKLISTS.map(c => [c.code, c.name, catCode(c.cat), c.flow, c.ver, c.cps, c.active ? 1 : 0]))
sql += rows('checkpoint_templates', ['id', 'checklist_code', 'section', 'seq', 'text', 'hint', 'mandatory', 'is_signature', 'prerequisite'], cpTemplates)
sql += rows('responsible_parties', ['code', 'name', 'org_type', 'category_code', 'email', 'active'], PARTIES.map(p => [p.c, p.n, p.org, catCode(p.cat), p.em, p.on ? 1 : 0]))
sql += rows('reason_classifications', ['id', 'name'], REASONS.map((r, i) => [i + 1, r]))
sql += rows('correction_classifications', ['code', 'name'], CORRS)
sql += rows('roles', ['name'], roles.map(r => [r]))
sql += rows('users', ['id', 'username', 'full_name', 'email', 'role', 'position', 'is_inspector', 'active'], users)
sql += rows('user_projects', ['user_id', 'project_code'], userProjects)
sql += rows('legacy_usernames', ['user_id', 'ftq360_username'], legacy)
sql += rows('inspection_requests', ['irf_no', 'project_code', 'activity', 'location', 'balance', 'category_code', 'requested_by', 'assigned_to', 'requested_on', 'status'], irfRows)
sql += rows('inspections', ['id', 'irf_no', 'irf_ref', 'checklist_code', 'checklist_version', 'project_code', 'phase', 'location', 'location_ref', 'responsible_party_code', 'checklist_officer_id', 'inspector_id', 'routing_stage', 'status', 'progress_pct', 'deficiency_count', 'inspection_date'], insRows)
sql += rows('inspection_checkpoints', ['id', 'inspection_id', 'template_id', 'status', 'observations', 'reason_id', 'correction_code', 'corrective_notes', 'responsible_party_code', 'due_date', 'risk_factor', 'ready_for_review', 'photo_count'], insCps)
sql += rows('deficiencies', ['id', 'inspection_id', 'checkpoint', 'status', 'ready_for_review', 'created_on', 'due_on', 'fixed_on', 'responsible_party_code', 'approver_id', 'reason_id', 'correction_code', 'risk_factor', 'notes'], defRows)
sql += rows('signoffs', ['id', 'inspection_id', 'label', 'signer', 'signed_at'], signoffs)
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
