import { useSelector } from "react-redux";
import type { RootState } from '../store';
import { Box, Typography, Button } from "@mui/material";
import { Link } from "react-router-dom";
import ScheduleView from "../components/ScheduleView";

const HomePage = () => {
    const { user } = useSelector((state: RootState) => state.auth);

    const renderContent = () => {
        switch (user?.role) {
            case "student":
            case "teacher":
                return (
                    <Box>
                        <ScheduleView />
                        <Button
                            component={Link}
                            to="/teacher/announcements"
                            variant="contained"
                            sx={{ mt: 2, mr: 2 }}
                        >
                            Управление объявлениями
                        </Button>
                    </Box>
                );
            case "admin":
                return (
                    <Box>
                        <Typography variant="h4">
                            Добро пожаловать, Администратор!
                        </Typography>
                        <Button
                            component={Link}
                            to="/admin"
                            variant="contained"
                            sx={{ mt: 2 }}
                        >
                            Перейти в панель управления
                        </Button>
                    </Box>
                );
            case "parent":
                return (
                    <Typography variant="h5">
                        Дашборд родителя в разработке.
                    </Typography>
                );
            default:
                return <Typography>Загрузка...</Typography>;
        }
    };

    return <Box>{renderContent()}</Box>;
};

export default HomePage;
