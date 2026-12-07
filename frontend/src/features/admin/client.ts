import PocketBase,{LocalAuthStore,ClientResponseError} from 'pocketbase'
export const staff=new PocketBase(import.meta.env.VITE_POCKETBASE_URL||window.location.origin,new LocalAuthStore('enf.staff'))
staff.autoCancellation(false)
export function errorMessage(e:unknown){if(e instanceof ClientResponseError){if(e.status===429)return 'Trop de requêtes. Réessayez plus tard.';if(e.status===403||e.status===401)return 'Accès non autorisé.';return e.response?.message||'Opération refusée.'}return e instanceof Error?e.message:'Opération impossible.'}
export function validStaff(){const r=staff.authStore.record;return staff.authStore.isValid&&r?.collectionName==='users'&&['admin','moderator'].includes(r.role)}
