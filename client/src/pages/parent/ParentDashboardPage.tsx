import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    CircularProgress,
    Alert,
    Card,
    CardContent,
    Button,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { getChildrenForParent } from "../../services/parentService";
import type { User } from "../../types/models";
import { Link } from "react-router-dom";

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
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Мои дети
            </Typography>
            {children.length === 0 ? (
                <Typography>У вас пока нет привязанных детей.</Typography>
            ) : (
                <Grid container spacing={3}>
                    {children.map((child) => (
                        <Grid xs={12} sm={6} md={4} key={child.id}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h5" component="div">
                                        {child.last_name} {child.first_name}
                                    </Typography>
                                    <Typography
                                        sx={{ mb: 1.5 }}
                                        color="text.secondary"
                                    >
                                        Логин: {child.login}
                                    </Typography>
                                    <Box sx={{ mt: 2 }}>
                                        <Button
                                            component={Link}
                                            to={`/parent/child/${child.id}/grades`}
                                            variant="outlined"
                                            size="small"
                                            sx={{ mr: 1, mb: 1 }}
                                        >
                                            Оценки
                                        </Button>
                                        <Button
                                            component={Link}
                                            to={`/parent/child/${child.id}/attendance`}
                                            variant="outlined"
                                            size="small"
                                            sx={{ mr: 1, mb: 1 }}
                                        >
                                            Посещаемость
                                        </Button>
                                        <Button
                                            component={Link}
                                            to={`/parent/child/${child.id}/announcements`}
                                            variant="outlined"
                                            size="small"
                                            sx={{ mr: 1, mb: 1 }}
                                        >
                                            Объявления
                                        </Button>
                                        {/* Add more buttons for schedule, homework etc. */}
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
