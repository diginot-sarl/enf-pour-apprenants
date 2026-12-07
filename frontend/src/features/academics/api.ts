import { api } from '@/services/api'
import { pb } from '@/lib/pocketbase'
import { ClientResponseError } from 'pocketbase'
import type { AcademicYear, Cycle, Promotion, Course } from './types'
const failure = (error: unknown) => ({ error: { status: error instanceof ClientResponseError ? error.status : 0, message: 'Impossible de charger les données académiques.' } })
export const academicsApi = api.injectEndpoints({
  endpoints: builder => ({
    academicYears: builder.query<AcademicYear[], void>({ async queryFn() {
      try { return {data: await pb.collection('academic_years').getFullList<AcademicYear>({sort:'-name'})} } catch(e) { return failure(e) }
    }}),
    cycles: builder.query<Cycle[], void>({ async queryFn() {
      try { return {data: await pb.collection('cycles').getFullList<Cycle>({sort:'name'})} } catch(e) { return failure(e) }
    }}),
    promotions: builder.query<Promotion[], void>({ async queryFn() {
      try { return {data: await pb.collection('promotions').getFullList<Promotion>({sort:'-is_active,name',expand:'academic_year,cycle'})} } catch(e) { return failure(e) }
    }}),
    courses: builder.query<Course[], string>({ async queryFn(promotion) {
      try { return {data: await pb.collection('courses').getFullList<Course>({sort:'title',filter:pb.filter('promotion = {:id}',{id:promotion}),expand:'teachers'})} } catch(e) { return failure(e) }
    }}),
    course: builder.query<Course, string>({ async queryFn(id) {
      try { return {data:await pb.collection('courses').getOne<Course>(id,{expand:'teachers,promotion,promotion.cycle,promotion.academic_year'})} } catch(e) {return failure(e)}
    }}),
  }),
})
export const {useAcademicYearsQuery,useCyclesQuery,usePromotionsQuery,useCoursesQuery,useCourseQuery}=academicsApi
