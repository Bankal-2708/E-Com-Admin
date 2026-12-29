import { configureStore } from '@reduxjs/toolkit'
import { adminApi } from '../api/adminApi'

export const store = configureStore({
  reducer: { [adminApi.reducerPath]: adminApi.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(adminApi.middleware),
})
