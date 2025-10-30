import DeleteIcon from "@mui/icons-material/Delete";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import {
    getClasses,
    createClass,
    updateClass,
    deleteClass,
} from "../../services/classService";
import { getAcademicYears } from "../../services/academicYearService";
import { getUsers } from "../../services/userService";
import ClassDialog from "../../components/admin/ClassDialog";
import EnrollmentDialog from "../../components/admin/EnrollmentDialog";
import TeacherAssignmentDialog from "../../components/admin/TeacherAssignmentDialog";
import { useCallback, useEffect, useState } from "react";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { Box, Button, IconButton, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";

// Define the enum directly on the client-side to avoid invalid imports
enum Role {
    student = "student",
    parent = "parent",
    teacher = "teacher",
    admin = "admin",
}

const AdminClassesPage = () => {
    const [items, setItems] = useState([]);
    const [academicYears, setAcademicYears] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [classDialogOpen, setClassDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [enrollmentDialogOpen, setEnrollmentDialogOpen] = useState(false);
    const [teacherAssignmentDialogOpen, setTeacherAssignmentDialogOpen] =
        useState(false);
    const [selectedClass, setSelectedClass] = useState(null);

    const fetchItems = useCallback(async () => {
        try {
            const [classesData, academicYearsData, usersData] =
                await Promise.all([
                    getClasses(),
                    getAcademicYears(),
                    getUsers(),
                ]);
            setItems(classesData);
            setAcademicYears(academicYearsData);
            setTeachers(usersData.filter((user) => user.role === "teacher"));
        } catch (error) {
            console.error("Failed to fetch data", error);
        }
    }, []);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    const handleOpenCreate = () => {
        setEditingItem(null);
        setClassDialogOpen(true);
    };

    const handleOpenEdit = (item) => {
        setEditingItem(item);
        setClassDialogOpen(true);
    };

    const handleCloseClassDialog = () => {
        setClassDialogOpen(false);
        setEditingItem(null);
    };

    const handleOpenEnrollmentDialog = (item) => {
        setSelectedClass(item);
        setEnrollmentDialogOpen(true);
    };

    const handleCloseEnrollmentDialog = () => {
        setEnrollmentDialogOpen(false);
    };

    const handleOpenTeacherAssignmentDialog = (item) => {
        setSelectedClass(item);
        setTeacherAssignmentDialogOpen(true);
    };

    const handleCloseTeacherAssignmentDialog = () => {
        setTeacherAssignmentDialogOpen(false);
    };

    const handleSave = async (data) => {
        try {
            if (editingItem) {
                await updateClass(editingItem.id, data);
            } else {
                await createClass(data);
            }
            fetchItems();
            handleCloseClassDialog();
        } catch (error) {
            console.error("Failed to save class", error);
        }
    };

    const handleDelete = async (id) => {
        if (
            window.confirm(
                "Вы уверены, что хотите удалить этот класс? Это может затронуть связанные данные."
            )
        ) {
            try {
                await deleteClass(id);
                fetchItems();
            } catch (error) {
                console.error("Failed to delete class", error);
            }
        }
    };

    const columns: GridColDef[] = [
        { field: "id", headerName: "ID", width: 90 },
        { field: "name", headerName: "Название", width: 150 },
        {
            field: "academic_year",
            headerName: "Учебный год",
            width: 200,
            valueGetter: (params) => params.row?.academic_year?.year_name || "",
        },
        {
            field: "main_teacher",
            headerName: "Классный руководитель",
            width: 250,
            valueGetter: (params) =>
                `${params.row?.main_teacher?.last_name || ""} ${
                    params.row?.main_teacher?.first_name || ""
                }`,
        },
        {
            field: "actions",
            headerName: "Действия",
            width: 200,
            sortable: false,
            renderCell: (params) => (
                <Box>
                    <IconButton
                        onClick={() => handleOpenEnrollmentDialog(params.row)}
                        title="Ученики"
                    >
                        <GroupAddIcon />
                    </IconButton>
                    <IconButton
                        onClick={() =>
                            handleOpenTeacherAssignmentDialog(params.row)
                        }
                        title="Учителя"
                    >
                        <PersonAddIcon />
                    </IconButton>
                    <IconButton
                        onClick={() => handleOpenEdit(params.row)}
                        title="Редактировать"
                    >
                        <EditIcon />
                    </IconButton>
                    <IconButton
                        onClick={() => handleDelete(params.row.id)}
                        title="Удалить"
                    >
                        <DeleteIcon />
                    </IconButton>
                </Box>
            ),
        },
    ];

    return (
        <Box sx={{ height: 600, width: "100%" }}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                }}
            >
                <Typography variant="h4">Управление классами</Typography>
                <Button variant="contained" onClick={handleOpenCreate}>
                    Создать класс
                </Button>
            </Box>
            <DataGrid
                rows={items}
                columns={columns}
                checkboxSelection
                disableRowSelectionOnClick
            />
            <ClassDialog
                open={classDialogOpen}
                onClose={handleCloseClassDialog}
                onSave={handleSave}
                item={editingItem}
                academicYears={academicYears}
                teachers={teachers}
            />
            {selectedClass && (
                <>
                    <EnrollmentDialog
                        open={enrollmentDialogOpen}
                        onClose={handleCloseEnrollmentDialog}
                        classItem={selectedClass}
                    />
                    <TeacherAssignmentDialog
                        open={teacherAssignmentDialogOpen}
                        onClose={handleCloseTeacherAssignmentDialog}
                        classItem={selectedClass}
                    />
                </>
            )}
        </Box>
    );
};

export default AdminClassesPage;
