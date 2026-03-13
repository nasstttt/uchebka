// Модуль личного кабинета для Kerama Marazzi

class Dashboard {
    constructor() {
        this.init();
    }

    // Инициализация
    init() {
        // Проверяем авторизацию
        if (!auth.isAuthenticated()) {
            window.location.href = 'login.html';
            return;
        }
        
        // Загружаем данные
        this.loadDashboard();
    }

    // Загрузка данных личного кабинета
    loadDashboard() {
        const currentUser = auth.getCurrentUser();
        if (!currentUser) return;
        
        // Заполняем информацию о профиле
        this.loadProfileInfo(currentUser);
        
        // Загружаем статистику
        this.loadStatistics(currentUser);
        
        // Загружаем курсы пользователя
        this.loadUserCourses(currentUser);
        
        // Загружаем последние уроки
        this.loadRecentLessons(currentUser);
    }

    // Загрузка информации о профиле
    loadProfileInfo(user) {
        // Основная информация
        const nameElement = document.getElementById('profile-name');
        const emailElement = document.getElementById('profile-email');
        const roleElement = document.getElementById('profile-role');
        const regDateElement = document.getElementById('profile-reg-date');
        
        if (nameElement) nameElement.textContent = user.name;
        if (emailElement) emailElement.textContent = user.email;
        if (roleElement) roleElement.textContent = user.role === 'admin' ? 'Администратор' : 'Сотрудник Kerama Marazzi';
        if (regDateElement) regDateElement.textContent = user.registrationDate || 'Не указана';
        
        // Дополнительная информация
        const profileDetails = document.querySelector('.profile-details');
        if (profileDetails) {
            // Очищаем дополнительные поля (кроме основных)
            const basicInfo = profileDetails.querySelectorAll('p');
            basicInfo.forEach((p, index) => {
                if (index > 3) { // Оставляем первые 4 параграфа (основную информацию)
                    p.remove();
                }
            });
            
            // Добавляем информацию о должности и отделе
            if (user.position) {
                const positionElement = document.createElement('p');
                positionElement.innerHTML = `<i class="fas fa-briefcase"></i> ${user.position}`;
                profileDetails.appendChild(positionElement);
            }
            
            if (user.department) {
                const departmentElement = document.createElement('p');
                departmentElement.innerHTML = `<i class="fas fa-building"></i> ${user.department}`;
                profileDetails.appendChild(departmentElement);
            }
            
            if (user.company) {
                const companyElement = document.createElement('p');
                companyElement.innerHTML = `<i class="fas fa-industry"></i> ${user.company}`;
                profileDetails.appendChild(companyElement);
            }
        }
    }

    // Загрузка статистики
    loadStatistics(user) {
        const assignments = db.getAssignmentsByUserId(user.id);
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
            const courseProgress = progress.filter(p => p.userId === user.id && p.courseId === assignment.courseId && p.completed);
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
        const completedCoursesEl = document.getElementById('completed-courses');
        const inProgressCoursesEl = document.getElementById('in-progress-courses');
        const completedLessonsEl = document.getElementById('completed-lessons');
        const avgScoreEl = document.getElementById('avg-score');
        
        if (completedCoursesEl) completedCoursesEl.textContent = completedCourses;
        if (inProgressCoursesEl) inProgressCoursesEl.textContent = inProgressCourses;
        if (completedLessonsEl) completedLessonsEl.textContent = completedLessons;
        
        const avgScore = scoredLessons > 0 ? Math.round(totalScore / scoredLessons) : 0;
        if (avgScoreEl) avgScoreEl.textContent = `${avgScore}%`;
        
        // Рассчитываем общий прогресс
        const totalAssignments = assignments.length;
        const totalProgress = totalAssignments > 0 
            ? Math.round(assignments.reduce((sum, a) => sum + a.progress, 0) / totalAssignments) 
            : 0;
        
        const progressBar = document.getElementById('overall-progress');
        const progressPercent = document.getElementById('progress-percent');
        
        if (progressBar) progressBar.style.width = `${totalProgress}%`;
        if (progressPercent) progressPercent.textContent = `${totalProgress}%`;
    }

    // Загрузка курсов пользователя
    loadUserCourses(user) {
        const assignments = db.getAssignmentsByUserId(user.id);
        const courses = db.getCourses();
        const coursesList = document.getElementById('user-courses-list');
        
        if (!coursesList) return;
        
        if (assignments.length === 0) {
            coursesList.innerHTML = `
                <div class="empty-message">
                    <p>У вас пока нет назначенных курсов.</p>
                    <p>Обратитесь к администратору для получения доступа к обучению.</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        
        assignments.forEach(assignment => {
            const course = courses.find(c => c.id === assignment.courseId);
            if (!course) return;
            
            // Определяем статус курса
            let statusClass = '';
            let statusText = '';
            
            if (assignment.progress === 0) {
                statusClass = 'not-started';
                statusText = 'Не начат';
            } else if (assignment.progress === 100) {
                statusClass = 'completed';
                statusText = 'Завершен';
            } else {
                statusClass = 'in-progress';
                statusText = 'В процессе';
            }
            
            html += `
                <div class="course-item ${statusClass}">
                    <div class="course-item-header">
                        <h4>${course.title}</h4>
                        <div>
                            <span class="progress-badge">${assignment.progress}%</span>
                            <span class="status-badge">${statusText}</span>
                        </div>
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
                        <a href="course-detail.html?id=${course.id}" class="btn btn-small">
                            ${assignment.progress === 0 ? 'Начать' : 
                              assignment.progress === 100 ? 'Повторить' : 'Продолжить'}
                        </a>
                    </div>
                </div>
            `;
        });
        
        coursesList.innerHTML = html;
        
        // Добавляем стили для статусов
        const style = document.createElement('style');
        style.textContent = `
            .course-item.not-started {
                border-left: 4px solid #6c757d;
            }
            .course-item.in-progress {
                border-left: 4px solid var(--km-primary);
            }
            .course-item.completed {
                border-left: 4px solid var(--km-success);
            }
            .status-badge {
                font-size: 0.8rem;
                padding: 3px 8px;
                border-radius: 12px;
                margin-left: 8px;
            }
            .course-item.not-started .status-badge {
                background-color: #6c757d;
                color: white;
            }
            .course-item.in-progress .status-badge {
                background-color: var(--km-primary);
                color: white;
            }
            .course-item.completed .status-badge {
                background-color: var(--km-success);
                color: white;
            }
        `;
        document.head.appendChild(style);
    }

    // Загрузка последних уроков
    loadRecentLessons(user) {
        const progress = db.getProgress();
        const courses = db.getCourses();
        const lessons = db.getLessons();
        const recentLessonsList = document.getElementById('recent-lessons-list');
        
        if (!recentLessonsList) return;
        
        const userProgress = progress.filter(p => p.userId === user.id && p.completed)
            .sort((a, b) => new Date(b.completionDate) - new Date(a.completionDate))
            .slice(0, 5);
        
        if (userProgress.length === 0) {
            recentLessonsList.innerHTML = `
                <div class="empty-message">
                    <p>Вы еще не прошли ни одного урока.</p>
                    <p>Начните обучение с назначенных вам курсов.</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        
        userProgress.forEach(p => {
            const lesson = lessons.find(l => l.id === p.lessonId);
            const course = courses.find(c => c.id === p.courseId);
            
            if (lesson && course) {
                // Форматируем дату
                const date = p.completionDate ? new Date(p.completionDate) : null;
                const formattedDate = date ? date.toLocaleDateString('ru-RU') : 'Неизвестно';
                
                html += `
                    <div class="recent-lesson-item">
                        <div class="recent-lesson-header">
                            <div class="recent-lesson-title">${lesson.title}</div>
                            <div class="recent-lesson-score">${p.score}%</div>
                        </div>
                        <div class="recent-lesson-info">
                            <span><i class="fas fa-book"></i> ${course.title}</span>
                            <span><i class="fas fa-calendar"></i> ${formattedDate}</span>
                        </div>
                    </div>
                `;
            }
        });
        
        recentLessonsList.innerHTML = html;
        
        // Добавляем стили
        const style = document.createElement('style');
        style.textContent = `
            .recent-lesson-item {
                padding: 12px;
                border-bottom: 1px solid #eee;
            }
            .recent-lesson-item:last-child {
                border-bottom: none;
            }
            .recent-lesson-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
            }
            .recent-lesson-title {
                font-weight: 500;
                color: var(--km-dark);
            }
            .recent-lesson-score {
                background-color: var(--km-primary);
                color: white;
                padding: 2px 8px;
                border-radius: 12px;
                font-size: 0.8rem;
                font-weight: 600;
            }
            .recent-lesson-info {
                display: flex;
                justify-content: space-between;
                font-size: 0.85rem;
                color: var(--km-accent);
            }
            .recent-lesson-info i {
                margin-right: 5px;
            }
        `;
        document.head.appendChild(style);
    }

    // Обновление прогресса (вызывается из других модулей)
    updateProgress() {
        const currentUser = auth.getCurrentUser();
        if (currentUser) {
            this.loadStatistics(currentUser);
            this.loadUserCourses(currentUser);
        }
    }
}

// Создаем глобальный экземпляр Dashboard
const dashboard = new Dashboard();