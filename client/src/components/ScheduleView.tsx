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
import Grid from "@mui/material/Grid";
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
            const isToday = format(day, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");

            return (
                <Grid item xs={12} md={6} lg={3} key={dayKey}>
                    <Card 
                        sx={{ 
                            minHeight: 200,
                            border: isToday ? '2px solid' : '1px solid',
                            borderColor: isToday ? 'primary.main' : 'divider',
                        }}
                    >
                        <CardContent>
                            <Typography
                                variant="h6"
                                sx={{ 
                                    textTransform: "capitalize",
                                    fontWeight: isToday ? 600 : 500,
                                    color: isToday ? 'primary.main' : 'text.primary',
                                    mb: 2,
                                }}
                            >
                                {format(day, "eeee, dd MMMM", { locale: ru })}
                            </Typography>
                            {lessons.length > 0 ? (
                                lessons.map((lesson: ScheduleItem) => (
                                    <Card
                                        key={lesson.id}
                                        variant="outlined"
                                        sx={{
                                            mt: 1.5,
                                            p: 1.5,
                                            backgroundColor: 'background.paper',
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <Box
                                                sx={{
                                                    width: 24,
                                                    height: 24,
                                                    borderRadius: '50%',
                                                    bgcolor: 'primary.main',
                                                    color: 'white',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 600,
                                                    mr: 1,
                                                }}
                                            >
                                                {lesson.lesson_number}
                                            </Box>
                                            <Typography
                                                variant="body1"
                                                fontWeight={600}
                                            >
                                                {lesson.assignment.subject.name}
                                            </Typography>
                                        </Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                                            {lesson.assignment.teacher.last_name}{" "}
                                            {lesson.assignment.teacher.first_name[0]}.
                                        </Typography>
                                        {lesson.room_number && (
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                                                Кабинет: {lesson.room_number}
                                            </Typography>
                                        )}
                                        {lesson.lesson_topic && (
                                            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                                                {lesson.lesson_topic}
                                            </Typography>
                                        )}
                                        <Divider sx={{ my: 1 }} />
                                        <Box>
                                            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 0.5 }}>
                                                Домашнее задание:
                                            </Typography>
                                            {lesson.homework && lesson.homework.length > 0 ? (
                                                <Box>
                                                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                                                        {lesson.homework[0].description}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Сдать до: {new Date(
                                                            lesson.homework[0].due_date
                                                        ).toLocaleDateString("ru-RU")}
                                                    </Typography>
                                                </Box>
                                            ) : (
                                                <Typography variant="body2" color="text.secondary">
                                                    Не задано
                                                </Typography>
                                            )}
                                            {user?.role === "teacher" && (
                                                <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        onClick={() => handleOpenHomeworkDialog(lesson)}
                                                    >
                                                        {lesson.homework && lesson.homework.length > 0
                                                            ? "Изменить ДЗ"
                                                            : "Добавить ДЗ"}
                                                    </Button>
                                                    {lesson.assignment?.class?.id && (
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            onClick={() =>
                                                                handleOpenAttendanceMarkingDialog(
                                                                    lesson.id,
                                                                    lesson.assignment.class.id
                                                                )
                                                            }
                                                        >
                                                            Посещаемость
                                                        </Button>
                                                    )}
                                                </Box>
                                            )}
                                        </Box>
                                    </Card>
                                ))
                            ) : (
                                <Box sx={{ mt: 2, textAlign: 'center', py: 2 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Нет уроков
                                    </Typography>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            );
        });
    };

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <Box>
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
