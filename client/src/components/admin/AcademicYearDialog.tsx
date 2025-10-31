import { useEffect, useState, type ChangeEvent } from "react";
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Button,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import type { AcademicYear } from "../../types/models";

interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (data: Omit<AcademicYear, "id">) => void;
    item: AcademicYear | null;
}

const AcademicYearDialog = ({ open, onClose, onSave, item }: Props) => {
    const [formData, setFormData] = useState<Omit<AcademicYear, "id">>({
        year_name: "",
        start_date: "",
        end_date: "",
    });

    const isEditMode = item !== null;

    useEffect(() => {
        if (isEditMode && item) {
            setFormData({
                year_name: item.year_name || "",
                start_date: item.start_date
                    ? new Date(item.start_date).toISOString().split("T")[0]
                    : "",
                end_date: item.end_date
                    ? new Date(item.end_date).toISOString().split("T")[0]
                    : "",
            });
        } else {
            setFormData({ year_name: "", start_date: "", end_date: "" });
        }
    }, [item, open, isEditMode]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        onSave(formData);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                {isEditMode
                    ? "Редактировать учебный год"
                    : "Создать учебный год"}
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid xs={12}>
                        <TextField
                            autoFocus
                            name="year_name"
                            label="Название года (например, 2023-2024)"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={formData.year_name}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid xs={12} sm={6}>
                        <TextField
                            name="start_date"
                            label="Дата начала"
                            type="date"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            variant="outlined"
                            value={formData.start_date}
                            onChange={handleChange}
                        />
                    </Grid>
                    <Grid xs={12} sm={6}>
                        <TextField
                            name="end_date"
                            label="Дата окончания"
                            type="date"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            variant="outlined"
                            value={formData.end_date}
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

export default AcademicYearDialog;
