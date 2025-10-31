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
import type { Class, TeacherSubjectAssignment } from "../../types/models";

const ScheduleDialog = ({ open, onClose, onSave, item }) => {
    const [formData, setFormData] = useState({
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
    const [selectedClass, setSelectedClass] = useState("");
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
                assignment_id: item.assignment_id || "",
                lesson_date: item.lesson_date
                    ? new Date(item.lesson_date).toISOString().split("T")[0]
                    : "",
                lesson_number: item.lesson_number || "",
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

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleClassChange = (e) => {
        setSelectedClass(e.target.value);
        // Reset assignment when class changes
        setFormData((prev) => ({ ...prev, assignment_id: "" }));
    };

    const handleSave = () => {
        onSave(formData);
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
