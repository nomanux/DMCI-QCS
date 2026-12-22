# DMCI Homes QCS — Clickable Prototype (React)

Dummy screens for the Quality Control System (Phase 1), using the DMCI Homes Sales dashboard
look, and aligned with the live FTQ360 app (reviewed 21 Dec 2026).

No backend: every screen uses sample data. Overall totals (inspections, deficiencies, users,
storage) come from FTQ360; everything else is invented.

## Live link

Every push to `main` builds the app and publishes it to GitHub Pages (see `.github/workflows/deploy.yml`):

**https://nomanux.github.io/DMCI-QCS/**

Open it from any computer or phone; no setup needed. It updates about a minute after each push
(progress under the repo's **Actions** tab).

## Working on another computer (e.g. at home)

1. Install [Git](https://git-scm.com/) and [Node.js 22 LTS](https://nodejs.org/).
2. Clone and run:

   ```bash
   git clone https://github.com/nomanux/DMCI-QCS.git
   cd DMCI-QCS
   npm install
   npm run dev        # opens http://localhost:5173
   ```

3. Before you start work, get the latest: `git pull`. When you're done: `git add -A`, `git commit -m "…"`, `git push`.

`node_modules/` and `dist/` are not in Git; `npm install` and `npm run build` recreate them on each computer.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static bundle in dist/
npm run preview  # serve the built bundle
npm test         # renders every route, tab and modal and reports failures
npm run db:build # regenerate the demo database from src/data.js
```

The build uses relative asset paths (`base: './'`), so `dist/` can be opened from any
sub-path or static host.

## Project layout

| Path | What's in it |
|---|---|
| `database/` | Demo SQLite database (`qcs-demo.db`), schema, seed data and its generator — see `database/README.md` |
| `src/main.jsx` | Entry point |
| `src/App.jsx` | Hash router and the page map |
| `src/store.jsx` | UI state (`S`), `set` / `toast` / `modal` helpers, `useRoute` |
| `src/data.js` | Sample projects, checklists, inspections, deficiencies, IRFs, sign-offs |
| `src/icons.jsx` | Inline SVG icon set |
| `src/styles.css` | All styling (plain CSS with custom properties) |
| `src/components/` | `Shell` (top bar + page frame), `TopNav` (menu groups and dropdowns), `Modals`, `ui.jsx` (pills, filters, bars, tiles) |
| `src/pages/` | One component per screen, plus `sections.js` (checklist content) |

State lives in one object in `src/store.jsx`, mirroring the original prototype's `S`. Read it
with `useStore()`; change it with `set({ key: value })`.

## Screens (hash routes)

| Route | Screen |
|---|---|
| `#/login` | Login (User ID, password, captcha, Microsoft sign-in, forgot password) |
| `#/dashboard` | Dashboards: Inspection Activity, Deficiency Analysis, Open Deficiencies (Priority & Aging), Responsible Party Performance, Pending Approvals |
| `#/requests` | Inspection Requests (IRF): create, delegate, remind, 24h aging |
| `#/inspections` | Inspections list (Recent 1,000 / All), FTQ360 columns + routing stage, archive |
| `#/inspection/QMD-3111220` | Inspection: expandable header (ITP, Location/Ref#, Status + Override, Corrective Actions); checkpoints with FTQ / FIXED / OPN / NA (+ PC, ABR), Observations, Reason, Corrective Action Notes, Correction, Ready for review, Responsible Party, Location, Due Date, Risk Factor, ☰ menu; sign-off (signature) checkpoints |
| `#/progress` | Project Inspection Progress (floor × checklist matrix), Project ITP Progress, ITP Timeline |
| `#/approvals` | Pending Approvals = signature checkpoints (Issued by / Reviewed by / Received by) |
| `#/deficiencies` | Deficiencies with Created, Due, Fixed, Status, R4R, Reason, Correction, Risk, Approver |
| `#/reports` | Print Outs: run + report history |
| `#/checklists` | Checklist Setup: segments, prerequisites, signature checkpoints, versions |
| `#/plans` | ITP Template Setup and plan items |
| `#/projects` | Project Setup with phases |
| `#/parties` | Responsible Party Setup (org type, category, emails, project/checklist access) |
| `#/users` | User Setup; shows merging of per-project FTQ360 usernames |
| `#/settings` | System Tables: Categories, Reason & Correction Classifications, Statuses, Notifications (with email preview), Custom Terms, Storage |
| `#/activity` | Activity Log |
| `#/sync` | Offline sync queue |

## Navigation

A top menu bar with dropdowns, grouped like FTQ360: Start New · Inspections · Deficiencies ·
Project ITP · Dashboards · Print Outs · System Admin · Help. Menu entries are defined in
`src/components/TopNav.jsx` (`MENU`); each one opens a route and, where needed, a tab. Below
1100px the menu collapses behind the ☰ button.

The **Online** pill in the header switches to offline mode. Click the avatar (top right) for
View Profile, Offline Sync, Change Password and Sign Out.
