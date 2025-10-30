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
                return (
                    <Box>
                        <ScheduleView />
                        <Button
                            component={Link}
                            to="/student/grades"
                            variant="contained"
                            sx={{ mt: 2, mr: 2 }}
                        >
                            Мои оценки
                        </Button>
                        <Button
                            component={Link}
                            to="/student/attendance"
                            variant="contained"
                            sx={{ mt: 2, mr: 2 }}
                        >
                            Моя посещаемость
                        </Button>
                        <Button
                            component={Link}
                            to="/student/announcements"
                            variant="contained"
                            sx={{ mt: 2, mr: 2 }}
                        >
                            Объявления
                        </Button>
                    </Box>
                );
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
            case "parent":
                return (
                    <Box>
                        <Typography variant="h5">
                            Добро пожаловать, Родитель!
                        </Typography>
                        <Button
                            component={Link}
                            to="/parent"
                            variant="contained"
                            sx={{ mt: 2 }}
                        >
                            Перейти к данным детей
                        </Button>
                    </Box>
                );
            default:
                return <Typography>Загрузка...</Typography>;
        }
    };

    return <Box>{renderContent()}</Box>;
};

export default HomePage;
