import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    CircularProgress,
    Alert,
    Card,
    CardContent,
    Stack,
    Chip,
    Divider,
} from "@mui/material";
import { useParams } from "react-router-dom";
import PersonIcon from '@mui/icons-material/Person';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ClassIcon from '@mui/icons-material/Class';
import { getAnnouncements } from "../../services/announcementService";
import type { Announcement } from "../../types/models";

const ParentChildAnnouncementsPage = () => {
    const { childId } = useParams<{ childId: string }>();
    const studentId = childId ? parseInt(childId, 10) : null; // Not directly used for fetching, but for context

    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAnnouncements = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getAnnouncements();
            // For parents, we might want to filter announcements relevant to their child's class
            // For now, display all accessible announcements (which are already filtered by backend roles)
            setAnnouncements(data);
        } catch (err) {
            console.error("Failed to fetch announcements", err);
            setError("Не удалось загрузить объявления.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAnnouncements();
    }, [fetchAnnouncements]);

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
            <Typography variant="h5" fontWeight={600} sx={{ mb: 3 }}>
                Объявления
            </Typography>

            {announcements.length === 0 ? (
                <Card>
                    <CardContent sx={{ textAlign: 'center', py: 6 }}>
                        <Typography variant="body1" color="text.secondary">
                            Нет доступных объявлений
                        </Typography>
                    </CardContent>
                </Card>
            ) : (
                <Stack spacing={2}>
                    {announcements.map((announcement) => (
                        <Card key={announcement.id} variant="outlined" sx={{ 
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: 2,
                            }
                        }}>
                            <CardContent>
                                <Typography variant="h6" component="div" fontWeight={600} sx={{ mb: 2 }}>
                                    {announcement.title}
                                </Typography>

                                <Stack 
                                    direction={{ xs: 'column', sm: 'row' }} 
                                    spacing={2} 
                                    divider={<Divider orientation="vertical" flexItem />}
                                    sx={{ mb: 2 }}
                                >
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <PersonIcon fontSize="small" color="action" />
                                        <Typography variant="body2" color="text.secondary">
                                            {announcement.author?.last_name}{" "}
                                            {announcement.author?.first_name}
                                        </Typography>
                                    </Stack>

                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <CalendarTodayIcon fontSize="small" color="action" />
                                        <Typography variant="body2" color="text.secondary">
                                            {new Date(announcement.created_at).toLocaleDateString("ru-RU", {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric'
                                            })}
                                        </Typography>
                                    </Stack>

                                    {announcement.target_class && (
                                        <Stack direction="row" spacing={1} alignItems="center">
                                            <ClassIcon fontSize="small" color="action" />
                                            <Chip 
                                                label={announcement.target_class.name}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                            />
                                        </Stack>
                                    )}
                                </Stack>

                                <Divider sx={{ my: 2 }} />

                                <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                                    {announcement.content}
                                </Typography>
                            </CardContent>
                        </Card>
                    ))}
                </Stack>
            )}
        </Box>
    );
};

export default ParentChildAnnouncementsPage;
