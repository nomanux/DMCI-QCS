/**
 * Read-only sample synced from DMCI's FTQ360 account on 22 Dec 2026 (minimum sync, to show real relations).
 *
 * - FTQ_CHECKLISTS: every active checklist (165; 3 test/demo checklists left out) with its real type,
 *   category and checkpoint count.
 * - Full checkpoints and access for 3 of them: NCR-ST, the Lightning Arrester T&C form and SAFETY AUDIT.
 * - Access for those 3: the projects ticked (project names are DMCI's), plus only the COUNTS of responsible
 *   parties and inspectors — their names are people's names, so they were not copied.
 *
 * Source endpoints (GET, read-only): Checklist_GetList, Checkpoint_GetList?checklistId=,
 * Checklist_GetCommunityFilter / GetVendorFilterStats / GetInspectorFilterStats?checklistId=, Trade_GetList.
 * See database/FTQ360-MAPPING.md §2.7–2.8.
 */

export const FTQ_SYNCED_AT = '2026-12-22'
export const FTQ_TOTALS = { checklists: 310, active: 168, checkpointsActive: 17069, projects: 123, parties: 60, inspectors: 1296 }

/* code \t title \t type \t category \t checkpoints */
const LIST = `SAFETY AUDIT	SAFETY AUDIT (JOBSITE AUDIT)	Standard Checklist	Safety (sa)	102
QC-CW-008.01	Concrete Pouring Request for Road Pavement/Walkways/Sidewalks	Standard Checklist	Structural (st)	141
NCR-ST	Nonconformance Report (Structural)	Standard Checklist	NCR (Structural) (NCR-ST)	49
DMCI-QMD-T&C-MEPFS-Form-01.1	*Lightning Arrester/Grounding System	Standard Checklist	T&C-MEP-Electrical (10011 TCEE)	35
DMCI-QMD-T&C-MEPFS-Form-02.1	*Generator Set	Standard Checklist	T&C-MEP-Electrical (10011 TCEE)	70
DMCI-QMD-T&C-MEPFS-Form-03.1	*Synchronizing Panel	Standard Checklist	T&C-MEP-Electrical (10011 TCEE)	38
DMCI-QMD-T&C-MEPFS-Form-04.1	*Low Voltage Switch Gear	Standard Checklist	T&C-MEP-Electrical (10011 TCEE)	45
DMCI-QMD-T&C-MEPFS-Form-05.1	*Busduct	Standard Checklist	T&C-MEP-Electrical (10011 TCEE)	46
DMCI-QMD-T&C-CAS Form-02	*Lobby & Hallway (Residential Floors)	Standard Checklist	T&C-CAS (T&C-CAS)	503
DMCI-QMD-T&C-CAS Form-03	*Atrium Core & Sky Patio	Standard Checklist	T&C-CAS (T&C-CAS)	314
DMCI-QMD-T&C-CAS Form-04	*Roof Deck	Standard Checklist	T&C-CAS (T&C-CAS)	547
DMCI-QMD-T&C-CAS Form-05	*Machine Room & Elevated Water Tank Deck Level	Standard Checklist	T&C-CAS (T&C-CAS)	257
DMCI-QMD-T&C-CAS Form-06	*Fire/Stairs Exit	Standard Checklist	T&C-CAS (T&C-CAS)	298
DMCI-QMD-T&C-CAS Form-08	*Elevator Shaft (Interior) & Car	Standard Checklist	T&C-CAS (T&C-CAS)	108
DMCI-QMD-T&C-CAS Form-01	*CAS Parking Level Areas	Standard Checklist	T&C-CAS (T&C-CAS)	499
DMCI-QMD-T&C-CAS Form-07	*Facade/Exterior Elevations Building Envelope	Standard Checklist	T&C-CAS (T&C-CAS)	275
DMCI-QMD-T&C-CAS Form-09	*Swimming Pool & Pool Deck	Standard Checklist	T&C-CAS (T&C-CAS)	170
DMCI-QMD-T&C-CAS Form-10	*CAS Rooms (Except Res'l. Unit) [Leasable, Electro-Mech, Indoor Amenities, PMO, Water Stn, Common Rooms & etc.]	Standard Checklist	T&C-CAS (T&C-CAS)	569
DMCI-QMD-T&C-CAS Form-11	*Site Development	Standard Checklist	T&C-CAS (T&C-CAS)	662
DMCI-QMD-T&C-MEPFS-Form-06.1	*Electrical Panel Board, Power, Lighting	Standard Checklist	T&C-MEP-Electrical (10011 TCEE)	199
DMCI-QMD-T&C-MEPFS-Form-07.1	*Meter Center	Standard Checklist	T&C-MEP-Electrical (10011 TCEE)	60
DMCI-QMD-T&C-MEPFS-Form-08.1	*Fire Detection and Alarm System	Standard Checklist	T&C-Auxiliary (10014 TCAUX)	93
DMCI-QMD-T&C-MEPFS-Form-09.1	*Elevator	Standard Checklist	T&C-Mechanical (10019 TCMEC)	119
DMCI-QMD-T&C-MEPFS-Form-10.1	*Air Condition Unit	Standard Checklist	T&C-Mechanical (10019 TCMEC)	96
DMCI-QMD-T&C-MEPFS-Form-11.1	*Sump Pump/Sewage Pump	Standard Checklist	T&C-Plumbing & Sanitary (10022 TCPS)	66
DMCI-QMD-T&C-MEPFS-Form-12.1	*Pipe Chase	Standard Checklist	T&C-Plumbing & Sanitary (10022 TCPS)	79
DMCI-QMD-T&C-MEPFS-Form-13.1	*Constant Pressure System	Standard Checklist	T&C-Plumbing & Sanitary (10022 TCPS)	82
DMCI-QMD-T&C-MEPFS-Form-14.1	*Transfer Pump	Standard Checklist	T&C-Plumbing & Sanitary (10022 TCPS)	80
DMCI-QMD-T&C-MEPFS-Form-15.1	*Booster Pump	Standard Checklist	T&C-Plumbing & Sanitary (10022 TCPS)	77
DMCI-QMD-T&C-MEPFS-Form-16.1	*Sanitary & Storm Pipe Line	Standard Checklist	T&C-Plumbing & Sanitary (10022 TCPS)	43
DMCI-QMD-T&C-MEPFS-Form-17.1	*Fire Pump & Jockey Pump	Standard Checklist	T&C-Mechanical (10019 TCMEC)	85
DMCI-QMD-T&C-MEPFS-Form-18.1	*Plumbing/Waterline	Standard Checklist	T&C-Plumbing & Sanitary (10022 TCPS)	52
DMCI-QMD-T&C-MEPFS-Form-19.1	*Blower/Exhaust Ventilation (Parking, Elevator, & Stairs Pressurization)	Standard Checklist	T&C-Mechanical (10019 TCMEC)	95
DMCI-QMD-T&C-MEPFS-Form-20.1	*Fire Protection System	Standard Checklist	T&C-Mechanical (10019 TCMEC)	99
DMCI-QMD-T&C-MEPFS-Form-21.1	*Closed-Circuit Television	Standard Checklist	T&C-Auxiliary (10014 TCAUX)	99
DMCI-QMD-T&C-MEPFS-Form-22.1	*Swimming Pool System	Standard Checklist	T&C-Plumbing & Sanitary (10022 TCPS)	101
DMCI-QMD-  T&C-MEPFS-Form-23.1	*Sewage Treatment Plant	Standard Checklist	T&C-Plumbing & Sanitary (10022 TCPS)	162
DMCI-QMD-T&C-MEPFS-Form-24.1	*Irrigation System	Standard Checklist	T&C-Plumbing & Sanitary (10022 TCPS)	91
DMCI-QMD-T&C-MEPFS-Form-25.1	*Emergency and Exit Lights	Standard Checklist	T&C-Auxiliary (10014 TCAUX)	34
PDI-CNG-MS-020-A-1.02	Slope Protection Checklist (Pre-Application)	Standard Checklist	Structural (st)	34
PDI-CNG-MS-020-A-2.02	Slope Protection Checklist (Post-Drilling)	Standard Checklist	Structural (st)	29
CT232	Welfare Facilities Inspection Checklist	Standard Checklist	Safety (sa)	38
CT233	Best Managed Project Checklist	Standard Checklist	Field Management (fm)	81
CT235	Pile Driving Log	Standard Checklist	Structural (st)	25
DMCI-QMD-T&C-MEPFS-Form-26.1	*Electrified Fence	Standard Checklist	T&C-Auxiliary (10014 TCAUX)	32
DMCI-QMD-T&C-MEPFS-Form-27.1	*Car Barrier	Standard Checklist	T&C-Auxiliary (10014 TCAUX)	36
DMCI-QMD-T&C-MEPFS-Form-28.1	*Auxiliary System	Standard Checklist	T&C-Auxiliary (10014 TCAUX)	52
DMCI-QMD-T&C-MEPFS-Form-29.1	*Elevated Water Tank Pipe Asssembly	Standard Checklist	T&C-Plumbing & Sanitary (10022 TCPS)	54
DMCI-QMD-T&C-MEPFS-Form-30.1	*MEP Bare Condition for IDD (Ceiling/Wall/Floor/Counter)	Standard Checklist	T&C-MEPFS Rooms, Bare & Leasable (T&C-MEPFS)	33
DMCI-QMD-T&C-MEPFS-Form-31.1	*MEP Bare Condition for Landscape (Atrium/Sky Patio/Planterbox/Espalier/SDP Landscape)	Standard Checklist	T&C-MEPFS Rooms, Bare & Leasable (T&C-MEPFS)	18
DMCI-QMD-T&C-MEPFS-Form-32.1	*MEP Rooms [Leasable, Electro-Mech, PMO, Service/Common Rooms. & etc.]	Standard Checklist	T&C-MEPFS Rooms, Bare & Leasable (T&C-MEPFS)	120
DMCI-QMD-T&C-MEPFS-Form-33.1	*MEP Unit/Hallway Mock-up	Standard Checklist	T&C-MEPFS Rooms, Bare & Leasable (T&C-MEPFS)	140
DMCI-QMD-T&C-MEPFS-Form-34.1	*Isolation Breaker	Standard Checklist	T&C-Electrical-Equipment (10013 TCEE)	209
DMCI-QMD-T&C-MEPFS-Form-35.1	*MEP Indoor Amenities [IDD]	Standard Checklist	T&C-MEPFS Rooms, Bare & Leasable (T&C-MEPFS)	101
DMCI-QMD-T&C-CAS Form-12	*CAS Bare Condtion of Plant Boxes Prior To Landscape	Standard Checklist	T&C-CAS (T&C-CAS)	52
DMCI-QMD-T&C-CAS Form-13	*CAS Bare Condition of Area Prior To FIt-out/IDD	Standard Checklist	T&C-CAS (T&C-CAS)	65
DMCI-QMD-T&C-CAS Form-14	*IDD Fit-out Area Works	Standard Checklist	T&C-CAS (T&C-CAS)	347
QC-CW-020	Bored Pile Reinforcement Inspection Request	Standard Checklist	Structural (st)	33
QC-MEPF-001.01	Electrical Checklist (Pre-Concreting)	Standard Checklist	MEPF (mepf)	41
QC-MEPF-002.02	Plumbing/Sanitary Checklist (Pre-Concreting)	Standard Checklist	MEPF (mepf)	47
QC-MEPF-003.01	Fire Protection Works Checklist (Pre-Concreting)	Standard Checklist	MEPF (mepf)	47
QC-MEPF-017.02	Ventilation Smoke Test Checklist	Standard Checklist	MEPF (mepf)	53
QC-MEPF-014A	Fire Protection Checklist (Pre-Masonry)	Standard Checklist	MEPF (mepf)	46
CN-FM-040	Hydrostatic Pressure Test Form	Standard Checklist	MEPF (mepf)	77
CN-FM-041	Gravity Test Form	Standard Checklist	MEPF (mepf)	38
CN-FM-043	Earth Resistance and Voltage Leakage Test Form	Standard Checklist	MEPF (mepf)	45
CT241	FLUSHING AND DISINFECTION TEST FORM (CN-FM-042)	Standard Checklist	MEPF (mepf)	46
CN-FM-036.02	Form Removal Request & Post-Concreting Checklist	Standard Checklist	Structural (st)	89
QC-MEPF-015	Electrical Room Checklist	Standard Checklist	MEPF (mepf)	119
QC-MEPF-012	Exposed MEPF Utilities	Standard Checklist	MEPF (mepf)	50
QC-MEPF-013.01	Site Development/Slab on Grade Utilities	Standard Checklist	MEPF (mepf)	70
CN-SA-01	Hazard and Near- Miss Report Form	Standard Checklist	Safety (sa)	18
QCD	QC Daily Activity Report	Standard Checklist	Productivity (pr)	69
CT242	Nonconformance Report	Standard Checklist	Architectural (ar)	21
CN-FM-048.A	Continuity Test Form	Standard Checklist	MEPF (mepf)	50
CN-FM-048.B	Continuity Test Form (FDAS)	Standard Checklist	MEPF (mepf)	50
CN-FM-048.C	Continuity Test Form (CCTV)	Standard Checklist	MEPF (mepf)	56
CN-FM-049	Insulation Resistance Test Record	Standard Checklist	MEPF (mepf)	51
a104	Jobsite Audit	Standard Checklist	Safety Audit (Safety)	94
CT173	Forms, Falsework, and Concrete Operations	Standard Checklist	Safety Audit (10002)	19
CT32	Fire Prevention and Protection	Standard Checklist	Safety Audit (10003)	5
fp01	Fall Protection	Standard Checklist	Safety Audit (10004)	7
CT37	Equipment Check	Standard Checklist	Safety Audit (10005)	27
CT33	Electrical	Standard Checklist	Safety Audit (10006)	9
CT6	Crane/Derrick Inspection Checklist	Standard Checklist	Safety Audit (10007)	29
CT9	Clearing, Grubbing, and Snagging	Standard Checklist	Safety Audit (10008)	23
CT12	Building Construction	Standard Checklist	Safety Audit (10009)	37
DMCI-QMD-T&C-CAS-Form-17	*CAS Bare Condition Test for Tanks/Chambers/Swimming Pool/ Exposed Slab	Standard Checklist	T&C-CAS (T&C-CAS)	50
QC-CW-018.00	Rebar Fabrication Checklist	Standard Checklist	Structural (st)	30
CT245	Vertical Structure Monitoring Form	Standard Checklist	Post-concreting (Survey) (pcs)	254
CN-FM-056	Post-Installed Jamb Checklist	Standard Checklist	Architectural (ar)	42
QCDAR rev.02	QC Daily Activity Report rev.02	Standard Checklist	Productivity (pr)	95
DMCI-QMD-T&C-CAS-Form-15	*CAS Unit Mock-up (By T&C)	Standard Checklist	T&C-CAS (T&C-CAS)	105
ASTM D-1556	Test Report on Field Density Test of Soil Using Sandcone	Standard Checklist	Structural (st)	13
CN-FM-046-00	Concrete Pile Pre-delivery Inspection	Standard Checklist	Structural (st)	21
QC-CW-017.00	Colored Concrete with Rock Salt Finish Checklist	Standard Checklist	Architectural (ar)	43
QC-CW-21.00	Concrete Pouring Request for Bored Piles	Standard Checklist	Structural (st)	40
QC-CW-22	Bored Pile Casting Monitoring Form	Standard Checklist	Structural (st)	38
QC-CW-19	Built Up Steel I-Beam	Standard Checklist	Structural (st)	47
DMCI-QMD-T&C-CAS-Form-16	*CAS Hallway Mock-up (By T&C)	Standard Checklist	T&C-CAS (T&C-CAS)	30
PDI-CNG-MS-020-B	Soil Nailing / Rock Anchoring Log	Standard Checklist	Structural (st)	63
QCDAR-KRA	Structural Quality Control Inspector Daily KRA Report	Standard Checklist	Productivity (pr)	14
PR-FIT	Fit-out Weekly Activity Form	Standard Checklist	Productivity (pr)	39
QC-MEPF-004D	Electrical Checklists (Pre-Masonry)	Standard Checklist	MEPF (mepf)	37
QC-MEPF-005C	Plumbing/Sanitary Checklist (Pre-Masonry)	Standard Checklist	MEPF (mepf)	52
QC-CW-004A.5	Pipe Chase Closure Checklist	Standard Checklist	Architectural (ar)	64
PCG-FM-046.6	PCG Dress-up Checklist Form	Standard Checklist	Post-Construction Group (PCG)	1226
PCG-FM-047	PCG MEPF Form	Standard Checklist	Architectural (ar)	782
QC-CW-011A.03	T&B Zocalo & Blockout Pouring/Coring Checklist (Prior Zocalo)	Standard Checklist	Architectural (ar)	68
QC-FW-005A'.05	Interior Painting Checklist (Skim Coat & Primer Application) (Pre Skimcoat)	Standard Checklist	Architectural (ar)	53
QC-FW-007A'.02	Exterior Painting Checklist (Skim Coat & Basecoat Application) (Prior to Skimcoat)	Standard Checklist	Architectural (ar)	47
QC-CW-003A.7	Plastering Checklist (Pre Plastering)	Standard Checklist	Architectural (ar)	62
QC-FW-001A.03	Drywall Checklist (Prior Frame)	Standard Checklist	Architectural (ar)	60
QC-CW-011B.03	T&B Zocalo & Blockout Pouring/Coring Checklist (Prior Blockout Pouring/Coring & Post Zocalo)	Standard Checklist	Architectural (ar)	68
QC-FW-005B'.05	Interior Painting Checklist (Skim Coat & Primer Application) (Prior to Basecoat/Primer)	Standard Checklist	Architectural (ar)	53
QC-FW-007B'.02	Exterior Painting Checklist (Skim Coat & Basecoat Application) (Prior to Basecoat/Primer)	Standard Checklist	Architectural (ar)	47
QC-FW-001B.03	Drywall Checklist (Prior Board & Jointing)	Standard Checklist	Architectural (ar)	60
QC-FW-002A.08	Suspended Ceiling/Cladding Closure Checklist (Prior Framing)	Standard Checklist	Architectural (ar)	79
QC-CW-013A.02	Steel Railings Installation (Pre Installation)	Standard Checklist	Architectural (ar)	53
QC-FW-002B.08	Suspended Ceiling/Cladding Closure Checklist (Prior Board and Jointing)	Standard Checklist	Architectural (ar)	82
QC-CW-013B.02	Steel Railings Installation (Post Installation/ Glass Installation)	Standard Checklist	Architectural (ar)	53
QC-CW-017A.00	Colored Concrete with Rock Salt Finish Checklist (Pre- Inspection)	Standard Checklist	Architectural (ar)	43
QC-FW-009A.4	Granite Countertop Installation Checklist (Pre- Installation)	Standard Checklist	Architectural (ar)	50
QC-CW-017B.00	Colored Concrete with Rock Salt Finish Checklist (Post- Inspection)	Standard Checklist	Architectural (ar)	43
QC-FW-009B.4	Granite Countertop Installation Checklist (Post- Installation)	Standard Checklist	Architectural (ar)	50
SFEMF	Structural Finish Elevation Monitoring Form	Standard Checklist	Post-concreting (Survey) (pcs)	61
QC-CW-019A	Bored Pile Drilling Request (Prior to Drilling)	Standard Checklist	Structural (st)	33
QC-CW-019B	Bored Pile Drilling Request (Post-drilling Inspection)	Standard Checklist	Structural (st)	31
CN-FM-045A.00	Concrete Pouring Request for Pre-Stressed Concrete Piles (Pre-Concrete Pouring)	Standard Checklist	Structural (st)	67
CN-FM-045B.00	Concrete Pouring Request for Pre-Stressed Concrete Piles (Post-Concrete Pouring)	Standard Checklist	Structural (st)	72
QC-FW-010A.3	Doors & Windows Checklist (Aluminum or PVC Framed) (Pre- Installation)	Standard Checklist	Architectural (ar)	52
QC-FW-010B.3	Doors & Windows Checklist (Aluminum or PVC Framed) (Post- Installation)	Standard Checklist	Architectural (ar)	52
DMCI-QMD-T&C-CAS-Form-18	*CAS Plant Boxes	Standard Checklist	T&C-CAS (T&C-CAS)	18
CN-FM-031.06	Form Closure Request for Walls/Columns	Standard Checklist	Structural (st)	153
PDI-CNG-MS-015-B.03	Concrete Pouring Request for Walls/Columns	Standard Checklist	Structural (st)	109
CN-FM-046.6	Turnover Checklist Form (Bare Units)	Standard Checklist	Architectural (ar)	872
QC-CW-006.03	Concrete Pouring Request for Foundation, Footing Tie Beam, and Pile Cap	Standard Checklist	Structural (st)	141
QC-FW-008'.1	Kitchen Cabinet Installation Checklist	Standard Checklist	Architectural (ar)	33
CT251	AIRCONDITIONING LEAK TEST CHECKLIST	Standard Checklist	MEPF (mepf)	1
CN-FM-058	LGS LOUVER PANEL CHECKLIST	Standard Checklist	Architectural (ar)	32
QC-CW-001.09	Concrete Pouring Request for Beams and Slabs	Standard Checklist	Structural (st)	159
CN-FM-055	WALKABLE GLASS CHECKLIST	Standard Checklist	Architectural (ar)	47
CN-FM-033.02	Concrete Pouring Request for Slab on Fill/Grade	Standard Checklist	Structural (st)	147
CN-FM-047A.5	CHB Laying Checklist (Pre Masonry)	Standard Checklist	Architectural (ar)	43
QC-CW-003B.9	Plastering Checklist (Post Plastering)	Standard Checklist	Architectural (ar)	65
QC-CW-005.7	Pre-waterproofing Checklist (for Non-Unit Areas / Common Areas)	Standard Checklist	Architectural (ar)	64
QC-CW-005-U.5	Pre-Waterproofing Checklist (Units - T&B and Balcony)	Standard Checklist	Architectural (ar)	48
QC-CW-012.2.3	Waterproofing Checklist (All Areas) Post-Application, Leak Test & Turnover	Standard Checklist	Architectural (ar)	73
QC-FW-11A2	Swimming Pool Tile Installation (Pre Tiling)	Standard Checklist	Architectural (ar)	44
QC-FW-11B2	Swimming Pool Tile Installation (Post Tiling)	Standard Checklist	Architectural (ar)	39
PDI-CNG-MS-046-A'.3	T&B Tiles Installation Checklist (Pre Tiling)	Standard Checklist	Architectural (ar)	55
PDI-CNG-MS-046-B'.3	T&B Tiles Installation Checklist (Post Tiling)	Standard Checklist	Architectural (ar)	58
PDI-CNG-MS-046A-C2	Floor Finishes Installation Checklist (Pre Tiling)	Standard Checklist	Architectural (ar)	53
PDI-CNG-MS-046B-C2	Floor Finishes Installation Checklist (Post Tiling)	Standard Checklist	Architectural (ar)	53
CN-FM-047B.3	CHB Laying Checklist (Post Masonry)	Standard Checklist	Architectural (ar)	76
DMCI-QMD-T&C-MEPFS-Form-36	*Garbage Chute MEP System	Standard Checklist	T&C-Mechanical (10019 TCMEC)	272
CL632	Workplace Inspection	Standard Checklist	Safety (sa)	12
CL465	Pre-Work/Preparatory Meeting	Standard Checklist	QAQC (QAQC)	63
SWN	STOP WORK NOTICE (QUALITY HOLD)	Standard Checklist	Structural (st)	0
CG1010	Priming and Tack Coat For Asphalt	Standard Checklist	Sitework (3100)	29
HB.14.00	Excavation, Footings, and Foundation Layout	Standard Checklist	QA (QA)	12
HB.05.00	Pre-Drywall Frame and MEP	Standard Checklist	QA (QA)	77
HB.04.00	Final Residential Interior	Standard Checklist	QA (QA)	132
MF-338	Multifamily Residential - Periodic Service & Maintenance	Standard Checklist	General (gen)	129
PMO	Maintenance Audit	Equipment Checklist	Maintenance (pmo)	161`

export const FTQ_CHECKLISTS = LIST.split('\n').map((l, i) => {
  const [code, name, type, cat, n] = l.split('\t')
  return { code, name, type, cat, cps: +n, seq: i + 1, active: true, ftq: true }
})

/* Projects each synced checklist is open to. The same 59 projects are ticked on all three; differences listed. */
const BASE_PROJECTS = 'Infina Towers - North Tower (C-IFT-A); Oak Harbor Residences (C-OHR); The Celandine (C-CEL); Prisma Residences (C-PMR); Kai Garden Residences - Sugi (C-KGR-A); The Orabella (C-ORA); The Atherton (C-ATR); Fairlane Residences (C-FLN); Satori Residences - Hacana (C-SAT-A); Cameron Residences (C-CAR); The Crestmont (C-CRE); The Aston Place (C-AST); Sonora Garden Residences - Cadence (C-SON-A); Allegra Garden Place - Amina (C-AGP-A); Alder Residences - Andea (C-ALD-A); The Camden Place (C-TCD); Solmera Coast (B-SLC-A); The Oriana - North Tower (C-ORI-A); The Calinea Tower (A-CAL); The Erin Heights (B-ERI); The Oriana - South Tower (C-ORI-B); Allegra Garden Place - Soraya (C-AGP-B); Sonora Garden Residences - Liran (A-SON-B); Sonora Garden Residences - Stellan (A-SON-C); Alder Residences - Manzuria (C-ALD-B); Alder Residences - Oregon (C-ALD-C); Alder Residences - Sylvan (C-ALD-D); Kai Garden Residences - Icho (C-KGR-B); Kai Garden Residences - Hinoki (C-KGR-C); Fortis Residences - Residential (B-FTR-A); Fortis Residences - Commercial (B-FTR-B); Satori Residences - Lana (C-SAT-B); Satori Residences - Rahu (C-SAT-C); Satori Residences - Yasu (C-SAT-D); Satori Residences - Amani (C-SAT-E); Sage Residences (B-SGR); Mulberry Place Phase 2 - Paisely Building 1 V.1 (B-MLP2-A.1); Moriyama Nature Park (A-MRY); Anissa Heights (A-ANH); The Valeron Tower (A-VAL); Moncello Crest - Blanca (B-MCC-A); One Delta Terraces (A-ODT); Kalea Heights (A-KLH); Solmera Coast - Kartika (B-SLC-B); Solmera Coast - Bumi (B-SLC-C); Solmera Coast - Asri (B-SLC-D); Solmera Coast - Nusa (B-SLC-E); One South Drive (A-OSD); Mirea Residences- Sitara - Rehab (C-MIR); Acacia Road (A-AcaciaRoad); Moncello Crest - Silva (B-MCC-B); Moncello Crest - Ciela (B-MCC-C); Moncello Crest - Restaurant (B-MCC-D); The Redwoods (C-RED); Levina Place (PMO-LEV); Palm Grove Residences (PMO-PGR); Royal Palm Residences (PMO-RPR); Sorrel Residences (PMO-SOR); Verdon Parc (PMO-VRP); Activities (QCA)'.split('; ')
const EXTRA = {
  'NCR-ST': ['Infina Towers - South Tower (C-IFT-B)', 'Centralized Rebar Fabrication - Taguig (CRF)'],
  'DMCI-QMD-T&C-MEPFS-Form-01.1': ['Infina Towers - South Tower (C-IFT-B)', 'Mulberry Place Phase 2 - Paisley Building 1 V.2 (B-MLP2-A.2)', 'Mulberry Place Phase 2 - Shantung Building 2 (B-MLP2-B)'],
  'SAFETY AUDIT': [],
}
export const FTQ_ACCESS = {
  'NCR-ST': { parties: 55, inspectors: 1278 },
  'DMCI-QMD-T&C-MEPFS-Form-01.1': { parties: 54, inspectors: 1258 },
  'SAFETY AUDIT': { parties: 44, inspectors: 1270 },
}
Object.keys(FTQ_ACCESS).forEach(k => { FTQ_ACCESS[k].projects = [...BASE_PROJECTS, ...EXTRA[k]] })

/* Checkpoints: FTQ360 id | parent id | sequence | type | category | 'inactive' | text */
const CPS = {
  'NCR-ST': `3720765||1|Header|||Non-Conformance Report
5176894|5176893|1|Quality|Rebar (rb)||Non-Conformance Finding/s details (Rebar):
5176896|5176895|1|Quality|Formworks (fw)||Non-Conformance Finding/s details (Formworks):
5178829|5178828|1|Dynamic Table Column|||Rebar Description
5178834|5178833|1|Dynamic Table Column|||Type of Formworks
5178840|5178839|1|Dynamic Table Column|||Structure
5176898|5176897|1|Quality|Concrete (cc)||Non-Conformance Finding/s details (Concrete):
5178841|5178839|2|Dynamic Table Column|||Length of Structure
5178835|5178833|2|Dynamic Table Column|||Length of Forms
5178830|5178828|2|Dynamic Table Column|||Rebar Diameter
3720766||2|Data|||Non-Conformance Report No.
3720767||3|Data||inactive|Date:
5178831|5178828|3|Dynamic Table Column|||Length
5178836|5178833|3|Dynamic Table Column|||Width of Forms
5178842|5178839|3|Dynamic Table Column|||Width of Structure
5178846|5178828|3.1|Dynamic Table Column|||Number of Pieces
5178843|5178839|4|Dynamic Table Column|||Height of Structure
5178837|5178833|4|Dynamic Table Column|||Number of pieces
5178832|5178828|4|Dynamic Table Column|||Weight in Kilogram
3720768||4|Data|||Project Name:
3720770||5|Data|||Party / ies Involved: (In-house or Subcontractor)
5178838|5178833|5|Dynamic Table Column|||Total Area in Square Meters
5178844|5178839|5|Dynamic Table Column|||Number of Pieces
5178845|5178839|6|Dynamic Table Column|||Total Volume of Structure
3720771||6|Data|||Name of Entity (Responsible Person):
3749156||7|Data|||Nature of Non-Conformance (Major or Minor):
5176895||8|Dynamic Checkpoint Button|||Non-Conformance (Formworks)
5176893||9|Dynamic Checkpoint Button|||Non-Conformance (Rebar)
5176897||10|Dynamic Checkpoint Button|||Non-Conformance (Concrete)
3720769||11|Data||inactive|Project-In-Charge:
3749157||12|Dynamic Table Button||inactive|Major ( with issues that needs immediate resolutions to continue the next phase of work )
3750629||13|Quality||inactive|Finding/s details: ( Note: Try to group similar non-conformities together per product category and attach objective evidences e.g. records, photographs. etc.)
3750630||14|Data|||Clause/ Sub-clause of Non-conformance: (related to the relevant reference standards , procedures or product standard)
3750631||15|Data||inactive|Issued by:
3750632||16|Data|||Recurring (Yes or No)
6265418||17|Header|||Estimated Rectification Cost
6265419||18|Data|||Initial Material Wastage (PHP)
6265420||19|Data|||Subject for Material Reuse (PHP)
6265421||20|Data|||Material Cost (PHP)
6265422||21|Data|||Duration of Rectification (hours)
6265423||22|Data|||Labor Cost (PHP)
6390063||22.25|Approval|Signatory (10010)||Issued by: (DMCI Structural QC Inspector)
6362347||22.5|Approval|Signatory (10010)||Received by: (Subcontractor)
5178828||23|Dynamic Table Button||inactive|Material Quantification
5178833||24|Dynamic Table Button||inactive|Material Quantification
5178839||25|Dynamic Table Button||inactive|Material Quantification
6262977||26|Approval|||Received by: (DMCI Construction Engineer)
6194226||27|Approval|Signatory (10010)||Received by: (DMCI Construction Manager)
6263834||28|Dynamic Table Button||inactive|Estimated Rectification Cost Table`,
  'DMCI-QMD-T&C-MEPFS-Form-01.1': `4620880||1|Header|||I. REQUIRED DOCUMENT
5420200|5420199|1|Quality|||Additional remarks (items not included in checkpoints - NCR, Design Concerns related, etc.)
4620881||2|Quality|T&C-Document (10010 TCDOC)||a. As-built Drawing
4620883||3|Quality|T&C-Document (10010 TCDOC)||b. Request for Acceptance and Turn-over
4620882||4|Quality|T&C-Document (10010 TCDOC)||c. Approved Manufacturer's product brochure and data with packing list
4620884||5|Quality|T&C-Document (10010 TCDOC)||d. Operation & Maintenance Manual
4620885||6|Quality|T&C-Document (10010 TCDOC)||e. Construction Inspection Checklist / Approved T&C Methodology /T&C Annex
4620886||7|Quality|T&C-Document (10010 TCDOC)||f. Test Report (Factory Test and Internal Test Record)
4620887||8|Quality|T&C-Document (10010 TCDOC)||g. Calibration Certificate (Equipment and Testing Device)
4620888||9|Quality|T&C-Document (10010 TCDOC)||h. References (FCD/Shop Drawing/Contracts/Specifications)
4620889||10|Quality|T&C-Document (10010 TCDOC)||i. Warranty Certificate
4620890||11|Quality|T&C-Document (10010 TCDOC)||j. No pending NCR or Design Concern on D&E and Construction
4620891||12|Header|||II. VISUAL INSPECTION
4620892||13|Quality|T&C-Auxiliary (10014 TCAUX)||1. Location of ground pit and test rod based on the approved drawing
4620893||14|Quality|T&C-Auxiliary (10014 TCAUX)||2. Clean, no presence of water on ground pit and provided with gravel
4620894||15|Quality|T&C-Auxiliary (10014 TCAUX)||3. Correct dimension and complete accessories of ground pit
4620895||16|Quality|T&C-Auxiliary (10014 TCAUX)||4. Aligned and leveled ground pit cover to floor surface
4620896||17|Quality|T&C-Auxiliary (10014 TCAUX)||5. Correct bare copper wire brand, type, and size based on approved specifications with properly supported down conductor.
4620897||18|Quality|T&C-Auxiliary (10014 TCAUX)||6. Proper termination of bare copper wire
4620898||19|Quality|T&C-Auxiliary (10014 TCAUX)||7. Correct number of down conductor
4620899||20|Quality|T&C-Auxiliary (10014 TCAUX)||8. Down conductor properly installed and welded (exothermic)
4620900||21|Quality|T&C-Auxiliary (10014 TCAUX)||9. Correct rod/mast material type and size installed
4620901||22|Quality|T&C-Auxiliary (10014 TCAUX)||10. Rigid mounting bracket of mast based on the approved drawing details
4620902||23|Quality|T&C-Auxiliary (10014 TCAUX)||11. Supports for mast properly installed, with correct size and provided with excess threads.
4620903||24|Quality|T&C-Auxiliary (10014 TCAUX)||12. Accessible mast based on approved drawing reference.
4620904||25|Quality|T&C-Auxiliary (10014 TCAUX)||13. Installed lightning arrester has approved factory test set strike count
4620905||26|Quality|T&C-Auxiliary (10014 TCAUX)||14. Strategic location of strike counter as per approved drawing
4620906||27|Quality|T&C-Auxiliary (10014 TCAUX)||15. No physical damage nor corrosion on lightning arrester assembly
5420198||27.5|Quality|||16. Ground pit cover and handle as per approved drawing and proper installation and operable
4620907||28|Quality|T&C-Auxiliary (10014 TCAUX)||17. Lightning arrester assembly brand and type as per approved specifications
4620908||29|Header|||III. FUNCTIONALITY TEST
4620909||30|Quality|T&C-Auxiliary (10014 TCAUX)||1. Continuity test
4620910||31|Quality|T&C-Auxiliary (10014 TCAUX)||2. Earth resistance test
4620911||32|Quality|T&C-Auxiliary (10014 TCAUX)||3. Earth voltage test
5420199||34|Dynamic Checkpoint Button|T&C-Auxiliary (10014 TCAUX)||Remarks`,
  'SAFETY AUDIT': `3563910|3563277|1|Header|||Tools and portable power audit
3563914|3563282|1|Header|||Fall Protection
3563920|3563365|1|Quality Deficiency|||Safety Issue:
3563924|3563290|1|Inspector Instructions|||Use this section when there are safety plans for special hazards. This part is a record that conformance to the special hazard plan has been audited.
3563933|3563288|1|Header|||Welding and Cutting
3563918|3563291|1|Inspector Instructions|||Enter brief description below and set item to open. Press external link icon to complete safety violation form with details.
3563931|3563289|1|Header|||Hazardous Energy
3563941|3563287|1|Header|||Excavation
3563946|3563286|1|Header|||Heavy Equipment
3563961|3563284|1|Header|||Arial Lift
3563959|3563285|1|Header|||Hoist and Crane
3563974|3563283|1|Header|||Scaffolding
3563960|3563285|2|Safety|||Hoist/Crane Equipment inspected today and recorded (picture)
3563962|3563284|2|Safety|||Arial lift equipped with guard rails (picture)
3563963|3563283|2|Safety|||Scaffolding fully planked with approve planks
3563947|3563286|2|Safety|||Equipment inspected today and recorded (picture)
3563942|3563287|2|Safety|||Shoring adequate
3563932|3563289|2|Safety|||All hazardous energy hazards are locked out and tagged (picture)
3563919|3563291|2|Safety|||Safety violation:
3563934|3563288|2|Safety|||Only safety certified personnel are welding or cutting
3563925|3563290|2|Header|||Special Hazard Plan Compliance
3563915|3563282|2|Safety|||Guardrails in place when necessary
3563911|3563277|2|Safety|||No unsafe use of tools or equipment observed
3563256||2|Header|||Housekeeping and General
3563257||3|Safety|||Walking paths are clear of materials and debris
3563912|3563277|3|Safety|||Tools are in good condition with guards in place
3563926|3563290|3|Data|||Hazard Plan Audited:
3563921|3563289|3|Safety|||Lockout/tagout procedures in place
3563935|3563288|3|Safety|||PPE shields, googles, gloves in use as required (picture)
3563943|3563287|3|Safety|||Ladders available
3563948|3563286|3|Safety|||Only safety certified personnel operate equipment
3563954|3563285|3|Safety|||Protected swing radius
3563964|3563283|3|Safety|||Scaffolding tied to structure and plumb
3563951|3563284|3|Safety|||Personnel in aerial lift are using adequate fall protection
3563969|3563282|3|Safety|||Harnesses with double lock snaps in use when necessary (picture)
3563970|3563282|4|Safety|||Openings and holes marked as necessary (picture)
3563952|3563284|4|Safety|||Personnel operating aerial lifts are trained or certified (picture)
3563965|3563283|4|Safety|||Scaffolding base plates provide secure support
3563955|3563285|4|Safety|||Standardized hand signals used
3563949|3563286|4|Safety|||No unsafe equipment operation observed
3563944|3563287|4|Header|||----------
3563936|3563288|4|Safety|||Adequate ventilation is in place
3563922|3563289|4|Safety|||Compliance with hazardous energy plan when plan exisist
3563913|3563277|4|Safety|||Portable power generators have adequate ventelation
3563916|3563290|4|Safety|||Observed compliance with hazard plan (attach checklist or image of checklist if one exists)
3563258||4|Safety|||Jobsite safety board is in place with emergency and MSDS information (picture)
3563259||5|Safety|||MSDS sheets available for hazardous materials onsite
3563917|3563290|5|Header|||----------
3563923|3563289|5|Header|||----------
3563937|3563288|5|Safety|||Gas cylinders secured vertically with caps in place (picture)
3563950|3563286|5|Safety|||Equipment secured during servicing, loading, or unloading
3563956|3563285|5|Safety|||Rigging inspected by competent person before each lift
3563966|3563283|5|Safety|||Scaffolding bracing and rails in place
3563953|3563284|5|Header|||----------
3563971|3563282|5|Header|||----------
3563972|3563277|5|Safety|||Electrical chords have ground and are in good condition
3563973|3563277|6|Header|||----------
3563967|3563283|6|Safety|||Scaffolding inspected today before use (picture)
3563938|3563288|6|Safety|||Gas lines in good condition
3563939|3563286|6|Quality|||Equipment guards are in place when needed
3563945|3563285|6|Header|||----------
3563260||6|Safety|||Combustible materials stored properly when on the jobsite
3563261||7|Safety|||Ladders in good condition, secure, used properly when on the jobsite
3563940|3563286|7|Header|||----------
3563927|3563288|7|Safety|||Grounded frames of welding and cutting machines
3563968|3563283|7|Safety|||Fall protection in place
3563957|3563283|8|Safety|||Protection from falling objects in place
3563928|3563288|8|Safety|||Screens in place as required
3563262||8|Safety|||No hazards from protruding rebar, nails, or sharp objects
3563263||9|Safety|||Fire extinguisher available (picture)
3563929|3563288|9|Safety|||Fire extinguisher easily accessible
3563958|3563283|9|Header|||----------
3563930|3563288|10|Header|||----------
3563264||10|Safety|||No smoking on jobsite
3563265||11|Safety|||Stairways secure and have handrails when present.
3563266||12|Safety|||Heavy lifting aids available when appropriate.
3563267||13|Header|||Personal Protective Equipment
3563268||14|Safety|||Eye and face protection in place for all personnel
3563269||15|Safety|||Head protection in place for al personnel
3563270||16|Safety|||Hearing protection in place when noise is a hazard (picture)
3563271||17|Safety|||Gloves in use where hand laceration hazards exist
3563272||18|Safety|||Foot protection is place
3563273||19|Safety|||Clothing protection is adequate
3563274||20|Safety|||PPE in sanitary condition (picture of typical)
3563275||21|Safety|||Respiratory protection in place when necessary
3563276||22|Header|||Tools, and portable power
3563277||23|Dynamic Checkpoint Button|||Tools, and portable power audit
3563278||24|Safety|||No unsafe use of tools or equipment observed
3563279||25|Safety|||Tools are in good condition and guards in place.
3563280||26|Safety|||Portable power generators have adequate ventelation
3563281||27|Safety|||Electrical chords have ground and are in good condition
3563282||28|Dynamic Checkpoint Button|||Fall Protection Audit
3563283||29|Dynamic Checkpoint Button|||Scaffolding Audit
3563284||30|Dynamic Checkpoint Button|||Arial Lift Audit
3563285||31|Dynamic Checkpoint Button|||Hoist and Crane Audit
3563286||32|Dynamic Checkpoint Button|||Heavy Equipment and Vehicle Audit
3563287||33|Dynamic Checkpoint Button|||Excavation Audit
3563288||34|Dynamic Checkpoint Button|||Welding and Cutting Audit
3563289||35|Dynamic Checkpoint Button|||Hazardous Energy Audit
3563290||36|Dynamic Checkpoint Button|||Audit Compliance with Special Hazard Plan (asbestos, toxic substances, underground operations)
3563291||37|Dynamic Checkpoint Button|||Enter Safety Violaton
3563365||38|Dynamic Checkpoint Button|||Additional Safety Issue`,
}

/** Synced checkpoints of a checklist, ordered like FTQ360 (by sequence, children under their button), or null. */
export function ftqCheckpointsOf(code) {
  if (!CPS[code]) return null
  const rows = CPS[code].split('\n').map(l => {
    const [id, parent, seq, type, cat, inactive, ...t] = l.split('|')
    return {
      id: +id, parent: parent ? +parent : null, seq: +seq, type, cat: cat || null, active: inactive !== 'inactive',
      text: t.join('|'), code: `#${id}`, hint: '', options: '', copyMode: 'All data', ftq: true,
      mand: { checkpoint: 0, attachment: 0, observation: 0, communication: 0, reason: 0, correction: 0 },
    }
  })
  const top = rows.filter(r => !r.parent).sort((a, b) => a.seq - b.seq)
  return top.flatMap(r => [r, ...rows.filter(k => k.parent === r.id).sort((a, b) => a.seq - b.seq)])
}
export const FTQ_SYNCED_CHECKPOINTS = Object.keys(CPS)
