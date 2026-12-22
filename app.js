const dice = document.querySelector("#dice");
const rollButton = document.querySelector("#rollButton");
const historyList = document.querySelector("#historyList");
const clearHistory = document.querySelector("#clearHistory");
const predictionValue = document.querySelector("#predictionValue");
const confidenceBar = document.querySelector("#confidenceBar");
const confidenceValue = document.querySelector("#confidenceValue");
const totalRolls = document.querySelector("#totalRolls");
const averageRoll = document.querySelector("#averageRoll");
const mostFrequent = document.querySelector("#mostFrequent");
const themeToggle = document.querySelector("#themeToggle");
const soundToggle = document.querySelector("#soundToggle");

const rolls = [];
let rolling = false;
let soundEnabled = true;

dice.dataset.face = "1";

function randomRoll() {
  return Math.floor(Math.random() * 6) + 1;
}

function formatTime(date) {
  return date.toLocaleTimeString("sk-SK", { hour: "2-digit", minute: "2-digit" });
}

function playTick() {
  if (!soundEnabled) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.value = 160;
  gain.gain.setValueAtTime(0.035, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.09);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.09);
}

function updateStats() {
  totalRolls.textContent = rolls.length;

  if (!rolls.length) {
    averageRoll.textContent = "—";
    mostFrequent.textContent = "—";
    predictionValue.textContent = "—";
    confidenceValue.textContent = "0%";
    confidenceBar.style.width = "0%";
    historyList.innerHTML = '<div class="history-empty">Zatiaľ nemáš žiadne hody</div>';
    return;
  }

  const average = rolls.reduce((sum, value) => sum + value, 0) / rolls.length;
  averageRoll.textContent = average.toFixed(1);

  const counts = Array.from({ length: 6 }, (_, index) => ({
    value: index + 1,
    count: rolls.filter((roll) => roll === index + 1).length
  }));
  const highest = Math.max(...counts.map((item) => item.count));
  const frequent = counts
    .filter((item) => item.count === highest)
    .map((item) => item.value)
    .join(", ");
  mostFrequent.textContent = frequent;

  const next = randomRoll();
  const confidence = Math.round(16 + Math.random() * 18);
  predictionValue.textContent = next;
  confidenceValue.textContent = `${confidence}%`;
  confidenceBar.style.width = `${confidence}%`;
}

function addHistory(value) {
  const empty = historyList.querySelector(".history-empty");
  if (empty) empty.remove();

  const item = document.createElement("div");
  item.className = "history-item";
  item.innerHTML = `
    <span class="history-die">${value}</span>
    <span class="history-name">Klasický hod</span>
    <time class="history-time">${formatTime(new Date())}</time>
  `;
  historyList.prepend(item);
}

rollButton.addEventListener("click", () => {
  if (rolling) return;
  rolling = true;
  rollButton.disabled = true;
  dice.classList.add("rolling");
  playTick();

  let ticks = 0;
  const interval = window.setInterval(() => {
    dice.dataset.face = randomRoll();
    ticks += 1;
  }, 70);

  window.setTimeout(() => {
    window.clearInterval(interval);
    const result = randomRoll();
    dice.dataset.face = result;
    dice.setAttribute("aria-label", `Kocka ukazuje ${result}`);
    dice.classList.remove("rolling");
    rolls.push(result);
    addHistory(result);
    updateStats();
    rollButton.disabled = false;
    rolling = false;
  }, 650);
});

clearHistory.addEventListener("click", () => {
  rolls.length = 0;
  dice.dataset.face = "1";
  updateStats();
});

document.querySelectorAll(".mode-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".mode-tab").forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
  });
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
});

soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundToggle.style.opacity = soundEnabled ? "1" : ".45";
  soundToggle.setAttribute("aria-label", soundEnabled ? "Vypnúť zvuk" : "Zapnúť zvuk");
});
