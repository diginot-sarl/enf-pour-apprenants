import { api } from '@/services/api'
import { pb } from '@/lib/pocketbase'
import { ClientResponseError } from 'pocketbase'
import type { Schedule,Session,Assignment,Announcement } from './types'
import {dayStart,shiftDay} from './dates'
const failure=(e:unknown)=>({error:{status:e instanceof ClientResponseError?e.status:0,message:'Informations académiques indisponibles.'}})
export const informationApi=api.injectEndpoints({endpoints:b=>({
 schedules:b.query<Schedule[],{promotion:string;start:string;end:string}>({async queryFn(a){
  try{return {data:await pb.collection('schedules').getFullList<Schedule>({filter:pb.filter('promotion = {:p} && end_date >= {:start} && start_date < {:end}',{p:a.promotion,start:dayStart(a.start),end:dayStart(shiftDay(a.end,1))}),sort:'start_date'})}}catch(e){return failure(e)}
 }}),
 sessions:b.query<Session[],{promotion:string;start:string;end:string;course?:string}>({async queryFn(a){
  try{let filter=pb.filter('schedule.promotion = {:p} && starts_at >= {:start} && starts_at < {:end}',{p:a.promotion,start:dayStart(a.start),end:dayStart(shiftDay(a.end,1))})
  if(a.course)filter+=' && '+pb.filter('course = {:c}',{c:a.course})
  return {data:await pb.collection('schedule_sessions').getFullList<Session>({filter,sort:'starts_at',expand:'teachers,course'})}}catch(e){return failure(e)}
 }}),
 assignments:b.query<Assignment[],{promotion:string;course?:string}>({async queryFn(a){
  try{let filter=pb.filter('course.promotion = {:p}',{p:a.promotion});if(a.course)filter+=' && '+pb.filter('course = {:c}',{c:a.course})
  return {data:await pb.collection('assignments').getFullList<Assignment>({filter,sort:'due_date',expand:'course,teacher'})}}catch(e){return failure(e)}
 }}),
 assignment:b.query<Assignment,string>({async queryFn(id){try{return {data:await pb.collection('assignments').getOne<Assignment>(id,{expand:'course,teacher,course.promotion'})}}catch(e){return failure(e)}}}),
 announcements:b.query<Announcement[],string>({async queryFn(promotion){
  try{const filter=promotion?pb.filter('(audience = "all" || (audience = "promotions" && promotions ?= {:promotion}))',{promotion}):'audience = "all"'
      const records=await pb.collection('announcements').getFullList<Announcement>({filter,sort:'-is_pinned,-published_at,-created'})
  return {data:records.filter(x=>x.audience==='all'||(x.audience==='promotions'&&x.promotions.includes(promotion)))}}catch(e){return failure(e)}
 }}),
 announcement:b.query<Announcement,string>({async queryFn(id){try{return {data:await pb.collection('announcements').getOne<Announcement>(id)}}catch(e){return failure(e)}}})
})})
export const {useSchedulesQuery,useSessionsQuery,useAssignmentsQuery,useAssignmentQuery,useAnnouncementsQuery,useAnnouncementQuery}=informationApi
