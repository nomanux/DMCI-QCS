import { dOff } from '../data.js'

/** Checklist sections and checkpoints shown on the inspection screen. */
export const SECTIONS=[
 {t:'A. Pre-requisites',who:'Checklist Officer · CAS Engineer',lock:false,st:'Completed',cps:[
  {id:102233566,t:'Approved shop drawings available on site',h:'Attach approved drawing reference',s:'FTQ',ph:2,mand:1},
  {id:102233567,t:'Material submittal approved (primer brand / batch no.)',s:'FTQ',ph:1,mand:1},
  {id:102233568,t:'Surface cleaned, dry and free from dust / oil',h:'Moisture reading ≤ 5%',s:'FIXED',ph:3,obs:'Moisture 7% at LDK slab on first check.',reason:'Workmanship',corr:'0.03 Presence of foreign materials',cn:'Surface re-cleaned and dried; re-checked at 4.2%.',rp:'SGR Construction Team',due:dOff(0),risk:2,r4r:true}]},
 {t:'B. Primer Application — Units 411, 421, 427',who:'QC Inspector',lock:false,st:'In progress',cps:[
  {id:102233569,t:'Primer coverage uniform, no missed areas',h:'Check corners, pipe chase and LDK',s:'OPN',ph:2,obs:'Missed area at pipe chase, Unit 421.',reason:'Workmanship',corr:'4.01 Incomplete coverage / missed area',cn:'Re-apply primer before membrane. Attach after photo.',rp:'AquaSeal Waterproofing',due:dOff(-1),risk:3,r4r:false,mand:1},
  {id:102233570,t:'Primer applied at specified rate (m²/L)',h:'Per manufacturer data sheet',s:'FTQ',ph:1},
  {id:102233571,t:'Curing time observed before next layer',h:'Min. 4 hours',s:'',ph:0,mand:1},
  {id:102233572,t:'Pipe penetrations sealed and primed',s:'PC',ph:1,obs:'Units 424–426 pending (balance). Completed units may proceed.',rp:'AquaSeal Waterproofing',due:dOff(-2),risk:1,r4r:false}]},
 {t:'C. Membrane Application',who:'QC Inspector',lock:true,dep:'Requires Section B complete',st:'Locked',cps:[{id:102233573,t:'Membrane lapping at drains ≥ 100 mm',s:''},{id:102233574,t:'Membrane upturn at walls ≥ 150 mm',s:''}]},
 {t:'D. Flood Test (48 h)',who:'T&C Personnel',lock:true,dep:'Requires Section C',st:'Locked',cps:[{id:102233575,t:'No leaks observed after 48 h flood test',s:''}]},
 {t:'E. Sign-off',who:'Signature checkpoints — each appears in the signer’s Pending Approvals',sig:true,st:'1 of 5 signed',cps:[
  {id:102233580,t:'Prepared by: (CAS Engineer)',who:'Rafael Santos',done:'Dec 21 · 10:05'},
  {id:102233581,t:'Issued by: (QMD QC Inspector)',who:'Carla Mendoza',me:1},
  {id:102233582,t:'Reviewed by: (Inspector Supervisor)',who:'Dante Ramos'},
  {id:102233583,t:'Received by: (DMCI Construction Manager)',who:'Lorna Garcia'},
  {id:102233584,t:'Received by: (Subcontractor)',who:'AquaSeal Waterproofing'}]},
];
