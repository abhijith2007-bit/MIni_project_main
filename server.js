const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const rootDir = __dirname;
const dbPath = path.join(rootDir, 'cgpa.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open SQLite database:', err.message);
    process.exit(1);
  }
  console.log('Connected to SQLite database at', dbPath);
});

function runSql(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function getSql(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function allSql(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

async function initDatabase() {
  await runSql(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await runSql(`
    CREATE TABLE IF NOT EXISTS results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      student_name TEXT NOT NULL,
      semester INTEGER NOT NULL,
      cgpa REAL NOT NULL,
      total_credits REAL NOT NULL,
      courses TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )
  `);
}

app.use(express.json());
app.use('/css', express.static(path.join(rootDir, 'css')));
app.use('/javascript', express.static(path.join(rootDir, 'javascript')));
app.use('/html', express.static(path.join(rootDir, 'html')));

app.get('/', (req, res) => {
  res.redirect('/html/home.html');
});

app.get('/health', (req, res) => {
  res.json({ ok: true, message: 'CGPA public database is running.' });
});

app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  try {
    const existing = await getSql('SELECT id FROM users WHERE LOWER(email) = LOWER(?)', [String(email).trim()]);

    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const result = await runSql(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [String(name).trim(), String(email).trim(), passwordHash]
    );

    return res.status(201).json({
      message: 'Registration successful.',
      user: {
        id: result.id,
        name: String(name).trim(),
        email: String(email).trim()
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Registration failed.', error: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  const { name, password } = req.body || {};

  if (!name || !password) {
    return res.status(400).json({ message: 'Name and password are required.' });
  }

  try {
    const user = await getSql('SELECT * FROM users WHERE LOWER(name) = LOWER(?)', [String(name).trim()]);

    if (!user) {
      return res.status(401).json({ message: 'Invalid name or password.' });
    }

    const passwordMatches = await bcrypt.compare(String(password), user.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid name or password.' });
    }

    return res.json({
      message: 'Login successful.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed.', error: error.message });
  }
});

app.post('/api/results', async (req, res) => {
  const { studentName, semester, cgpa, courses, totalCredits } = req.body || {};

  if (!studentName || !semester || cgpa === undefined) {
    return res.status(400).json({ message: 'Student name, semester, and CGPA are required.' });
  }

  try {
    const user = await getSql('SELECT id FROM users WHERE LOWER(name) = LOWER(?)', [String(studentName).trim()]);

    if (!user) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const result = await runSql(
      'INSERT INTO results (user_id, student_name, semester, cgpa, total_credits, courses) VALUES (?, ?, ?, ?, ?, ?)',
      [
        user.id,
        String(studentName).trim(),
        Number(semester),
        Number(cgpa),
        Number(totalCredits || 0),
        JSON.stringify(Array.isArray(courses) ? courses : [])
      ]
    );

    return res.status(201).json({
      message: 'Result saved successfully.',
      result: {
        id: result.id,
        studentName: String(studentName).trim(),
        semester: Number(semester),
        cgpa: Number(cgpa),
        totalCredits: Number(totalCredits || 0)
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Result save failed.', error: error.message });
  }
});

app.get('/api/results/:studentName', async (req, res) => {
  const studentName = decodeURIComponent(req.params.studentName || '');

  try {
    const rows = await allSql(
      'SELECT * FROM results WHERE LOWER(student_name) = LOWER(?) ORDER BY created_at DESC',
      [String(studentName).trim()]
    );

    return res.json({ results: rows });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch results.', error: error.message });
  }
});

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Public CGPA server running on http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.error('Database initialization failed:', err.message);
  process.exit(1);
});
