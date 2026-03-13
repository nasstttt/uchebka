// Имитация базы данных для Kerama Marazzi
const Database = {
    // Инициализация базы данных
    init: function() {
        if (!localStorage.getItem('databaseInitialized')) {
            this.initDatabase();
        }

        // Если каких-то коллекций нет — создаем пустые массивы,
        // чтобы избежать ошибок при чтении
        const defaults = {
            users: [],
            courses: [],
            lessons: [],
            assignments: [],
            progress: []
        };

        Object.entries(defaults).forEach(([key, value]) => {
            if (!localStorage.getItem(key)) {
                localStorage.setItem(key, JSON.stringify(value));
            }
        });
    },
    
    // Инициализация с тестовыми данными
    initDatabase: function() {
        // Таблица пользователей
        const users = [
            {
                id: 1,
                name: "Администратор Kerama Marazzi",
                email: "admin@kerama-marazzi.ru",
                password: "admin123",
                role: "admin",
                registrationDate: "2023-01-01",
                phone: "+7 (495) 000-00-01",
                position: "Администратор системы обучения",
                company: "Kerama Marazzi",
                department: "Отдел обучения"
            },
            {
                id: 2,
                name: "Иванов Алексей Петрович",
                email: "sales@kerama-marazzi.ru",
                password: "sales123",
                role: "user",
                registrationDate: "2023-02-15",
                phone: "+7 (495) 123-45-67",
                position: "Менеджер по продажам",
                company: "Kerama Marazzi",
                department: "Отдел продаж"
            },
            {
                id: 3,
                name: "Смирнова Мария Ивановна",
                email: "consultant@kerama-marazzi.ru",
                password: "consult123",
                role: "user",
                registrationDate: "2023-03-10",
                phone: "+7 (495) 234-56-78",
                position: "Консультант по продукции",
                company: "Kerama Marazzi",
                department: "Отдел консультаций"
            },
            {
                id: 4,
                name: "Петров Дмитрий Сергеевич",
                email: "warehouse@kerama-marazzi.ru",
                password: "warehouse123",
                role: "user",
                registrationDate: "2023-04-20",
                phone: "+7 (495) 345-67-89",
                position: "Специалист склада",
                company: "Kerama Marazzi",
                department: "Складской отдел"
            }
        ];
        
        // Таблица курсов
        const courses = [
            {
                id: 1,
                title: "Основы керамической плитки",
                description: "Введение в производство и классификацию керамической плитки",
                category: "plita",
                level: "beginner",
                duration: 8,
                lessonsCount: 10,
                studentsCount: 120
            },
            {
                id: 2,
                title: "Керамогранит: свойства и применение",
                description: "Подробное изучение керамического гранита",
                category: "keramogranit",
                level: "intermediate",
                duration: 10,
                lessonsCount: 12,
                studentsCount: 85
            }
        ];
        
        // Таблица уроков
        const lessons = [];
        for (let i = 1; i <= 10; i++) {
            lessons.push({
                id: i,
                courseId: 1,
                order: i,
                title: `Урок ${i}: Основы плитки`,
                duration: 10,
                content: `Контент урока ${i} по теме "Основы керамической плитки".`
            });
        }

        for (let i = 1; i <= 12; i++) {
            lessons.push({
                id: 100 + i,
                courseId: 2,
                order: i,
                title: `Урок ${i}: Керамогранит`,
                duration: 12,
                content: `Контент урока ${i} по теме "Керамогранит".`
            });
        }

        // Таблица назначений
        const assignments = [
            {
                id: 1,
                userId: 2,
                courseId: 1,
                assignmentDate: '2024-01-10',
                progress: 40
            },
            {
                id: 2,
                userId: 3,
                courseId: 2,
                assignmentDate: '2024-02-05',
                progress: 0
            }
        ];

        // Таблица прогресса уроков
        const progress = [
            {
                id: 1,
                userId: 2,
                courseId: 1,
                lessonId: 1,
                completed: true,
                score: 85,
                completionDate: '2024-01-11'
            },
            {
                id: 2,
                userId: 2,
                courseId: 1,
                lessonId: 2,
                completed: true,
                score: 90,
                completionDate: '2024-01-12'
            },
            {
                id: 3,
                userId: 2,
                courseId: 1,
                lessonId: 3,
                completed: true,
                score: 88,
                completionDate: '2024-01-13'
            }
        ];

        // Сохраняем данные
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('courses', JSON.stringify(courses));
        localStorage.setItem('lessons', JSON.stringify(lessons));
        localStorage.setItem('assignments', JSON.stringify(assignments));
        localStorage.setItem('progress', JSON.stringify(progress));
        localStorage.setItem('databaseInitialized', 'true');
    },
    
    // Получение пользователей
    getUsers: function() {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    },
    
    // Поиск пользователя по email
    findUserByEmail: function(email) {
        const users = this.getUsers();
        return users.find(user => user.email === email);
    },
    
    // Поиск пользователя по ID
    findUserById: function(id) {
        const users = this.getUsers();
        return users.find(user => user.id === id);
    },
    
    // Получение курсов
    getCourses: function() {
        const courses = localStorage.getItem('courses');
        return courses ? JSON.parse(courses) : [];
    },
    
    // Добавление нового пользователя
    addUser: function(user) {
        const users = this.getUsers();
        const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
        
        const newUser = {
            ...user,
            id: newId,
            registrationDate: new Date().toISOString().split('T')[0]
        };
        
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        return newUser;
    },

    saveUsers: function(users) {
        localStorage.setItem('users', JSON.stringify(users));
    },

    // Курсы
    getCourses: function() {
        const courses = localStorage.getItem('courses');
        return courses ? JSON.parse(courses) : [];
    },

    findCourseById: function(id) {
        const courses = this.getCourses();
        return courses.find(c => c.id === id);
    },

    saveCourses: function(courses) {
        localStorage.setItem('courses', JSON.stringify(courses));
    },

    // Уроки
    getLessons: function() {
        const lessons = localStorage.getItem('lessons');
        return lessons ? JSON.parse(lessons) : [];
    },

    getLessonsByCourseId: function(courseId) {
        return this.getLessons().filter(lesson => lesson.courseId === courseId);
    },

    saveLessons: function(lessons) {
        localStorage.setItem('lessons', JSON.stringify(lessons));
    },

    // Назначения
    getAssignments: function() {
        const assignments = localStorage.getItem('assignments');
        return assignments ? JSON.parse(assignments) : [];
    },

    getAssignmentsByUserId: function(userId) {
        return this.getAssignments().filter(a => a.userId === userId);
    },

    saveAssignments: function(assignments) {
        localStorage.setItem('assignments', JSON.stringify(assignments));
    },

    assignCourseToUser: function(userId, courseId) {
        const assignments = this.getAssignments();
        const exists = assignments.some(a => a.userId === userId && a.courseId === courseId);
        if (exists) return;

        const newId = assignments.length > 0 ? Math.max(...assignments.map(a => a.id)) + 1 : 1;
        const newAssignment = {
            id: newId,
            userId,
            courseId,
            assignmentDate: new Date().toISOString().split('T')[0],
            progress: 0
        };

        assignments.push(newAssignment);
        this.saveAssignments(assignments);
        this._updateCourseStudentCount(courseId);
        return newAssignment;
    },

    _updateCourseStudentCount: function(courseId) {
        const courses = this.getCourses();
        const course = courses.find(c => c.id === courseId);
        if (!course) return;

        const assignments = this.getAssignments().filter(a => a.courseId === courseId);
        course.studentsCount = assignments.length;
        this.saveCourses(courses);
    },

    // Прогресс
    getProgress: function() {
        const progress = localStorage.getItem('progress');
        return progress ? JSON.parse(progress) : [];
    },

    saveProgress: function(progress) {
        localStorage.setItem('progress', JSON.stringify(progress));
    },

    getProgressByUserAndLesson: function(userId, lessonId) {
        const progress = this.getProgress();
        return progress.find(p => p.userId === userId && p.lessonId === lessonId) || null;
    },

    getProgressByUserAndCourse: function(userId, courseId) {
        return this.getProgress().filter(p => p.userId === userId && p.courseId === courseId);
    },

    updateLessonProgress: function(userId, lessonId, courseId, completed, score = 0) {
        const progress = this.getProgress();
        const existing = progress.find(p => p.userId === userId && p.lessonId === lessonId);
        const completionDate = new Date().toISOString().split('T')[0];

        if (existing) {
            existing.completed = completed;
            existing.score = score;
            existing.completionDate = completionDate;
        } else {
            const newId = progress.length > 0 ? Math.max(...progress.map(p => p.id)) + 1 : 1;
            progress.push({
                id: newId,
                userId,
                courseId,
                lessonId,
                completed,
                score,
                completionDate
            });
        }

        this.saveProgress(progress);

        // Пересчитываем прогресс курса для пользователя
        const lessons = this.getLessonsByCourseId(courseId);
        const userProgress = this.getProgressByUserAndCourse(userId, courseId);
        const completedLessons = userProgress.filter(p => p.completed).length;
        const percent = lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0;

        const assignments = this.getAssignments();
        const assignment = assignments.find(a => a.userId === userId && a.courseId === courseId);
        if (assignment) {
            assignment.progress = percent;
            this.saveAssignments(assignments);
        }

        return percent;
    },

    // Утилиты
    getCategoryName: function(key) {
        const mapping = {
            plita: 'Керамическая плитка',
            keramogranit: 'Керамогранит',
            santehnika: 'Сантехника',
            decor: 'Мозаика и декор',
            montazh: 'Технологии укладки',
            commercial: 'Коммерческие помещения'
        };
        return mapping[key] || 'Другое';
    },

    getLevelName: function(key) {
        const mapping = {
            beginner: 'Начальный',
            intermediate: 'Средний',
            advanced: 'Продвинутый'
        };
        return mapping[key] || 'Неизвестно';
    }
};

// Инициализируем базу данных при загрузке
Database.init();

// Делаем глобально доступной
window.db = Database;