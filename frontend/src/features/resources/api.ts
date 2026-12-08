import { api } from '@/services/api'
import { pb } from '@/lib/pocketbase'
import { ClientResponseError, type ListResult } from 'pocketbase'
import type { Category, Resource } from './types'
type Filters={promotion:string;course?:string;category?:Category|'';search?:string;page?:number;perPage?:number}
const failure=(e:unknown)=>({error:{status:e instanceof ClientResponseError?e.status:0,message:'Impossible de charger les supports.'}})
export const resourcesApi=api.enhanceEndpoints({addTagTypes:['Resources']}).injectEndpoints({endpoints:builder=>({
  resources:builder.query<ListResult<Resource>,Filters>({providesTags:['Resources'],async queryFn(args){
    try{
      const filters=[pb.filter('course.promotion = {:promotion} && status = "published"',{promotion:args.promotion})]
      if(args.course)filters.push(pb.filter('course = {:course}',{course:args.course}))
      if(args.category)filters.push(pb.filter('category = {:category}',{category:args.category}))
      if(args.search?.trim())filters.push(pb.filter('(title ~ {:term} || course.title ~ {:term} || original_name ~ {:term})',{term:args.search.trim()}))
      return {data:await pb.collection('resources').getList<Resource>(args.page??1,args.perPage??20,{filter:filters.join(' && '),sort:'-published_at,-created',expand:'course'})}
    }catch(e){return failure(e)}
  }}),
  resource:builder.query<Resource,string>({async queryFn(id){
    try{return {data:await pb.collection('resources').getOne<Resource>(id,{expand:'course,course.promotion,course.promotion.cycle,course.promotion.academic_year'})}}catch(e){return failure(e)}
  }})
})})
export const {useResourcesQuery,useResourceQuery}=resourcesApi
