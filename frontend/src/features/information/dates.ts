const zone='Africa/Kinshasa'
export const parseDate=(s:string)=>new Date(s.replace(' ','T'))
export const dayKey=(value:string|Date)=>new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(typeof value==='string'?parseDate(value):value)
export const dayLabel=(value:string)=>new Intl.DateTimeFormat('fr-FR',{timeZone:zone,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(parseDate(value))
export const hourLabel=(value:string)=>new Intl.DateTimeFormat('fr-FR',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(parseDate(value))
export const dateLabel=(value:string)=>value?new Intl.DateTimeFormat('fr-FR',{timeZone:zone,dateStyle:'medium'}).format(parseDate(value)):''
export function shiftDay(day:string,n:number){return new Date(Date.parse(day+'T12:00:00Z')+n*86400000).toISOString().slice(0,10)}
export function monday(day:string){const d=new Date(day+'T12:00:00Z');return shiftDay(day,-((d.getUTCDay()+6)%7))}
export function dayStart(day:string){return new Date(day+'T00:00:00+01:00').toISOString().replace('T',' ')}
export function deadline(value:string,now=new Date()){
 const d=parseDate(value)
 if(d.getTime()<=now.getTime())return {label:'Échéance dépassée',color:'text-muted-foreground'}
 if(dayKey(d)===dayKey(now))return {label:'À remettre aujourd’hui',color:'text-destructive'}
 if(d.getTime()-now.getTime()<=3*86400000)return {label:'Échéance proche',color:'text-warning'}
 return {label:'Échéance à venir',color:'text-success'}
}
