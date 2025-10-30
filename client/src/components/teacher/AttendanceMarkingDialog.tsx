import { useState, useEffect, useCallback } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    CircularProgress,
    Alert,
    List,
    ListItem,
    ListItemText,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Box,
} from "@mui/material";
import {
    getAttendanceForLesson,
    updateLessonAttendance,
} from "../../services/attendanceService";
import type { AttendanceUpdatePayload } from "../../services/attendanceService";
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
                (enrollment: { student: User }) => {
                    studentsMap.set(enrollment.student.id, enrollment.student);
                }
            );

            const existingAttendanceMap = new Map<
                number,
                { status: AttendanceStatus; reason?: string }
            >();
            existingAttendanceResponse.forEach(
                (record: {
                    student_id: number;
                    status: AttendanceStatus;
                    reason?: string;
                }) => {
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
            onClose(); // Close on successful save
        } catch (err) {
            console.error("Failed to save attendance", err);
            setError("Не удалось сохранить посещаемость.");
        } finally {
            setLoading(false);
        }
    };

    if (!scheduleId || !classId) return null; // Should not happen if used correctly

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>
                Отметить посещаемость для урока ID: {scheduleId}
            </DialogTitle>
            <DialogContent>
                {loading && (
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <CircularProgress />
                    </Box>
                )}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <List>
                    {studentAttendance.map((item) => (
                        <ListItem key={item.student.id} divider>
                            <ListItemText
                                primary={`${item.student.last_name} ${item.student.first_name} (${item.student.login})`}
                            />
                            <FormControl
                                sx={{ minWidth: 120, mr: 2 }}
                                size="small"
                            >
                                <InputLabel>Статус</InputLabel>
                                <Select
                                    value={item.status}
                                    label="Статус"
                                    onChange={(e) =>
                                        handleStatusChange(
                                            item.student.id,
                                            e.target.value as AttendanceStatus
                                        )
                                    }
                                >
                                    {Object.values(AttendanceStatus).map(
                                        (status) => (
                                            <MenuItem
                                                key={status}
                                                value={status}
                                            >
                                                {status ===
                                                AttendanceStatus.present
                                                    ? "Присутствует"
                                                    : status ===
                                                      AttendanceStatus.absent
                                                    ? "Отсутствует"
                                                    : "Опоздал"}
                                            </MenuItem>
                                        )
                                    )}
                                </Select>
                            </FormControl>
                            {(item.status === AttendanceStatus.absent ||
                                item.status === AttendanceStatus.late) && (
                                <TextField
                                    label="Причина"
                                    variant="outlined"
                                    size="small"
                                    value={item.reason}
                                    onChange={(e) =>
                                        handleReasonChange(
                                            item.student.id,
                                            e.target.value
                                        )
                                    }
                                    sx={{ width: 200 }}
                                />
                            )}
                        </ListItem>
                    ))}
                </List>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={loading}
                >
                    Сохранить
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AttendanceMarkingDialog;
