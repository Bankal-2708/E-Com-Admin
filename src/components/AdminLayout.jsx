import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, LogOut, Store, Users } from 'lucide-react'
import { useLogoutAdminMutation } from '../api/adminApi'

export default function AdminLayout() {
  const navigate = useNavigate()
  const [logoutAdmin, { isLoading }] = useLogoutAdminMutation()
  const user = (() => { try { return JSON.parse(localStorage.getItem('adminUser') || '{}') } catch { return {} } })()
  async function logout() {
    try { await logoutAdmin().unwrap() } catch { /* clear local session even if server is unavailable */ }
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminCookieSession')
    localStorage.removeItem('adminUser')
    navigate('/login', { replace: true })
  }
  const links = [{ to: '/', label: 'Overview', icon: LayoutDashboard, end: true }, { to: '/users', label: 'Users', icon: Users }, { to: '/sellers', label: 'Sellers', icon: Store }]
  return <div className="min-h-screen bg-gray-50 text-gray-950">
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-gray-200 bg-white lg:flex">
      <div className="border-b border-gray-100 px-5 py-5"><p className="text-lg font-bold">ORYANTA</p><p className="text-[11px] text-gray-500">Admin workspace</p></div>
      <nav className="space-y-1 p-4">{links.map(({ to, label, icon: Icon, end }) => <NavLink key={label} to={to} end={end} className={({ isActive }) => 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ' + (isActive ? 'bg-gray-950 text-white' : 'text-gray-600 hover:bg-gray-100')}><Icon size={18} />{label}</NavLink>)}</nav>
      <div className="mt-auto border-t border-gray-100 p-4"><p className="truncate text-sm font-semibold">{user.fullName || user.email || 'Administrator'}</p><button disabled={isLoading} onClick={logout} className="mt-3 inline-flex items-center gap-2 text-sm text-gray-600"><LogOut size={16} />Sign out</button></div>
    </aside>
    <div className="lg:pl-64"><header className="sticky top-0 z-20 flex h-[73px] items-center border-b border-gray-200 bg-white px-4 sm:px-8"><div><p className="text-sm font-semibold">Admin dashboard</p><p className="text-xs text-gray-500">Oryanta administration</p></div></header><main className="mx-auto max-w-7xl px-4 py-8 sm:px-8"><Outlet /></main></div>
  </div>
}
