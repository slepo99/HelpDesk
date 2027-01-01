import { createBrowserRouter, Navigate } from 'react-router'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { TicketsPage } from '@/pages/TicketsPage'
import { AppLayout } from './layouts/AppLayout'
import { GuestRoute, ProtectedRoute } from './guards'
import { AuthLayout } from './layouts/AuthLayout'

export const router = createBrowserRouter([
   {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [{ path: '/tickets', element: <TicketsPage /> }],
      },
    ],
  },
  { path: '*', element: <Navigate to="/tickets" replace /> },
])