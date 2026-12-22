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
CREATE TABLE projects (
  code                     TEXT PRIMARY KEY,
  name                     TEXT NOT NULL,
  division                 TEXT NOT NULL,
  location                 TEXT,
  active                   INTEGER NOT NULL DEFAULT 1,
  ftq360_inspection_count  INTEGER            -- history migrated from FTQ360
);

CREATE TABLE project_phases (
  project_code  TEXT NOT NULL REFERENCES projects(code),
  seq           INTEGER NOT NULL,
  name          TEXT NOT NULL,
  PRIMARY KEY (project_code, seq)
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
  active            INTEGER NOT NULL DEFAULT 1
);

-- Checkpoints of a checklist template. Signature checkpoints are the sign-offs
-- (Prepared by / Issued by / Reviewed by / Received by) that drive Pending Approvals.
CREATE TABLE checkpoint_templates (
  id             INTEGER PRIMARY KEY,
  checklist_code TEXT NOT NULL REFERENCES checklists(code),
  section        TEXT NOT NULL,
  seq            INTEGER NOT NULL,
  text           TEXT NOT NULL,
  hint           TEXT,
  mandatory      INTEGER NOT NULL DEFAULT 0,
  is_signature   INTEGER NOT NULL DEFAULT 0,
  prerequisite   TEXT
);

CREATE TABLE responsible_parties (
  code           TEXT PRIMARY KEY,
  name           TEXT NOT NULL,
  org_type       TEXT NOT NULL CHECK (org_type IN ('Subcontractor', 'Company Department')),
  category_code  TEXT REFERENCES categories(code),
  email          TEXT,
  active         INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE reason_classifications (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL
);

CREATE TABLE correction_classifications (
  code  TEXT PRIMARY KEY,
  name  TEXT NOT NULL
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
  active        INTEGER NOT NULL DEFAULT 1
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
  archived                INTEGER NOT NULL DEFAULT 0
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
  photo_count             INTEGER NOT NULL DEFAULT 0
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
