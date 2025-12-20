const minutesDisplay = document.getElementById("time-minutes");
const secondsDisplay = document.getElementById("time-seconds");
const minutesInput = document.getElementById("minutes-input");
const secondsInput = document.getElementById("seconds-input");
const startPauseButton = document.getElementById("start-pause");
const resetButton = document.getElementById("reset");
const statusText = document.getElementById("status");
const ringProgress = document.querySelector(".ring-progress");
const presetButtons = document.querySelectorAll(".chip");
const toggleSoundButton = document.getElementById("toggle-sound");

const RING_LENGTH = 2 * Math.PI * 96;
let totalSeconds = 1500;
let remainingSeconds = totalSeconds;
let timerId = null;
let soundEnabled = true;

const formatTime = (value) => String(value).padStart(2, "0");

const updateDisplay = () => {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  minutesDisplay.textContent = formatTime(minutes);
  secondsDisplay.textContent = formatTime(seconds);

  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  const offset = RING_LENGTH * (1 - progress);
  ringProgress.style.strokeDasharray = String(RING_LENGTH);
  ringProgress.style.strokeDashoffset = String(offset);
};

const setInputs = (minutes, seconds) => {
  minutesInput.value = String(minutes);
  secondsInput.value = String(seconds);
};

const syncFromInputs = () => {
  const minutes = Math.max(0, Number(minutesInput.value) || 0);
  const seconds = Math.min(59, Math.max(0, Number(secondsInput.value) || 0));
  totalSeconds = minutes * 60 + seconds;
  remainingSeconds = totalSeconds;
  updateDisplay();
};

const setStatus = (text) => {
  statusText.textContent = text;
};

const playTone = () => {
  if (!soundEnabled) return;
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = 520;
  gain.gain.value = 0.15;

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.6);
};

const stopTimer = () => {
  clearInterval(timerId);
  timerId = null;
  startPauseButton.textContent = "スタート";
};

const tick = () => {
  if (remainingSeconds <= 0) {
    stopTimer();
    setStatus("完了。ひと呼吸しよう");
    playTone();
    return;
  }

  remainingSeconds -= 1;
  updateDisplay();
  setStatus("集中中");
};

const startTimer = () => {
  if (timerId) {
    stopTimer();
    setStatus("一時停止");
    return;
  }

  if (remainingSeconds === 0) {
    syncFromInputs();
  }

  if (remainingSeconds === 0) {
    setStatus("時間を設定してください");
    return;
  }

  startPauseButton.textContent = "一時停止";
  setStatus("集中中");
  timerId = setInterval(tick, 1000);
};

const resetTimer = () => {
  stopTimer();
  syncFromInputs();
  setStatus("準備完了");
};

minutesInput.addEventListener("change", resetTimer);
secondsInput.addEventListener("change", resetTimer);
startPauseButton.addEventListener("click", startTimer);
resetButton.addEventListener("click", resetTimer);

presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const minutes = Number(button.dataset.minutes || 0);
    stopTimer();
    setInputs(minutes, 0);
    syncFromInputs();
    setStatus("準備完了");
  });
});

toggleSoundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  toggleSoundButton.textContent = `サウンド: ${soundEnabled ? "ON" : "OFF"}`;
});

syncFromInputs();
updateDisplay();
