import { useEffect, useState, useMemo } from "react";
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Button,
    Typography,
    CircularProgress,
    Box,
    Alert,
    Snackbar,
    Paper,
    Chip,
    Avatar,
    Divider,
    Stack,
    TextField,
    InputAdornment,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import PersonRemoveIcon from "@mui/icons-material/PersonRemove";
import SchoolIcon from "@mui/icons-material/School";
import SearchIcon from "@mui/icons-material/Search";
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

const EnrollmentDialog = ({ open, onClose, classItem }: Props) => {
    const [enrolled, setEnrolled] = useState<User[]>([]);
    const [allStudents, setAllStudents] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [searchAvailable, setSearchAvailable] = useState("");
    const [searchEnrolled, setSearchEnrolled] = useState("");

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
        const available = allStudents.filter((s) => !enrolledIds.has(s.id));
        
        if (!searchAvailable) return available;
        
        const searchLower = searchAvailable.toLowerCase();
        return available.filter((s) => {
            const fullName = `${s.last_name} ${s.first_name}`.toLowerCase();
            return fullName.includes(searchLower) || s.login?.toLowerCase().includes(searchLower);
        });
    }, [allStudents, enrolled, searchAvailable]);

    const filteredEnrolled = useMemo(() => {
        if (!searchEnrolled) return enrolled;
        
        const searchLower = searchEnrolled.toLowerCase();
        return enrolled.filter((s) => {
            const fullName = `${s.last_name} ${s.first_name}`.toLowerCase();
            return fullName.includes(searchLower) || s.login?.toLowerCase().includes(searchLower);
        });
    }, [enrolled, searchEnrolled]);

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

    const renderStudentCard = (student: User, onAction: () => void, actionIcon: React.ReactNode, actionLabel: string, actionColor: "success" | "error") => {
        if (!student || !student.id) return null;
        
        const fullName = student.last_name && student.first_name
            ? `${student.last_name} ${student.first_name}`
            : student.login || `ID: ${student.id}`;
        
        return (
            <Paper
                key={student.id}
                elevation={0}
                sx={{
                    p: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 1.5,
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    transition: "all 0.2s",
                    "&:hover": {
                        borderColor: "primary.main",
                        backgroundColor: "action.hover",
                    },
                }}
            >
                <Avatar
                    sx={{
                        bgcolor: "primary.main",
                        width: 40,
                        height: 40,
                        fontSize: 14,
                        fontWeight: 600,
                    }}
                >
                    {student.first_name?.[0] || student.login?.[0] || "?"}
                    {student.last_name?.[0] || ""}
                </Avatar>
                <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body1" fontWeight={600}>
                        {fullName}
                    </Typography>
                    {student.login && (
                        <Typography variant="body2" color="text.secondary">
                            {student.login}
                        </Typography>
                    )}
                </Box>
                <Button
                    variant="outlined"
                    color={actionColor}
                    size="small"
                    startIcon={actionIcon}
                    onClick={onAction}
                    sx={{ minWidth: 110 }}
                >
                    {actionLabel}
                </Button>
            </Paper>
        );
    };

    return (
        <Dialog 
            open={open} 
            onClose={onClose} 
            maxWidth="lg" 
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 2,
                }
            }}
        >
            <DialogTitle>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SchoolIcon color="primary" sx={{ fontSize: 32 }} />
                    <Box>
                        <Typography variant="h5" component="div" fontWeight={600}>
                            Управление учениками
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Класс: {classItem?.name}
                        </Typography>
                    </Box>
                </Box>
            </DialogTitle>
            <Divider />
            <DialogContent sx={{ p: 3 }}>
                {isLoading ? (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            minHeight: 400,
                        }}
                    >
                        <CircularProgress size={48} />
                    </Box>
                ) : (
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: { xs: "column", md: "row" },
                            gap: 3,
                        }}
                    >
                        {/* Доступные для зачисления */}
                        <Box sx={{ flex: { xs: "1 1 100%", md: "1 1 50%" } }}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 3,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    borderRadius: 2,
                                    height: "100%",
                                    backgroundColor: "background.default",
                                }}
                            >
                                <Box sx={{ mb: 2 }}>
                                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                                        <Typography variant="h6" fontWeight={600}>
                                            Доступны для зачисления
                                        </Typography>
                                        <Chip
                                            label={availableStudents.length}
                                            size="small"
                                            color="default"
                                        />
                                    </Box>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        placeholder="Поиск учеников..."
                                        value={searchAvailable}
                                        onChange={(e) => setSearchAvailable(e.target.value)}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <SearchIcon fontSize="small" />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                </Box>
                                
                                <Box
                                    sx={{
                                        maxHeight: 500,
                                        overflowY: "auto",
                                        pr: 1,
                                    }}
                                >
                                    {availableStudents.length === 0 ? (
                                        <Box
                                            sx={{
                                                textAlign: "center",
                                                py: 6,
                                                color: "text.secondary",
                                            }}
                                        >
                                            <SchoolIcon
                                                sx={{ fontSize: 64, opacity: 0.3, mb: 2 }}
                                            />
                                            <Typography variant="body1">
                                                {searchAvailable ? "Ученики не найдены" : "Нет доступных учеников"}
                                            </Typography>
                                            <Typography variant="body2">
                                                {searchAvailable ? "Попробуйте изменить поисковый запрос" : "Все ученики уже зачислены"}
                                            </Typography>
                                        </Box>
                                    ) : (
                                        <Stack spacing={1.5}>
                                            {availableStudents.map((student) =>
                                                renderStudentCard(
                                                    student,
                                                    () => handleEnroll(student.id),
                                                    <PersonAddIcon />,
                                                    "Добавить",
                                                    "success"
                                                )
                                            )}
                                        </Stack>
                                    )}
                                </Box>
                            </Paper>
                        </Box>

                        {/* Зачисленные ученики */}
                        <Box sx={{ flex: { xs: "1 1 100%", md: "1 1 50%" } }}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 3,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    borderRadius: 2,
                                    height: "100%",
                                }}
                            >
                                <Box sx={{ mb: 2 }}>
                                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                                        <Typography variant="h6" fontWeight={600}>
                                            Учатся в классе
                                        </Typography>
                                        <Chip
                                            label={enrolled.length}
                                            size="small"
                                            color="primary"
                                        />
                                    </Box>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        placeholder="Поиск учеников..."
                                        value={searchEnrolled}
                                        onChange={(e) => setSearchEnrolled(e.target.value)}
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <SearchIcon fontSize="small" />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                </Box>
                                
                                <Box
                                    sx={{
                                        maxHeight: 500,
                                        overflowY: "auto",
                                        pr: 1,
                                    }}
                                >
                                    {filteredEnrolled.length === 0 ? (
                                        <Box
                                            sx={{
                                                textAlign: "center",
                                                py: 6,
                                                color: "text.secondary",
                                            }}
                                        >
                                            <SchoolIcon
                                                sx={{ fontSize: 64, opacity: 0.3, mb: 2 }}
                                            />
                                            <Typography variant="body1">
                                                {searchEnrolled ? "Ученики не найдены" : "Нет зачисленных учеников"}
                                            </Typography>
                                            <Typography variant="body2">
                                                {searchEnrolled ? "Попробуйте изменить поисковый запрос" : "Добавьте первого ученика в класс"}
                                            </Typography>
                                        </Box>
                                    ) : (
                                        <Stack spacing={1.5}>
                                            {filteredEnrolled.map((student) =>
                                                renderStudentCard(
                                                    student,
                                                    () => handleUnenroll(student.id),
                                                    <PersonRemoveIcon />,
                                                    "Удалить",
                                                    "error"
                                                )
                                            )}
                                        </Stack>
                                    )}
                                </Box>
                            </Paper>
                        </Box>
                    </Box>
                )}
            </DialogContent>
            <Divider />
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button 
                    onClick={onClose}
                    variant="contained"
                    size="large"
                >
                    Закрыть
                </Button>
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
