import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LockKeyhole, Mail } from 'lucide-react'
import { useLoginAdminMutation } from '../api/adminApi'

export default function LoginPage() {
  const navigate = useNavigate()
  const [loginAdmin, { isLoading, error }] = useLoginAdminMutation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    try {
      const result = await loginAdmin({ email, password }).unwrap()
      const token = result.token || result.accessToken
      if (token) localStorage.setItem('adminToken', token)
      else localStorage.setItem('adminCookieSession', 'active')
      if (result.user) localStorage.setItem('adminUser', JSON.stringify(result.user))
      if ((result.user?.role || result.user?.userRole) !== 'admin') {
        localStorage.removeItem('adminToken')
        localStorage.removeItem('adminCookieSession')
        localStorage.removeItem('adminUser')
        setMessage('This account does not have admin access.')
        return
      }
      navigate('/', { replace: true })
    } catch (requestError) {
      setMessage(requestError?.data?.message || 'Could not sign in. Check your credentials and API URL.')
    }
  }

  return <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
    <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">Oryanta</p>
      <h1 className="mt-2 text-2xl font-semibold text-gray-950">Admin sign in</h1>
      <p className="mt-2 text-sm text-gray-500">Use an administrator account from the main application.</p>
      {(message || error) && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{message || error?.data?.message || 'Sign in failed.'}</p>}
      <label className="mt-6 block text-sm font-medium text-gray-700">Email
        <span className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-3"><Mail size={17} className="text-gray-400" /><input required type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} className="min-w-0 flex-1 outline-none" /></span>
      </label>
      <label className="mt-4 block text-sm font-medium text-gray-700">Password
        <span className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-3"><LockKeyhole size={17} className="text-gray-400" /><input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="min-w-0 flex-1 outline-none" /></span>
      </label>
      <button disabled={isLoading} className="mt-6 w-full rounded-xl bg-gray-950 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50">{isLoading ? 'Signing in…' : 'Sign in'}</button>
    </form>
  </main>
}
