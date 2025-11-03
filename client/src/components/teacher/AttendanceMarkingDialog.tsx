import { useState, useEffect, useCallback, useMemo } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    CircularProgress,
    Alert,
    TextField,
    Box,
    Typography,
    Paper,
    Avatar,
    Divider,
    Stack,
    Chip,
    ToggleButtonGroup,
    ToggleButton,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import PersonIcon from "@mui/icons-material/Person";
import {
    getAttendanceForLesson,
    updateLessonAttendance,
} from "../../services/attendanceService";
import type { AttendanceUpdatePayload, LessonAttendance } from "../../services/attendanceService";
import { getEnrolledStudents } from "../../services/classService";
import { AttendanceStatus } from "../../types/models";
import type { User } from "../../types/models";

interface AttendanceMarkingDialogProps {
    open: boolean;
    onClose: () => void;
    scheduleId: number | null;
    classId: number | null; // Need classId to fetch enrolled students
}

interface StudentAttendanceState {
    student: User;
    status: AttendanceStatus;
    reason?: string;
}

const AttendanceMarkingDialog: React.FC<AttendanceMarkingDialogProps> = ({
    open,
    onClose,
    scheduleId,
    classId,
}) => {
    const [studentAttendance, setStudentAttendance] = useState<
        StudentAttendanceState[]
    >([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchAttendanceData = useCallback(async () => {
        if (!scheduleId || !classId) return;
        setLoading(true);
        setError(null);
        try {
            const [enrolledStudentsResponse, existingAttendanceResponse] =
                await Promise.all([
                    getEnrolledStudents(classId),
                    getAttendanceForLesson(scheduleId),
                ]);

            const studentsMap = new Map<number, User>();
            enrolledStudentsResponse.forEach(
                (student: User) => {
                    studentsMap.set(student.id, student);
                }
            );

            const existingAttendanceMap = new Map<
                number,
                { status: AttendanceStatus | null; reason: string | null }
            >();
            existingAttendanceResponse.forEach(
                (record: LessonAttendance) => {
                    existingAttendanceMap.set(record.student_id, {
                        status: record.status,
                        reason: record.reason,
                    });
                }
            );

            const initialStudentAttendance: StudentAttendanceState[] =
                Array.from(studentsMap.values()).map((student) => ({
                    student,
                    status:
                        existingAttendanceMap.get(student.id)?.status ||
                        AttendanceStatus.present, // Default to present
                    reason: existingAttendanceMap.get(student.id)?.reason || "",
                }));

            setStudentAttendance(initialStudentAttendance);
        } catch (err) {
            console.error("Failed to fetch attendance data", err);
            setError("Не удалось загрузить данные о посещаемости.");
        } finally {
            setLoading(false);
        }
    }, [scheduleId, classId]);

    useEffect(() => {
        if (open && scheduleId && classId) {
            fetchAttendanceData();
        }
    }, [open, scheduleId, classId, fetchAttendanceData]);

    const handleStatusChange = (
        studentId: number,
        status: AttendanceStatus
    ) => {
        setStudentAttendance((prev) =>
            prev.map((item) =>
                item.student.id === studentId ? { ...item, status } : item
            )
        );
    };

    const handleReasonChange = (studentId: number, reason: string) => {
        setStudentAttendance((prev) =>
            prev.map((item) =>
                item.student.id === studentId ? { ...item, reason } : item
            )
        );
    };

    const handleSave = async () => {
        if (!scheduleId) return;
        setLoading(true);
        setError(null);
        try {
            const updates: AttendanceUpdatePayload[] = studentAttendance.map(
                (item) => ({
                    studentId: item.student.id,
                    status: item.status,
                    reason: item.reason || undefined,
                })
            );
            await updateLessonAttendance(scheduleId, updates);
            onClose();
        } catch (err) {
            console.error("Failed to save attendance", err);
            setError("Не удалось сохранить посещаемость.");
        } finally {
            setLoading(false);
        }
    };

    // Статистика посещаемости
    const stats = useMemo(() => {
        const present = studentAttendance.filter(
            (item) => item.status === AttendanceStatus.present
        ).length;
        const absent = studentAttendance.filter(
            (item) => item.status === AttendanceStatus.absent
        ).length;
        const late = studentAttendance.filter(
            (item) => item.status === AttendanceStatus.late
        ).length;
        return { present, absent, late, total: studentAttendance.length };
    }, [studentAttendance]);

    const getStatusColor = (status: AttendanceStatus) => {
        switch (status) {
            case AttendanceStatus.present:
                return "success";
            case AttendanceStatus.absent:
                return "error";
            case AttendanceStatus.late:
                return "warning";
            default:
                return "default";
        }
    };

    const getStatusLabel = (status: AttendanceStatus) => {
        switch (status) {
            case AttendanceStatus.present:
                return "Присутствует";
            case AttendanceStatus.absent:
                return "Отсутствует";
            case AttendanceStatus.late:
                return "Опоздал";
            default:
                return status;
        }
    };

    if (!scheduleId || !classId) return null;

    return (
        <Dialog 
            open={open} 
            onClose={onClose} 
            fullWidth 
            maxWidth="lg"
            PaperProps={{
                sx: { borderRadius: 2 }
            }}
        >
            <DialogTitle>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <FactCheckIcon color="primary" sx={{ fontSize: 32 }} />
                    <Box>
                        <Typography variant="h5" component="div" fontWeight={600}>
                            Отметить посещаемость
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Урок ID: {scheduleId}
                        </Typography>
                    </Box>
                </Box>
            </DialogTitle>
            <Divider />
            <DialogContent sx={{ p: 3 }}>
                {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error}
                    </Alert>
                )}

                {/* Статистика */}
                <Paper
                    elevation={0}
                    sx={{
                        p: 2.5,
                        mb: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                        backgroundColor: "background.default",
                    }}
                >
                    <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                        Статистика
                    </Typography>
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                            gap: 2,
                        }}
                    >
                        <Box sx={{ textAlign: "center" }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 0.5 }}>
                                <PersonIcon fontSize="small" color="action" />
                                <Typography variant="body2" color="text.secondary">
                                    Всего
                                </Typography>
                            </Box>
                            <Typography variant="h4" fontWeight={600}>
                                {stats.total}
                            </Typography>
                        </Box>
                        <Box sx={{ textAlign: "center" }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 0.5 }}>
                                <CheckCircleIcon fontSize="small" color="success" />
                                <Typography variant="body2" color="text.secondary">
                                    Присутствуют
                                </Typography>
                            </Box>
                            <Typography variant="h4" fontWeight={600} color="success.main">
                                {stats.present}
                            </Typography>
                        </Box>
                        <Box sx={{ textAlign: "center" }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 0.5 }}>
                                <CancelIcon fontSize="small" color="error" />
                                <Typography variant="body2" color="text.secondary">
                                    Отсутствуют
                                </Typography>
                            </Box>
                            <Typography variant="h4" fontWeight={600} color="error.main">
                                {stats.absent}
                            </Typography>
                        </Box>
                        <Box sx={{ textAlign: "center" }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 0.5 }}>
                                <AccessTimeIcon fontSize="small" color="warning" />
                                <Typography variant="body2" color="text.secondary">
                                    Опоздали
                                </Typography>
                            </Box>
                            <Typography variant="h4" fontWeight={600} color="warning.main">
                                {stats.late}
                            </Typography>
                        </Box>
                    </Box>
                </Paper>

                {/* Список студентов */}
                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                        <CircularProgress size={48} />
                    </Box>
                ) : (
                    <Stack spacing={1.5}>
                        {studentAttendance.map((item) => (
                            <Paper
                                key={item.student.id}
                                elevation={0}
                                sx={{
                                    p: 2,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    borderRadius: 1.5,
                                    transition: "all 0.2s",
                                    "&:hover": {
                                        borderColor: "primary.main",
                                        backgroundColor: "action.hover",
                                    },
                                }}
                            >
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "flex-start",
                                        gap: 2,
                                        flexWrap: { xs: "wrap", md: "nowrap" },
                                    }}
                                >
                                    {/* Информация о студенте */}
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, minWidth: 250 }}>
                                        <Avatar
                                            sx={{
                                                bgcolor: "primary.main",
                                                width: 40,
                                                height: 40,
                                                fontSize: 14,
                                                fontWeight: 600,
                                            }}
                                        >
                                            {item.student.first_name?.[0] || "?"}
                                            {item.student.last_name?.[0] || ""}
                                        </Avatar>
                                        <Box>
                                            <Typography variant="body1" fontWeight={600}>
                                                {item.student.last_name} {item.student.first_name}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {item.student.login}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    {/* Статус */}
                                    <Box sx={{ flexGrow: 1 }}>
                                        <ToggleButtonGroup
                                            value={item.status}
                                            exclusive
                                            onChange={(_, newStatus) => {
                                                if (newStatus !== null) {
                                                    handleStatusChange(item.student.id, newStatus);
                                                }
                                            }}
                                            size="small"
                                            fullWidth
                                            sx={{ maxWidth: 400 }}
                                        >
                                            <ToggleButton 
                                                value={AttendanceStatus.present}
                                                sx={{
                                                    "&.Mui-selected": {
                                                        bgcolor: "success.main",
                                                        color: "white",
                                                        "&:hover": {
                                                            bgcolor: "success.dark",
                                                        },
                                                    },
                                                }}
                                            >
                                                <CheckCircleIcon sx={{ mr: 0.5, fontSize: 18 }} />
                                                Присутствует
                                            </ToggleButton>
                                            <ToggleButton 
                                                value={AttendanceStatus.late}
                                                sx={{
                                                    "&.Mui-selected": {
                                                        bgcolor: "warning.main",
                                                        color: "white",
                                                        "&:hover": {
                                                            bgcolor: "warning.dark",
                                                        },
                                                    },
                                                }}
                                            >
                                                <AccessTimeIcon sx={{ mr: 0.5, fontSize: 18 }} />
                                                Опоздал
                                            </ToggleButton>
                                            <ToggleButton 
                                                value={AttendanceStatus.absent}
                                                sx={{
                                                    "&.Mui-selected": {
                                                        bgcolor: "error.main",
                                                        color: "white",
                                                        "&:hover": {
                                                            bgcolor: "error.dark",
                                                        },
                                                    },
                                                }}
                                            >
                                                <CancelIcon sx={{ mr: 0.5, fontSize: 18 }} />
                                                Отсутствует
                                            </ToggleButton>
                                        </ToggleButtonGroup>
                                    </Box>
                                </Box>

                                {/* Поле для причины */}
                                {(item.status === AttendanceStatus.absent ||
                                    item.status === AttendanceStatus.late) && (
                                    <Box sx={{ mt: 2 }}>
                                        <TextField
                                            label="Причина"
                                            placeholder="Укажите причину..."
                                            fullWidth
                                            size="small"
                                            value={item.reason || ""}
                                            onChange={(e) =>
                                                handleReasonChange(
                                                    item.student.id,
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </Box>
                                )}
                            </Paper>
                        ))}
                    </Stack>
                )}
            </DialogContent>
            <Divider />
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose} color="inherit" size="large">
                    Отмена
                </Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={loading}
                    size="large"
                    sx={{ minWidth: 120 }}
                >
                    Сохранить
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AttendanceMarkingDialog;
