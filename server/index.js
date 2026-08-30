const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');

const app = express();
const db = low(new FileSync('database.json'));

db.defaults({ users: [] }).write();

app.use(cors());
app.use(express.json());

app.post('/api/register', async (req, res) => {
    const { username, email, password, bio, avatar } = req.body;

    // Проверка уникальности
    const userExists = db.get('users').find(u => u.email === email || u.username === username).value();
    if (userExists) {
        return res.status(400).json({ message: "Ник или Email уже заняты" });
    }

    // Хеширование пароля (критически важно для БД)
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
        id: Date.now(),
        username,
        email,
        password: hashedPassword, // сохраняем хеш, а не текст
        bio,
        avatar,
        created: new Date().toLocaleDateString()
    };

    db.get('users').push(newUser).write();

    // Отправляем ID обратно на фронтенд
    res.status(201).json({ userId: newUser.id });
});

app.listen(3000, () => console.log("Бэкенд запущен на порту 3000"));