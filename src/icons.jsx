import { HugeiconsIcon } from '@hugeicons/react'
import {
  GridViewIcon, File01Icon, Task01Icon, CheckmarkCircle02Icon, Tick02Icon, Alert02Icon, ChartColumnIcon, AnalyticsUpIcon,
  PrinterIcon, Layers01Icon, LeftToRightListBulletIcon, Building03Icon, UserGroupIcon, Settings01Icon, RefreshIcon,
  Notification03Icon, Menu01Icon, ArrowRight01Icon, ArrowDown01Icon, ArrowLeft01Icon, ArrowUp01Icon, Search01Icon,
  FilterHorizontalIcon, Add01Icon, ViewIcon, SentIcon, Cancel01Icon, Camera01Icon, Attachment01Icon, PencilEdit01Icon,
  Copy01Icon, Download01Icon, Mail01Icon, Archive02Icon, SquareLock02Icon, Clock01Icon, WifiDisconnected01Icon, Wifi01Icon,
  RotateLeft01Icon, UserIcon, Shield01Icon, UserIdVerificationIcon, ArrowRight02Icon, ArrowDataTransferHorizontalIcon,
  DragDropVerticalIcon, Edit02Icon, MoreHorizontalIcon, WorkHistoryIcon, Flag02Icon, Location01Icon, ClipboardPasteIcon,
  Message01Icon, SignatureIcon, GitMergeIcon, ArrowUpDownIcon, Logout01Icon, Delete02Icon,
  StarIcon, Table01Icon, FilterRemoveIcon, SortingAZ01Icon, Download04Icon,
} from '@hugeicons/core-free-icons'

/** The app's icon names mapped to Hugeicons (free, stroke rounded). */
export const ICONS = {
  grid: GridViewIcon, file: File01Icon, clip: Task01Icon, check: CheckmarkCircle02Icon, ok: Tick02Icon, alert: Alert02Icon,
  chart: ChartColumnIcon, trend: AnalyticsUpIcon, print: PrinterIcon, layers: Layers01Icon, list: LeftToRightListBulletIcon,
  build: Building03Icon, users: UserGroupIcon, cog: Settings01Icon, sync: RefreshIcon, bell: Notification03Icon,
  menu: Menu01Icon, right: ArrowRight01Icon, down: ArrowDown01Icon, left: ArrowLeft01Icon, up2: ArrowUp01Icon,
  search: Search01Icon, filter: FilterHorizontalIcon, plus: Add01Icon, eye: ViewIcon, send: SentIcon, x: Cancel01Icon,
  cam: Camera01Icon, pin: Attachment01Icon, pen: PencilEdit01Icon, copy: Copy01Icon, dl: Download01Icon, mail: Mail01Icon,
  arch: Archive02Icon, lock: SquareLock02Icon, clock: Clock01Icon, wifioff: WifiDisconnected01Icon, wifi: Wifi01Icon,
  reset: RotateLeft01Icon, user: UserIcon, shield: Shield01Icon, idc: UserIdVerificationIcon, arrow: ArrowRight02Icon,
  swap: ArrowDataTransferHorizontalIcon, grip: DragDropVerticalIcon, edit: Edit02Icon, dots: MoreHorizontalIcon,
  hist: WorkHistoryIcon, flag: Flag02Icon, gps: Location01Icon, paste: ClipboardPasteIcon, msg: Message01Icon,
  sig: SignatureIcon, merge: GitMergeIcon, selector: ArrowUpDownIcon, logout: Logout01Icon, trash: Delete02Icon,
  star: StarIcon, table: Table01Icon, unfilter: FilterRemoveIcon, az: SortingAZ01Icon, dl2: Download04Icon,
}

export function Icon({ name, cls = '' }) {
  const icon = ICONS[name]
  if (!icon) return <svg className={`i ${cls}`.trim()} viewBox="0 0 24 24" />
  return <HugeiconsIcon icon={icon} size={24} strokeWidth={1.6} className={`i ${cls}`.trim()} />
}

/** Shorthand used the same way as the prototype's `I(name, cls)`. */
export const I = (name, cls = '') => <Icon name={name} cls={cls} />
