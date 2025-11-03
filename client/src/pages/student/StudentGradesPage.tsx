import { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    CircularProgress,
    Alert,
    Card,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Tooltip,
} from "@mui/material";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { getStudentGradebook } from "../../services/gradeService";
import type { StudentGradebookResponse } from "../../services/gradeService";

const StudentGradesPage = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [gradebook, setGradebook] = useState<StudentGradebookResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchGrades = useCallback(async () => {
        if (!user?.id) {
            setError("User not logged in or ID not available.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const data = await getStudentGradebook(user.id);
            setGradebook(data);
        } catch (err) {
            console.error("Failed to fetch grades", err);
            setError("Не удалось загрузить оценки.");
        } finally {
            setLoading(false);
        }
    }, [user?.id]);

    useEffect(() => {
        fetchGrades();
    }, [fetchGrades]);

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    if (!gradebook || gradebook.subjects.length === 0) {
        return (
            <Box>
                <Typography variant="h5" fontWeight={600} sx={{ mb: 3 }}>
                    Мои оценки
                </Typography>
                <Alert severity="info">Оценки пока отсутствуют</Alert>
            </Box>
        );
    }

    return (
        <Box>
            <Typography variant="h5" fontWeight={600} sx={{ mb: 3 }}>
                Мои оценки
            </Typography>
            <Card>
                <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
                    <Table stickyHeader size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell
                                    sx={{
                                        fontWeight: 600,
                                        backgroundColor: "primary.main",
                                        color: "primary.contrastText",
                                        minWidth: 150,
                                        position: "sticky",
                                        left: 0,
                                        zIndex: 3,
                                    }}
                                >
                                    Предмет
                                </TableCell>
                                {gradebook.columns.map((col) => (
                                    <TableCell
                                        key={col.date}
                                        align="center"
                                        sx={{
                                            fontWeight: 600,
                                            backgroundColor: "primary.main",
                                            color: "primary.contrastText",
                                            minWidth: 60,
                                        }}
                                    >
                                        {col.displayDate}
                                    </TableCell>
                                ))}
                                <TableCell
                                    align="center"
                                    sx={{
                                        fontWeight: 600,
                                        backgroundColor: "success.main",
                                        color: "success.contrastText",
                                        minWidth: 80,
                                        position: "sticky",
                                        right: 0,
                                        zIndex: 3,
                                    }}
                                >
                                    Средний балл
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {gradebook.subjects.map((subject) => (
                                <TableRow key={subject.id} hover>
                                    <TableCell
                                        sx={{
                                            fontWeight: 500,
                                            backgroundColor: "background.paper",
                                            position: "sticky",
                                            left: 0,
                                            zIndex: 2,
                                        }}
                                    >
                                        {subject.name}
                                    </TableCell>
                                    {gradebook.columns.map((col) => {
                                        const grade = gradebook.grid[subject.id]?.[col.date];
                                        const comment = gradebook.comments?.[subject.id]?.[col.date];
                                        
                                        return (
                                            <TableCell
                                                key={col.date}
                                                align="center"
                                                sx={{
                                                    cursor: comment ? "help" : "default",
                                                }}
                                            >
                                                {comment ? (
                                                    <Tooltip title={comment} arrow>
                                                        <span style={{ 
                                                            fontWeight: 500,
                                                            color: grade ? "inherit" : "#ccc"
                                                        }}>
                                                            {grade || "-"}
                                                        </span>
                                                    </Tooltip>
                                                ) : (
                                                    <span style={{ 
                                                        fontWeight: 500,
                                                        color: grade ? "inherit" : "#ccc"
                                                    }}>
                                                        {grade || "-"}
                                                    </span>
                                                )}
                                            </TableCell>
                                        );
                                    })}
                                    <TableCell
                                        align="center"
                                        sx={{
                                            fontWeight: 600,
                                            backgroundColor: "success.light",
                                            color: "success.contrastText",
                                            position: "sticky",
                                            right: 0,
                                            zIndex: 2,
                                        }}
                                    >
                                        {gradebook.averages[subject.id]?.toFixed(2) || "-"}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>
        </Box>
    );
};

export default StudentGradesPage;
