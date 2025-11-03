import { useEffect, useState, useMemo, type ReactNode } from "react";
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Button,
    List,
    ListItem,
    ListItemText,
    IconButton,
    Typography,
    CircularProgress,
    Box,
    Alert,
    Snackbar,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy"; // Correct import for Grid v2
import AddCircleIcon from "@mui/icons-material/AddCircle";
import RemoveCircleIcon from "@mui/icons-material/RemoveCircle";
import { getUsers } from "../../services/userService";
import {
    getEnrolledStudents,
    enrollStudent,
    unenrollStudent,
} from "../../services/classService";
import type { Class, User } from "../../types/models";

interface Props {
    open: boolean;
    onClose: () => void;
    classItem: Class | null;
}

interface Action {
    handler: (studentId: number) => void;
    icon: ReactNode;
}

const EnrollmentDialog = ({ open, onClose, classItem }: Props) => {
    const [enrolled, setEnrolled] = useState<User[]>([]);
    const [allStudents, setAllStudents] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const fetchStudents = async () => {
        if (!classItem) return;
        setIsLoading(true);
        try {
            const [enrolledData, usersData] = await Promise.all([
                getEnrolledStudents(classItem.id),
                getUsers(),
            ]);
            // Ensure we have valid student objects
            const validEnrolled = enrolledData.filter(
                (s) => s && s.id && (s.first_name || s.last_name || s.login)
            );
            setEnrolled(validEnrolled);
            setAllStudents(usersData.filter((u) => u.role === "student"));
        } catch (error) {
            console.error("Failed to fetch students", error);
            setError("Не удалось загрузить список учеников");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            fetchStudents();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, classItem]);

    const availableStudents = useMemo(() => {
        const enrolledIds = new Set(enrolled.map((s) => s.id));
        return allStudents.filter((s) => !enrolledIds.has(s.id));
    }, [allStudents, enrolled]);

    const handleEnroll = async (studentId: number) => {
        if (!classItem) return;
        try {
            await enrollStudent(classItem.id, studentId);
            setSuccess("Ученик успешно добавлен в класс");
            setError(null);
            await fetchStudents(); // Refresh lists
        } catch (error: any) {
            console.error("Failed to enroll student", error);
            const errorMessage = error?.response?.data?.message || error?.message || "Не удалось добавить ученика";
            setError(errorMessage);
            setSuccess(null);
        }
    };

    const handleUnenroll = async (studentId: number) => {
        if (!classItem) return;
        try {
            await unenrollStudent(classItem.id, studentId);
            setSuccess("Ученик успешно удален из класса");
            setError(null);
            await fetchStudents(); // Refresh lists
        } catch (error: any) {
            console.error("Failed to unenroll student", error);
            const errorMessage = error?.response?.data?.message || error?.message || "Не удалось удалить ученика";
            setError(errorMessage);
            setSuccess(null);
        }
    };

    const renderStudentList = (students: User[], action: Action) => {
        if (!students || students.length === 0) {
            return (
                <Typography variant="body2" color="text.secondary">
                    Список пуст
                </Typography>
            );
        }
        return (
            <List dense>
                {students.map((student: User) => {
                    if (!student || !student.id) {
                        return null;
                    }
                    const fullName = student.last_name && student.first_name
                        ? `${student.last_name} ${student.first_name}`
                        : student.login || `ID: ${student.id}`;
                    return (
                        <ListItem
                            key={student.id}
                            secondaryAction={
                                <IconButton
                                    edge="end"
                                    onClick={() => action.handler(student.id)}
                                >
                                    {action.icon}
                                </IconButton>
                            }
                        >
                            <ListItemText primary={fullName} />
                        </ListItem>
                    );
                })}
            </List>
        );
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                Управление учениками в классе "{classItem?.name}"
            </DialogTitle>
            <DialogContent>
                {isLoading ? (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            my: 4,
                        }}
                    >
                        <CircularProgress />
                    </Box>
                ) : (
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid xs={12} md={6}>
                            <Typography variant="h6">
                                Доступны для зачисления
                            </Typography>
                            {renderStudentList(availableStudents, {
                                handler: handleEnroll,
                                icon: <AddCircleIcon color="success" />,
                            })}
                        </Grid>
                        <Grid xs={12} md={6}>
                            <Typography variant="h6">
                                Учатся в классе
                            </Typography>
                            {renderStudentList(enrolled, {
                                handler: handleUnenroll,
                                icon: <RemoveCircleIcon color="error" />,
                            })}
                        </Grid>
                    </Grid>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Закрыть</Button>
            </DialogActions>
            <Snackbar
                open={!!error}
                autoHideDuration={6000}
                onClose={() => setError(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                <Alert onClose={() => setError(null)} severity="error" sx={{ width: "100%" }}>
                    {error}
                </Alert>
            </Snackbar>
            <Snackbar
                open={!!success}
                autoHideDuration={3000}
                onClose={() => setSuccess(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                <Alert onClose={() => setSuccess(null)} severity="success" sx={{ width: "100%" }}>
                    {success}
                </Alert>
            </Snackbar>
        </Dialog>
    );
};

export default EnrollmentDialog;
