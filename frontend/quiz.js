const userId = "dev";
const topic = localStorage.getItem("topic");

let currentQuestion = null;
let timer;
let timeLeft = 15;

let isAnswered = false;
let isLoading = false; // 🔥 NEW

// ===== START GAME =====
async function startGame() {
  try {
    await fetch("http://localhost:3000/api/game/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, topic })
    });

    loadQuestion();

  } catch (err) {
    console.error(err);
  }
}

startGame();


// ===== LOAD QUESTION =====
async function loadQuestion() {

  if (isLoading) return; // 🔥 prevent double load
  isLoading = true;

  isAnswered = false;

  try {
    const res = await fetch(
      `http://localhost:3000/api/game/question?userId=${userId}`
    );

    const data = await res.json();

    if (!data || data.message) {
      endGame();
      return;
    }

    currentQuestion = data;

    // 🔥 smooth transition (no blink)
    const qEl = document.getElementById("question");
    const optionsDiv = document.getElementById("options");

    qEl.style.opacity = 0;
    optionsDiv.style.opacity = 0;

    setTimeout(() => {

      qEl.innerText = data.question;
      optionsDiv.innerHTML = "";

      data.options.forEach(opt => {
        const btn = document.createElement("button");
        btn.className = "option";
        btn.innerText = opt;

        btn.onclick = () => {
          if (!isAnswered && !isLoading) {
            submitAnswer(opt);
          }
        };

        optionsDiv.appendChild(btn);
      });

      qEl.style.opacity = 1;
      optionsDiv.style.opacity = 1;

      startTimer();
      isLoading = false;

    }, 200);

  } catch (err) {
    console.error(err);
    isLoading = false;
  }
}


// ===== TIMER =====
function startTimer() {

  clearInterval(timer);
  timeLeft = 15;

  const timerEl = document.getElementById("timer");
  timerEl.innerText = timeLeft;
  timerEl.style.color = "#00f5ff";

  timer = setInterval(() => {

    if (isAnswered || isLoading) {
      clearInterval(timer);
      return;
    }

    timeLeft--;
    timerEl.innerText = timeLeft;

    if (timeLeft <= 5) timerEl.style.color = "red";

    if (timeLeft <= 0) {
      clearInterval(timer);
      if (!isAnswered) submitAnswer("TIME_UP");
    }

  }, 1000);
}


// ===== SUBMIT ANSWER =====
async function submitAnswer(answer) {

  if (isAnswered || isLoading) return;

  isAnswered = true;
  isLoading = true;

  clearInterval(timer);

  try {
    const res = await fetch("http://localhost:3000/api/game/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        questionId: currentQuestion.id,
        selectedAnswer: answer
      })
    });

    const data = await res.json();

    if (!data) return;

    highlightAnswer(answer, data.correctAnswer);

    // 🔥 FORCE UPDATE UI
    document.getElementById("score").innerText = data.updatedScore;
    document.getElementById("health").innerText = data.updatedHealth;

    document.querySelectorAll(".option").forEach(btn => btn.disabled = true);

    setTimeout(() => {
      if (data.gameOver) {
        endGame();
      } else {
        isLoading = false;
        loadQuestion();
      }
    }, 1200);

  } catch (err) {
    console.error(err);
    isLoading = false;
  }
}


// ===== HIGHLIGHT =====
function highlightAnswer(selected, correct) {
  const buttons = document.querySelectorAll(".option");

  buttons.forEach(btn => {
    if (btn.innerText === correct) btn.classList.add("correct");
    if (btn.innerText === selected && selected !== correct) {
      btn.classList.add("wrong");
    }
  });
}


// ===== END =====
function endGame() {
  localStorage.setItem("finalScore", document.getElementById("score").innerText);
  window.location.href = "result.html";
}