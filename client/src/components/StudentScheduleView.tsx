import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    CircularProgress,
    Alert,
    Card,
    CardContent,
    Button,
    IconButton,
    Stack,
    Paper,
    Chip,
    Tooltip,
} from "@mui/material";
import { getMySchedule } from "../services/scheduleService";
import { format, startOfWeek, addDays } from "date-fns";
import { ru } from "date-fns/locale";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import AssignmentIcon from "@mui/icons-material/Assignment";
import type { Schedule as ScheduleItem } from "../types/models";

// Интерфейс для дня недели с уроками
interface DaySchedule {
    date: Date;
    dayName: string;
    lessons: ScheduleItem[];
}

const StudentScheduleView = () => {
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentWeekStart, setCurrentWeekStart] = useState<Date>(
        startOfWeek(new Date(), { weekStartsOn: 1 })
    );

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

    const fetchSchedule = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const start = format(currentWeekStart, "yyyy-MM-dd");
            const end = format(addDays(currentWeekStart, 6), "yyyy-MM-dd");
            const data: ScheduleItem[] = await getMySchedule(start, end);
            setSchedule(data);
        } catch (err) {
            console.error("Failed to fetch schedule", err);
            setError("Не удалось загрузить расписание.");
        } finally {
            setLoading(false);
        }
    }, [currentWeekStart]);

    useEffect(() => {
        fetchSchedule();
    }, [fetchSchedule]);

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

    // Группировка уроков по дням
    const groupScheduleByDay = (): DaySchedule[] => {
        const weekDays = getWeekDays(currentWeekStart);
        const dayNames = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];

        return weekDays.map((date, index) => {
            const dayKey = format(date, "yyyy-MM-dd");
            
            const dayLessons = schedule.filter((lesson) => {
                const lessonDate = format(new Date(lesson.lesson_date), "yyyy-MM-dd");
                return lessonDate === dayKey;
            }).sort((a, b) => a.lesson_number - b.lesson_number);

            return {
                date,
                dayName: dayNames[index],
                lessons: dayLessons,
            };
        });
    };

    const weekData = groupScheduleByDay();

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
                        <Button
                            variant="text"
                            size="small"
                            onClick={handleCurrentWeek}
                            sx={{ mt: 0.5 }}
                        >
                            Текущая неделя
                        </Button>
                    </Box>

                    <IconButton onClick={handleNextWeek} size="large">
                        <ChevronRightIcon />
                    </IconButton>
                </Box>
            </Paper>

            {/* Карточки дней недели */}
            <Stack spacing={2}>
                {weekData.map((day) => {
                    const isToday = day.date.toDateString() === new Date().toDateString();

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

                                {day.lessons.length === 0 ? (
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ fontStyle: "italic" }}
                                    >
                                        Нет уроков
                                    </Typography>
                                ) : (
                                    <Stack spacing={2}>
                                        {day.lessons.map((lesson) => (
                                            <Box
                                                key={lesson.id}
                                                sx={{
                                                    display: "flex",
                                                    gap: 2,
                                                    p: 2,
                                                    bgcolor: "background.default",
                                                    borderRadius: 1,
                                                    alignItems: "flex-start",
                                                }}
                                            >
                                                {/* Номер урока */}
                                                <Box sx={{ minWidth: 60, textAlign: "center" }}>
                                                    <Chip
                                                        label={lesson.lesson_number}
                                                        color="primary"
                                                        sx={{ fontWeight: 600, fontSize: "1rem" }}
                                                    />
                                                </Box>

                                                {/* Информация о предмете */}
                                                <Box sx={{ flexGrow: 1 }}>
                                                    <Typography
                                                        variant="h6"
                                                        fontWeight={600}
                                                        color="primary"
                                                        sx={{ mb: 0.5 }}
                                                    >
                                                        {lesson.assignment.subject.name}
                                                    </Typography>

                                                    <Typography
                                                        variant="body2"
                                                        color="text.secondary"
                                                        sx={{ mb: 0.5 }}
                                                    >
                                                        Учитель: {lesson.assignment.teacher.last_name}{" "}
                                                        {lesson.assignment.teacher.first_name[0]}.
                                                        {lesson.assignment.teacher.middle_name?.[0] && ` ${lesson.assignment.teacher.middle_name[0]}.`}
                                                    </Typography>

                                                    {lesson.room_number && (
                                                        <Chip
                                                            label={`Кабинет ${lesson.room_number}`}
                                                            size="small"
                                                            variant="outlined"
                                                            sx={{ mr: 1, mb: 0.5 }}
                                                        />
                                                    )}

                                                    {lesson.lesson_topic && (
                                                        <Typography
                                                            variant="body2"
                                                            color="text.secondary"
                                                            sx={{ mt: 1, fontStyle: "italic" }}
                                                        >
                                                            Тема: {lesson.lesson_topic}
                                                        </Typography>
                                                    )}

                                                    {/* Домашнее задание */}
                                                    {lesson.homework && lesson.homework.length > 0 && (
                                                        <Box sx={{ mt: 1 }}>
                                                            <Tooltip
                                                                title={
                                                                    <Box>
                                                                        <Typography variant="caption">
                                                                            {lesson.homework[0].description}
                                                                        </Typography>
                                                                        {lesson.homework[0].next_lesson_schedule && (
                                                                            <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                                                                                Сдать: {format(
                                                                                    new Date(lesson.homework[0].next_lesson_schedule.lesson_date),
                                                                                    "EEEE, dd MMMM",
                                                                                    { locale: ru }
                                                                                )}
                                                                            </Typography>
                                                                        )}
                                                                    </Box>
                                                                }
                                                                arrow
                                                            >
                                                                <Chip
                                                                    icon={<AssignmentIcon />}
                                                                    label="Домашнее задание"
                                                                    color="warning"
                                                                    size="small"
                                                                />
                                                            </Tooltip>
                                                        </Box>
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

export default StudentScheduleView;

