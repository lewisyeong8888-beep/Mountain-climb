const TIME_KEY = "mountain-climb-minutes";
const SECONDS_KEY = "mountain-climb-seconds";

const timerText = document.querySelector("#timer");
const startButton = document.querySelector("#start-button");
const timeInput = document.querySelector("#time-input");
const secondsInput = document.querySelector("#seconds-input");

let endTime = null;
let timerId = null;
let sessionLength = 25 * 60 * 1000;

function formatTime(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function updateClimb(millisecondsLeft) {
  timerText.textContent = formatTime(millisecondsLeft);
}

function stopSession() {
  clearInterval(timerId);
  timerId = null;
  endTime = null;
  startButton.disabled = false;
  startButton.textContent = "Start climb";
  timeInput.disabled = false;
  secondsInput.disabled = false;
}

function tick() {
  const millisecondsLeft = endTime - Date.now();

  if (millisecondsLeft <= 0) {
    updateClimb(0);
    stopSession();
    return;
  }

  updateClimb(millisecondsLeft);
}

function startSession() {
  const minutes = Number(timeInput.value);
  const seconds = Number(secondsInput.value);
  let chosenMinutes = Math.min(180, Math.max(0, Number.isFinite(minutes) ? minutes : 0));
  let chosenSeconds = Math.min(59, Math.max(0, Number.isFinite(seconds) ? seconds : 0));
  chosenMinutes = Math.floor(chosenMinutes);
  chosenSeconds = Math.floor(chosenSeconds);
  const totalMilliseconds = (chosenMinutes * 60 + chosenSeconds) * 1000;

  if (totalMilliseconds < 1000) {
    chosenMinutes = 0;
    chosenSeconds = 1;
  }

  timeInput.value = String(chosenMinutes);
  secondsInput.value = String(chosenSeconds);
  sessionLength = totalMilliseconds >= 1000
    ? totalMilliseconds
    : 1000;
  endTime = Date.now() + sessionLength;
  localStorage.setItem(TIME_KEY, String(chosenMinutes));
  localStorage.setItem(SECONDS_KEY, String(chosenSeconds));

  startButton.disabled = true;
  timeInput.disabled = true;
  secondsInput.disabled = true;
  startButton.textContent = "Climbing...";

  tick();
  timerId = setInterval(tick, 250);
}

startButton.addEventListener("click", startSession);

timeInput.addEventListener("input", () => {
  const minutes = Number(timeInput.value);
  const seconds = Number(secondsInput.value);
  if (Number.isFinite(minutes) && Number.isFinite(seconds)) {
    const chosenMinutes = Math.min(180, Math.max(0, minutes));
    const chosenSeconds = Math.min(59, Math.max(0, seconds));
    timerText.textContent = formatTime((chosenMinutes * 60 + chosenSeconds) * 1000);
  }
});

secondsInput.addEventListener("input", () => {
  const minutes = Number(timeInput.value);
  const seconds = Number(secondsInput.value);
  if (Number.isFinite(minutes) && Number.isFinite(seconds)) {
    const chosenMinutes = Math.min(180, Math.max(0, minutes));
    const chosenSeconds = Math.min(59, Math.max(0, seconds));
    timerText.textContent = formatTime((chosenMinutes * 60 + chosenSeconds) * 1000);
  }
});

const savedMinutes = Number(localStorage.getItem(TIME_KEY));
const savedSeconds = Number(localStorage.getItem(SECONDS_KEY));
if (savedMinutes >= 0 && savedMinutes <= 180) {
  timeInput.value = String(savedMinutes);
  secondsInput.value = String(savedSeconds >= 0 && savedSeconds <= 59 ? savedSeconds : 0);
  sessionLength = (savedMinutes * 60 + savedSeconds) * 1000;
  timerText.textContent = formatTime(sessionLength);
}
