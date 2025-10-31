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
        <Box>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                    Моя посещаемость
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Просмотр записей о вашем присутствии на уроках
                </Typography>
            </Box>
            <Box sx={{ height: 600, width: "100%" }}>
                <DataGrid
                    rows={attendanceRecords}
                    columns={columns}
                    pageSizeOptions={[5, 10, 20]}
                    disableRowSelectionOnClick
                    sx={{
                        '& .MuiDataGrid-cell': {
                            borderBottom: '1px solid rgba(224, 224, 224, 0.5)',
                        },
                        '& .MuiDataGrid-columnHeaders': {
                            backgroundColor: 'background.paper',
                            borderBottom: '2px solid',
                            borderColor: 'divider',
                            fontWeight: 600,
                        },
                    }}
                />
            </Box>
        </Box>
    );
};

export default StudentAttendancePage;
