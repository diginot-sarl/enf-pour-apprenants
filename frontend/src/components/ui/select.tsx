import * as SelectPrimitive from '@radix-ui/react-select'
import {Children,createContext,isValidElement,useContext,useEffect,useId,useRef,useState,type ReactNode,type ReactElement} from 'react'
import {Check,ChevronDown} from '@/components/shared/icons'
function ChevronUpCompat({size}:{size:number}){return <span className="inline-flex rotate-180"><ChevronDown size={size}/></span>}
import {cn} from '@/lib/utils'

// shadcn/ui Select styling on Radix primitives. The wrapper preserves existing
// form semantics, empty values and the controlled options of academic filters.
export const Select=SelectPrimitive.Root
export const SelectValue=SelectPrimitive.Value
export function SelectTrigger({className,children,...props}:React.ComponentProps<typeof SelectPrimitive.Trigger>){
 return <SelectPrimitive.Trigger {...props} data-enf-select="" className={cn('flex min-h-11 min-w-0 w-full items-center justify-between gap-2 rounded-md border border-input bg-card px-3 py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-muted-foreground',className)}><span className="min-w-0 flex-1 truncate">{children}</span><SelectPrimitive.Icon asChild><ChevronDown size={16} className="shrink-0 text-muted-foreground"/></SelectPrimitive.Icon></SelectPrimitive.Trigger>
}
export const SelectPortalContext=createContext<HTMLElement|null>(null)
export function SelectContent({children,...props}:React.ComponentProps<typeof SelectPrimitive.Content>){
 const container=useContext(SelectPortalContext)
 return <SelectPrimitive.Portal container={container??undefined}><SelectPrimitive.Content {...props} position="popper" sideOffset={5} className="z-[100] min-w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-24px)] overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-lg"><SelectPrimitive.ScrollUpButton className="flex justify-center py-1"><ChevronUpCompat size={16}/></SelectPrimitive.ScrollUpButton><SelectPrimitive.Viewport className="max-h-[min(18rem,var(--radix-select-content-available-height))] p-1">{children}</SelectPrimitive.Viewport><SelectPrimitive.ScrollDownButton className="flex justify-center py-1"><ChevronDown size={16}/></SelectPrimitive.ScrollDownButton></SelectPrimitive.Content></SelectPrimitive.Portal>
}
export function SelectItem({children,...props}:React.ComponentProps<typeof SelectPrimitive.Item>){
 return <SelectPrimitive.Item {...props} data-value={props.value} className="relative flex min-h-10 cursor-default select-none items-center rounded-sm py-2 pl-8 pr-3 text-sm outline-none data-[highlighted]:bg-accent data-[disabled]:opacity-50"><span className="absolute left-2 flex items-center"><SelectPrimitive.ItemIndicator><Check size={16}/></SelectPrimitive.ItemIndicator></span><SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText></SelectPrimitive.Item>
}
type OptionProps={value:string|number;children?:ReactNode;disabled?:boolean}
export function SelectOption(_props:OptionProps){return null}
type ChoiceEvent={target:{value:string;selectedOptions:{value:string}[]}}
type FormSelectProps={children:ReactNode;value?:string|number|string[];defaultValue?:string|number;name?:string;id?:string;className?:string;required?:boolean;disabled?:boolean;multiple?:boolean;size?:number;onChange?:(event:ChoiceEvent)=>void|Promise<void>;'aria-label'?:string}
const EMPTY='__enf_empty__'
function optionsOf(children:ReactNode):OptionProps[]{
 return Children.toArray(children).flatMap(child=>isValidElement(child)&&child.type===SelectOption?[(child as ReactElement<OptionProps>).props]:[])
}
export function FormSelect({children,value,defaultValue,name,id,className,required,disabled,multiple,onChange,'aria-label':label}:FormSelectProps){
 const options=optionsOf(children),generated=useId(),triggerId=id||generated
 const initial=()=>String(defaultValue??options[0]?.value??'')
 const [local,setLocal]=useState(initial),[touched,setTouched]=useState(false)
 const wrapper=useRef<HTMLDivElement>(null)
 // For uncontrolled fields with asynchronously loaded options, behave like a
 // native field: select the first option once available, until edited/reset.
 const current=String(value??(touched?local:defaultValue??options[0]?.value??''))
 useEffect(()=>{const form=wrapper.current?.closest('form');if(!form)return;const reset=()=>{setLocal(initial());setTouched(false)};form.addEventListener('reset',reset);return()=>form.removeEventListener('reset',reset)},[defaultValue,options[0]?.value])
 const change=(next:string,selected:string[]=[next])=>{if(value===undefined){setLocal(next);setTouched(true)}void onChange?.({target:{value:next,selectedOptions:selected.map(value=>({value}))}})}
 const selected=Array.isArray(value)?value:[]
 if(multiple)return <div ref={wrapper} className="relative min-w-0"><details className={cn('rounded-md border border-input bg-card text-sm',disabled&&'pointer-events-none opacity-50')}><summary id={triggerId} aria-label={label} className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 py-2"><span className="min-w-0 flex-1 truncate">{selected.length?selected.length+' sélectionné(s)':'Choisir'}</span><ChevronDown size={16}/></summary><div role="group" aria-label={label||'Choix multiples'} className="max-h-56 space-y-1 overflow-auto border-t border-border p-2">{options.map(o=>{const key=String(o.value);return <div key={key} className="flex items-center gap-2 rounded-sm px-2 py-2 hover:bg-accent"><input id={triggerId+'-'+key} type="checkbox" checked={selected.includes(key)} disabled={disabled||o.disabled} onChange={e=>change(key,e.target.checked?[...selected,key]:selected.filter(x=>x!==key))}/><label htmlFor={triggerId+'-'+key} className="flex-1 cursor-pointer">{o.children}</label>{name&&selected.includes(key)&&<input type="hidden" name={name} value={key} disabled={disabled}/>}</div>})}</div></details></div>
 const empty=options.find(o=>String(o.value)==='')
 const mapped=current===''?(required?'':EMPTY):current
 const available=options.some(o=>String(o.value)===current)
 return <div ref={wrapper} className="min-w-0"><Select value={available?mapped:''} disabled={disabled} required={required} onValueChange={v=>change(v===EMPTY?'':v)}><SelectTrigger id={triggerId} aria-label={label} className={className}><SelectValue placeholder={empty?.children||'Choisir'}/></SelectTrigger><SelectContent>{options.filter(o=>!required||String(o.value)!=='').map(o=><SelectItem key={String(o.value)||EMPTY} value={String(o.value)||EMPTY} disabled={o.disabled}>{o.children}</SelectItem>)}</SelectContent></Select>{name&&<input type="hidden" name={name} value={available?current:''} disabled={disabled}/>}</div>
}
