import { useMemo, useState } from 'react'
import { Edit3, LockKeyhole, Plus, Search, ShieldCheck, Trash2, UnlockKeyhole, Users } from 'lucide-react'
import { useCreateAdminUserMutation, useDeleteAdminUserMutation, useGetAdminUsersQuery, useSetAdminUserBlockedMutation, useUpdateAdminUserMutation } from '../api/adminApi'

const blankForm = { name: '', email: '', role: 'customer', password: '' }
const inputClass = 'w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gray-400 focus:ring-2 focus:ring-gray-100'

export default function UsersPage() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [modalUser, setModalUser] = useState(undefined)
  const [form, setForm] = useState(blankForm)
  const [notice, setNotice] = useState('')
  const params = useMemo(() => ({ search, role, status }), [search, role, status])
  const { data, isLoading, error } = useGetAdminUsersQuery(params)
  const [createUser, createState] = useCreateAdminUserMutation()
  const [updateUser, updateState] = useUpdateAdminUserMutation()
  const [setBlocked] = useSetAdminUserBlockedMutation()
  const [deleteUser] = useDeleteAdminUserMutation()
  const users = data?.users || []
  const counts = data?.counts || { total: 0, customers: 0, sellers: 0, admins: 0, blocked: 0 }
  const currentId = (() => { try { const u = JSON.parse(localStorage.getItem('adminUser') || '{}'); return String(u.id || u._id || '') } catch { return '' } })()

  function edit(entry) {
    setModalUser(entry)
    setForm({ name: entry.name || entry.fullName || '', email: entry.email || '', role: entry.role || entry.userRole || 'customer', password: '' })
  }
  async function submit(event) {
    event.preventDefault()
    try {
      const body = { name: form.name.trim(), email: form.email.trim(), role: form.role }
      if (!modalUser || form.password) body.password = form.password
      if (modalUser) await updateUser({ id: modalUser.id || modalUser._id, ...body }).unwrap()
      else await createUser(body).unwrap()
      setModalUser(undefined)
      setNotice(modalUser ? 'User updated.' : 'User created.')
    } catch (requestError) { setNotice(requestError?.data?.message || 'Could not save user.') }
  }
  async function toggle(entry) {
    try { await setBlocked({ id: entry.id || entry._id, isBlocked: !entry.isBlocked, blockedReason: entry.isBlocked ? '' : 'Blocked by administrator' }).unwrap(); setNotice(entry.isBlocked ? 'User unblocked.' : 'User blocked.') }
    catch (requestError) { setNotice(requestError?.data?.message || 'Could not update user status.') }
  }
  async function remove(entry) {
    if (!window.confirm('Delete ' + (entry.name || entry.email) + '? This cannot be undone.')) return
    try { await deleteUser(entry.id || entry._id).unwrap(); setNotice('User deleted.') }
    catch (requestError) { setNotice(requestError?.data?.message || 'Could not delete user.') }
  }

  return <section>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-gray-500">Access and accounts</p><h1 className="mt-1 text-3xl font-semibold">Users</h1><p className="mt-2 text-sm text-gray-500">Manage Oryanta accounts, roles, and access.</p></div><button onClick={() => { setModalUser(null); setForm(blankForm) }} className="inline-flex items-center gap-2 rounded-xl bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white"><Plus size={17} />Add user</button></div>
    {notice && <p role="status" className="mb-4 rounded-xl bg-gray-100 px-4 py-3 text-sm">{notice}</p>}
    {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error.data?.message || 'Could not load users.'}</p>}
    <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">{[['Total users', counts.total, Users], ['Customers', counts.customers, Users], ['Sellers', counts.sellers, ShieldCheck], ['Admins', counts.admins, ShieldCheck], ['Blocked', counts.blocked, LockKeyhole]].map(([label, count, Icon]) => <article key={label} className="rounded-2xl border bg-white p-4"><div className="flex justify-between text-xs text-gray-500">{label}<Icon size={15} /></div><p className="mt-3 text-2xl font-semibold">{count}</p></article>)}</div>
    <div className="mb-3 grid gap-3 rounded-2xl border bg-white p-4 md:grid-cols-[1fr_170px_160px]"><label className="relative"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or email" className={inputClass + ' pl-9'} /></label><select value={role} onChange={e => setRole(e.target.value)} className={inputClass}><option value="">All roles</option><option value="customer">Customer</option><option value="seller">Seller</option><option value="admin">Admin</option></select><select value={status} onChange={e => setStatus(e.target.value)} className={inputClass}><option value="">All statuses</option><option value="active">Active</option><option value="blocked">Blocked</option></select></div>
    <div className="overflow-x-auto rounded-2xl border bg-white"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-5 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Created</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y">{isLoading ? <tr><td colSpan="5" className="p-12 text-center text-gray-500">Loading users…</td></tr> : users.map(entry => { const id = String(entry.id || entry._id); const self = id === currentId; const entryRole = entry.role || entry.userRole; return <tr key={id}><td className="px-5 py-4"><p className="font-semibold">{entry.name || entry.fullName}</p><p className="text-xs text-gray-500">{entry.email}</p>{self && <small>You</small>}</td><td className="px-4 py-4">{entryRole}</td><td className="px-4 py-4">{entry.isBlocked ? 'Blocked' : 'Active'}</td><td className="px-4 py-4">{entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : '—'}</td><td className="px-5 py-4"><div className="flex justify-end gap-2"><button aria-label="Edit user" onClick={() => edit(entry)} className="rounded-lg border p-2"><Edit3 size={15} /></button><button disabled={self} aria-label={entry.isBlocked ? 'Unblock user' : 'Block user'} onClick={() => toggle(entry)} className="rounded-lg border p-2 disabled:opacity-30">{entry.isBlocked ? <UnlockKeyhole size={15} /> : <LockKeyhole size={15} />}</button><button disabled={self} aria-label="Delete user" onClick={() => remove(entry)} className="rounded-lg border p-2 text-red-600 disabled:opacity-30"><Trash2 size={15} /></button></div></td></tr> })}{!isLoading && !users.length && <tr><td colSpan="5" className="p-12 text-center text-gray-500">No users match these filters.</td></tr>}</tbody></table></div>
    {modalUser !== undefined && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onMouseDown={e => { if (e.target === e.currentTarget) setModalUser(undefined) }}><form onSubmit={submit} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"><h2 className="text-xl font-semibold">{modalUser ? 'Edit user' : 'Add user'}</h2><label className="mt-4 block text-sm">Name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass + ' mt-1'} /></label><label className="mt-3 block text-sm">Email<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={inputClass + ' mt-1'} /></label><label className="mt-3 block text-sm">Role<select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className={inputClass + ' mt-1'}><option value="customer">Customer</option><option value="seller">Seller</option><option value="admin">Admin</option></select></label><label className="mt-3 block text-sm">Password{modalUser && <span className="text-gray-400"> (leave blank to keep current)</span>}<input required={!modalUser} minLength="6" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className={inputClass + ' mt-1'} /></label><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setModalUser(undefined)} className="rounded-xl border px-4 py-2">Cancel</button><button disabled={createState.isLoading || updateState.isLoading} className="rounded-xl bg-gray-950 px-4 py-2 text-white">{createState.isLoading || updateState.isLoading ? 'Saving…' : 'Save user'}</button></div></form></div>}
  </section>
}
