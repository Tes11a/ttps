const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { Pool } = require('pg');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

pool.query(\
  CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, email TEXT UNIQUE, password_hash TEXT, full_name TEXT);
  CREATE TABLE IF NOT EXISTS courses (id SERIAL PRIMARY KEY, title TEXT, teacher_id INT);
  INSERT INTO courses (title, teacher_id) VALUES ('JavaScript', 1), ('Python', 1) ON CONFLICT DO NOTHING;
\);

app.post('/api/register', async (req, res) => {
  const { email, password, fullName } = req.body;
  const hash = await bcrypt.hash(password, 10);
  try {
    const { rows } = await pool.query('INSERT INTO users (email, password_hash, full_name) VALUES (,,) RETURNING id', [email, hash, fullName]);
    res.json({ userId: rows[0].id });
  } catch { res.status(400).json({ error: 'Email exists' }); }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const { rows } = await pool.query('SELECT * FROM users WHERE email = ', [email]);
  if (!rows[0] || !(await bcrypt.compare(password, rows[0].password_hash))) return res.status(401).json({ error: 'Invalid' });
  const token = jwt.sign({ userId: rows[0].id }, process.env.JWT_SECRET);
  res.json({ accessToken: token });
});

app.get('/api/courses', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM courses');
  res.json(rows);
});

app.listen(3001, () => console.log('Backend on 3001'));
