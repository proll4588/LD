import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    CircularProgress,
    Alert,
    Card,
    CardContent,
    Button,
    Avatar,
    Grid,
} from "@mui/material";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { getChildrenForParent } from "../../services/parentService";
import type { User } from "../../types/models";
import { Link } from "react-router-dom";
import GradeIcon from '@mui/icons-material/Grade';
import AssignmentIcon from '@mui/icons-material/Assignment';
import NotificationsIcon from '@mui/icons-material/Notifications';
import BookIcon from '@mui/icons-material/Book';

const ParentDashboardPage = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [children, setChildren] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchChildren = useCallback(async () => {
        if (!user?.id) {
            setError("Parent not logged in or ID not available.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const data = await getChildrenForParent(user.id);
            setChildren(data);
        } catch (err) {
            console.error("Failed to fetch children", err);
            setError("Не удалось загрузить список детей.");
        } finally {
            setLoading(false);
        }
    }, [user?.id]);

    useEffect(() => {
        fetchChildren();
    }, [fetchChildren]);

    if (loading) {
        return <CircularProgress />;
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <Box>
            <Typography variant="h5" fontWeight={600} sx={{ mb: 3 }}>
                Мои дети
            </Typography>
            {children.length === 0 ? (
                <Card>
                    <CardContent sx={{ textAlign: 'center', py: 6 }}>
                        <Typography variant="body1" color="text.secondary">
                            У вас пока нет привязанных детей.
                        </Typography>
                    </CardContent>
                </Card>
            ) : (
                <Grid container spacing={3}>
                    {children.map((child) => (
                        <Grid item xs={12} sm={6} md={4} key={child.id}>
                            <Card sx={{ height: '100%' }}>
                                <CardContent>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <Avatar
                                            sx={{
                                                bgcolor: 'primary.main',
                                                width: 56,
                                                height: 56,
                                                mr: 2,
                                                fontSize: '1.5rem',
                                            }}
                                        >
                                            {child.first_name[0]}{child.last_name[0]}
                                        </Avatar>
                                        <Box>
                                            <Typography variant="h6" component="div" fontWeight={600}>
                                                {child.last_name} {child.first_name}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {child.login}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 2 }}>
                                        <Button
                                            component={Link}
                                            to={`/parent/child/${child.id}/grades`}
                                            variant="outlined"
                                            fullWidth
                                            startIcon={<GradeIcon />}
                                        >
                                            Оценки
                                        </Button>
                                        <Button
                                            component={Link}
                                            to={`/parent/child/${child.id}/attendance`}
                                            variant="outlined"
                                            fullWidth
                                            startIcon={<AssignmentIcon />}
                                        >
                                            Посещаемость
                                        </Button>
                                        <Button
                                            component={Link}
                                            to={`/parent/child/${child.id}/announcements`}
                                            variant="outlined"
                                            fullWidth
                                            startIcon={<NotificationsIcon />}
                                        >
                                            Объявления
                                        </Button>
                                        <Button
                                            component={Link}
                                            to={`/parent/child/${child.id}/homework`}
                                            variant="outlined"
                                            fullWidth
                                            startIcon={<BookIcon />}
                                        >
                                            Домашние задания
                                        </Button>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    );
};

export default ParentDashboardPage;
