import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '../../features/auth/components/ProtectedRoute'
import { LoginPage } from '../../features/auth/pages/LoginPage'
import { AdminAgentsPage } from '../../features/admin/pages/AdminAgentsPage'
import { DashboardLayout } from '../../features/dashboard/layouts/DashboardLayout'
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage'
import { TicketDetailsPage } from '../../features/tickets/pages/TicketDetailsPage'
import { TicketsPage } from '../../features/tickets/pages/TicketsPage'
import { GmailSettingsPage } from '../../features/gmail/pages/GmailSettingsPage'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<LoginPage />} path="/login" />
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />} path="/">
            <Route element={<DashboardPage />} index />
            <Route element={<TicketsPage />} path="tickets" />
            <Route element={<TicketDetailsPage />} path="tickets/:ticketId" />
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<AdminAgentsPage />} path="admin/agents" />
              <Route element={<GmailSettingsPage />} path="admin/gmail" />
            </Route>
          </Route>
        </Route>
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </BrowserRouter>
  )
}
