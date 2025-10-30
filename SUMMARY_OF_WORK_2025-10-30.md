# Сводка выполненных работ за 30.10.2025

В течение дня была проделана значительная работа по реализации и доработке функционала электронного дневника для различных ролей пользователей, а также по устранению выявленных ошибок.

## 1. Функционал для Администратора (Завершено)

### 1.1. Управление связями "Родитель-Ученик"
-   **Бэкенд:**
    -   Создан новый NestJS модуль `parent-student-links` с сервисом и контроллером для обработки API-эндпоинтов: привязка, отвязка и получение родителей для ученика.
    -   Модифицирован `server/src/users/users.controller.ts` для добавления эндпоинта `GET /users/:id/children` и настройки его разрешений.
    -   Модифицирован `server/src/users/users.service.ts` для добавления метода `getChildrenForParent`.
-   **Фронтенд:**
    -   Создан `client/src/services/parentService.ts` для взаимодействия с API.
    -   Создан `client/src/components/admin/ParentLinkDialog.tsx` для UI управления связями.
    -   Модифицирован `client/src/pages/Admin/AdminUsersPage.tsx` для интеграции диалога и кнопки его открытия для пользователей-учеников.

### 1.2. Управление расписанием (CRUD)
-   Проверено, что существующая реализация CRUD для `AdminSchedulePage.tsx` была полной и функциональной.

### 1.3. Генерация отчетов
-   **Бэкенд:**
    -   Создан новый NestJS модуль `reports` с сервисом и контроллером для генерации отчетов по оценкам и посещаемости учеников.
-   **Фронтенд:**
    -   Создан `client/src/services/reportService.ts` для взаимодействия с API.
    -   Создан `client/src/pages/Admin/AdminReportsPage.tsx` для UI генерации и отображения отчетов.
    -   Модифицирован `client/src/components/Sidebar.tsx` для добавления ссылки на `AdminReportsPage`.
    -   Модифицирован `client/src/App.tsx` для добавления маршрута для `AdminReportsPage`.

## 2. Функционал для Учителя (Завершено)

### 2.1. Управление посещаемостью
-   **Бэкенд:**
    -   Создан `server/src/attendance/dto/update-lesson-attendance.dto.ts` для массового обновления посещаемости.
    -   Модифицирован `server/src/classes/classes.module.ts` для экспорта `ClassesService`.
    -   Модифицирован `server/src/attendance/attendance.module.ts` для импорта `ClassesModule`.
    -   Модифицирован `server/src/attendance/attendance.service.ts` для добавления методов `getAttendanceForLesson` и `updateLessonAttendance`, а также внедрения `ClassesService`.
    -   Модифицирован `server/src/attendance/attendance.controller.ts` для добавления эндпоинтов `GET /attendance/lesson/:scheduleId` и `PATCH /attendance/lesson/:scheduleId`.
    -   Модифицирован `server/prisma/schema.prisma` для добавления `@@unique([student_id, schedule_id])` к модели `Attendance` и применена миграция Prisma.
    -   Исправлена `PrismaClientValidationError` путем настройки `ValidationPipe` с `transform: true` в `server/src/main.ts`.
    -   Исправлена ошибка `403 Forbidden` для `getEnrolledStudents` путем добавления роли `teacher` к эндпоинту в `server/src/classes/classes.controller.ts`.
-   **Фронтенд:**
    -   Создан `client/src/services/attendanceService.ts` для взаимодействия с API.
    -   Создан `client/src/components/teacher/AttendanceMarkingDialog.tsx` для UI отметки посещаемости.
    -   Модифицирован `client/src/components/ScheduleView.tsx` для интеграции `AttendanceMarkingDialog` и кнопки его открытия для учителей.

### 2.2. Оценивание домашних заданий
-   **Бэкенд:**
    -   Создан `server/src/homework-submissions/homework-submissions.module.ts` (отсутствовал).
    -   Модифицирован `server/src/app.module.ts` для импорта `HomeworkSubmissionsModule`.
    -   Модифицирован `server/src/homework-submissions/homework-submissions.service.ts` для добавления метода `getSubmissionsForHomework`.
    -   Модифицирован `server/src/homework-submissions/homework-submissions.controller.ts` для добавления эндпоинта `GET /homework-submissions/homework/:homeworkId`.
    -   Модифицирован `server/src/homework/homework.module.ts` для экспорта `HomeworkService`.
    -   Модифицирован `server/src/grades/grades.module.ts` для импорта `HomeworkModule` и `HomeworkSubmissionsModule`.
    -   Создан `server/src/grades/dto/create-homework-grade.dto.ts`.
    -   Модифицирован `server/src/grades/grades.service.ts` для добавления метода `createOrUpdateHomeworkGrade` и внедрения `HomeworkService` и `HomeworkSubmissionsService`.
    -   Модифицирован `server/src/grades/grades.controller.ts` для добавления эндпоинта `POST /grades/homework-submission`.
-   **Фронтенд:**
    -   Создан `client/src/services/homeworkSubmissionService.ts`.
    -   Создан `client/src/services/gradeService.ts`.
    -   Создан `client/src/components/teacher/HomeworkGradingDialog.tsx` для UI оценивания сданных работ.
    -   Модифицирован `client/src/components/HomeworkDialog.tsx` для интеграции `HomeworkGradingDialog` и кнопки его открытия.

### 2.3. Управление объявлениями
-   **Бэкенд:**
    -   Проверено, что существующий модуль `announcements` предоставляет достаточные CRUD-операции с корректным контролем доступа для учителей.
    -   Модифицирован `server/src/announcements/announcements.controller.ts` для получения `author_id` от аутентифицированного пользователя (`req.user.userId`) вместо тела запроса.
    -   Модифицирован `server/src/announcements/dto/create-announcement.dto.ts` для удаления `author_id`.
    -   Модифицирован `server/src/announcements/announcements.service.ts` для принятия `authorId` как отдельного параметра в методе `create` и корректного связывания отношения `author`.
-   **Фронтенд:**
    -   Создан `client/src/services/announcementService.ts` для взаимодействия с API.
    -   Модифицирован `client/src/types/models.ts` для добавления отсутствующего интерфейса `Announcement`.
    -   Создан `client/src/components/teacher/AnnouncementDialog.tsx` для создания и редактирования объявлений.
    -   Создан `client/src/pages/teacher/TeacherAnnouncementsPage.tsx` для отображения и управления объявлениями.
    -   Модифицирован `client/src/pages/HomePage.tsx` для добавления кнопки для учителей для перехода на `TeacherAnnouncementsPage`.
    -   Модифицирован `client/src/App.tsx` для добавления маршрута для `TeacherAnnouncementsPage`.
    -   Устранены ошибки выполнения фронтенда, связанные с доступом к свойству `author` в `TeacherAnnouncementsPage.tsx` путем добавления явных проверок в `valueGetter`.

## 3. Функционал для Ученика/Родителя (Завершено)

### 3.1. Просмотр оценок и успеваемости для учеников
-   **Бэкенд:**
    -   Модифицирован `server/src/users/users.controller.ts` для разрешения ученикам просматривать свои собственные оценки (`GET /users/:id/grades`) и ограничения доступа для других пользователей.
-   **Фронтенд:**
    -   Модифицирован `client/src/services/userService.ts` для добавления функции `getStudentGrades`.
    -   Создан `client/src/pages/student/StudentGradesPage.tsx` для отображения оценок ученика.
    -   Модифицирован `client/src/pages/HomePage.tsx` для добавления кнопки для учеников для перехода на `StudentGradesPage`.
    -   Модифицирован `client/src/App.tsx` для добавления маршрута для `StudentGradesPage`.

### 3.2. Функционал сдачи домашних заданий для учеников
-   **Бэкенд:**
    -   Проверено, что существующий эндпоинт `createOrUpdate` модуля `homework-submissions` подходит для учеников для сдачи домашних заданий.
-   **Фронтенд:**
    -   Создан `client/src/components/student/StudentHomeworkSubmissionDialog.tsx` для UI сдачи домашних заданий.
    -   Модифицирован `client/src/components/ScheduleView.tsx` для интеграции `StudentHomeworkSubmissionDialog` и кнопки его открытия для учеников.
    -   Исправлена `SyntaxError` для `Homework` путем экспорта интерфейса из `client/src/types/models.ts`.

### 3.3. Просмотр посещаемости для учеников
-   **Бэкенд:**
    -   Модифицирован `server/src/users/users.service.ts` для добавления метода `getAttendanceForStudent`.
    -   Модифицирован `server/src/users/users.controller.ts` для добавления эндпоинта `getAttendance` и настройки его разрешений, чтобы ученики могли просматривать свои собственные записи посещаемости.
-   **Фронтенд:**
    -   Модифицирован `client/src/services/userService.ts` для добавления функции `getStudentAttendance`.
    -   Создан `client/src/pages/student/StudentAttendancePage.tsx` для отображения записей посещаемости ученика.
    -   Модифицирован `client/src/pages/HomePage.tsx` для добавления кнопки для учеников для перехода на `StudentAttendancePage`.
    -   Модифицирован `client/src/App.tsx` для добавления маршрута для `StudentAttendancePage`.

### 3.4. Просмотр объявлений для учеников
-   **Бэкенд:**
    -   Проверено, что существующий метод `findAll()` модуля `announcements` доступен всем аутентифицированным пользователям (включая учеников).
-   **Фронтенд:**
    -   Создан `client/src/pages/student/StudentAnnouncementsPage.tsx` для отображения объявлений.
    -   Модифицирован `client/src/pages/HomePage.tsx` для добавления кнопки для учеников для перехода на `StudentAnnouncementsPage`.
    -   Модифицирован `client/src/App.tsx` для добавления маршрута для `StudentAnnouncementsPage`.

### 3.5. Функционал роли родителя
-   **Бэкенд:**
    -   Создан `server/src/auth/guards/is-parent-of-student.guard.ts` для авторизации родителей на просмотр данных своих детей.
    -   Модифицирован `server/src/users/users.controller.ts` для применения `IsParentOfStudentGuard` к эндпоинтам `getHomework`, `getGrades`, `getSchedule` и `getAttendance`, а также скорректирована логика ролей/запретов.
    -   Модифицирован `server/src/users/users.service.ts` для добавления метода `getChildrenForParent`.
    -   Модифицирован `server/src/users/users.controller.ts` для добавления эндпоинта `GET /users/:id/children` и настройки его разрешений.
-   **Фронтенд:**
    -   Создан `client/src/services/parentService.ts` для получения детей для родителя.
    -   Модифицирован `client/src/pages/HomePage.tsx` для обработки роли `parent`, перенаправляя их на маршрут `/parent`.
    -   Создан `client/src/pages/parent/ParentDashboardPage.tsx` для отображения детей родителя и обеспечения навигации к их данным.
    -   Созданы `client/src/pages/parent/ParentChildGradesPage.tsx`, `client/src/pages/parent/ParentChildAttendancePage.tsx`, `client/src/pages/parent/ParentChildAnnouncementsPage.tsx`, `client/src/pages/parent/ParentChildHomeworkPage.tsx` для отображения данных конкретного ребенка.
    -   Модифицирован `client/src/App.tsx` для добавления маршрутов для этих новых родительских страниц.
    -   Исправлена `SyntaxError` для `getHomeworkForStudent` путем добавления функции в `client/src/services/userService.ts`.

## 4. Общие исправления и улучшения
-   **Фронтенд:**
    -   Создан `client/src/types/models.ts` для определения общих интерфейсов.
    -   Создан `client/src/utils/axios.ts` для настроенного экземпляра Axios с перехватчиком JWT (позже удален, так как `client/src/services/api.ts` уже выполнял эту роль).
    -   Создан `client/src/store/store.ts` для настройки хранилища Redux.
    -   Создан `client/src/store/authSlice.ts` для управления состоянием аутентификации.
    -   Исправлены ошибки импорта `axios` в сервисах путем использования `api` из `client/src/services/api.ts`.
    -   Исправлена ошибка `SyntaxError: PayloadAction` путем отката `@reduxjs/toolkit` к совместимой версии и последующего возврата к последней версии после устранения конфликтов.
    -   Исправлена ошибка `TypeError: Cannot read properties of undefined (reading 'author')` в `TeacherAnnouncementsPage.tsx` путем добавления явных проверок в `valueGetter`.
    -   Исправлена ошибка `TypeError: Cannot read properties of undefined (reading 'Homework')` путем добавления отсутствующего интерфейса `Homework` в `client/src/types/models.ts`.

---