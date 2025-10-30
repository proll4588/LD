import { useState, useEffect, useCallback } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    List,
    ListItem,
    ListItemText,
    IconButton,
    Typography,
    Box,
    CircularProgress,
    Alert,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import {
    getParentsOfStudent,
    linkParentToStudent,
    unlinkParentFromStudent,
    searchParents,
} from "../../services/parentStudentLinkService";
import type { User } from "../../types/models"; // Assuming you have a User type defined

interface ParentLinkDialogProps {
    open: boolean;
    onClose: () => void;
    studentId: number | null;
}

const ParentLinkDialog: React.FC<ParentLinkDialogProps> = ({
    open,
    onClose,
    studentId,
}) => {
    const [linkedParents, setLinkedParents] = useState<User[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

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
        if (!searchQuery) {
            setSearchResults([]);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const results = await searchParents(searchQuery);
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

    const handleLinkParent = async (parentId: number) => {
        if (!studentId) return;
        setLoading(true);
        setError(null);
        try {
            await linkParentToStudent(studentId, parentId);
            await fetchLinkedParents(); // Refresh linked parents
            setSearchQuery(""); // Clear search
            setSearchResults([]); // Clear search results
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

    if (!studentId) return null; // Should not happen if used correctly

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>
                Управление родителями для ученика ID: {studentId}
            </DialogTitle>
            <DialogContent>
                {loading && (
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <CircularProgress />
                    </Box>
                )}
                {error && <Alert severity="error">{error}</Alert>}

                <Typography variant="h6" sx={{ mt: 2 }}>
                    Привязанные родители:
                </Typography>
                {linkedParents.length === 0 && !loading && (
                    <Typography>Нет привязанных родителей.</Typography>
                )}
                <List>
                    {linkedParents.map((parent) => (
                        <ListItem
                            key={parent.id}
                            secondaryAction={
                                <IconButton
                                    edge="end"
                                    aria-label="delete"
                                    onClick={() =>
                                        handleUnlinkParent(parent.id)
                                    }
                                >
                                    <DeleteIcon />
                                </IconButton>
                            }
                        >
                            <ListItemText
                                primary={`${parent.last_name} ${parent.first_name} (${parent.login})`}
                            />
                        </ListItem>
                    ))}
                </List>

                <Typography variant="h6" sx={{ mt: 3 }}>
                    Найти и привязать родителя:
                </Typography>
                <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                    <TextField
                        fullWidth
                        label="Поиск по логину, имени или фамилии"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => {
                            if (e.key === "Enter") handleSearch();
                        }}
                    />
                    <Button
                        variant="contained"
                        onClick={handleSearch}
                        disabled={loading}
                    >
                        Найти
                    </Button>
                </Box>

                <List sx={{ mt: 2 }}>
                    {searchResults.map((parent) => (
                        <ListItem
                            key={parent.id}
                            secondaryAction={
                                <IconButton
                                    edge="end"
                                    aria-label="add"
                                    onClick={() => handleLinkParent(parent.id)}
                                >
                                    <AddIcon />
                                </IconButton>
                            }
                        >
                            <ListItemText
                                primary={`${parent.last_name} ${parent.first_name} (${parent.login})`}
                            />
                        </ListItem>
                    ))}
                </List>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Закрыть</Button>
            </DialogActions>
        </Dialog>
    );
};

export default ParentLinkDialog;
