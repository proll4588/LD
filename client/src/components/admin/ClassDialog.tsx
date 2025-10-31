import { useEffect, useState, type ChangeEvent } from "react";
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
    type SelectChangeEvent,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy"; // Correct import for Grid v2
import type { Class, AcademicYear, User } from "../../types/models";

interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (data: Omit<Class, "id">) => void;
    item: Class | null;
    academicYears: AcademicYear[];
    teachers: User[];
}

const ClassDialog = ({
    open,
    onClose,
    onSave,
    item,
    academicYears,
    teachers,
}: Props) => {
    const [formData, setFormData] = useState<Omit<Class, "id">>({
        name: "",
        academic_year_id: 0,
        main_teacher_id: 0,
    });

    const isEditMode = item !== null;

    useEffect(() => {
        if (isEditMode && item) {
            setFormData({
                name: item.name || "",
                academic_year_id: item.academic_year_id || 0,
                main_teacher_id: item.main_teacher_id || 0,
            });
        } else {
            setFormData({ name: "", academic_year_id: 0, main_teacher_id: 0 });
        }
    }, [item, open, isEditMode]);

    const handleChange = (
        e:
            | ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>
            | SelectChangeEvent<number>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name as string]: value }));
    };

    const handleSave = () => {
        onSave(formData);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                {isEditMode ? "Редактировать класс" : "Создать класс"}
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid xs={12}>
                        <TextField
                            autoFocus
                            name="name"
                            label="Название класса (например, 9А)"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={formData.name}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid xs={12}>
                        <FormControl fullWidth>
                            <InputLabel>Учебный год</InputLabel>
                            <Select
                                name="academic_year_id"
                                value={formData.academic_year_id}
                                label="Учебный год"
                                onChange={handleChange}
                            >
                                {academicYears.map((year: AcademicYear) => (
                                    <MenuItem key={year.id} value={year.id}>
                                        {year.year_name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid xs={12}>
                        <FormControl fullWidth>
                            <InputLabel>Классный руководитель</InputLabel>
                            <Select
                                name="main_teacher_id"
                                value={formData.main_teacher_id}
                                label="Классный руководитель"
                                onChange={handleChange}
                            >
                                {teachers.map((teacher: User) => (
                                    <MenuItem
                                        key={teacher.id}
                                        value={teacher.id}
                                    >
                                        {`${teacher.last_name} ${teacher.first_name}`}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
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

export default ClassDialog;
