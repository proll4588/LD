import { useState, useEffect, useCallback } from "react";
import { Box, Typography, CircularProgress, Alert } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import type {
    GridColDef,
    GridValueGetter,
    GridValueFormatter,
} from "@mui/x-data-grid";
import { useParams } from "react-router-dom";
import { getStudentGrades } from "../../services/userService";
import type { Grade } from "../../types/models";

const ParentChildGradesPage = () => {
    const { childId } = useParams<{ childId: string }>();
    const studentId = childId ? parseInt(childId, 10) : null;

    const [grades, setGrades] = useState<Grade[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchGrades = useCallback(async () => {
        if (!studentId) {
            setError("Student ID not available.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const data = await getStudentGrades(studentId);
            setGrades(data);
        } catch (err) {
            console.error("Failed to fetch grades", err);
            setError("Не удалось загрузить оценки.");
        } finally {
            setLoading(false);
        }
    }, [studentId]);

    useEffect(() => {
        fetchGrades();
    }, [fetchGrades]);

    const columns: GridColDef<Grade>[] = [
        { field: "id", headerName: "ID", width: 70 },
        {
            field: "subject",
            headerName: "Предмет",
            width: 150,
            valueGetter: (params: GridValueGetter<Grade>) =>
                params.row.subject?.name || "-",
        },
        { field: "grade", headerName: "Оценка", width: 100 },
        { field: "grade_type", headerName: "Тип оценки", width: 120 },
        {
            field: "teacher",
            headerName: "Учитель",
            width: 200,
            valueGetter: (_, row) =>
                row.teacher
                    ? `${row.teacher.last_name} ${row.teacher.first_name}`
                    : "-",
        },
        {
            field: "date",
            headerName: "Дата",
            width: 150,
            valueFormatter: (_, row) =>
                new Date(row.date).toLocaleDateString("ru-RU"),
        },
        { field: "comment", headerName: "Комментарий", flex: 1 },
    ];

    if (loading) {
        return <CircularProgress />;
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <Box sx={{ height: 600, width: "100%" }}>
            <Typography variant="h4" sx={{ mb: 2 }}>
                Оценки ребенка (ID: {studentId})
            </Typography>
            <DataGrid
                rows={grades}
                columns={columns}
                pageSizeOptions={[5, 10, 20]}
                disableRowSelectionOnClick
            />
        </Box>
    );
};

export default ParentChildGradesPage;
