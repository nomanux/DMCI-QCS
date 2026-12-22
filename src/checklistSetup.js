/**
 * Checklist templates and their checkpoints, shaped the way FTQ360 stores them:
 * typed checkpoints (Header, Quality, Safety, Data, Approval, Dynamic Checkpoint Button…),
 * dynamic buttons with child checkpoints, and per-checkpoint Behavior / Note / Mandatory options.
 *
 * Used by the Checklist Setup screen and by database/build.mjs (checkpoint_templates),
 * so both show the same checkpoints. See database/FTQ360-MAPPING.md §2.7–2.8.
 */
import { CATS, CHECKLISTS, CPPOOL } from './data.js'
import { SECTIONS } from './pages/sections.js'

/** FTQ360 checklist types (Add Checklist → Type). */
export const CHECKLIST_TYPES = ['Standard Checklist', 'Building Block', 'Corrective Action', 'Equipment Checklist']
export const typeOfChecklist = c => (c.code.startsWith('TNC') ? 'Equipment Checklist' : 'Standard Checklist')

/** FTQ360 checkpoint types, grouped by how they behave on the inspection screen. */
export const CP_TYPES = [
  ['Layout', ['Header', 'Safety Header', 'Inspector Instructions', 'Image']],
  ['Status (creates deficiencies)', ['Quality', 'Quality Deficiency', 'Quality Hotspot', 'Safety', 'Safety Hotspot', 'Safety Violation']],
  ['Sign-off', ['Approval']],
  ['Data entry', ['Data', 'Half-width Data', 'Equipment', 'Dynamic Table Column']],
  ['Score (1–5 stars)', ['Score-Budget', 'Score-Cleanliness', 'Score-Productivity', 'Score-Project Management', 'Score-Quality', 'Score-Safety', 'Score-Schedule', 'Score-Teamwork']],
  ['Dynamic', ['Dynamic Checkpoint Button', 'Dynamic Table Button']],
]
export const kindOf = type =>
  type === 'Dynamic Table Column' ? 'data'
  : /Header|Instructions|^Image$/.test(type) ? 'layout'
  : type === 'Approval' ? 'approval'
  : /Data|^Equipment$/.test(type) ? 'data'
  : type.startsWith('Score') ? 'score'
  : type.startsWith('Dynamic') ? 'dynamic' : 'status'
export const statusSetOf = type =>
  kindOf(type) === 'approval' ? ['Approved', 'Corrected', 'Open', 'NA']
  : kindOf(type) !== 'status' ? []
  : type.startsWith('Safety') ? ['SAFE', 'FAILED', 'OPEN', 'NA'] : ['FTQ', 'FIXED', 'OPN', 'NA', 'PC', 'ABR']

export const catLabel = code => {
  if (code && code.includes('(')) return code   // already a label (FTQ360 synced data)
  const c = CATS.find(x => x[1] === code)
  return c ? `${c[0]} (${c[1]})` : code === 'sig' ? 'Signatory (sig)' : '(Same as Checklist)'
}

const MAND0 = { checkpoint: 0, attachment: 0, observation: 0, communication: 0, reason: 0, correction: 0 }

/** Builds one checkpoint row with FTQ360's defaults. */
const cp = (o) => ({
  type: 'Quality', cat: null, parent: null, hint: '', options: '', autoButtons: false, jobReady: false,
  copyMode: 'All data', visibility: '', editFormula: '', groupAdjacent: false, useOnce: false,
  prereq: '', lockedTo: '', active: true, ...o, mand: { ...MAND0, ...(o.mand || {}) },
})

/* ---------- content per checklist ---------- */

/** Pre-waterproofing: the same sections the sample inspection QMD-3111220 uses. */
function fromSections() {
  const out = []
  let n = 0
  SECTIONS.forEach((s, si) => {
    out.push(cp({ id: 102233500 + si, type: s.sig ? 'Header' : 'Header', text: s.t.replace(/ — .*/, ''), lockedTo: s.sig ? '' : s.who }))
    s.cps.forEach(c => out.push(cp({
      id: c.id, text: c.t, hint: c.h || '', type: s.sig ? 'Approval' : 'Quality', cat: s.sig ? 'sig' : null,
      jobReady: si === 0, prereq: s.dep || '', lockedTo: s.sig ? '' : s.who,
      mand: s.sig ? { attachment: 1 } : { checkpoint: c.mand ? 1 : 0, observation: c.mand ? 1 : 0, reason: 1, correction: 1 },
    })))
    n += s.cps.length
  })
  return out
}

/** NCR form, shaped like DMCI's FTQ360 Non-Conformance Report (Header, Data, Dynamic + child, Approval). */
const NCR_ROWS = [
  [9001, 'Header', 'Non-Conformance Report'],
  [9002, 'Data', 'Non-Conformance Report No.', { mand: { checkpoint: 1 } }],
  [9003, 'Data', 'Project name'],
  [9004, 'Data', 'Party / parties involved', { options: 'In-house|Subcontractor', autoButtons: true }],
  [9005, 'Data', 'Name of entity (responsible person)'],
  [9006, 'Data', 'Nature of non-conformance', { options: 'Major|Minor', autoButtons: true, mand: { checkpoint: 1 } }],
  [9007, 'Dynamic Checkpoint Button', 'Non-Conformance (Formworks)', { groupAdjacent: true }],
  [9008, 'Quality', 'Non-conformance finding details (Formworks)', { parent: 9007, cat: 'fw', mand: { observation: 1, attachment: 1 } }],
  [9009, 'Dynamic Checkpoint Button', 'Non-Conformance (Concrete)', { groupAdjacent: true }],
  [9010, 'Quality', 'Non-conformance finding details (Concrete)', { parent: 9009, cat: 'cc', mand: { observation: 1, attachment: 1 } }],
  [9011, 'Data', 'Clause / sub-clause of non-conformance', { hint: 'Related reference standard, procedure or product standard' }],
  [9012, 'Data', 'Recurring', { options: 'Yes|No', autoButtons: true }],
  [9013, 'Header', 'Estimated rectification cost'],
  [9014, 'Half-width Data', 'Initial material wastage (PHP)'],
  [9015, 'Half-width Data', 'Material cost (PHP)'],
  [9016, 'Half-width Data', 'Duration of rectification (hours)'],
  [9017, 'Half-width Data', 'Labor cost (PHP)'],
  [9018, 'Approval', 'Issued by: (DMCI Structural QC Inspector)', { cat: 'sig', mand: { attachment: 1 } }],
  [9019, 'Approval', 'Received by: (Subcontractor)', { cat: 'sig', mand: { attachment: 1 } }],
  [9020, 'Approval', 'Received by: (DMCI Construction Engineer)', { cat: 'sig', mand: { attachment: 1 } }],
  [9021, 'Approval', 'Received by: (DMCI Construction Manager)', { cat: 'sig', mand: { attachment: 1 } }],
]
const ncr = () => NCR_ROWS.map(([id, type, text, extra]) => cp({ id, type, text, copyMode: 'Nothing', ...extra }))

/** Concrete pouring: segmented checklist with prerequisites (BRD workflow). */
const CONCRETE = [
  ['Formworks', 'CAS Engineer', '', ['Formworks properly aligned and braced', 'Formwork cleaned, release agent applied']],
  ['Rebar', 'CAS Engineer', 'After: Formworks', ['Rebar size and spacing per approved drawing', 'Rebar cover / spacers in place']],
  ['MEP Sleeves', 'MEPFS Engineer', 'Parallel with Rebar', ['MEP sleeves and embedded conduits installed', 'MEP sign-off obtained']],
  ['Pour', 'CAS Engineer', 'After: Rebar + MEP Sleeves', ['Pre-pour clearance signed by all trades']],
]
function concrete(base) {
  const out = []
  CONCRETE.forEach(([seg, who, dep, items]) => {
    out.push(cp({ id: base + out.length, type: 'Header', text: seg, lockedTo: who, prereq: dep }))
    items.forEach(t => out.push(cp({ id: base + out.length, text: t, lockedTo: who, prereq: dep, mand: { observation: 1, reason: 1, correction: 1 } })))
  })
  out.push(cp({ id: base + out.length, type: 'Score-Quality', text: 'Overall workmanship score' }))
  return [...out, ...signoff(base + out.length, ['Issued by: (CQC Structural Inspector)', 'Received by: (DMCI Construction Manager)'])]
}

/** Site safety audit: headers, Safety checkpoints and dynamic audit buttons. */
function safety(base) {
  const rows = [
    ['Header', 'Housekeeping and general'],
    ['Safety', 'Walkways clear of materials and debris'],
    ['Safety', 'Safety board posted with emergency contacts', { hint: 'Take a photo', mand: { attachment: 1 } }],
    ['Safety', 'Fire extinguisher available and charged', { mand: { attachment: 1 } }],
    ['Safety', 'Combustible materials stored away from hot work'],
    ['Header', 'Personal protective equipment'],
    ['Safety', 'Hard hats worn by all personnel'],
    ['Safety', 'Eye protection used during cutting and grinding'],
    ['Safety', 'Safety shoes worn'],
    ['Safety', 'Hearing protection used where noise is a hazard'],
    ['Header', 'Scaffolding'],
    ['Safety', 'Scaffold tagged and inspected today'],
    ['Safety', 'Guardrails and toe boards complete'],
    ['Safety', 'Base plates on firm footing'],
    ['Dynamic Checkpoint Button', 'Fall protection audit', { groupAdjacent: true }],
    ['Header', 'Fall protection', { child: 1 }],
    ['Safety', 'Harness with double lanyard used above 1.8 m', { child: 1 }],
    ['Safety', 'Floor openings covered or barricaded', { child: 1, mand: { attachment: 1 } }],
    ['Dynamic Checkpoint Button', 'Hot work audit', { groupAdjacent: true }],
    ['Safety', 'Hot work permit posted', { child: 1 }],
    ['Safety', 'Fire watch assigned during and after hot work', { child: 1 }],
    ['Dynamic Checkpoint Button', 'Enter safety violation', { useOnce: false }],
    ['Safety Violation', 'Safety violation observed', { child: 1, mand: { observation: 1, attachment: 1 } }],
    ['Score-Safety', 'Overall site safety score'],
  ]
  const out = []
  let parent = null
  rows.forEach(([type, text, extra = {}]) => {
    const id = base + out.length
    if (type.startsWith('Dynamic')) parent = id
    const { child, ...rest } = extra
    out.push(cp({ id, type, text, parent: child ? parent : null, ...rest }))
  })
  return [...out, ...signoff(base + out.length, ['Inspected by: (Safety Officer)', 'Received by: (Subcontractor)'])]
}

const signoff = (base, labels) => [
  cp({ id: base, type: 'Header', text: 'Sign-off' }),
  ...labels.map((t, i) => cp({ id: base + i + 1, type: 'Approval', text: t, cat: 'sig', mand: { attachment: 1 } })),
]

/** Any other checklist: General header, the category's sample checkpoints, sign-off. */
function generic(c, base) {
  const pool = CPPOOL[c.cat] || ['Work done per approved drawing', 'Materials as per approved submittal', 'Area cleaned after work']
  const equip = c.code.startsWith('TNC')
  const out = [
    cp({ id: base, type: 'Header', text: 'General' }),
    ...(equip ? [cp({ id: base + 1, type: 'Equipment', text: 'Equipment tag / serial no.', mand: { checkpoint: 1 } })] : []),
  ]
  pool.forEach(t => out.push(cp({ id: base + out.length, text: t, mand: { observation: 1, reason: 1, correction: 1 } })))
  out.push(cp({ id: base + out.length, type: 'Data', text: 'Remarks' }))
  return [...out, ...signoff(base + out.length, ['Issued by: (QC Inspector)', 'Received by: (Subcontractor)'])]
}

/* ---------- public API ---------- */

const CACHE = {}
/** All checkpoints of a checklist, in order, with FTQ360-style codes (CT<n>-<seq>, children CT<n>-<seq>-<k>). */
export function checkpointsOf(code) {
  if (CACHE[code]) return CACHE[code]
  const i = CHECKLISTS.findIndex(c => c.code === code)
  const c = CHECKLISTS[i]
  const base = 20000 + i * 100
  const rows = code === 'QMD-FM-003' ? fromSections()
    : c.cat === 'Nonconformance (NCR)' ? ncr()
    : code === 'CQC-FM-021' ? concrete(base)
    : c.cat === 'Safety' ? safety(base)
    : generic(c, base)
  const prefix = `CT${101 + i}`
  let top = 0
  const kids = {}
  rows.forEach(r => {
    if (r.parent) { kids[r.parent] = (kids[r.parent] || 0) + 1; r.code = `${rows.find(p => p.id === r.parent).code}-${kids[r.parent]}`; r.seq = kids[r.parent] }
    else { top += 1; r.code = `${prefix}-${top}`; r.seq = top }
  })
  CACHE[code] = rows
  return rows
}

/** Number of checkpoints FTQ360 shows for a checklist (every row, children included). */
export const countOf = code => checkpointsOf(code).length

/** Checklist-level details (FTQ360 "Additional Details") plus QCS workflow settings. */
export const detailsOf = c => ({
  type: typeOfChecklist(c), sequence: (CHECKLISTS.indexOf(c) + 1) * 10, version: c.ver,
  author: 'QMD Document Control', effective: '2026-01-15', approvedBy: 'QMD Head',
})

export const VERSIONS = c => [
  [c.ver, 'Current', 'Dec 2, 2026', 'Current template'],
  ['v' + (parseFloat(c.ver.slice(1)) - 0.1).toFixed(1), 'Retired', 'Aug 14, 2026', 'Wording and tolerances updated'],
  ['v1.0', 'Retired', 'Mar 3, 2026', 'Migrated from FTQ360'],
]
