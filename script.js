const TIME_KEY = "mountain-climb-minutes";
const SECONDS_KEY = "mountain-climb-seconds";
const WATER_BREAK_MS = 10 * 1000;
const WATER_BREAK_ROUTE_INDEXES = [7, 17];
const CLIMB_ROUTE = [
  { x: 35, y: 470 },
  { x: 82, y: 458 },
  { x: 119, y: 446 },
  { x: 150, y: 426 },
  { x: 178, y: 405 },
  { x: 201, y: 380 },
  { x: 225, y: 354 },
  { x: 250, y: 340 },
  { x: 268, y: 349 },
  { x: 286, y: 361 },
  { x: 308, y: 379 },
  { x: 330, y: 405 },
  { x: 354, y: 396 },
  { x: 380, y: 377 },
  { x: 402, y: 354 },
  { x: 425, y: 323 },
  { x: 449, y: 285 },
  { x: 475, y: 260 },
  { x: 493, y: 268 },
  { x: 514, y: 282 },
  { x: 536, y: 307 },
  { x: 560, y: 330 },
  { x: 580, y: 309 },
  { x: 601, y: 281 },
  { x: 620, y: 248 },
  { x: 643, y: 207 },
  { x: 665, y: 163 },
  { x: 684, y: 127 },
  { x: 700, y: 100 },
];

const timerText = document.querySelector("#timer");
const climbStatus = document.querySelector("#climb-status");
const startButton = document.querySelector("#start-button");
const timeInput = document.querySelector("#time-input");
const secondsInput = document.querySelector("#seconds-input");
const sprite = document.querySelector("#sprite");
const fireworks = document.querySelector("#fireworks");

let timerId = null;
let waterBreakTimeoutId = null;
let waterBreakCountdownId = null;
let sessionLength = 25 * 60 * 1000;
let remainingTime = sessionLength;
let lastTickAt = null;
let nextWaterBreakIndex = 0;
let waterBreakEndsAt = null;

function getRouteLength() {
  return CLIMB_ROUTE.slice(1).reduce((length, point, index) => {
    const previous = CLIMB_ROUTE[index];
    return length + Math.hypot(point.x - previous.x, point.y - previous.y);
  }, 0);
}

function getDistanceToRouteIndex(routeIndex) {
  return CLIMB_ROUTE.slice(1, routeIndex + 1).reduce((length, point, index) => {
    const previous = CLIMB_ROUTE[index];
    return length + Math.hypot(point.x - previous.x, point.y - previous.y);
  }, 0);
}

const climbRouteLength = getRouteLength();
const waterBreakDistances = WATER_BREAK_ROUTE_INDEXES.map(getDistanceToRouteIndex);

function formatTime(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function positionSprite(distance) {
  let remainingDistance = distance;

  for (let index = 1; index < CLIMB_ROUTE.length; index += 1) {
    const previous = CLIMB_ROUTE[index - 1];
    const point = CLIMB_ROUTE[index];
    const segmentLength = Math.hypot(point.x - previous.x, point.y - previous.y);

    if (remainingDistance <= segmentLength) {
      const segmentProgress = remainingDistance / segmentLength;
      const x = previous.x + (point.x - previous.x) * segmentProgress;
      const y = previous.y + (point.y - previous.y) * segmentProgress;
      sprite.setAttribute("transform", `translate(${x} ${y})`);
      return;
    }

    remainingDistance -= segmentLength;
  }

  const summit = CLIMB_ROUTE[CLIMB_ROUTE.length - 1];
  sprite.setAttribute("transform", `translate(${summit.x} ${summit.y})`);
}

function updateTimer() {
  timerText.textContent = formatTime(remainingTime);
}

function stopSession() {
  clearInterval(timerId);
  clearInterval(waterBreakCountdownId);
  clearTimeout(waterBreakTimeoutId);
  timerId = null;
  waterBreakCountdownId = null;
  waterBreakTimeoutId = null;
  waterBreakEndsAt = null;
  lastTickAt = null;
  sprite.classList.remove("is-resting");
  sprite.classList.remove("is-climbing");
  startButton.disabled = false;
  startButton.textContent = "Start climb";
  timeInput.disabled = false;
  secondsInput.disabled = false;
}

function finishClimb() {
  stopSession();
  sprite.classList.add("is-celebrating");
  fireworks.classList.add("show");
  climbStatus.textContent = "Summit reached!";
}

function updateWaterBreakCountdown() {
  const secondsLeft = Math.max(0, Math.ceil((waterBreakEndsAt - Date.now()) / 1000));
  climbStatus.textContent = `Water break! Take a sip: ${secondsLeft}`;
}

function resumeClimb() {
  clearInterval(waterBreakCountdownId);
  waterBreakCountdownId = null;
  waterBreakTimeoutId = null;
  waterBreakEndsAt = null;
  sprite.classList.remove("is-resting");
  sprite.classList.add("is-climbing");
  climbStatus.textContent = "";
  lastTickAt = Date.now();
  timerId = setInterval(tick, 250);
}

function startWaterBreak() {
  clearInterval(timerId);
  timerId = null;
  lastTickAt = null;
  waterBreakEndsAt = Date.now() + WATER_BREAK_MS;
  nextWaterBreakIndex += 1;
  sprite.classList.remove("is-climbing");
  sprite.classList.add("is-resting");
  updateWaterBreakCountdown();
  waterBreakCountdownId = setInterval(updateWaterBreakCountdown, 250);
  waterBreakTimeoutId = setTimeout(resumeClimb, WATER_BREAK_MS);
}

function tick() {
  if (waterBreakEndsAt !== null) {
    return;
  }

  const now = Date.now();
  remainingTime = Math.max(0, remainingTime - (now - lastTickAt));
  lastTickAt = now;
  updateTimer();

  if (remainingTime <= 0) {
    positionSprite(climbRouteLength);
    finishClimb();
    return;
  }

  const progress = 1 - remainingTime / sessionLength;
  const distance = (0.05 + progress * 0.95) * climbRouteLength;

  if (nextWaterBreakIndex < waterBreakDistances.length
      && distance >= waterBreakDistances[nextWaterBreakIndex]) {
    const breakProgress = (waterBreakDistances[nextWaterBreakIndex] / climbRouteLength - 0.05) / 0.95;
    remainingTime = sessionLength * (1 - breakProgress);
    updateTimer();
    positionSprite(waterBreakDistances[nextWaterBreakIndex]);
    startWaterBreak();
    return;
  }

  positionSprite(distance);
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
  remainingTime = sessionLength;
  nextWaterBreakIndex = 0;
  lastTickAt = Date.now();
  sprite.classList.remove("is-celebrating");
  sprite.classList.remove("is-resting");
  fireworks.classList.remove("show");
  positionSprite(0);
  climbStatus.textContent = "";
  localStorage.setItem(TIME_KEY, String(chosenMinutes));
  localStorage.setItem(SECONDS_KEY, String(chosenSeconds));

  sprite.classList.add("is-climbing");
  startButton.disabled = true;
  timeInput.disabled = true;
  secondsInput.disabled = true;
  startButton.textContent = "Climbing...";

  updateTimer();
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

const savedMinutesText = localStorage.getItem(TIME_KEY);
const savedSecondsText = localStorage.getItem(SECONDS_KEY);
const savedMinutes = Number(savedMinutesText);
const savedSeconds = Number(savedSecondsText);
if (savedMinutesText !== null && savedMinutes >= 0 && savedMinutes <= 180) {
  timeInput.value = String(savedMinutes);
  secondsInput.value = String(savedSeconds >= 0 && savedSeconds <= 59 ? savedSeconds : 0);
  const validSeconds = savedSeconds >= 0 && savedSeconds <= 59 ? savedSeconds : 0;
  sessionLength = (savedMinutes * 60 + validSeconds) * 1000;
  remainingTime = sessionLength;
  timerText.textContent = formatTime(sessionLength);
}
