import PocketBase from 'pocketbase'

// Same origin by default; development requests go through Vite's proxy.
export const pb = new PocketBase(import.meta.env.VITE_POCKETBASE_URL || window.location.origin)
pb.autoCancellation(false)
