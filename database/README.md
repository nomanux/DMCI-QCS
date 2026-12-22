# Demo database

A small SQLite database with the same sample data the prototype shows, shaped like the real FTQ360 setup:
- projects, phases, locations and equipment
- ITP templates and project ITPs
- checklists with typed checkpoints
- access lists
- inspections, deficiencies, sign-offs, attachments
- Print Outs

It's for demos and for planning the real schema. The app itself still reads `src/data.js` and doesn't need the database to run.

| File | What it is |
|---|---|
| `qcs-demo.db` | Ready-to-open SQLite database. Open it in [DB Browser for SQLite](https://sqlitebrowser.org/), DBeaver, or VS Code's SQLite extension. |
| `schema.sql` | Tables, indexes and views. Plain SQL that runs on SQLite and PostgreSQL. |
| `seed.sql` | The sample rows (generated). |
| `build.mjs` | Regenerates `seed.sql` and `qcs-demo.db` from `src/data.js`. |
| `FTQ360-MAPPING.md` | What each FTQ360 screen shows, which table/column it maps to, relations, connection points, ER diagram and open gaps. |

## Rebuild after changing the sample data

```bash
npm run db:build
```

Needs Node 22.13 or later (it uses Node's built-in SQLite). On older Node it still writes
`seed.sql`; load it with `sqlite3 qcs-demo.db < schema.sql` and then `< seed.sql`.

## Load into PostgreSQL instead

```bash
createdb qcs_demo
psql qcs_demo -f database/schema.sql
psql qcs_demo -f database/seed.sql
```

## Tables

- **Reference:** `status_ref`, `categories`, `checkpoint_types`, `reason_classifications`,
  `correction_classifications`, `key_metrics`, `custom_terms`, `roles`
- **Project structure:** `divisions`, `projects`, `project_phases`, `project_locations`, `project_equipment`
- **ITP:** `itp_plans`, `itp_plan_items` (templates); `project_itps` (a project's planned inspections)
- **Checklists:** `checklists`, `checkpoint_templates` (typed; dynamic parent/child; mandatory rules), `reference_docs`
- **People and access:** `responsible_parties`, `users`, `user_projects`, `legacy_usernames`,
  `project_checklists`, `project_parties`, `checklist_parties`, `checklist_users`
- **Transactions:** `inspection_requests`, `inspections`, `inspection_checkpoints`, `deficiencies`,
  `signoffs`, `attachments`, `checkpoint_messages`, `corrective_actions`, `activity_log`
- **Print Outs:** `print_outs`, `print_out_subscriptions`, `print_out_runs`
- **Views:**
  - `v_pending_approvals`
  - `v_open_deficiencies`
  - `v_itp_progress` (FTQ360 "% Done")
  - `v_inspector_access` (who can start which checklist on which project)

Try:

```sql
SELECT * FROM v_pending_approvals;
SELECT responsible_party, COUNT(*) FROM v_open_deficiencies GROUP BY 1 ORDER BY 2 DESC;
SELECT itp_code, checklist, location, pct_done FROM v_itp_progress WHERE project_code = 'SGR';
```

All names, emails and records are invented sample data.
