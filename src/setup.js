/**
 * Project setup data, shaped the way FTQ360 stores it:
 * Project → Phases (each linked to an ITP template) → Locations / Equipment / ITPs.
 *
 * Used by the Project Setup screen and by database/build.mjs, so the app and the demo
 * database always show the same codes. See database/FTQ360-MAPPING.md §1b.
 */
import { CHECKLISTS, INS, LOCS, PARTIES, PEOPLE, PROJECTS } from './data.js'

/** ITP templates: [code, name, phase it is used by, checklist categories it covers]. */
export const PLAN_DEF = [
  ['P-1', 'Structural QC Inspection Checklists', 'Structural QC Inspection', ['Concrete', 'Bored Pile', 'Line & Grade', 'Nonconformance (NCR)']],
  ['P-3', 'Architectural QC Inspection Checklists', 'Architectural QC Inspection', ['Waterproofing', 'Architectural', 'Drywall Ceiling Works']],
  ['P-4', 'MEPFS QC Inspection Checklists', 'MEPFS QC Inspection', ['Electrical', 'Plumbing / Sanitary']],
  ['P-5', 'Testing & Commissioning Checklists', 'Testing & Commissioning', ['Testing & Commissioning', 'Elevator']],
  ['P-6', 'Post-Construction Checklists', 'Post-Construction', ['Post-Construction']],
  ['P-7', 'Site Safety Checklists', 'Safety Inspection', ['Safety']],
]
export const planFor = phase => (PLAN_DEF.find(p => p[2] === phase) || [])[0] || null
export const planLabel = code => {
  const p = PLAN_DEF.find(x => x[0] === code)
  return p ? `${p[1]} (${p[0]})` : '(None)'
}

/** Inspector affiliation and type an ITP line expects, from the checklist code prefix. */
export const affilFor = code => code.startsWith('QMD') || code.startsWith('TNC') ? 'QMD' : 'Construction'
export const inspTypeFor = code => ({
  QMD: 'QMD-Inspector/Auditor', CQC: 'Construction-CQC Inspector', NCR: 'Construction-CQC Inspector',
  TNC: 'QMD-T&C Engineer', SFT: 'Construction-Safety Officers', PCG: 'Construction-PC', LNG: 'Construction-Survey',
})[code.split('-')[0]]

/* ---------- phases ----------
 * FTQ360 phases are discipline streams. The sample inspections use the first ones (data.js);
 * these extra streams exist in DMCI's setup too (e.g. Sage Residences has 7 active). */
const EXTRA_PHASES = { SGR: ['Safety Inspection', 'Best Managed Project Audit'], ALD: ['Safety Inspection'] }
export const phasesOf = p => [...p.phases, ...(EXTRA_PHASES[p.code] || [])].map((name, i) => ({
  seq: i + 1, name, code: `${p.code}-${i + 1}`, plan: planFor(name), active: true,
}))

/* ---------- locations (per project, all phases) ---------- */
export const LEVELS = ['Foundation', 'Basement', 'GF', ...Array.from({ length: 14 }, (_, i) => `${i + 2}F`), 'Roof Deck']
export const locsOf = p => (LOCS[p.code] || []).flatMap(b => LEVELS.map(lv => ({ name: `${b} · ${lv}`, building: b, level: lv })))
  .map((l, i) => ({ ...l, seq: i + 1, code: `${p.code}-${i + 1}`, phase: null, active: true }))

/* ---------- equipment (per phase; only the T&C phase has any in the sample) ---------- */
export const equipOf = (p, ph) => {
  if (ph.name !== 'Testing & Commissioning') return []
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
