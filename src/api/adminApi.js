import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  credentials: 'include',
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('adminToken')
    if (token) headers.set('Authorization', 'Bearer ' + token)
    return headers
  },
})

export const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery,
  tagTypes: ['Users', 'Sellers'],
  endpoints: (builder) => ({
    loginAdmin: builder.mutation({
      query: (credentials) => ({ url: '/api/auth/login', method: 'POST', body: credentials }),
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          const token = data.token || data.accessToken
          if (token) localStorage.setItem('adminToken', token)
          else localStorage.setItem('adminCookieSession', 'active')
          if (data.user) localStorage.setItem('adminUser', JSON.stringify(data.user))
        } catch { /* mutation error is exposed to the component */ }
      },
    }),
    logoutAdmin: builder.mutation({
      query: () => ({ url: '/api/auth/logout', method: 'POST' }),
      async onQueryStarted(_arg, { queryFulfilled }) {
        try { await queryFulfilled } finally {
          localStorage.removeItem('adminToken')
          localStorage.removeItem('adminCookieSession')
          localStorage.removeItem('adminUser')
        }
      },
    }),
    getAdminUsers: builder.query({
      query: (params = {}) => ({ url: '/api/admin/users', params }),
      providesTags: ['Users'],
    }),
    createAdminUser: builder.mutation({
      query: (body) => ({ url: '/api/admin/users', method: 'POST', body }),
      invalidatesTags: ['Users'],
    }),
    updateAdminUser: builder.mutation({
      query: ({ id, ...body }) => ({ url: '/api/admin/users/' + id, method: 'PUT', body }),
      invalidatesTags: ['Users'],
    }),
    setAdminUserBlocked: builder.mutation({
      query: ({ id, ...body }) => ({ url: '/api/admin/users/' + id + '/block', method: 'PATCH', body }),
      invalidatesTags: ['Users'],
    }),
    deleteAdminUser: builder.mutation({
      query: (id) => ({ url: '/api/admin/users/' + id, method: 'DELETE' }),
      invalidatesTags: ['Users'],
    }),
    getAdminSellers: builder.query({
      query: () => '/api/admin/sellers',
      providesTags: ['Sellers'],
    }),
    setAdminSellerBlocked: builder.mutation({
      query: ({ id, ...body }) => ({ url: '/api/admin/sellers/' + id + '/block', method: 'PATCH', body }),
      invalidatesTags: ['Sellers'],
    }),
    setAdminProductActive: builder.mutation({
      query: ({ id, isActive }) => ({ url: '/api/admin/sellers/products/' + id + '/toggle-active', method: 'PATCH', body: { isActive } }),
      invalidatesTags: ['Sellers'],
    }),
    deleteAdminProduct: builder.mutation({
      query: (id) => ({ url: '/api/admin/sellers/products/' + id, method: 'DELETE' }),
      invalidatesTags: ['Sellers'],
    }),
  }),
})

export const {
  useLoginAdminMutation,
  useLogoutAdminMutation,
  useGetAdminUsersQuery,
  useCreateAdminUserMutation,
  useUpdateAdminUserMutation,
  useSetAdminUserBlockedMutation,
  useDeleteAdminUserMutation,
  useGetAdminSellersQuery,
  useSetAdminSellerBlockedMutation,
  useSetAdminProductActiveMutation,
  useDeleteAdminProductMutation,
} = adminApi
