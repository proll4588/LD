import { Box, Typography, Card, CardContent, Grid, Avatar, Chip } from '@mui/material';
import { Link } from 'react-router-dom';
import PeopleIcon from '@mui/icons-material/People';
import SchoolIcon from '@mui/icons-material/School';
import BookIcon from '@mui/icons-material/Book';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EventIcon from '@mui/icons-material/Event';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

const AdminDashboardPage = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  const stats = [
    {
      title: 'Пользователи',
      value: '0',
      icon: <PeopleIcon sx={{ fontSize: 40 }} />,
      path: '/admin/users',
      color: '#1976d2',
    },
    {
      title: 'Классы',
      value: '0',
      icon: <SchoolIcon sx={{ fontSize: 40 }} />,
      path: '/admin/classes',
      color: '#2e7d32',
    },
    {
      title: 'Предметы',
      value: '0',
      icon: <BookIcon sx={{ fontSize: 40 }} />,
      path: '/admin/subjects',
      color: '#ed6c02',
    },
    {
      title: 'Расписание',
      value: '0',
      icon: <EventIcon sx={{ fontSize: 40 }} />,
      path: '/admin/schedule',
      color: '#9c27b0',
    },
  ];

  const quickActions = [
    {
      title: 'Учебные годы',
      description: 'Управление учебными периодами',
      icon: <CalendarMonthIcon sx={{ fontSize: 40 }} />,
      path: '/admin/academic-years',
      color: '#1976d2',
    },
    {
      title: 'Отчеты',
      description: 'Генерация отчетов',
      icon: <AssessmentIcon sx={{ fontSize: 40 }} />,
      path: '/admin/reports',
      color: '#2e7d32',
    },
  ];

  return (
    <Box>
      <Card sx={{ mb: 4, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom fontWeight={600}>
            Панель администратора
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9 }}>
            Добро пожаловать, {user?.first_name} {user?.last_name}!
          </Typography>
        </CardContent>
      </Card>

      <Typography variant="h5" gutterBottom fontWeight={600} sx={{ mb: 3 }}>
        Быстрая статистика
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.path}>
            <Card component={Link} to={stat.path} sx={{ textDecoration: 'none' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" fontWeight={600} color="primary">
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.title}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: stat.color, width: 56, height: 56 }}>
                    {stat.icon}
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="h5" gutterBottom fontWeight={600} sx={{ mb: 3 }}>
        Быстрые действия
      </Typography>
      <Grid container spacing={3}>
        {quickActions.map((action) => (
          <Grid item xs={12} sm={6} md={4} key={action.path}>
            <Card component={Link} to={action.path} sx={{ textDecoration: 'none', height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: action.color, width: 56, height: 56, mr: 2 }}>
                    {action.icon}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight={600}>
                      {action.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {action.description}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default AdminDashboardPage;
