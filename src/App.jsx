import { I } from './icons.jsx'
import { StoreProvider, useRoute, useStore } from './store.jsx'
import Shell from './components/Shell.jsx'
import Modals from './components/Modals.jsx'

import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Home from './pages/Home.jsx'
import Requests from './pages/Requests.jsx'
import Inspections from './pages/Inspections.jsx'
import Inspection from './pages/Inspection.jsx'
import Progress from './pages/Progress.jsx'
import Approvals from './pages/Approvals.jsx'
import Deficiencies from './pages/Deficiencies.jsx'
import Reports from './pages/Reports.jsx'
import Checklists from './pages/Checklists.jsx'
import Plans from './pages/Plans.jsx'
import Projects from './pages/Projects.jsx'
import Parties from './pages/Parties.jsx'
import Users from './pages/Users.jsx'
import Settings from './pages/Settings.jsx'
import Activity from './pages/Activity.jsx'
import Sync from './pages/Sync.jsx'

const PAGES = {
  home: Home, dashboard: Dashboard, requests: Requests, inspections: Inspections, inspection: Inspection,
  progress: Progress, approvals: Approvals, deficiencies: Deficiencies, reports: Reports,
  checklists: Checklists, plans: Plans, projects: Projects, parties: Parties,
  users: Users, settings: Settings, activity: Activity, sync: Sync,
}

function Toast() {
  const { S } = useStore()
  if (!S.toast) return null
  return <div className="toast">{I('check', 'sm')} {S.toast}</div>
}

function Router() {
  const [page, arg] = useRoute()
  const Page = PAGES[page]
  return (
    <>
      {Page ? <Shell page={page}><Page id={arg} /></Shell> : <Login />}
      <Modals />
      <Toast />
    </>
  )
}

export default function App({ initial }) {
  return (
    <StoreProvider initial={initial}>
      <Router />
    </StoreProvider>
  )
}
