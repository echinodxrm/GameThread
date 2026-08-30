document.getElementById("registerBtn").addEventListener("click", async () => {

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const confirmPassword = document.getElementById("confirmPassword").value.trim();
    const error = document.getElementById("error");

    error.textContent = "";

    // проверки перед отправкой
    if (!username || !email || !password || !confirmPassword) {
        error.textContent = "Заполните все поля.";
        return;
    }
    if (username.length < 3) {
        error.textContent = "Ник должен быть минимум 3 символа.";
        return;
    }
    if (password.length < 6) {
        error.textContent = "Пароль должен быть минимум 6 символов.";
        return;
    }
    if (password !== confirmPassword) {
        error.textContent = "Пароли не совпадают.";
        return;
    }

    // запрос к бэку
    try {
        const response = await fetch('http://localhost:3000/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                username, 
                email, 
                password,
                bio: "",
                avatar: "" 
            })
        });

        const data = await response.json();

        if (response.ok) {
            // запоминаем айдишник и идем в профиль
            localStorage.setItem("currentUser", data.userId); 
            window.location.href = "profile.html";
        } else {
            // текст ошибки от сервера
            error.textContent = data.message;
        }
    } catch (err) {
        error.textContent = "сервер не запущен или недоступен.";
    }
});