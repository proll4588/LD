import { useState, useEffect, useCallback } from "react";
import { Box, Typography, CircularProgress, Alert } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import { useParams } from "react-router-dom";
import { getStudentAttendance } from "../../services/userService";
import type { Attendance } from "../../types/models";

const ParentChildAttendancePage = () => {
    const { childId } = useParams<{ childId: string }>();
    const studentId = childId ? parseInt(childId, 10) : null;

    const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>(
        []
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAttendance = useCallback(async () => {
        if (!studentId) {
            setError("Student ID not available.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const data = await getStudentAttendance(studentId);
            setAttendanceRecords(data);
        } catch (err) {
            console.error("Failed to fetch attendance records", err);
            setError("Не удалось загрузить записи посещаемости.");
        } finally {
            setLoading(false);
        }
    }, [studentId]);

    useEffect(() => {
        fetchAttendance();
    }, [fetchAttendance]);

    const columns: GridColDef<Attendance>[] = [
        { field: "id", headerName: "ID", width: 70 },
        {
            field: "date",
            headerName: "Дата",
            width: 150,
            valueGetter: (_, row) =>
                row.schedule?.lesson_date
                    ? new Date(row.schedule.lesson_date).toLocaleDateString(
                          "ru-RU"
                      )
                    : "-",
        },
        {
            field: "lesson_number",
            headerName: "№ урока",
            width: 100,
            valueGetter: (_, row) => row.schedule?.lesson_number ?? "-",
        },
        {
            field: "subject",
            headerName: "Предмет",
            width: 150,
            valueGetter: (_, row) => row.schedule?.assignment.subject.name ?? "-",
        },
        {
            field: "teacher",
            headerName: "Учитель",
            width: 200,
            valueGetter: (_, row) =>
                row.schedule
                    ? `${row.schedule.assignment.teacher.last_name} ${row.schedule.assignment.teacher.first_name}`
                    : "-",
        },
        { field: "status", headerName: "Статус", width: 120 },
        { field: "reason", headerName: "Причина", flex: 1 },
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
                Посещаемость ребенка (ID: {studentId})
            </Typography>
            <DataGrid
                rows={attendanceRecords}
                columns={columns}
                pageSizeOptions={[5, 10, 20]}
                disableRowSelectionOnClick
            />
        </Box>
    );
};

export default ParentChildAttendancePage;
