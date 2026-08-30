// Основные настройки
const API_URL = "http://localhost:3000/api";
const currentUserId = localStorage.getItem("currentUser");

/**
 * Инициализация при загрузке страницы
 */
async function init() {
    console.log("GameThread Forum: Запуск...");

    if (!currentUserId) {
        console.warn("Пользователь не авторизован");
        // Скрываем блок создания постов, если юзер не вошел
        const postBox = document.querySelector('.post-creation');
        if (postBox) postBox.style.display = 'none';
    } else {
        await loadProfile();
    }

    await loadPosts();
}

/**
 * Загрузка данных профиля (Имя в шапке)
 */
async function loadProfile() {
    try {
        const response = await fetch(`${API_URL}/profile/${currentUserId}`);
        if (!response.ok) return;

        const user = await response.json();
        const sideName = document.getElementById("sideName");
        if (sideName) {
            sideName.textContent = user.displayName || user.username;
        }
    } catch (err) {
        console.error("Ошибка загрузки профиля:", err);
    }
}

/**
 * Загрузка ленты постов
 */
async function loadPosts() {
    const feed = document.getElementById("postsFeed");
    if (!feed) return;

    try {
        const response = await fetch(`${API_URL}/posts`);
        const posts = await response.json();

        if (posts.length === 0) {
            feed.innerHTML = '<div style="text-align:center; padding:20px; color:#888;">Постов пока нет...</div>';
            return;
        }

        feed.innerHTML = posts.map(post => `
            <article class="post-card" style="background: rgba(255,255,255,0.03); border: 1px solid #333; padding: 20px; border-radius: 12px; margin-bottom: 20px;">
                <div style="display: flex; align-items: center; margin-bottom: 12px;">
                    <div style="width: 40px; height: 40px; background: #555; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 12px; font-weight: bold; color: white;">
                        ${post.author.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <div style="font-weight: 600; color: #fff;">${post.author}</div>
                        <div style="font-size: 0.75rem; color: #666;">${post.created}</div>
                    </div>
                </div>
                <div style="color: #ccc; line-height: 1.6; white-space: pre-wrap;">${post.content}</div>
            </article>
        `).join("");

    } catch (err) {
        feed.innerHTML = '<div style="color: red; text-align: center;">Ошибка связи с сервером</div>';
    }
}

/**
 * Логика создания нового поста
 */
async function handleCreatePost() {
    const input = document.getElementById("postInput");
    const btn = document.getElementById("sendPostBtn");
    const content = input.value.trim();

    if (!content || !currentUserId) return;

    // Блокируем кнопку на время отправки
    btn.disabled = true;
    btn.textContent = "...";

    try {
        const response = await fetch(`${API_URL}/create-post`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: currentUserId,
                content: content
            })
        });

        if (response.ok) {
            input.value = ""; // Очищаем поле
            await loadPosts(); // Мгновенно обновляем ленту
        } else {
            const err = await response.json();
            alert(err.message || "Ошибка публикации");
        }
    } catch (err) {
        alert("Сервер недоступен");
    } finally {
        btn.disabled = false;
        btn.textContent = "Опубликовать";
    }
}

// Привязка событий
document.addEventListener("DOMContentLoaded", () => {
    init();

    const sendBtn = document.getElementById("sendPostBtn");
    if (sendBtn) {
        sendBtn.onclick = handleCreatePost;
    }
});