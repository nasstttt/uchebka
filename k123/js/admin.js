// Модуль админ-панели для Kerama Marazzi

class AdminPanel {
    constructor() {
        this.init();
    }

    // Инициализация
    init() {
        // Проверяем права администратора
        if (!auth.isAdmin()) {
            window.location.href = 'dashboard.html';
            return;
        }
        
        // Настраиваем обработчики событий
        this.setupEventListeners();
        
        // Загружаем данные
        this.loadData();
        
        // Настраиваем вкладки
        this.setupTabs();
    }

    // Настройка обработчиков событий
    setupEventListeners() {
        // Кнопки добавления
        const addUserBtn = document.getElementById('add-user-btn');
        if (addUserBtn) {
            addUserBtn.addEventListener('click', () => this.showAddUserModal());
        }
        
        const addCourseBtn = document.getElementById('add-course-btn');
        if (addCourseBtn) {
            addCourseBtn.addEventListener('click', () => this.showAddCourseModal());
        }
        
        const addLessonBtn = document.getElementById('add-lesson-btn');
        if (addLessonBtn) {
            addLessonBtn.addEventListener('click', () => this.showAddLessonModal());
        }
        
        const assignCourseBtn = document.getElementById('assign-course-btn');
        if (assignCourseBtn) {
            assignCourseBtn.addEventListener('click', () => this.showAssignCourseModal());
        }
        
        // Формы
        const addUserForm = document.getElementById('add-user-form');
        if (addUserForm) {
            addUserForm.addEventListener('submit', (e) => this.handleAddUser(e));
        }
        
        const addCourseForm = document.getElementById('add-course-form');
        if (addCourseForm) {
            addCourseForm.addEventListener('submit', (e) => this.handleAddCourse(e));
        }
        
        const assignCourseForm = document.getElementById('assign-course-form');
        if (assignCourseForm) {
            assignCourseForm.addEventListener('submit', (e) => this.handleAssignCourse(e));
        }
        
        // Закрытие модальных окон
        const closeButtons = document.querySelectorAll('.close-modal');
        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => this.closeAllModals());
        });
        
        // Закрытие при клике вне модального окна
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeAllModals();
                }
            });
        });
    }

    // Настройка вкладок
    setupTabs() {
        const tabBtns = document.querySelectorAll('.admin-tab-btn');
        const tabContents = document.querySelectorAll('.admin-tab-content');
        
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.getAttribute('data-tab');
                
                // Убираем активный класс у всех кнопок и контента
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                // Добавляем активный класс текущей кнопке и соответствующему контенту
                btn.classList.add('active');
                document.getElementById(`${tabId}-tab`).classList.add('active');
            });
        });
    }

    // Загрузка данных
    loadData() {
        this.loadStats();
        this.loadUsersTable();
        this.loadCoursesTable();
        this.loadLessonsTable();
        this.loadAssignmentsTable();
        this.loadStatsContent();
    }

    // Загрузка статистики
    loadStats() {
        const users = db.getUsers();
        const courses = db.getCourses();
        const lessons = db.getLessons();
        const assignments = db.getAssignments();
        
        // Рассчитываем процент завершения курсов
        const completedAssignments = assignments.filter(a => a.progress === 100).length;
        const completionRate = assignments.length > 0 
            ? Math.round((completedAssignments / assignments.length) * 100) 
            : 0;
        
        // Рассчитываем средний прогресс
        const avgProgress = assignments.length > 0 
            ? Math.round(assignments.reduce((sum, a) => sum + a.progress, 0) / assignments.length) 
            : 0;
        
        // Обновляем статистику
        document.getElementById('total-users').textContent = users.length;
        document.getElementById('total-courses').textContent = courses.length;
        document.getElementById('total-lessons').textContent = lessons.length;
        document.getElementById('completion-rate').textContent = `${completionRate}%`;
        document.getElementById('avg-progress').textContent = `${avgProgress}%`;
    }

    // Загрузка таблицы сотрудников
    loadUsersTable() {
        const users = db.getUsers();
        const tableBody = document.getElementById('users-table-body');
        
        if (!tableBody) return;
        
        if (users.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="8" class="empty-message">Сотрудники не найдены</td></tr>';
            return;
        }
        
        let html = '';
        
        users.forEach(user => {
            const assignments = db.getAssignmentsByUserId(user.id);
            const completedCourses = assignments.filter(a => a.progress === 100).length;
            
            html += `
                <tr>
                    <td>${user.id}</td>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.position || 'Не указана'}</td>
                    <td>${user.department || 'Не указан'}</td>
                    <td>${user.role === 'admin' ? 'Администратор' : 'Сотрудник'}</td>
                    <td>${completedCourses}/${assignments.length}</td>
                    <td>
                        <button class="btn btn-small btn-outline" onclick="admin.editUser(${user.id})">Ред.</button>
                        ${user.role !== 'admin' ? `<button class="btn btn-small" onclick="admin.deleteUser(${user.id})">Уд.</button>` : ''}
                    </td>
                </tr>
            `;
        });
        
        tableBody.innerHTML = html;
    }

    // Загрузка таблицы курсов
    loadCoursesTable() {
        const courses = db.getCourses();
        const tableBody = document.getElementById('courses-table-body');
        
        if (!tableBody) return;
        
        if (courses.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" class="empty-message">Курсы не найдены</td></tr>';
            return;
        }
        
        let html = '';
        
        courses.forEach(course => {
            const lessons = db.getLessonsByCourseId(course.id);
            
            html += `
                <tr>
                    <td>${course.id}</td>
                    <td>${course.title}</td>
                    <td>${db.getCategoryName(course.category)}</td>
                    <td><span class="km-course-level ${course.level}">${db.getLevelName(course.level)}</span></td>
                    <td>${lessons.length}</td>
                    <td>${course.studentsCount}</td>
                    <td>
                        <button class="btn btn-small btn-outline" onclick="admin.editCourse(${course.id})">Ред.</button>
                        <button class="btn btn-small" onclick="admin.deleteCourse(${course.id})">Уд.</button>
                    </td>
                </tr>
            `;
        });
        
        tableBody.innerHTML = html;
    }

    // Загрузка таблицы уроков
    loadLessonsTable() {
        const lessons = db.getLessons();
        const courses = db.getCourses();
        const tableBody = document.getElementById('lessons-table-body');
        
        if (!tableBody) return;
        
        if (lessons.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" class="empty-message">Уроки не найдены</td></tr>';
            return;
        }
        
        let html = '';
        
        lessons.forEach(lesson => {
            const course = courses.find(c => c.id === lesson.courseId);
            const courseName = course ? course.title : 'Неизвестно';
            
            html += `
                <tr>
                    <td>${lesson.id}</td>
                    <td>${lesson.title}</td>
                    <td>${courseName}</td>
                    <td>${lesson.order}</td>
                    <td>${lesson.duration} мин</td>
                    <td>
                        <button class="btn btn-small btn-outline" onclick="admin.editLesson(${lesson.id})">Ред.</button>
                        <button class="btn btn-small" onclick="admin.deleteLesson(${lesson.id})">Уд.</button>
                    </td>
                </tr>
            `;
        });
        
        tableBody.innerHTML = html;
    }

    // Загрузка таблицы назначений
    loadAssignmentsTable() {
        const assignments = db.getAssignments();
        const users = db.getUsers();
        const courses = db.getCourses();
        const tableBody = document.getElementById('assignments-table-body');
        
        if (!tableBody) return;
        
        if (assignments.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" class="empty-message">Назначения не найдены</td></tr>';
            return;
        }
        
        let html = '';
        
        assignments.forEach(assignment => {
            const user = users.find(u => u.id === assignment.userId);
            const course = courses.find(c => c.id === assignment.courseId);
            
            if (!user || !course) return;
            
            html += `
                <tr>
                    <td>${assignment.id}</td>
                    <td>${user.name}</td>
                    <td>${course.title}</td>
                    <td>${assignment.assignmentDate}</td>
                    <td>
                        <div class="progress-cell">
                            <div class="progress-bar-small">
                                <div class="progress-fill" style="width: ${assignment.progress}%"></div>
                            </div>
                            <span>${assignment.progress}%</span>
                        </div>
                    </td>
                    <td>${assignment.progress === 100 ? 'Завершен' : 'В процессе'}</td>
                    <td>
                        <button class="btn btn-small" onclick="admin.deleteAssignment(${assignment.id})">Удалить</button>
                    </td>
                </tr>
            `;
        });
        
        tableBody.innerHTML = html;
    }

    // Загрузка статистики для вкладки статистики
    loadStatsContent() {
        // Топ курсов
        const courses = db.getCourses();
        const topCoursesList = document.getElementById('top-courses-list');
        
        if (topCoursesList) {
            // Сортируем курсы по количеству студентов
            const sortedCourses = [...courses].sort((a, b) => b.studentsCount - a.studentsCount).slice(0, 5);
            
            let html = '';
            sortedCourses.forEach(course => {
                html += `<li>${course.title} (${course.studentsCount} сотрудников)</li>`;
            });
            
            if (sortedCourses.length === 0) {
                html = '<li>Нет данных</li>';
            }
            
            topCoursesList.innerHTML = html;
        }
        
        // Самые активные сотрудники
        const activeUsersList = document.getElementById('active-users-list');
        if (activeUsersList) {
            const users = db.getUsers();
            const progress = db.getProgress();
            
            // Рассчитываем активность по количеству пройденных уроков
            const userActivity = users.map(user => {
                const userProgress = progress.filter(p => p.userId === user.id && p.completed);
                return {
                    name: user.name,
                    completedLessons: userProgress.length
                };
            }).sort((a, b) => b.completedLessons - a.completedLessons).slice(0, 5);
            
            let html = '';
            userActivity.forEach(user => {
                html += `<li>${user.name} (${user.completedLessons} уроков)</li>`;
            });
            
            if (userActivity.length === 0) {
                html = '<li>Нет данных</li>';
            }
            
            activeUsersList.innerHTML = html;
        }
    }

    // Показать модальное окно добавления сотрудника
    showAddUserModal() {
        this.closeAllModals();
        document.getElementById('add-user-modal').classList.add('active');
    }

    // Показать модальное окно добавления курса
    showAddCourseModal() {
        this.closeAllModals();
        document.getElementById('add-course-modal').classList.add('active');
    }

    // Показать модальное окно добавления урока
    showAddLessonModal() {
        alert('Функциональность добавления урока будет реализована в следующей версии');
    }

    // Показать модальное окно назначения курса
    showAssignCourseModal() {
        this.closeAllModals();
        const modal = document.getElementById('assign-course-modal');
        
        // Заполняем список сотрудников
        const userSelect = document.getElementById('assign-user');
        const users = db.getUsers().filter(u => u.role === 'user');
        
        userSelect.innerHTML = '<option value="">Выберите сотрудника</option>';
        users.forEach(user => {
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = `${user.name} (${user.email})`;
            userSelect.appendChild(option);
        });
        
        // Заполняем список курсов
        const courseSelect = document.getElementById('assign-course');
        const courses = db.getCourses();
        
        courseSelect.innerHTML = '<option value="">Выберите курс</option>';
        courses.forEach(course => {
            const option = document.createElement('option');
            option.value = course.id;
            option.textContent = course.title;
            courseSelect.appendChild(option);
        });
        
        modal.classList.add('active');
    }

    // Закрыть все модальные окна
    closeAllModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.classList.remove('active');
        });
        
        // Очищаем формы
        const forms = document.querySelectorAll('.modal form');
        forms.forEach(form => {
            if (form.id !== 'assign-course-form') {
                form.reset();
            }
        });
    }

    // Обработка добавления сотрудника
    handleAddUser(e) {
        e.preventDefault();
        
        const name = document.getElementById('new-user-name').value.trim();
        const email = document.getElementById('new-user-email').value.trim();
        const password = document.getElementById('new-user-password').value.trim();
        const role = document.getElementById('new-user-role').value;
        const position = document.getElementById('new-user-position').value.trim();
        const department = document.getElementById('new-user-department').value.trim();
        
        if (!name || !email || !password) {
            alert('Пожалуйста, заполните обязательные поля');
            return;
        }
        
        // Проверяем, существует ли уже пользователь с таким email
        const existingUser = db.findUserByEmail(email);
        if (existingUser) {
            alert('Сотрудник с таким email уже существует');
            return;
        }
        
        // Добавляем пользователя
        const newUser = {
            name,
            email,
            password,
            role,
            position: position || 'Сотрудник',
            department: department || 'Не указан',
            company: 'Kerama Marazzi'
        };
        
        db.addUser(newUser);
        
        // Обновляем таблицу
        this.loadUsersTable();
        this.loadStats();
        
        // Закрываем модальное окно
        this.closeAllModals();
        
        alert('Сотрудник успешно добавлен');
    }

    // Обработка добавления курса
    handleAddCourse(e) {
        e.preventDefault();
        
        const title = document.getElementById('new-course-title').value.trim();
        const description = document.getElementById('new-course-description').value.trim();
        const fullDescription = document.getElementById('new-course-full-description').value.trim();
        const category = document.getElementById('new-course-category').value;
        const level = document.getElementById('new-course-level').value;
        const instructor = document.getElementById('new-course-instructor').value.trim();
        const duration = parseInt(document.getElementById('new-course-duration').value);
        
        if (!title || !description || !category || !level || !duration) {
            alert('Пожалуйста, заполните обязательные поля');
            return;
        }
        
        // Добавляем курс
        const newCourse = {
            title,
            description,
            fullDescription: fullDescription || description,
            category,
            level,
            instructor: instructor || 'Технический отдел Kerama Marazzi',
            duration,
            lessonsCount: 0,
            studentsCount: 0,
            image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            learningList: [
                "Основные понятия и термины",
                "Технические характеристики",
                "Области применения",
                "Особенности монтажа и эксплуатации"
            ],
            audience: "Курс предназначен для сотрудников компании Kerama Marazzi"
        };
        
        db.addCourse(newCourse);
        
        // Обновляем таблицу
        this.loadCoursesTable();
        this.loadStats();
        
        // Закрываем модальное окно
        this.closeAllModals();
        
        alert('Курс успешно добавлен');
    }

    // Обработка назначения курса
    handleAssignCourse(e) {
        e.preventDefault();
        
        const userId = parseInt(document.getElementById('assign-user').value);
        const courseId = parseInt(document.getElementById('assign-course').value);
        
        if (!userId || !courseId) {
            alert('Пожалуйста, выберите сотрудника и курс');
            return;
        }
        
        // Назначаем курс
        const assignment = db.assignCourseToUser(userId, courseId);
        
        if (!assignment) {
            alert('Не удалось назначить курс');
            return;
        }
        
        // Обновляем таблицы
        this.loadAssignmentsTable();
        this.loadStats();
        
        // Закрываем модальное окно
        this.closeAllModals();
        
        alert('Курс успешно назначен сотруднику');
    }

    // Редактирование сотрудника
    editUser(userId) {
        const user = db.findUserById(userId);
        if (!user) return;
        
        // В реальном приложении здесь было бы модальное окно редактирования
        const newName = prompt('Введите новое ФИО сотрудника:', user.name);
        if (newName && newName.trim() !== '') {
            const users = db.getUsers();
            const userIndex = users.findIndex(u => u.id === userId);
            if (userIndex !== -1) {
                users[userIndex].name = newName.trim();
                db.saveUsers(users);
                this.loadUsersTable();
                alert('Данные сотрудника обновлены');
            }
        }
    }

    // Удаление сотрудника
    deleteUser(userId) {
        if (userId === 1) {
            alert('Нельзя удалить главного администратора системы');
            return;
        }
        
        if (confirm('Вы уверены, что хотите удалить этого сотрудника?')) {
            const users = db.getUsers();
            const updatedUsers = users.filter(user => user.id !== userId);
            db.saveUsers(updatedUsers);
            
            // Удаляем назначения пользователя
            const assignments = db.getAssignments();
            const updatedAssignments = assignments.filter(a => a.userId !== userId);
            db.saveAssignments(updatedAssignments);
            
            // Удаляем прогресс пользователя
            const progress = db.getProgress();
            const updatedProgress = progress.filter(p => p.userId !== userId);
            db.saveProgress(updatedProgress);
            
            // Обновляем таблицы
            this.loadUsersTable();
            this.loadAssignmentsTable();
            this.loadStats();
            
            alert('Сотрудник успешно удален');
        }
    }

    // Редактирование курса
    editCourse(courseId) {
        const course = db.findCourseById(courseId);
        if (!course) return;
        
        const newTitle = prompt('Введите новое название курса:', course.title);
        if (newTitle && newTitle.trim() !== '') {
            const courses = db.getCourses();
            const courseIndex = courses.findIndex(c => c.id === courseId);
            if (courseIndex !== -1) {
                courses[courseIndex].title = newTitle.trim();
                db.saveCourses(courses);
                this.loadCoursesTable();
                alert('Название курса обновлено');
            }
        }
    }

    // Удаление курса
    deleteCourse(courseId) {
        if (confirm('Вы уверены, что хотите удалить этот курс?')) {
            const courses = db.getCourses();
            const updatedCourses = courses.filter(course => course.id !== courseId);
            db.saveCourses(updatedCourses);
            
            // Удаляем уроки курса
            const lessons = db.getLessons();
            const updatedLessons = lessons.filter(lesson => lesson.courseId !== courseId);
            db.saveLessons(updatedLessons);
            
            // Удаляем назначения курса
            const assignments = db.getAssignments();
            const updatedAssignments = assignments.filter(assignment => assignment.courseId !== courseId);
            db.saveAssignments(updatedAssignments);
            
            // Удаляем прогресс по курсу
            const progress = db.getProgress();
            const updatedProgress = progress.filter(p => p.courseId !== courseId);
            db.saveProgress(updatedProgress);
            
            // Обновляем таблицы
            this.loadCoursesTable();
            this.loadLessonsTable();
            this.loadAssignmentsTable();
            this.loadStats();
            
            alert('Курс успешно удален');
        }
    }

    // Редактирование урока
    editLesson(lessonId) {
        const lessons = db.getLessons();
        const lesson = lessons.find(l => l.id === lessonId);
        if (!lesson) return;
        
        const newTitle = prompt('Введите новое название урока:', lesson.title);
        if (newTitle && newTitle.trim() !== '') {
            const lessonIndex = lessons.findIndex(l => l.id === lessonId);
            if (lessonIndex !== -1) {
                lessons[lessonIndex].title = newTitle.trim();
                db.saveLessons(lessons);
                this.loadLessonsTable();
                alert('Название урока обновлено');
            }
        }
    }

    // Удаление урока
    deleteLesson(lessonId) {
        if (confirm('Вы уверены, что хотите удалить этот урок?')) {
            const lessons = db.getLessons();
            const updatedLessons = lessons.filter(lesson => lesson.id !== lessonId);
            db.saveLessons(updatedLessons);
            
            // Удаляем прогресс по уроку
            const progress = db.getProgress();
            const updatedProgress = progress.filter(p => p.lessonId !== lessonId);
            db.saveProgress(updatedProgress);
            
            // Обновляем таблицу
            this.loadLessonsTable();
            
            alert('Урок успешно удален');
        }
    }

    // Удаление назначения
    deleteAssignment(assignmentId) {
        if (confirm('Вы уверены, что хотите удалить это назначение?')) {
            const assignments = db.getAssignments();
            const updatedAssignments = assignments.filter(assignment => assignment.id !== assignmentId);
            db.saveAssignments(updatedAssignments);
            
            // Обновляем таблицу
            this.loadAssignmentsTable();
            
            alert('Назначение успешно удалено');
        }
    }
}

// Создаем глобальный экземпляр AdminPanel
const admin = new AdminPanel();