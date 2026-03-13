// Простая система аутентификации
const SimpleAuth = {
    // Инициализация
    init: function() {
        console.log('SimpleAuth initialized');
        this.setupLoginForm();
    },
    
    // Настройка формы входа
    setupLoginForm: function() {
        const loginForm = document.getElementById('login-form');
        
        if (!loginForm) {
            console.log('Login form not found on this page');
            return;
        }
        
        loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    },
    
    // Обработка входа
    handleLogin: function(e) {
        e.preventDefault();
        console.log('Login form submitted');
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();
        const errorElement = document.getElementById('login-error');
        
        // Валидация
        if (!email || !password) {
            this.showError('Пожалуйста, заполните все поля');
            return;
        }
        
        // Получаем пользователей из базы данных
        const users = this.getUsers();
        console.log('Available users:', users);
        
        // Ищем пользователя
        const user = users.find(u => u.email === email);
        
        if (!user) {
            this.showError('Пользователь с таким email не найден');
            return;
        }
        
        if (user.password !== password) {
            this.showError('Неверный пароль');
            return;
        }
        
        // Успешный вход
        this.login(user);
    },
    
    // Получение пользователей из базы данных
    getUsers: function() {
        try {
            const users = localStorage.getItem('users');
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('Error getting users:', error);
            return [];
        }
    },
    
    // Вход пользователя
    login: function(user) {
        // Удаляем пароль из объекта пользователя
        const { password, ...userWithoutPassword } = user;
        
        // Сохраняем пользователя
        localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
        console.log('User logged in:', userWithoutPassword);
        
        // Перенаправляем
        if (user.role === 'admin') {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'dashboard.html';
        }
    },
    
    // Проверка авторизации
    isAuthenticated: function() {
        return localStorage.getItem('currentUser') !== null;
    },
    
    // Получение текущего пользователя
    getCurrentUser: function() {
        const userJson = localStorage.getItem('currentUser');
        return userJson ? JSON.parse(userJson) : null;
    },
    
    // Проверка роли администратора
    isAdmin: function() {
        const user = this.getCurrentUser();
        return user && user.role === 'admin';
    },
    
    // Выход
    logout: function() {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    },
    
    // Показ ошибки
    showError: function(message) {
        const errorElement = document.getElementById('login-error');
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
            
            // Скрываем через 5 секунд
            setTimeout(() => {
                errorElement.style.display = 'none';
            }, 5000);
        } else {
            alert(message);
        }
    }
};

// Инициализируем при загрузке
document.addEventListener('DOMContentLoaded', function() {
    SimpleAuth.init();
});

// Делаем доступной глобально
window.SimpleAuth = SimpleAuth;
window.auth = SimpleAuth;