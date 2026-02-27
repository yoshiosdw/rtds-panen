import { createBrowserRouter } from 'react-router';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ManagementPage from './pages/ManagementPage';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: LoginPage
  },
  {
    path: '/dashboard',
    Component: DashboardPage
  },
  {
    path: '/admin',
    Component: ManagementPage
  }
]);
