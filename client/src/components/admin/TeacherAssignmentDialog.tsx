import { useEffect, useState } from "react";
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Button,
    Typography,
    CircularProgress,
    Box,
    Autocomplete,
    TextField,
    Paper,
    Chip,
    Avatar,
    Divider,
    Stack,
    Alert,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import SchoolIcon from "@mui/icons-material/School";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import { getUsers } from "../../services/userService";
import { getSubjects } from "../../services/subjectService";
import {
    getAssignedTeachers,
    assignTeacher,
    unassignTeacher,
} from "../../services/classService";
import type {
    Class,
    User,
    Subject,
    TeacherSubjectAssignment,
} from "../../types/models";

interface Props {
    open: boolean;
    onClose: () => void;
    classItem: Class | null;
}

const TeacherAssignmentDialog = ({ open, onClose, classItem }: Props) => {
    const [assignments, setAssignments] = useState<TeacherSubjectAssignment[]>(
        []
    );
    const [allTeachers, setAllTeachers] = useState<User[]>([]);
    const [allSubjects, setAllSubjects] = useState<Subject[]>([]);
    const [selectedTeacher, setSelectedTeacher] = useState<User | null>(null);
    const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string>("");

    const fetchData = async () => {
        if (!classItem) return;
        setIsLoading(true);
        try {
            const [assignedData, usersData, subjectsData] = await Promise.all([
                getAssignedTeachers(classItem.id),
                getUsers(),
                getSubjects(),
            ]);
            setAssignments(assignedData);
            setAllTeachers(usersData.filter((u) => u.role === "teacher"));
            setAllSubjects(subjectsData);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            fetchData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, classItem]);

    const handleAssign = async () => {
        if (!classItem || !selectedTeacher || !selectedSubject) return;
        
        // Проверка на дублирование
        const isDuplicate = assignments.some(
            (a) =>
                a.teacher.id === selectedTeacher.id &&
                a.subject.id === selectedSubject.id
        );

        if (isDuplicate) {
            setError(
                "Этот учитель уже назначен на данный предмет в этом классе"
            );
            return;
        }

        try {
            setError("");
            await assignTeacher(
                classItem.id,
                selectedTeacher.id,
                selectedSubject.id
            );
            setSelectedTeacher(null);
            setSelectedSubject(null);
            fetchData();
        } catch (error) {
            console.error("Failed to assign teacher", error);
            setError("Не удалось назначить учителя");
        }
    };

    const handleUnassign = async (assignmentId: number) => {
        if (!classItem) return;
        try {
            setError("");
            await unassignTeacher(classItem.id, assignmentId);
            fetchData();
        } catch (error) {
            console.error("Failed to unassign teacher", error);
            setError("Не удалось удалить назначение");
        }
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
                            Управление учителями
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
                            minHeight: 300,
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
                        {/* Форма добавления */}
                        <Box sx={{ flex: { xs: "1 1 100%", md: "0 0 40%" } }}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 3,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    borderRadius: 2,
                                    backgroundColor: "background.default",
                                    height: "100%",
                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
                                    <PersonAddIcon color="primary" />
                                    <Typography variant="h6" fontWeight={600}>
                                        Назначить учителя
                                    </Typography>
                                </Box>
                                
                                {error && (
                                    <Alert severity="error" sx={{ mb: 2 }}>
                                        {error}
                                    </Alert>
                                )}

                                <Stack spacing={2.5}>
                                    <Autocomplete
                                        value={selectedTeacher}
                                        onChange={(_, newValue) => {
                                            setSelectedTeacher(newValue);
                                            setError("");
                                        }}
                                        options={allTeachers}
                                        getOptionLabel={(option) =>
                                            `${option.last_name} ${option.first_name}`
                                        }
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Выберите учителя"
                                                placeholder="Начните вводить имя..."
                                                required
                                            />
                                        )}
                                        renderOption={(props, option) => (
                                            <Box component="li" {...props}>
                                                <Avatar
                                                    sx={{
                                                        width: 32,
                                                        height: 32,
                                                        mr: 1.5,
                                                        bgcolor: "primary.main",
                                                        fontSize: 14,
                                                    }}
                                                >
                                                    {option.first_name[0]}
                                                    {option.last_name[0]}
                                                </Avatar>
                                                <Typography>
                                                    {option.last_name} {option.first_name}
                                                </Typography>
                                            </Box>
                                        )}
                                        noOptionsText="Учителя не найдены"
                                    />

                                    <Autocomplete
                                        value={selectedSubject}
                                        onChange={(_, newValue) => {
                                            setSelectedSubject(newValue);
                                            setError("");
                                        }}
                                        options={allSubjects}
                                        getOptionLabel={(option) => option.name}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Выберите предмет"
                                                placeholder="Начните вводить название..."
                                                required
                                            />
                                        )}
                                        renderOption={(props, option) => (
                                            <Box component="li" {...props}>
                                                <MenuBookIcon
                                                    sx={{ mr: 1.5, color: "text.secondary" }}
                                                />
                                                <Typography>{option.name}</Typography>
                                            </Box>
                                        )}
                                        noOptionsText="Предметы не найдены"
                                    />

                                    <Button
                                        variant="contained"
                                        size="large"
                                        onClick={handleAssign}
                                        disabled={!selectedTeacher || !selectedSubject}
                                        startIcon={<PersonAddIcon />}
                                        sx={{ 
                                            mt: 1,
                                            py: 1.5,
                                            fontWeight: 600,
                                        }}
                                    >
                                        Назначить
                                    </Button>
                                </Stack>
                            </Paper>
                        </Box>

                        {/* Список назначений */}
                        <Box sx={{ flex: { xs: "1 1 100%", md: "1 1 60%" } }}>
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
                                <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                                    Текущие назначения
                                    <Chip
                                        label={assignments.length}
                                        size="small"
                                        color="primary"
                                        sx={{ ml: 1.5 }}
                                    />
                                </Typography>

                                {assignments.length === 0 ? (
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
                                            Пока нет назначенных учителей
                                        </Typography>
                                        <Typography variant="body2">
                                            Добавьте первого учителя для этого класса
                                        </Typography>
                                    </Box>
                                ) : (
                                    <Stack spacing={1.5}>
                                        {assignments.map((ass: TeacherSubjectAssignment) => (
                                            <Paper
                                                key={ass.id}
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
                                                        width: 48,
                                                        height: 48,
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {ass.teacher.first_name[0]}
                                                    {ass.teacher.last_name[0]}
                                                </Avatar>
                                                <Box sx={{ flexGrow: 1 }}>
                                                    <Typography
                                                        variant="body1"
                                                        fontWeight={600}
                                                    >
                                                        {ass.teacher.last_name}{" "}
                                                        {ass.teacher.first_name}
                                                    </Typography>
                                                    <Box
                                                        sx={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: 0.5,
                                                            mt: 0.5,
                                                        }}
                                                    >
                                                        <MenuBookIcon
                                                            sx={{
                                                                fontSize: 16,
                                                                color: "text.secondary",
                                                            }}
                                                        />
                                                        <Typography
                                                            variant="body2"
                                                            color="text.secondary"
                                                        >
                                                            {ass.subject.name}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                                <Button
                                                    variant="outlined"
                                                    color="error"
                                                    size="small"
                                                    startIcon={<DeleteIcon />}
                                                    onClick={() => handleUnassign(ass.id)}
                                                    sx={{ minWidth: 120 }}
                                                >
                                                    Удалить
                                                </Button>
                                            </Paper>
                                        ))}
                                    </Stack>
                                )}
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
        </Dialog>
    );
};

export default TeacherAssignmentDialog;
