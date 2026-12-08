import {createApi,fakeBaseQuery} from '@reduxjs/toolkit/query/react'
import type {AudienceStats} from './AudiencePage'
import type {RecordModel,ListResult} from 'pocketbase'
import {staff,errorMessage} from './client'
const failure=(e:unknown)=>({error:{message:errorMessage(e)}})
export const adminApi=createApi({reducerPath:'adminApi',baseQuery:fakeBaseQuery<{message:string}>(),tagTypes:['Admin'],endpoints:b=>({
 audience:b.query<AudienceStats,number>({async queryFn(days){try{return {data:await staff.send<AudienceStats>('/api/enf/admin/audience',{method:'GET',query:{days}})}}catch(e){return failure(e)}}}),
 list:b.query<ListResult<RecordModel>,{collection:string;page?:number;search?:string;filter?:string;sort?:string}>({async queryFn(a){try{const filter=[a.filter,a.search?staff.filter((['academic_years','cycles','promotions','teachers'].includes(a.collection)?'name':'title')+' ~ {:q}',{q:a.search}):''].filter(Boolean).join(' && ');return {data:await staff.collection(a.collection).getList(a.page||1,25,{filter,sort:a.sort||'-id'})}}catch(e){return failure(e)}},providesTags:['Admin']}),
 options:b.query<RecordModel[],string>({async queryFn(c){try{return {data:await staff.collection(c).getFullList({sort:'id'})}}catch(e){return failure(e)}},providesTags:['Admin']}),
 counts:b.query<Record<string,number>,string[]>({async queryFn(names){try{const entries=await Promise.all(names.map(async c=>[c,(await staff.collection(c).getList(1,1,{skipTotal:false,filter:['contributions','reports'].includes(c)?'status = "pending"':''})).totalItems] as const));return {data:Object.fromEntries(entries)}}catch(e){return failure(e)}},providesTags:['Admin']}),
 action:b.mutation<{id?:string;status?:string},{path:string;body:Record<string,unknown>}>({async queryFn(a){try{return {data:await staff.send<{id?:string;status?:string}>(a.path,{method:'POST',body:a.body})}}catch(e){return failure(e)}},invalidatesTags:['Admin']}),
 upload:b.mutation<{id:string},{path:string;body:FormData}>({async queryFn(a){try{return {data:await staff.send<{id:string}>(a.path,{method:'POST',body:a.body})}}catch(e){return failure(e)}},invalidatesTags:['Admin']})
})})
export const {useAudienceQuery,useListQuery,useOptionsQuery,useCountsQuery,useActionMutation,useUploadMutation}=adminApi
