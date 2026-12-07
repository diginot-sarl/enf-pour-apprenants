import PocketBase,{BaseAuthStore} from 'pocketbase'
// Public reads must never inherit a staff or legacy localStorage token.
export const pb = new PocketBase(import.meta.env.VITE_POCKETBASE_URL || window.location.origin,new BaseAuthStore())
pb.autoCancellation(false)
