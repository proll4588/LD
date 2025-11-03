import { useState, useEffect, useCallback } from "react";
import { 
    Box, 
    Typography, 
    CircularProgress, 
    Alert, 
    Grid, 
    Card, 
    CardContent, 
    Chip, 
    Stack, 
    IconButton 
} from "@mui/material";
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { useParams } from "react-router-dom";
import { getStudentAttendance } from "../../services/userService";
import type { Attendance, AttendanceStatus } from "../../types/models";

const ParentChildAttendancePage = () => {
    const { childId } = useParams<{ childId: string }>();
    const studentId = childId ? parseInt(childId, 10) : null;

    const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Week navigation
    const [weekStart, setWeekStart] = useState<Date>(() => {
        const today = new Date();
        const day = today.getDay();
        // week starts on Monday
        const diffToMonday = (day === 0 ? -6 : 1) - day; // if Sunday (0) -> -6
        const start = new Date(today);
        start.setDate(today.getDate() + diffToMonday);
        start.setHours(0, 0, 0, 0);
        return start;
    });

    const fetchAttendance = useCallback(async () => {
        if (!studentId) {
            setError("Student ID not available.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const data = await getStudentAttendance(studentId);
            setAttendanceRecords(data);
        } catch (err) {
            console.error("Failed to fetch attendance records", err);
            setError("Не удалось загрузить записи посещаемости.");
        } finally {
            setLoading(false);
        }
    }, [studentId]);

    useEffect(() => {
        fetchAttendance();
    }, [fetchAttendance]);

    const statusLabel: Record<AttendanceStatus, string> = {
        present: "Присутствовал(а)",
        absent: "Отсутствовал(а)",
        late: "Опоздал(а)",
    };

    const statusColor: Record<AttendanceStatus, "success" | "error" | "warning"> = {
        present: "success",
        absent: "error",
        late: "warning",
    };

    const weekEnd = (() => {
        const end = new Date(weekStart);
        end.setDate(weekStart.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        return end;
    })();

    const total = attendanceRecords.length;
    const present = attendanceRecords.filter((r) => r.status === "present").length;
    const absent = attendanceRecords.filter((r) => r.status === "absent").length;
    const late = attendanceRecords.filter((r) => r.status === "late").length;
    const attendanceRate = total ? Math.round((present / total) * 100) : 0;

    // only absences and lates within the selected week
    const weekAbsLate = attendanceRecords
        .filter((r) => r.status === "absent" || r.status === "late")
        .filter((r) => {
            const dStr = r.schedule?.lesson_date;
            if (!dStr) return false;
            const d = new Date(dStr);
            return d >= weekStart && d <= weekEnd;
        })
        .sort((a, b) => {
            const ad = a.schedule?.lesson_date ? new Date(a.schedule.lesson_date).getTime() : 0;
            const bd = b.schedule?.lesson_date ? new Date(b.schedule.lesson_date).getTime() : 0;
            return ad - bd; // oldest to newest for reading order
        });

    // group by day string
    const weekGroups = weekAbsLate.reduce<Record<string, Attendance[]>>((acc, rec) => {
        const dateStr = rec.schedule?.lesson_date
            ? new Date(rec.schedule.lesson_date).toLocaleDateString('ru-RU')
            : 'Неизвестно';
        if (!acc[dateStr]) acc[dateStr] = [];
        acc[dateStr].push(rec);
        return acc;
    }, {});

    const goPrevWeek = () => {
        const prev = new Date(weekStart);
        prev.setDate(prev.getDate() - 7);
        setWeekStart(prev);
    };

    const goNextWeek = () => {
        const next = new Date(weekStart);
        next.setDate(next.getDate() + 7);
        setWeekStart(next);
    };

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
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
                    Посещаемость
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    История посещения уроков. Ниже — прогулы и опоздания по неделям, а статистика — за весь период
                </Typography>
            </Box>

            {/* Summary single card */}
            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Grid container spacing={2}>
                        <Grid item xs={6} md={2.4}>
                            <Stack spacing={0.5} alignItems="flex-start">
                                <Typography color="text.secondary">Всего</Typography>
                                <Typography variant="h5">{total}</Typography>
                            </Stack>
                        </Grid>
                        <Grid item xs={6} md={2.4}>
                            <Stack spacing={0.5} alignItems="flex-start">
                                <Chip size="small" label="Присутствий" color="success" variant="outlined" />
                                <Typography variant="h5">{present}</Typography>
                            </Stack>
                        </Grid>
                        <Grid item xs={6} md={2.4}>
                            <Stack spacing={0.5} alignItems="flex-start">
                                <Chip size="small" label="Отсутствий" color="error" variant="outlined" />
                                <Typography variant="h5">{absent}</Typography>
                            </Stack>
                        </Grid>
                        <Grid item xs={6} md={2.4}>
                            <Stack spacing={0.5} alignItems="flex-start">
                                <Chip size="small" label="Опозданий" color="warning" variant="outlined" />
                                <Typography variant="h5">{late}</Typography>
                            </Stack>
                        </Grid>
                        <Grid item xs={12} md={2.4}>
                            <Stack spacing={0.5} alignItems="flex-start">
                                <Typography color="text.secondary">Посещаемость</Typography>
                                <Typography variant="h5">{attendanceRate}%</Typography>
                            </Stack>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Weekly navigation */}
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                <IconButton onClick={goPrevWeek} aria-label="Предыдущая неделя">
                    <ArrowBackIosNewIcon fontSize="small" />
                </IconButton>
                <Typography variant="subtitle1" sx={{ minWidth: 220, textAlign: 'center' }}>
                    {weekStart.toLocaleDateString('ru-RU')} — {weekEnd.toLocaleDateString('ru-RU')}
                </Typography>
                <IconButton onClick={goNextWeek} aria-label="Следующая неделя">
                    <ArrowForwardIosIcon fontSize="small" />
                </IconButton>
            </Stack>

            {/* Weekly absences & lates as cards grouped by day */}
            {Object.keys(weekGroups).length === 0 ? (
                <Alert severity="info">За выбранную неделю прогулов и опозданий нет.</Alert>
            ) : (
                <Stack spacing={2}>
                    {Object.entries(weekGroups).map(([dateLabel, records]) => (
                        <Box key={dateLabel}>
                            <Typography variant="h6" sx={{ mb: 1, textTransform: 'capitalize' }}>{dateLabel}</Typography>
                            <Stack spacing={1.5}>
                                {records.map((r) => (
                                    <Card key={r.id} variant="outlined">
                                        <CardContent>
                                            <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" spacing={1} sx={{ mb: 1 }}>
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <Chip size="small" color={statusColor[r.status]} label={statusLabel[r.status]} />
                                                    <Typography variant="caption" color="text.secondary">Урок {r.schedule?.lesson_number ?? '—'}</Typography>
                                                </Stack>
                                                <Typography variant="subtitle1">
                                                    {r.schedule?.assignment.subject.name ?? 'Предмет неизвестен'}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {r.schedule ? `${r.schedule.assignment.teacher.last_name} ${r.schedule.assignment.teacher.first_name}` : 'Учитель неизвестен'}
                                                </Typography>
                                            </Stack>
                                            {r.reason && (
                                                <Box sx={{ mt: .5 }}>
                                                    <Typography variant="caption" color="text.secondary">Причина</Typography>
                                                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                                                        {r.reason}
                                                    </Typography>
                                                </Box>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </Stack>
                        </Box>
                    ))}
                </Stack>
            )}
        </Box>
    );
};

export default ParentChildAttendancePage;
