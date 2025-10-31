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

    const fetchStudents = async () => {
        if (!classItem) return;
        setIsLoading(true);
        try {
            const [enrolledData, usersData] = await Promise.all([
                getEnrolledStudents(classItem.id),
                getUsers(),
            ]);
            setEnrolled(enrolledData);
            setAllStudents(usersData.filter((u) => u.role === "student"));
        } catch (error) {
            console.error("Failed to fetch students", error);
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
            fetchStudents(); // Refresh lists
        } catch (error) {
            console.error("Failed to enroll student", error);
        }
    };

    const handleUnenroll = async (studentId: number) => {
        if (!classItem) return;
        try {
            await unenrollStudent(classItem.id, studentId);
            fetchStudents(); // Refresh lists
        } catch (error) {
            console.error("Failed to unenroll student", error);
        }
    };

    const renderStudentList = (students: User[], action: Action) => (
        <List dense>
            {students.map((student: User) => (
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
                    <ListItemText
                        primary={`${student.last_name} ${student.first_name}`}
                    />
                </ListItem>
            ))}
        </List>
    );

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
        </Dialog>
    );
};

export default EnrollmentDialog;
