import type { SVGProps } from 'react';
import {
  AlignLeft, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bookmark,
  Building2, Calendar, CalendarCheck, CalendarClock, CalendarDays,
  Camera, Check, CheckCheck, ChevronDown, ChevronFirst, ChevronLast,
  ChevronLeft, ChevronRight, ChevronUp, CircleAlert, CircleCheck,
  CircleCheckBig, CircleDot, CircleHelp, CircleX, ClipboardCheck,
  ClipboardList, ClipboardPen, Clock, Clock3, CloudDownload, CloudOff,
  CloudUpload, Compass, Copy, Crosshair, Database, Download, Maximize2,
  ExternalLink, Eye, EyeOff, FileCheck2, FileImage, FileText, Filter,
  Flag, FolderOpen, GripVertical, Hash, History, Hourglass,
  Image as ImageIcon, ImagePlus, Images, Inbox, Info, Layers,
  LayoutGrid, List, ListChecks, ListFilter, LoaderCircle, Locate,
  LocateFixed, Map, MapPin, MapPinned, MessageCircle, Minus, Moon,
  Navigation, PanelTop, Paperclip, Pencil, Plus, QrCode, Receipt,
  RefreshCw, RotateCcw, Satellite, Save, ScanLine, Search, Send,
  SendHorizontal, Settings, Share2, Shield, ShieldCheck,
  SlidersHorizontal, Smartphone, Sparkles, Star, Sun, Table2, Tag,
  Timer, Trash2, TriangleAlert, Type, User, Users, Video, WandSparkles,
  Wifi, WifiOff, X, ZoomIn, ZoomOut,
  type LucideProps,
} from 'lucide-react';
import type { ComponentType } from 'react';

const icons = {
  alignLeft: AlignLeft, arrowDown: ArrowDown, arrowLeft: ArrowLeft,
  arrowRight: ArrowRight, arrowUp: ArrowUp, bookmark: Bookmark,
  building: Building2, calendar: Calendar, calendarCheck: CalendarCheck,
  calendarClock: CalendarClock, calendarDays: CalendarDays, camera: Camera,
  check: Check, checkCheck: CheckCheck, chevronDown: ChevronDown,
  chevronFirst: ChevronFirst, chevronLast: ChevronLast, chevronLeft: ChevronLeft,
  chevronRight: ChevronRight, chevronUp: ChevronUp, circleAlert: CircleAlert,
  circleCheck: CircleCheck, circleCheckBig: CircleCheckBig, circleDot: CircleDot,
  circleHelp: CircleHelp, circleX: CircleX, clipboardCheck: ClipboardCheck,
  clipboardList: ClipboardList, clipboardPen: ClipboardPen, clock: Clock,
  clock3: Clock3, cloudDownload: CloudDownload, cloudOff: CloudOff,
  cloudUpload: CloudUpload, compass: Compass, copy: Copy, crosshair: Crosshair,
  database: Database, download: Download, expand: Maximize2,
  externalLink: ExternalLink, eye: Eye, eyeOff: EyeOff, file: FileText,
  fileCheck: FileCheck2, fileImage: FileImage, fileText: FileText,
  filter: Filter, flag: Flag, folderOpen: FolderOpen, grid: LayoutGrid,
  grip: GripVertical, hash: Hash, history: History, hourglass: Hourglass,
  image: ImageIcon, imagePlus: ImagePlus, images: Images, inbox: Inbox,
  info: Info, layers: Layers, list: List, listChecks: ListChecks,
  listFilter: ListFilter, loader: LoaderCircle, locate: LocateFixed,
  locateSmall: Locate, map: Map, mapPin: MapPin, mapPinned: MapPinned,
  message: MessageCircle, minus: Minus, moon: Moon, navigation: Navigation,
  panelTop: PanelTop, paperclip: Paperclip, pencil: Pencil, plus: Plus,
  qr: QrCode, receipt: Receipt, refresh: RotateCcw, rotateCcw: RotateCcw,
  refreshCw: RefreshCw, satellite: Satellite, save: Save, scan: ScanLine,
  search: Search, send: Send, sendHorizontal: SendHorizontal,
  settings: Settings, share: Share2, shield: ShieldCheck,
  shieldOutline: Shield, sliders: SlidersHorizontal, smartphone: Smartphone,
  sparkles: Sparkles, star: Star, sun: Sun, table: Table2, tag: Tag,
  timer: Timer, trash: Trash2, triangleAlert: TriangleAlert, type: Type,
  user: User, users: Users, video: Video, wand: WandSparkles, wifi: Wifi,
  wifiOff: WifiOff, x: X, zoomIn: ZoomIn, zoomOut: ZoomOut,
} satisfies Record<string, ComponentType<LucideProps>>;

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.52 3.48A11.85 11.85 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.86 11.86 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44ZM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.64-.24-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.89 9.89Zm5.43-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

export type IconName = keyof typeof icons | 'whatsapp';

export default function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  if (name === 'whatsapp') {
    const { size, strokeWidth: _sw, absoluteStrokeWidth: _asw, ...rest } = props;
    const px = typeof size === 'number' ? size : typeof size === 'string' ? parseFloat(size) || 24 : 24;
    return <WhatsAppIcon width={px} height={px} {...(rest as SVGProps<SVGSVGElement>)} />;
  }
  const Component = icons[name as keyof typeof icons] ?? CircleHelp;
  return <Component aria-hidden="true" {...props} />;
}
