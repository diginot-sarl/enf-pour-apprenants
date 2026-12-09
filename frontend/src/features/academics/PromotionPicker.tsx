import {FormSelect,SelectOption} from '@/components/ui/select'
import { usePromotion } from './promotion-context'
import { promotionLabel } from './types'
export function PromotionPicker(){
  const {promotions,selected,select,isLoading,isError}=usePromotion()
  return <div className="space-y-1"><label htmlFor="promotion-picker" className="text-sm font-medium">Promotion</label><FormSelect id="promotion-picker" className="min-h-11 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground" disabled={isLoading||isError||!promotions.length} value={selected?.id??''} onChange={e=>select(e.target.value)}><SelectOption value="">Choisir une promotion</SelectOption>{promotions.map(p=><SelectOption key={p.id} value={p.id}>{p.name} — {promotionLabel(p)}{p.is_active?'':' (archivée)'}</SelectOption>)}</FormSelect></div>
}
