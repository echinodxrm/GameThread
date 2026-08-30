const currentUserId = localStorage.getItem("currentUser");

// тянем данные с сервера
async function loadProfile() {
    if (!currentUserId) {
        window.location.href = "register.html"; // если не залогинен - выкидываем
        return;
    }

    try {
        const response = await fetch(`http://localhost:3000/api/profile/${currentUserId}`);
        const user = await response.json();

        // выводим инфу на страницу
        document.getElementById("displayName").textContent = user.displayName || user.username;
        document.getElementById("usernameTag").textContent = user.username.toLowerCase();
        
        // ставим дату или текущую если пусто
        document.getElementById("joinDate").textContent = user.created || new Date().toLocaleDateString();
        
        const avatarCircle = document.getElementById("avatarCircle");
        if (user.avatar) {
            avatarCircle.style.backgroundImage = `url(${user.avatar})`;
            avatarCircle.textContent = "";
        } else {
            avatarCircle.style.backgroundImage = "none";
            avatarCircle.textContent = user.username.slice(0, 2).toUpperCase();
        }

        // заполняем поля в модалке редактирования
        document.getElementById("editNameInput").value = user.displayName || user.username;
        document.getElementById("editUsernameInput").value = user.username;
        document.getElementById("editBioInput").value = user.bio || "";
        if(user.avatar) document.getElementById("avatarPreview").style.backgroundImage = `url(${user.avatar})`;

    } catch (err) {
        console.error("ошибка загрузки:", err);
    }
}

// сохраняем правки
async function saveProfile() {
    const avatarPreview = document.getElementById("avatarPreview");
    // достаем url картинки из стилей
    const avatarData = avatarPreview.style.backgroundImage.slice(5, -2).replace(/"/g, "");

    const updatedData = {
        id: currentUserId,
        displayName: document.getElementById("editNameInput").value.trim(),
        username: document.getElementById("editUsernameInput").value.trim(),
        bio: document.getElementById("editBioInput").value.trim(),
        avatar: avatarData.startsWith('data:image') ? avatarData : "" // только если картинка загружена
    };

    try {
        const response = await fetch('http://localhost:3000/api/profile/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });

        if (response.ok) {
            document.getElementById("editModal").classList.remove("active");
            loadProfile(); // обновляем всё на странице
        } else {
            alert("ошибка на сервере");
        }
    } catch (err) {
        alert("сервер оффлайн");
    }
}

// читаем файл аватара и делаем превью
document.getElementById("avatarInput").addEventListener("change", function() {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById("avatarPreview").style.backgroundImage = `url(${e.target.result})`;
            document.getElementById("fileName").textContent = file.name;
        };
        reader.readAsDataURL(file);
    }
});

// запуск при старте
document.addEventListener("DOMContentLoaded", () => {
    loadProfile();

    const modal = document.getElementById("editModal");
    const editBtn = document.querySelector(".profile-clean-edit-btn");
    const cancelBtn = document.getElementById("cancelEditBtn");
    const saveBtn = document.getElementById("saveProfileBtn");

    // открыть-закрыть модалку
    editBtn.addEventListener("click", () => modal.classList.add("active"));
    cancelBtn.addEventListener("click", () => modal.classList.remove("active"));
    saveBtn.addEventListener("click", saveProfile);
});