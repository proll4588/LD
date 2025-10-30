import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import PrivateRoute from './components/PrivateRoute';
import AdminLayout from './layouts/AdminLayout';
import AdminRoute from './components/AdminRoute';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminClassesPage from './pages/admin/AdminClassesPage';
import AdminSubjectsPage from './pages/admin/AdminSubjectsPage';
import AdminAcademicYearsPage from './pages/admin/AdminAcademicYearsPage';
import AdminSchedulePage from './pages/admin/AdminSchedulePage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import TeacherAnnouncementsPage from './pages/teacher/TeacherAnnouncementsPage';

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/admin',
    element: <AdminRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <AdminDashboardPage />,
          },
          {
            path: 'users',
            element: <AdminUsersPage />,
          },
          {
            path: 'academic-years',
            element: <AdminAcademicYearsPage />,
          },
          {
            path: 'classes',
            element: <AdminClassesPage />,
          },
          {
            path: 'subjects',
            element: <AdminSubjectsPage />,
          },
          {
            path: 'schedule',
            element: <AdminSchedulePage />,
          },
          {
            path: 'reports',
            element: <AdminReportsPage />,
          },
        ],
      },
    ],
  },


  {
    path: '/',
    element: <PrivateRoute />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'teacher/announcements',
        element: <TeacherAnnouncementsPage />,
      },
    ],
  },
]);

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}

export default App;
