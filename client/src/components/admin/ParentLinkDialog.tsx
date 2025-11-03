import { useState, useEffect, useCallback } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Typography,
    Box,
    CircularProgress,
    Alert,
    Paper,
    Avatar,
    Divider,
    Stack,
    Chip,
    InputAdornment,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import FamilyRestroomIcon from "@mui/icons-material/FamilyRestroom";
import SearchIcon from "@mui/icons-material/Search";
import {
    getParentsOfStudent,
    linkParentToStudent,
    unlinkParentFromStudent,
    searchParents,
} from "../../services/parentStudentLinkService";
import type { User } from "../../types/models";

interface ParentLinkDialogProps {
    open: boolean;
    onClose: () => void;
    studentId: number | null;
    studentName?: string;
}

const ParentLinkDialog: React.FC<ParentLinkDialogProps> = ({
    open,
    onClose,
    studentId,
    studentName,
}) => {
    const [linkedParents, setLinkedParents] = useState<User[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [hasSearched, setHasSearched] = useState<boolean>(false);

    const fetchLinkedParents = useCallback(async () => {
        if (!studentId) return;
        setLoading(true);
        setError(null);
        try {
            const parents = await getParentsOfStudent(studentId);
            setLinkedParents(parents);
        } catch (err) {
            console.error("Failed to fetch linked parents", err);
            setError("Не удалось загрузить связанных родителей.");
        } finally {
            setLoading(false);
        }
    }, [studentId]);

    useEffect(() => {
        if (open && studentId) {
            fetchLinkedParents();
        }
    }, [open, studentId, fetchLinkedParents]);

    const handleSearch = useCallback(async () => {
        if (!searchQuery || searchQuery.trim().length < 2) {
            setSearchResults([]);
            setHasSearched(false);
            return;
        }
        setLoading(true);
        setError(null);
        setHasSearched(true);
        try {
            const results = await searchParents(searchQuery.trim());
            // Filter out already linked parents and the student themselves
            const filteredResults = results.filter(
                (user: User) =>
                    !linkedParents.some((parent) => parent.id === user.id) &&
                    user.id !== studentId
            );
            setSearchResults(filteredResults);
        } catch (err) {
            console.error("Failed to search parents", err);
            setError("Не удалось выполнить поиск родителей.");
        } finally {
            setLoading(false);
        }
    }, [searchQuery, linkedParents, studentId]);

    // Автоматический поиск с debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery && searchQuery.trim().length >= 2) {
                handleSearch();
            } else {
                setSearchResults([]);
                setHasSearched(false);
            }
        }, 500); // 500ms задержка

        return () => clearTimeout(timer);
    }, [searchQuery, handleSearch]);

    const handleLinkParent = async (parentId: number) => {
        if (!studentId) return;
        setLoading(true);
        setError(null);
        try {
            await linkParentToStudent(studentId, parentId);
            await fetchLinkedParents(); // Refresh linked parents
            setSearchQuery(""); // Clear search
            setSearchResults([]); // Clear search results
            setHasSearched(false); // Reset search state
        } catch (err) {
            console.error("Failed to link parent", err);
            setError("Не удалось привязать родителя.");
        } finally {
            setLoading(false);
        }
    };

    const handleUnlinkParent = async (parentId: number) => {
        if (!studentId) return;
        setLoading(true);
        setError(null);
        try {
            await unlinkParentFromStudent(studentId, parentId);
            await fetchLinkedParents(); // Refresh linked parents
        } catch (err) {
            console.error("Failed to unlink parent", err);
            setError("Не удалось отвязать родителя.");
        } finally {
            setLoading(false);
        }
    };

    const renderParentCard = (
        parent: User,
        onAction: () => void,
        actionIcon: React.ReactNode,
        actionLabel: string,
        actionColor: "success" | "error"
    ) => {
        const fullName = `${parent.last_name} ${parent.first_name}`;

        return (
            <Paper
                key={parent.id}
                elevation={0}
                sx={{
                    p: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 1.5,
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    transition: "all 0.2s",
                    "&:hover": {
                        borderColor: "primary.main",
                        backgroundColor: "action.hover",
                    },
                }}
            >
                <Avatar
                    sx={{
                        bgcolor: "secondary.main",
                        width: 40,
                        height: 40,
                        fontSize: 14,
                        fontWeight: 600,
                    }}
                >
                    {parent.first_name?.[0] || "?"}
                    {parent.last_name?.[0] || ""}
                </Avatar>
                <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body1" fontWeight={600}>
                        {fullName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {parent.login}
                    </Typography>
                </Box>
                <Button
                    variant="outlined"
                    color={actionColor}
                    size="small"
                    startIcon={actionIcon}
                    onClick={onAction}
                    sx={{ minWidth: 110 }}
                >
                    {actionLabel}
                </Button>
            </Paper>
        );
    };

    if (!studentId) return null;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="md"
            PaperProps={{
                sx: { borderRadius: 2 },
            }}
        >
            <DialogTitle>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <FamilyRestroomIcon color="primary" sx={{ fontSize: 32 }} />
                    <Box>
                        <Typography
                            variant="h5"
                            component="div"
                            fontWeight={600}
                        >
                            Управление родителями
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {studentName
                                ? `Ученик: ${studentName}`
                                : `ID ученика: ${studentId}`}
                        </Typography>
                    </Box>
                </Box>
            </DialogTitle>
            <Divider />
            <DialogContent sx={{ p: 3 }}>
                {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error}
                    </Alert>
                )}

                <Stack spacing={3}>
                    {/* Привязанные родители */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: 2.5,
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 2,
                        }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                mb: 2.5,
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                }}
                            >
                                <FamilyRestroomIcon
                                    color="primary"
                                    fontSize="small"
                                />
                                <Typography variant="h6" fontWeight={600}>
                                    Привязанные родители
                                </Typography>
                            </Box>
                            <Chip
                                label={linkedParents.length}
                                size="small"
                                color="primary"
                            />
                        </Box>

                        {loading ? (
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "center",
                                    py: 4,
                                }}
                            >
                                <CircularProgress size={40} />
                            </Box>
                        ) : linkedParents.length === 0 ? (
                            <Box
                                sx={{
                                    textAlign: "center",
                                    py: 4,
                                    color: "text.secondary",
                                }}
                            >
                                <FamilyRestroomIcon
                                    sx={{ fontSize: 64, opacity: 0.3, mb: 2 }}
                                />
                                <Typography variant="body1">
                                    Нет привязанных родителей
                                </Typography>
                                <Typography variant="body2">
                                    Используйте поиск ниже, чтобы добавить
                                    родителя
                                </Typography>
                            </Box>
                        ) : (
                            <Stack spacing={1.5}>
                                {linkedParents.map((parent) =>
                                    renderParentCard(
                                        parent,
                                        () => handleUnlinkParent(parent.id),
                                        <DeleteIcon />,
                                        "Удалить",
                                        "error"
                                    )
                                )}
                            </Stack>
                        )}
                    </Paper>

                    {/* Поиск и добавление родителя */}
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
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                mb: 2.5,
                            }}
                        >
                            <SearchIcon color="primary" fontSize="small" />
                            <Typography variant="h6" fontWeight={600}>
                                Найти и привязать родителя
                            </Typography>
                        </Box>

                        <TextField
                            fullWidth
                            label="Поиск по логину, имени или фамилии"
                            placeholder="Введите минимум 2 символа для поиска..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                                endAdornment: loading && (
                                    <InputAdornment position="end">
                                        <CircularProgress size={20} />
                                    </InputAdornment>
                                ),
                            }}
                            helperText={
                                searchQuery && searchQuery.trim().length < 2
                                    ? "Введите минимум 2 символа"
                                    : hasSearched && searchResults.length > 0
                                    ? `Найдено: ${searchResults.length}`
                                    : ""
                            }
                        />

                        {searchResults.length > 0 && (
                            <Box sx={{ mt: 2.5 }}>
                                <Typography
                                    variant="subtitle2"
                                    color="text.secondary"
                                    sx={{ mb: 1.5 }}
                                >
                                    Результаты поиска ({searchResults.length})
                                </Typography>
                                <Stack spacing={1.5}>
                                    {searchResults.map((parent) =>
                                        renderParentCard(
                                            parent,
                                            () => handleLinkParent(parent.id),
                                            <PersonAddIcon />,
                                            "Привязать",
                                            "success"
                                        )
                                    )}
                                </Stack>
                            </Box>
                        )}

                        {hasSearched &&
                            searchResults.length === 0 &&
                            !loading &&
                            searchQuery.trim().length >= 2 && (
                                <Box
                                    sx={{
                                        textAlign: "center",
                                        py: 3,
                                        mt: 2,
                                        color: "text.secondary",
                                    }}
                                >
                                    <Typography variant="body2">
                                        Родители не найдены по запросу "
                                        {searchQuery}". Попробуйте изменить
                                        запрос.
                                    </Typography>
                                </Box>
                            )}
                    </Paper>
                </Stack>
            </DialogContent>
            <Divider />
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose} variant="contained" size="large">
                    Закрыть
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ParentLinkDialog;
