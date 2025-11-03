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
import { getHomeworkForStudent } from "../../services/userService";
import type { Homework } from "../../types/models";

const ParentChildHomeworkPage = () => {
    const { childId } = useParams<{ childId: string }>();
    const studentId = childId ? parseInt(childId, 10) : null;

    const [homeworks, setHomeworks] = useState<Homework[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchHomeworks = useCallback(async () => {
        if (!studentId) {
            setError("Student ID not available.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const data = await getHomeworkForStudent(studentId);
            setHomeworks(data);
        } catch (err) {
            console.error("Failed to fetch homeworks", err);
            setError("Не удалось загрузить домашние задания.");
        } finally {
            setLoading(false);
        }
    }, [studentId]);

    useEffect(() => {
        fetchHomeworks();
    }, [fetchHomeworks]);

    if (loading) {
        return <CircularProgress />;
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Домашние задания ребенка (ID: {studentId})
            </Typography>
            {homeworks.length === 0 ? (
                <Typography>Нет домашних заданий.</Typography>
            ) : (
                <Box>
                    {homeworks.map((homework) => (
                        <Card key={homework.id} sx={{ mb: 2 }}>
                            <CardContent>
                                <Typography variant="h5" component="div">
                                    {
                                        homework.schedule?.assignment?.subject
                                            ?.name
                                    }{" "}
                                    - Урок {homework.schedule?.lesson_number}
                                </Typography>
                                {homework.next_lesson_schedule?.lesson_date && (
                                    <Typography
                                        sx={{ mb: 1.5 }}
                                        color="text.secondary"
                                    >
                                        Сдать до:{" "}
                                        {new Date(
                                            homework.next_lesson_schedule.lesson_date
                                        ).toLocaleDateString("ru-RU")}
                                    </Typography>
                                )}
                                <Typography variant="body1" sx={{ mt: 2 }}>
                                    {homework.description}
                                </Typography>
                                {homework.attachment_url && (
                                    <Typography variant="body2" sx={{ mt: 1 }}>
                                        Вложение:{" "}
                                        <a
                                            href={homework.attachment_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {homework.attachment_url}
                                        </a>
                                    </Typography>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </Box>
            )}
        </Box>
    );
};

export default ParentChildHomeworkPage;
