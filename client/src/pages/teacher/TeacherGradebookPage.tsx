import { useEffect, useMemo, useState, useCallback } from "react";
import {
    Box,
    Card,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    TableContainer,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    CircularProgress,
    Alert,
    Typography,
    Chip,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    List,
    ListItem,
    ListItemText,
} from "@mui/material";
import { format } from "date-fns";
import { useSelector } from "react-redux";
import GradeEditDialog from "../../components/teacher/GradeEditDialog";
import type { RootState } from "../../store";
import { getClasses } from "../../services/classService";
import {
    getGradebook,
    getPeriods,
    saveGrade,
    type GradebookResponse,
    type PeriodsResponse,
} from "../../services/gradeService";

const TeacherGradebookPage = () => {
    const { user } = useSelector((s: RootState) => s.auth);
    const [classId, setClassId] = useState<number | "">("");
    const [classes, setClasses] = useState<Array<{ id: number; name: string }>>(
        []
    );
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<GradebookResponse | null>(null);
    const [periods, setPeriods] = useState<PeriodsResponse | null>(null);
    const [currentPeriod, setCurrentPeriod] = useState<{ id: string; name: string; start: string; end: string; isYear?: boolean } | null>(null);
    const [subjectId, setSubjectId] = useState<number | "">("");
    const [pending, setPending] = useState<
        Record<number, Record<string, string>>
    >({});
    const [pendingComments, setPendingComments] = useState<
        Record<number, Record<string, string>>
    >({});
    const [dialogOpen, setDialogOpen] = useState(false);
    const [periodGradesDialogOpen, setPeriodGradesDialogOpen] = useState(false);
    const [selectedCell, setSelectedCell] = useState<{
        studentId: number;
        dateKey: string;
        subjectId: number;
        lessonNumber: number;
    } | null>(null);

    useEffect(() => {
        getClasses().then((list) => setClasses(list));
    }, []);

    // Автовыбор первого доступного предмета при загрузке колонок
    useEffect(() => {
        if (!data) return;
        if (subjectId) return;
        const unique = Array.from(new Set((data.columns || []).map((c) => c.subject_id)));
        if (unique.length > 0) {
            setSubjectId(unique[0]);
        }
    }, [data, subjectId]);

    // Определение текущего периода
    useEffect(() => {
        if (!classId) return;
        getPeriods(Number(classId)).then((p) => {
            setPeriods(p);
            
            // Определяем текущий период на основе сегодняшней даты
            const today = new Date();
            const todayStr = today.toISOString().slice(0, 10);
            
            // Проверяем четверти
            for (const q of p.quarters) {
                if (todayStr >= q.startDate && todayStr <= q.endDate) {
                    setCurrentPeriod({ id: q.id, name: q.name, start: q.startDate, end: q.endDate, isYear: false });
                    return;
                }
            }
            
            // Проверяем полугодия
            for (const s of p.semesters) {
                if (todayStr >= s.startDate && todayStr <= s.endDate) {
                    setCurrentPeriod({ id: s.id, name: s.name, start: s.startDate, end: s.endDate, isYear: false });
                    return;
                }
            }
            
            // Если не попали ни в один период, показываем весь год
            setCurrentPeriod({ id: p.year.id, name: p.year.name, start: p.year.startDate, end: p.year.endDate, isYear: true });
        });
    }, [classId]);

    const load = useCallback(async () => {
        if (!classId || !currentPeriod) return;
        setIsLoading(true);
        setError(null);
        try {
            const resp = await getGradebook(
                Number(classId),
                currentPeriod.start,
                currentPeriod.end,
                subjectId ? Number(subjectId) : undefined,
                user
                    ? ((user as unknown as { userId?: number; id?: number }).userId ??
                       (user as unknown as { userId?: number; id?: number }).id!)
                    : undefined
            );
            setData(resp);
            setPending({});
            setPendingComments({});
        } catch {
            setError("Не удалось загрузить журнал");
        } finally {
            setIsLoading(false);
        }
    }, [classId, currentPeriod, subjectId]);

    useEffect(() => {
        load();
    }, [load]);

    const onChangeGrade = (
        studentId: number,
        dateKey: string,
        _subjectId: number,
        lessonNumber: number,
        grade: string
    ) => {
        if (!user || !classId) return;
        // Разрешаем: пустую строку, одну оценку (1-5), или две оценки (X/Y)
        if (grade !== "" && !/^[1-5]$/.test(grade) && !/^[1-5]\/[1-5]$/.test(grade)) return;
        setPending((prev) => {
            const next = { ...prev };
            next[studentId] = { ...(next[studentId] || {}) };
            const key = `${dateKey}_${lessonNumber}`;
            next[studentId][key] = grade;
            return next;
        });
    };

    const onChangeComment = (
        studentId: number,
        dateKey: string,
        lessonNumber: number,
        comment: string
    ) => {
        setPendingComments((prev) => {
            const next = { ...prev };
            next[studentId] = { ...(next[studentId] || {}) };
            const key = `${dateKey}_${lessonNumber}`;
            next[studentId][key] = comment;
            return next;
        });
    };

    const mergedGrade = (
        studentId: number,
        dateKey: string,
        subjectId: number,
        lessonNumber: number
    ) => {
        // Базовое значение (сначала черновик, потом из сервера)
        const composite = `${dateKey}_${lessonNumber}`;
        const base = pending[studentId]?.[composite] ?? data?.grid?.[studentId]?.[composite] ?? "";
        return base;
    };

    const computeAverage = (studentId: number): string => {
        const parseParts = (val: string): number[] => {
            if (!val) return [];
            // Если формат X/Y - разделяем и возвращаем обе оценки
            if (val.includes('/')) {
                return val
                    .split('/')
                    .map((p) => Number(p.trim()))
                    .filter((n) => Number.isFinite(n) && n >= 1 && n <= 5);
            }
            // Иначе - одна оценка
            const n = Number(val);
            return Number.isFinite(n) && n >= 1 && n <= 5 ? [n] : [];
        };
        const vals: number[] = [];
        if (data) {
            for (const c of data.columns) {
                const v = mergedGrade(studentId, c.dateKey, c.subject_id, c.lesson_number);
                if (v) vals.push(...parseParts(v));
            }
        }
        if (!vals.length) return "—";
        const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
        return avg.toFixed(2);
    };

    const openEditDialog = (
        studentId: number,
        dateKey: string,
        subjectId: number,
        lessonNumber: number
    ) => {
        setSelectedCell({ studentId, dateKey, subjectId, lessonNumber });
        setDialogOpen(true);
    };

    const applyFromDialog = async (grade: string, comment: string) => {
        if (!selectedCell || !user || !classId) return;
        onChangeGrade(
            selectedCell.studentId,
            selectedCell.dateKey,
            selectedCell.subjectId,
            selectedCell.lessonNumber,
            grade
        );
        onChangeComment(selectedCell.studentId, selectedCell.dateKey, selectedCell.lessonNumber, comment);
        try {
            const teacherId =
                (user as unknown as { userId?: number; id?: number }).userId ??
                (user as unknown as { userId?: number; id?: number }).id!;
            await saveGrade({
                student_id: selectedCell.studentId,
                subject_id: selectedCell.subjectId,
                teacher_id: teacherId,
                grade,
                grade_type: "classwork",
                date: new Date(`${selectedCell.dateKey}T00:00:00.000Z`).toISOString(),
                schedule_id: data?.columns.find(
                    (c) =>
                        c.dateKey === selectedCell.dateKey &&
                        c.subject_id === selectedCell.subjectId &&
                        c.lesson_number === selectedCell.lessonNumber
                )?.scheduleId,
                comment: comment || undefined,
            });
            await load();
        } catch {
            setError("Не удалось сохранить оценку");
        } finally {
            setDialogOpen(false);
        }
    };

    // Проверка, находимся ли мы в последней неделе периода
    const isLastWeekOfPeriod = useMemo(() => {
        if (!currentPeriod || currentPeriod.isYear) return false;
        
        const today = new Date();
        const periodEnd = new Date(currentPeriod.end);
        
        // Вычисляем дату за 7 дней до конца периода
        const oneWeekBeforeEnd = new Date(periodEnd);
        oneWeekBeforeEnd.setDate(oneWeekBeforeEnd.getDate() - 7);
        
        return today >= oneWeekBeforeEnd && today <= periodEnd;
    }, [currentPeriod]);

    const handleSetPeriodGrades = async () => {
        if (!user || !classId || !data || !currentPeriod || currentPeriod.isYear) return;
        
        const teacherId =
            (user as unknown as { userId?: number; id?: number }).userId ??
            (user as unknown as { userId?: number; id?: number }).id!;
        
        try {
            setIsLoading(true);
            // Для каждого студента вычисляем среднюю оценку и выставляем итоговую
            const promises = data.students.map(async (student) => {
                const avg = computeAverage(student.id);
                if (avg === "—") return; // Пропускаем студентов без оценок
                
                const avgNum = parseFloat(avg);
                const roundedGrade = Math.round(avgNum);
                
                // Берём выбранный предмет из селектора
                const sid = subjectId ? Number(subjectId) : data.columns[0]?.subject_id;
                if (!sid) return;
                
                // Выставляем итоговую оценку за период на дату окончания периода
                await saveGrade({
                    student_id: student.id,
                    subject_id: sid,
                    teacher_id: teacherId,
                    grade: String(roundedGrade),
                    grade_type: "term",
                    date: new Date(`${currentPeriod.end}T23:59:59.000Z`).toISOString(),
                    comment: `Средний балл: ${avg}`,
                });
            });
            
            await Promise.all(promises);
            await load();
            setPeriodGradesDialogOpen(false);
        } catch {
            setError("Не удалось выставить итоговые оценки");
        } finally {
            setIsLoading(false);
        }
    };

    const todayDateKey = useMemo(() => {
        const today = new Date();
        const y = today.getFullYear();
        const m = String(today.getMonth() + 1).padStart(2, "0");
        const d = String(today.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }, []);

    const header = useMemo(() => {
        if (!data) return null;
        return (
            <TableRow>
                <TableCell
                    sx={{
                        position: "sticky",
                        left: 0,
                        zIndex: 2,
                        background: "white",
                        fontWeight: 600,
                    }}
                >
                    Ученик
                </TableCell>
                {data.columns.map((c) => {
                    const isToday = c.dateKey === todayDateKey;
                    const isFuture = c.dateKey > todayDateKey;
                    return (
                        <TableCell
                            key={`${c.dateKey}-${c.lesson_number}`}
                            align="center"
                            sx={{
                                minWidth: 50,
                                maxWidth: 50,
                                padding: "8px 4px",
                                fontSize: "0.75rem",
                                backgroundColor: isToday 
                                    ? "primary.light" 
                                    : isFuture 
                                        ? "action.disabledBackground"
                                        : "transparent",
                                color: isToday 
                                    ? "primary.contrastText" 
                                    : isFuture 
                                        ? "text.disabled"
                                        : "inherit",
                                fontWeight: isToday ? 700 : 400,
                            }}
                        >
                            {format(new Date(c.date), "dd.MM")}
                            <Box sx={{ 
                                fontSize: "0.65rem", 
                                color: isToday 
                                    ? "primary.contrastText" 
                                    : isFuture 
                                        ? "text.disabled"
                                        : "text.secondary" 
                            }}>
                                {c.lesson_number}
                            </Box>
                        </TableCell>
                    );
                })}
                <TableCell
                    align="center"
                    sx={{
                        fontWeight: 600,
                        position: "sticky",
                        right: 0,
                        zIndex: 2,
                        background: "white",
                        minWidth: 80,
                        maxWidth: 80,
                        borderLeft: "1px solid",
                        borderColor: "divider",
                        fontSize: "0.75rem",
                    }}
                >
                    Средняя
                </TableCell>
            </TableRow>
        );
    }, [data, todayDateKey]);

    return (
        <Box sx={{ p: 2 }}>
            <Box sx={{ display: "flex", gap: 2, mb: 2, alignItems: "center", flexWrap: "wrap" }}>
                <FormControl size="small" sx={{ minWidth: 220 }}>
                    <InputLabel>Класс</InputLabel>
                    <Select
                        label="Класс"
                        value={classId}
                        onChange={(e) => setClassId(e.target.value as number)}
                    >
                        {classes.map((c) => (
                            <MenuItem key={c.id} value={c.id}>
                                {c.name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 220 }} disabled={!data}>
                    <InputLabel>Предмет</InputLabel>
                    <Select
                        label="Предмет"
                        value={subjectId}
                        onChange={(e) => setSubjectId(e.target.value as number)}
                    >
                        {/* Список предметов строим из колонок текущего периода, показывая название из subject_name */}
                        {Array.from(
                            new Map(
                                (data?.columns || [])
                                    .map((c) => [c.subject_id, c.subject_name || `Предмет #${c.subject_id}`])
                            ).entries()
                        ).map(([sid, name]) => (
                            <MenuItem key={sid} value={sid}>
                                {name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                
                {currentPeriod && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                            Период:
                        </Typography>
                        <Chip 
                            label={currentPeriod.name} 
                            color="primary" 
                            variant="outlined"
                            size="small"
                        />
                    </Box>
                )}
                
                <Box sx={{ flexGrow: 1 }} />
                
                {currentPeriod && !currentPeriod.isYear && data && data.students.length > 0 && (
                    <Button 
                        variant="contained" 
                        color="success"
                        onClick={() => setPeriodGradesDialogOpen(true)}
                        disabled={isLoading || !isLastWeekOfPeriod}
                    >
                        Выставить итоговые оценки
                    </Button>
                )}
                
                {currentPeriod && !currentPeriod.isYear && !isLastWeekOfPeriod && (
                    <Typography variant="caption" color="text.secondary">
                        Выставление итоговых оценок доступно за неделю до окончания периода
                    </Typography>
                )}
            </Box>

            {isLoading && (
                <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                    <CircularProgress />
                </Box>
            )}
            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {data && (
                <Card>
                    <TableContainer sx={{ maxHeight: "calc(100vh - 250px)", overflowX: "auto" }}>
                        <Table size="small" stickyHeader>
                            <TableHead>{header}</TableHead>
                            <TableBody>
                                {data.students.map((st) => (
                                    <TableRow key={st.id} hover>
                                        <TableCell
                                            sx={{
                                                position: "sticky",
                                                left: 0,
                                                zIndex: 3,
                                                background: "white",
                                                fontWeight: 600,
                                                minWidth: 150,
                                                maxWidth: 150,
                                                borderRight: "1px solid",
                                                borderColor: "divider",
                                            }}
                                        >
                                            {st.last_name} {st.first_name}
                                        </TableCell>
                                        {data.columns.map((c) => {
                                            const val = mergedGrade(
                                                st.id,
                                                c.dateKey,
                                                c.subject_id,
                                                c.lesson_number
                                            );
                                            const isToday = c.dateKey === todayDateKey;
                                            const isFuture = c.dateKey > todayDateKey;
                                            return (
                                                <TableCell
                                                    key={`${st.id}-${c.dateKey}-${c.lesson_number}-${c.subject_id}`}
                                                    align="center"
                                                    sx={{
                                                        minWidth: 50,
                                                        maxWidth: 50,
                                                        padding: "8px 4px",
                                                        cursor: isFuture ? "not-allowed" : "pointer",
                                                        backgroundColor: isToday 
                                                            ? "primary.light" 
                                                            : isFuture 
                                                                ? "action.disabledBackground"
                                                                : "transparent",
                                                        "&:hover": {
                                                            backgroundColor: isFuture 
                                                                ? "action.disabledBackground"
                                                                : isToday 
                                                                    ? "primary.main" 
                                                                    : "action.hover",
                                                        },
                                                    }}
                                                    onClick={() => {
                                                        if (!isFuture) {
                                                            openEditDialog(
                                                                st.id,
                                                                c.dateKey,
                                                                c.subject_id,
                                                                c.lesson_number
                                                            );
                                                        }
                                                    }}
                                                >
                                                    <Box
                                                        sx={{
                                                            fontWeight: val ? 600 : 400,
                                                            color: isFuture
                                                                ? "text.disabled"
                                                                : isToday 
                                                                    ? "primary.contrastText" 
                                                                    : val 
                                                                        ? "text.primary" 
                                                                        : "text.disabled",
                                                            fontSize: "0.875rem",
                                                        }}
                                                    >
                                                        {val || "—"}
                                                    </Box>
                                                </TableCell>
                                            );
                                        })}
                                        <TableCell
                                            align="center"
                                            sx={{
                                                position: "sticky",
                                                right: 0,
                                                background: "white",
                                                fontWeight: 600,
                                                minWidth: 80,
                                                maxWidth: 80,
                                                borderLeft: "1px solid",
                                                borderColor: "divider",
                                                zIndex: 2,
                                            }}
                                        >
                                            {computeAverage(st.id)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            )}
            
            <GradeEditDialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                initialGrade={
                    selectedCell
                        ? mergedGrade(
                              selectedCell.studentId,
                              selectedCell.dateKey,
                              selectedCell.subjectId,
                              selectedCell.lessonNumber
                          )
                        : ""
                }
                initialComment={
                    selectedCell
                        ? pendingComments[selectedCell.studentId]?.[
                              `${selectedCell.dateKey}_${selectedCell.lessonNumber}`
                          ] ??
                          data?.comments?.[selectedCell.studentId]?.[
                              `${selectedCell.dateKey}_${selectedCell.lessonNumber}`
                          ] ??
                          ""
                        : ""
                }
                onApply={applyFromDialog}
            />

            <Dialog 
                open={periodGradesDialogOpen} 
                onClose={() => setPeriodGradesDialogOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Выставить итоговые оценки за период</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Будут выставлены итоговые оценки за {currentPeriod?.name.toLowerCase()} на основе средних баллов учеников:
                    </Typography>
                    <List dense>
                        {data?.students.map((st) => {
                            const avg = computeAverage(st.id);
                            const roundedGrade = avg !== "—" ? Math.round(parseFloat(avg)) : null;
                            return (
                                <ListItem key={st.id}>
                                    <ListItemText
                                        primary={`${st.last_name} ${st.first_name}`}
                                        secondary={
                                            roundedGrade
                                                ? `Средний балл: ${avg} → Итоговая оценка: ${roundedGrade}`
                                                : "Нет оценок"
                                        }
                                    />
                                </ListItem>
                            );
                        })}
                    </List>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setPeriodGradesDialogOpen(false)}>
                        Отмена
                    </Button>
                    <Button 
                        onClick={handleSetPeriodGrades} 
                        variant="contained" 
                        color="success"
                        disabled={isLoading}
                    >
                        Выставить оценки
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default TeacherGradebookPage;
