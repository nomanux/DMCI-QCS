# Demo database

A small SQLite database with the same sample data the prototype shows (projects, checklists,
inspections, deficiencies, IRFs, sign-offs, users). It's for demos and for planning the real
schema. The app itself still reads `src/data.js` and doesn't need the database to run.

| File | What it is |
|---|---|
| `qcs-demo.db` | Ready-to-open SQLite database. Open it in [DB Browser for SQLite](https://sqlitebrowser.org/), DBeaver, or VS Code's SQLite extension. |
| `schema.sql` | Tables, indexes and two views. Plain SQL that runs on SQLite and PostgreSQL. |
| `seed.sql` | The sample rows (generated). |
| `build.mjs` | Regenerates `seed.sql` and `qcs-demo.db` from `src/data.js`. |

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

- **Reference:** `status_ref` (checkpoint, inspection and routing statuses), `categories`,
  `reason_classifications`, `correction_classifications`, `roles`
- **Setup:** `projects`, `project_phases`, `checklists`, `checkpoint_templates`,
  `responsible_parties`, `users`, `user_projects`, `legacy_usernames` (FTQ360 per-project accounts merged into one user)
- **Transactions:** `inspection_requests`, `inspections`, `inspection_checkpoints`,
  `deficiencies`, `signoffs` (approval checkpoints), `activity_log`
- **Views:** `v_pending_approvals`, `v_open_deficiencies`

Try:

```sql
SELECT * FROM v_pending_approvals;
SELECT responsible_party, COUNT(*) FROM v_open_deficiencies GROUP BY 1 ORDER BY 2 DESC;
```

All names, emails and records are invented sample data.
