import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Card,
    CircularProgress,
    Alert,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Tooltip,
    IconButton,
    Button,
} from "@mui/material";
import { useSelector } from "react-redux";
import type { RootState } from "../store";
import {
    getMySchedule,
    ensureSchedule,
    type CreateSchedulePayload,
} from "../services/scheduleService";
import { format, startOfWeek, addDays, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import HomeworkDialog from "./HomeworkDialog";
import AttendanceMarkingDialog from "./teacher/AttendanceMarkingDialog";
import AssignmentIcon from "@mui/icons-material/Assignment";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import type { Schedule as ScheduleItem } from "../types/models";

interface DaySchedule {
    date: Date;
    lessons: { [lessonNumber: number]: ScheduleItem | null };
}

const DAYS_OF_WEEK = [
    { value: 1, label: "Понедельник", short: "Пн" },
    { value: 2, label: "Вторник", short: "Вторник" },
    { value: 3, label: "Среда", short: "Ср" },
    { value: 4, label: "Четверг", short: "Чт" },
    { value: 5, label: "Пятница", short: "Пт" },
    { value: 6, label: "Суббота", short: "Сб" },
    { value: 7, label: "Воскресенье", short: "Вс" },
];

const ScheduleView = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    const [weekSchedule, setWeekSchedule] = useState<DaySchedule[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [homeworkDialogOpen, setHomeworkDialogOpen] = useState(false);
    const [selectedScheduleItem, setSelectedScheduleItem] =
        useState<ScheduleItem | null>(null);
    const [attendanceMarkingDialogOpen, setAttendanceMarkingDialogOpen] =
        useState(false);
    const [
        selectedScheduleIdForAttendance,
        setSelectedScheduleIdForAttendance,
    ] = useState<number | null>(null);
    const [selectedClassIdForAttendance, setSelectedClassIdForAttendance] =
        useState<number | null>(null);

    const [currentWeekStart, setCurrentWeekStart] = useState<Date>(
        startOfWeek(new Date(), { weekStartsOn: 1 })
    );

    const goPrevWeek = () =>
        setCurrentWeekStart((d) => addDays(d, -7));
    const goNextWeek = () =>
        setCurrentWeekStart((d) => addDays(d, 7));
    const goThisWeek = () =>
        setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));

    const fetchSchedule = useCallback(async () => {
        setIsLoading(true);
        try {
            const start = format(currentWeekStart, "yyyy-MM-dd");
            const end = format(addDays(currentWeekStart, 6), "yyyy-MM-dd");
            const data: ScheduleItem[] = await getMySchedule(start, end);
            setSchedule(data);

            // Создаем структуру для недели
            const weekStart = currentWeekStart;
            const days: DaySchedule[] = [];

            for (let i = 0; i < 7; i++) {
                const day = addDays(weekStart, i);
                const dayKey = format(day, "yyyy-MM-dd");

                // Получаем уроки на этот день
                const dayLessons = data.filter((item) => {
                    const itemDate = format(
                        new Date(item.lesson_date),
                        "yyyy-MM-dd"
                    );
                    return itemDate === dayKey;
                });

                // Создаем объект для хранения уроков по номерам
                const lessonsByNumber: {
                    [lessonNumber: number]: ScheduleItem | null;
                } = {};

                // Находим максимальный номер урока для определения количества строк
                dayLessons.forEach((lesson) => {
                    lessonsByNumber[lesson.lesson_number] = lesson;
                });

                days.push({
                    date: day,
                    lessons: lessonsByNumber,
                });
            }

            setWeekSchedule(days);
        } catch (err) {
            setError("Не удалось загрузить расписание");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [currentWeekStart]);

    useEffect(() => {
        fetchSchedule();
    }, [fetchSchedule]);

    const ensureRealSchedule = async (
        lesson: ScheduleItem
    ): Promise<ScheduleItem> => {
        // Если это уже реальная запись, возвращаем её
        if (typeof lesson.id === "number") {
            return lesson;
        }

        // Если это виртуальная запись из шаблона — сначала пытаемся найти уже созданный реальный урок
        try {
            const toUtcDayKey = (d: string | Date) => new Date(d).toISOString().slice(0, 10);
            const targetDay = toUtcDayKey(lesson.lesson_date);
            const existingReal = schedule.find((it) => {
                if (typeof it.id !== "number") return false;
                const sameAssignment = it.assignment_id === lesson.assignment_id;
                const sameNumber = it.lesson_number === lesson.lesson_number;
                const sameDay = toUtcDayKey(it.lesson_date) === targetDay;
                return sameAssignment && sameNumber && sameDay;
            });

            if (existingReal) {
                return existingReal;
            }

            // Реального урока ещё нет — создаём
            const scheduleData: CreateSchedulePayload = {
                assignment_id: lesson.assignment_id,
                lesson_date: new Date(lesson.lesson_date).toISOString(),
                lesson_number: lesson.lesson_number,
                room_number: lesson.room_number || undefined,
                lesson_topic: lesson.lesson_topic || undefined,
            };

            const createdSchedule = await ensureSchedule(scheduleData);
            // Обновляем список расписания
            await fetchSchedule();

            // Возвращаем созданную запись с обновленными данными
            const realItem: ScheduleItem = {
                ...lesson,
                id: createdSchedule.id,
            } as ScheduleItem;

            // Обновим локальную матрицу weekSchedule, чтобы повторные клики шли по реальному ID
            setWeekSchedule((prev) => {
                if (!prev || prev.length === 0) return prev;
                const targetDayKey = format(new Date(lesson.lesson_date), "yyyy-MM-dd");
                return prev.map((day) => {
                    const dayKey = format(day.date, "yyyy-MM-dd");
                    if (dayKey !== targetDayKey) return day;
                    return {
                        ...day,
                        lessons: {
                            ...day.lessons,
                            [lesson.lesson_number]: realItem,
                        },
                    };
                });
            });

            return realItem;
        } catch (error) {
            console.error("Failed to create real schedule", error);
            throw error;
        }
    };

    const handleOpenHomeworkDialog = async (item: ScheduleItem) => {
        try {
            // Если запись виртуальная, создаём реальную перед открытием диалога
            const realItem = await ensureRealSchedule(item);
            setSelectedScheduleItem(realItem);
            setHomeworkDialogOpen(true);
        } catch (error) {
            console.error("Failed to open homework dialog", error);
            setError("Не удалось открыть диалог домашнего задания");
        }
    };

    const handleCloseHomeworkDialog = () => {
        setHomeworkDialogOpen(false);
        setSelectedScheduleItem(null);
        fetchSchedule();
    };

    const handleOpenAttendanceMarkingDialog = async (lesson: ScheduleItem) => {
        if (!lesson.assignment?.class?.id) {
            setError("Не указан класс для урока");
            return;
        }

        try {
            // Если запись виртуальная, создаём реальную перед открытием диалога
            const realItem = await ensureRealSchedule(lesson);
            setSelectedScheduleIdForAttendance(realItem.id as number);
            setSelectedClassIdForAttendance(lesson.assignment.class.id);
            setAttendanceMarkingDialogOpen(true);
        } catch (error) {
            console.error("Failed to open attendance dialog", error);
            setError("Не удалось открыть диалог посещаемости");
        }
    };

    const handleCloseAttendanceMarkingDialog = () => {
        setAttendanceMarkingDialogOpen(false);
        setSelectedScheduleIdForAttendance(null);
        setSelectedClassIdForAttendance(null);
    };

    // Находим максимальный номер урока для определения количества строк
    const maxLessonNumber =
        schedule.length > 0
            ? Math.max(...schedule.map((item) => item.lesson_number))
            : 8;

    if (isLoading) {
        return (
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: 400,
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <Box>
            <Card sx={{ p: 2 }}>
                <Box sx={{ mb: 2, display: "flex", gap: 1, alignItems: "center" }}>
                    <Button variant="outlined" size="small" onClick={goPrevWeek}>
                        Пред. неделя
                    </Button>
                    <Button variant="outlined" size="small" onClick={goThisWeek}>
                        Текущая неделя
                    </Button>
                    <Button variant="outlined" size="small" onClick={goNextWeek}>
                        След. неделя
                    </Button>
                    <Box sx={{ ml: 2, color: "text.secondary", fontSize: 13 }}>
                        Неделя: {format(currentWeekStart, "dd.MM")} - {format(addDays(currentWeekStart, 6), "dd.MM")}
                    </Box>
                </Box>
                <TableContainer>
                    <Table size="small" sx={{ minWidth: 800 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell
                                    sx={{
                                        position: "sticky",
                                        left: 0,
                                        zIndex: 2,
                                        backgroundColor: "background.paper",
                                        fontWeight: 600,
                                        minWidth: 60,
                                    }}
                                >
                                    Урок
                                </TableCell>
                                {weekSchedule.map((day) => {
                                    const isToday =
                                        format(day.date, "yyyy-MM-dd") ===
                                        format(new Date(), "yyyy-MM-dd");
                                    const dayOfWeek =
                                        day.date.getDay() === 0
                                            ? 7
                                            : day.date.getDay();
                                    const dayInfo = DAYS_OF_WEEK.find(
                                        (d) => d.value === dayOfWeek
                                    );

                                    return (
                                        <TableCell
                                            key={format(day.date, "yyyy-MM-dd")}
                                            align="center"
                                            sx={{
                                                fontWeight: 600,
                                                backgroundColor: isToday
                                                    ? "primary.light"
                                                    : "background.default",
                                                color: isToday
                                                    ? "primary.contrastText"
                                                    : "text.primary",
                                                minWidth: 160,
                                            }}
                                        >
                                            <Box>
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={600}
                                                >
                                                    {dayInfo?.short ||
                                                        dayOfWeek}
                                                </Typography>
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        opacity: 0.8,
                                                        display: "block",
                                                    }}
                                                >
                                                    {format(day.date, "dd.MM", {
                                                        locale: ru,
                                                    })}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {Array.from(
                                { length: maxLessonNumber },
                                (_, i) => i + 1
                            ).map((lessonNumber) => (
                                <TableRow key={lessonNumber}>
                                    <TableCell
                                        sx={{
                                            position: "sticky",
                                            left: 0,
                                            zIndex: 1,
                                            backgroundColor: "background.paper",
                                            fontWeight: 600,
                                            textAlign: "center",
                                        }}
                                    >
                                        <Chip
                                            label={lessonNumber}
                                            size="small"
                                            color="primary"
                                            sx={{ fontWeight: 600 }}
                                        />
                                    </TableCell>
                                    {weekSchedule.map((day) => {
                                        const lesson =
                                            day.lessons[lessonNumber] || null;
                                        const isToday =
                                            format(day.date, "yyyy-MM-dd") ===
                                            format(new Date(), "yyyy-MM-dd");

                                        return (
                                            <TableCell
                                                key={`${format(
                                                    day.date,
                                                    "yyyy-MM-dd"
                                                )}-${lessonNumber}`}
                                                sx={{
                                                    border: "1px solid",
                                                    borderColor: "divider",
                                                    backgroundColor: isToday
                                                        ? "action.hover"
                                                        : "background.paper",
                                                    minHeight: 120,
                                                    verticalAlign: "top",
                                                    position: "relative",
                                                }}
                                            >
                                                {lesson ? (
                                                    <Box>
                                                        <Typography
                                                            variant="subtitle2"
                                                            fontWeight={600}
                                                            sx={{ mb: 0.5 }}
                                                        >
                                                            {
                                                                lesson
                                                                    .assignment
                                                                    .subject
                                                                    .name
                                                            }
                                                        </Typography>
                                                        {user?.role === "teacher" && lesson.assignment?.class && (
                                                            <Typography
                                                                variant="caption"
                                                                color="primary"
                                                                display="block"
                                                                sx={{ 
                                                                    mb: 0.5,
                                                                    fontWeight: 600
                                                                }}
                                                            >
                                                                {
                                                                    lesson
                                                                        .assignment
                                                                        .class
                                                                        .name
                                                                }
                                                            </Typography>
                                                        )}
                                                        {user?.role !== "teacher" && (
                                                            <Typography
                                                                variant="caption"
                                                                color="text.secondary"
                                                                display="block"
                                                                sx={{ mb: 0.5 }}
                                                            >
                                                                {
                                                                    lesson
                                                                        .assignment
                                                                        .teacher
                                                                        .last_name
                                                                }{" "}
                                                                {
                                                                    lesson
                                                                        .assignment
                                                                        .teacher
                                                                        .first_name[0]
                                                                }
                                                                .
                                                            </Typography>
                                                        )}
                                                        {lesson.room_number && (
                                                            <Chip
                                                                label={`Каб. ${lesson.room_number}`}
                                                                size="small"
                                                                variant="outlined"
                                                                sx={{
                                                                    mb: 0.5,
                                                                    fontSize:
                                                                        "0.65rem",
                                                                }}
                                                            />
                                                        )}
                                                        {lesson.lesson_topic && (
                                                            <Typography
                                                                variant="caption"
                                                                color="text.secondary"
                                                                display="block"
                                                                sx={{
                                                                    mb: 0.5,
                                                                    fontStyle:
                                                                        "italic",
                                                                }}
                                                            >
                                                                {
                                                                    lesson.lesson_topic
                                                                }
                                                            </Typography>
                                                        )}
                                                        <Box 
                                                            sx={{ 
                                                                mt: 1,
                                                                display: "flex",
                                                                flexWrap: "wrap",
                                                                gap: 0.5,
                                                            }}
                                                        >
                                                            {lesson.homework &&
                                                            lesson.homework
                                                                .length > 0 ? (
                                                                <Tooltip
                                                                    title={
                                                                        <Box>
                                                                            <Typography
                                                                                variant="caption"
                                                                                display="block"
                                                                                sx={{
                                                                                    mb: 0.5,
                                                                                }}
                                                                            >
                                                                                {
                                                                                    lesson
                                                                                        .homework[0]
                                                                                        .description
                                                                                }
                                                                            </Typography>
                                                                            {lesson
                                                                                .homework[0]
                                                                                .next_lesson_schedule && (
                                                                                <Typography
                                                                                    variant="caption"
                                                                                    display="block"
                                                                                    sx={{
                                                                                        mt: 0.5,
                                                                                    }}
                                                                                >
                                                                                    Сдать
                                                                                    на
                                                                                    урок:{" "}
                                                                                    {format(
                                                                                        parseISO(
                                                                                            lesson
                                                                                                .homework[0]
                                                                                                .next_lesson_schedule
                                                                                                .lesson_date
                                                                                        ),
                                                                                        "EEEE, dd MMMM",
                                                                                        {
                                                                                            locale: ru,
                                                                                        }
                                                                                    )}{" "}
                                                                                    (урок{" "}
                                                                                    {
                                                                                        lesson
                                                                                            .homework[0]
                                                                                            .next_lesson_schedule
                                                                                            .lesson_number
                                                                                    }
                                                                                    )
                                                                                </Typography>
                                                                            )}
                                                                        </Box>
                                                                    }
                                                                >
                                                                    <Chip
                                                                        icon={
                                                                            <AssignmentIcon />
                                                                        }
                                                                        label="ДЗ задано"
                                                                        size="small"
                                                                        color="warning"
                                                                        sx={{
                                                                            fontSize:
                                                                                "0.65rem",
                                                                        }}
                                                                    />
                                                                </Tooltip>
                                                            ) : (
                                                                <Chip
                                                                    label="Нет ДЗ"
                                                                    size="small"
                                                                    variant="outlined"
                                                                    sx={{
                                                                        fontSize:
                                                                            "0.65rem",
                                                                        opacity: 0.5,
                                                                    }}
                                                                />
                                                            )}
                                                            
                                                            {/* Индикатор посещаемости для учителя */}
                                                            {user?.role === "teacher" && (
                                                                lesson.attendance && lesson.attendance.length > 0 ? (
                                                                    <Tooltip title="Посещаемость отмечена">
                                                                        <Chip
                                                                            icon={<CheckCircleIcon />}
                                                                            label="Посещ. ✓"
                                                                            size="small"
                                                                            color="success"
                                                                            sx={{
                                                                                fontSize: "0.65rem",
                                                                            }}
                                                                        />
                                                                    </Tooltip>
                                                                ) : (
                                                                    <Tooltip title="Посещаемость не отмечена">
                                                                        <Chip
                                                                            icon={<RadioButtonUncheckedIcon />}
                                                                            label="Посещ."
                                                                            size="small"
                                                                            variant="outlined"
                                                                            color="default"
                                                                            sx={{
                                                                                fontSize: "0.65rem",
                                                                                opacity: 0.6,
                                                                            }}
                                                                        />
                                                                    </Tooltip>
                                                                )
                                                            )}
                                                        </Box>
                                                        {user?.role ===
                                                            "teacher" && (
                                                            <Box
                                                                sx={{
                                                                    mt: 1,
                                                                    display:
                                                                        "flex",
                                                                    gap: 0.5,
                                                                }}
                                                            >
                                                                <Tooltip title="Управление домашним заданием" arrow>
                                                                    <IconButton
                                                                        size="small"
                                                                        onClick={() =>
                                                                            handleOpenHomeworkDialog(
                                                                                lesson
                                                                            )
                                                                        }
                                                                        sx={{
                                                                            p: 0.5,
                                                                        }}
                                                                    >
                                                                        <AssignmentIcon fontSize="small" />
                                                                    </IconButton>
                                                                </Tooltip>
                                                                {lesson
                                                                    .assignment
                                                                    ?.class
                                                                    ?.id && (
                                                                    <Tooltip title="Отметить посещаемость" arrow>
                                                                        <IconButton
                                                                            size="small"
                                                                            onClick={() =>
                                                                                handleOpenAttendanceMarkingDialog(
                                                                                    lesson
                                                                                )
                                                                            }
                                                                            sx={{
                                                                                p: 0.5,
                                                                            }}
                                                                        >
                                                                            <EventAvailableIcon fontSize="small" />
                                                                        </IconButton>
                                                                    </Tooltip>
                                                                )}
                                                            </Box>
                                                        )}
                                                    </Box>
                                                ) : (
                                                    <Box
                                                        sx={{
                                                            display: "flex",
                                                            alignItems:
                                                                "center",
                                                            justifyContent:
                                                                "center",
                                                            minHeight: 100,
                                                        }}
                                                    >
                                                        <Typography
                                                            variant="caption"
                                                            color="text.secondary"
                                                            sx={{
                                                                opacity: 0.3,
                                                            }}
                                                        >
                                                            —
                                                        </Typography>
                                                    </Box>
                                                )}
                                            </TableCell>
                                        );
                                    })}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>

            {selectedScheduleItem && (
                <HomeworkDialog
                    open={homeworkDialogOpen}
                    onClose={handleCloseHomeworkDialog}
                    scheduleItem={selectedScheduleItem}
                />
            )}
            {selectedScheduleIdForAttendance &&
                selectedClassIdForAttendance && (
                    <AttendanceMarkingDialog
                        open={attendanceMarkingDialogOpen}
                        onClose={handleCloseAttendanceMarkingDialog}
                        scheduleId={selectedScheduleIdForAttendance}
                        classId={selectedClassIdForAttendance}
                    />
                )}
        </Box>
    );
};

export default ScheduleView;
