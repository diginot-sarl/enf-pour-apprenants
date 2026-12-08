import {api} from '@/services/api'
import {pb} from '@/lib/pocketbase'
import {ClientResponseError} from 'pocketbase'
export type Receipt={id:string;status:'pending'|'published';published_id?:string}
function failure(e:unknown){const status=e instanceof ClientResponseError?e.status:0;const detail=e instanceof ClientResponseError&&typeof e.response?.message==='string'?e.response.message:'';return {error:{status,message:status===429?'Trop de demandes. Réessayez dans une minute.':status===403?(detail||'Les contributions sont désactivées ou non autorisées.'):status===400?(detail||'Vérifiez les informations et le fichier : format, doublon ou données invalides.'):'La demande n’a pas pu être envoyée.'}}}
export const contributionApi=api.injectEndpoints({endpoints:b=>({
 contribute:b.mutation<Receipt,FormData>({async queryFn(body){try{return {data:await pb.send<Receipt>('/api/enf/contribute',{method:'POST',body})}}catch(e){return failure(e)}}}),
 report:b.mutation<Receipt,{target_type:string;target_id:string;reason:string}>({async queryFn(body){try{return {data:await pb.send<Receipt>('/api/enf/report',{method:'POST',body})}}catch(e){return failure(e)}}})
})})
export const {useContributeMutation,useReportMutation}=contributionApi
