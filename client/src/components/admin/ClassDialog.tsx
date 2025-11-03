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
    type SelectChangeEvent,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { ru } from "date-fns/locale";
import Grid from "@mui/material/GridLegacy";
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
            setPeriodEnds([]);
        }
    }, [item, open, isEditMode]);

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

        if (!ay || !mode || count === 0) {
            onSave({ ...formData, periods: [] });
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

        onSave({ ...formData, periods: payloadPeriods });
    };

    const periodCount =
        formData.grading_mode === "semester"
            ? 2
            : formData.grading_mode === "quarter"
              ? 4
              : 0;

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ru}>
            <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ pb: 1 }}>
                    {isEditMode ? "Редактировать класс" : "Создать класс"}
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ pt: 3 }}>
                    <Grid container spacing={2.5}>
                        <Grid xs={12}>
                            <TextField
                                autoFocus
                                name="name"
                                label="Название класса"
                                placeholder="Например, 9А"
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
                                        <MenuItem key={teacher.id} value={teacher.id}>
                                            {`${teacher.last_name} ${teacher.first_name}`}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Режим оценивания</InputLabel>
                                <Select
                                    name="grading_mode"
                                    value={(formData.grading_mode as any) || ""}
                                    label="Режим оценивания"
                                    onChange={handleChange as any}
                                >
                                    <MenuItem value="">— Не выбран —</MenuItem>
                                    <MenuItem value={"quarter" as PeriodType}>
                                        Четверти
                                    </MenuItem>
                                    <MenuItem value={"semester" as PeriodType}>
                                        Полугодия
                                    </MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>

                        {formData.grading_mode && periodCount > 0 && (
                            <>
                                <Grid xs={12}>
                                    <Divider sx={{ my: 1 }} />
                                </Grid>
                                <Grid xs={12}>
                                    <Typography variant="h6" sx={{ mb: 1 }}>
                                        Настройка периодов
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mb: 2 }}
                                    >
                                        Укажите даты окончания каждого периода. Первый
                                        период начнётся с начала учебного года, остальные —
                                        на следующий день после окончания предыдущего.
                                    </Typography>
                                </Grid>
                                {periodEnds.map((val, idx) => (
                                    <Grid xs={12} sm={6} key={idx}>
                                        <DatePicker
                                            label={
                                                formData.grading_mode === "quarter"
                                                    ? `${idx + 1} четверть`
                                                    : `${idx + 1} полугодие`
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
                                                },
                                            }}
                                        />
                                    </Grid>
                                ))}
                            </>
                        )}
                    </Grid>
                </DialogContent>
                <Divider />
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={onClose} color="inherit">
                        Отмена
                    </Button>
                    <Button onClick={handleSave} variant="contained" disableElevation>
                        Сохранить
                    </Button>
                </DialogActions>
            </Dialog>
        </LocalizationProvider>
    );
};

export default ClassDialog;
