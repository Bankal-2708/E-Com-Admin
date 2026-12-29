import { Navigate, Outlet } from 'react-router-dom'

export default function ProtectedRoute() {
  const hasSession = Boolean(localStorage.getItem('adminToken') || localStorage.getItem('adminCookieSession'))
  return hasSession ? <Outlet /> : <Navigate to="/login" replace />
}
