import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import { adminApi } from '@/features/admin/api'
import { api } from '@/services/api'

export const store = configureStore({
  reducer: { [api.reducerPath]: api.reducer, [adminApi.reducerPath]:adminApi.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware,adminApi.middleware),
})
setupListeners(store.dispatch)
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
