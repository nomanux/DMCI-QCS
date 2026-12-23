import { CHECKLISTS, INS, SIGS, dOff } from './data.js'
import { SECTIONS } from './pages/sections.js'

/*
 * DEMO sign-off chain. Signatures live in the store (S.signed: checkpoint id -> who signed,
 * or null once a sign-off was taken back by a Decline). Approval rows are signed in order;
 * a "Received by: (Subcontractor)" row is an acknowledgement and never holds the chain up.
 */

export const LIVE_INS = 'QMD-3111220'
const SAMPLE_SIGS = SECTIONS.find(s => s.sig).cps
const SAMPLE_QUALITY = SECTIONS.filter(s => !s.sig).flatMap(s => s.cps)

export const isSub = c => /Subcontractor/i.test(c.text || c.t || '')
export const isSigned = (S, c) => (S.signed && c.id in S.signed ? !!S.signed[c.id] : !!c.done)
export const signedBy = (S, c) => (S.signed && c.id in S.signed ? S.signed[c.id] : c.done ? c.who : null)

/** Index (in `rows`) of the approval row whose turn it is, or -1 when the chain is complete. */
export function turnOf(S, rows) {
  return rows.findIndex(c => !isSub(c) && !isSigned(S, c))
}

/** Routing stage that the signatures so far put an inspection in. */
export function stageOf(S, rows, base) {
  const t = turnOf(S, rows)
  if (!rows.some(c => !isSub(c))) return base
  if (t < 0) return 'Approved'
  if (S.returned?.[rows[t].insId]) return 'Returned'
  const role = rows[t].text || rows[t].t || ''
  if (/Construction Manager|PO /i.test(role)) return 'ForApproval'
  if (/Reviewed|Supervisor|Received by/i.test(role)) return 'ForReview'
  return base === 'Approved' ? 'ForQC' : base
}

/** What still stops the QC inspector of QMD-3111220 from signing. */
export function sampleBlockers(S) {
  const v = c => S.cps[c.id] ?? c.s ?? ''
  const open = SAMPLE_QUALITY.filter(c => v(c) === 'OPN').length
  const mand = SAMPLE_QUALITY.filter(c => c.mand && !v(c)).length
  return [open && `${open} checkpoint${open > 1 ? 's are' : ' is'} still OPN`, mand && `${mand} mandatory checkpoint${mand > 1 ? 's' : ''} unanswered`].filter(Boolean)
}

/** All signature rows: QMD-3111220's live chain first, then the sample list. */
export function allSigs(S) {
  const ins = INS.find(i => i.id === LIVE_INS)
  const rows = SAMPLE_SIGS.map(c => ({ ...c, text: c.t, insId: LIVE_INS }))
  const t = turnOf(S, rows)
  const live = rows.map((c, i) => {
    const done = isSigned(S, c)
    const pending = !done && (isSub(c) ? t < 0 : i === t)
    return { ins: LIVE_INS, cpid: c.id, appr: c.who, sig: c.t, proj: ins.proj, ph: ins.ph, loc: ins.loc, cl: ins.cl, created: dOff(ins.d), done, pending, live: true, by: signedBy(S, c) }
  }).filter(r => r.done || r.pending)
  return [...live, ...SIGS.filter(s => s.ins !== LIVE_INS).map(s => ({ ...s, pending: !s.done }))]
}

/** Signature rows a user should see: their own, or everyone's for the office admin. */
export const sigsFor = (S, p) => allSigs(S).filter(r => !p.who || r.appr === p.name)
export const pendingCount = (S, p) => sigsFor(S, p).filter(r => r.pending).length

/** Sign one approval row. */
export function sign(S, set, id, by, value = 'Approved', insId = LIVE_INS) {
  set({ cps: { ...S.cps, [id]: value }, signed: { ...S.signed, [id]: by }, returned: { ...S.returned, [insId]: false } })
}

/** Decline: the row stays Open and every sign-off after the first is taken back, so it returns to the inspector. */
export function decline(S, set, rows, id, insId = LIVE_INS) {
  const signed = { ...S.signed }
  rows.slice(1).forEach(c => { if (!isSub(c)) signed[c.id] = null })
  set({ cps: { ...S.cps, [id]: 'Open' }, signed, returned: { ...S.returned, [insId]: true } })
}

export const SAMPLE_ROWS = () => SAMPLE_SIGS.map(c => ({ ...c, text: c.t, insId: LIVE_INS }))
export const checklistName = cl => CHECKLISTS[cl]?.name
