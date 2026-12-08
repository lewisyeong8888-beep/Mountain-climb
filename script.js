const TIME_KEY = "mountain-climb-minutes";
const SECONDS_KEY = "mountain-climb-seconds";
const SKIN_KEY = "mountain-climb-skin";
const BREAK_SECONDS_KEY = "mountain-climb-break-seconds";
const STREAK_KEY = "mountain-climb-streak";
const DAILY_STUDY_GOAL_MS = 10 * 60 * 1000;
const FREEZE_EARNED_EVERY_STUDY_DAYS = 7;
const DEFAULT_BREAK_SECONDS = 10;
const MAX_BREAK_SECONDS = 1800;
const WATER_BREAK_ROUTE_INDEXES = [7, 17];
const DRINK_FRAME = { x: -68, y: -128, width: 136, height: 128 };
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
const breakSecondsInput = document.querySelector("#break-seconds-input");
const breakPanel = document.querySelector("#break-panel");
const breakCountdown = document.querySelector("#break-countdown");
const endBreakButton = document.querySelector("#end-break-button");
const currentStreakText = document.querySelector("#current-streak");
const longestStreakText = document.querySelector("#longest-streak");
const streakFreezesText = document.querySelector("#streak-freezes");
const streakFreezeLabel = document.querySelector("#streak-freeze-label");
const freezeDescription = document.querySelector("#freeze-description");
const weeklyCalendar = document.querySelector("#weekly-calendar");
const sprite = document.querySelector("#sprite");
const climberImage = document.querySelector("#climber-image");
const skinButtons = document.querySelectorAll(".skin-option");
const fireworks = document.querySelector("#fireworks");

function getAnimationFrames(skinId, animation, frameCount) {
  return Array.from(
    { length: frameCount },
    (_, index) => `assets/skins/${skinId}-${animation}-${String(index + 1).padStart(2, "0")}.png`,
  );
}

const SKINS = {
  trailblazer: {
    name: "Trailblazer",
    animations: {
      idle: getAnimationFrames("trailblazer", "idle", 4),
      run: getAnimationFrames("trailblazer", "run", 8),
      jump: getAnimationFrames("trailblazer", "jump", 4),
      land: getAnimationFrames("trailblazer", "land", 4),
      drink: Array.from({ length: 4 }, (_, index) =>
        `assets/water-break/trailblazer/${String(index + 1).padStart(2, "0")}.png`),
    },
    frame: { x: -56, y: -105, width: 112, height: 112 },
    drinkFrame: DRINK_FRAME,
  },
  "cyber-sentinel": {
    name: "Cyber Sentinel",
    animations: {
      idle: getAnimationFrames("cyber-sentinel", "idle", 4),
      run: getAnimationFrames("cyber-sentinel", "run", 8),
      jump: getAnimationFrames("cyber-sentinel", "jump", 4),
      land: getAnimationFrames("cyber-sentinel", "land", 4),
      drink: Array.from({ length: 4 }, (_, index) =>
        `assets/water-break/cyber-sentinel/${String(index + 1).padStart(2, "0")}.png`),
    },
    frame: { x: -56, y: -105, width: 112, height: 112 },
    drinkFrame: DRINK_FRAME,
  },
  "golden-sovereign": {
    name: "Golden Sovereign",
    animations: {
      idle: getAnimationFrames("golden-sovereign", "idle", 4),
      run: getAnimationFrames("golden-sovereign", "run", 8),
      jump: getAnimationFrames("golden-sovereign", "jump", 4),
      land: getAnimationFrames("golden-sovereign", "land", 4),
      drink: Array.from({ length: 4 }, (_, index) =>
        `assets/water-break/golden-sovereign/${String(index + 1).padStart(2, "0")}.png`),
    },
    frame: { x: -56, y: -105, width: 112, height: 112 },
    drinkFrame: DRINK_FRAME,
  },
};

const ANIMATION_INTERVALS = {
  idle: 240,
  run: 110,
  jump: 125,
  land: 140,
  drink: 260,
};

function createEmptyStreakData() {
  return {
    studyDays: [],
    freezeDays: [],
    longestStreak: 0,
    streakFreezes: 1,
    freezeProgress: 0,
    dailyStudyMs: {},
  };
}

function isValidDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year
    && date.getMonth() === month - 1
    && date.getDate() === day;
}

function loadStreakData() {
  const storedData = localStorage.getItem(STREAK_KEY);
  if (storedData === null) {
    return createEmptyStreakData();
  }

  let data;
  try {
    data = JSON.parse(storedData);
  } catch (error) {
    console.error("Could not read saved study streak data.", error);
    return createEmptyStreakData();
  }

  const validData = data !== null
    && typeof data === "object"
    && Array.isArray(data.studyDays)
    && data.studyDays.every(isValidDateKey)
    && Array.isArray(data.freezeDays)
    && data.freezeDays.every(isValidDateKey)
    && Number.isInteger(data.longestStreak)
    && data.longestStreak >= 0
    && Number.isInteger(data.streakFreezes)
    && data.streakFreezes >= 0
    && data.streakFreezes <= 1
    && Number.isInteger(data.freezeProgress)
    && data.freezeProgress >= 0
    && data.freezeProgress < FREEZE_EARNED_EVERY_STUDY_DAYS
    && data.dailyStudyMs !== null
    && typeof data.dailyStudyMs === "object"
    && !Array.isArray(data.dailyStudyMs)
    && Object.entries(data.dailyStudyMs).every(([day, milliseconds]) =>
      isValidDateKey(day) && Number.isFinite(milliseconds) && milliseconds >= 0
        && milliseconds < DAILY_STUDY_GOAL_MS);

  if (!validData) {
    console.error("Saved study streak data has an invalid format; starting with a fresh streak.");
    return createEmptyStreakData();
  }

  return data;
}

let timerId = null;
let waterBreakTimeoutId = null;
let waterBreakCountdownId = null;
let spriteAnimationTimerId = null;
let waterBreakDurationMs = DEFAULT_BREAK_SECONDS * 1000;
let sessionLength = 25 * 60 * 1000;
let remainingTime = sessionLength;
let lastTickAt = null;
let nextWaterBreakIndex = 0;
let waterBreakEndsAt = null;
let selectedSkinId = "trailblazer";
let spriteAnimationState = "idle";
let spriteAnimationFrameIndex = 0;
let spriteAnimationRepeats = true;
let streakData = loadStreakData();
let lastStreakDisplayDate = "";
let lastStreakSaveAt = Date.now();

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDateKey(dateKey, dayOffset) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day + dayOffset);
  return getLocalDateKey(date);
}

function hasStudyActivity(dateKey) {
  return streakData.studyDays.includes(dateKey) || streakData.freezeDays.includes(dateKey);
}

function countStreakEndingOn(dateKey) {
  let cursor = dateKey;
  let studyDayCount = 0;
  while (hasStudyActivity(cursor)) {
    if (streakData.studyDays.includes(cursor)) {
      studyDayCount += 1;
    }
    cursor = shiftDateKey(cursor, -1);
  }
  return studyDayCount;
}

function getCurrentStreak(todayKey) {
  const currentDate = hasStudyActivity(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  return hasStudyActivity(currentDate) ? countStreakEndingOn(currentDate) : 0;
}

function saveStreakData() {
  localStorage.setItem(STREAK_KEY, JSON.stringify(streakData));
  lastStreakSaveAt = Date.now();
}

function renderWeeklyCalendar(todayKey) {
  while (weeklyCalendar.firstChild) {
    weeklyCalendar.removeChild(weeklyCalendar.firstChild);
  }

  for (let offset = -6; offset <= 0; offset += 1) {
    const dateKey = shiftDateKey(todayKey, offset);
    const [year, month, day] = dateKey.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    const isStudyDay = streakData.studyDays.includes(dateKey);
    const isFreezeDay = streakData.freezeDays.includes(dateKey);
    const dayName = date.toLocaleDateString(undefined, { weekday: "short" });
    const dateLabel = date.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    const activityLabel = isStudyDay ? "studied" : isFreezeDay ? "streak freeze" : "no study";
    const item = document.createElement("li");
    const weekday = document.createElement("span");
    const dayNumber = document.createElement("span");
    const marker = document.createElement("span");

    item.classList.add("calendar-day");
    if (dateKey === todayKey) {
      item.classList.add("is-today");
    }
    if (isStudyDay) {
      item.classList.add("is-study-day");
    } else if (isFreezeDay) {
      item.classList.add("is-freeze-day");
    }
    item.setAttribute("aria-label", `${dateLabel}: ${activityLabel}${dateKey === todayKey ? ", today" : ""}`);
    weekday.classList.add("calendar-weekday");
    weekday.textContent = dayName;
    dayNumber.classList.add("calendar-date");
    dayNumber.textContent = String(day);
    marker.classList.add("calendar-marker");
    marker.setAttribute("aria-hidden", "true");
    marker.textContent = isStudyDay ? "✓" : isFreezeDay ? "❄" : "·";
    item.append(weekday, dayNumber, marker);
    weeklyCalendar.append(item);
  }
}

function renderStreak() {
  const todayKey = getLocalDateKey(new Date());
  currentStreakText.textContent = String(getCurrentStreak(todayKey));
  longestStreakText.textContent = String(streakData.longestStreak);
  streakFreezesText.textContent = String(streakData.streakFreezes);
  streakFreezeLabel.textContent = streakData.streakFreezes === 1 ? "freeze" : "freezes";
  freezeDescription.textContent = streakData.streakFreezes > 0
    ? "Automatically protects one missed day. After using it, study 7 days to earn another."
    : `Earn one after ${FREEZE_EARNED_EVERY_STUDY_DAYS - streakData.freezeProgress} more study days.`;
  renderWeeklyCalendar(todayKey);
}

function protectYesterdayWithFreeze(todayKey) {
  const yesterday = shiftDateKey(todayKey, -1);
  const dayBeforeYesterday = shiftDateKey(todayKey, -2);
  if (hasStudyActivity(yesterday)
      || !hasStudyActivity(dayBeforeYesterday)
      || streakData.streakFreezes === 0) {
    return false;
  }

  streakData.freezeDays.push(yesterday);
  streakData.streakFreezes -= 1;
  saveStreakData();
  return true;
}

function recordQualifyingStudyDay(dateKey) {
  if (streakData.studyDays.includes(dateKey)) {
    return false;
  }

  streakData.studyDays.push(dateKey);
  streakData.freezeDays = streakData.freezeDays.filter((day) => day !== dateKey);
  delete streakData.dailyStudyMs[dateKey];

  if (streakData.streakFreezes === 0) {
    streakData.freezeProgress += 1;
    if (streakData.freezeProgress >= FREEZE_EARNED_EVERY_STUDY_DAYS) {
      streakData.streakFreezes = 1;
      streakData.freezeProgress = 0;
    }
  }

  streakData.longestStreak = Math.max(
    streakData.longestStreak,
    countStreakEndingOn(dateKey),
  );
  saveStreakData();
  renderStreak();
  return true;
}

function recordStudyDuration(startTimestamp, duration) {
  const endTimestamp = startTimestamp + duration;
  let cursor = startTimestamp;

  while (cursor < endTimestamp) {
    const date = new Date(cursor);
    const dateKey = getLocalDateKey(date);
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    nextDay.setHours(0, 0, 0, 0);
    const segmentEnd = Math.min(endTimestamp, nextDay.getTime());

    if (!streakData.studyDays.includes(dateKey)) {
      const progress = (streakData.dailyStudyMs[dateKey] || 0) + segmentEnd - cursor;
      if (progress >= DAILY_STUDY_GOAL_MS) {
        recordQualifyingStudyDay(dateKey);
      } else {
        streakData.dailyStudyMs[dateKey] = progress;
      }
    }

    cursor = segmentEnd;
  }

  if (Date.now() - lastStreakSaveAt >= 15000) {
    saveStreakData();
  }
}

function refreshStreakForNewDay(now) {
  const todayKey = getLocalDateKey(new Date(now));
  if (todayKey === lastStreakDisplayDate) {
    return;
  }

  protectYesterdayWithFreeze(todayKey);
  lastStreakDisplayDate = todayKey;
  renderStreak();
}

function showSpriteFrame() {
  const skin = SKINS[selectedSkinId];
  const frames = skin.animations[spriteAnimationState];
  const frame = spriteAnimationState === "drink" ? skin.drinkFrame : skin.frame;
  spriteAnimationFrameIndex = Math.min(spriteAnimationFrameIndex, frames.length - 1);
  climberImage.setAttribute("href", frames[spriteAnimationFrameIndex]);
  climberImage.setAttribute("x", String(frame.x));
  climberImage.setAttribute("y", String(frame.y));
  climberImage.setAttribute("width", String(frame.width));
  climberImage.setAttribute("height", String(frame.height));
}

function setSpriteAnimation(state, repeats = true) {
  clearInterval(spriteAnimationTimerId);
  spriteAnimationTimerId = null;
  spriteAnimationState = state;
  spriteAnimationFrameIndex = 0;
  spriteAnimationRepeats = repeats;
  showSpriteFrame();

  spriteAnimationTimerId = setInterval(() => {
    const frames = SKINS[selectedSkinId].animations[spriteAnimationState];
    if (spriteAnimationFrameIndex === frames.length - 1) {
      if (!spriteAnimationRepeats) {
        clearInterval(spriteAnimationTimerId);
        spriteAnimationTimerId = null;
        if (spriteAnimationState !== "idle") {
          setSpriteAnimation("idle");
        }
        return;
      }

      spriteAnimationFrameIndex = 0;
    } else {
      spriteAnimationFrameIndex += 1;
    }

    showSpriteFrame();
  }, ANIMATION_INTERVALS[state]);
}

function selectSkin(skinId, saveSelection = true) {
  if (!Object.prototype.hasOwnProperty.call(SKINS, skinId)) {
    throw new Error(`Unknown skin: ${skinId}`);
  }

  selectedSkinId = skinId;
  const skin = SKINS[skinId];
  climberImage.setAttribute("x", String(skin.frame.x));
  climberImage.setAttribute("y", String(skin.frame.y));
  climberImage.setAttribute("width", String(skin.frame.width));
  climberImage.setAttribute("height", String(skin.frame.height));
  sprite.setAttribute("aria-label", `${skin.name} climber`);
  skinButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.skin === skinId));
  });

  setSpriteAnimation(spriteAnimationState, spriteAnimationRepeats);

  if (saveSelection) {
    localStorage.setItem(SKIN_KEY, skinId);
  }
}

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

function saveBreakDuration() {
  const enteredSeconds = Number(breakSecondsInput.value);
  const chosenSeconds = Math.floor(Number.isFinite(enteredSeconds)
    ? Math.min(MAX_BREAK_SECONDS, Math.max(1, enteredSeconds))
    : DEFAULT_BREAK_SECONDS);
  breakSecondsInput.value = String(chosenSeconds);
  waterBreakDurationMs = chosenSeconds * 1000;
  localStorage.setItem(BREAK_SECONDS_KEY, String(chosenSeconds));
  return chosenSeconds;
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
  breakSecondsInput.disabled = false;
  breakPanel.hidden = true;
  breakCountdown.textContent = "0:00";
}

function finishClimb() {
  saveStreakData();
  stopSession();
  setSpriteAnimation("jump", false);
  sprite.classList.add("is-celebrating");
  fireworks.classList.add("show");
  climbStatus.textContent = "Summit reached!";
}

function updateWaterBreakCountdown() {
  const secondsLeft = Math.max(0, Math.ceil((waterBreakEndsAt - Date.now()) / 1000));
  breakCountdown.textContent = formatTime(secondsLeft * 1000);
  climbStatus.textContent = "Water break";
}

function resumeClimb() {
  if (waterBreakEndsAt === null) {
    return;
  }

  clearInterval(waterBreakCountdownId);
  clearTimeout(waterBreakTimeoutId);
  waterBreakCountdownId = null;
  waterBreakTimeoutId = null;
  waterBreakEndsAt = null;
  breakPanel.hidden = true;
  breakCountdown.textContent = "0:00";
  sprite.classList.remove("is-resting");
  sprite.classList.add("is-climbing");
  setSpriteAnimation("run");
  climbStatus.textContent = "";
  lastTickAt = Date.now();
  timerId = setInterval(tick, 250);
}

function startWaterBreak() {
  clearInterval(timerId);
  timerId = null;
  lastTickAt = null;
  saveStreakData();
  waterBreakEndsAt = Date.now() + waterBreakDurationMs;
  nextWaterBreakIndex += 1;
  sprite.classList.remove("is-climbing");
  sprite.classList.add("is-resting");
  setSpriteAnimation("drink");
  breakPanel.hidden = false;
  updateWaterBreakCountdown();
  waterBreakCountdownId = setInterval(updateWaterBreakCountdown, 250);
  waterBreakTimeoutId = setTimeout(resumeClimb, waterBreakDurationMs);
}

function tick() {
  if (waterBreakEndsAt !== null) {
    return;
  }

  const now = Date.now();
  const elapsedStudyMs = Math.min(remainingTime, Math.max(0, now - lastTickAt));
  remainingTime = Math.max(0, remainingTime - elapsedStudyMs);
  lastTickAt = now;
  if (elapsedStudyMs > 0) {
    recordStudyDuration(now - elapsedStudyMs, elapsedStudyMs);
  }
  refreshStreakForNewDay(now);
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
  saveBreakDuration();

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
  setSpriteAnimation("run");
  positionSprite(0);
  climbStatus.textContent = "";
  localStorage.setItem(TIME_KEY, String(chosenMinutes));
  localStorage.setItem(SECONDS_KEY, String(chosenSeconds));

  sprite.classList.add("is-climbing");
  startButton.disabled = true;
  timeInput.disabled = true;
  secondsInput.disabled = true;
  breakSecondsInput.disabled = true;
  startButton.textContent = "Climbing...";

  updateTimer();
  tick();
  timerId = setInterval(tick, 250);
}

startButton.addEventListener("click", startSession);
endBreakButton.addEventListener("click", resumeClimb);
breakSecondsInput.addEventListener("change", saveBreakDuration);

skinButtons.forEach((button) => {
  button.addEventListener("click", () => selectSkin(button.dataset.skin));
});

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

const savedSkin = localStorage.getItem(SKIN_KEY);
selectSkin(Object.prototype.hasOwnProperty.call(SKINS, savedSkin) ? savedSkin : "trailblazer", false);

const savedBreakSecondsText = localStorage.getItem(BREAK_SECONDS_KEY);
const savedBreakSeconds = Number(savedBreakSecondsText);
if (savedBreakSecondsText !== null && Number.isFinite(savedBreakSeconds)
    && savedBreakSeconds >= 1 && savedBreakSeconds <= MAX_BREAK_SECONDS) {
  breakSecondsInput.value = String(Math.floor(savedBreakSeconds));
  waterBreakDurationMs = Math.floor(savedBreakSeconds) * 1000;
}

lastStreakDisplayDate = getLocalDateKey(new Date());
protectYesterdayWithFreeze(lastStreakDisplayDate);
renderStreak();
