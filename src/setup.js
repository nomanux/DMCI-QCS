/**
 * Project setup data, shaped the way FTQ360 stores it:
 * Project → Phases (each linked to an ITP template) → Locations / Equipment / ITPs.
 *
 * Used by the Project Setup screen and by database/build.mjs, so the app and the demo
 * database always show the same codes. See database/FTQ360-MAPPING.md §1b.
 */
import { CHECKLISTS, INS, LOCS, PARTIES, PEOPLE, PROJECTS } from './data.js'
import { FTQ_CHECKLISTS } from './ftq360Sync.js'

/**
 * ITP templates ("Plan Templates" in FTQ360 → System Tables → ITP Template Setup), names and codes as in
 * DMCI's live account: [code, name, phase it is used by, sample checklist categories it covers, description].
 * FTQ360's test templates (P-9 … P-12) are left out. Sorted by name, like FTQ360.
 */
export const PLAN_DEF = [
  ['P-3', 'Architectural QC Inspection Checklists', 'Architectural QC Inspection', ['Waterproofing', 'Architectural', 'Drywall Ceiling Works'], ''],
  ['P-4', 'MEPFS Inspection Checklists', 'MEPFS Inspection', ['Electrical', 'Plumbing / Sanitary'], ''],
  ['P-8', 'MRY Structural Works Inspection', null, [], ''],
  ['P-7', 'Safety Inspection Checklists', 'Safety Inspection Checklists', ['Safety'], ''],
  ['P-1', 'Std. Single Family', null, [], ''],
  ['Structural-QC', 'Structural QC Inspection Checklists', 'Structural QC Inspection', ['Concrete', 'Bored Pile', 'Line & Grade', 'Nonconformance (NCR)'], ''],
  ['P-6', 'Testing and Commissioning CAS', 'Testing & Commissioning CAS', [], 'QMD-T&C CAS'],
  ['P-5', 'Testing and Commissioning MEPFS', 'Testing & Commissioning MEPFS', ['Testing & Commissioning', 'Elevator'], 'QMD-T&C MEPFS'],
]
/** Which real FTQ360 checklist categories fill each template's Plan Items list. P-1 and P-8 weren't captured. */
const PLAN_FTQ_CATS = {
  'P-3': /^Architectural/, 'P-4': /^MEPF /, 'P-5': /^T&C-(?!CAS)/, 'P-6': /^T&C-CAS/,
  'P-7': /^Safety/, 'Structural-QC': /^(Structural|NCR \(Structural|Post-concreting)/,
}
/** FTQ360 shows a checklist as "Category-Name (code)". */
export const ftqChecklistLabel = c => `${c.cat.replace(/ \([^()]*\)$/, '')}-${c.name} (${c.code})`
export const planItemsOf = code => (PLAN_FTQ_CATS[code] ? FTQ_CHECKLISTS.filter(c => PLAN_FTQ_CATS[code].test(c.cat)) : [])
  .map((c, i) => ({ code: `${code}-${i + 1}`, checklist: c.code, notes: '', qty: '1', party: '(All)', affiliation: '(All)', inspType: '(All)', active: true }))
export const planFor = phase => (PLAN_DEF.find(p => p[2] === phase) || [])[0] || null
export const planLabel = code => {
  const p = PLAN_DEF.find(x => x[0] === code)
  return p ? `${p[1]} (${p[0]})` : '(None)'
}

/** Inspector affiliation and type an ITP line expects, from the checklist code prefix. */
const preOf = code => (CHECKLISTS.find(c => c.code === code) || {}).pre || code.split('-')[0]
export const affilFor = code => ['QMD', 'TNC'].includes(preOf(code)) ? 'QMD' : 'Construction'
export const inspTypeFor = code => ({
  QMD: 'QMD-Inspector/Auditor', CQC: 'Construction-CQC Inspector', NCR: 'Construction-CQC Inspector',
  TNC: 'QMD-T&C Engineer', SFT: 'Construction-Safety Officers', PCG: 'Construction-PC', LNG: 'Construction-Survey',
})[preOf(code)]

/* ---------- phases ----------
 * FTQ360 phases are discipline streams. The sample inspections use the first ones (data.js);
 * these extra streams exist in DMCI's setup too (e.g. Sage Residences has 7 active). */
/* DMCI's standard streams in FTQ360 (e.g. Alder Residences - Andea has all six). Every construction project
   gets the ones its sample data doesn't already have, after its own (so inspection phase numbers stay put). */
export const STANDARD_PHASES = ['Testing & Commissioning CAS', 'Structural QC Inspection', 'Architectural QC Inspection',
  'MEPFS Inspection', 'Testing & Commissioning MEPFS', 'Safety Inspection Checklists']
const EXTRA_PHASES = { 'B-SGR': ['Best Managed Project Audit'] }
/** FTQ360 drops the area letter in phase and location codes: project C-ALD-A → phases ALD-A-1, ALD-A-2 … */
export const shortCode = code => code.replace(/^[A-Z]-/, '')
export const phasesOf = p => [...p.phases,
  ...(p.phases.includes('Structural QC Inspection') || p.phases.includes('Architectural QC Inspection') ? STANDARD_PHASES.filter(n => !p.phases.includes(n)) : []),
  ...(EXTRA_PHASES[p.code] || [])].map((name, i) => ({
  seq: i + 1, name, code: `${shortCode(p.code)}-${i + 1}`, plan: planFor(name), active: true,
}))

/* ---------- locations (per project, all phases) ---------- */
export const LEVELS = ['Foundation', 'Basement', 'GF', ...Array.from({ length: 14 }, (_, i) => `${i + 2}F`), 'Roof Deck']
export const locsOf = p => (LOCS[p.code] || []).flatMap(b => LEVELS.map(lv => ({ name: `${b} · ${lv}`, building: b, level: lv })))
  .map((l, i) => ({ ...l, seq: i + 1, code: `${shortCode(p.code)}-${i + 1}`, phase: null, active: true }))

/* ---------- equipment (per phase; only the T&C phase has any in the sample) ---------- */
export const equipOf = (p, ph) => {
  if (ph.name !== 'Testing & Commissioning MEPFS') return []
  const b = (LOCS[p.code] || [])[0]
  return [['Genset 1', 'Roof Deck'], ['Elevator Car 1', 'Basement'], ['Elevator Car 2', 'Basement'], ['Fire Pump 1', 'Basement']]
    .map(([n, lv], i) => ({ code: `${ph.code}-${i + 1}`, name: `${n} (${b})`, location: `${b} · ${lv}`, active: true }))
}

/* ---------- ITPs (per phase) ----------
 * DMCI's live setup: one ITP per checklist the phase may use, every filter "(All)", Qty 1, no dates.
 * Inspections that used a checklist outside the template get an extra ITP line. */
export const itpsOf = (p, ph) => {
  const cats = (PLAN_DEF.find(x => x[0] === ph.plan) || [])[3] || []
  const cls = CHECKLISTS.filter(c => cats.includes(c.cat))
  INS.filter(x => x.proj === p.code && x.ph === ph.name).forEach(x => {
    const c = CHECKLISTS[x.cl]
    if (!cls.includes(c)) cls.push(c)
  })
  return cls.map((c, i) => {
    const ins = INS.filter(x => x.proj === p.code && x.ph === ph.name && CHECKLISTS[x.cl] === c)
    const done = ins.filter(x => ['Pass', 'Complete (w/Open)', 'Report Complete/WIP'].includes(x.st)).length
    return {
      code: `${ph.code}-${i + 1}`, checklist: c.code, checklistName: c.name, notes: cats.includes(c.cat) ? '' : 'Added outside the ITP template',
      qty: 1, location: null, party: null, equipment: null, inspector: null,
      affiliation: null, inspType: null, seq: i + 1, predecessor: null, start: null, due: null, ref: '',
      inspections: ins.map(x => x.id), pct: Math.min(100, done * 100), active: c.active,
    }
  })
}

export const projByCode = code => PROJECTS.find(p => p.code === code)
export const partyName = code => (PARTIES.find(x => x.c === code) || {}).n
export const INSPECTORS = PEOPLE.qc.map(p => p[0])

/* ---------- access lists (FTQ360 "Access to …" filters) ---------- */

/** Rows for the "Projects > Phases filter": each project with its phases as children. */
export const projectAccessRows = () => PROJECTS.map(p => ({
  key: p.code, label: `${p.name} (${p.code})`, sub: p.div + (p.active ? '' : ' · inactive'),
  children: phasesOf(p).map(ph => ({ key: `${p.code}:${ph.seq}`, label: `${ph.name} (${ph.code})`, sub: ph.plan ? planLabel(ph.plan) : 'No ITP template' })),
}))
export const partyAccessRows = () => PARTIES.map(p => ({ key: p.c, label: `${p.n} (${p.c})`, sub: p.org + (p.on ? '' : ' · inactive') }))
export const ALL_PEOPLE = [...PEOPLE.eng, ...PEOPLE.qc, ...PEOPLE.sup, ...PEOPLE.appr]
export const userAccessRows = () => ALL_PEOPLE.map(p => ({ key: p[0], label: p[0], sub: p[2] }))
export const checklistAccessRows = () => CHECKLISTS.map(c => ({ key: c.code, label: `${c.name} (${c.code})`, sub: c.cat + (c.active ? '' : ' · inactive') }))

/**
 * Default access of a checklist, as DMCI sets it up in FTQ360:
 * phases whose ITP template covers the checklist's category (Safety: every phase), parties of the
 * same category plus company departments, and every inspector / checklist officer.
 */
export function checklistAccess(c) {
  const projects = []
  PROJECTS.forEach(p => phasesOf(p).forEach(ph => {
    const cats = (PLAN_DEF.find(x => x[0] === ph.plan) || [])[3] || []
    if (c.cat === 'Safety' || cats.includes(c.cat)) projects.push(`${p.code}:${ph.seq}`)
  }))
  // Phases where this checklist was already used keep access, even outside the template.
  INS.filter(x => CHECKLISTS[x.cl] === c).forEach(x => {
    const k = `${x.proj}:${projByCode(x.proj).phases.indexOf(x.ph) + 1}`
    if (!projects.includes(k)) projects.push(k)
  })
  return {
    projects,
    parties: PARTIES.filter(p => p.cat === c.cat || p.org === 'Company Department').map(p => p.c),
    users: [...PEOPLE.eng, ...PEOPLE.qc].map(p => p[0]),
  }
}

/** Default access of a project: active checklists, its own parties plus shared ones, a few inspectors. */
export function projectAccess(p) {
  return {
    checklists: CHECKLISTS.filter(c => c.active).map(c => c.code),
    parties: PARTIES.filter(r => !/^(SGR|ALD)-/.test(r.c) || r.c.startsWith((p.site || p.code) + '-')).map(r => r.c),
    users: ALL_PEOPLE.filter((_, i) => (i + p.code.length) % 3 !== 0).map(x => x[0]),
  }
}
