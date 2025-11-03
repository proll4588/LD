import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Button,
    Card,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    CircularProgress,
    Alert,
    Snackbar,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import {
    getScheduleTemplate,
    createScheduleTemplate,
    updateScheduleTemplate,
    deleteScheduleTemplate,
    type ScheduleTemplate,
    type CreateScheduleTemplatePayload,
    type UpdateScheduleTemplatePayload,
} from "../../services/scheduleService";
import { getClasses, getAssignedTeachers, updateClass } from "../../services/classService";
import type { Class, TeacherSubjectAssignment } from "../../types/models";

const DAYS_OF_WEEK = [
    { value: 1, label: "Понедельник" },
    { value: 2, label: "Вторник" },
    { value: 3, label: "Среда" },
    { value: 4, label: "Четверг" },
    { value: 5, label: "Пятница" },
    { value: 6, label: "Суббота" },
    { value: 7, label: "Воскресенье" },
];

const AdminSchedulePage = () => {
    const [classes, setClasses] = useState<Class[]>([]);
    const [selectedClassId, setSelectedClassId] = useState<number | "">("");
    const [selectedClass, setSelectedClass] = useState<Class | null>(null);
    const [assignments, setAssignments] = useState<TeacherSubjectAssignment[]>([]);
    const [templates, setTemplates] = useState<ScheduleTemplate[]>([]);
    const [loading, setLoading] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<ScheduleTemplate | null>(null);
    const [dialogData, setDialogData] = useState<{
        day_of_week: number;
        lesson_number: number;
    } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    
    const maxLessons = selectedClass?.max_lessons_per_day || 8;

    const fetchClasses = useCallback(async () => {
        try {
            const data = await getClasses();
            setClasses(data);
        } catch (error) {
            console.error("Failed to fetch classes", error);
        }
    }, []);

    const fetchAssignments = useCallback(async (classId: number) => {
        try {
            const data = await getAssignedTeachers(classId);
            setAssignments(data);
        } catch (error) {
            console.error("Failed to fetch assignments", error);
        }
    }, []);

    const fetchTemplates = useCallback(async (classId: number) => {
        setLoading(true);
        try {
            const data = await getScheduleTemplate(classId);
            setTemplates(data);
        } catch (error) {
            console.error("Failed to fetch templates", error);
            setError("Не удалось загрузить расписание");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchClasses();
    }, [fetchClasses]);

    useEffect(() => {
        if (selectedClassId && typeof selectedClassId === "number") {
            const cls = classes.find((c) => c.id === selectedClassId);
            setSelectedClass(cls || null);
            fetchAssignments(selectedClassId);
            fetchTemplates(selectedClassId);
        } else {
            setSelectedClass(null);
            setAssignments([]);
            setTemplates([]);
        }
    }, [selectedClassId, classes, fetchAssignments, fetchTemplates]);

    const getTemplate = (dayOfWeek: number, lessonNumber: number): ScheduleTemplate | null => {
        return (
            templates.find(
                (t) => t.day_of_week === dayOfWeek && t.lesson_number === lessonNumber
            ) || null
        );
    };

    const handleCellClick = (dayOfWeek: number, lessonNumber: number) => {
        const template = getTemplate(dayOfWeek, lessonNumber);
        setEditingTemplate(template);
        setDialogData({ day_of_week: dayOfWeek, lesson_number: lessonNumber });
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setEditingTemplate(null);
        setDialogData(null);
    };

    const handleSave = async (data: CreateScheduleTemplatePayload | UpdateScheduleTemplatePayload) => {
        if (!selectedClassId || typeof selectedClassId !== "number") return;

        try {
            if (editingTemplate) {
                await updateScheduleTemplate(editingTemplate.id, data as UpdateScheduleTemplatePayload);
                setSuccess("Расписание обновлено");
            } else {
                await createScheduleTemplate(data as CreateScheduleTemplatePayload);
                setSuccess("Урок добавлен в расписание");
            }
            fetchTemplates(selectedClassId);
            handleCloseDialog();
        } catch (error: any) {
            console.error("Failed to save template", error);
            setError(error?.response?.data?.message || "Не удалось сохранить расписание");
        }
    };

    const handleDelete = async (template: ScheduleTemplate) => {
        if (!window.confirm("Вы уверены, что хотите удалить этот урок из расписания?")) {
            return;
        }

        try {
            await deleteScheduleTemplate(template.id);
            setSuccess("Урок удален из расписания");
            if (selectedClassId && typeof selectedClassId === "number") {
                fetchTemplates(selectedClassId);
            }
        } catch (error: any) {
            console.error("Failed to delete template", error);
            setError("Не удалось удалить урок");
        }
    };

    const handleMaxLessonsChange = async (newValue: number) => {
        if (!selectedClass || !selectedClassId || typeof selectedClassId !== "number") return;

        try {
            await updateClass(selectedClassId, { max_lessons_per_day: newValue });
            setSelectedClass({ ...selectedClass, max_lessons_per_day: newValue });
            setSuccess("Количество уроков обновлено");
            // Обновляем список классов
            fetchClasses();
        } catch (error: any) {
            console.error("Failed to update max lessons", error);
            setError("Не удалось обновить количество уроков");
        }
    };

    return (
        <Box>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 3,
                    gap: 2,
                    flexWrap: "wrap",
                }}
            >
                <Typography variant="h5" fontWeight={600}>
                    Управление расписанием
                </Typography>
                <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                    {selectedClass && (
                        <TextField
                            label="Уроков в день"
                            type="number"
                            size="small"
                            value={maxLessons}
                            onChange={(e) => {
                                const value = parseInt(e.target.value, 10);
                                if (value >= 1 && value <= 12) {
                                    handleMaxLessonsChange(value);
                                }
                            }}
                            inputProps={{ min: 1, max: 12 }}
                            sx={{ width: 120 }}
                        />
                    )}
                    <FormControl sx={{ minWidth: 250 }}>
                        <InputLabel>Выберите класс</InputLabel>
                        <Select
                            value={selectedClassId}
                            onChange={(e) => setSelectedClassId(e.target.value as number | "")}
                            label="Выберите класс"
                        >
                            {classes.map((cls) => (
                                <MenuItem key={cls.id} value={cls.id}>
                                    {cls.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
            </Box>

            {selectedClassId && typeof selectedClassId === "number" ? (
                <Card>
                    {loading ? (
                        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell
                                            sx={{
                                                position: "sticky",
                                                left: 0,
                                                zIndex: 1,
                                                backgroundColor: "background.paper",
                                                fontWeight: 600,
                                            }}
                                        >
                                            Урок
                                        </TableCell>
                                        {DAYS_OF_WEEK.map((day) => (
                                            <TableCell key={day.value} align="center" sx={{ fontWeight: 600 }}>
                                                {day.label}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {Array.from({ length: maxLessons }, (_, i) => i + 1).map((lessonNumber) => (
                                        <TableRow key={lessonNumber}>
                                            <TableCell
                                                sx={{
                                                    position: "sticky",
                                                    left: 0,
                                                    zIndex: 1,
                                                    backgroundColor: "background.paper",
                                                    fontWeight: 600,
                                                }}
                                            >
                                                {lessonNumber}
                                            </TableCell>
                                            {DAYS_OF_WEEK.map((day) => {
                                                const template = getTemplate(day.value, lessonNumber);
                                                return (
                                                    <TableCell
                                                        key={day.value}
                                                        onClick={() => handleCellClick(day.value, lessonNumber)}
                                                        sx={{
                                                            cursor: "pointer",
                                                            border: "1px solid",
                                                            borderColor: "divider",
                                                            minWidth: 200,
                                                            position: "relative",
                                                            "&:hover": {
                                                                backgroundColor: "action.hover",
                                                            },
                                                        }}
                                                    >
                                                        {template ? (
                                                            <Box>
                                                                <Typography variant="body2" fontWeight={600}>
                                                                    {template.assignment.subject.name}
                                                                </Typography>
                                                                <Typography variant="caption" color="text.secondary">
                                                                    {template.assignment.teacher.last_name}{" "}
                                                                    {template.assignment.teacher.first_name}
                                                                </Typography>
                                                                {template.room_number && (
                                                                    <Typography variant="caption" color="text.secondary" display="block">
                                                                        Каб. {template.room_number}
                                                                    </Typography>
                                                                )}
                                                                <Box sx={{ display: "flex", gap: 0.5, mt: 1 }}>
                                                                    <IconButton
                                                                        size="small"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleCellClick(day.value, lessonNumber);
                                                                        }}
                                                                    >
                                                                        <EditIcon fontSize="small" />
                                                                    </IconButton>
                                                                    <IconButton
                                                                        size="small"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleDelete(template);
                                                                        }}
                                                                    >
                                                                        <DeleteIcon fontSize="small" />
                                                                    </IconButton>
                                                                </Box>
                                                            </Box>
                                                        ) : (
                                                            <Box
                                                                sx={{
                                                                    display: "flex",
                                                                    alignItems: "center",
                                                                    justifyContent: "center",
                                                                    minHeight: 80,
                                                                }}
                                                            >
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleCellClick(day.value, lessonNumber);
                                                                    }}
                                                                >
                                                                    <AddIcon />
                                                                </IconButton>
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
                    )}
                </Card>
            ) : (
                <Card>
                    <Box sx={{ p: 4, textAlign: "center" }}>
                        <Typography variant="body1" color="text.secondary">
                            Выберите класс для редактирования расписания
                        </Typography>
                    </Box>
                </Card>
            )}

            <ScheduleTemplateDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                onSave={handleSave}
                template={editingTemplate}
                dialogData={dialogData}
                classId={selectedClassId && typeof selectedClassId === "number" ? selectedClassId : null}
                assignments={assignments}
            />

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
        </Box>
    );
};

interface ScheduleTemplateDialogProps {
    open: boolean;
    onClose: () => void;
    onSave: (data: CreateScheduleTemplatePayload | UpdateScheduleTemplatePayload) => void;
    template: ScheduleTemplate | null;
    dialogData: { day_of_week: number; lesson_number: number } | null;
    classId: number | null;
    assignments: TeacherSubjectAssignment[];
}

const ScheduleTemplateDialog = ({
    open,
    onClose,
    onSave,
    template,
    dialogData,
    classId,
    assignments,
}: ScheduleTemplateDialogProps) => {
    const [formData, setFormData] = useState({
        assignment_id: "",
        room_number: "",
    });

    useEffect(() => {
        if (template) {
            setFormData({
                assignment_id: template.assignment_id,
                room_number: template.room_number || "",
            });
        } else {
            setFormData({
                assignment_id: "",
                room_number: "",
            });
        }
    }, [template, open]);

    const handleSave = () => {
        if (!classId || !dialogData || !formData.assignment_id) return;

        const data: CreateScheduleTemplatePayload = {
            class_id: classId,
            day_of_week: dialogData.day_of_week,
            lesson_number: dialogData.lesson_number,
            assignment_id: Number(formData.assignment_id),
            room_number: formData.room_number || undefined,
        };

        onSave(data);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                {template ? "Редактировать урок" : "Добавить урок"}
            </DialogTitle>
            <DialogContent>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
                    {dialogData && (
                        <>
                            <Typography variant="body2" color="text.secondary">
                                День недели: {DAYS_OF_WEEK.find((d) => d.value === dialogData.day_of_week)?.label}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Номер урока: {dialogData.lesson_number}
                            </Typography>
                        </>
                    )}
                    <FormControl fullWidth required>
                        <InputLabel>Предмет и учитель</InputLabel>
                        <Select
                            value={formData.assignment_id}
                            onChange={(e) =>
                                setFormData({ ...formData, assignment_id: e.target.value })
                            }
                            label="Предмет и учитель"
                        >
                            {assignments.map((assignment) => (
                                <MenuItem key={assignment.id} value={assignment.id}>
                                    {assignment.subject.name} - {assignment.teacher.last_name}{" "}
                                    {assignment.teacher.first_name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <TextField
                        label="Кабинет"
                        value={formData.room_number}
                        onChange={(e) =>
                            setFormData({ ...formData, room_number: e.target.value })
                        }
                        fullWidth
                    />
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={!formData.assignment_id}
                >
                    Сохранить
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AdminSchedulePage;
