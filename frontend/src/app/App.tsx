import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './providers/AuthProvider'
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { DashboardLayout } from '../features/dashboard/layouts/DashboardLayout'
import { DashboardPage } from '../features/dashboard/pages/DashboardPage'
import { AdminAgentsPage } from '../features/admin/pages/AdminAgentsPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<LoginPage />} path="/login" />
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />} path="/">
              <Route element={<DashboardPage />} index />
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route element={<AdminAgentsPage />} path="admin/agents" />
              </Route>
            </Route>
          </Route>
          <Route element={<Navigate replace to="/" />} path="*" />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
