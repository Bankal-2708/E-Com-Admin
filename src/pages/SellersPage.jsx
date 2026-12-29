import { useState } from 'react'
import { Archive, Eye, EyeOff, Package, ShieldCheck, Store, Trash2 } from 'lucide-react'
import { useDeleteAdminProductMutation, useGetAdminSellersQuery, useSetAdminProductActiveMutation, useSetAdminSellerBlockedMutation } from '../api/adminApi'

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const formatMoney = (value) => money.format(Number(value) || 0)
const productValues = (input) => Array.isArray(input) ? input : []

export default function SellersPage() {
  const { data, isLoading, error } = useGetAdminSellersQuery()
  const [setBlocked, blockState] = useSetAdminSellerBlockedMutation()
  const [setProductActive, activeState] = useSetAdminProductActiveMutation()
  const [deleteProduct, deleteState] = useDeleteAdminProductMutation()
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [expanded, setExpanded] = useState({})
  const sellers = (data?.sellers || []).filter(seller => !search || (seller.name + ' ' + seller.email + ' ' + productValues(seller.products).map(p => p.name).join(' ')).toLowerCase().includes(search.toLowerCase()))
  const summary = data?.summary || { totalSellers: 0, activeSellers: 0, blockedSellers: 0, totalProducts: 0, lowStockSellers: 0, emptySellers: 0 }
  async function block(seller) {
    try { const result = await setBlocked({ id: seller.id || seller._id, isBlocked: !seller.isBlocked, blockedReason: seller.isBlocked ? '' : 'Blocked by administrator', hideActiveProducts: !seller.isBlocked }).unwrap(); setNotice(result.message || 'Seller status updated.') }
    catch (requestError) { setNotice(requestError?.data?.message || 'Could not update seller.') }
  }
  async function toggleProduct(product) {
    try { await setProductActive({ id: product.id || product._id, isActive: !product.isActive }).unwrap(); setNotice(product.isActive ? 'Product hidden.' : 'Product is visible.') }
    catch (requestError) { setNotice(requestError?.data?.message || 'Could not update product.') }
  }
  async function removeProduct(product) {
    if (!window.confirm('Delete ' + product.name + '? This cannot be undone.')) return
    try { await deleteProduct(product.id || product._id).unwrap(); setNotice('Product deleted.') }
    catch (requestError) { setNotice(requestError?.data?.message || 'Could not delete product.') }
  }
  return <section>
    <div className="mb-6"><p className="text-sm text-gray-500">Seller accounts and catalog health</p><h1 className="mt-1 text-3xl font-semibold">Sellers</h1><p className="mt-2 text-sm text-gray-500">Review seller access, inventory, and product visibility.</p></div>
    {notice && <p role="status" className="mb-4 rounded-xl bg-gray-100 px-4 py-3 text-sm">{notice}</p>}
    {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error.data?.message || 'Could not load sellers.'}</p>}
    <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-5">{[['Total sellers', summary.totalSellers, Store], ['Active sellers', summary.activeSellers, ShieldCheck], ['Blocked sellers', summary.blockedSellers, ShieldCheck], ['Listed products', summary.totalProducts, Package], ['Empty sellers', summary.emptySellers, Archive]].map(([label, value, Icon]) => <article key={label} className="rounded-2xl border bg-white p-4"><div className="flex justify-between text-xs text-gray-500">{label}<Icon size={16} /></div><p className="mt-3 text-xl font-semibold">{value}</p></article>)}</div>
    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search sellers or products" className="mb-4 w-full rounded-xl border bg-white px-4 py-3 text-sm sm:max-w-md" />
    {isLoading ? <div className="rounded-2xl border bg-white p-12 text-center text-gray-500">Loading sellers…</div> : !sellers.length ? <div className="rounded-2xl border bg-white p-12 text-center text-gray-500">No sellers found.</div> : <div className="space-y-3">{sellers.map(seller => { const id = String(seller.id || seller._id); const products = productValues(seller.products); const stats = seller.stats || {}; const isExpanded = Boolean(expanded[id]); return <article key={id} className="overflow-hidden rounded-2xl border bg-white"><div className="flex flex-wrap items-center justify-between gap-3 p-4"><button onClick={() => setExpanded({ ...expanded, [id]: !isExpanded })} className="text-left"><span className="block font-semibold">{seller.name}</span><span className="text-xs text-gray-500">{seller.email} · {stats.totalProducts || 0} products · {seller.isBlocked ? 'Blocked' : 'Active'}</span></button><button disabled={blockState.isLoading} onClick={() => block(seller)} className={'rounded-xl border px-3 py-2 text-sm ' + (seller.isBlocked ? 'text-emerald-700' : 'text-red-700')}>{seller.isBlocked ? 'Unblock seller' : 'Block seller'}</button></div>
    {isExpanded && <div className="border-t p-4"><div className="mb-3 grid grid-cols-2 gap-2 text-xs text-gray-500 sm:grid-cols-4"><span>Active products: {stats.activeProducts || 0}</span><span>Inactive: {stats.inactiveProducts || 0}</span><span>Low stock: {stats.lowStockCount || 0}</span><span>Inventory: {formatMoney(stats.inventoryValue)}</span></div>{!products.length ? <p className="py-5 text-sm text-gray-500">No products.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="text-xs text-gray-500"><tr><th className="py-2">Product</th><th>Price</th><th>Stock</th><th>Status</th><th className="text-right">Actions</th></tr></thead><tbody className="divide-y">{products.map(product => <tr key={product.id || product._id}><td className="py-3"><div className="flex items-center gap-3">{product.images?.[0] && <img src={product.images[0]} alt="" className="h-10 w-10 rounded-lg object-cover" />}<span>{product.name}</span></div></td><td>{formatMoney(product.discountPrice || product.price)}</td><td>{product.stock ?? 0}</td><td>{product.isActive ? 'Visible' : 'Hidden'}</td><td><div className="flex justify-end gap-2"><button disabled={activeState.isLoading} onClick={() => toggleProduct(product)} title={product.isActive ? 'Hide product' : 'Show product'} className="rounded-lg border p-2">{product.isActive ? <EyeOff size={15} /> : <Eye size={15} />}</button><button disabled={deleteState.isLoading} onClick={() => removeProduct(product)} title="Delete product" className="rounded-lg border p-2 text-red-600"><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>}</div>}</article> })}</div>}
  </section>
}
