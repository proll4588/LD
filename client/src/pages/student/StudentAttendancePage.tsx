import { useState, useEffect, useCallback } from "react";
import { Box, Typography, CircularProgress, Alert } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { getStudentAttendance } from "../../services/userService";
import type { Attendance } from "../../types/models";

const StudentAttendancePage = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>(
        []
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAttendance = useCallback(async () => {
        if (!user?.id) {
            setError("User not logged in or ID not available.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const data = await getStudentAttendance(user.id);
            setAttendanceRecords(data);
        } catch (err) {
            console.error("Failed to fetch attendance records", err);
            setError("Не удалось загрузить записи посещаемости.");
        } finally {
            setLoading(false);
        }
    }, [user?.id]);

    useEffect(() => {
        fetchAttendance();
    }, [fetchAttendance]);

    const columns: GridColDef[] = [
        { field: "id", headerName: "ID", width: 70 },
        {
            field: "date",
            headerName: "Дата",
            width: 150,
            valueGetter: (params) =>
                new Date(params.row.schedule.lesson_date).toLocaleDateString(
                    "ru-RU"
                ),
        },
        {
            field: "lesson_number",
            headerName: "№ урока",
            width: 100,
            valueGetter: (params) => params.row.schedule.lesson_number,
        },
        {
            field: "subject",
            headerName: "Предмет",
            width: 150,
            valueGetter: (params) =>
                params.row.schedule.assignment.subject.name,
        },
        {
            field: "teacher",
            headerName: "Учитель",
            width: 200,
            valueGetter: (params) =>
                `${params.row.schedule.assignment.teacher.last_name} ${params.row.schedule.assignment.teacher.first_name}`,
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
                Моя посещаемость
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

export default StudentAttendancePage;
