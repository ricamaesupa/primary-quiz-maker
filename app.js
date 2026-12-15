"use strict";

/* Primary Quiz Maker
   References (design inspiration only, not affiliated):
   Kahoot! https://kahoot.it/ · Baamboozle https://www.baamboozle.com/
   AdaptedMind https://www.adaptedmind.com/Math-Worksheets.html */

const QUIZ_KEY = "pqm-quizzes-v1";
const RESULT_KEY = "pqm-results-v1";
const SHAPES = ["▲", "◆", "●", "■"];
const SUBJECT_ICONS = { Math: "🔢", English: "📖", Science: "🔬", Computer: "💻" };

function starsFor(correct, total) {
  if (!total) return 0;
  const pct = correct / total;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  return 1;
}
function starRow(n) {
  let out = "";
  for (let i = 0; i < 3; i++) out += i < n ? "⭐" : '<span class="dim">☆</span>';
  return out;
}
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

const SAMPLE_QUIZZES = [
  {
    id: "sample-math", title: "Sample: Multiplication Facts", subject: "Math",
    grade: "Primary 3", standard: "Cambridge", topic: "Multiplication",
    objective: "Sample quiz — edit this objective to match your curriculum.",
    questions: [
      { text: "What is 6 × 7?", choices: ["36", "42", "48", "56"], correct: 1, time: 20, points: 1000, explanation: "6 × 7 = 42." },
      { text: "What is 9 × 4?", choices: ["32", "34", "36", "40"], correct: 2, time: 20, points: 1000, explanation: "9 × 4 = 36." },
      { text: "Which number is half of 50?", choices: ["20", "25", "30", "100"], correct: 1, time: 20, points: 1000, explanation: "50 ÷ 2 = 25." },
      { text: "What is 15 + 28?", choices: ["33", "43", "45", "53"], correct: 1, time: 20, points: 1000, explanation: "15 + 28 = 43." },
      { text: "How many sides does a hexagon have?", choices: ["5", "6", "7", "8"], correct: 1, time: 20, points: 1000, explanation: "A hexagon has 6 sides." }
    ]
  },
  {
    id: "sample-english", title: "Sample: Grammar Basics", subject: "English",
    grade: "Primary 2", standard: "US", topic: "Grammar",
    objective: "Sample quiz — edit this objective to match your curriculum.",
    questions: [
      { text: "Which word is a noun?", choices: ["run", "happy", "dog", "quickly"], correct: 2, time: 20, points: 1000, explanation: "A noun names a person, place, or thing. Dog is a thing." },
      { text: "Choose the correct sentence.", choices: ["She go to school.", "She goes to school.", "She going school.", "She gone school."], correct: 1, time: 20, points: 1000, explanation: "With she, the verb takes -s: She goes." },
      { text: "What is the opposite of hot?", choices: ["warm", "cold", "big", "fast"], correct: 1, time: 15, points: 1000, explanation: "The opposite of hot is cold." },
      { text: "Which word means more than one child?", choices: ["childs", "childes", "children", "child"], correct: 2, time: 20, points: 1000, explanation: "The plural of child is children." },
      { text: "Which punctuation ends a question?", choices: [".", ",", "!", "?"], correct: 3, time: 15, points: 1000, explanation: "A question ends with a question mark." }
    ]
  },
  {
    id: "sample-science", title: "Sample: Plants and Water", subject: "Science",
    grade: "Primary 4", standard: "IB", topic: "Living things",
    objective: "Sample quiz — edit this objective to match your curriculum.",
    questions: [
      { text: "What do plants need to make food?", choices: ["Moonlight", "Sunlight", "Sand", "Plastic"], correct: 1, time: 20, points: 1000, explanation: "Plants use sunlight, water, and air to make food." },
      { text: "Which part of the plant takes in water?", choices: ["Leaf", "Flower", "Root", "Stem"], correct: 2, time: 20, points: 1000, explanation: "Roots absorb water from the soil." },
      { text: "Water vapour cooling and turning back into liquid is called…", choices: ["evaporation", "condensation", "melting", "freezing"], correct: 1, time: 25, points: 1000, explanation: "Condensation is gas turning into liquid." },
      { text: "Which animal is a mammal?", choices: ["Shark", "Frog", "Dolphin", "Penguin"], correct: 2, time: 20, points: 1000, explanation: "Dolphins are mammals — they breathe air and feed milk to their young." },
      { text: "What force pulls objects toward Earth?", choices: ["Magnetism", "Friction", "Gravity", "Electricity"], correct: 2, time: 20, points: 1000, explanation: "Gravity pulls objects toward Earth." }
    ]
  },
  {
    id: "sample-computer", title: "Sample: Computer Basics", subject: "Computer",
    grade: "Primary 5", standard: "Cambridge", topic: "Computing basics",
    objective: "Sample quiz — edit this objective to match your curriculum.",
    questions: [
      { text: "Which device is used to type letters?", choices: ["Monitor", "Keyboard", "Printer", "Speaker"], correct: 1, time: 15, points: 1000, explanation: "A keyboard is an input device for typing." },
      { text: "In Scratch, what is a sprite?", choices: ["A drink", "A character or object", "A file name", "A password"], correct: 1, time: 20, points: 1000, explanation: "A sprite is a character or object you program in Scratch." },
      { text: "What should you do with your password?", choices: ["Share it with friends", "Write it on the board", "Keep it private", "Use your name"], correct: 2, time: 20, points: 1000, explanation: "Passwords are private — never share them." },
      { text: "Which of these is an output device?", choices: ["Mouse", "Microphone", "Monitor", "Scanner"], correct: 2, time: 20, points: 1000, explanation: "A monitor shows output from the computer." },
      { text: "A set of step-by-step instructions for a computer is called…", choices: ["a program", "a picture", "a folder", "a cable"], correct: 0, time: 20, points: 1000, explanation: "A program is a set of instructions a computer follows." }
    ]
  }
];

let quizzes = load(QUIZ_KEY, null);
if (!Array.isArray(quizzes)) { quizzes = SAMPLE_QUIZZES; save(QUIZ_KEY, quizzes); }
let results = load(RESULT_KEY, []);
let editingId = null;
let playState = null;
let timerId = null;

function load(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch (e) { return fallback; }
}
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function uid() { return "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function $(id) { return document.getElementById(id); }

function showView(name) {
  ["library", "editor", "play", "results"].forEach(function (v) {
    $("view-" + v).hidden = v !== name;
  });
  if (name !== "play") stopTimer();
  window.scrollTo(0, 0);
}
function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

/* ---------- Library ---------- */
function renderLibrary() {
  const search = $("filter-search").value.trim().toLowerCase();
  const subject = $("filter-subject").value;
  const grade = $("filter-grade").value;
  const standard = $("filter-standard").value;
  const list = quizzes.filter(function (q) {
    return (!subject || q.subject === subject) &&
      (!grade || q.grade === grade) &&
      (!standard || q.standard === standard) &&
      (!search || (q.title + " " + (q.topic || "")).toLowerCase().includes(search));
  });
  $("library-empty").hidden = list.length > 0;
  // Sync browse pills/chips with the filters.
  document.querySelectorAll("[data-grade-pill]").forEach(function (b) {
    b.classList.toggle("active", b.dataset.gradePill === grade);
  });
  document.querySelectorAll("[data-subject-chip]").forEach(function (b) {
    b.classList.toggle("active", b.dataset.subjectChip === subject);
  });
  const topics = [];
  quizzes.forEach(function (q) {
    if (q.topic && !topics.includes(q.topic)) topics.push(q.topic);
  });
  $("topic-chips").innerHTML = topics.length
    ? '<span class="grade-pills-label">🎯 Skills:</span>' + topics.map(function (t) {
        return '<button type="button" data-topic-chip="' + esc(t) + '"' +
          (search === t.toLowerCase() ? ' class="active"' : "") + ">" + esc(t) + "</button>";
      }).join("")
    : "";
  $("quiz-grid").innerHTML = list.map(function (q) {
    const mine = results.filter(function (r) { return r.quiz === q.title; });
    const bestPct = mine.length
      ? Math.max.apply(null, mine.map(function (r) { return r.total ? r.correct / r.total : 0; }))
      : 0;
    const bestStars = mine.length
      ? Math.max.apply(null, mine.map(function (r) { return starsFor(r.correct, r.total); }))
      : 0;
    return '<article class="card quiz-card subject-' + esc(q.subject) + '">' +
      '<div class="quiz-icon" aria-hidden="true">' + (SUBJECT_ICONS[q.subject] || "⭐") + "</div>" +
      '<div class="tags"><span class="tag tag-subject-' + esc(q.subject) + '">' + esc(q.subject) + "</span>" +
      '<span class="tag">' + esc(q.grade) + '</span><span class="tag">' + esc(q.standard) + "</span></div>" +
      "<h3>" + esc(q.title) +
      (bestPct >= 0.8 ? '<span class="mastered-badge">🏅 Mastered!</span>' : "") + "</h3>" +
      '<p class="meta">' + esc(q.topic || "General") + " · " + q.questions.length + " questions</p>" +
      '<p class="quiz-stars" title="Best stars so far">' + starRow(bestStars) +
      (mine.length ? ' <span class="meta">· played ' + mine.length + (mine.length === 1 ? " time" : " times") + "</span>"
                   : ' <span class="meta">· not played yet</span>') + "</p>" +
      (q.objective ? '<p class="objective">' + esc(q.objective) + "</p>" : "") +
      '<div class="card-actions">' +
      '<button class="btn btn-primary btn-small" data-act="play" data-id="' + q.id + '">▶ Play now!</button>' +
      '<button class="btn btn-ghost btn-small" data-act="edit" data-id="' + q.id + '">Edit</button>' +
      '<button class="btn btn-ghost btn-small" data-act="duplicate" data-id="' + q.id + '">Duplicate</button>' +
      '<button class="btn btn-danger-ghost btn-small" data-act="delete" data-id="' + q.id + '">Delete</button>' +
      "</div></article>";
  }).join("");
}

/* ---------- Editor ---------- */
function addQuestionField(data) {
  const tpl = $("question-template").content.cloneNode(true);
  const card = tpl.querySelector(".question-card");
  const choicesBox = tpl.querySelector(".choices");
  const q = data || { text: "", choices: ["", "", "", ""], correct: 0, time: 20, points: 1000, explanation: "" };
  tpl.querySelector(".f-text").value = q.text;
  tpl.querySelector(".f-time").value = q.time;
  tpl.querySelector(".f-points").value = q.points;
  tpl.querySelector(".f-explanation").value = q.explanation || "";
  for (let i = 0; i < 4; i++) {
    const row = document.createElement("div");
    row.className = "choice-row";
    row.innerHTML = '<span class="dot dot-' + i + '">' + SHAPES[i] + "</span>" +
      '<input type="radio" name="correct-' + uid() + '" class="f-correct" value="' + i + '"' +
      (q.correct === i ? " checked" : "") + ' title="Mark as correct answer">' +
      '<input type="text" class="f-choice" placeholder="Choice ' + (i + 1) + '">';
    row.querySelector(".f-choice").value = q.choices[i] || "";
    choicesBox.appendChild(row);
  }
  // Radios in one question must share a name so only one correct answer is picked.
  const groupName = "correct-" + uid();
  card.querySelectorAll(".f-correct").forEach(function (r) { r.name = groupName; });
  card.querySelector(".btn-remove-question").addEventListener("click", function () {
    card.remove(); renumberQuestions();
  });
  $("question-list").appendChild(tpl);
  renumberQuestions();
}
function renumberQuestions() {
  document.querySelectorAll("#question-list .question-card legend").forEach(function (el, i) {
    el.textContent = "Question " + (i + 1);
  });
}
function openEditor(quiz) {
  editingId = quiz ? quiz.id : null;
  $("editor-title").textContent = quiz ? "Edit Quiz" : "New Quiz";
  $("q-title").value = quiz ? quiz.title : "";
  $("q-subject").value = quiz ? quiz.subject : "Math";
  $("q-grade").value = quiz ? quiz.grade : "Primary 1";
  $("q-standard").value = quiz ? quiz.standard : "Cambridge";
  $("q-topic").value = quiz ? (quiz.topic || "") : "";
  $("q-objective").value = quiz ? (quiz.objective || "") : "";
  $("question-list").innerHTML = "";
  const qs = quiz && quiz.questions.length ? quiz.questions : [null];
  qs.forEach(addQuestionField);
  showView("editor");
}
function collectQuiz() {
  const questions = [];
  document.querySelectorAll("#question-list .question-card").forEach(function (card) {
    const choices = Array.from(card.querySelectorAll(".f-choice")).map(function (i) { return i.value.trim(); });
    const picked = card.querySelector(".f-correct:checked");
    questions.push({
      text: card.querySelector(".f-text").value.trim(),
      choices: choices,
      correct: picked ? Number(picked.value) : 0,
      time: Math.max(5, Number(card.querySelector(".f-time").value) || 20),
      points: Math.max(0, Number(card.querySelector(".f-points").value) || 0),
      explanation: card.querySelector(".f-explanation").value.trim()
    });
  });
  return {
    id: editingId || uid(),
    title: $("q-title").value.trim(),
    subject: $("q-subject").value,
    grade: $("q-grade").value,
    standard: $("q-standard").value,
    topic: $("q-topic").value.trim(),
    objective: $("q-objective").value.trim(),
    questions: questions
  };
}

/* ---------- Mixed Practice (personalised review) ---------- */
function buildMixedQuiz() {
  const subject = $("mixed-subject").value;
  const grade = $("mixed-grade").value;
  const count = Number($("mixed-count").value) || 10;
  const pool = [];
  quizzes.forEach(function (q) {
    if (subject && q.subject !== subject) return;
    if (grade && q.grade !== grade) return;
    q.questions.forEach(function (question) { pool.push(question); });
  });
  if (!pool.length) {
    alert("No questions found for that subject and grade yet. Create a quiz first!");
    return null;
  }
  return {
    id: "mixed-" + uid(),
    title: "Mixed Practice" + (subject ? ": " + subject : ""),
    subject: subject || "All subjects",
    grade: grade || "Primary 1–6",
    standard: "Mixed",
    topic: "Mixed review",
    objective: "",
    isMixed: true,
    questions: shuffle(pool).slice(0, Math.min(count, pool.length))
  };
}
function missedQuizFrom(quiz, answers) {
  const missed = quiz.questions.filter(function (q, i) {
    return answers[i] && answers[i].choice !== q.correct;
  });
  if (!missed.length) return null;
  return {
    id: "review-" + uid(),
    title: "Review: " + quiz.title.replace(/^Review: /, ""),
    subject: quiz.subject, grade: quiz.grade, standard: quiz.standard,
    topic: "Missed questions", objective: "", isMixed: true,
    questions: shuffle(missed)
  };
}

/* ---------- Play: mode picker ---------- */
function openPlay(quiz) {
  playState = { quiz: quiz };
  $("play-area").innerHTML =
    '<div class="play-head"><h2>' + esc(quiz.title) + "</h2>" +
    '<p class="muted">' + esc(quiz.subject) + " · " + esc(quiz.grade) + " · " +
    esc(quiz.standard) + " · " + quiz.questions.length + " questions</p></div>" +
    '<div class="mode-picker">' +
    '<button class="card mode-card mode-classic" data-mode="classic"><span class="mode-icon" aria-hidden="true">🚀</span><h3>Classic Quiz</h3>' +
    "<p>Race the timer! One question at a time with big colourful answer tiles and points. Best on the big screen.</p></button>" +
    '<button class="card mode-card mode-team" data-mode="team"><span class="mode-icon" aria-hidden="true">👥</span><h3>Team Grid</h3>' +
    "<p>Teams pick a mystery tile and answer together. No student devices needed — just teamwork!</p></button>" +
    '<button class="card mode-card mode-worksheet" data-mode="worksheet"><span class="mode-icon" aria-hidden="true">✏️</span><h3>Worksheet</h3>' +
    "<p>Print this quiz as a practice sheet to write on, with an optional answer key for the teacher.</p></button>" +
    "</div>" +
    '<div class="center-actions"><button class="btn btn-ghost" id="play-back">← Back to library</button></div>';
  $("play-back").addEventListener("click", function () { showView("library"); });
  document.querySelectorAll("[data-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.dataset.mode === "classic") startClassic(quiz);
      if (btn.dataset.mode === "team") startTeam(quiz);
      if (btn.dataset.mode === "worksheet") showWorksheet(quiz);
    });
  });
  showView("play");
}

/* ---------- Play: Classic (Kahoot!-inspired) ---------- */
function startClassic(quiz) {
  playState = { quiz: quiz, index: 0, score: 0, answers: [], name: "" };
  showView("play");
  $("play-area").innerHTML =
    '<div class="card" style="max-width:520px;margin:0 auto;text-align:center">' +
    "<h2>" + esc(quiz.title) + "</h2>" +
    '<label>Player or team name<input id="player-name" placeholder="e.g. Team Star"></label>' +
    '<div class="center-actions"><button class="btn btn-primary" id="classic-start">Start game</button>' +
    '<button class="btn btn-ghost" id="classic-back">Back</button></div></div>';
  $("classic-back").addEventListener("click", function () {
    if (quiz.isMixed) { renderLibrary(); showView("library"); }
    else openPlay(quiz);
  });
  $("classic-start").addEventListener("click", function () {
    playState.name = $("player-name").value.trim() || "Player";
    showClassicQuestion();
  });
}
function showClassicQuestion() {
  const quiz = playState.quiz;
  const q = quiz.questions[playState.index];
  let remaining = q.time;
  $("play-area").innerHTML =
    '<p class="score-line">Question ' + (playState.index + 1) + " of " + quiz.questions.length +
    " · Score: " + playState.score + "</p>" +
    '<div class="timer-bar"><div class="timer-fill" id="timer-fill" style="width:100%"></div></div>' +
    '<p class="timer-text" id="timer-text">' + remaining + "</p>" +
    '<p class="question-text">' + esc(q.text) + "</p>" +
    '<div class="answer-grid">' + q.choices.map(function (c, i) {
      return '<button class="answer-tile tile-' + i + '" data-choice="' + i + '">' +
        SHAPES[i] + "  " + esc(c) + "</button>";
    }).join("") + "</div><div id='classic-feedback'></div>";
  document.querySelectorAll(".answer-tile").forEach(function (tile) {
    tile.addEventListener("click", function () {
      answerClassic(Number(tile.dataset.choice), remaining);
    });
  });
  stopTimer();
  timerId = setInterval(function () {
    remaining -= 1;
    const fill = $("timer-fill"), text = $("timer-text");
    if (!fill || !text) { stopTimer(); return; }
    fill.style.width = Math.max(0, (remaining / q.time) * 100) + "%";
    text.textContent = Math.max(0, remaining);
    if (remaining <= 0) answerClassic(-1, 0);
  }, 1000);
}
function answerClassic(choice, remaining) {
  stopTimer();
  const quiz = playState.quiz;
  const q = quiz.questions[playState.index];
  const isCorrect = choice === q.correct;
  const earned = isCorrect ? Math.round(q.points * (0.5 + 0.5 * (remaining / q.time))) : 0;
  playState.score += earned;
  playState.answers.push({ question: q.text, choice: choice, correct: q.correct, earned: earned });
  document.querySelectorAll(".answer-tile").forEach(function (tile, i) {
    tile.disabled = true;
    if (i === q.correct) tile.classList.add("correct");
    else if (i === choice) tile.classList.add("wrong");
  });
  const last = playState.index === quiz.questions.length - 1;
  $("classic-feedback").innerHTML =
    '<p class="feedback">' + (choice === -1 ? "⏰ Time's up!" : isCorrect ? "🎉 Correct! +" + earned + " points ⭐" : "💪 Not quite — good try!") + "</p>" +
    (q.explanation ? '<p class="explanation">' + esc(q.explanation) + "</p>" : "") +
    '<div class="center-actions"><button class="btn btn-primary" id="classic-next">' +
    (last ? "See results" : "Next question") + "</button></div>";
  $("classic-next").addEventListener("click", function () {
    if (last) finishClassic();
    else { playState.index += 1; showClassicQuestion(); }
  });
}
function finishClassic() {
  const quiz = playState.quiz;
  const max = quiz.questions.reduce(function (s, q) { return s + q.points; }, 0);
  const correctCount = playState.answers.filter(function (a) { return a.choice === a.correct; }).length;
  results.unshift({
    date: new Date().toISOString(), name: playState.name, quiz: quiz.title,
    subject: quiz.subject, grade: quiz.grade, score: playState.score, max: max,
    correct: correctCount, total: quiz.questions.length
  });
  save(RESULT_KEY, results);
  const earnedStars = starsFor(correctCount, quiz.questions.length);
  const review = missedQuizFrom(quiz, playState.answers);
  $("play-area").innerHTML =
    '<div class="card" style="text-align:center"><h2>🏆 Well done, ' + esc(playState.name) + "! 🎉</h2>" +
    '<p class="finish-stars">' + starRow(earnedStars) + "</p>" +
    '<p class="question-text">⭐ ' + playState.score + " points ⭐</p>" +
    '<p class="muted">You got ' + correctCount + " of " + quiz.questions.length + " correct" +
    (correctCount / quiz.questions.length >= 0.8 ? " — skill mastered! 🏅" : ". Great job!") + "</p>" +
    (review
      ? '<p class="muted">🦉 Professor Hoot says: practice the ' + review.questions.length +
        " you missed and you'll master them in no time!</p>"
      : '<p class="muted">🦉 Professor Hoot says: perfect — nothing missed!</p>') +
    '<div class="center-actions">' +
    (review ? '<button class="btn btn-primary" id="review-missed">🎯 Practice my missed questions</button>' +
              '<button class="btn btn-ghost" id="review-worksheet">✏️ Print missed worksheet</button>' : "") +
    '<button class="btn ' + (review ? "btn-ghost" : "btn-primary") + '" id="again">Play again</button>' +
    '<button class="btn btn-ghost" id="to-library">Back to library</button></div></div>';
  if (review) {
    $("review-missed").addEventListener("click", function () { startClassic(review); });
    $("review-worksheet").addEventListener("click", function () { showWorksheet(review); });
  }
  $("again").addEventListener("click", function () {
    startClassic(quiz.isMixed && quiz.title.indexOf("Mixed Practice") === 0
      ? (buildMixedQuiz() || quiz) : quiz);
  });
  $("to-library").addEventListener("click", function () { renderLibrary(); showView("library"); });
}

/* ---------- Play: Team Grid (Baamboozle-inspired) ---------- */
function startTeam(quiz) {
  playState = {
    quiz: quiz, used: quiz.questions.map(function () { return false; }),
    teams: [{ name: "⭐ Team Star", score: 0 }, { name: "🚀 Team Rocket", score: 0 }], turn: 0
  };
  renderTeamGrid();
}
function teamScoresHtml() {
  return '<div class="team-scores">' + playState.teams.map(function (t, i) {
    return '<span class="team-score' + (playState.turn === i ? " turn" : "") + '">' +
      esc(t.name) + ": " + t.score + "</span>";
  }).join("") + "</div>";
}
function renderTeamGrid() {
  const quiz = playState.quiz;
  const done = playState.used.every(Boolean);
  $("play-area").innerHTML =
    '<div class="play-head"><h2>' + esc(quiz.title) + "</h2>" +
    '<p class="muted">' + (done ? "All tiles played!" :
      esc(playState.teams[playState.turn].name) + ", pick a tile.") + "</p></div>" +
    teamScoresHtml() +
    '<div class="team-grid">' + quiz.questions.map(function (q, i) {
      return '<button class="team-tile' + (playState.used[i] ? " used" : "") +
        '" data-tile="' + i + '"' + (playState.used[i] ? " disabled" : "") + ">" + (i + 1) + "</button>";
    }).join("") + "</div>" +
    '<div class="center-actions"><button class="btn btn-ghost" id="team-restart">Restart</button>' +
    '<button class="btn btn-ghost" id="team-back">Back</button></div>';
  document.querySelectorAll("[data-tile]").forEach(function (tile) {
    tile.addEventListener("click", function () { showTeamQuestion(Number(tile.dataset.tile)); });
  });
  $("team-restart").addEventListener("click", function () { startTeam(quiz); });
  $("team-back").addEventListener("click", function () { openPlay(quiz); });
}
function showTeamQuestion(i) {
  const quiz = playState.quiz;
  const q = quiz.questions[i];
  playState.used[i] = true;
  $("play-area").innerHTML =
    teamScoresHtml() +
    '<p class="score-line">' + esc(playState.teams[playState.turn].name) + " · " + q.points + " points</p>" +
    '<p class="question-text">' + esc(q.text) + "</p>" +
    '<div class="answer-grid">' + q.choices.map(function (c, j) {
      return '<button class="answer-tile tile-' + j + '" data-choice="' + j + '">' +
        SHAPES[j] + "  " + esc(c) + "</button>";
    }).join("") + "</div><div id='team-feedback'></div>";
  document.querySelectorAll(".answer-tile").forEach(function (tile) {
    tile.addEventListener("click", function () {
      const choice = Number(tile.dataset.choice);
      const isCorrect = choice === q.correct;
      if (isCorrect) playState.teams[playState.turn].score += q.points;
      document.querySelectorAll(".answer-tile").forEach(function (t, j) {
        t.disabled = true;
        if (j === q.correct) t.classList.add("correct");
        else if (j === choice) t.classList.add("wrong");
      });
      $("team-feedback").innerHTML =
        '<p class="feedback">' + (isCorrect ?
          "🎉 Correct! " + esc(playState.teams[playState.turn].name) + " +" + q.points + " ⭐" : "💪 Not quite — good try!") + "</p>" +
        (q.explanation ? '<p class="explanation">' + esc(q.explanation) + "</p>" : "") +
        '<div class="center-actions"><button class="btn btn-primary" id="team-next">Back to grid</button></div>';
      $("team-next").addEventListener("click", function () {
        playState.turn = (playState.turn + 1) % playState.teams.length;
        renderTeamGrid();
      });
    });
  });
}

/* ---------- Worksheet (AdaptedMind-inspired) ---------- */
function showWorksheet(quiz) {
  $("play-area").innerHTML =
    '<div class="center-actions no-print">' +
    '<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="ws-key" style="width:auto;margin:0"> Show answer key</label>' +
    '<button class="btn btn-primary" id="ws-print">🖨️ Print worksheet</button>' +
    '<button class="btn btn-ghost" id="ws-shuffle">🔀 Shuffle questions</button>' +
    '<button class="btn btn-ghost" id="ws-back">Back</button></div>' +
    '<div class="card worksheet"><h2>' + esc(quiz.title) + "</h2>" +
    '<p class="muted">' + esc(quiz.subject) + " · " + esc(quiz.grade) + " · " + esc(quiz.standard) +
    (quiz.topic ? " · " + esc(quiz.topic) : "") + "</p>" +
    "<p>Name: ______________________ &nbsp; Date: ______________________</p><ol>" +
    quiz.questions.map(function (q) {
      return "<li><strong>" + esc(q.text) + "</strong>" +
        '<ul class="ws-choices">' + q.choices.map(function (c, i) {
          return "<li>" + "ABCD"[i] + ". " + esc(c) + "</li>";
        }).join("") + '</ul><div class="answer-line"></div></li>';
    }).join("") + "</ol>" +
    '<div id="ws-answers" hidden><h3>Answer key</h3><ol>' +
    quiz.questions.map(function (q) {
      return "<li>" + "ABCD"[q.correct] + ". " + esc(q.choices[q.correct]) +
        (q.explanation ? " — " + esc(q.explanation) : "") + "</li>";
    }).join("") + "</ol></div></div>";
  $("ws-key").addEventListener("change", function (e) { $("ws-answers").hidden = !e.target.checked; });
  $("ws-print").addEventListener("click", function () { window.print(); });
  $("ws-shuffle").addEventListener("click", function () {
    const copy = Object.assign({}, quiz, { questions: shuffle(quiz.questions) });
    showWorksheet(copy);
  });
  $("ws-back").addEventListener("click", function () { openPlay(quiz); });
}

/* ---------- Results ---------- */
function renderResults() {
  if (!results.length) {
    $("results-summary").innerHTML = "";
    $("results-list").innerHTML = '<p class="empty">🦉 No stars yet. Play a Classic Quiz or Mixed Practice to start earning!</p>';
    return;
  }
  const totalStars = results.reduce(function (s, r) { return s + starsFor(r.correct, r.total); }, 0);
  const avgPct = Math.round(100 * results.reduce(function (s, r) {
    return s + (r.total ? r.correct / r.total : 0);
  }, 0) / results.length);
  const masteredTitles = {};
  results.forEach(function (r) {
    if (r.total && r.correct / r.total >= 0.8) masteredTitles[r.quiz] = true;
  });
  const subjects = ["Math", "English", "Science", "Computer"];
  const bars = subjects.map(function (subject) {
    const mine = results.filter(function (r) { return r.subject === subject; });
    if (!mine.length) return "";
    const pct = Math.round(100 * mine.reduce(function (s, r) {
      return s + (r.total ? r.correct / r.total : 0);
    }, 0) / mine.length);
    return '<div class="row"><span>' + (SUBJECT_ICONS[subject] || "") + " " + subject + "</span>" +
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      "<span>" + pct + "%</span></div>";
  }).join("");
  $("results-summary").innerHTML =
    '<div class="stat-grid">' +
    '<div class="stat-card"><span class="stat-num">⭐ ' + totalStars + '</span><span class="stat-label">Stars earned</span></div>' +
    '<div class="stat-card"><span class="stat-num">' + results.length + '</span><span class="stat-label">Quizzes played</span></div>' +
    '<div class="stat-card"><span class="stat-num">' + avgPct + '%</span><span class="stat-label">Average correct</span></div>' +
    '<div class="stat-card"><span class="stat-num">🏅 ' + Object.keys(masteredTitles).length + '</span><span class="stat-label">Skills mastered</span></div>' +
    "</div>" +
    (bars ? '<h3>Progress by subject</h3><div class="subject-progress">' + bars + "</div>" : "");
  $("results-list").innerHTML = '<table class="results-table"><thead><tr>' +
    "<th>Date</th><th>Player</th><th>Quiz</th><th>Subject</th><th>Grade</th><th>Correct</th><th>Score</th>" +
    "</tr></thead><tbody>" + results.map(function (r) {
      return "<tr><td>" + esc(new Date(r.date).toLocaleDateString()) + "</td><td>" + esc(r.name) +
        "</td><td>" + esc(r.quiz) + "</td><td>" + esc(r.subject) + "</td><td>" + esc(r.grade) +
        "</td><td>" + r.correct + "/" + r.total + "</td><td>" + r.score + "</td></tr>";
    }).join("") + "</tbody></table>";
}

/* ---------- Events ---------- */
$("nav-library").addEventListener("click", function () { renderLibrary(); showView("library"); });
$("nav-results").addEventListener("click", function () { renderResults(); showView("results"); });
$("nav-new").addEventListener("click", function () { openEditor(null); });
["filter-search", "filter-subject", "filter-grade", "filter-standard"].forEach(function (id) {
  $(id).addEventListener("input", renderLibrary);
});
$("hero-mixed").addEventListener("click", function () {
  $("mixed-card").scrollIntoView({ behavior: "smooth", block: "center" });
});
$("hero-create").addEventListener("click", function () { openEditor(null); });
$("btn-mixed").addEventListener("click", function () {
  const mixed = buildMixedQuiz();
  if (mixed) startClassic(mixed);
});
document.querySelectorAll("[data-grade-pill]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    $("filter-grade").value = btn.dataset.gradePill;
    renderLibrary();
  });
});
document.querySelectorAll("[data-subject-chip]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const current = $("filter-subject").value;
    $("filter-subject").value = current === btn.dataset.subjectChip ? "" : btn.dataset.subjectChip;
    renderLibrary();
  });
});
$("topic-chips").addEventListener("click", function (e) {
  const btn = e.target.closest("[data-topic-chip]");
  if (!btn) return;
  const current = $("filter-search").value.trim().toLowerCase();
  $("filter-search").value = current === btn.dataset.topicChip.toLowerCase() ? "" : btn.dataset.topicChip;
  renderLibrary();
});
$("quiz-grid").addEventListener("click", function (e) {
  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const quiz = quizzes.find(function (q) { return q.id === btn.dataset.id; });
  if (!quiz) return;
  if (btn.dataset.act === "play") openPlay(quiz);
  if (btn.dataset.act === "edit") openEditor(quiz);
  if (btn.dataset.act === "duplicate") {
    const copy = JSON.parse(JSON.stringify(quiz));
    copy.id = uid(); copy.title = quiz.title + " (copy)";
    quizzes.unshift(copy); save(QUIZ_KEY, quizzes); renderLibrary();
  }
  if (btn.dataset.act === "delete" && confirm('Delete "' + quiz.title + '"?')) {
    quizzes = quizzes.filter(function (q) { return q.id !== quiz.id; });
    save(QUIZ_KEY, quizzes); renderLibrary();
  }
});
$("btn-add-question").addEventListener("click", function () { addQuestionField(null); });
$("btn-cancel-edit").addEventListener("click", function () { renderLibrary(); showView("library"); });
$("quiz-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const quiz = collectQuiz();
  if (!quiz.questions.length) { alert("Add at least one question."); return; }
  const i = quizzes.findIndex(function (q) { return q.id === quiz.id; });
  if (i >= 0) quizzes[i] = quiz; else quizzes.unshift(quiz);
  save(QUIZ_KEY, quizzes);
  renderLibrary(); showView("library");
});
$("btn-clear-results").addEventListener("click", function () {
  if (confirm("Clear all saved results?")) {
    results = []; save(RESULT_KEY, results); renderResults();
  }
});
$("btn-export").addEventListener("click", function () {
  const blob = new Blob([JSON.stringify(quizzes, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "primary-quiz-maker-quizzes.json";
  a.click();
  URL.revokeObjectURL(a.href);
});
$("input-import").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;
  file.text().then(function (text) {
    try {
      const data = JSON.parse(text);
      if (!Array.isArray(data)) throw new Error("not a list");
      quizzes = data; save(QUIZ_KEY, quizzes); renderLibrary();
      alert("Imported " + data.length + " quizzes.");
    } catch (err) { alert("That file is not a valid quiz export."); }
  });
});

renderLibrary();
showView("library");
