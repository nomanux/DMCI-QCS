/**
 * Sample data for the prototype. No backend: every record here is invented,
 * except the overall totals quoted in the screens, which come from FTQ360.
 * Ported verbatim from the original single-file prototype.
 */

/* ---------- seeded random + dates ---------- */
let _s=11;const rnd=()=>{_s=(_s*16807)%2147483647;return (_s-1)/2147483646};
export const pick=a=>a[Math.floor(rnd()*a.length)];
export const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const dOff=n=>{const d=new Date(2026,11,21-n);return `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`};

/* ---------- reference data ---------- */
export const ME={name:'Carla Mendoza',ini:'CM',role:'Quality Inspector',dept:'QMD',user:'cmendoza'};
/* Sites as the sample data was generated; FTQ360 splits some into one project per tower (PROJECTS below). */
const SITES=[
 {code:'SGR',name:'Sage Residences',div:'Construction',loc:'Mandaluyong',active:true,ins:2140,phases:['Structural QC Inspection','Architectural QC Inspection','MEPFS Inspection','Testing & Commissioning MEPFS']},
 {code:'ALD',name:'Alder Residences',div:'Construction',loc:'Taguig',active:true,ins:1822,phases:['Structural QC Inspection','Architectural QC Inspection','Testing & Commissioning MEPFS']},
 {code:'MPP2',name:'Mulberry Place Phase 2',div:'Construction',loc:'Taguig',active:true,ins:1510,phases:['Architectural QC Inspection','MEPFS Inspection']},
 {code:'SLC',name:'Solmera Coast',div:'Construction',loc:'San Juan, Batangas',active:true,ins:1268,phases:['Structural QC Inspection','Architectural QC Inspection','Post-Construction']},
 {code:'KLH',name:'Kalea Heights',div:'Construction',loc:'Talisay, Cebu',active:true,ins:944,phases:['Structural QC Inspection','Architectural QC Inspection']},
 {code:'FAR',name:'Fairlane Residences',div:'Construction',loc:'Pasig',active:false,ins:3301,phases:['Post-Construction']},
];
export const CATS=[['Architectural','ar','Quality','Architectural works'],['Bored Pile','bp','Quality','Bored pile drilling and casting works'],['Civil Works','cw','Quality',''],['Concrete','cc','Quality',''],['Doors and Windows','d&w','Quality',''],['Drywall Ceiling Works','dcw','Quality',''],['Electrical','el','Quality',''],['Elevator','elv','Quality',''],['Fire Protection','fp','Quality',''],['Formworks','fw','Quality',''],['Plumbing / Sanitary','pl','Quality',''],['Waterproofing','wp','Quality',''],['Testing & Commissioning','tc','Quality',''],['Post-Construction','pcg','Quality','Unit turnover and punchlist'],['Nonconformance (NCR)','ncr','Quality','Nonconformance reports'],['Safety','sf','Safety','Site safety inspections'],['Line & Grade','lg','Quality','Survey works']];
/* Checklists as they are in DMCI's FTQ360 (code, name, type, category, checkpoint count).
   `cat` is the sample trade used to link checklists to plans, parties and sample checkpoints;
   `pre` keeps the sample inspection IDs (QMD-/CQC-) stable. */
export const CHECKLISTS=[
 {code:'QC-CW-005.7',name:'Pre-waterproofing Checklist (for Non-Unit Areas / Common Areas)',ftqCat:'Architectural (ar)',type:'Standard Checklist',cat:'Waterproofing',pre:'QMD',cps:64,flow:'With prerequisites',ver:'v3.1',active:true},
 {code:"QC-FW-008'.1",name:'Kitchen Cabinet Installation Checklist',ftqCat:'Architectural (ar)',type:'Standard Checklist',cat:'Architectural',pre:'QMD',cps:33,flow:'Non-sequential',ver:'v2.0',active:true},
 {code:'QC-FW-002A.08',name:'Suspended Ceiling/Cladding Closure Checklist (Prior Framing)',ftqCat:'Architectural (ar)',type:'Standard Checklist',cat:'Drywall Ceiling Works',pre:'QMD',cps:79,flow:'Segmented',ver:'v1.4',active:true},
 {code:'QC-CW-001.09',name:'Concrete Pouring Request for Beams and Slabs',ftqCat:'Structural (st)',type:'Standard Checklist',cat:'Concrete',pre:'CQC',cps:159,flow:'With prerequisites',ver:'v4.0',active:true},
 {code:'DMCI-QMD-T&C-MEPFS-Form-01.1',name:'*Lightning Arrester/Grounding System',ftqCat:'T&C-MEP-Electrical (10011 TCEE)',type:'Standard Checklist',cat:'Electrical',pre:'CQC',cps:35,flow:'Sequential',ver:'v1.2',active:true},
 {code:'CN-FM-040',name:'Hydrostatic Pressure Test Form',ftqCat:'MEPF (mepf)',type:'Standard Checklist',cat:'Plumbing / Sanitary',pre:'CQC',cps:77,flow:'Sequential',ver:'v1.0',active:true},
 {code:'DMCI-QMD-T&C-MEPFS-Form-02.1',name:'*Generator Set',ftqCat:'T&C-MEP-Electrical (10011 TCEE)',type:'Standard Checklist',cat:'Testing & Commissioning',pre:'TNC',cps:70,flow:'Segmented',ver:'v2.2',active:true},
 {code:'DMCI-QMD-T&C-MEPFS-Form-09.1',name:'*Elevator',ftqCat:'T&C-Mechanical (10019 TCMEC)',type:'Standard Checklist',cat:'Elevator',pre:'TNC',cps:119,flow:'Segmented',ver:'v3.0',active:true},
 {code:'QC-CW-019A',name:'Bored Pile Drilling Request (Prior to Drilling)',ftqCat:'Structural (st)',type:'Standard Checklist',cat:'Bored Pile',pre:'CQC',cps:33,flow:'Sequential',ver:'v1.3',active:true},
 {code:'NCR-ST',name:'Nonconformance Report (Structural)',ftqCat:'NCR (Structural) (NCR-ST)',type:'Standard Checklist',cat:'Nonconformance (NCR)',pre:'NCR',cps:49,flow:'Sequential',ver:'v1.1',active:true},
 {code:'SAFETY AUDIT',name:'SAFETY AUDIT (JOBSITE AUDIT)',ftqCat:'Safety (sa)',type:'Standard Checklist',cat:'Safety',pre:'SFT',cps:102,flow:'Sequential',ver:'v1.0',active:true},
 {code:'PCG-FM-046.6',name:'PCG Dress-up Checklist Form',ftqCat:'Post-Construction Group (PCG)',type:'Standard Checklist',cat:'Post-Construction',pre:'PCG',cps:1226,flow:'Segmented',ver:'v2.1',active:true},
 {code:'CT245',name:'Vertical Structure Monitoring Form',ftqCat:'Post-concreting (Survey) (pcs)',type:'Standard Checklist',cat:'Line & Grade',pre:'LNG',cps:254,flow:'Sequential',ver:'v1.1',active:true},
];
export const PARTIES=[
 {n:'AquaSeal Waterproofing',c:'AQS-WP',org:'Subcontractor',cat:'Waterproofing',em:'qa@aquaseal.example.com',pj:4,cl:6,on:true},
 {n:'BuildRite Ceiling Systems',c:'BRC-DCW',org:'Subcontractor',cat:'Drywall Ceiling Works',em:'site@buildrite.example.com',pj:3,cl:4,on:true},
 {n:'PowerGen MEPF Services',c:'PGM-MEPF',org:'Subcontractor',cat:'Electrical',em:'projects@powergen.example.com',pj:5,cl:12,on:true},
 {n:'ColorPro Painting',c:'CPP-PT',org:'Subcontractor',cat:'Architectural',em:'ops@colorpro.example.com',pj:2,cl:3,on:true},
 {n:'WoodCraft Cabinets',c:'WCC-CB',org:'Subcontractor',cat:'Architectural',em:'install@woodcraft.example.com',pj:3,cl:2,on:true},
 {n:'LiftTech Elevators',c:'LTE-ELV',org:'Subcontractor',cat:'Elevator',em:'tnc@lifttech.example.com',pj:4,cl:2,on:true},
 {n:'SGR Construction Team',c:'SGR-CON',org:'Company Department',cat:'(None)',em:'sgr_construction@example.com',pj:1,cl:48,on:true},
 {n:'ALD Construction Team',c:'ALD-CON',org:'Company Department',cat:'(None)',em:'ald_construction@example.com',pj:1,cl:48,on:true},
 {n:'QMD – Area QC',c:'QMD-QC',org:'Company Department',cat:'(None)',em:'qmd_qc@example.com',pj:6,cl:160,on:true},
 {n:'Civil Works – In-house',c:'CW-IH',org:'Company Department',cat:'Civil Works',em:'civil@example.com',pj:6,cl:22,on:true},
 {n:'Survey Group',c:'SRV-LG',org:'Company Department',cat:'Line & Grade',em:'survey@example.com',pj:6,cl:8,on:true},
 {n:'StrongBuild Formworks',c:'SBF-FW',org:'Subcontractor',cat:'Formworks',em:'qa@strongbuild.example.com',pj:2,cl:5,on:false},
];
export const REASONS=['No observation notes / photos as basis to verify','No rectification cost','Balance attached signature','No selected approver','Workmanship','Material defect','Drawing / design discrepancy'];
export const CORRS=[['1.01','Incorrect quantity / spacing / orientation'],['1.02','Incorrect splice location / length'],['0.02','Required dimensions / thickness not satisfied'],['0.03','Presence of foreign materials'],['0.04','Squareness / plumbness / levelness not achieved'],['0.08','Incorrect elevations / layout'],['3.01','Honeycomb'],['3.02','Cold joint'],['3.03','Cracks'],['2.09','Incorrect installation of waterstop'],['4.01','Incomplete coverage / missed area'],['5.02','Loose / missing fixtures']];
export const PEOPLE={
 eng:[['Rafael Santos','RS','CAS Engineer'],['Joanna Cruz','JC','MEPFS Engineer'],['Paolo Reyes','PR','L&G Survey Assistant'],['Kevin Uy','KU','MEPFS Subcon Engineer']],
 qc:[['Carla Mendoza','CM','QMD QC Inspector'],['Miguel Bautista','MB','CQC Architectural Inspector'],['Nina Villanueva','NV','CQC MEPFS Engineer'],['Leo Navarro','LN','T&C Engineer'],['Grace Tan','GT','Safety Officer']],
 sup:[['Dante Ramos','DR','Inspector Supervisor']],
 appr:[['Lorna Garcia','LG','Construction Manager'],['Ramon Aquino','RA','Project Officer Head'],['Bea Castillo','BC','Area Manager']],
};
export const pp=(g,i)=>PEOPLE[g][i]||['—','–',''];
export const proj=c=>PROJECTS.find(p=>p.code===c)||{};

/* routing (BRD) + overall inspection status (FTQ360) */
export const WF={Draft:'',ForQC:'blue',Returned:'amber',ForReview:'violet',ForApproval:'violet',Approved:'green',Aborted:'red',Partial:'amber'};
export const WFL={Draft:'Draft',ForQC:'For QC Inspection',Returned:'Returned for Rectification',ForReview:'For Supervisor Review',ForApproval:'For PO Approval',Approved:'Approved',Aborted:'Aborted QC Process',Partial:'Partially Completed'};
export const IST=['Draft','Incomplete','Incomplete (w/Open)','Fail (final)','Complete (w/Open)','Pass','Report Complete/WIP','Partially Completed','Aborted QC'];
export const ISTC={'Draft':'','Incomplete':'blue','Incomplete (w/Open)':'amber','Fail (final)':'red','Complete (w/Open)':'amber','Pass':'green','Report Complete/WIP':'violet','Partially Completed':'amber','Aborted QC':'dark'};
export const wfToSt={Draft:'Draft',ForQC:'Incomplete',Returned:'Incomplete (w/Open)',ForReview:'Complete (w/Open)',ForApproval:'Pass',Approved:'Pass',Partial:'Partially Completed',Aborted:'Aborted QC'};

/* ---------- generated transactional data ---------- */
const SITE_LOCS={SGR:['Tower 1','Tower 2'],ALD:['Bldg A','Bldg B','Bldg C'],MPP2:['Paisley Bldg','Shantung Bldg'],SLC:['Clubhouse','Villa Cluster C','Villa Cluster D'],KLH:['Tower A','Tower B'],FAR:['Tower 3']};
export const INS=[{id:'QMD-3111220',irf:'IRF-SGR-0412',cl:0,proj:'SGR',ph:'Architectural QC Inspection',loc:'Tower 1 · 4F',ref:'Units 411, 421, 427',rp:0,eng:0,qc:0,wf:'ForQC',st:'Incomplete (w/Open)',pct:70,def:1,d:0,age:'5h'}];
{const WFS=['ForQC','Returned','ForReview','ForApproval','Approved','Approved','Approved','Approved','Partial','Draft','Aborted','Approved'];
 const clFor={'Structural QC Inspection':[3,8,9],'Architectural QC Inspection':[0,1,2,4],'MEPFS Inspection':[4,5],'Testing & Commissioning MEPFS':[6,7],'Post-Construction':[11]};
 for(let i=1;i<36;i++){const p=pick(SITES.slice(0,5));const ph=pick(p.phases);const cl=pick(clFor[ph]||[0]);const wf=WFS[i%WFS.length];
  const fl=2+Math.floor(rnd()*14);const pre=CHECKLISTS[cl].pre;const st=wfToSt[wf];
  INS.push({id:`${pre==='TNC'||pre==='CQC'||pre==='NCR'?'CQC':'QMD'}-${3111220-i*3}`,irf:`IRF-${p.code}-0${400-i*2}`,cl,proj:p.code,ph,loc:`${pick(SITE_LOCS[p.code])} · ${fl}F`,ref:`Units ${fl}0${1+Math.floor(rnd()*4)}–${fl}${10+Math.floor(rnd()*5)}`,rp:Math.floor(rnd()*11),eng:Math.floor(rnd()*4),qc:Math.floor(rnd()*5),wf,st,
   pct:wf==='Draft'?10:wf==='ForQC'?Math.floor(30+rnd()*50):wf==='Returned'?80:wf==='Partial'?55:wf==='Aborted'?40:100,def:wf==='Returned'?1+Math.floor(rnd()*4):wf==='Aborted'?3:wf==='Partial'?2:Math.floor(rnd()*2),d:Math.floor(i*1.6),age:['ForQC','Returned','ForReview','ForApproval','Partial'].includes(wf)?`${1+Math.floor(rnd()*5)}d`:'—'});}
}
export const CPPOOL={Waterproofing:['Membrane lapping at drains ≥ 100 mm','Primer coverage uniform, no missed areas','Upturn at walls ≥ 150 mm'],Architectural:['Cabinet carcass level within ±2 mm','Door hinges aligned, doors close flush','Paint finish free from runs / sags','Sealant at window perimeter continuous'],'Drywall Ceiling Works':['Hanger rod spacing ≤ 1.2 m','Board joints taped and filled','Access panel provided at valves'],Concrete:['Rebar spacing per approved drawing','Concrete cover / spacers in place','Surface free from honeycomb after stripping'],Electrical:['Grounding resistance ≤ 5 Ω','Down conductor clamps every 1.5 m'],'Plumbing / Sanitary':['Pressure held 2 h without drop','Pipe supports at required spacing'],'Testing & Commissioning':['Exhaust pipe insulation complete','Load bank test at 100% for 1 h'],Elevator:['Per floor leveling test','LOP and COP display functional','Fire alarm interfacing'],'Bored Pile':['Casing verticality within 1:100','Bore depth per design'],'Nonconformance (NCR)':['Corrective action implemented','Root cause identified'],'Post-Construction':['Tile hollow sound – none','Grout lines uniform','Outlet cover plates installed']};
export const DEFS=[];
INS.forEach((x,k)=>{const c=CHECKLISTS[x.cl];const n=x.def||(x.wf==='Approved'&&rnd()<.5?1:0);for(let j=0;j<n;j++){const open=['Returned','Partial','Aborted','ForQC'].includes(x.wf)&&j<x.def;const created=x.d;const cr=pick(CORRS);
 DEFS.push({id:164456400-k*7-j,ins:x.id,proj:x.proj,ph:x.ph,loc:x.loc,cl:x.cl,cp:pick(CPPOOL[c.cat]||CPPOOL.Architectural),st:open?'OPN':'FIXED',r4r:open?rnd()<.35:true,created:dOff(created),due:dOff(Math.max(created-3,-2)),fixed:open?'':dOff(Math.max(created-2,0)),rp:PARTIES[x.rp].n,appr:pp('appr',k%3)[0],reason:pick(REASONS),corr:cr[0]+' '+cr[1],risk:1+Math.floor(rnd()*3),days:open?Math.max(1,created):0,notes:open?'Rectify and attach after photo':'Rectified and verified'});}});
DEFS[0]&&Object.assign(DEFS[0],{cp:'Primer coverage uniform, no missed areas',st:'OPN',r4r:false,corr:'4.01 Incomplete coverage / missed area',reason:'Workmanship',rp:'AquaSeal Waterproofing',notes:'Missed area at pipe chase, Unit 421'});
export const IRFS=[
 {no:'IRF-SGR-0412',proj:'SGR',act:'Primer Application',loc:'Tower 1 · 4F Units 411, 421, 427, 429, 432, LDK',bal:'Units 424, 425, 426',trade:'Waterproofing',by:0,to:0,date:dOff(0),st:'Inspecting'},
 {no:'IRF-SGR-0413',proj:'SGR',act:'Ceiling Board Installation',loc:'Tower 1 · 5F Units 501–508',bal:'—',trade:'Drywall Ceiling Works',by:0,to:null,date:dOff(0),st:'Awaiting inspector'},
 {no:'IRF-ALD-0290',proj:'ALD',act:'Rebar Installation – Slab',loc:'Bldg C · 6F Slab',bal:'Grid C–D',trade:'Concrete',by:0,to:2,date:dOff(1),st:'Checklist draft'},
 {no:'IRF-MPP2-0158',proj:'MPP2',act:'Conduit Roughing-in',loc:'Paisley Bldg · 14F',bal:'Units 1408–1412',trade:'Electrical',by:1,to:2,date:dOff(1),st:'Overdue (24h)'},
 {no:'IRF-KLH-0035',proj:'KLH',act:'Column Layout',loc:'Tower B · Ground Floor',bal:'—',trade:'Line & Grade',by:2,to:null,date:dOff(2),st:'Delegation requested'},
 {no:'IRF-SLC-0078',proj:'SLC',act:'Elevator Acceptance',loc:'Clubhouse · Car 1',bal:'Car 2',trade:'Elevator',by:3,to:3,date:dOff(2),st:'Inspecting'},
 {no:'IRF-ALD-0291',proj:'ALD',act:'Scaffolding Weekly Check',loc:'Bldg B · Façade',bal:'—',trade:'Safety',by:0,to:4,date:dOff(3),st:'Done'},
 {no:'IRF-FAR-0912',proj:'FAR',act:'Unit Turnover Punchlist',loc:'Tower 3 · 18F Units 1801–1806',bal:'Unit 1807',trade:'Post-Construction',by:0,to:0,date:dOff(3),st:'Inspecting'},
];
/* signature (approval) checkpoints – FTQ360 style */
export const SIGS=[];
INS.filter(x=>['ForReview','ForApproval','Approved'].includes(x.wf)).slice(0,9).forEach((x,k)=>{
 const role=x.wf==='ForReview'?['Reviewed by: (Inspector Supervisor)',pp('sup',0)[0]]:['Received by: (DMCI Construction Manager)',pp('appr',0)[0]];
 SIGS.push({ins:x.id,cpid:164456409-k*4,appr:role[1],sig:role[0],proj:x.proj,ph:x.ph,loc:x.loc,cl:x.cl,created:dOff(x.d),done:x.wf==='Approved'});
 if(CHECKLISTS[x.cl].cat==='Nonconformance (NCR)'||k%3===0) SIGS.push({ins:x.id,cpid:164456408-k*4,appr:PARTIES[x.rp].n,sig:'Received by: (Subcontractor)',proj:x.proj,ph:x.ph,loc:x.loc,cl:x.cl,created:dOff(x.d),done:x.wf==='Approved'});
});
SIGS.unshift({ins:'QMD-3111220',cpid:102233581,appr:'Carla Mendoza',sig:'Issued by: (QMD QC Inspector)',proj:'SGR',ph:'Architectural QC Inspection',loc:'Tower 1 · 4F',cl:0,created:dOff(0),done:false});

/* ---------- projects as FTQ360 has them: one project per tower ----------
 * Codes and names follow DMCI's FTQ360 setup (e.g. "Alder Residences - Andea (C-ALD-A)").
 * Every inspection, deficiency, sign-off and IRF is moved to the project of its building. */
const TOWERS=[
 ['SGR','B-SGR','Sage Residences',['Tower 1','Tower 2']],
 ['ALD','C-ALD-A','Alder Residences - Andea',['Bldg A']],
 ['ALD','C-ALD-B','Alder Residences - Manzuria',['Bldg B']],
 ['ALD','C-ALD-C','Alder Residences - Oregon',['Bldg C']],
 ['MPP2','B-MLP2-A.1','Mulberry Place Phase 2 - Paisley Building 1',['Paisley Bldg']],
 ['MPP2','B-MLP2-B','Mulberry Place Phase 2 - Shantung Building 2',['Shantung Bldg']],
 ['SLC','B-SLC-A','Solmera Coast',['Clubhouse','Villa Cluster C','Villa Cluster D']],
 ['KLH','A-KLH','Kalea Heights',['Tower A','Tower B']],
 ['FAR','C-FLN','Fairlane Residences',['Tower 3']],
];
export const PROJECTS=TOWERS.map(([site,code,name,bldgs])=>{const s=SITES.find(x=>x.code===site);const n=TOWERS.filter(t=>t[0]===site).length;
 return {...s,code,name,site,ins:Math.round(s.ins/n)}});
export const LOCS=Object.fromEntries(TOWERS.map(t=>[t[1],t[3]]));
/** FTQ360 project code for a site + location ("Bldg B · 4F" on site ALD → C-ALD-B). */
const towerOf=(site,loc)=>{const t=TOWERS.find(t=>t[0]===site&&t[3].some(b=>(loc||'').startsWith(b)));return t?t[1]:TOWERS.find(t=>t[0]===site)[1]};
[...INS,...DEFS,...SIGS,...IRFS].forEach(x=>{x.proj=towerOf(x.proj,x.loc)});

/* ---------- state & router ---------- */

/* ---------- navigation ---------- */
/** Sidebar navigation: flat list with `g` group headers and `sep` dividers. */
export const NAV = [
 { g: 'Main' },
 { id: 'dashboard', ic: 'grid', t: 'Dashboards' },
 { id: 'requests', ic: 'file', t: 'Inspection Requests', dot: 1 },
 { id: 'inspections', ic: 'clip', t: 'Inspections', cnt: 4 },
 { id: 'progress', ic: 'trend', t: 'Project & ITP Progress' },
 { id: 'approvals', ic: 'sig', t: 'Pending Approvals', cnt: SIGS.filter(s => !s.done).length },
 { id: 'deficiencies', ic: 'alert', t: 'Deficiencies' },
 { id: 'reports', ic: 'print', t: 'Print Outs' },
 { sep: 1 }, { g: 'System Admin' },
 { id: 'checklists', ic: 'list', t: 'Checklist Setup' },
 { id: 'plans', ic: 'layers', t: 'ITP Template Setup' },
 { id: 'projects', ic: 'build', t: 'Project Setup' },
 { id: 'parties', ic: 'idc', t: 'Responsible Party Setup' },
 { id: 'users', ic: 'users', t: 'User Setup' },
 { id: 'settings', ic: 'cog', t: 'System Tables Setup' },
 { id: 'activity', ic: 'hist', t: 'Activity Log' },
 { sep: 1 },
 { id: 'sync', ic: 'sync', t: 'Offline Sync', dot: 1 },
];
export const TITLES = { dashboard: ['Dashboards'], requests: ['Inspection Requests'], inspections: ['Inspections'], inspection: ['Inspections', 'QMD-3111220'], progress: ['Project & ITP Progress'], approvals: ['Pending Approvals'], deficiencies: ['Deficiencies'], reports: ['Print Outs'], checklists: ['System Admin', 'Checklist Setup'], plans: ['System Admin', 'ITP Template Setup'], projects: ['System Admin', 'Project Setup'], parties: ['System Admin', 'Responsible Party Setup'], users: ['System Admin', 'User Setup'], settings: ['System Admin', 'System Tables Setup'], activity: ['System Admin', 'Activity Log'], sync: ['Offline Sync'] };

/* ---------- option lists & small helpers ---------- */
export const AllProj = ['All Projects', ...PROJECTS.map(p => p.name)];
export const PERIODS = ['Last 30 days (until now)', 'Today (until now)', 'Last 7 days (until now)', 'Last 90 days (until now)', 'Last 365 days (until now)', 'This month (until now)', 'This year (until now)', 'Prior 12 months (+ this)'];
/** Scales a count list by a factor, keeping the shape stable between renders. */
export const sc = (rows, f) => rows.map(r => [r[0], Math.round(r[1] * f * (0.85 + ((r[0].length * 7) % 30) / 100))]).sort((a, b) => b[1] - a[1]);
export const countBy = (arr, f) => {
  const m = {};
  arr.forEach(x => { const k = f(x); m[k] = (m[k] || 0) + 1 });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
};
