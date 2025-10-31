import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    CircularProgress,
    Alert,
    Button,
    Divider,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import { useSelector } from "react-redux";
import type { RootState } from "../store";
import { getMySchedule } from "../services/scheduleService";
import { format, startOfWeek, addDays } from "date-fns";
import { ru } from "date-fns/locale";
import HomeworkDialog from "./HomeworkDialog";
import AttendanceMarkingDialog from "./teacher/AttendanceMarkingDialog";
import type { Schedule as ScheduleItem } from "../types/models";

interface GroupedSchedule {
    [key: string]: ScheduleItem[];
}

const groupBy = <T, K extends keyof any>(
    array: T[],
    keyGetter: (item: T) => K
) => {
    const map = new Map<K, T[]>();
    array.forEach((item) => {
        const key = keyGetter(item);
        const collection = map.get(key);
        if (!collection) {
            map.set(key, [item]);
        } else {
            collection.push(item);
        }
    });
    return Object.fromEntries(map) as Record<K, T[]>;
};

const ScheduleView = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [schedule, setSchedule] = useState<GroupedSchedule>({});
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

    const fetchSchedule = useCallback(async () => {
        setIsLoading(true);
        try {
            const data: ScheduleItem[] = await getMySchedule();
            const grouped = groupBy(data, (item: ScheduleItem) => {
                return format(new Date(item.lesson_date), "yyyy-MM-dd");
            });
            setSchedule(grouped);
        } catch (err) {
            setError("Не удалось загрузить расписание");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSchedule();
    }, [fetchSchedule]);

    const handleOpenHomeworkDialog = (item: ScheduleItem) => {
        setSelectedScheduleItem(item);
        setHomeworkDialogOpen(true);
    };

    const handleCloseHomeworkDialog = () => {
        setHomeworkDialogOpen(false);
        setSelectedScheduleItem(null);
        // Refresh schedule to show new/updated homework
        fetchSchedule();
    };

    const handleOpenAttendanceMarkingDialog = (
        scheduleId: number,
        classId: number
    ) => {
        setSelectedScheduleIdForAttendance(scheduleId);
        setSelectedClassIdForAttendance(classId);
        setAttendanceMarkingDialogOpen(true);
    };

    const handleCloseAttendanceMarkingDialog = () => {
        setAttendanceMarkingDialogOpen(false);
        setSelectedScheduleIdForAttendance(null);
        setSelectedClassIdForAttendance(null);
        // Optionally refresh schedule if attendance status needs to be reflected
        // fetchSchedule();
    };

    const renderWeekDays = () => {
        const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
        const days = [];
        for (let i = 0; i < 7; i++) {
            days.push(addDays(weekStart, i));
        }

        return days.map((day) => {
            const dayKey = format(day, "yyyy-MM-dd");
            const lessons = schedule[dayKey] || [];

            return (
                <Grid xs={12} md={6} lg={3} key={dayKey}>
                    <Card sx={{ minHeight: 200 }}>
                        <CardContent>
                            <Typography
                                variant="h6"
                                sx={{ textTransform: "capitalize" }}
                            >
                                {format(day, "eeee, dd MMMM", { locale: ru })}
                            </Typography>
                            {lessons.length > 0 ? (
                                lessons.map((lesson: ScheduleItem) => (
                                    <Box
                                        key={lesson.id}
                                        sx={{
                                            mt: 2,
                                            p: 1.5,
                                            border: "1px solid #eee",
                                            borderRadius: 1,
                                        }}
                                    >
                                        <Typography
                                            variant="body1"
                                            fontWeight="bold"
                                        >
                                            {lesson.lesson_number}.{" "}
                                            {lesson.assignment.subject.name}
                                        </Typography>
                                        <Typography variant="body2">
                                            Учитель:{" "}
                                            {
                                                lesson.assignment.teacher
                                                    .last_name
                                            }{" "}
                                            {
                                                lesson.assignment.teacher
                                                    .first_name[0]
                                            }
                                            .
                                        </Typography>
                                        <Typography variant="body2">
                                            Кабинет: {lesson.room_number || "-"}
                                        </Typography>
                                        {lesson.lesson_topic && (
                                            <Typography variant="caption">
                                                Тема: {lesson.lesson_topic}
                                            </Typography>
                                        )}
                                        <Divider sx={{ my: 1 }} />
                                        <Box>
                                            <Typography variant="subtitle2">
                                                Домашнее задание:
                                            </Typography>
                                            {lesson.homework &&
                                            lesson.homework.length > 0 ? (
                                                <Box>
                                                    <Typography variant="body2">
                                                        {
                                                            lesson.homework[0]
                                                                .description
                                                        }
                                                    </Typography>
                                                    <Typography variant="caption">
                                                        Сдать до:{" "}
                                                        {new Date(
                                                            lesson.homework[0].due_date
                                                        ).toLocaleDateString(
                                                            "ru-RU"
                                                        )}
                                                    </Typography>
                                                </Box>
                                            ) : (
                                                <Typography variant="body2">
                                                    Не задано
                                                </Typography>
                                            )}
                                            {user?.role === "teacher" && (
                                                <Button
                                                    size="small"
                                                    sx={{ mt: 0.5 }}
                                                    onClick={() =>
                                                        handleOpenHomeworkDialog(
                                                            lesson
                                                        )
                                                    }
                                                >
                                                    {lesson.homework &&
                                                    lesson.homework.length > 0
                                                        ? "Изменить ДЗ"
                                                        : "Добавить ДЗ"}
                                                </Button>
                                            )}
                                            {user?.role === "teacher" &&
                                                lesson.assignment?.class
                                                    ?.id && (
                                                    <Button
                                                        size="small"
                                                        sx={{ mt: 0.5, ml: 1 }}
                                                        onClick={() =>
                                                            handleOpenAttendanceMarkingDialog(
                                                                lesson.id,
                                                                lesson
                                                                    .assignment
                                                                    .class.id
                                                            )
                                                        }
                                                    >
                                                        Отметить посещаемость
                                                    </Button>
                                                )}
                                        </Box>
                                    </Box>
                                ))
                            ) : (
                                <Typography sx={{ mt: 2 }}>
                                    Нет уроков
                                </Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            );
        });
    };

    if (isLoading) {
        return <CircularProgress />;
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 2 }}>
                Мое расписание
            </Typography>
            <Grid container spacing={2}>
                {renderWeekDays()}
            </Grid>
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
