import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import { ClientResponseError } from 'pocketbase'
import { pb } from '@/lib/pocketbase'

type ApiError = { status: number; message: string }
type Health = { code: number; message: string }
export const api = createApi({
  reducerPath: 'enfApi',
  baseQuery: fakeBaseQuery<ApiError>(),
  endpoints: (builder) => ({
    health: builder.query<Health, void>({
      async queryFn() {
        try {
          const data = await pb.health.check()
          return { data: { code: data.code, message: data.message } }
        } catch (error) {
          return { error: {
            status: error instanceof ClientResponseError ? error.status : 0,
            message: 'Connexion au serveur indisponible.',
          } }
        }
      },
    }),
  }),
})
export const { useHealthQuery } = api
