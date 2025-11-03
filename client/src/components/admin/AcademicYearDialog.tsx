import { useEffect, useState, type ChangeEvent } from "react";
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Button,
    Box,
    Typography,
    Paper,
    Divider,
    Stack,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { ru } from "date-fns/locale";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import EventIcon from "@mui/icons-material/Event";
import type { AcademicYear } from "../../types/models";

interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (data: Omit<AcademicYear, "id">) => void;
    item: AcademicYear | null;
}

const AcademicYearDialog = ({ open, onClose, onSave, item }: Props) => {
    const [yearName, setYearName] = useState("");
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);

    const isEditMode = item !== null;

    useEffect(() => {
        if (isEditMode && item) {
            setYearName(item.year_name || "");
            setStartDate(item.start_date ? new Date(item.start_date) : null);
            setEndDate(item.end_date ? new Date(item.end_date) : null);
        } else {
            setYearName("");
            setStartDate(null);
            setEndDate(null);
        }
    }, [item, open, isEditMode]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setYearName(e.target.value);
    };

    const handleSave = () => {
        const formatDate = (date: Date | null) => {
            if (!date) return "";
            const d = new Date(date);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        };

        onSave({
            year_name: yearName,
            start_date: formatDate(startDate),
            end_date: formatDate(endDate),
        });
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ru}>
            <Dialog 
                open={open} 
                onClose={onClose} 
                maxWidth="sm" 
                fullWidth
                PaperProps={{
                    sx: { borderRadius: 2 }
                }}
            >
                <DialogTitle>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <CalendarTodayIcon color="primary" sx={{ fontSize: 32 }} />
                        <Typography variant="h5" component="div" fontWeight={600}>
                            {isEditMode ? "Редактировать учебный год" : "Создать учебный год"}
                        </Typography>
                    </Box>
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ p: 3 }}>
                    <Stack spacing={3}>
                        {/* Основная информация */}
                        <Paper
                            elevation={0}
                            sx={{
                                p: 2.5,
                                border: "1px solid",
                                borderColor: "divider",
                                borderRadius: 2,
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2.5 }}>
                                <CalendarTodayIcon color="primary" fontSize="small" />
                                <Typography variant="h6" fontWeight={600}>
                                    Основная информация
                                </Typography>
                            </Box>
                            
                            <TextField
                                autoFocus
                                name="year_name"
                                label="Название учебного года"
                                placeholder="Например, 2024-2025"
                                fullWidth
                                value={yearName}
                                onChange={handleChange}
                                required
                                helperText="Укажите название в формате ГГГГ-ГГГГ"
                            />
                        </Paper>

                        {/* Период */}
                        <Paper
                            elevation={0}
                            sx={{
                                p: 2.5,
                                border: "1px solid",
                                borderColor: "divider",
                                borderRadius: 2,
                                backgroundColor: "background.default",
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2.5 }}>
                                <EventIcon color="primary" fontSize="small" />
                                <Typography variant="h6" fontWeight={600}>
                                    Период учебного года
                                </Typography>
                            </Box>

                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                                    gap: 2,
                                }}
                            >
                                <DatePicker
                                    label="Дата начала"
                                    value={startDate}
                                    onChange={setStartDate}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            required: true,
                                            helperText: "Начало учебного года",
                                        },
                                    }}
                                />

                                <DatePicker
                                    label="Дата окончания"
                                    value={endDate}
                                    onChange={setEndDate}
                                    minDate={startDate || undefined}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            required: true,
                                            helperText: "Окончание учебного года",
                                        },
                                    }}
                                />
                            </Box>

                            {startDate && endDate && (
                                <Box
                                    sx={{
                                        mt: 2,
                                        p: 1.5,
                                        bgcolor: "primary.50",
                                        borderRadius: 1,
                                        border: "1px solid",
                                        borderColor: "primary.200",
                                    }}
                                >
                                    <Typography variant="body2" color="primary.dark">
                                        Продолжительность: {Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))} дней
                                    </Typography>
                                </Box>
                            )}
                        </Paper>
                    </Stack>
                </DialogContent>
                <Divider />
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={onClose} color="inherit" size="large">
                        Отмена
                    </Button>
                    <Button 
                        onClick={handleSave} 
                        variant="contained"
                        size="large"
                        sx={{ minWidth: 120 }}
                    >
                        Сохранить
                    </Button>
                </DialogActions>
            </Dialog>
        </LocalizationProvider>
    );
};

export default AcademicYearDialog;
