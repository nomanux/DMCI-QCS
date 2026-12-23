# FTQ360 → QCS data mapping

This file records what the live FTQ360 account (DMCI) shows on each screen, and where each field lives in the QCS demo database (`schema.sql`).
It also lists how the tables relate to each other and where one screen hands off to another (the "connection points").

- **How this was collected:** FTQ360 was reviewed read-only on 22 Dec 2026. Nothing was saved or changed there.
- **What was left out:** user-detail pages were skipped. No real names, emails or other personal data were copied. All people and companies in `seed.sql` are invented.
- **Notation:** `table.column` refers to `schema.sql`. ⚠ marks a gap or a decision still needed. 🆕 marks something QCS adds that FTQ360 doesn't have.

---

## 1. The big picture

```
Division ─┬─ Project ─┬─ Phase ──(uses)── ITP Template ── Plan Items ──(each names a)── Checklist
          │           ├─ Location (per project, optionally per phase)
          │           ├─ Equipment
          │           └─ Project ITP lines ──(fulfilled by)── Inspections
          │
Checklist ── Checkpoints (typed: Quality, Data, Approval, Header, Dynamic …)
Inspection ── Inspection checkpoints ──(OPN/FIXED)── Deficiencies
                                    ├─(Approval type)── Sign-offs → Pending Approvals
                                    ├─ Attachments (photo, file, signature, clipboard, GPS)
                                    └─ Messages
Access lists (many-to-many): Project × Checklist × Responsible Party × Inspector
```

FTQ360 works the same way at every level. **Setup tables** (System Admin) define templates and who can access what. A **project ITP** says which inspections must happen. An **inspection** is a copy of a checklist that someone fills in. Each **deficiency** is a checkpoint answered OPN or FIXED.

---

## 1b. Project setup flow (System Admin → Project Setup)

Reviewed on Sage Residences (B-SGR). Add forms were opened and cancelled; nothing was saved.

| Step | What you do in FTQ360 | Form fields | Auto behaviour | QCS |
|---|---|---|---|---|
| 1. Add project | Projects → **Add New** | Division, Title, Code | The code is pre-filled with the next number (e.g. `1023`). The Title box takes **one project per line, up to 20**, for bulk creation. | `projects` |
| 2. Fill in project details | Select the row; edit in the right panel | Active, Name, Code, Division, "Activate access for automated Print Outs", Email, Plan. **Additional Details:** Sequence, Project Information, Private Notes, Location, Project Address, Government Authority, Application No., Permit No., File No., Plan No., Plan Version No., Project No., Project Type, Client Resp. Party, Client Company / Contact Name / Email / Phone, Engineer, Architect, User Fields 1–5, Project Manager / Superintendent / Quality Manager (pick a user or type a name), Office Address | Edits save straight from the panel (no Save button) | `projects.*` |
| 3. Give access | Projects Access → Checklists / Resp. Parties / Inspectors ("Some (166 of 168)") | pick lists | | `project_checklists`, `project_parties`, `user_projects` |
| 4. Add phases | **Go to Phases** → Add New | Title (one per line, up to 20), Code | Code pre-filled as `<project>-<n>` | `project_phases` |
| 5. Link the ITP template | Select the phase → **Plan** (e.g. "Architectural QC Inspection Checklists (P-3)"); Additional Details: Sequence, Email, Notes; its own access lists | | The phase's ITP list follows the plan | `project_phases.plan_code` |
| 6. Add locations | Phase → Go to **Locations** → Add New | Name, Code, Phase ("All Phase" or one phase), References | Codes run `SGR-1, SGR-2 …` per project | `project_locations` |
| 7. Add equipment | Phase → Go to **Equipment** → Add New | Title (one per line, **up to 100**), Code | Code `<phase code>-<n>` (e.g. `SGR-5-1`). The list shows Name, Code, Phase, Location. Add form opens by itself when the list is empty. | `project_equipment` (+ `location_id`) |
| 8. ITPs | Phase → Go to **ITPs** → Add New | ITPs to create (count), Code (`SGR-5-81`), Checklist | Detail panel: Active, Code, Checklist, Notes, Num. of Inspections, Phase, Location, Responsible Party, Equipment, Inspector, Insp. Affiliation, Insp. Type; **Additional Details:** GPS Location, Sequence, **Predecessor ITP**, Start Date, Due Date, Location/Ref# | `project_itps` |
| — | Row menu (•••) | Duplicate, Deactivate, Delete | "Active" never removes access to past inspections | `active` flags |

**Codes and naming as used by DMCI:**
- **Projects:** `<letter>-<site>-<tower>`, e.g. A-KLH, B-SGR, C-ALD-A, B-MLP2-A.1. The letter prefix is probably the construction area/group. ⚠ Confirm with DMCI.
- **Phases:** discipline streams, not building stages. Sage Residences has Structural QC Inspection, Testing & Commissioning CAS, Architectural QC Inspection, MEPFS Inspection, Testing & Commissioning MEPFS, Safety Inspection and Best Managed Project Audit (9 in total, 7 active).
- **Locations:** levels of the tower, e.g. Foundation, Underground and Exposed Tanks, Basement Parking Level 8…1, Ground Floor Amenities, then Typical Residential Floors 2nd–40th+. They apply to all phases.
- **ITPs:** in the live data, each phase has about **one ITP per allowed checklist**. Every filter is left as "(All)", Qty is 1 and there are no dates. For example, Sage Residences / Architectural has 85 ITPs, one per architectural checklist. So in practice DMCI uses ITPs as *"which checklists this phase may use"*, not as a dated schedule. Only some projects fill in dates (seen on the ITP Timeline).

**In the QCS app:** System Admin → Project Setup follows this flow: Projects → Go to Phases → Locations / Equipment / ITPs. It has a detail panel per row, bulk Add New (one name per line), auto codes, Active toggles and Duplicate / Deactivate / Delete. The data comes from `src/setup.js`, which `database/build.mjs` also uses, so the screen and the demo database show the same codes.

**Hierarchy, as FTQ360 actually stores it:** Project → Phase → (Locations are per project; Equipment and ITPs are per phase).

---

## 2. Screen by screen

### 2.1 System Admin → Project Setup (`/NewSettings/CommunitySetup`)
| FTQ360 field | QCS column | Notes |
|---|---|---|
| Project Name | `projects.name` | |
| Code (e.g. C-ALD-A) | `projects.code` | FTQ360 uses one project per building or tower. The prototype groups towers under one project and puts the tower in the location. ⚠ Decide which way to go before migration (see §6). |
| Division (Construction, QMD) | `projects.division` → `divisions.name` | |
| Active | `projects.active` | |
| Email | `projects.email` | Automated Print Outs are sent here |
| Activate access for automated Print Outs | `projects.printouts_enabled` | |
| Plan | `projects.plan_code` → `itp_plans` | Project-level ITP template |
| Phases (count column) | count of `project_phases` | |
| Access to Checklists (166/168) | `project_checklists` | many-to-many |
| Access to Resp. Parties (3/60) | `project_parties` | many-to-many |
| Access to Inspectors (8/1296) | `user_projects` | many-to-many |
| References | `reference_docs` (owner_type = 'project') | |
| "Go to" menu | Phases, Locations, Equipment and ITPs, each filtered by project | |

### 2.2 Project → Phases
| FTQ360 | QCS |
|---|---|
| Name, Code (ALD-A-2 …) | `project_phases.name`, `.code` |
| Plan (e.g. "Architectural QC Inspection Checklists (P-3)") | `project_phases.plan_code` → `itp_plans.code` |
| Access lists, Go to Locations / Equipment / ITPs | same pattern as projects |

### 2.3 Project → Locations
| FTQ360 | QCS |
|---|---|
| Name (Foundation, Tanks, Basements, Amenity, Ground, 2F…18F, PH, Roof Deck) | `project_locations.name` (split into `building` and `level`) |
| Code | `project_locations.code` |
| Phase ("(All)") | `project_locations.phase_seq` (NULL = all phases) |
| Order | `project_locations.seq` |

Locations are used in three places: the inspection header, each checkpoint (where the deficiency is) and the ITP line.
→ `inspections.location_id`, `inspection_checkpoints.location_id`, `project_itps.location_id`.

### 2.4 Phase → Equipment
Reached from a phase ("Go to Equipment"). Columns: Equipment Name, Code, Phase, Location. Sage Residences / Architectural has none; equipment is used by the T&C phases. FTQ360's own glossary describes equipment as a capital asset that stays on one project. A movable item is an *Asset*, which is a different thing.
→ `project_equipment` (`phase_seq`, `location_id`), used by `project_itps.equipment_id` and `inspections.equipment_id`.

### 2.5 System Tables → ITP Template Setup (`/NewSettings/PlanSetup`)
| FTQ360 | QCS |
|---|---|
| Template: Name, Code (P-1, P-3 … P-12, Structural-QC), Description | `itp_plans` (P-9 … P-12 are test templates in FTQ360, left out of QCS) |
| Plan item: Code | `itp_plan_items.code` |
| Checklist | `itp_plan_items.checklist_code` |
| Num. of Inspections (Qty) | `itp_plan_items.qty` |
| Responsible Party | `itp_plan_items.responsible_party_code` |
| Insp. Affiliation | `itp_plan_items.insp_affiliation` |
| Insp. Type | `itp_plan_items.insp_type` (values come from Custom Terms, §2.13) |
| Notes, Active | `itp_plan_items.notes` |

### 2.6 Project ITP → ITP List / ITP Progress / ITP Timeline (`/Checklists/ItpList`, `ItpProgressDetailed`, `ItpScheduler`)
| FTQ360 column | QCS |
|---|---|
| ITP Code (e.g. B-ORI-B-10) | `project_itps.itp_code` |
| % Done | `v_itp_progress.pct_done`, computed as finished inspections ÷ `qty` |
| Start, Due | `project_itps.start_on`, `.due_on` |
| Checklist | `project_itps.checklist_code` |
| Project, Phase | `project_itps.project_code`, `.phase_seq` |
| Location, Equipment | `project_itps.location_id`, `.equipment_id` |
| Affiliation, Resp. Party, Inspector | `.affiliation`, `.responsible_party_code`, `.inspector_id` |
| Qty, Notes | `.qty`, `.notes` |
| Timeline "Assign…" | updates `project_itps.inspector_id` and the dates |
| Timeline filter "Not Started + Partial" | `v_itp_progress` where `pct_done < 100` |
| Additional Details: Sequence, Predecessor ITP, GPS Location, Location/Ref#, Insp. Type | `project_itps.seq`, `.predecessor_itp_code`, `.gps_location`, `.location_ref`, `.insp_type` |
| "(All …)" in any filter | NULL in that column |

### 2.7 System Admin → Checklist Setup (`/NewSettings/ChecklistSetup`)
| FTQ360 | QCS |
|---|---|
| Name, Code | `checklists.name`, `.code` |
| Checkpoints (count) | `checklists.checkpoint_count` (or count of `checkpoint_templates`) |
| Type (Standard Checklist, Building Block, Corrective Action, Equipment Checklist) | `checklists.checklist_type` |
| Category | `checklists.category_code` → `categories` |
| Active | `checklists.active` |
| Access to Projects / Resp. Parties / Inspectors | `project_checklists`, `checklist_parties`, `checklist_users` |
| References | `reference_docs` (owner_type = 'checklist') |
| Additional Details: Version, Author, Effective Date, Approved By | `checklists.version`, `.author`, `.effective_date`, `.approved_by` |
| Additional Details: Sequence, User Fields 1–5 | ⚠ not modelled. Add them if DMCI actually uses them. |
| 🆕 Workflow type (Sequential / With prerequisites …) | `checklists.workflow_type`, from the BRD |

**Checklist setup flow** (reviewed on DMCI's "Safety Audit (Jobsite Audit)", 102 checkpoints; forms opened and cancelled):
- **Add New:** Title (one per line, **up to 100**), Code (auto, e.g. `CT255`), Type, Category. The ▾ menu has **Browse Library**, to start from an existing template.
- **Types:** Standard Checklist, Building Block, Corrective Action, Equipment Checklist (`checklists.checklist_type`).
- **List:** Checklist Name, Code, Checkpoints, Type, Category. Grouping is by sequence.
- **Checkpoints column:** the cell has two separate controls.
  - **👁 eye icon:** opens a quick-preview popover beside the row. It doesn't change any data.
  - **"N Checkpoints" link:** opens the checkpoint list (`#clid=<id>`).
- **Preview popover:**
  - It shows the checklist title and code, then the checkpoints in order. Headers are bold. Dynamic buttons are grey pills, with their child checkpoints greyed out underneath (the category is added to the end of each child's text). Answerable checkpoints show 4 small empty answer boxes and a camera icon; data checkpoints show only the camera.
  - It lists the first 20 checkpoints ("First 20 of N checkpoints shown. Show all.."). **Show all..** expands the list with a scroll bar, **Show less..** collapses it, and the choice is remembered for the next preview.
  - Clicking elsewhere closes it.
  - The same eye appears next to the title on the checkpoint list.
- **Panel:** Go to Checkpoints, row menu, Active, Title, Code, Type, Category, Checklists Access (Projects / Resp. Parties / Inspectors), References, Additional Details.
- **Access links ("Some (63 of 123)"):** each opens a filter list with a search box, a select-all checkbox, "N selected", and Cancel / Continue.
  - **Projects > Phases filter:** each project expands to its phases, and access is given per phase. A project with only some phases ticked shows "–". The count shows how many projects have at least one phase ticked. → `project_checklists` (per project in the demo DB; ⚠ FTQ360 stores it per phase).
  - **Resp. Parties filter:** a flat list showing each party's name (code) and org type. → `checklist_parties`
  - **Inspectors filter:** a flat list of users (not opened, because it lists real people). → `checklist_users`
  - Project Setup has the same filters for its Checklists, Resp. Parties and Inspectors.

**In the QCS app:** System Admin → Checklist Setup follows this flow (Checklists → Checkpoints).
- It has the same panels, Add New in bulk, Browse Library and Add from Checklist.
- Dynamic buttons expand to show their child checkpoints.
- **Preview** shows the checklist the way an inspector sees it.
- QCS additions from the BRD (workflow type, segment lock, prerequisites, versions) are kept in their own "new in QCS" sections.
- The data comes from `src/checklistSetup.js`, which also fills `checkpoint_templates` in the demo database.

**Synced sample (22 Dec 2026):** `src/ftq360Sync.js` and the `ftq_*` tables in the demo DB hold real DMCI data. Checklist Setup lists these real FTQ360 checklists, and the sample inspections use 13 of them (e.g. QMD-3111220 uses QC-CW-005.7 Pre-waterproofing).
- **What's included:** all 165 active checklists (3 test/demo ones left out), with their real type, category and checkpoint count.
- **Synced in full:** the checkpoints and access of 3 checklists: NCR-ST, the Lightning Arrester T&C form and SAFETY AUDIT.
- **What came from FTQ360:** the projects each checklist is open to. For responsible parties and inspectors, only the counts were taken, because their names are people's names.
- **Read-only endpoints it came from:** `Checklist_GetList`, `Checkpoint_GetList?checklistId=`, `Checklist_GetCommunityFilter`, `…VendorFilterStats`, `…InspectorFilterStats`, `Trade_GetList` and `Checkpoint_GetTypeDict`.
- **New things the real data shows:**
  - a **Dynamic Table Button** whose children are **Dynamic Table Column** rows (the NCR material quantity table)
  - decimal sequences (22.25, 22.5) used to insert rows
  - inactive checkpoints kept in place
  - a category per checkpoint (e.g. T&C-Document, T&C-Auxiliary, Signatory)
- **Full volume in FTQ360:** 310 checklists (168 active) and 17,069 checkpoints on the active ones.

### 2.8 Checklist → Checkpoints
| FTQ360 | QCS |
|---|---|
| Text, Code | `checkpoint_templates.text`, `.code` |
| Type | `checkpoint_templates.type_code` → `checkpoint_types` |
| Category ("(Same as Checklist)" or its own, e.g. Signatory) | `checkpoint_templates.category_code` (NULL = same as checklist) |
| Child checkpoints of a *Dynamic Checkpoint Button* | `checkpoint_templates.parent_id` |
| Behavior: Visibility Formula, Edit Access Formula | `.visibility_formula`, `.edit_formula` |
| Behavior: Copy mode (All data / All except attachments / Nothing) | `.copy_mode` |
| Note Options: Default Note, Options list, options as buttons | `.note_options` ('\|' separated) |
| Mandatory: Checkpoint / Attachment / Observation / Communication / Reason / Correction | `.mandatory`, `.mand_attachment`, `.mand_observation`, `.mand_communication`, `.mand_reason`, `.mand_correction` |
| JR / JC (Job Ready vs Job Complete) | `.job_ready` |
| References | `reference_docs` (owner_type = 'checkpoint') |
| Dynamic button Behavior: Group with adjacent buttons, Use Once; Copy mode All data / Remove dynamically created items | `.group_adjacent`, `.use_once`, `.copy_mode` |
| Note Options: Auto options as Buttons | `.auto_buttons` |
| Key Metrics (per checkpoint; "No Key Metrics are active" when none for the category) | `key_metrics` by category |
| Add New ▾ → **Add from Checklist** (copy checkpoints from another template) | inserts copies into `checkpoint_templates` |
| Child codes `CT146-28-1 …`; "+ Add dynamic Checkpoints" row under an expanded button | `parent_id` + code suffix |

**Checkpoint types** (`checkpoint_types`, 23 rows), grouped by how they behave:

| kind | FTQ360 types | Buttons shown | Creates deficiency? |
|---|---|---|---|
| status | Quality, Quality Deficiency, Quality Hotspot | FTQ / FIXED / OPN / NA | yes |
| status | Safety, Safety Hotspot, Safety Violation | SAFE / FAILED / OPEN / NA | yes |
| approval | Approval | Approved / Corrected / Open / NA + approver + R4R | no, goes to Pending Approvals |
| data | Data, Half-width Data, Equipment | text, number or option buttons | no |
| layout | Header, Safety Header, Inspector Instructions | none | no |
| media | Image | none | no |
| score | Score-Budget, -Cleanliness, -Productivity, -Project Management, -Quality, -Safety, -Schedule, -Teamwork | 1–5 stars | no |
| dynamic | Dynamic Checkpoint Button | adds its child checkpoints when pressed | no |

### 2.9 Inspection screen (`/Inspection#dcid=…`)
The NCR inspection reviewed (Non-Conformance Report) showed every type in use:
- **Header:** the form title.
- **Data:** report no., project, parties involved (In-house / Subcontractor buttons), Major / Minor.
- **Dynamic buttons:** *Non-Conformance (Formworks / Rebar / Concrete)*, each adding a Quality child with its own category.
- **Half-width Data:** cost fields in PHP.
- **Approval:** four sign-off checkpoints with an approver, observation notes and Ready for review.

| FTQ360 | QCS |
|---|---|
| Header: Project, Phase, ITP, Location, Location/Ref#, Resp. Party | `inspections.project_code`, `.phase`, `.itp_code`, `.location_id`, `.location_ref`, `.responsible_party_code` |
| Status + Override box | `inspections.status` (→ `status_ref`), `.status_override` |
| Due Date, Notes | `inspections.due_date`, `.notes` |
| Created by / date | `inspections.inspector_id`, `.inspection_date` |
| Corrective Actions → Add New | `corrective_actions` |
| Checkpoint status FTQ / FIXED / OPN / NA | `inspection_checkpoints.status` |
| Data answer | `inspection_checkpoints.data_value` |
| Score stars | `inspection_checkpoints.score` |
| Observations, Reason, Corrective Action Notes, Corr. | `.observations`, `.reason_id`, `.corrective_notes`, `.correction_code` |
| Ready for review, Resp. Party, Location, Due Date, Risk Factor | `.ready_for_review`, `.responsible_party_code`, `.location_id`, `.due_date`, `.risk_factor` |
| ☰ Attach Files / Signature / from Clipboard / GPS Position | `attachments` (kind = file, signature, clipboard, gps); camera → kind = photo |
| ☰ Send a Message | `checkpoint_messages` |
| ☰ Duplicate Checkpoint | a new `inspection_checkpoints` row with the same `template_id` |
| Approval checkpoint: Approved / Corrected / Open / NA + approver | `signoffs` (`signed_at` NULL = pending) |
| Footer: Delete, Email, Get PDF | Delete → `inspections.archived`; PDF → `print_out_runs` |
| Activity Log link | `activity_log` |

### 2.10 Inspections list (`/Inspections`, `/Inspections/Archive`)
Columns: Insp. ID, Last Activity, Insp. Date, Status, Chklst., Insp. Notes, Resp. Party, User, Proj., Phase, Loc, Equip., Location/Ref#, First Insp., Last Insp.
→ `inspections` joined with `checklists`, `responsible_parties`, `users`, `project_locations` and `project_equipment`. Archive = `archived = 1`. Last Activity = latest `activity_log` row for the inspection.

### 2.11 Deficiencies (`/Deficiencies`, Archive, Open Item and Aging dashboards)
Columns: Insp. ID, Def. ID, Created, Due, Fixed, Status, R4R, Chklst., Chkpt., Notes, Resp. Party, User, Proj., Phase, Loc, Approver.
→ `deficiencies` (or `v_open_deficiencies`). Aging = today − `created_on` for rows still OPN.
⚠ In FTQ360 a deficiency **is** an inspection checkpoint answered OPN or FIXED; it isn't stored separately. The demo keeps a separate `deficiencies` table because the prototype lists them that way. In the real build, make it a view over `inspection_checkpoints`, or keep it in sync with a trigger.

### 2.12 Pending Approvals (`/Approvals`, `PendingApprovalsDashboard`)
Columns: Insp. ID, Def. ID, Approver, Chkpt., Notes, Proj., Phase, Loc, Chklst., Created.
→ `v_pending_approvals` (each Approval-type checkpoint with no sign-off yet).

### 2.13 System Tables
| Screen | QCS table | What was seen |
|---|---|---|
| Category Setup (`TradeSetup`) | `categories` | Name, Code, Type (Quality/Safety), Notes. About 130 categories, including Signatory (10010) and QC Approver Signatory (10011). |
| Reason Classifications (`ReasonSetup`) | `reason_classifications` (`code`, `category_code`) | 4 active, all with Category "(All)": no observation notes/photos, no rectification cost, balance attached signature, no selected approver. These are *approval rejection* reasons, not root causes. |
| Correction Classifications (`CorrectionSetup`) | `correction_classifications` (`category_code`, `seq`) | Name, Code (1.01 …), Category, grouped by sequence |
| Key Metrics (`KeyMetricSetup`) | `key_metrics` | 5 rows: Name, Code, #, Category, Notes, Def. Val. |
| Custom Terms (`Preferences`) | `custom_terms` | 70 terms: Term, Plural, Abbreviation, FTQ360 Default, Usage. DMCI uses it to rename the **inspector types** (Inspector (Gen) → "Construction-CQC Inspector", Third Party → "QMD-T&C Engineer" …), "Responsible Party" (default Subcontractor) and "FIXED" (default QC). |
| Activate Print Outs (`ReportRunnerSetup`) | `print_out_subscriptions` | |
| Recent Attachments (`Attachments`) | `attachments` | Preview, Notes, Filename, Size, Date, Insp. ID, Chkpt. ID, Project, Phase, Location, Checklist, Resp. Party, Inspector. Every attachment ties back to a checkpoint. |
| Activity Log (`ActivityLog`) | `activity_log` | Date, User, Entity, Details |

### 2.14 Responsible Party Setup (`/NewSettings/VendorSetup`)
| FTQ360 | QCS |
|---|---|
| Active, Name, Code, Notes, Email | `responsible_parties.*` |
| Org Type (Subcontractor, Company Department, Company Work Crew, General Contractor, Architect, Engineer, Supplier, Responsible Person) | `responsible_parties.org_type` |
| Category | `.category_code` |
| Print Outs sent | `.printouts_enabled` and `print_out_subscriptions` |
| Access to Projects / Checklists | `project_parties`, `checklist_parties` |

### 2.15 User Setup (list only; detail pages were not opened)
Columns: Username, Name, Email, Proj. Access, Inspector, Paid License.
→ `users.username`, `.full_name`, `.email`, `user_projects`, `.is_inspector`, `.paid_license`. Per Custom Terms, users also carry an **Affiliation** (a responsible party) → `users.affiliation_party_code` and an inspector type → `users.inspector_type`.
🆕 `users.role` (the BRD's six roles) and `legacy_usernames` (FTQ360 often has one login per project for the same person).

### 2.16 Print Outs (`/Reports`, `/Reports/History`)
- The catalog has about 40 report codes (FTQ-406…, 407…, 439, 462…). Each has a name, a description and a type.
- The prefix in each name gives its schedule and grouping, e.g. DC = daily by project, WA = weekly, OL = on demand.
- Reports ending in **x** are the automated email versions.
- History was empty for this account.

→ `print_outs` (code, name, schedule, grouped_by), `print_out_subscriptions` and `print_out_runs`.

### 2.17 Sync Control Panel (`/Checklists/OfflineList`)
Checklists and ITP items sync to the device at login, and inspections sync back on their own. Nothing here needs its own table. 🆕 The QCS offline queue lives on the device; the server only needs `inspections.status` plus an updated-at timestamp (⚠ add `updated_at` to transactional tables in the real build).

### 2.18 Dashboards
All tiles are aggregates over `inspections`, `inspection_checkpoints` and `deficiencies`. The dimensions are Project, Phase, Location, Status, Inspection RP/User, Deficiency RP/User, Deficiency Inspector, Inspection Category, Checklist, Category of Deficiency and Priority (= `risk_factor`). The filters are category type (Quality/Safety), project and period. No extra tables are needed; `key_metrics` holds the targets.

### 2.19 Account Management (`/Settings/AccountSetup`)
License 110, Paid 99, Free 1,197, Storage 858.93 GB.
- Licences map to `users.paid_license`.
- Storage is the sum of `attachments.size_kb`, which matters for the migration plan.

---

## 3. Relations (cardinality)

| From | To | Cardinality | Through |
|---|---|---|---|
| divisions | projects | 1 : N | `projects.division` |
| projects | project_phases | 1 : N | `project_phases.project_code` |
| itp_plans | project_phases | 1 : N | `project_phases.plan_code` |
| itp_plans | itp_plan_items | 1 : N | `itp_plan_items.plan_code` |
| checklists | itp_plan_items | 1 : N | `itp_plan_items.checklist_code` |
| projects | project_locations / project_equipment | 1 : N | `project_code` (+ optional `phase_seq`) |
| project_phases | project_itps | 1 : N | `(project_code, phase_seq)` |
| itp_plan_items | project_itps | 1 : N | `plan_item_id`, the template line the ITP was generated from |
| project_itps | inspections | 1 : N (up to `qty`) | `inspections.itp_code` |
| categories | checklists / checkpoint_templates / responsible_parties / reasons / corrections / key_metrics | 1 : N | `category_code` |
| checklists | checkpoint_templates | 1 : N | `checklist_code` |
| checkpoint_types | checkpoint_templates | 1 : N | `type_code` |
| checkpoint_templates | checkpoint_templates | 1 : N (dynamic parent → children) | `parent_id` |
| checklists | inspections | 1 : N | `inspections.checklist_code` (+ `checklist_version` frozen at creation) |
| inspection_requests | inspections | 1 : N | `irf_no` 🆕 |
| inspections | inspection_checkpoints | 1 : N | `inspection_id` |
| checkpoint_templates | inspection_checkpoints | 1 : N | `template_id` |
| inspection_checkpoints | deficiencies | 1 : 0..1 | OPN/FIXED answer = deficiency |
| inspections | signoffs | 1 : N | Approval-type checkpoints |
| inspections | attachments / checkpoint_messages / corrective_actions | 1 : N | `inspection_id` (+ `checkpoint_id`) |
| reason_classifications / correction_classifications | inspection_checkpoints, deficiencies | 1 : N | `reason_id`, `correction_code` |
| responsible_parties | users | 1 : N | `users.affiliation_party_code` |
| projects ↔ checklists | | M : N | `project_checklists` |
| projects ↔ responsible_parties | | M : N | `project_parties` |
| projects ↔ users | | M : N | `user_projects` |
| checklists ↔ responsible_parties | | M : N | `checklist_parties` |
| checklists ↔ users | | M : N | `checklist_users` |
| print_outs ↔ projects / responsible_parties | | M : N | `print_out_subscriptions` |

---

## 4. Connection points (where one screen hands off to another)

1. **Template → plan.** Each phase picks an ITP template (`project_phases.plan_code`). Its plan items, multiplied by locations or equipment, produce the project's ITP lines (`project_itps`).
2. **Plan → inspection.** Starting an inspection from the ITP (or Start New) sets `inspections.itp_code`. The ITP's % Done is then derived (`v_itp_progress`).
3. **Who can start what.** A user may start a checklist on a project only if the user–project, project–checklist and checklist–user access lists all allow it (`v_inspector_access`). The responsible-party pick list is filtered the same way through `project_parties` and `checklist_parties`.
4. **Checklist → inspection copy.** FTQ360 copies the template when an inspection is created. QCS stores `template_id` and `checklist_version`, so later edits to a template don't change old inspections. `copy_mode` controls what "Duplicate" carries over.
5. **Answer → deficiency.** A status-type checkpoint answered OPN creates a deficiency. Its Resp. Party, Due, Reason, Corr. and Risk come from the checkpoint row. Marking it *Ready for review* sends it to the inspector; FIXED closes it (`fixed_on`).
6. **Approval checkpoint → Pending Approvals.** An Approval-type checkpoint with an approver and no sign-off appears in `v_pending_approvals`. Signing creates a `signoffs.signed_at` and a `signature` attachment.
7. **Category drives the pick lists.** The checkpoint's category, or the checklist's when it has none, filters Reason, Correction and Key Metric options.
8. **Mandatory rules gate completion.** The `mand_*` flags on the template decide whether an inspection can move out of *Incomplete*.
9. **Print Outs.** Subscriptions on projects and responsible parties, together with each report's schedule, produce runs that are emailed to `projects.email` or `responsible_parties.email`.
10. **Custom Terms rename the UI.** The app reads `custom_terms` for labels (e.g. FIXED vs QC), so DMCI's wording carries over.
11. **Everything is logged.** Setup and inspection changes write to `activity_log` (Entity + Details).

---

## 5. ER diagram

```mermaid
erDiagram
  divisions ||--o{ projects : groups
  itp_plans ||--o{ project_phases : "used by"
  itp_plans ||--o{ itp_plan_items : contains
  projects ||--o{ project_phases : has
  projects ||--o{ project_locations : has
  projects ||--o{ project_equipment : has
  project_phases ||--o{ project_itps : plans
  itp_plan_items ||--o{ project_itps : "generates"
  project_locations ||--o{ project_itps : at
  project_equipment ||--o{ project_itps : for
  categories ||--o{ checklists : classifies
  checklists ||--o{ checkpoint_templates : has
  checkpoint_types ||--o{ checkpoint_templates : types
  checkpoint_templates ||--o{ checkpoint_templates : "dynamic child"
  checklists ||--o{ itp_plan_items : "named in"
  project_itps ||--o{ inspections : "fulfilled by"
  inspection_requests ||--o{ inspections : triggers
  checklists ||--o{ inspections : "copied into"
  inspections ||--o{ inspection_checkpoints : contains
  checkpoint_templates ||--o{ inspection_checkpoints : "instance of"
  inspection_checkpoints ||--o| deficiencies : "OPN/FIXED"
  inspections ||--o{ signoffs : "approval checkpoints"
  inspections ||--o{ attachments : has
  inspections ||--o{ checkpoint_messages : has
  inspections ||--o{ corrective_actions : has
  responsible_parties ||--o{ deficiencies : "responsible for"
  responsible_parties ||--o{ users : affiliation
  reason_classifications ||--o{ deficiencies : reason
  correction_classifications ||--o{ deficiencies : correction
  users ||--o{ inspections : inspects
  projects }o--o{ checklists : project_checklists
  projects }o--o{ responsible_parties : project_parties
  projects }o--o{ users : user_projects
  checklists }o--o{ responsible_parties : checklist_parties
  checklists }o--o{ users : checklist_users
  print_outs }o--o{ projects : print_out_subscriptions
  print_outs ||--o{ print_out_runs : runs
```

---

## 6. Gaps and decisions

| # | Topic | FTQ360 | BRD / prototype | Suggestion |
|---|---|---|---|---|
| 1 | Project grain | One project per tower (C-ALD-A, C-ALD-B) | One project, towers as locations | Keep the QCS grain. Store the FTQ360 code per building (location) for migration. |
| 2 | Deficiency storage | Checkpoint rows | Separate list | Make `deficiencies` a view over `inspection_checkpoints` in the real build. |
| 3 | Reason classifications | Used as approval-rejection reasons | Root-cause list in the prototype | Split into two lists: rejection reasons and root causes. |
| 4 | Inspector types | 12 FTQ360 types renamed to DMCI groups | 6 BRD roles | Keep both: `users.role` for permissions, `users.inspector_type` for ITP matching. |
| 5 | Duplicate logins | One username per project | One user | Merge them through `legacy_usernames`. |
| 6 | Partially Completed / Aborted | Not in FTQ360 | BRD adds PC / ABR | Already in `status_ref`. 🆕 |
| 7 | IRF (inspection request) | Not in FTQ360 | BRD flow | `inspection_requests`. 🆕 |
| 8 | Checklist user fields 1–5, Sequence | Present | Not used | Confirm with QMD before adding. |
| 9 | Formulas (visibility / edit) | Free-text formulas | Not in prototype | Columns are there; the rule engine is out of Phase 1 scope unless the BRD says otherwise. |
| 10 | Assets (movable equipment) | Separate term | Not used | Skip unless DMCI tracks movable equipment. |
| 11 | Sync timestamps | Implicit | Offline-first | Add `updated_at` / `synced_at` to transactional tables. |
| 12 | Storage (858 GB attachments) | S3-like | Not sized | Plan object storage and migration batches. |
| 13 | How ITPs are used | Mostly an "allowed checklists per phase" list: all "(All)", Qty 1, no dates | Prototype shows a dated ITP schedule | Support both. Default new phases to "copy all plan checklists, Qty 1"; dates are optional. |
| 14 | Phases | Discipline streams (Structural, Architectural, MEPFS, T&C CAS, T&C MEPFS, Safety, BMP Audit) | Prototype now also has Safety Inspection and Best Managed Project Audit | Add T&C CAS / MEPFS split if DMCI keeps it. |
| 15 | Bulk create | One name per line (20 projects/phases, 100 equipment) | Single add | Keep bulk add in the QCS setup screens. |
| 16 | Predecessor ITP | Optional dependency between ITPs | BRD "With prerequisites" checklists | Map to `predecessor_itp_code`; decide whether it blocks or only warns. |

## 7. Not observed (for a later pass)
- Equipment on a T&C phase (the Architectural phase has none).
- Key Metric detail panel.
- Dashboards → Explore.
- Print Out run options (filters).
- User detail and affiliation screens (skipped on purpose: they can show login details).
