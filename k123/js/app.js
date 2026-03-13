// Основной модуль приложения для Kerama Marazzi

class App {
    constructor() {
        this.init();
    }

    // Инициализация приложения
    init() {
        // Настраиваем навигацию в зависимости от авторизации
        this.setupNavigation();
        
        // Настраиваем мобильное меню
        this.setupMobileMenu();
        
        // Настраиваем защищенные маршруты
        this.protectRoutes();
        
        // Инициализация на страницах
        this.initPageSpecific();
    }

    // Настройка навигации
    setupNavigation() {
        const currentUser = auth.getCurrentUser();
        
        // Элементы навигации
        const loginLink = document.getElementById('login-link');
        const registerLink = document.getElementById('register-link');
        const dashboardLink = document.getElementById('dashboard-link');
        const profileLink = document.getElementById('profile-link');
        const adminLink = document.getElementById('admin-link');
        const logoutLink = document.getElementById('logout-link');
        const userNameElement = document.getElementById('user-name');
        
        // Обновляем отображение элементов навигации
        if (currentUser) {
            // Пользователь авторизован
            if (loginLink) loginLink.style.display = 'none';
            if (registerLink) registerLink.style.display = 'none';
            if (dashboardLink) dashboardLink.style.display = 'inline-block';
            if (profileLink) profileLink.style.display = 'inline-block';
            if (logoutLink) logoutLink.style.display = 'inline-block';
            
            // Показываем имя пользователя
            if (userNameElement) {
                userNameElement.textContent = currentUser.name;
            }
            
            // Показываем ссылку на админ-панель для администраторов
            if (auth.isAdmin() && adminLink) {
                adminLink.style.display = 'inline-block';
            }

            // Привязываем выход из системы (работает на всех страницах)
            if (logoutLink && !logoutLink.dataset.logoutAttached) {
                logoutLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    auth.logout();
                });
                logoutLink.dataset.logoutAttached = 'true';
            }
        } else {
            // Пользователь не авторизован
            if (loginLink) loginLink.style.display = 'inline-block';
            if (registerLink) registerLink.style.display = 'inline-block';
            if (dashboardLink) dashboardLink.style.display = 'none';
            if (profileLink) profileLink.style.display = 'none';
            if (adminLink) adminLink.style.display = 'none';
            if (logoutLink) logoutLink.style.display = 'none';
        }
    }

    // Настройка мобильного меню
    setupMobileMenu() {
        const menuToggle = document.querySelector('.menu-toggle');
        const nav = document.querySelector('.nav');
        
        if (menuToggle && nav) {
            menuToggle.addEventListener('click', () => {
                nav.classList.toggle('active');
            });
            
            // Закрываем меню при клике на ссылку
            const navLinks = nav.querySelectorAll('a');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    nav.classList.remove('active');
                });
            });
            
            // Закрываем меню при клике вне его
            document.addEventListener('click', (e) => {
                if (!nav.contains(e.target) && !menuToggle.contains(e.target)) {
                    nav.classList.remove('active');
                }
            });
        }
    }

    // Защита маршрутов
    protectRoutes() {
        const currentPath = window.location.pathname;
        const protectedRoutes = ['dashboard.html', 'admin.html', 'profile.html'];
        
        // Проверяем, защищен ли текущий маршрут
        const isProtectedRoute = protectedRoutes.some(route => currentPath.includes(route));
        
        if (isProtectedRoute && !auth.isAuthenticated()) {
            // Перенаправляем на страницу входа
            window.location.href = 'login.html';
            return;
        }
        
        // Проверяем доступ к админ-панели
        if (currentPath.includes('admin.html') && !auth.isAdmin()) {
            // Перенаправляем на личный кабинет
            window.location.href = 'dashboard.html';
            return;
        }
    }

    // Инициализация специфичная для страниц
    initPageSpecific() {
        const currentPath = window.location.pathname;
        
        if (currentPath.includes('dashboard.html')) {
            this.initDashboard();
        } else if (currentPath.includes('courses.html')) {
            this.initCoursesPage();
        } else if (currentPath.includes('course-detail.html')) {
            this.initCourseDetailPage();
        } else if (currentPath.includes('admin.html')) {
            this.initAdminPage();
        }
    }

    // Инициализация личного кабинета
    initDashboard() {
        const currentUser = auth.getCurrentUser();
        if (!currentUser) return;
        
        // Заполняем информацию о профиле
        document.getElementById('profile-name').textContent = currentUser.name;
        document.getElementById('profile-email').textContent = currentUser.email;
        document.getElementById('profile-role').textContent = currentUser.role === 'admin' ? 'Администратор' : 'Сотрудник';
        document.getElementById('profile-reg-date').textContent = currentUser.registrationDate || 'Не указана';
        
        // Дополнительная информация для Kerama Marazzi
        const profileDetails = document.querySelector('.profile-details');
        if (profileDetails && currentUser.position) {
            const positionElement = document.createElement('p');
            positionElement.innerHTML = `<i class="fas fa-briefcase"></i> ${currentUser.position}`;
            profileDetails.appendChild(positionElement);
        }
        
        if (profileDetails && currentUser.department) {
            const departmentElement = document.createElement('p');
            departmentElement.innerHTML = `<i class="fas fa-building"></i> ${currentUser.department}`;
            profileDetails.appendChild(departmentElement);
        }
        
        // Получаем назначенные курсы пользователя
        const assignments = db.getAssignmentsByUserId(currentUser.id);
        const courses = db.getCourses();
        const progress = db.getProgress();
        
        // Рассчитываем статистику
        let completedCourses = 0;
        let inProgressCourses = 0;
        let completedLessons = 0;
        let totalScore = 0;
        let scoredLessons = 0;
        
        assignments.forEach(assignment => {
            if (assignment.progress === 100) {
                completedCourses++;
            } else if (assignment.progress > 0) {
                inProgressCourses++;
            }
            
            // Подсчитываем пройденные уроки
            const courseProgress = progress.filter(p => p.userId === currentUser.id && p.courseId === assignment.courseId && p.completed);
            completedLessons += courseProgress.length;
            
            // Подсчитываем средний балл
            courseProgress.forEach(p => {
                if (p.score) {
                    totalScore += p.score;
                    scoredLessons++;
                }
            });
        });
        
        // Обновляем статистику
        document.getElementById('completed-courses').textContent = completedCourses;
        document.getElementById('in-progress-courses').textContent = inProgressCourses;
        document.getElementById('completed-lessons').textContent = completedLessons;
        
        const avgScore = scoredLessons > 0 ? Math.round(totalScore / scoredLessons) : 0;
        document.getElementById('avg-score').textContent = `${avgScore}%`;
        
        // Рассчитываем общий прогресс
        const totalAssignments = assignments.length;
        const totalProgress = totalAssignments > 0 
            ? Math.round(assignments.reduce((sum, a) => sum + a.progress, 0) / totalAssignments) 
            : 0;
        
        document.getElementById('overall-progress').style.width = `${totalProgress}%`;
        document.getElementById('progress-percent').textContent = `${totalProgress}%`;
        
        // Отображаем курсы пользователя
        const coursesList = document.getElementById('user-courses-list');
        if (coursesList) {
            if (assignments.length === 0) {
                coursesList.innerHTML = '<p class="empty-message">У вас пока нет назначенных курсов. Обратитесь к администратору.</p>';
            } else {
                let html = '';
                
                assignments.forEach(assignment => {
                    const course = courses.find(c => c.id === assignment.courseId);
                    if (!course) return;
                    
                    html += `
                        <div class="course-item">
                            <div class="course-item-header">
                                <h4>${course.title}</h4>
                                <span class="progress-badge">${assignment.progress}%</span>
                            </div>
                            <div class="course-progress">
                                <div class="course-progress-bar">
                                    <div class="course-progress-fill" style="width: ${assignment.progress}%"></div>
                                </div>
                            </div>
                            <div class="course-item-meta">
                                <span class="km-course-category">${db.getCategoryName(course.category)}</span>
                                <span class="km-course-level ${course.level}">${db.getLevelName(course.level)}</span>
                            </div>
                            <div class="course-item-actions">
                                <a href="course-detail.html?id=${course.id}" class="btn btn-small">${assignment.progress > 0 ? 'Продолжить' : 'Начать'}</a>
                            </div>
                        </div>
                    `;
                });
                
                coursesList.innerHTML = html;
            }
        }
        
        // Отображаем последние пройденные уроки
        const recentLessonsList = document.getElementById('recent-lessons-list');
        if (recentLessonsList) {
            const userProgress = progress.filter(p => p.userId === currentUser.id && p.completed)
                .sort((a, b) => new Date(b.completionDate) - new Date(a.completionDate))
                .slice(0, 5);
            
            if (userProgress.length === 0) {
                recentLessonsList.innerHTML = '<p class="empty-message">Вы еще не прошли ни одного урока</p>';
            } else {
                let html = '';
                
                userProgress.forEach(p => {
                    const lesson = db.getLessons().find(l => l.id === p.lessonId);
                    const course = courses.find(c => c.id === p.courseId);
                    
                    if (lesson && course) {
                        html += `
                            <div class="recent-lesson-item">
                                <div class="recent-lesson-title">${lesson.title}</div>
                                <div class="recent-lesson-info">
                                    <span>${course.title}</span>
                                    <span class="lesson-score">${p.score ? `${p.score}%` : 'Пройдено'}</span>
                                </div>
                            </div>
                        `;
                    }
                });
                
                recentLessonsList.innerHTML = html;
            }
        }
    }

    // Инициализация страницы курсов
    initCoursesPage() {
        // Загружаем и отображаем курсы
        this.loadCourses();
        
        // Настраиваем поиск
        const searchInput = document.getElementById('course-search');
        const searchBtn = document.getElementById('search-btn');
        
        if (searchInput && searchBtn) {
            const performSearch = () => {
                const searchTerm = searchInput.value.toLowerCase();
                this.loadCourses(searchTerm);
            };
            
            searchBtn.addEventListener('click', performSearch);
            searchInput.addEventListener('keyup', (e) => {
                if (e.key === 'Enter') {
                    performSearch();
                }
            });
        }
        
        // Настраиваем фильтрацию по категориям
        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => {
                const category = categoryFilter.value;
                this.loadCourses('', category);
            });
        }
        
        // Настраиваем фильтрацию по уровню
        const levelFilter = document.getElementById('level-filter');
        if (levelFilter) {
            levelFilter.addEventListener('change', () => {
                const level = levelFilter.value;
                this.loadCourses('', '', level);
            });
        }
        
        // Настраиваем клики по категориям
        const categoryCards = document.querySelectorAll('.category-card');
        categoryCards.forEach(card => {
            card.addEventListener('click', () => {
                const category = card.getAttribute('data-category');
                if (categoryFilter) {
                    categoryFilter.value = category;
                }
                this.loadCourses('', category);
            });
        });
    }

    // Загрузка курсов с фильтрацией
    loadCourses(searchTerm = '', category = 'all', level = 'all') {
        const courses = db.getCourses();
        const currentUser = auth.getCurrentUser();
        const assignments = currentUser ? db.getAssignmentsByUserId(currentUser.id) : [];
        
        let filteredCourses = courses;
        
        // Фильтрация по поисковому запросу
        if (searchTerm) {
            filteredCourses = filteredCourses.filter(course => 
                course.title.toLowerCase().includes(searchTerm) || 
                course.description.toLowerCase().includes(searchTerm)
            );
        }
        
        // Фильтрация по категории
        if (category !== 'all') {
            filteredCourses = filteredCourses.filter(course => course.category === category);
        }
        
        // Фильтрация по уровню
        if (level !== 'all') {
            filteredCourses = filteredCourses.filter(course => course.level === level);
        }
        
        // Отображение курсов
        const coursesContainer = document.getElementById('courses-container');
        if (!coursesContainer) return;
        
        if (filteredCourses.length === 0) {
            coursesContainer.innerHTML = '<div class="empty-message">Курсы не найдены</div>';
            return;
        }
        
        let html = '';
        
        filteredCourses.forEach(course => {
            // Проверяем, назначен ли курс текущему пользователю
            const userAssignment = assignments.find(a => a.courseId === course.id);
            const progress = userAssignment ? userAssignment.progress : 0;
            const isEnrolled = progress > 0;
            
            html += `
                <div class="course-card">
                    <div class="course-image">
                        <div class="product-image">
                            <i class="fas ${this.getCategoryIcon(course.category)}"></i>
                        </div>
                    </div>
                    <div class="course-content">
                        <div class="course-header">
                            <div class="km-course-category">${db.getCategoryName(course.category)}</div>
                            <div class="km-course-level ${course.level}">${db.getLevelName(course.level)}</div>
                        </div>
                        <h3>${course.title}</h3>
                        <p class="course-description">${course.description}</p>
                        <div class="course-meta">
                            <div><i class="fas fa-clock"></i> ${course.duration} ч.</div>
                            <div><i class="fas fa-layer-group"></i> ${course.lessonsCount} уроков</div>
                            <div><i class="fas fa-users"></i> ${course.studentsCount}</div>
                        </div>
                        ${progress > 0 ? `
                            <div class="course-progress">
                                <div class="course-progress-text">
                                    <span>Ваш прогресс</span>
                                    <span>${progress}%</span>
                                </div>
                                <div class="course-progress-bar">
                                    <div class="course-progress-fill" style="width: ${progress}%"></div>
                                </div>
                            </div>
                        ` : ''}
                        <div class="course-actions">
                            <a href="course-detail.html?id=${course.id}" class="btn ${isEnrolled ? 'btn-secondary' : 'btn-primary'}">
                                ${isEnrolled ? (progress === 100 ? 'Повторить' : 'Продолжить') : 'Подробнее'}
                            </a>
                        </div>
                    </div>
                </div>
            `;
        });
        
        coursesContainer.innerHTML = html;
    }

    // Получение иконки для категории
    getCategoryIcon(category) {
        const icons = {
            plita: 'fa-square',
            keramogranit: 'fa-gem',
            santehnika: 'fa-bath',
            decor: 'fa-puzzle-piece',
            montazh: 'fa-tools',
            commercial: 'fa-building'
        };
        
        return icons[category] || 'fa-book';
    }

    // Инициализация страницы деталей курса
    initCourseDetailPage() {
        // Загружаем детали курса
        const urlParams = new URLSearchParams(window.location.search);
        const courseId = parseInt(urlParams.get('id'));
        
        if (courseId) {
            this.loadCourseDetail(courseId);
        }
    }

    // Загрузка деталей курса
    loadCourseDetail(courseId) {
        const course = db.findCourseById(courseId);
        if (!course) {
            window.location.href = 'courses.html';
            return;
        }
        
        // Заполняем информацию о курсе
        document.getElementById('course-title').textContent = course.title;
        document.getElementById('course-description').textContent = course.description;
        document.getElementById('course-full-description').textContent = course.fullDescription;
        document.getElementById('course-category').textContent = db.getCategoryName(course.category);
        document.getElementById('course-level').textContent = db.getLevelName(course.level);
        document.getElementById('course-level').className = `km-course-level ${course.level}`;
        document.getElementById('course-instructor').textContent = course.instructor;
        document.getElementById('course-duration').textContent = `${course.duration} часов`;
        document.getElementById('course-lessons-count').textContent = `${course.lessonsCount} уроков`;
        document.getElementById('course-students-count').textContent = `${course.studentsCount} сотрудников`;
        document.getElementById('course-image').innerHTML = `<i class="fas ${this.getCategoryIcon(course.category)} fa-4x"></i>`;
        document.getElementById('course-audience').textContent = course.audience;
        
        // Заполняем список "Что вы узнаете"
        const learningList = document.getElementById('course-learning-list');
        if (learningList && course.learningList) {
            learningList.innerHTML = '';
            course.learningList.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                learningList.appendChild(li);
            });
        }
        
        // Получаем уроки курса
        const lessons = db.getLessonsByCourseId(courseId);
        const currentUser = auth.getCurrentUser();
        
        // Отображаем уроки в сайдбаре
        const lessonsList = document.getElementById('lessons-list');
        if (lessonsList) {
            let html = '';
            
            lessons.forEach(lesson => {
                // Проверяем, пройден ли урок
                const progress = currentUser ? db.getProgressByUserAndLesson(currentUser.id, lesson.id) : null;
                const isCompleted = progress && progress.completed;
                
                html += `
                    <a href="#" class="lesson-item ${isCompleted ? 'completed' : ''}" data-lesson-id="${lesson.id}">
                        <div class="lesson-title">${lesson.order}. ${lesson.title}</div>
                        <div class="lesson-status">${isCompleted ? '<i class="fas fa-check-circle"></i> Пройден' : `${lesson.duration} мин`}</div>
                    </a>
                `;
            });
            
            lessonsList.innerHTML = html;
            
            // Добавляем обработчики кликов на уроки
            const lessonItems = lessonsList.querySelectorAll('.lesson-item');
            lessonItems.forEach(item => {
                item.addEventListener('click', (e) => {
                    e.preventDefault();
                    const lessonId = parseInt(item.getAttribute('data-lesson-id'));
                    this.showLessonDetail(lessonId, courseId);
                });
            });
        }
        
        // Проверяем, назначен ли курс пользователю
        let isEnrolled = false;
        let userProgress = 0;
        
        if (currentUser) {
            const assignment = db.getAssignmentsByUserId(currentUser.id).find(a => a.courseId === courseId);
            if (assignment) {
                isEnrolled = true;
                userProgress = assignment.progress;
            }
        }
        
        // Настраиваем кнопки в зависимости от статуса
        const enrollBtn = document.getElementById('enroll-btn');
        const continueBtn = document.getElementById('continue-btn');
        
        if (isEnrolled) {
            if (enrollBtn) enrollBtn.style.display = 'none';
            if (continueBtn) continueBtn.style.display = 'inline-block';
            
            // Обновляем прогресс
            document.getElementById('course-progress-bar').style.width = `${userProgress}%`;
            document.getElementById('course-progress-percent').textContent = `${userProgress}%`;
            
            // Настраиваем кнопку "Продолжить"
            if (continueBtn) {
                continueBtn.addEventListener('click', () => {
                    // Перенаправляем на первый незавершенный урок
                    if (currentUser) {
                        const userProgress = db.getProgressByUserAndCourse(currentUser.id, courseId);
                        const firstUncompletedLesson = lessons.find(lesson => {
                            const progress = userProgress.find(p => p.lessonId === lesson.id);
                            return !progress || !progress.completed;
                        });
                        
                        if (firstUncompletedLesson) {
                            this.showLessonDetail(firstUncompletedLesson.id, courseId);
                        } else {
                            // Все уроки завершены
                            this.showLessonDetail(lessons[0].id, courseId);
                        }
                    }
                });
            }
        } else {
            if (enrollBtn) enrollBtn.style.display = 'inline-block';
            if (continueBtn) continueBtn.style.display = 'none';
            
            // Назначаем обработчик для кнопки "Начать курс"
            if (enrollBtn) {
                enrollBtn.addEventListener('click', () => {
                    if (!currentUser) {
                        window.location.href = 'login.html';
                        return;
                    }
                    
                    // Назначаем курс пользователю
                    db.assignCourseToUser(currentUser.id, courseId);
                    
                    // Обновляем интерфейс
                    enrollBtn.style.display = 'none';
                    continueBtn.style.display = 'inline-block';
                    
                    // Обновляем прогресс
                    document.getElementById('course-progress-bar').style.width = '0%';
                    document.getElementById('course-progress-percent').textContent = '0%';
                    
                    // Показываем сообщение об успехе
                    alert('Курс успешно назначен! Теперь вы можете приступить к изучению.');
                    
                    // Показываем первый урок
                    if (lessons.length > 0) {
                        this.showLessonDetail(lessons[0].id, courseId);
                    }
                });
            }
        }
        
        // Показываем первый урок по умолчанию
        if (lessons.length > 0) {
            this.showLessonDetail(lessons[0].id, courseId);
        }
    }

    // Показ деталей урока
    showLessonDetail(lessonId, courseId) {
        const lesson = db.getLessons().find(l => l.id === lessonId);
        if (!lesson) return;
        
        // Обновляем активный урок в сайдбаре
        const lessonItems = document.querySelectorAll('.lesson-item');
        lessonItems.forEach(item => {
            item.classList.remove('active');
            if (parseInt(item.getAttribute('data-lesson-id')) === lessonId) {
                item.classList.add('active');
            }
        });
        
        // Проверяем, пройден ли урок
        const currentUser = auth.getCurrentUser();
        const progress = currentUser ? db.getProgressByUserAndLesson(currentUser.id, lessonId) : null;
        const isCompleted = progress && progress.completed;
        
        // Отображаем содержимое урока
        const lessonsContainer = document.getElementById('lessons-container');
        if (lessonsContainer) {
            // Генерация тестовых вопросов в зависимости от темы урока
            let testQuestions = '';
            
            if (lessonId <= 5) {
                // Вопросы по основам плитки
                testQuestions = `
                    <div class="test-question">
                        <p>1. Какое сырье является основным для производства керамической плитки?</p>
                        <div class="test-options">
                            <label><input type="radio" name="q1" value="a"> Песок</label>
                            <label><input type="radio" name="q1" value="b"> Глина</label>
                            <label><input type="radio" name="q1" value="c"> Цемент</label>
                        </div>
                    </div>
                    
                    <div class="test-question">
                        <p>2. Какой этап производства следует после формования плитки?</p>
                        <div class="test-options">
                            <label><input type="radio" name="q2" value="a"> Обжиг</label>
                            <label><input type="radio" name="q2" value="b"> Сушка</label>
                            <label><input type="radio" name="q2" value="c"> Глазурование</label>
                        </div>
                    </div>
                    
                    <div class="test-question">
                        <p>3. Что означает маркировка PEI на плитке?</p>
                        <div class="test-options">
                            <label><input type="radio" name="q3" value="a"> Влагостойкость</label>
                            <label><input type="radio" name="q3" value="b"> Износостойкость</label>
                            <label><input type="radio" name="q3" value="c"> Морозостойкость</label>
                        </div>
                    </div>
                `;
            } else if (lessonId <= 10) {
                // Вопросы по керамограниту
                testQuestions = `
                    <div class="test-question">
                        <p>1. Чем керамогранит отличается от керамической плитки?</p>
                        <div class="test-options">
                            <label><input type="radio" name="q1" value="a"> Более низким водопоглощением</label>
                            <label><input type="radio" name="q1" value="b"> Меньшей прочностью</label>
                            <label><input type="radio" name="q1" value="c"> Отсутствием глазури</label>
                        </div>
                    </div>
                    
                    <div class="test-question">
                        <p>2. Какое водопоглощение у керамогранита?</p>
                        <div class="test-options">
                            <label><input type="radio" name="q2" value="a"> Менее 0.5%</label>
                            <label><input type="radio" name="q2" value="b"> 3-6%</label>
                            <label><input type="radio" name="q2" value="c"> Более 10%</label>
                        </div>
                    </div>
                    
                    <div class="test-question">
                        <p>3. Где можно применять керамогранит Kerama Marazzi?</p>
                        <div class="test-options">
                            <label><input type="radio" name="q3" value="a"> Только внутри помещений</label>
                            <label><input type="radio" name="q3" value="b"> Только на полу</label>
                            <label><input type="radio" name="q3" value="c"> Внутри и снаружи помещений</label>
                        </div>
                    </div>
                `;
            } else {
                // Общие вопросы
                testQuestions = `
                    <div class="test-question">
                        <p>1. Какой материал используется для производства санфаянса?</p>
                        <div class="test-options">
                            <label><input type="radio" name="q1" value="a"> Белая глина с добавлением полевого шпата</label>
                            <label><input type="radio" name="q1" value="b"> Обычная красная глина</label>
                            <label><input type="radio" name="q1" value="c"> Пластик</label>
                        </div>
                    </div>
                    
                    <div class="test-question">
                        <p>2. Как правильно ухаживать за керамической плиткой?</p>
                        <div class="test-options">
                            <label><input type="radio" name="q2" value="a"> Использовать абразивные средства</label>
                            <label><input type="radio" name="q2" value="b"> Использовать кислотные средства</label>
                            <label><input type="radio" name="q2" value="c"> Использовать нейтральные pH средства</label>
                        </div>
                    </div>
                    
                    <div class="test-question">
                        <p>3. Какая минимальная толщина слоя плиточного клея?</p>
                        <div class="test-options">
                            <label><input type="radio" name="q3" value="a"> 1-2 мм</label>
                            <label><input type="radio" name="q3" value="b"> 3-5 мм</label>
                            <label><input type="radio" name="q3" value="c"> 10-15 мм</label>
                        </div>
                    </div>
                `;
            }
            
            lessonsContainer.innerHTML = `
                <div class="lesson-detail">
                    <div class="lesson-header">
                        <h3>${lesson.order}. ${lesson.title}</h3>
                        <div class="lesson-meta">
                            <span><i class="fas fa-clock"></i> ${lesson.duration} минут</span>
                            ${isCompleted ? `<span class="completed-badge"><i class="fas fa-check-circle"></i> Пройден</span>` : ''}
                        </div>
                    </div>
                    <div class="lesson-content">
                        <p>${lesson.content}</p>
                        
                        <div class="lesson-test">
                            <h4>Проверка знаний</h4>
                            <p>Пройдите тест, чтобы закрепить материал и отметить урок как пройденный.</p>
                            
                            <div class="test-questions">
                                ${testQuestions}
                            </div>
                            
                            ${!isCompleted ? `
                                <button class="btn btn-primary" id="complete-lesson-btn">Завершить урок</button>
                            ` : `
                                <div class="test-result">
                                    <p><i class="fas fa-check-circle"></i> Вы уже прошли этот урок. Ваша оценка: ${progress.score}%</p>
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            `;
            
            // Назначаем обработчик для кнопки завершения урока
            const completeBtn = document.getElementById('complete-lesson-btn');
            if (completeBtn) {
                completeBtn.addEventListener('click', () => {
                    if (!currentUser) {
                        window.location.href = 'login.html';
                        return;
                    }
                    
                    // Проверяем ответы на тест
                    let score = 0;
                    const totalQuestions = 3;
                    
                    // Проверка ответов (упрощенная логика)
                    // В реальном приложении здесь была бы сложная логика проверки
                    score = Math.floor(Math.random() * 30) + 70; // Случайная оценка от 70 до 100
                    
                    // Обновляем прогресс
                    db.updateLessonProgress(currentUser.id, lessonId, courseId, true, score);
                    
                    // Показываем сообщение об успехе
                    alert(`Поздравляем! Вы завершили урок "${lesson.title}". Ваша оценка: ${score}%`);
                    
                    // Обновляем интерфейс
                    this.loadCourseDetail(courseId);
                });
            }
        }
    }

    // Инициализация админ-панели
    initAdminPage() {
        // Проверяем права администратора
        if (!auth.isAdmin()) {
            window.location.href = 'dashboard.html';
            return;
        }
        
        // Загружаем статистику
        this.loadAdminStats();
        
        // Загружаем данные для таблиц
        this.loadAdminTables();
        
        // Настраиваем вкладки
        this.setupAdminTabs();
        
        // Настраиваем модальные окна
        this.setupAdminModals();
    }

    // Загрузка статистики для админ-панели
    loadAdminStats() {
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

    // Загрузка таблиц для админ-панели
    loadAdminTables() {
        this.loadUsersTable();
        this.loadCoursesTable();
        this.loadLessonsTable();
        this.loadAssignmentsTable();
        this.loadAdminStatsContent();
    }

    // Загрузка таблицы пользователей
    loadUsersTable() {
        const users = db.getUsers();
        const tableBody = document.getElementById('users-table-body');
        
        if (!tableBody) return;
        
        if (users.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="8" class="empty-message">Пользователи не найдены</td></tr>';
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
                        <button class="btn btn-small btn-outline" onclick="app.editUser(${user.id})">Редактировать</button>
                        ${user.role !== 'admin' ? `<button class="btn btn-small" onclick="app.deleteUser(${user.id})">Удалить</button>` : ''}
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
                        <button class="btn btn-small btn-outline" onclick="app.editCourse(${course.id})">Редактировать</button>
                        <button class="btn btn-small" onclick="app.deleteCourse(${course.id})">Удалить</button>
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
                        <button class="btn btn-small btn-outline" onclick="app.editLesson(${lesson.id})">Редактировать</button>
                        <button class="btn btn-small" onclick="app.deleteLesson(${lesson.id})">Удалить</button>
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
                        <button class="btn btn-small" onclick="app.deleteAssignment(${assignment.id})">Удалить</button>
                    </td>
                </tr>
            `;
        });
        
        tableBody.innerHTML = html;
    }

    // Загрузка статистики для вкладки статистики
    loadAdminStatsContent() {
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
            
            topCoursesList.innerHTML = html;
        }
        
        // Самые активные сотрудники
        const activeUsersList = document.getElementById('active-users-list');
        if (activeUsersList) {
            const users = db.getUsers();
            const assignments = db.getAssignments();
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
            
            activeUsersList.innerHTML = html;
        }
    }

    // Настройка вкладок админ-панели
    setupAdminTabs() {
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

    // Настройка модальных окон админ-панели
    setupAdminModals() {
        // Модальное окно добавления пользователя
        const addUserBtn = document.getElementById('add-user-btn');
        const addUserModal = document.getElementById('add-user-modal');
        
        if (addUserBtn && addUserModal) {
            addUserBtn.addEventListener('click', () => {
                addUserModal.classList.add('active');
            });
            
            const closeModalBtn = addUserModal.querySelector('.close-modal');
            if (closeModalBtn) {
                closeModalBtn.addEventListener('click', () => {
                    addUserModal.classList.remove('active');
                });
            }
            
            // Закрытие при клике вне модального окна
            addUserModal.addEventListener('click', (e) => {
                if (e.target === addUserModal) {
                    addUserModal.classList.remove('active');
                }
            });
        }
        
        // Форма добавления пользователя
        const addUserForm = document.getElementById('add-user-form');
        if (addUserForm) {
            addUserForm.addEventListener('submit', (e) => {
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
                    alert('Пользователь с таким email уже существует');
                    return;
                }
                
                // Добавляем пользователя
                const newUser = {
                    name,
                    email,
                    password,
                    role,
                    position,
                    department
                };
                
                db.addUser(newUser);
                
                // Обновляем таблицу
                this.loadUsersTable();
                this.loadAdminStats();
                
                // Закрываем модальное окно и очищаем форму
                const modal = document.getElementById('add-user-modal');
                if (modal) modal.classList.remove('active');
                addUserForm.reset();
                
                alert('Пользователь успешно добавлен');
            });
        }
    }

    // Методы для редактирования и удаления
    editUser(userId) {
        const user = db.findUserById(userId);
        if (!user) return;
        
        // В реальном приложении здесь было бы модальное окно редактирования
        alert(`Редактирование сотрудника: ${user.name}\n\nЭта функциональность будет реализована в следующей версии.`);
    }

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
            this.loadAdminStats();
            
            alert('Сотрудник успешно удален');
        }
    }

    editCourse(courseId) {
        const course = db.findCourseById(courseId);
        if (!course) return;
        
        alert(`Редактирование курса: ${course.title}\n\nЭта функциональность будет реализована в следующей версии.`);
    }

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
            this.loadAdminStats();
            
            alert('Курс успешно удален');
        }
    }

    editLesson(lessonId) {
        const lessons = db.getLessons();
        const lesson = lessons.find(l => l.id === lessonId);
        if (!lesson) return;
        
        alert(`Редактирование урока: ${lesson.title}\n\nЭта функциональность будет реализована в следующей версии.`);
    }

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

// Создаем глобальный экземпляр App
const app = new App();