import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    TextField,
    CircularProgress,
    Alert,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import {
    getStudentGradesReport,
    getStudentAttendanceReport,
} from "../../services/reportService";
import { getUsers } from "../../services/userService";
import { getSubjects } from "../../services/subjectService";
import { getAcademicYears } from "../../services/academicYearService";
import type {
    User,
    Subject,
    AcademicYear,
    Grade,
    Attendance,
} from "../../types/models";

interface GradesReportData {
    student: User;
    grades: Grade[];
}

interface AttendanceReportData {
    student: User;
    attendance: Attendance[];
}

const AdminReportsPage = () => {
    const [students, setStudents] = useState<User[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);

    const [selectedStudentId, setSelectedStudentId] = useState<number | "">("");
    const [selectedSubjectId, setSelectedSubjectId] = useState<number | "">("");
    const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<
        number | ""
    >("");
    const [startDate, setStartDate] = useState<string>("");
    const [endDate, setEndDate] = useState<string>("");

    const [gradesReport, setGradesReport] = useState<GradesReportData | null>(
        null
    );
    const [attendanceReport, setAttendanceReport] =
        useState<AttendanceReportData | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [usersData, subjectsData, academicYearsData] =
                    await Promise.all([
                        getUsers(),
                        getSubjects(),
                        getAcademicYears(),
                    ]);
                setStudents(
                    usersData.filter((user: User) => user.role === "student")
                );
                setSubjects(subjectsData);
                setAcademicYears(academicYearsData);
            } catch (err) {
                console.error("Failed to fetch initial data for reports", err);
                setError("Не удалось загрузить данные для отчетов.");
            }
        };
        fetchData();
    }, []);

    const handleGenerateGradesReport = useCallback(async () => {
        if (!selectedStudentId) {
            setError("Пожалуйста, выберите ученика для отчета по оценкам.");
            return;
        }
        setLoading(true);
        setError(null);
        setGradesReport(null);
        try {
            const report = await getStudentGradesReport(
                selectedStudentId as number,
                selectedSubjectId === ""
                    ? undefined
                    : (selectedSubjectId as number),
                selectedAcademicYearId === ""
                    ? undefined
                    : (selectedAcademicYearId as number)
            );
            setGradesReport(report);
        } catch (err: any) {
            console.error("Failed to generate grades report", err);
            setError(
                err.response?.data?.message ||
                    "Не удалось сгенерировать отчет по оценкам."
            );
        } finally {
            setLoading(false);
        }
    }, [selectedStudentId, selectedSubjectId, selectedAcademicYearId]);

    const handleGenerateAttendanceReport = useCallback(async () => {
        if (!selectedStudentId) {
            setError(
                "Пожалуйста, выберите ученика для отчета по посещаемости."
            );
            return;
        }
        setLoading(true);
        setError(null);
        setAttendanceReport(null);
        try {
            const report = await getStudentAttendanceReport(
                selectedStudentId as number,
                startDate || undefined,
                endDate || undefined
            );
            setAttendanceReport(report);
        } catch (err) {
            console.error("Failed to generate attendance report", err);
            setError(
                err.response?.data?.message ||
                    "Не удалось сгенерировать отчет по посещаемости."
            );
        } finally {
            setLoading(false);
        }
    }, [selectedStudentId, startDate, endDate]);

    const gradesColumns: GridColDef<Grade>[] = [
        { field: "date", headerName: "Дата", width: 120 },
        {
            field: "subject",
            headerName: "Предмет",
            width: 150,
            valueGetter: (_, row) => row.subject.name,
        },
        { field: "grade", headerName: "Оценка", width: 100 },
        { field: "grade_type", headerName: "Тип", width: 120 },
        {
            field: "teacher",
            headerName: "Учитель",
            width: 200,
            valueGetter: (_, row) =>
                `${row.teacher.last_name} ${row.teacher.first_name}`,
        },
        { field: "comment", headerName: "Комментарий", flex: 1 },
    ];

    const attendanceColumns: GridColDef<Attendance>[] = [
        {
            field: "date",
            headerName: "Дата",
            width: 120,
            valueGetter: (_, row) =>
                new Date(row.schedule.lesson_date).toLocaleDateString(),
        },
        {
            field: "lesson_number",
            headerName: "№ урока",
            width: 90,
            valueGetter: (_, row) => row.schedule.lesson_number,
        },
        {
            field: "class",
            headerName: "Класс",
            width: 100,
            valueGetter: (_, row) => row.schedule.assignment.class.name,
        },
        {
            field: "subject",
            headerName: "Предмет",
            width: 150,
            valueGetter: (_, row) => row.schedule.assignment.subject.name,
        },
        {
            field: "teacher",
            headerName: "Учитель",
            width: 200,
            valueGetter: (_, row) =>
                `${row.schedule.assignment.teacher.last_name} ${row.schedule.assignment.teacher.first_name}`,
        },
        { field: "status", headerName: "Статус", width: 120 },
        { field: "reason", headerName: "Причина", flex: 1 },
    ];

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Отчеты
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Grid container spacing={3} mb={4}>
                <Grid xs={12} md={4}>
                    <FormControl fullWidth>
                        <InputLabel>Ученик</InputLabel>
                        <Select
                            value={selectedStudentId}
                            label="Ученик"
                            onChange={(e) =>
                                setSelectedStudentId(e.target.value as number)
                            }
                        >
                            <MenuItem value="">-- Выберите ученика --</MenuItem>
                            {students.map((student) => (
                                <MenuItem key={student.id} value={student.id}>
                                    {`${student.last_name} ${student.first_name} (${student.login})`}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid xs={12} md={4}>
                    <FormControl fullWidth>
                        <InputLabel>Предмет (для оценок)</InputLabel>
                        <Select
                            value={selectedSubjectId}
                            label="Предмет (для оценок)"
                            onChange={(e) =>
                                setSelectedSubjectId(e.target.value as number)
                            }
                        >
                            <MenuItem value="">-- Все предметы --</MenuItem>
                            {subjects.map((subject) => (
                                <MenuItem key={subject.id} value={subject.id}>
                                    {subject.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid xs={12} md={4}>
                    <FormControl fullWidth>
                        <InputLabel>Учебный год (для оценок)</InputLabel>
                        <Select
                            value={selectedAcademicYearId}
                            label="Учебный год (для оценок)"
                            onChange={(e) =>
                                setSelectedAcademicYearId(
                                    e.target.value as number
                                )
                            }
                        >
                            <MenuItem value="">-- Все года --</MenuItem>
                            {academicYears.map((year) => (
                                <MenuItem key={year.id} value={year.id}>
                                    {year.year_name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid xs={12} md={6}>
                    <TextField
                        fullWidth
                        label="Дата начала (для посещаемости)"
                        type="date"
                        InputLabelProps={{ shrink: true }}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </Grid>
                <Grid xs={12} md={6}>
                    <TextField
                        fullWidth
                        label="Дата окончания (для посещаемости)"
                        type="date"
                        InputLabelProps={{ shrink: true }}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </Grid>
                <Grid xs={12}>
                    <Button
                        variant="contained"
                        onClick={handleGenerateGradesReport}
                        disabled={loading || !selectedStudentId}
                        sx={{ mr: 2 }}
                    >
                        {loading ? (
                            <CircularProgress size={24} />
                        ) : (
                            "Сформировать отчет по оценкам"
                        )}
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleGenerateAttendanceReport}
                        disabled={loading || !selectedStudentId}
                    >
                        {loading ? (
                            <CircularProgress size={24} />
                        ) : (
                            "Сформировать отчет по посещаемости"
                        )}
                    </Button>
                </Grid>
            </Grid>

            {gradesReport && (
                <Box mt={4}>
                    <Typography variant="h5" gutterBottom>
                        Отчет по оценкам для {gradesReport.student.last_name}{" "}
                        {gradesReport.student.first_name}
                    </Typography>
                    <div style={{ height: 400, width: "100%" }}>
                        <DataGrid
                            rows={gradesReport.grades.map((grade, index) => ({
                                ...grade,
                                id: index,
                            }))}
                            columns={gradesColumns}
                            pageSizeOptions={[5, 10, 20]}
                            disableRowSelectionOnClick
                        />
                    </div>
                </Box>
            )}

            {attendanceReport && (
                <Box mt={4}>
                    <Typography variant="h5" gutterBottom>
                        Отчет по посещаемости для{" "}
                        {attendanceReport.student.last_name}{" "}
                        {attendanceReport.student.first_name}
                    </Typography>
                    <div style={{ height: 400, width: "100%" }}>
                        <DataGrid
                            rows={attendanceReport.attendance.map(
                                (record, index) => ({
                                    ...record,
                                    id: index,
                                })
                            )}
                            columns={attendanceColumns}
                            pageSizeOptions={[5, 10, 20]}
                            disableRowSelectionOnClick
                        />
                    </div>
                </Box>
            )}
        </Box>
    );
};

export default AdminReportsPage;
