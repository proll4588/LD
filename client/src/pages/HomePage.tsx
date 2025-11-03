import { useSelector } from "react-redux";
import type { RootState } from '../store';
import { Box, Typography, Card, CardContent, CardActionArea, Grid, Avatar, Chip } from "@mui/material";
import { Link } from "react-router-dom";
import ScheduleView from "../components/ScheduleView";
import StudentScheduleView from "../components/StudentScheduleView";
import GradeIcon from '@mui/icons-material/Grade';
import AssignmentIcon from '@mui/icons-material/Assignment';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PeopleIcon from '@mui/icons-material/People';
import SchoolIcon from '@mui/icons-material/School';
import AssessmentIcon from '@mui/icons-material/Assessment';
import EventIcon from '@mui/icons-material/Event';

const HomePage = () => {
    const { user } = useSelector((state: RootState) => state.auth);

    const studentQuickActions = [
        {
            title: 'Мои оценки',
            description: 'Просмотр всех оценок',
            icon: <GradeIcon sx={{ fontSize: 40 }} />,
            path: '/student/grades',
            color: '#1976d2',
        },
        {
            title: 'Посещаемость',
            description: 'История посещения уроков',
            icon: <AssignmentIcon sx={{ fontSize: 40 }} />,
            path: '/student/attendance',
            color: '#2e7d32',
        },
        {
            title: 'Объявления',
            description: 'Школьные и классные объявления',
            icon: <NotificationsIcon sx={{ fontSize: 40 }} />,
            path: '/student/announcements',
            color: '#ed6c02',
        },
        {
            title: 'Домашние задания',
            description: 'Задания и материалы',
            icon: <AssignmentIcon sx={{ fontSize: 40 }} />,
            path: '/student/homework',
            color: '#9c27b0',
        },
    ];

    const teacherQuickActions = [
        {
            title: 'Объявления',
            description: 'Управление объявлениями',
            icon: <NotificationsIcon sx={{ fontSize: 40 }} />,
            path: '/teacher/announcements',
            color: '#1976d2',
        },
        {
            title: 'Журнал',
            description: 'Оценки и периоды',
            icon: <AssessmentIcon sx={{ fontSize: 40 }} />,
            path: '/teacher/gradebook',
            color: '#2e7d32',
        },
    ];

    const adminQuickActions = [
        {
            title: 'Пользователи',
            description: 'Управление пользователями',
            icon: <PeopleIcon sx={{ fontSize: 40 }} />,
            path: '/admin/users',
            color: '#1976d2',
        },
        {
            title: 'Классы',
            description: 'Управление классами',
            icon: <SchoolIcon sx={{ fontSize: 40 }} />,
            path: '/admin/classes',
            color: '#2e7d32',
        },
        {
            title: 'Предметы',
            description: 'Управление предметами',
            icon: <SchoolIcon sx={{ fontSize: 40 }} />,
            path: '/admin/subjects',
            color: '#9c27b0',
        },
        {
            title: 'Учебные годы',
            description: 'Настройка учебных периодов',
            icon: <EventIcon sx={{ fontSize: 40 }} />,
            path: '/admin/academic-years',
            color: '#009688',
        },
        {
            title: 'Расписание',
            description: 'Управление расписанием',
            icon: <EventIcon sx={{ fontSize: 40 }} />,
            path: '/admin/schedule',
            color: '#ed6c02',
        },
        {
            title: 'Отчеты',
            description: 'Генерация отчетов',
            icon: <AssessmentIcon sx={{ fontSize: 40 }} />,
            path: '/admin/reports',
            color: '#9c27b0',
        },
    ];

    const parentQuickActions = [
        {
            title: 'Мои дети',
            description: 'Управление данными детей',
            icon: <PeopleIcon sx={{ fontSize: 40 }} />,
            path: '/parent',
            color: '#1976d2',
        },
    ];

    const renderWelcomeCard = () => {
        const roleLabels: Record<string, string> = {
            student: 'Ученик',
            teacher: 'Учитель',
            parent: 'Родитель',
            admin: 'Администратор',
        };

        return (
            <Card sx={{ mb: 4, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                <CardContent sx={{ p: 4 }}>
                    <Typography variant="h4" gutterBottom fontWeight={600}>
                        Добро пожаловать, {user?.first_name} {user?.last_name}!
                    </Typography>
                    <Chip 
                        label={roleLabels[user?.role || ''] || user?.role} 
                        sx={{ mt: 2, bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
                    />
                </CardContent>
            </Card>
        );
    };

    const renderQuickActions = (actions: typeof studentQuickActions) => {
        return (
            <Box sx={{ mb: 4 }}>
                <Typography variant="h5" gutterBottom fontWeight={600} sx={{ mb: 3 }}>
                    Быстрые действия
                </Typography>
                <Grid container spacing={3}>
                    {actions.map((action) => (
                        <Grid item xs={12} sm={6} md={4} key={action.path}>
                            <Card
                                sx={{
                                    height: '100%',
                                    transition: 'transform 0.2s ease-in-out',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                    },
                                }}
                            >
                                <CardActionArea
                                    component={Link}
                                    to={action.path}
                                    sx={{ height: '100%', p: 2 }}
                                >
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                            <Avatar
                                                sx={{
                                                    bgcolor: action.color,
                                                    width: 56,
                                                    height: 56,
                                                    mr: 2,
                                                }}
                                            >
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
                                </CardActionArea>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Box>
        );
    };

    const renderContent = () => {
        switch (user?.role) {
            case "student":
                return (
                    <Box>
                        {renderWelcomeCard()}
                        {renderQuickActions(studentQuickActions)}
                        <Typography variant="h5" gutterBottom fontWeight={600} sx={{ mb: 3 }}>
                            Расписание
                        </Typography>
                        <StudentScheduleView />
                    </Box>
                );
            case "teacher":
                return (
                    <Box>
                        {renderWelcomeCard()}
                        {renderQuickActions(teacherQuickActions)}
                        <Typography variant="h5" gutterBottom fontWeight={600} sx={{ mb: 3 }}>
                            Расписание
                        </Typography>
                        <ScheduleView />
                    </Box>
                );
            case "admin":
                return (
                    <Box>
                        {renderWelcomeCard()}
                        {renderQuickActions(adminQuickActions)}
                    </Box>
                );
            case "parent":
                return (
                    <Box>
                        {renderWelcomeCard()}
                        {renderQuickActions(parentQuickActions)}
                    </Box>
                );
            default:
                return (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography variant="h6">Загрузка...</Typography>
                    </Box>
                );
        }
    };

    return <Box>{renderContent()}</Box>;
};

export default HomePage;
