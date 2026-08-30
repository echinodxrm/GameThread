const loginBtn = document.getElementById("loginBtn");
const loginInput = document.getElementById("loginInput");
const passwordInput = document.getElementById("passwordInput");
const errorDiv = document.getElementById("error");

async function handleLogin() {
    const loginData = loginInput.value.trim();
    const password = passwordInput.value.trim();

    errorDiv.textContent = "";

    if (!loginData || !password) {
        errorDiv.textContent = "Заполните все поля.";
        return;
    }

    try {
        // Делаем кнопку неактивной, пока идет запрос
        loginBtn.disabled = true;
        loginBtn.textContent = "Входим...";

        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                email: loginData, 
                password: password 
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Сохраняем ID и уходим на профиль
            localStorage.setItem("currentUser", data.userId);
            window.location.href = "profile.html";
        } else {
            errorDiv.textContent = data.message || "Ошибка входа";
        }
    } catch (err) {
        errorDiv.textContent = "Не удалось связаться с сервером.";
    } finally {
        // Возвращаем кнопку в рабочее состояние
        loginBtn.disabled = false;
        loginBtn.textContent = "Войти";
    }
}

// Запуск по клику
loginBtn.addEventListener("click", handleLogin);

// Запуск по нажатию Enter в полях ввода
[loginInput, passwordInput].forEach(input => {
    input.addEventListener("keypress", (e) => {
        if (e.key === "Enter") handleLogin();
    });
});