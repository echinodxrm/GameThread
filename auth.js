function getUsers() {
    // тянем юзеров из памяти браузера
    return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

// регистрация
function registerUser(username, email, password) {
    const users = getUsers();

    if (users.find(u => u.email === email)) {
        alert("Email уже используется");
        return false;
    }

    const newUser = {
        id: Date.now(),
        username,
        email,
        password,
        bio: "",
        created: new Date().toLocaleDateString()
    };

    users.push(newUser);
    saveUsers(users);

    localStorage.setItem("currentUser", newUser.id);
    return true;
}

// вход в аккаунт
function loginUser(email, password) {
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        alert("Неверный email или пароль");
        return false;
    }

    localStorage.setItem("currentUser", user.id);
    return true;
}

// достаем того кто залогинен
function getCurrentUser() {
    const id = localStorage.getItem("currentUser");
    if (!id) return null;

    const users = getUsers();
    return users.find(u => u.id == id);
}

// обновляем данные профиля
function updateUser(updatedUser) {
    let users = getUsers();
    users = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    saveUsers(users);
}

// выход
function logoutUser() {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}