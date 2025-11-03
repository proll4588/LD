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
    Typography,
    Divider,
    Stack,
    type SelectChangeEvent,
    Box,
    Paper,
    Avatar,
    Autocomplete,
    Chip,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { ru } from "date-fns/locale";
import SchoolIcon from "@mui/icons-material/School";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PersonIcon from "@mui/icons-material/Person";
import AssessmentIcon from "@mui/icons-material/Assessment";
import EventIcon from "@mui/icons-material/Event";
import type { Class, AcademicYear, User, PeriodType } from "../../types/models";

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
        grading_mode: undefined,
        periods: [],
    });
    const [periodEnds, setPeriodEnds] = useState<(Date | null)[]>([]);
    const [selectedTeacher, setSelectedTeacher] = useState<User | null>(null);

    const isEditMode = item !== null;

    useEffect(() => {
        if (isEditMode && item) {
            setFormData({
                name: item.name || "",
                academic_year_id: item.academic_year_id || 0,
                main_teacher_id: item.main_teacher_id || 0,
                grading_mode: (item as any).grading_mode || undefined,
                periods: (item as any).periods || [],
            });
            
            // Устанавливаем выбранного учителя
            const teacher = teachers.find(t => t.id === item.main_teacher_id);
            setSelectedTeacher(teacher || null);
            
            if ((item as any).periods && (item as any).periods.length > 0) {
                const ends = ((item as any).periods as any[])
                    .sort((a, b) => a.index - b.index)
                    .map((p) => {
                        const dateStr = (p.end_date as string)?.slice(0, 10);
                        return dateStr ? new Date(dateStr) : null;
                    });
                setPeriodEnds(ends);
            } else {
                setPeriodEnds([]);
            }
        } else {
            setFormData({
                name: "",
                academic_year_id: 0,
                main_teacher_id: 0,
                grading_mode: undefined,
                periods: [],
            });
            setSelectedTeacher(null);
            setPeriodEnds([]);
        }
    }, [item, open, isEditMode, teachers]);

    useEffect(() => {
        const count =
            formData.grading_mode === "semester"
                ? 2
                : formData.grading_mode === "quarter"
                  ? 4
                  : 0;
        if (count === 0) {
            setPeriodEnds([]);
            return;
        }
        setPeriodEnds((prev) => {
            const next = [...prev];
            next.length = count;
            for (let i = 0; i < count; i++) {
                if (!next[i]) next[i] = null;
            }
            return next;
        });
    }, [formData.grading_mode]);

    const handleChange = (
        e:
            | ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>
            | SelectChangeEvent<number | string>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name as string]: value }));
    };

    const handleSave = () => {
        const ay = academicYears.find((y) => y.id === formData.academic_year_id);
        const mode: PeriodType | undefined = formData.grading_mode as any;
        const count = mode === "semester" ? 2 : mode === "quarter" ? 4 : 0;

        // Обновляем main_teacher_id из selectedTeacher
        const updatedFormData = {
            ...formData,
            main_teacher_id: selectedTeacher?.id || 0,
        };

        if (!ay || !mode || count === 0) {
            onSave({ ...updatedFormData, periods: [] });
            return;
        }

        const yearStart = new Date(ay.start_date);
        const yearEnd = new Date(ay.end_date);
        const iso = (d: Date) =>
            `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

        const ends: Date[] = [];
        for (let i = 0; i < count; i++) {
            const val = periodEnds[i];
            if (!val) {
                alert(`Заполните дату окончания периода ${i + 1}`);
                return;
            }
            const dt = new Date(val);
            if (Number.isNaN(dt.getTime())) {
                alert(`Некорректная дата окончания периода ${i + 1}`);
                return;
            }
            if (dt < yearStart || dt > yearEnd) {
                alert(
                    `Окончание периода ${i + 1} должно быть в пределах учебного года`
                );
                return;
            }
            if (i > 0 && dt <= ends[i - 1]) {
                alert(
                    `Окончание периода ${i + 1} должно быть позже периода ${i}`
                );
                return;
            }
            ends.push(dt);
        }

        const starts: Date[] = new Array(count);
        starts[0] = new Date(yearStart);
        for (let i = 1; i < count; i++) {
            const next = new Date(ends[i - 1]);
            next.setDate(next.getDate() + 1);
            starts[i] = next;
        }

        const payloadPeriods = starts.map((st, idx) => ({
            period_type: mode,
            index: idx + 1,
            start_date: iso(st),
        }));

        onSave({ ...updatedFormData, periods: payloadPeriods });
    };

    const periodCount =
        formData.grading_mode === "semester"
            ? 2
            : formData.grading_mode === "quarter"
              ? 4
              : 0;

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ru}>
            <Dialog 
                open={open} 
                onClose={onClose} 
                maxWidth="md" 
                fullWidth
                PaperProps={{
                    sx: { borderRadius: 2 }
                }}
            >
                <DialogTitle>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <SchoolIcon color="primary" sx={{ fontSize: 32 }} />
                        <Typography variant="h5" component="div" fontWeight={600}>
                            {isEditMode ? "Редактировать класс" : "Создать класс"}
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
                                <SchoolIcon color="primary" fontSize="small" />
                                <Typography variant="h6" fontWeight={600}>
                                    Основная информация
                                </Typography>
                            </Box>
                            
                            <Stack spacing={2.5}>
                                <TextField
                                    autoFocus
                                    name="name"
                                    label="Название класса"
                                    placeholder="Например, 9А"
                                    fullWidth
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />

                                <FormControl fullWidth required>
                                    <InputLabel>Учебный год</InputLabel>
                                    <Select
                                        name="academic_year_id"
                                        value={formData.academic_year_id}
                                        label="Учебный год"
                                        onChange={handleChange}
                                        startAdornment={
                                            <Box sx={{ ml: 1, mr: -0.5, display: "flex" }}>
                                                <CalendarMonthIcon fontSize="small" color="action" />
                                            </Box>
                                        }
                                    >
                                        {academicYears.map((year: AcademicYear) => (
                                            <MenuItem key={year.id} value={year.id}>
                                                {year.year_name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>

                                <Autocomplete
                                    value={selectedTeacher}
                                    onChange={(_, newValue) => setSelectedTeacher(newValue)}
                                    options={teachers}
                                    getOptionLabel={(option) =>
                                        `${option.last_name} ${option.first_name}`
                                    }
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Классный руководитель"
                                            placeholder="Выберите учителя..."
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
                            </Stack>
                        </Paper>

                        {/* Режим оценивания */}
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
                                <AssessmentIcon color="primary" fontSize="small" />
                                <Typography variant="h6" fontWeight={600}>
                                    Режим оценивания
                                </Typography>
                            </Box>

                            <FormControl fullWidth required>
                                <InputLabel>Режим оценивания</InputLabel>
                                <Select
                                    name="grading_mode"
                                    value={(formData.grading_mode as any) || ""}
                                    label="Режим оценивания"
                                    onChange={handleChange as any}
                                >
                                    <MenuItem value="">— Не выбран —</MenuItem>
                                    <MenuItem value={"quarter" as PeriodType}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <Chip label="4" size="small" color="primary" />
                                            <Typography>Четверти</Typography>
                                        </Box>
                                    </MenuItem>
                                    <MenuItem value={"semester" as PeriodType}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <Chip label="2" size="small" color="primary" />
                                            <Typography>Полугодия</Typography>
                                        </Box>
                                    </MenuItem>
                                </Select>
                            </FormControl>
                        </Paper>

                        {/* Периоды */}
                        {formData.grading_mode && periodCount > 0 && (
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
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                                    <EventIcon color="primary" fontSize="small" />
                                    <Typography variant="h6" fontWeight={600}>
                                        Настройка периодов
                                    </Typography>
                                </Box>
                                
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ mb: 3 }}
                                >
                                    Укажите даты окончания каждого периода. Первый период начнётся с начала учебного года, остальные — на следующий день после окончания предыдущего.
                                </Typography>

                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                                        gap: 2,
                                    }}
                                >
                                    {periodEnds.map((val, idx) => (
                                        <DatePicker
                                            key={idx}
                                            label={
                                                formData.grading_mode === "quarter"
                                                    ? `${idx + 1} четверть - окончание`
                                                    : `${idx + 1} полугодие - окончание`
                                            }
                                            value={val}
                                            onChange={(newValue) => {
                                                setPeriodEnds((prev) => {
                                                    const next = [...prev];
                                                    next[idx] = newValue;
                                                    return next;
                                                });
                                            }}
                                            slotProps={{
                                                textField: {
                                                    fullWidth: true,
                                                    variant: "outlined",
                                                    required: true,
                                                },
                                            }}
                                        />
                                    ))}
                                </Box>
                            </Paper>
                        )}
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

export default ClassDialog;
