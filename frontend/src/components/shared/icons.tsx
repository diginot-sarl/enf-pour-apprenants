import svg0 from 'bootstrap-icons/icons/search.svg?raw'
import svg1 from 'bootstrap-icons/icons/house-door.svg?raw'
import svg2 from 'bootstrap-icons/icons/mortarboard.svg?raw'
import svg3 from 'bootstrap-icons/icons/book.svg?raw'
import svg4 from 'bootstrap-icons/icons/journal-text.svg?raw'
import svg5 from 'bootstrap-icons/icons/calendar3.svg?raw'
import svg6 from 'bootstrap-icons/icons/clipboard-check.svg?raw'
import svg7 from 'bootstrap-icons/icons/megaphone.svg?raw'
import svg8 from 'bootstrap-icons/icons/upload.svg?raw'
import svg9 from 'bootstrap-icons/icons/info-circle.svg?raw'
import svg10 from 'bootstrap-icons/icons/grid.svg?raw'
import svg11 from 'bootstrap-icons/icons/people.svg?raw'
import svg12 from 'bootstrap-icons/icons/shield-check.svg?raw'
import svg13 from 'bootstrap-icons/icons/gear.svg?raw'
import svg14 from 'bootstrap-icons/icons/flag.svg?raw'
import svg15 from 'bootstrap-icons/icons/list.svg?raw'
import svg16 from 'bootstrap-icons/icons/x-lg.svg?raw'
import svg17 from 'bootstrap-icons/icons/plus-lg.svg?raw'
import svg18 from 'bootstrap-icons/icons/arrow-left-right.svg?raw'
import svg19 from 'bootstrap-icons/icons/exclamation-circle.svg?raw'
import svg20 from 'bootstrap-icons/icons/inbox.svg?raw'
import svg21 from 'bootstrap-icons/icons/arrow-clockwise.svg?raw'
import svg22 from 'bootstrap-icons/icons/sun.svg?raw'
import svg23 from 'bootstrap-icons/icons/moon.svg?raw'
import svg24 from 'bootstrap-icons/icons/display.svg?raw'
import svg25 from 'bootstrap-icons/icons/share.svg?raw'
import svg26 from 'bootstrap-icons/icons/copy.svg?raw'
import svg27 from 'bootstrap-icons/icons/arrow-right.svg?raw'
import svg28 from 'bootstrap-icons/icons/chevron-right.svg?raw'
import svg29 from 'bootstrap-icons/icons/chevron-left.svg?raw'
import svg30 from 'bootstrap-icons/icons/person.svg?raw'
import svg31 from 'bootstrap-icons/icons/download.svg?raw'
import svg32 from 'bootstrap-icons/icons/box-arrow-up-right.svg?raw'
import svg33 from 'bootstrap-icons/icons/file-earmark-text.svg?raw'
import svg34 from 'bootstrap-icons/icons/check-circle.svg?raw'
import svg35 from 'bootstrap-icons/icons/grid-3x3-gap.svg?raw'
import svg36 from 'bootstrap-icons/icons/list-ul.svg?raw'
import svg37 from 'bootstrap-icons/icons/pin-angle.svg?raw'
import svg38 from 'bootstrap-icons/icons/geo-alt.svg?raw'
import svg39 from 'bootstrap-icons/icons/trash.svg?raw'
import svg40 from 'bootstrap-icons/icons/wifi-off.svg?raw'
import svg41 from 'bootstrap-icons/icons/heart-fill.svg?raw'
import svg42 from 'bootstrap-icons/icons/envelope.svg?raw'
import svg43 from 'bootstrap-icons/icons/telephone.svg?raw'
import svg44 from 'bootstrap-icons/icons/check-lg.svg?raw'
import svg45 from 'bootstrap-icons/icons/box-arrow-right.svg?raw'
import svg46 from 'bootstrap-icons/icons/file-earmark.svg?raw'
import svg47 from 'bootstrap-icons/icons/chevron-down.svg?raw'
import svg48 from 'bootstrap-icons/icons/clock.svg?raw'
import svg49 from 'bootstrap-icons/icons/lock.svg?raw'
import svg50 from 'bootstrap-icons/icons/file-earmark-spreadsheet.svg?raw'
import svg51 from 'bootstrap-icons/icons/question-circle.svg?raw'
import svg52 from 'bootstrap-icons/icons/three-dots.svg?raw'
import svg53 from 'bootstrap-icons/icons/layout-sidebar.svg?raw'
import svg54 from 'bootstrap-icons/icons/calendar.svg?raw'
import svg55 from 'bootstrap-icons/icons/arrow-left.svg?raw'
import svg56 from 'bootstrap-icons/icons/bar-chart-line.svg?raw'
import type {HTMLAttributes,ComponentType} from 'react'
type Props=HTMLAttributes<HTMLElement>&{size?:number|string;strokeWidth?:number|string;color?:string;absoluteStrokeWidth?:boolean}
export type BootstrapIcon=ComponentType<Props>
export type LucideIcon=BootstrapIcon
function icon(name:string,svg:string):BootstrapIcon{return function Icon({size=20,className='',style,color,strokeWidth:_stroke,absoluteStrokeWidth:_absolute,...props}){return <i {...props} aria-hidden={props['aria-label']?undefined:true} className={'bi bi-'+name+' enf-icon '+className} style={{fontSize:size,width:size,height:size,color,...style}} dangerouslySetInnerHTML={{__html:svg}}/>}}
export const Search=icon('search',svg0)
export const House=icon('house-door',svg1)
export const GraduationCap=icon('mortarboard',svg2)
export const BookOpen=icon('book',svg3)
export const Library=icon('journal-text',svg4)
export const CalendarDays=icon('calendar3',svg5)
export const ClipboardList=icon('clipboard-check',svg6)
export const Megaphone=icon('megaphone',svg7)
export const Upload=icon('upload',svg8)
export const Info=icon('info-circle',svg9)
export const LayoutDashboard=icon('grid',svg10)
export const Users=icon('people',svg11)
export const ShieldCheck=icon('shield-check',svg12)
export const Settings=icon('gear',svg13)
export const Flag=icon('flag',svg14)
export const Menu=icon('list',svg15)
export const X=icon('x-lg',svg16)
export const Plus=icon('plus-lg',svg17)
export const ArrowLeftRight=icon('arrow-left-right',svg18)
export const AlertCircle=icon('exclamation-circle',svg19)
export const Inbox=icon('inbox',svg20)
export const RefreshCw=icon('arrow-clockwise',svg21)
export const Sun=icon('sun',svg22)
export const Moon=icon('moon',svg23)
export const Monitor=icon('display',svg24)
export const Share2=icon('share',svg25)
export const Copy=icon('copy',svg26)
export const ArrowRight=icon('arrow-right',svg27)
export const ChevronRight=icon('chevron-right',svg28)
export const ChevronLeft=icon('chevron-left',svg29)
export const UserRound=icon('person',svg30)
export const Download=icon('download',svg31)
export const ExternalLink=icon('box-arrow-up-right',svg32)
export const FileText=icon('file-earmark-text',svg33)
export const CheckCircle2=icon('check-circle',svg34)
export const LayoutGrid=icon('grid-3x3-gap',svg35)
export const List=icon('list-ul',svg36)
export const Pin=icon('pin-angle',svg37)
export const MapPin=icon('geo-alt',svg38)
export const Trash2=icon('trash',svg39)
export const WifiOff=icon('wifi-off',svg40)
export const Heart=icon('heart-fill',svg41)
export const Envelope=icon('envelope',svg42)
export const Telephone=icon('telephone',svg43)
export const Check=icon('check-lg',svg44)
export const LogOut=icon('box-arrow-right',svg45)
export const File=icon('file-earmark',svg46)
export const ChevronDown=icon('chevron-down',svg47)
export const Clock=icon('clock',svg48)
export const LockKeyhole=icon('lock',svg49)
export const FileSpreadsheet=icon('file-earmark-spreadsheet',svg50)
export const CircleHelp=icon('question-circle',svg51)
export const MoreHorizontal=icon('three-dots',svg52)
export const PanelLeft=icon('layout-sidebar',svg53)
export const CircleCheck=icon('check-circle',svg34)
export const Calendar=icon('calendar',svg54)
export const ArrowLeft=icon('arrow-left',svg55)

export const BarChart=icon('bar-chart-line',svg56)
