-- DMCI Homes QCS — demo database schema (Phase 1)
-- Plain SQL that runs on SQLite and PostgreSQL. Dates are ISO text ('YYYY-MM-DD'),
-- flags are 0/1 integers. Names follow the BRD and FTQ360 terms used in the prototype.

-- Status codes used across the app: checkpoint (FTQ/FIXED/OPN/NA/PC/ABR),
-- overall inspection status (FTQ360), and routing stage (BRD approval flow).
CREATE TABLE status_ref (
  code     TEXT NOT NULL,
  level    TEXT NOT NULL CHECK (level IN ('checkpoint', 'inspection', 'routing')),
  name     TEXT NOT NULL,
  purpose  TEXT,
  PRIMARY KEY (code, level)
);

-- ---------- setup (System Admin) ----------
-- FTQ360 hierarchy: Division → Project → Phase → Location / Equipment.
-- See FTQ360-MAPPING.md for which FTQ360 screen each table comes from.
CREATE TABLE divisions (
  name  TEXT PRIMARY KEY                      -- FTQ360: Construction, QMD
);

-- ITP Templates (FTQ360 "Plans", System Tables → ITP Template Setup). Items are below.
CREATE TABLE itp_plans (
  code         TEXT PRIMARY KEY,              -- P-1, P-3 …
  name         TEXT NOT NULL,
  description  TEXT
);

CREATE TABLE projects (
  code                     TEXT PRIMARY KEY,
  name                     TEXT NOT NULL,
  division                 TEXT NOT NULL REFERENCES divisions(name),
  location                 TEXT,
  active                   INTEGER NOT NULL DEFAULT 1,
  ftq360_inspection_count  INTEGER,           -- history migrated from FTQ360
  email                    TEXT,              -- project mailbox; automated Print Outs go here
  printouts_enabled        INTEGER NOT NULL DEFAULT 0,
  plan_code                TEXT REFERENCES itp_plans(code),
  seq                      INTEGER,           -- FTQ360 Additional Details → Sequence
  project_info             TEXT,
  private_notes            TEXT,
  address                  TEXT,
  government_authority     TEXT,              -- permit block: authority, application, permit, file, plan no. + version
  application_number       TEXT,
  permit_number            TEXT,
  file_number              TEXT,
  plan_number              TEXT,
  plan_version_number      TEXT,
  project_number           TEXT,
  project_type             TEXT,
  client_party_code        TEXT,              -- Client Resp. Party (FK added in real build; parties table comes later)
  client_company           TEXT,
  client_contact_name      TEXT,
  client_contact_email     TEXT,
  client_contact_phone     TEXT,
  engineer                 TEXT,
  architect                TEXT,
  project_manager          TEXT,              -- FTQ360: pick a user or type a name ("Unspecified/Manual")
  superintendent           TEXT,
  quality_manager          TEXT,
  office_address           TEXT
);

-- FTQ360 phase = one inspection stream of a building, each linked to one ITP template.
CREATE TABLE project_phases (
  project_code  TEXT NOT NULL REFERENCES projects(code),
  seq           INTEGER NOT NULL,
  name          TEXT NOT NULL,
  code          TEXT,                         -- e.g. SGR-2
  plan_code     TEXT REFERENCES itp_plans(code),
  active        INTEGER NOT NULL DEFAULT 1,
  email         TEXT,
  notes         TEXT,
  PRIMARY KEY (project_code, seq)
);

-- Locations belong to a project; phase_seq NULL = "(All)" phases, as in FTQ360.
CREATE TABLE project_locations (
  id            INTEGER PRIMARY KEY,
  project_code  TEXT NOT NULL REFERENCES projects(code),
  phase_seq     INTEGER,
  code          TEXT NOT NULL,
  name          TEXT NOT NULL,                -- 'Tower 1 · 4F'
  building      TEXT,
  level         TEXT,
  seq           INTEGER NOT NULL,
  UNIQUE (project_code, code)
);

-- Equipment stays with one project (gensets, elevator cars, pumps); used by T&C checklists.
-- FTQ360 lists it per phase with a location column; code is <phase code>-<n>.
CREATE TABLE project_equipment (
  id            INTEGER PRIMARY KEY,
  project_code  TEXT NOT NULL REFERENCES projects(code),
  phase_seq     INTEGER,
  location_id   INTEGER REFERENCES project_locations(id),
  code          TEXT NOT NULL,
  name          TEXT NOT NULL,
  UNIQUE (project_code, code)
);

-- "Category" is FTQ360's name for a trade (Architectural, Electrical, Safety…).
CREATE TABLE categories (
  code   TEXT PRIMARY KEY,
  name   TEXT NOT NULL UNIQUE,
  type   TEXT NOT NULL CHECK (type IN ('Quality', 'Safety')),
  notes  TEXT
);

CREATE TABLE checklists (
  code              TEXT PRIMARY KEY,         -- xx-fm-yy naming
  name              TEXT NOT NULL,
  category_code     TEXT REFERENCES categories(code),
  workflow_type     TEXT NOT NULL,            -- Sequential / Non-sequential / With prerequisites / Segmented
  version           TEXT NOT NULL,
  checkpoint_count  INTEGER NOT NULL,
  active            INTEGER NOT NULL DEFAULT 1,
  checklist_type    TEXT NOT NULL DEFAULT 'Standard Checklist'   -- FTQ360 Type
                    CHECK (checklist_type IN ('Standard Checklist', 'Building Block', 'Corrective Action', 'Equipment Checklist')),
  author            TEXT,                     -- FTQ360 "Additional Details"
  effective_date    TEXT,
  approved_by       TEXT
);

-- FTQ360 checkpoint Type list. status_set = which buttons the checkpoint shows.
CREATE TABLE checkpoint_types (
  code                   TEXT PRIMARY KEY,
  kind                   TEXT NOT NULL CHECK (kind IN ('status', 'approval', 'data', 'layout', 'media', 'score', 'dynamic')),
  status_set             TEXT,                -- 'FTQ/FIXED/OPN/NA', 'SAFE/FAILED/OPEN/NA', 'Approved/Corrected/Open/NA'
  can_create_deficiency  INTEGER NOT NULL DEFAULT 0
);

-- Checkpoints of a checklist template. Signature checkpoints are the sign-offs
-- (Prepared by / Issued by / Reviewed by / Received by) that drive Pending Approvals.
CREATE TABLE checkpoint_templates (
  id                  INTEGER PRIMARY KEY,
  checklist_code      TEXT NOT NULL REFERENCES checklists(code),
  section             TEXT NOT NULL,
  seq                 INTEGER NOT NULL,
  text                TEXT NOT NULL,
  hint                TEXT,
  mandatory           INTEGER NOT NULL DEFAULT 0,
  is_signature        INTEGER NOT NULL DEFAULT 0,
  prerequisite        TEXT,
  code                TEXT,
  type_code           TEXT REFERENCES checkpoint_types(code),
  category_code       TEXT REFERENCES categories(code),        -- NULL = "(Same as Checklist)"
  parent_id           INTEGER REFERENCES checkpoint_templates(id),  -- child of a Dynamic Checkpoint Button
  job_ready           INTEGER NOT NULL DEFAULT 0,              -- JR (prior work) vs JC
  note_options        TEXT,                                    -- pick list, '|' separated
  visibility_formula  TEXT,
  edit_formula        TEXT,
  copy_mode           TEXT CHECK (copy_mode IN ('All data', 'All except attachments', 'Nothing')),
  mand_attachment     INTEGER NOT NULL DEFAULT 0,              -- FTQ360 "Mandatory Options"
  mand_observation    INTEGER NOT NULL DEFAULT 0,
  mand_communication  INTEGER NOT NULL DEFAULT 0,
  mand_reason         INTEGER NOT NULL DEFAULT 0,
  mand_correction     INTEGER NOT NULL DEFAULT 0,
  auto_buttons        INTEGER NOT NULL DEFAULT 0,              -- Note Options: show options as buttons
  group_adjacent      INTEGER NOT NULL DEFAULT 0,              -- Dynamic button: group with adjacent buttons
  use_once            INTEGER NOT NULL DEFAULT 0,              -- Dynamic button: can be pressed once
  locked_to           TEXT                                     -- 🆕 QCS: segment locked to a role (BRD)
);

CREATE TABLE responsible_parties (
  code               TEXT PRIMARY KEY,
  name               TEXT NOT NULL,
  org_type           TEXT NOT NULL CHECK (org_type IN ('Subcontractor', 'Company Department', 'Company Work Crew',
                       'General Contractor', 'Architect', 'Engineer', 'Supplier', 'Responsible Person')),
  category_code      TEXT REFERENCES categories(code),
  email              TEXT,
  active             INTEGER NOT NULL DEFAULT 1,
  notes              TEXT,
  printouts_enabled  INTEGER NOT NULL DEFAULT 0
);

-- category_code NULL = "(All)" categories, as FTQ360 shows it.
CREATE TABLE reason_classifications (
  id             INTEGER PRIMARY KEY,
  name           TEXT NOT NULL,
  code           TEXT,
  category_code  TEXT REFERENCES categories(code)
);

CREATE TABLE correction_classifications (
  code           TEXT PRIMARY KEY,
  name           TEXT NOT NULL,
  category_code  TEXT REFERENCES categories(code),
  seq            INTEGER
);

-- ITP template lines: which checklist, how many inspections, who does it.
CREATE TABLE itp_plan_items (
  id                      INTEGER PRIMARY KEY,
  plan_code               TEXT NOT NULL REFERENCES itp_plans(code),
  code                    TEXT NOT NULL,
  checklist_code          TEXT NOT NULL REFERENCES checklists(code),
  qty                     INTEGER NOT NULL DEFAULT 1,       -- Num. of Inspections
  responsible_party_code  TEXT REFERENCES responsible_parties(code),
  insp_affiliation        TEXT,                             -- inspector's company, e.g. QMD
  insp_type               TEXT,                             -- FTQ360 inspector type
  notes                   TEXT,
  UNIQUE (plan_code, code)
);

CREATE TABLE key_metrics (
  code           TEXT PRIMARY KEY,
  name           TEXT NOT NULL,
  seq            INTEGER NOT NULL,
  category_code  TEXT REFERENCES categories(code),
  default_value  TEXT,
  notes          TEXT
);

-- FTQ360 "Custom Terms" (System Tables → Preferences): renames used on screens and Print Outs.
CREATE TABLE custom_terms (
  term_key      TEXT PRIMARY KEY,             -- FTQ360 default term
  term          TEXT NOT NULL,                -- what DMCI calls it
  plural        TEXT,
  abbreviation  TEXT,
  usage         TEXT
);

CREATE TABLE roles (
  name  TEXT PRIMARY KEY
);

CREATE TABLE users (
  id            INTEGER PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  full_name     TEXT NOT NULL,
  email         TEXT,
  role          TEXT NOT NULL REFERENCES roles(name),
  position      TEXT,
  is_inspector  INTEGER NOT NULL DEFAULT 0,
  active        INTEGER NOT NULL DEFAULT 1,
  affiliation_party_code  TEXT REFERENCES responsible_parties(code),  -- FTQ360 Affiliation
  inspector_type          TEXT,               -- custom_terms inspector type, e.g. Construction-CQC Inspector
  paid_license            INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE user_projects (
  user_id       INTEGER NOT NULL REFERENCES users(id),
  project_code  TEXT NOT NULL REFERENCES projects(code),
  PRIMARY KEY (user_id, project_code)
);

-- FTQ360 often has one username per project for the same person; QCS merges them.
CREATE TABLE legacy_usernames (
  user_id          INTEGER NOT NULL REFERENCES users(id),
  ftq360_username  TEXT NOT NULL UNIQUE
);

-- ---------- access (FTQ360 "Access to …" panels, all many-to-many) ----------
CREATE TABLE project_checklists (
  project_code    TEXT NOT NULL REFERENCES projects(code),
  checklist_code  TEXT NOT NULL REFERENCES checklists(code),
  PRIMARY KEY (project_code, checklist_code)
);

CREATE TABLE project_parties (
  project_code            TEXT NOT NULL REFERENCES projects(code),
  responsible_party_code  TEXT NOT NULL REFERENCES responsible_parties(code),
  PRIMARY KEY (project_code, responsible_party_code)
);

CREATE TABLE checklist_parties (
  checklist_code          TEXT NOT NULL REFERENCES checklists(code),
  responsible_party_code  TEXT NOT NULL REFERENCES responsible_parties(code),
  PRIMARY KEY (checklist_code, responsible_party_code)
);

CREATE TABLE checklist_users (
  checklist_code  TEXT NOT NULL REFERENCES checklists(code),
  user_id         INTEGER NOT NULL REFERENCES users(id),
  PRIMARY KEY (checklist_code, user_id)
);

-- References (File / Link / Note) on a checklist, checkpoint or project.
CREATE TABLE reference_docs (
  id          INTEGER PRIMARY KEY,
  owner_type  TEXT NOT NULL CHECK (owner_type IN ('checklist', 'checkpoint', 'project', 'responsible_party')),
  owner_key   TEXT NOT NULL,
  kind        TEXT NOT NULL CHECK (kind IN ('File', 'Link', 'Note')),
  title       TEXT NOT NULL,
  target      TEXT
);

-- ---------- project ITP (the inspection plan of a project) ----------
-- One row per planned inspection line (FTQ360 ITP List). % Done comes from v_itp_progress.
-- NULL location / party / equipment / inspector = "(All …)" in FTQ360. DMCI's live setup mostly
-- uses one ITP per checklist with everything "(All)" and qty 1, i.e. the phase's allowed checklists.
CREATE TABLE project_itps (
  itp_code                TEXT PRIMARY KEY,   -- e.g. SGR-2-03
  project_code            TEXT NOT NULL REFERENCES projects(code),
  phase_seq               INTEGER NOT NULL,
  plan_item_id            INTEGER REFERENCES itp_plan_items(id),
  checklist_code          TEXT NOT NULL REFERENCES checklists(code),
  location_id             INTEGER REFERENCES project_locations(id),
  equipment_id            INTEGER REFERENCES project_equipment(id),
  affiliation             TEXT,
  responsible_party_code  TEXT REFERENCES responsible_parties(code),
  inspector_id            INTEGER REFERENCES users(id),
  qty                     INTEGER NOT NULL DEFAULT 1,
  start_on                TEXT,
  due_on                  TEXT,
  notes                   TEXT,
  insp_type               TEXT,
  seq                     INTEGER,
  predecessor_itp_code    TEXT REFERENCES project_itps(itp_code),   -- must be done first
  gps_location            TEXT,
  location_ref            TEXT,
  active                  INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (project_code, phase_seq) REFERENCES project_phases(project_code, seq)
);

-- ---------- transactions ----------
CREATE TABLE inspection_requests (
  irf_no         TEXT PRIMARY KEY,
  project_code   TEXT NOT NULL REFERENCES projects(code),
  activity       TEXT NOT NULL,
  location       TEXT NOT NULL,
  balance        TEXT,                        -- units not yet ready
  category_code  TEXT REFERENCES categories(code),
  requested_by   INTEGER REFERENCES users(id),
  assigned_to    INTEGER REFERENCES users(id),
  requested_on   TEXT NOT NULL,
  status         TEXT NOT NULL
);

CREATE TABLE inspections (
  id                      TEXT PRIMARY KEY,
  irf_no                  TEXT REFERENCES inspection_requests(irf_no),  -- set when the IRF is in this demo
  irf_ref                 TEXT,                                         -- IRF number as shown in the app
  checklist_code          TEXT NOT NULL REFERENCES checklists(code),
  checklist_version       TEXT NOT NULL,
  project_code            TEXT NOT NULL REFERENCES projects(code),
  phase                   TEXT NOT NULL,
  location                TEXT,
  location_ref            TEXT,
  responsible_party_code  TEXT REFERENCES responsible_parties(code),
  checklist_officer_id    INTEGER REFERENCES users(id),
  inspector_id            INTEGER REFERENCES users(id),
  routing_stage           TEXT NOT NULL,      -- status_ref level 'routing'
  status                  TEXT NOT NULL,      -- status_ref level 'inspection'
  progress_pct            INTEGER NOT NULL DEFAULT 0,
  deficiency_count        INTEGER NOT NULL DEFAULT 0,
  inspection_date         TEXT NOT NULL,
  archived                INTEGER NOT NULL DEFAULT 0,
  itp_code                TEXT REFERENCES project_itps(itp_code),   -- the ITP line this inspection fulfils
  location_id             INTEGER REFERENCES project_locations(id),
  equipment_id            INTEGER REFERENCES project_equipment(id),
  status_override         INTEGER NOT NULL DEFAULT 0,               -- FTQ360 "Override" box
  due_date                TEXT,
  notes                   TEXT
);

CREATE TABLE inspection_checkpoints (
  id                      INTEGER PRIMARY KEY,
  inspection_id           TEXT NOT NULL REFERENCES inspections(id),
  template_id             INTEGER REFERENCES checkpoint_templates(id),
  status                  TEXT,               -- FTQ / FIXED / OPN / NA / PC / ABR, NULL = unanswered
  observations            TEXT,
  reason_id               INTEGER REFERENCES reason_classifications(id),
  correction_code         TEXT REFERENCES correction_classifications(code),
  corrective_notes        TEXT,
  responsible_party_code  TEXT REFERENCES responsible_parties(code),
  due_date                TEXT,
  risk_factor             INTEGER,
  ready_for_review        INTEGER NOT NULL DEFAULT 0,
  photo_count             INTEGER NOT NULL DEFAULT 0,
  data_value              TEXT,               -- answer of a Data / Half-width Data checkpoint
  score                   INTEGER CHECK (score BETWEEN 1 AND 5),   -- Score-* checkpoints
  location_id             INTEGER REFERENCES project_locations(id)
);

CREATE TABLE deficiencies (
  id                      INTEGER PRIMARY KEY,
  inspection_id           TEXT NOT NULL REFERENCES inspections(id),
  checkpoint              TEXT NOT NULL,
  status                  TEXT NOT NULL CHECK (status IN ('OPN', 'FIXED')),
  ready_for_review        INTEGER NOT NULL DEFAULT 0,
  created_on              TEXT NOT NULL,
  due_on                  TEXT,
  fixed_on                TEXT,
  responsible_party_code  TEXT REFERENCES responsible_parties(code),
  approver_id             INTEGER REFERENCES users(id),
  reason_id               INTEGER REFERENCES reason_classifications(id),
  correction_code         TEXT REFERENCES correction_classifications(code),
  risk_factor             INTEGER,
  notes                   TEXT
);

-- Signature checkpoints on an inspection; unsigned rows are the Pending Approvals list.
CREATE TABLE signoffs (
  id             INTEGER PRIMARY KEY,
  inspection_id  TEXT NOT NULL REFERENCES inspections(id),
  label          TEXT NOT NULL,
  signer         TEXT NOT NULL,               -- user or responsible party name
  signed_at      TEXT                         -- NULL = pending
);

-- Photos, files, signatures, clipboard images and GPS fixes attached to a checkpoint (☰ menu).
CREATE TABLE attachments (
  id             INTEGER PRIMARY KEY,
  inspection_id  TEXT NOT NULL REFERENCES inspections(id),
  checkpoint_id  INTEGER,                     -- inspection_checkpoints.id or signoffs.id
  kind           TEXT NOT NULL CHECK (kind IN ('photo', 'file', 'signature', 'clipboard', 'gps')),
  filename       TEXT,
  size_kb        INTEGER,
  latitude       REAL,
  longitude      REAL,
  notes          TEXT,
  uploaded_by    INTEGER REFERENCES users(id),
  uploaded_at    TEXT NOT NULL
);

-- "Send a Message" on a checkpoint (FTQ360 term: Communication / Message).
CREATE TABLE checkpoint_messages (
  id             INTEGER PRIMARY KEY,
  inspection_id  TEXT NOT NULL REFERENCES inspections(id),
  checkpoint_id  INTEGER,
  sender_id      INTEGER REFERENCES users(id),
  sent_at        TEXT NOT NULL,
  body           TEXT NOT NULL
);

-- "Corrective Actions → Add New" in the inspection header.
CREATE TABLE corrective_actions (
  id                      INTEGER PRIMARY KEY,
  inspection_id           TEXT NOT NULL REFERENCES inspections(id),
  description             TEXT NOT NULL,
  correction_code         TEXT REFERENCES correction_classifications(code),
  responsible_party_code  TEXT REFERENCES responsible_parties(code),
  due_on                  TEXT,
  done_on                 TEXT,
  created_by              INTEGER REFERENCES users(id)
);

-- ---------- Print Outs ----------
CREATE TABLE print_outs (
  code         TEXT PRIMARY KEY,              -- FTQ-406f …
  name         TEXT NOT NULL,
  description  TEXT,
  schedule     TEXT NOT NULL CHECK (schedule IN ('On demand', 'Daily', 'Weekly')),
  grouped_by   TEXT                           -- Project / Responsible Party / Inspector / Location …
);

-- Activate Print Outs: which automated reports go to which project / responsible party.
CREATE TABLE print_out_subscriptions (
  print_out_code          TEXT NOT NULL REFERENCES print_outs(code),
  project_code            TEXT REFERENCES projects(code),
  responsible_party_code  TEXT REFERENCES responsible_parties(code)
);

CREATE TABLE print_out_runs (
  id              INTEGER PRIMARY KEY,
  print_out_code  TEXT NOT NULL REFERENCES print_outs(code),
  run_by          INTEGER REFERENCES users(id),     -- NULL = automated
  run_at          TEXT NOT NULL,
  filters         TEXT,
  file_name       TEXT
);

CREATE TABLE activity_log (
  id         INTEGER PRIMARY KEY,
  logged_at  TEXT NOT NULL,
  user_id    INTEGER REFERENCES users(id),
  entity     TEXT NOT NULL,
  details    TEXT NOT NULL
);

CREATE INDEX idx_inspections_project ON inspections(project_code);
CREATE INDEX idx_inspections_status  ON inspections(status);
CREATE INDEX idx_deficiencies_open   ON deficiencies(status, responsible_party_code);
CREATE INDEX idx_signoffs_pending    ON signoffs(signed_at);
CREATE INDEX idx_inspections_itp     ON inspections(itp_code);
CREATE INDEX idx_attachments_insp    ON attachments(inspection_id);
CREATE INDEX idx_itps_project        ON project_itps(project_code, phase_seq);

-- Handy views for demos
CREATE VIEW v_pending_approvals AS
  SELECT s.id, s.inspection_id, s.label, s.signer, i.project_code, i.phase, i.location, c.name AS checklist
  FROM signoffs s JOIN inspections i ON i.id = s.inspection_id JOIN checklists c ON c.code = i.checklist_code
  WHERE s.signed_at IS NULL;

CREATE VIEW v_open_deficiencies AS
  SELECT d.*, p.name AS responsible_party, pr.name AS project
  FROM deficiencies d
  JOIN inspections i ON i.id = d.inspection_id
  JOIN projects pr ON pr.code = i.project_code
  LEFT JOIN responsible_parties p ON p.code = d.responsible_party_code
  WHERE d.status = 'OPN';

-- FTQ360 ITP List "% Done": finished inspections against the planned quantity.
CREATE VIEW v_itp_progress AS
  SELECT t.itp_code, t.project_code, ph.name AS phase, c.name AS checklist, l.name AS location,
         t.qty, t.start_on, t.due_on,
         COUNT(i.id) AS inspections,
         COUNT(CASE WHEN i.status IN ('Pass', 'Complete (w/Open)', 'Report Complete/WIP') THEN 1 END) AS done,
         CASE WHEN COUNT(CASE WHEN i.status IN ('Pass', 'Complete (w/Open)', 'Report Complete/WIP') THEN 1 END) >= t.qty THEN 100
              ELSE 100 * COUNT(CASE WHEN i.status IN ('Pass', 'Complete (w/Open)', 'Report Complete/WIP') THEN 1 END) / t.qty END AS pct_done
  FROM project_itps t
  JOIN project_phases ph ON ph.project_code = t.project_code AND ph.seq = t.phase_seq
  JOIN checklists c ON c.code = t.checklist_code
  LEFT JOIN project_locations l ON l.id = t.location_id
  LEFT JOIN inspections i ON i.itp_code = t.itp_code AND i.archived = 0
  GROUP BY t.itp_code, t.project_code, ph.name, c.name, l.name, t.qty, t.start_on, t.due_on;

-- Who may inspect what: a user can open a checklist on a project only if all three access lists allow it.
CREATE VIEW v_inspector_access AS
  SELECT up.user_id, up.project_code, pc.checklist_code
  FROM user_projects up
  JOIN project_checklists pc ON pc.project_code = up.project_code
  JOIN checklist_users cu ON cu.checklist_code = pc.checklist_code AND cu.user_id = up.user_id;

-- ---------- FTQ360 synced sample (read-only, 22 Dec 2026) ----------
-- Real DMCI data, kept apart from the QCS sample so the two never mix. See src/ftq360Sync.js.
CREATE TABLE ftq_checklists (
  code            TEXT PRIMARY KEY,
  title           TEXT NOT NULL,
  checklist_type  TEXT NOT NULL,
  category        TEXT,
  checkpoints     INTEGER NOT NULL,     -- FTQ360's count
  synced_in_full  INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE ftq_checkpoints (
  ftq_id          INTEGER PRIMARY KEY,  -- FTQ360 checkpoint id
  checklist_code  TEXT NOT NULL REFERENCES ftq_checklists(code),
  parent_id       INTEGER REFERENCES ftq_checkpoints(ftq_id),   -- dynamic button / table → its children
  seq             REAL NOT NULL,        -- FTQ360 allows 22.25, 22.5 … to insert between rows
  type_code       TEXT NOT NULL,
  category        TEXT,                 -- NULL = same as checklist
  active          INTEGER NOT NULL,
  text            TEXT NOT NULL
);
CREATE TABLE ftq_checklist_projects (
  checklist_code  TEXT NOT NULL REFERENCES ftq_checklists(code),
  project         TEXT NOT NULL,        -- 'Name (CODE)' as FTQ360 shows it
  PRIMARY KEY (checklist_code, project)
);
CREATE TABLE ftq_checklist_access_counts (
  checklist_code  TEXT PRIMARY KEY REFERENCES ftq_checklists(code),
  parties         INTEGER NOT NULL,     -- names not synced (people)
  parties_total   INTEGER NOT NULL,
  inspectors      INTEGER NOT NULL,
  inspectors_total INTEGER NOT NULL
);
