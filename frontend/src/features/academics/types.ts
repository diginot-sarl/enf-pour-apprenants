import type { RecordModel } from 'pocketbase'
export interface AcademicYear extends RecordModel { name: string; is_active: boolean }
export interface Cycle extends RecordModel { name: string; is_active: boolean }
export interface Teacher extends RecordModel { name: string; academic_title: string }
export interface Promotion extends RecordModel {
  name: string; slug: string; academic_year: string; cycle: string; description: string; is_active: boolean
  expand?: { academic_year?: AcademicYear; cycle?: Cycle }
}
export interface Course extends RecordModel {
  title: string; slug: string; promotion: string; teachers: string[]; description: string
  status: 'planned' | 'ongoing' | 'completed' | ''
  expand?: { teachers?: Teacher[]; promotion?: Promotion }
}
export function promotionLabel(p: Promotion) {
  return [p.expand?.cycle?.name, p.expand?.academic_year?.name].filter(Boolean).join(' · ')
}
