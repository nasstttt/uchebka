// Модуль управления курсами для Kerama Marazzi

class Courses {
    constructor() {
        this.init();
    }

    // Инициализация
    init() {
        // Проверяем, на какой странице мы находимся
        const currentPath = window.location.pathname;
        
        if (currentPath.includes('course-detail.html')) {
            this.initCourseDetailPage();
        } else if (currentPath.includes('courses.html')) {
            this.initCoursesPage();
        }
    }

    // Инициализация страницы деталей курса
    initCourseDetailPage() {
        // Загружаем данные курса из URL параметров
        const urlParams = new URLSearchParams(window.location.search);
        const courseId = parseInt(urlParams.get('id'));
        
        if (courseId) {
            this.loadCourseDetail(courseId);
        }
    }

    // Инициализация страницы курсов
    initCoursesPage() {
        // Загружаем курсы
        this.loadCourses();
        
        // Настраиваем фильтры
        this.setupFilters();
        
        // Настраиваем клики по категориям
        this.setupCategoryCards();
    }

    // Загрузка деталей курса
    loadCourseDetail(courseId) {
        const course = db.findCourseById(courseId);
        if (!course) {
            window.location.href = 'courses.html';
            return;
        }
        
        // Заполняем информацию о курсе
        this.updateCourseInfo(course);
        
        // Загружаем уроки курса
        this.loadCourseLessons(courseId);
        
        // Настраиваем кнопки
        this.setupCourseButtons(courseId);
        
        // Показываем первый урок
        this.showFirstLesson(courseId);
    }

    // Обновление информации о курсе
    updateCourseInfo(course) {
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
        document.getElementById('course-icon').className = this.getCategoryIcon(course.category);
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
    }

    // Загрузка уроков курса
    loadCourseLessons(courseId) {
        const lessons = db.getLessonsByCourseId(courseId);
        const currentUser = auth.getCurrentUser();
        const lessonsList = document.getElementById('lessons-list');
        
        if (!lessonsList) return;
        
        if (lessons.length === 0) {
            lessonsList.innerHTML = '<div class="empty-message">Уроки не найдены</div>';
            return;
        }
        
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
                
                // Обновляем активный урок
                lessonItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
            });
        });
    }

    // Настройка кнопок курса
    setupCourseButtons(courseId) {
        const currentUser = auth.getCurrentUser();
        const course = db.findCourseById(courseId);
        const enrollBtn = document.getElementById('enroll-btn');
        const continueBtn = document.getElementById('continue-btn');
        
        if (!currentUser) {
            // Пользователь не авторизован
            if (enrollBtn) {
                enrollBtn.textContent = 'Войти для начала курса';
                enrollBtn.addEventListener('click', () => {
                    window.location.href = 'login.html';
                });
            }
            return;
        }
        
        // Проверяем, назначен ли курс пользователю
        const assignment = db.getAssignmentsByUserId(currentUser.id).find(a => a.courseId === courseId);
        const isEnrolled = !!assignment;
        const progress = assignment ? assignment.progress : 0;
        
        if (isEnrolled) {
            // Курс назначен
            if (enrollBtn) enrollBtn.style.display = 'none';
            if (continueBtn) continueBtn.style.display = 'inline-block';
            
            // Обновляем прогресс
            document.getElementById('course-progress-bar').style.width = `${progress}%`;
            document.getElementById('course-progress-percent').textContent = `${progress}%`;
            
            // Настраиваем кнопку "Продолжить"
            if (continueBtn) {
                continueBtn.addEventListener('click', () => {
                    // Перенаправляем на первый незавершенный урок
                    const lessons = db.getLessonsByCourseId(courseId);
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
                });
            }
        } else {
            // Курс не назначен
            if (enrollBtn) enrollBtn.style.display = 'inline-block';
            if (continueBtn) continueBtn.style.display = 'none';
            
            // Назначаем обработчик для кнопки "Начать курс"
            if (enrollBtn) {
                enrollBtn.addEventListener('click', () => {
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
                    
                    // Обновляем уроки (чтобы показать прогресс)
                    this.loadCourseLessons(courseId);
                    
                    // Показываем первый урок
                    const lessons = db.getLessonsByCourseId(courseId);
                    if (lessons.length > 0) {
                        this.showLessonDetail(lessons[0].id, courseId);
                        
                        // Активируем первый урок в списке
                        const firstLessonItem = document.querySelector(`.lesson-item[data-lesson-id="${lessons[0].id}"]`);
                        if (firstLessonItem) {
                            firstLessonItem.classList.add('active');
                        }
                    }
                });
            }
        }
    }

    // Показ первого урока
    showFirstLesson(courseId) {
        const lessons = db.getLessonsByCourseId(courseId);
        if (lessons.length > 0) {
            this.showLessonDetail(lessons[0].id, courseId);
            
            // Активируем первый урок в списке
            const firstLessonItem = document.querySelector(`.lesson-item[data-lesson-id="${lessons[0].id}"]`);
            if (firstLessonItem) {
                firstLessonItem.classList.add('active');
            }
        }
    }

    // Показ деталей урока
    showLessonDetail(lessonId, courseId) {
        const lesson = db.getLessons().find(l => l.id === lessonId);
        if (!lesson) return;
        
        // Проверяем, пройден ли урок
        const currentUser = auth.getCurrentUser();
        const progress = currentUser ? db.getProgressByUserAndLesson(currentUser.id, lessonId) : null;
        const isCompleted = progress && progress.completed;
        
        // Отображаем содержимое урока
        const lessonsContainer = document.getElementById('lessons-container');
        if (!lessonsContainer) return;
        
        // Генерация тестовых вопросов в зависимости от темы урока
        const testQuestions = this.generateTestQuestions(lessonId);
        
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
                                <p><i class="fas fa-check-circle"></i> Вы уже прошли этот урок. Ваша оценка: ${progress ? progress.score : 0}%</p>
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
                const score = this.calculateTestScore();
                
                // Обновляем прогресс
                db.updateLessonProgress(currentUser.id, lessonId, courseId, true, score);
                
                // Обновляем интерфейс
                this.loadCourseDetail(courseId);
                
                // Показываем сообщение об успехе
                alert(`Поздравляем! Вы завершили урок "${lesson.title}". Ваша оценка: ${score}%`);
            });
        }
    }

    // Генерация тестовых вопросов
    generateTestQuestions(lessonId) {
        // Вопросы для разных типов уроков
        let questions = '';
        
        if (lessonId <= 5) {
            // Вопросы по основам плитки
            questions = `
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
            questions = `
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
            questions = `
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
        
        return questions;
    }

    // Расчет оценки за тест
    calculateTestScore() {
        // В реальном приложении здесь была бы проверка ответов
        // Для демонстрации возвращаем случайную оценку от 70 до 100
        return Math.floor(Math.random() * 31) + 70;
    }

    // Загрузка курсов на странице курсов
    loadCourses() {
        const courses = db.getCourses();
        const currentUser = auth.getCurrentUser();
        const assignments = currentUser ? db.getAssignmentsByUserId(currentUser.id) : [];
        const coursesContainer = document.getElementById('courses-container');
        
        if (!coursesContainer) return;
        
        if (courses.length === 0) {
            coursesContainer.innerHTML = '<div class="empty-message">Курсы не найдены</div>';
            return;
        }
        
        let html = '';
        
        courses.forEach(course => {
            // Проверяем, назначен ли курс текущему пользователю
            const userAssignment = assignments.find(a => a.courseId === course.id);
            const progress = userAssignment ? userAssignment.progress : 0;
            const isEnrolled = progress > 0;
            
            // Определяем иконку для категории
            const iconClass = this.getCategoryIcon(course.category);
            
            html += `
                <div class="course-card">
                    <div class="course-image">
                        <i class="fas ${iconClass}"></i>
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

    // Настройка фильтров
    setupFilters() {
        const searchInput = document.getElementById('course-search');
        const categoryFilter = document.getElementById('category-filter');
        const levelFilter = document.getElementById('level-filter');
        
        const applyFilters = () => {
            const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : '';
            const category = categoryFilter ? categoryFilter.value : 'all';
            const level = levelFilter ? levelFilter.value : 'all';
            
            this.filterCourses(searchTerm, category, level);
        };
        
        // События для фильтров
        if (searchInput) {
            searchInput.addEventListener('input', applyFilters);
        }
        
        if (categoryFilter) {
            categoryFilter.addEventListener('change', applyFilters);
        }
        
        if (levelFilter) {
            levelFilter.addEventListener('change', applyFilters);
        }
        
        // Применяем фильтры при загрузке страницы
        setTimeout(applyFilters, 100);
    }

    // Фильтрация курсов
    filterCourses(searchTerm, category, level) {
        const courses = db.getCourses();
        const currentUser = auth.getCurrentUser();
        const assignments = currentUser ? db.getAssignmentsByUserId(currentUser.id) : [];
        const coursesContainer = document.getElementById('courses-container');
        
        if (!coursesContainer) return;
        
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
            
            // Определяем иконку для категории
            const iconClass = this.getCategoryIcon(course.category);
            
            html += `
                <div class="course-card">
                    <div class="course-image">
                        <i class="fas ${iconClass}"></i>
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

    // Настройка карточек категорий
    setupCategoryCards() {
        const categoryCards = document.querySelectorAll('.category-card');
        const categoryFilter = document.getElementById('category-filter');
        
        categoryCards.forEach(card => {
            card.addEventListener('click', function() {
                // Убираем активный класс у всех карточек
                categoryCards.forEach(c => c.classList.remove('active'));
                
                // Добавляем активный класс текущей карточке
                this.classList.add('active');
                
                // Устанавливаем значение в фильтре
                const category = this.getAttribute('data-category');
                if (categoryFilter) {
                    categoryFilter.value = category;
                    
                    // Триггерим событие изменения
                    categoryFilter.dispatchEvent(new Event('change'));
                }
            });
        });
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
}

// Создаем глобальный экземпляр Courses
const courses = new Courses();