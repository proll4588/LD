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
    Chip,
    Stack,
    Divider,
} from "@mui/material";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { getChildrenForParent } from "../../services/parentService";
import type { User } from "../../types/models";
import { Link } from "react-router-dom";
import SchoolIcon from '@mui/icons-material/School';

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
        return (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                    Мои дети
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Отслеживайте успеваемость и активность ваших детей
                </Typography>
            </Box>

            {children.length === 0 ? (
                <Card>
                    <CardContent sx={{ textAlign: 'center', py: 6 }}>
                        <SchoolIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                            У вас пока нет привязанных детей
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Обратитесь к администратору для добавления учеников
                        </Typography>
                    </CardContent>
                </Card>
            ) : (
                <Grid container spacing={3}>
                    {children.map((child) => (
                        <Grid item xs={12} sm={6} lg={4} key={child.id}>
                            <Card 
                                sx={{ 
                                    height: '100%',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: 4,
                                    }
                                }}
                            >
                                <CardContent>
                                    <Stack spacing={2}>
                                        {/* Header with Avatar and Name */}
                                        <Stack direction="row" alignItems="center" spacing={2}>
                                            <Avatar
                                                sx={{
                                                    bgcolor: 'primary.main',
                                                    width: 64,
                                                    height: 64,
                                                    fontSize: '1.75rem',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                {child.first_name[0]}{child.last_name[0]}
                                            </Avatar>
                                            <Box sx={{ flex: 1 }}>
                                                <Typography variant="h6" component="div" fontWeight={600}>
                                                    {child.last_name} {child.first_name}
                                                </Typography>
                                                {child.middle_name && (
                                                    <Typography variant="body2" color="text.secondary">
                                                        {child.middle_name}
                                                    </Typography>
                                                )}
                                                <Typography variant="caption" color="text.secondary">
                                                    {child.login}
                                                </Typography>
                                            </Box>
                                        </Stack>

                                        {/* Class Info if available */}
                                        {child.student_enrollments && child.student_enrollments.length > 0 && (
                                            <Box>
                                                <Chip 
                                                    icon={<SchoolIcon />}
                                                    label={child.student_enrollments[0].class?.name || 'Класс не указан'}
                                                    size="small"
                                                    color="primary"
                                                    variant="outlined"
                                                />
                                            </Box>
                                        )}

                                        <Divider />

                                        {/* Action Button */}
                                        <Button
                                            component={Link}
                                            to={`/parent/child/${child.id}/grades`}
                                            variant="contained"
                                            fullWidth
                                            size="large"
                                            sx={{ mt: 1 }}
                                        >
                                            Открыть
                                        </Button>
                                    </Stack>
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
