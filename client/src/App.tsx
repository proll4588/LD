import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ActivationPage from './pages/ActivationPage';
import HomePage from './pages/HomePage';
import PrivateRoute from './components/PrivateRoute';
import AdminLayout from './layouts/AdminLayout';
import AdminRoute from './components/AdminRoute';
import MainLayout from './layouts/MainLayout';
import ParentChildLayout from './layouts/ParentChildLayout';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminClassesPage from './pages/admin/AdminClassesPage';
import AdminSubjectsPage from './pages/admin/AdminSubjectsPage';
import AdminAcademicYearsPage from './pages/admin/AdminAcademicYearsPage';
import AdminSchedulePage from './pages/admin/AdminSchedulePage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import TeacherAnnouncementsPage from './pages/teacher/TeacherAnnouncementsPage';
import StudentGradesPage from './pages/student/StudentGradesPage';
import StudentAttendancePage from './pages/student/StudentAttendancePage';
import StudentAnnouncementsPage from './pages/student/StudentAnnouncementsPage';
import StudentHomeworkPage from './pages/student/StudentHomeworkPage';
import ParentDashboardPage from './pages/parent/ParentDashboardPage';
import ParentChildGradesPage from './pages/parent/ParentChildGradesPage';
import ParentChildAttendancePage from './pages/parent/ParentChildAttendancePage';
import ParentChildAnnouncementsPage from './pages/parent/ParentChildAnnouncementsPage';
import ParentChildHomeworkPage from './pages/parent/ParentChildHomeworkPage';
import TeacherGradebookPage from './pages/teacher/TeacherGradebookPage';

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/activate',
    element: <ActivationPage />,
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
        element: <MainLayout />,
        children: [
          {
            index: true,
            element: <HomePage />,
          },
          {
            path: 'teacher/announcements',
            element: <TeacherAnnouncementsPage />,
          },
          {
            path: 'teacher/gradebook',
            element: <TeacherGradebookPage />,
          },
          {
            path: 'student/grades',
            element: <StudentGradesPage />,
          },
          {
            path: 'student/attendance',
            element: <StudentAttendancePage />,
          },
          {
            path: 'student/announcements',
            element: <StudentAnnouncementsPage />,
          },
          {
            path: 'student/homework',
            element: <StudentHomeworkPage />,
          },
          {
            path: 'parent',
            element: <ParentDashboardPage />,
          },
        ],
      },
      {
        path: 'parent/child/:childId',
        element: <ParentChildLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="grades" replace />,
          },
          {
            path: 'grades',
            element: <ParentChildGradesPage />,
          },
          {
            path: 'attendance',
            element: <ParentChildAttendancePage />,
          },
          {
            path: 'announcements',
            element: <ParentChildAnnouncementsPage />,
          },
          {
            path: 'homework',
            element: <ParentChildHomeworkPage />,
          },
        ],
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
