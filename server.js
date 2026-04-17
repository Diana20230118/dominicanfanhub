const express = require('express');
const session = require('express-session');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const db = new sqlite3.Database('./database.db');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: 'secret-key',
  resave: false,
  saveUninitialized: false
}));

app.use(express.static(path.join(__dirname, 'public')));

// =======================
// DATABASE
// =======================
db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario TEXT UNIQUE,
  fecha TEXT,
  correo TEXT,
  telefono TEXT,
  password TEXT,
  score INTEGER
)`);

// =======================
// 20 QUESTIONS
// =======================
const questions = [
  { question: "¿Cuántos colores tiene la bandera dominicana?", options: ["4","2","3","5"], correctIndex: 0 },
  { question: "¿Qué es el mangú?", options: ["puré de plátanos verdes","bebida","postre","sopa"], correctIndex: 0 },
  { question: "¿Cuál es la música típica?", options: ["merengue","rock","jazz","techno"], correctIndex: 0 },
  { question: "¿Qué país hace frontera?", options: ["Haití","Cuba","Puerto Rico","Jamaica"], correctIndex: 0 },
  { question: "¿Qué es una guagua?", options: ["autobús","fruta","casa","bicicleta"], correctIndex: 0 },
  { question: "¿Qué es un colmado?", options: ["tienda","escuela","hospital","playa"], correctIndex: 0 },
  { question: "¿Qué significa vaina?", options: ["cosa","comida","persona","lugar"], correctIndex: 0 },
  { question: "¿Quién es dominicano?", options: ["Juan Luis Guerra","Bad Bunny","Maluma","Daddy Yankee"], correctIndex: 0 },
  { question: "¿Qué es La Bandera?", options: ["arroz, habichuela y carne","pizza","hamburguesa","taco"], correctIndex: 0 },
  { question: "¿Padres de la patria?", options: ["Duarte, Sánchez y Mella","otros","otros","otros"], correctIndex: 0 },

  { question: "¿Qué significa chin?", options: ["poquito","mucho","nada","todo"], correctIndex: 0 },
  { question: "¿Qué es merengue?", options: ["música","deporte","comida","ropa"], correctIndex: 0 },
  { question: "¿Qué es bachata?", options: ["música","bebida","postre","ciudad"], correctIndex: 0 },
  { question: "¿Qué es colmado?", options: ["tienda","escuela","hospital","plaza"], correctIndex: 0 },
  { question: "Capital RD?", options: ["Santo Domingo","Santiago","La Vega","Romana"], correctIndex: 0 },
  { question: "¿Qué es béisbol?", options: ["deporte","comida","baile","idioma"], correctIndex: 0 },
  { question: "¿Qué es motoconcho?", options: ["moto taxi","carro","avión","barco"], correctIndex: 0 },
  { question: "¿Qué es yuca?", options: ["tubérculo","fruta","carne","bebida"], correctIndex: 0 },
  { question: "¿Idioma oficial?", options: ["español","inglés","francés","italiano"], correctIndex: 0 },
  { question: "¿Qué es machete?", options: ["herramienta","comida","ropa","juego"], correctIndex: 0 }
];

// shuffle real
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// =======================
// LOGIN
// =======================
app.post('/login', (req, res) => {
  const { usuario, fecha, correo, telefono, password } = req.body;

  db.run(
    `INSERT INTO users (usuario, fecha, correo, telefono, password) VALUES (?, ?, ?, ?, ?)`,
    [usuario, fecha, correo, telefono, password],
    function (err) {

      if (err && err.message.includes("UNIQUE")) {
        db.get(`SELECT id, usuario FROM users WHERE usuario = ?`, [usuario], (e, row) => {
          req.session.userId = row.id;
          req.session.nombre = row.usuario;
          res.json({ success: true });
        });
        return;
      }

      req.session.userId = this.lastID;
      req.session.nombre = usuario;

      res.json({ success: true });
    }
  );
});

// =======================
// GET 10 RANDOM QUESTIONS
// =======================
app.get('/questions', (req, res) => {
  const selected = shuffle(questions).slice(0, 10);

  req.session.quizQuestions = selected;

  console.log("Enviadas:", selected.length);

  res.json(selected);
});

// =======================
// SUBMIT QUIZ
// =======================
app.post('/submit', (req, res) => {
  const { answers } = req.body;
  const quiz = req.session.quizQuestions;

  if (!quiz || !answers) {
    return res.status(400).json({ error: "No quiz" });
  }

  let score = 0;

  quiz.forEach((q, i) => {
    if (answers[i] === q.correctIndex) {
      score++;
    }
  });

  const percentage = Math.round((score / quiz.length) * 100);

  db.run(
    `UPDATE users SET score = ? WHERE id = ?`,
    [percentage, req.session.userId]
  );

  res.json({
    score,
    total: quiz.length,
    percentage,
    passed: percentage >= 68,
    nombre: req.session.nombre
  });
});

// =======================
app.listen(3000, () => console.log("http://localhost:3000"));