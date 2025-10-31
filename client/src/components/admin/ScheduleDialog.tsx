import { useEffect, useState } from "react";
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    CircularProgress,
} from "@mui/material";

import Grid from "@mui/material/GridLegacy";
import { getClasses, getAssignedTeachers } from "../../services/classService";
import type {
    Class,
    TeacherSubjectAssignment,
    Schedule,
} from "../../types/models";
import type {
    CreateSchedulePayload,
    UpdateSchedulePayload,
} from "../../services/scheduleService";
interface ScheduleFormData {
    assignment_id: number | "";
    lesson_date: string;
    lesson_number: number | "";
    room_number: string;
    lesson_topic: string;
}

interface ScheduleDialogProps {
    open: boolean;
    onClose: () => void;
    onSave: (data: CreateSchedulePayload | UpdateSchedulePayload) => void;
    item: Partial<Schedule> | null;
}

const ScheduleDialog = ({
    open,
    onClose,
    onSave,
    item,
}: ScheduleDialogProps) => {
    const [formData, setFormData] = useState<ScheduleFormData>({
        assignment_id: "",
        lesson_date: "",
        lesson_number: "",
        room_number: "",
        lesson_topic: "",
    });
    const [allClasses, setAllClasses] = useState<Class[]>([]);
    const [assignments, setAssignments] = useState<TeacherSubjectAssignment[]>(
        []
    );
    const [selectedClass, setSelectedClass] = useState<number | "">("");
    const [isLoading, setIsLoading] = useState(false);

    const isEditMode = item !== null;

    // Fetch all classes on component mount
    useEffect(() => {
        if (open) {
            getClasses()
                .then(setAllClasses)
                .catch((e) => console.error(e));
        }
    }, [open]);

    // Fetch assignments when a class is selected
    useEffect(() => {
        if (selectedClass) {
            setIsLoading(true);
            getAssignedTeachers(selectedClass)
                .then(setAssignments)
                .catch((e) => console.error(e))
                .finally(() => setIsLoading(false));
        } else {
            setAssignments([]);
        }
    }, [selectedClass]);

    // Pre-fill form for editing
    useEffect(() => {
        if (isEditMode && item) {
            const classId = item.assignment?.class_id;
            if (classId) {
                setSelectedClass(classId);
            }
            setFormData({
                assignment_id: (item as any).assignment_id ?? "",
                lesson_date: item.lesson_date
                    ? new Date(item.lesson_date).toISOString().split("T")[0]
                    : "",
                lesson_number: (item as any).lesson_number ?? "",
                room_number: item.room_number || "",
                lesson_topic: item.lesson_topic || "",
            });
        } else {
            setFormData({
                assignment_id: "",
                lesson_date: "",
                lesson_number: "",
                room_number: "",
                lesson_topic: "",
            });
            setSelectedClass("");
        }
    }, [item, open, isEditMode]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any
    ) => {
        const { name, value } = e.target as { name: string; value: string };
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleClassChange = (e: any) => {
        const value = e.target.value as string | number;
        const parsed = typeof value === "string" ? parseInt(value, 10) : value;
        setSelectedClass(
            Number.isNaN(parsed as number) ? "" : (parsed as number)
        );
        // Reset assignment when class changes
        setFormData((prev) => ({ ...prev, assignment_id: "" }));
    };

    const handleSave = () => {
        const payload: CreateSchedulePayload | UpdateSchedulePayload = {
            assignment_id:
                typeof formData.assignment_id === "string"
                    ? parseInt(formData.assignment_id, 10)
                    : (formData.assignment_id as number),
            lesson_date: formData.lesson_date,
            lesson_number:
                typeof formData.lesson_number === "string"
                    ? parseInt(formData.lesson_number, 10)
                    : (formData.lesson_number as number),
            room_number: formData.room_number || undefined,
            lesson_topic: formData.lesson_topic || undefined,
        };
        onSave(payload);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                {isEditMode ? "Редактировать урок" : "Создать урок"}
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={12}>
                        <FormControl fullWidth disabled={isEditMode}>
                            <InputLabel>Класс</InputLabel>
                            <Select
                                value={selectedClass}
                                label="Класс"
                                onChange={handleClassChange}
                            >
                                {allClasses.map((c) => (
                                    <MenuItem key={c.id} value={c.id}>
                                        {c.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                        <FormControl
                            fullWidth
                            disabled={!selectedClass || isEditMode}
                        >
                            <InputLabel>
                                Назначение (Учитель - Предмет)
                            </InputLabel>
                            <Select
                                name="assignment_id"
                                value={formData.assignment_id}
                                label="Назначение (Учитель - Предмет)"
                                onChange={handleChange}
                            >
                                {isLoading ? (
                                    <MenuItem disabled>
                                        <CircularProgress size={20} />
                                    </MenuItem>
                                ) : (
                                    assignments.map((a) => (
                                        <MenuItem key={a.id} value={a.id}>
                                            {`${a.teacher.last_name} ${a.teacher.first_name} - ${a.subject.name}`}
                                        </MenuItem>
                                    ))
                                )}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            name="lesson_date"
                            label="Дата урока"
                            type="date"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            value={formData.lesson_date}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            name="lesson_number"
                            label="Номер урока"
                            type="number"
                            fullWidth
                            value={formData.lesson_number}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            name="room_number"
                            label="Кабинет"
                            type="text"
                            fullWidth
                            value={formData.room_number}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            name="lesson_topic"
                            label="Тема урока"
                            type="text"
                            fullWidth
                            value={formData.lesson_topic}
                            onChange={handleChange}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Отмена</Button>
                <Button onClick={handleSave} variant="contained">
                    Сохранить
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ScheduleDialog;
