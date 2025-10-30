import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    CircularProgress,
    Alert,
    Card,
    CardContent,
} from "@mui/material";
import { useParams } from "react-router-dom";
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
        return <CircularProgress />;
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Объявления для ребенка (ID: {studentId})
            </Typography>
            {announcements.length === 0 ? (
                <Typography>Нет доступных объявлений.</Typography>
            ) : (
                <Box>
                    {announcements.map((announcement) => (
                        <Card key={announcement.id} sx={{ mb: 2 }}>
                            <CardContent>
                                <Typography variant="h5" component="div">
                                    {announcement.title}
                                </Typography>
                                <Typography
                                    sx={{ mb: 1.5 }}
                                    color="text.secondary"
                                >
                                    Автор: {announcement.author?.last_name}{" "}
                                    {announcement.author?.first_name} | Дата:{" "}
                                    {new Date(
                                        announcement.created_at
                                    ).toLocaleDateString("ru-RU")}
                                </Typography>
                                {announcement.target_class && (
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Для класса:{" "}
                                        {announcement.target_class.name}
                                    </Typography>
                                )}
                                <Typography variant="body1" sx={{ mt: 2 }}>
                                    {announcement.content}
                                </Typography>
                            </CardContent>
                        </Card>
                    ))}
                </Box>
            )}
        </Box>
    );
};

export default ParentChildAnnouncementsPage;
