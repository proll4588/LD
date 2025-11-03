import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    CircularProgress,
    Alert,
    Card,
    CardContent,
    IconButton,
    Stack,
    Divider,
    Link as MuiLink,
    Paper,
} from "@mui/material";
import { useParams } from "react-router-dom";
import { getHomeworkForStudent } from "../../services/userService";
import type { Homework } from "../../types/models";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

// Интерфейс для дня недели с домашними заданиями
interface DayHomework {
    date: Date;
    dayName: string;
    homeworks: Homework[];
}

const ParentChildHomeworkPage = () => {
    const { childId } = useParams<{ childId: string }>();
    const studentId = childId ? parseInt(childId, 10) : null;

    const [homeworks, setHomeworks] = useState<Homework[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentWeekStart, setCurrentWeekStart] = useState<Date>(getMonday(new Date()));

    // Получение понедельника текущей недели
    function getMonday(date: Date): Date {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(d.setDate(diff));
        monday.setHours(0, 0, 0, 0);
        return monday;
    }

    // Получение дней недели
    const getWeekDays = (startDate: Date): Date[] => {
        const days: Date[] = [];
        for (let i = 0; i < 7; i++) {
            const day = new Date(startDate);
            day.setDate(startDate.getDate() + i);
            days.push(day);
        }
        return days;
    };

    const fetchHomeworks = useCallback(async () => {
        if (!studentId) {
            setError("Student ID not available.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            // Формируем диапазон дат для текущей недели
            const weekEnd = new Date(currentWeekStart);
            weekEnd.setDate(weekEnd.getDate() + 6);
            
            const startDateStr = currentWeekStart.toISOString().split('T')[0];
            const endDateStr = weekEnd.toISOString().split('T')[0];
            
            const data = await getHomeworkForStudent(studentId, startDateStr, endDateStr);
            setHomeworks(data);
        } catch (err) {
            console.error("Failed to fetch homeworks", err);
            setError("Не удалось загрузить домашние задания.");
        } finally {
            setLoading(false);
        }
    }, [studentId, currentWeekStart]);

    useEffect(() => {
        fetchHomeworks();
    }, [fetchHomeworks]);

    const handlePrevWeek = () => {
        const newDate = new Date(currentWeekStart);
        newDate.setDate(newDate.getDate() - 7);
        setCurrentWeekStart(newDate);
    };

    const handleNextWeek = () => {
        const newDate = new Date(currentWeekStart);
        newDate.setDate(newDate.getDate() + 7);
        setCurrentWeekStart(newDate);
    };

    const handleCurrentWeek = () => {
        setCurrentWeekStart(getMonday(new Date()));
    };

    // Группировка домашних заданий по дням на основе даты сдачи
    const groupHomeworksByDay = (): DayHomework[] => {
        const weekDays = getWeekDays(currentWeekStart);
        const dayNames = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];

        return weekDays.map((date, index) => {
            const dayHomeworks = homeworks.filter((hw) => {
                // Используем дату следующего урока для группировки, если она есть
                // Иначе показываем задание на следующий день после урока
                let targetDate: Date | null = null;
                
                if (hw.next_lesson_schedule?.lesson_date) {
                    targetDate = new Date(hw.next_lesson_schedule.lesson_date);
                } else if (hw.schedule?.lesson_date) {
                    // Если нет следующего урока, показываем задание на следующий день после урока
                    targetDate = new Date(hw.schedule.lesson_date);
                    targetDate.setDate(targetDate.getDate() + 1);
                }

                if (!targetDate) return false;

                // Сравниваем только даты, игнорируя время
                const targetDateOnly = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
                const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());

                return targetDateOnly.getTime() === dateOnly.getTime();
            });

            return {
                date,
                dayName: dayNames[index],
                homeworks: dayHomeworks,
            };
        });
    };

    const weekData = groupHomeworksByDay();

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

    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    return (
        <Box>
            <Typography variant="h5" fontWeight={600} sx={{ mb: 3 }}>
                Домашние задания
            </Typography>

            {/* Переключатель недели */}
            <Paper sx={{ p: 2, mb: 3 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <IconButton onClick={handlePrevWeek} size="large">
                        <ChevronLeftIcon />
                    </IconButton>

                    <Box sx={{ textAlign: "center" }}>
                        <Typography variant="h6" fontWeight={600}>
                            {currentWeekStart.toLocaleDateString("ru-RU", {
                                day: "numeric",
                                month: "long",
                            })}{" "}
                            -{" "}
                            {weekEnd.toLocaleDateString("ru-RU", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                            })}
                        </Typography>
                        <Typography
                            variant="text"
                            component="span"
                            onClick={handleCurrentWeek}
                            sx={{ 
                                mt: 0.5, 
                                cursor: 'pointer',
                                color: 'primary.main',
                                '&:hover': {
                                    textDecoration: 'underline'
                                }
                            }}
                        >
                            Текущая неделя
                        </Typography>
                    </Box>

                    <IconButton onClick={handleNextWeek} size="large">
                        <ChevronRightIcon />
                    </IconButton>
                </Box>
            </Paper>

            {/* Карточки дней недели */}
            <Stack spacing={2}>
                {weekData.map((day) => {
                    const isToday =
                        day.date.toDateString() === new Date().toDateString();

                    return (
                        <Card
                            key={day.date.toISOString()}
                            sx={{
                                border: isToday ? "2px solid" : "1px solid",
                                borderColor: isToday ? "primary.main" : "divider",
                            }}
                        >
                            <CardContent>
                                <Typography
                                    variant="h6"
                                    fontWeight={600}
                                    sx={{
                                        mb: 2,
                                        color: isToday ? "primary.main" : "text.primary",
                                    }}
                                >
                                    {day.dayName},{" "}
                                    {day.date.toLocaleDateString("ru-RU", {
                                        day: "numeric",
                                        month: "long",
                                    })}
                                    {isToday && " (сегодня)"}
                                </Typography>

                                {day.homeworks.length === 0 ? (
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ fontStyle: "italic" }}
                                    >
                                        Нет домашних заданий
                                    </Typography>
                                ) : (
                                    <Stack spacing={2}>
                                        {day.homeworks.map((homework) => (
                                            <Box
                                                key={homework.id}
                                                sx={{
                                                    display: "flex",
                                                    gap: 2,
                                                    p: 2,
                                                    bgcolor: "background.default",
                                                    borderRadius: 1,
                                                }}
                                            >
                                                {/* Левая часть - предмет */}
                                                <Box sx={{ minWidth: 200 }}>
                                                    <Typography
                                                        variant="subtitle1"
                                                        fontWeight={600}
                                                        color="primary"
                                                    >
                                                        {homework.schedule?.assignment?.subject
                                                            ?.name || "Предмет"}
                                                    </Typography>
                                                </Box>

                                                <Divider orientation="vertical" flexItem />

                                                {/* Правая часть - домашнее задание */}
                                                <Box sx={{ flexGrow: 1 }}>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{ mb: 1 }}
                                                    >
                                                        {homework.description}
                                                    </Typography>

                                                    {homework.attachment_url && (
                                                        <MuiLink
                                                            href={homework.attachment_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            variant="caption"
                                                            sx={{
                                                                display: "inline-flex",
                                                                alignItems: "center",
                                                                gap: 0.5,
                                                            }}
                                                        >
                                                            📎 Вложение
                                                        </MuiLink>
                                                    )}
                                                </Box>
                                            </Box>
                                        ))}
                                    </Stack>
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </Stack>

        </Box>
    );
};

export default ParentChildHomeworkPage;
