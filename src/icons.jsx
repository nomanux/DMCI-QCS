import {
  Grid01, File02, ClipboardCheck, CheckCircle, Check, AlertTriangle, BarChart01, TrendUp01,
  Printer, LayersThree01, List, Building02, Users01, Settings01, RefreshCw05, UploadCloud02,
  Bell01, Menu01, ChevronRight, ChevronDown, ChevronLeft, ChevronUp, SearchLg, FilterLines,
  Plus, Eye, Send01, XClose, Camera01, Paperclip, Pencil01, Copy01, Download01, Mail01,
  Archive, Lock01, Clock, WifiOff, Wifi, ReverseLeft, User01, Shield01, UserCheck01,
  ArrowUpRight, SwitchHorizontal01, DotsGrid, Edit02, DotsHorizontal, ClockRewind, Flag02,
  MarkerPin01, Clipboard, MessageTextSquare01, PenTool02, GitMerge, ChevronSelectorVertical,
  LogOut01, Trash01, Star01, Table, LayoutAlt01, FilterFunnel02, SwitchVertical01, Download04,
} from '@untitledui/icons'

/**
 * The app's icon names mapped to Untitled UI Icons — the same design system the
 * colour and radius tokens come from, so the stroke style matches the Figma file.
 */
export const ICONS = {
  grid: Grid01, file: File02, clip: ClipboardCheck, check: CheckCircle, ok: Check, alert: AlertTriangle,
  chart: BarChart01, trend: TrendUp01, print: Printer, layers: LayersThree01, list: List,
  build: Building02, users: Users01, cog: Settings01, sync: RefreshCw05, cloudsync: UploadCloud02,
  bell: Bell01, menu: Menu01, right: ChevronRight, down: ChevronDown, left: ChevronLeft, up2: ChevronUp,
  search: SearchLg, filter: FilterLines, plus: Plus, eye: Eye, send: Send01, x: XClose,
  cam: Camera01, pin: Paperclip, pen: Pencil01, copy: Copy01, dl: Download01, mail: Mail01,
  arch: Archive, lock: Lock01, clock: Clock, wifioff: WifiOff, wifi: Wifi,
  reset: ReverseLeft, user: User01, shield: Shield01, idc: UserCheck01, arrow: ArrowUpRight,
  swap: SwitchHorizontal01, grip: DotsGrid, edit: Edit02, dots: DotsHorizontal,
  hist: ClockRewind, flag: Flag02, gps: MarkerPin01, paste: Clipboard, msg: MessageTextSquare01,
  sig: PenTool02, merge: GitMerge, selector: ChevronSelectorVertical, logout: LogOut01, trash: Trash01,
  star: Star01, table: Table, panels: LayoutAlt01, unfilter: FilterFunnel02, az: SwitchVertical01, dl2: Download04,
}

export function Icon({ name, cls = '' }) {
  const Glyph = ICONS[name]
  if (!Glyph) return <svg className={`i ${cls}`.trim()} viewBox="0 0 24 24" />
  return <Glyph className={`i ${cls}`.trim()} strokeWidth={1.8} />
}

/** Shorthand used the same way as the prototype's `I(name, cls)`. */
export const I = (name, cls = '') => <Icon name={name} cls={cls} />
