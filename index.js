
const gameArea = document.getElementById("gameArea");

const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const bestText = document.getElementById("best");

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOver");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

const finalScore = document.getElementById("finalScore");

let score = 0;
let timeLeft = 30;
let bestScore = Number(localStorage.getItem("balloonBest")) || 0;

let running = false;
let balloons = [];

let spawnInterval;
let timerInterval;
let animationId;

const colors = [
  "#ff3838",
  "#ffb800",
  "#8e44ff",
  "#00c853",
  "#ff55b5",
  "#2196f3",
  "#ff7043"
];

bestText.textContent = bestScore;

// Start game
function startGame() {

  clearInterval(spawnInterval);
  clearInterval(timerInterval);
  cancelAnimationFrame(animationId);

  balloons.forEach(balloon => balloon.element.remove());
  balloons = [];

  score = 0;
  timeLeft = 30;

  scoreText.textContent = score;
  timerText.textContent = timeLeft;

  running = true;

  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");

  // Create balloons
  createBalloon();

  spawnInterval = setInterval(() => {
    if (running) {
      createBalloon();
    }
  }, 650);

  // Countdown timer
  timerInterval = setInterval(() => {

    if (!running) return;

    timeLeft--;
    timerText.textContent = timeLeft;

    if (timeLeft <= 0) {
      endGame();
    }

  }, 1000);

  lastTime = performance.now();
  animationId = requestAnimationFrame(moveBalloons);
}

// Create balloon
function createBalloon() {

  if (!running) return;

  const balloon = document.createElement("div");
  balloon.className = "balloon";

  const color = colors[Math.floor(Math.random() * colors.length)];

  balloon.style.backgroundColor = color;

  const maxX = gameArea.clientWidth - 50;
  const x = Math.random() * Math.max(0, maxX);

  balloon.style.left = x + "px";
  balloon.style.top = gameArea.clientHeight + "px";

  gameArea.appendChild(balloon);

  const speed = 1.5 + Math.random() * 2;

  const balloonData = {
    element: balloon,
    x: x,
    y: gameArea.clientHeight,
    speed: speed
  };

  balloons.push(balloonData);

  // Pop balloon on click or touch
  balloon.addEventListener("pointerdown", (event) => {
    event.preventDefault();

    if (!running) return;

    popBalloon(balloonData);
  });
}

// Pop balloon
function popBalloon(balloonData) {

  if (!running) return;

  score += 10;
  scoreText.textContent = score;

  const effect = document.createElement("div");
  effect.className = "pop-effect";
  effect.textContent = "+10";

  effect.style.left = balloonData.x + "px";
  effect.style.top = balloonData.y + "px";

  gameArea.appendChild(effect);

  setTimeout(() => effect.remove(), 500);

  balloonData.element.remove();

  balloons = balloons.filter(item => item !== balloonData);
}

// Move balloons
let lastTime = 0;

function moveBalloons(timestamp) {

  if (!running) return;

  const delta = Math.min((timestamp - lastTime) / 16.67, 2);
  lastTime = timestamp;

  for (let i = balloons.length - 1; i >= 0; i--) {

    const balloon = balloons[i];

    balloon.y -= balloon.speed * delta;

    balloon.element.style.top = balloon.y + "px";

    // Remove balloon after it leaves the screen
    if (balloon.y < -70) {

      balloon.element.remove();
      balloons.splice(i, 1);

    }
  }

  animationId = requestAnimationFrame(moveBalloons);
}

// End game
function endGame() {

  running = false;

  clearInterval(spawnInterval);
  clearInterval(timerInterval);
  cancelAnimationFrame(animationId);

  finalScore.textContent = score;

  if (score > bestScore) {
    bestScore = score;

    localStorage.setItem("balloonBest", bestScore);
    bestText.textContent = bestScore;
  }

  balloons.forEach(balloon => balloon.element.remove());
  balloons = [];

  gameOverScreen.classList.remove("hidden");
}

// Buttons
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);
