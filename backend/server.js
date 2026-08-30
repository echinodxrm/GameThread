const express = require('express');
const bcrypt = require('bcryptjs'); // для паролей
const cors = require('cors');
const fs = require('fs'); 
const path = require('path');

const app = express();
const PORT = 3000;

const DB_PATH = path.join(__dirname, 'users.json');
const POSTS_PATH = path.join(__dirname, 'posts.json');

app.use(cors());
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));

function loadData(filePath) {
    if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, "[]");
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data.trim() || "[]");
}

function saveData(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// логика реги и входа
app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;
    let users = loadData(DB_PATH);
    if (users.find(u => u.email === email || u.username === username)) return res.status(400).json({ message: "Занято" });

    const newUser = {
        id: Date.now().toString(),
        username, email,
        password: await bcrypt.hash(password, 10), // хеш
        displayName: username, 
        avatar: "", 
        bio: "",
        following: [], 
        followers: [], 
        created: new Date().toLocaleDateString()
    };
    users.push(newUser);
    saveData(DB_PATH, users);
    res.status(201).json({ userId: newUser.id });
});

app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    const users = loadData(DB_PATH);
    const user = users.find(u => u.email === email || u.username === email);
    // проверка входа
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(400).json({ message: "Ошибка входа" });
    res.json({ userId: user.id });
});

// работа с профилем
app.get('/api/profile/:id', (req, res) => {
    const users = loadData(DB_PATH);
    const user = users.find(u => String(u.id) === String(req.params.id));
    if (!user) return res.status(404).send("Нет юзера");
    const { password, ...safeData } = user; // не шлем пароль
    res.json(safeData);
});

app.post('/api/profile/update', (req, res) => {
    const { id, displayName, username, bio, avatar } = req.body;
    let users = loadData(DB_PATH);
    const index = users.findIndex(u => String(u.id) === String(id));
    if (index === -1) return res.status(404).json({ message: "User not found" });

    users[index] = { ...users[index], displayName, username, bio, avatar };
    saveData(DB_PATH, users);
    res.json({ message: "Success" });
});

// подписки
app.post('/api/follow', (req, res) => {
    const { myId, targetId } = req.body;

    if (!myId || !targetId) return res.status(400).json({ message: "Не указаны ID" });
    if (String(myId) === String(targetId)) return res.status(400).json({ message: "Нельзя на себя" });

    let users = loadData(DB_PATH);
    const meIndex = users.findIndex(u => String(u.id) === String(myId));
    const targetIndex = users.findIndex(u => String(u.id) === String(targetId));

    if (meIndex === -1 || targetIndex === -1) return res.status(404).json({ message: "Юзер не найден" });

    if (!users[meIndex].following) users[meIndex].following = [];
    if (!users[targetIndex].followers) users[targetIndex].followers = [];

    const isFollowing = users[meIndex].following.includes(String(targetId));

    if (isFollowing) {
        // отписка
        users[meIndex].following = users[meIndex].following.filter(id => id !== String(targetId));
        users[targetIndex].followers = users[targetIndex].followers.filter(id => id !== String(myId));
    } else {
        // подписка
        users[meIndex].following.push(String(targetId));
        users[targetIndex].followers.push(String(myId));
    }

    saveData(DB_PATH, users);
    res.json({ isFollowing: !isFollowing });
});

// посты и лента
app.get('/api/posts', (req, res) => res.json(loadData(POSTS_PATH)));

app.get('/api/posts/following/:userId', (req, res) => {
    const { userId } = req.params;
    const users = loadData(DB_PATH);
    const user = users.find(u => String(u.id) === String(userId));

    if (!user || !user.following) return res.json([]);

    const followingIds = user.following.map(id => String(id));
    const allPosts = loadData(POSTS_PATH);
    
    // фильтр постов по подпискам
    const filteredPosts = allPosts.filter(post => followingIds.includes(String(post.authorId)));
    res.json(filteredPosts);
});

app.post('/api/create-post', (req, res) => {
    const { userId, content, media } = req.body;
    const users = loadData(DB_PATH);
    const user = users.find(u => String(u.id) === String(userId));
    if (!user) return res.status(404).json({ message: "Юзер не найден" });

    let posts = loadData(POSTS_PATH);
    const newPost = {
        id: Date.now().toString(), 
        authorId: String(user.id),
        author: user.username,
        content,
        media: media || null,
        created: new Date().toLocaleString()
    };
    posts.unshift(newPost); // новые в начало
    saveData(POSTS_PATH, posts);
    res.json(newPost);
});

app.delete('/api/posts/:postId/:userId', (req, res) => {
    const { postId, userId } = req.params;
    let posts = loadData(POSTS_PATH);
    const postIndex = posts.findIndex(p => String(p.id) === String(postId));

    if (postIndex === -1) return res.status(404).json({ message: "Пост не найден" });

    // проверка автора
    if (String(posts[postIndex].authorId) === String(userId)) {
        posts.splice(postIndex, 1);
        saveData(POSTS_PATH, posts);
        res.json({ message: "Удалено" });
    } else {
        res.status(403).json({ message: "Нет прав" });
    }
});

app.listen(PORT, () => console.log(`🚀 запущен: http://localhost:${PORT}`));