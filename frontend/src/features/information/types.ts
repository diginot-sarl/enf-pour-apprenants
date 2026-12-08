import type { RecordModel } from 'pocketbase'
import type { Course,Teacher } from '@/features/academics/types'
export interface Schedule extends RecordModel {title:string;promotion:string;start_date:string;end_date:string;original_file:string;files?:string[];source:string;is_verified:boolean}
export interface Session extends RecordModel {schedule:string;course:string;title:string;teachers:string[];starts_at:string;ends_at:string;location:string;notes:string;session_type:'course'|'event';status:'scheduled'|'cancelled'|'postponed';expand?:{teachers?:Teacher[];course?:Course}}
export interface Assignment extends RecordModel {title:string;course:string;teacher:string;instructions:string;files:string[];due_date:string;assignment_type:'individual'|'group'|'unspecified';submission_method:string;source:string;is_verified:boolean;published_at:string;expand?:{course?:Course;teacher?:Teacher}}
export interface Announcement extends RecordModel {title:string;content:string;category:string;audience:'all'|'promotions';promotions:string[];files:string[];source:string;is_pinned:boolean;is_verified:boolean;published_at:string}
export const announcementCategories:Record<string,string>={academic:'Académique',administrative:'Administration',exams:'Examens',schedule:'Horaires',events:'Événements',other:'Autres'}
