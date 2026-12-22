import { JSDOM } from 'jsdom'
const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'http://localhost/' })
global.window = dom.window
global.document = dom.window.document
// Node 21+ defines a read-only global navigator, so replace it rather than assign.
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true })

const { renderToString } = await import('react-dom/server')
const App = (await import('./src/App.jsx')).default

const routes = ['login','dashboard','requests','inspections','inspection/QMD-3111220','progress','approvals','deficiencies','reports','checklists','plans','projects','parties','users','settings','activity','sync']
const variants = [
  ['dashboard', { dashTab: 'def' }], ['dashboard', { dashTab: 'open' }],
  ['dashboard', { dashTab: 'rp' }], ['dashboard', { dashTab: 'appr' }],
  ['progress', { prTab: 'itp' }], ['progress', { prTab: 'time' }],
  ['checklists', { clTab: 'set' }], ['checklists', { clTab: 'ver' }],
  ['approvals', { appTab: 'done' }], ['deficiencies', { defTab: 'open' }],
  ['inspections', { insTab: 'all' }],
  ['inspection/QMD-3111220', { hdr: true, ovr: true, online: false, menu: 102233569, open: { 102233571: 1 } }],
  ...['cat','reason','corr','status','notif','terms','storage'].map(t => ['settings', { sysTab: t }]),
  ...['irf','delegate','abort','return','submit','approve','reason','corr','ca','archive','columns','checkpoint','checklist','planitem','project','runpo','profile','forgot','pdf']
    .map(m => ['dashboard', { modal: m, notif: true }]),
]

let bad = 0
const run = (route, initial, label) => {
  window.location.hash = '#/' + route
  try {
    const html = renderToString(<App initial={initial} />)
    if (!html.length) throw new Error('empty output')
    console.log('ok   ', label)
  } catch (e) { bad++; console.log('FAIL ', label, '::', e.message) }
}
routes.forEach(r => run(r, undefined, r))
variants.forEach(([r, init]) => run(r, init, `${r} ${JSON.stringify(init).slice(0, 60)}`))
console.log(bad ? `\n${bad} FAILURES` : '\nall rendered')
process.exit(bad ? 1 : 0)
