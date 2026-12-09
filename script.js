const TIME_KEY = "mountain-climb-minutes";
const SECONDS_KEY = "mountain-climb-seconds";
const HOURS_KEY = "mountain-climb-hours";
const SKIN_KEY = "mountain-climb-skin";
const MOUNTAIN_SKIN_KEY = "mountain-climb-mountain-skin";
const BREAK_SECONDS_KEY = "mountain-climb-break-seconds";
const BREAK_INTERVAL_KEY = "mountain-climb-break-interval-minutes";
const BREAK_INTERVAL_SECONDS_KEY = "mountain-climb-break-interval-seconds";
const BREAK_INTERVAL_HOURS_KEY = "mountain-climb-break-interval-hours";
const BREAKS_ENABLED_KEY = "mountain-climb-breaks-enabled";
const STREAK_KEY = "mountain-climb-streak";
const SESSION_PROGRESS_KEY = "mountain-climb-session-progress";
const SOUND_VOLUME_KEY = "mountain-climb-sound-volume";
const SOUNDS_MUTED_KEY = "mountain-climb-sounds-muted";
const SAVE_FORMAT = "mountain-climb-save";
const SAVE_VERSION = 1;
const DAILY_STUDY_GOAL_MS = 10 * 60 * 1000;
const FREEZE_EARNED_EVERY_STUDY_DAYS = 7;
const DEFAULT_BREAK_SECONDS = 10;
const MAX_TIME_HOURS = 3;
const MAX_TIME_SECONDS = MAX_TIME_HOURS * 60 * 60;
const MAX_SESSION_LENGTH_MS = MAX_TIME_SECONDS * 1000;
const MAX_BREAK_SECONDS = MAX_TIME_SECONDS;
const DEFAULT_BREAK_INTERVAL_MINUTES = 10;
const DEFAULT_BREAK_INTERVAL_SECONDS = 0;
const DEFAULT_BREAK_INTERVAL_HOURS = 0;
const DEFAULT_SOUND_VOLUME = 0.65;
const MAX_BREAK_INTERVAL_MINUTES = 180;
const MAX_BREAK_INTERVAL_SECONDS = MAX_TIME_SECONDS;
const MAX_GENERATED_EXTRA_PEAKS = 180;
const DRINK_FRAME = { x: -68, y: -128, width: 136, height: 128 };
const CLIMBER_CAMERA_TOP_MARGIN = 70;
const SPRITE_FRAMES_PER_SECOND = 11;
const SPRITE_FRAME_DURATION_MS = 1000 / SPRITE_FRAMES_PER_SECOND;
const BASE_CLIMB_ROUTE = [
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
const timerHeading = document.querySelector("#timer-heading");
const climbStatus = document.querySelector("#climb-status");
const startButton = document.querySelector("#start-button");
const cancelClimbButton = document.querySelector("#cancel-climb-button");
const hoursInput = document.querySelector("#hours-input");
const timeInput = document.querySelector("#time-input");
const secondsInput = document.querySelector("#seconds-input");
const breakDurationHoursInput = document.querySelector("#break-duration-hours-input");
const breakDurationMinutesInput = document.querySelector("#break-duration-minutes-input");
const breakDurationSecondsInput = document.querySelector("#break-duration-seconds-input");
const breakIntervalHoursInput = document.querySelector("#break-interval-hours-input");
const breakIntervalMinutesInput = document.querySelector("#break-interval-minutes-input");
const breakIntervalSecondsInput = document.querySelector("#break-interval-seconds-input");
const breaksEnabledInput = document.querySelector("#breaks-enabled-input");
const endBreakButton = document.querySelector("#end-break-button");
const soundVolumeInput = document.querySelector("#sound-volume-input");
const soundVolumeValue = document.querySelector("#sound-volume-value");
const soundsMutedInput = document.querySelector("#sounds-muted-input");
const currentStreakText = document.querySelector("#current-streak");
const longestStreakText = document.querySelector("#longest-streak");
const streakFreezesText = document.querySelector("#streak-freezes");
const streakFreezeLabel = document.querySelector("#streak-freeze-label");
const freezeDescription = document.querySelector("#freeze-description");
const weeklyCalendar = document.querySelector("#weekly-calendar");
const sprite = document.querySelector("#sprite");
const climberImage = document.querySelector("#climber-image");
const skinButtons = document.querySelectorAll(".skin-option");
const mountainSkinButtons = document.querySelectorAll(".mountain-skin-option");
const fireworks = document.querySelector("#fireworks");
const mountain = document.querySelector(".mountain");
const mountainFill = document.querySelector("#mountain-fill");
const mountainClipPath = document.querySelector("#mountain-clip-path");
const mountainRockOutline = document.querySelector("#mountain-rock-outline");
const summitMarker = document.querySelector("#summit-marker");
const originalMountainArtwork = {
  fill: mountainFill.getAttribute("d"),
  clip: mountainClipPath.getAttribute("d"),
  outline: mountainRockOutline.getAttribute("d"),
};
const generatedTerrain = document.querySelector("#generated-terrain");
const generatedMountainClipPath = document.querySelector("#generated-mountain-clip-path");
const generatedBackgroundRanges = document.querySelector("#generated-background-ranges");
const checkpointMarkers = document.querySelector("#checkpoint-markers");
const exportProgressButton = document.querySelector("#export-progress-button");
const importProgressButton = document.querySelector("#import-progress-button");
const importProgressInput = document.querySelector("#import-progress-input");
const saveStatus = document.querySelector("#save-status");
const gameBoard = document.querySelector(".game-board");

function getAnimationFrames(skinId, animation, frameCount) {
  return Array.from(
    { length: frameCount },
    (_, index) => `assets/skins/${skinId}-${animation}-${String(index + 1).padStart(2, "0")}.png`,
  );
}

function getRunFrames(skinId, replacements) {
  const frames = getAnimationFrames(skinId, "run", 8);
  // Reuse intact poses where an exported run frame has a cropped head.
  Object.entries(replacements).forEach(([frame, replacement]) => {
    frames[Number(frame) - 1] = frames[replacement - 1];
  });
  return frames;
}

const SKINS = {
  trailblazer: {
    name: "Trailblazer",
    animations: {
      idle: getAnimationFrames("trailblazer", "idle", 4),
      run: getRunFrames("trailblazer", { 1: 8, 4: 5 }),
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
      run: getRunFrames("cyber-sentinel", { 5: 4, 8: 1 }),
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
      run: getRunFrames("golden-sovereign", { 1: 8, 4: 5 }),
      jump: getAnimationFrames("golden-sovereign", "jump", 4),
      land: getAnimationFrames("golden-sovereign", "land", 4),
      drink: Array.from({ length: 4 }, (_, index) =>
        `assets/water-break/golden-sovereign/${String(index + 1).padStart(2, "0")}.png`),
    },
    frame: { x: -56, y: -105, width: 112, height: 112 },
    drinkFrame: DRINK_FRAME,
  },
};

const MOUNTAIN_SKINS = {
  glacier: "Glacier",
  sunset: "Sunset",
  forest: "Forest",
};

const preloadedSpriteImages = new Map();
Object.values(SKINS).forEach((skin) => {
  Object.values(skin.animations).flat().forEach((source) => {
    if (!preloadedSpriteImages.has(source)) {
      const image = new Image();
      image.decoding = "async";
      image.src = source;
      preloadedSpriteImages.set(source, image);
    }
  });
});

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

function isValidStreakData(data) {
  return data !== null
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

  if (!isValidStreakData(data)) {
    console.error("Saved study streak data has an invalid format; starting with a fresh streak.");
    return createEmptyStreakData();
  }

  return data;
}

function isValidSessionProgress(progress) {
  const isObject = progress !== null && typeof progress === "object";
  const hasSavedBreakInterval = isObject
    && (progress.breakIntervalHours !== undefined
      || progress.breakIntervalMinutes !== undefined
      || progress.breakIntervalSeconds !== undefined);
  const usesHourComponents = isObject && progress.breakIntervalHours !== undefined;
  const breakIntervalHours = usesHourComponents ? progress.breakIntervalHours : 0;
  const breakIntervalMinutes = isObject ? progress.breakIntervalMinutes : undefined;
  const breakIntervalSeconds = isObject
    ? progress.breakIntervalSeconds ?? 0
    : DEFAULT_BREAK_INTERVAL_SECONDS;
  const intervalTotalSeconds = usesHourComponents
    ? breakIntervalHours * 3600 + breakIntervalMinutes * 60 + breakIntervalSeconds
    : breakIntervalMinutes * 60 + breakIntervalSeconds;
  const validBreakInterval = !hasSavedBreakInterval
    || (usesHourComponents
      ? Number.isInteger(breakIntervalHours)
        && breakIntervalHours >= 0
        && breakIntervalHours <= MAX_TIME_HOURS
        && Number.isInteger(breakIntervalMinutes)
        && breakIntervalMinutes >= 0
        && breakIntervalMinutes < 60
        && Number.isInteger(breakIntervalSeconds)
        && breakIntervalSeconds >= 0
        && breakIntervalSeconds < 60
        && intervalTotalSeconds >= 1
        && intervalTotalSeconds <= MAX_BREAK_INTERVAL_SECONDS
      : Number.isInteger(breakIntervalMinutes)
        && breakIntervalMinutes >= 0
        && breakIntervalMinutes <= MAX_BREAK_INTERVAL_MINUTES
        && Number.isInteger(breakIntervalSeconds)
        && breakIntervalSeconds >= 0
        && breakIntervalSeconds < 60
        && intervalTotalSeconds >= 1
        && intervalTotalSeconds <= MAX_BREAK_INTERVAL_SECONDS);
  const savedBreaksEnabled = isObject ? progress.breaksEnabled : undefined;
  const validBreaksEnabled = !isObject
    || savedBreaksEnabled === undefined
    || typeof savedBreaksEnabled === "boolean";
  const maximumBreaks = savedBreaksEnabled === false
    ? 0
    : validBreakInterval && hasSavedBreakInterval
      ? Math.max(
        0,
        Math.ceil(
          progress.sessionLength
          / (intervalTotalSeconds * 1000),
        ) - 1,
      )
      : 2;

  return progress !== null
    && typeof progress === "object"
    && Number.isInteger(progress.sessionLength)
    && progress.sessionLength >= 1000
    && progress.sessionLength <= MAX_SESSION_LENGTH_MS
    && Number.isFinite(progress.remainingTime)
    && progress.remainingTime > 0
    && progress.remainingTime <= progress.sessionLength
    && Number.isInteger(progress.nextWaterBreakIndex)
    && progress.nextWaterBreakIndex >= 0
    && progress.nextWaterBreakIndex <= maximumBreaks
    && validBreakInterval
    && validBreaksEnabled;
}

function loadSessionProgress() {
  const storedProgress = localStorage.getItem(SESSION_PROGRESS_KEY);
  if (storedProgress === null) {
    return null;
  }

  try {
    const progress = JSON.parse(storedProgress);
    if (isValidSessionProgress(progress)) {
      return progress;
    }
  } catch (error) {
    console.error("Could not read saved climbing progress.", error);
    return null;
  }

  console.error("Saved climbing progress has an invalid format; ignoring it.");
  return null;
}

let timerId = null;
let waterBreakTimeoutId = null;
let waterBreakCountdownId = null;
let waterBreakDurationMs = DEFAULT_BREAK_SECONDS * 1000;
let breakIntervalMinutes = DEFAULT_BREAK_INTERVAL_MINUTES;
let breakIntervalSeconds = DEFAULT_BREAK_INTERVAL_SECONDS;
let breakIntervalHours = DEFAULT_BREAK_INTERVAL_HOURS;
let breaksEnabled = true;
let soundVolume = DEFAULT_SOUND_VOLUME;
let soundsMuted = false;
let audioContext = null;
let studyCompletionChimePlayed = false;
let sessionLength = 25 * 60 * 1000;
let remainingTime = sessionLength;
let lastTickAt = null;
let nextWaterBreakIndex = 0;
let climbRoute = BASE_CLIMB_ROUTE.slice();
let waterBreakEndsAt = null;
let selectedSkinId = "trailblazer";
let selectedMountainSkinId = "glacier";
let isPreparingSession = false;
let visualFrameId = null;
let lastVisualFrameTimestamp = null;
let spriteAnimationElapsed = 0;
let cameraTransition = null;
let cameraTrackingEnabled = false;
let spriteAnimationState = "idle";
let spriteAnimationFrameIndex = 0;
let spriteAnimationRepeats = true;
let streakData = loadStreakData();
let savedSessionProgress = loadSessionProgress();
let lastStreakDisplayDate = "";
let lastStreakSaveAt = Date.now();
let lastSessionSaveAt = Date.now();

function getBreakIntervalMilliseconds() {
  return (
    breakIntervalHours * 3600
    + breakIntervalMinutes * 60
    + breakIntervalSeconds
  ) * 1000;
}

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

function getCurrentSessionProgress() {
  if (isPreparingSession) {
    return {
      sessionLength,
      remainingTime,
      nextWaterBreakIndex,
      breakIntervalHours,
      breakIntervalMinutes,
      breakIntervalSeconds,
      breaksEnabled,
    };
  }

  if (timerId === null && waterBreakEndsAt === null) {
    return savedSessionProgress;
  }

  let currentRemainingTime = remainingTime;
  if (timerId !== null && lastTickAt !== null) {
    currentRemainingTime = Math.max(
      0,
      remainingTime - Math.max(0, Date.now() - lastTickAt),
    );
  }

  if (currentRemainingTime <= 0) {
    return null;
  }

  return {
    sessionLength,
    remainingTime: currentRemainingTime,
    nextWaterBreakIndex,
    breakIntervalHours,
    breakIntervalMinutes,
    breakIntervalSeconds,
    breaksEnabled,
  };
}

function saveSessionProgress() {
  const progress = getCurrentSessionProgress();
  if (progress === null || progress.remainingTime <= 0) {
    localStorage.removeItem(SESSION_PROGRESS_KEY);
    savedSessionProgress = null;
    return;
  }

  savedSessionProgress = progress;
  localStorage.setItem(SESSION_PROGRESS_KEY, JSON.stringify(progress));
  lastSessionSaveAt = Date.now();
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
  const attributes = {
    href: frames[spriteAnimationFrameIndex],
    x: frame.x,
    y: frame.y,
    width: frame.width,
    height: frame.height,
  };
  Object.entries(attributes).forEach(([name, value]) => {
    const formattedValue = String(value);
    if (climberImage.getAttribute(name) !== formattedValue) {
      climberImage.setAttribute(name, formattedValue);
    }
  });
}

function setSpriteAnimation(state, repeats = true) {
  spriteAnimationState = state;
  spriteAnimationFrameIndex = 0;
  spriteAnimationRepeats = repeats;
  spriteAnimationElapsed = 0;
  showSpriteFrame();
  requestVisualFrame();
}

function advanceSpriteAnimation(deltaMs) {
  spriteAnimationElapsed += Math.min(deltaMs, SPRITE_FRAME_DURATION_MS * 3);
  if (spriteAnimationElapsed < SPRITE_FRAME_DURATION_MS) {
    return;
  }

  const frameSteps = Math.floor(spriteAnimationElapsed / SPRITE_FRAME_DURATION_MS);
  spriteAnimationElapsed %= SPRITE_FRAME_DURATION_MS;
  const frames = SKINS[selectedSkinId].animations[spriteAnimationState];
  for (let step = 0; step < frameSteps; step += 1) {
    if (spriteAnimationFrameIndex === frames.length - 1) {
      if (!spriteAnimationRepeats) {
        setSpriteAnimation("idle");
        return;
      }

      spriteAnimationFrameIndex = 0;
    } else {
      spriteAnimationFrameIndex += 1;
    }
  }
  showSpriteFrame();
}

function selectSkin(skinId, saveSelection = true) {
  if (timerId !== null || waterBreakEndsAt !== null || isPreparingSession) {
    return;
  }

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

function selectMountainSkin(skinId, saveSelection = true) {
  if (timerId !== null || waterBreakEndsAt !== null || isPreparingSession) {
    return;
  }

  if (!Object.prototype.hasOwnProperty.call(MOUNTAIN_SKINS, skinId)) {
    throw new Error(`Unknown mountain skin: ${skinId}`);
  }

  selectedMountainSkinId = skinId;
  mountain.dataset.skin = skinId;
  mountainSkinButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.mountainSkin === skinId));
  });

  if (saveSelection) {
    localStorage.setItem(MOUNTAIN_SKIN_KEY, skinId);
  }
}

function setSkinSelectionLocked(locked) {
  skinButtons.forEach((button) => {
    button.disabled = locked;
  });
  mountainSkinButtons.forEach((button) => {
    button.disabled = locked;
  });
}

function getRouteLength() {
  return climbRoute.slice(1).reduce((length, point, index) => {
    const previous = climbRoute[index];
    return length + Math.hypot(point.x - previous.x, point.y - previous.y);
  }, 0);
}

let climbRouteLength = getRouteLength();
let breakCheckpointTimes = [];
let waterBreakDistances = [];

function clearSvgChildren(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

function createSvgElement(name, attributes) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attributes).forEach(([attribute, value]) => {
    element.setAttribute(attribute, String(value));
  });
  return element;
}

function getRoutePointAtDistance(distance) {
  let remainingDistance = distance;

  for (let index = 1; index < climbRoute.length; index += 1) {
    const previous = climbRoute[index - 1];
    const point = climbRoute[index];
    const segmentLength = Math.hypot(point.x - previous.x, point.y - previous.y);
    if (remainingDistance <= segmentLength) {
      const progress = remainingDistance / segmentLength;
      return {
        x: previous.x + (point.x - previous.x) * progress,
        y: previous.y + (point.y - previous.y) * progress,
      };
    }

    remainingDistance -= segmentLength;
  }

  return climbRoute[climbRoute.length - 1];
}

function getDistanceAtSessionTime(elapsedMs, lengthMs) {
  const progress = elapsedMs / lengthMs;
  return progress * climbRouteLength;
}

function getPeakFlagPath(point) {
  return `M ${point.x} ${point.y} L ${point.x} ${point.y - 34} M ${point.x} ${point.y - 34} L ${point.x + 22} ${point.y - 27} L ${point.x} ${point.y - 20} Z`;
}

function getSceneAspectRatio() {
  const { width, height } = gameBoard.getBoundingClientRect();
  return width > 0 && height > 0 ? width / height : 8 / 5;
}

function getFullSceneViewBox() {
  const lastPoint = climbRoute[climbRoute.length - 1];
  const height = 500;
  return {
    x: 0,
    y: 0,
    width: Math.max(800, lastPoint.x + 450, height * getSceneAspectRatio()),
    height,
  };
}

function getCameraViewBoxDimensions(preferredWidth) {
  const sceneBounds = getFullSceneViewBox();
  const aspectRatio = getSceneAspectRatio();
  let width = Math.min(sceneBounds.width, Math.max(1, preferredWidth));
  let height = width / aspectRatio;

  if (height > sceneBounds.height) {
    height = sceneBounds.height;
    width = Math.min(sceneBounds.width, height * aspectRatio);
  };

  return { width, height };
}

function getFocusedViewBox(point) {
  const previewPadding = 16;
  const climberTop = Number(climberImage.getAttribute("y"));
  const climberHeight = Number(climberImage.getAttribute("height"));
  const previewHeight = climberHeight + previewPadding * 2;
  const preferredWidth = Math.max(320, previewHeight * getSceneAspectRatio());
  const { width, height } = getCameraViewBoxDimensions(preferredWidth);
  const climberCenterY = point.y + climberTop + climberHeight / 2;
  return clampCameraViewBox({
    x: point.x - width / 2,
    y: climberCenterY - height / 2,
    width,
    height,
  });
}

function clampCameraViewBox(viewBox) {
  const sceneBounds = getFullSceneViewBox();
  const width = Math.min(sceneBounds.width, Math.max(1, viewBox.width));
  const height = Math.min(sceneBounds.height, Math.max(1, viewBox.height));
  return {
    x: Math.min(
      sceneBounds.x + sceneBounds.width - width,
      Math.max(sceneBounds.x, viewBox.x),
    ),
    y: Math.min(
      sceneBounds.y + sceneBounds.height - height,
      Math.max(sceneBounds.y - CLIMBER_CAMERA_TOP_MARGIN, viewBox.y),
    ),
    width,
    height,
  };
}

function setCameraViewBox(viewBox) {
  const clampedViewBox = clampCameraViewBox(viewBox);
  const formattedViewBox = [
    clampedViewBox.x,
    clampedViewBox.y,
    clampedViewBox.width,
    clampedViewBox.height,
  ].map((value) => Number(value.toFixed(3))).join(" ");
  if (mountain.getAttribute("viewBox") !== formattedViewBox) {
    mountain.setAttribute("viewBox", formattedViewBox);
  }
}

function parseCameraViewBox() {
  const values = mountain.getAttribute("viewBox").split(/\s+/).map(Number);
  return {
    x: values[0],
    y: values[1],
    width: values[2],
    height: values[3],
  };
}

function cancelCameraTransition() {
  cameraTransition = null;
}

function animateCameraTo(targetViewBox, durationMs, onComplete) {
  cancelCameraTransition();
  cameraTransition = {
    startViewBox: clampCameraViewBox(parseCameraViewBox()),
    targetViewBox: clampCameraViewBox(targetViewBox),
    durationMs: Math.max(1, durationMs),
    startTime: null,
    onComplete,
  };
  requestVisualFrame();
}

function requestVisualFrame() {
  if (visualFrameId === null) {
    visualFrameId = requestAnimationFrame(renderVisualFrame);
  }
}

function updateCameraTransition(timestamp) {
  if (cameraTransition === null) {
    return;
  }

  const transition = cameraTransition;
  if (transition.startTime === null) {
    transition.startTime = timestamp;
  }

  const progress = Math.min(1, (timestamp - transition.startTime) / transition.durationMs);
  const easedProgress = progress < 0.5
    ? 4 * progress ** 3
    : 1 - ((-2 * progress + 2) ** 3) / 2;
  setCameraViewBox({
    x: transition.startViewBox.x
      + (transition.targetViewBox.x - transition.startViewBox.x) * easedProgress,
    y: transition.startViewBox.y
      + (transition.targetViewBox.y - transition.startViewBox.y) * easedProgress,
    width: transition.startViewBox.width
      + (transition.targetViewBox.width - transition.startViewBox.width) * easedProgress,
    height: transition.startViewBox.height
      + (transition.targetViewBox.height - transition.startViewBox.height) * easedProgress,
  });

  if (progress >= 1) {
    cameraTransition = null;
    transition.onComplete?.();
  }
}

function getFollowingViewBox(distance) {
  const point = getRoutePointAtDistance(distance);
  const { width, height } = getCameraViewBoxDimensions(800);
  return clampCameraViewBox({
    x: point.x - width * 0.625,
    y: point.y - height * 0.8,
    width,
    height,
  });
}

function getElapsedStudyTime(now) {
  const elapsedBeforeTick = sessionLength - remainingTime;
  const elapsedSinceTick = timerId !== null && lastTickAt !== null
    ? Math.max(0, now - lastTickAt)
    : 0;
  const nextCheckpointTime = breakCheckpointTimes[nextWaterBreakIndex];
  return Math.min(
    elapsedBeforeTick + elapsedSinceTick,
    sessionLength,
    nextCheckpointTime ?? sessionLength,
  );
}

function updateClimberVisuals(now, deltaMs) {
  if (timerId === null || waterBreakEndsAt !== null || lastTickAt === null) {
    return;
  }

  const elapsedTime = getElapsedStudyTime(now);
  const distance = getDistanceAtSessionTime(elapsedTime, sessionLength);
  const point = getRoutePointAtDistance(distance);
  setSpritePosition(point);

  if (cameraTrackingEnabled && cameraTransition === null) {
    const target = getFollowingViewBox(distance);
    const current = parseCameraViewBox();
    const blend = 1 - Math.exp(-deltaMs / 100);
    setCameraViewBox({
      x: current.x + (target.x - current.x) * blend,
      y: current.y + (target.y - current.y) * blend,
      width: current.width + (target.width - current.width) * blend,
      height: current.height + (target.height - current.height) * blend,
    });
  }
}

function renderVisualFrame(timestamp) {
  visualFrameId = null;
  const deltaMs = lastVisualFrameTimestamp === null
    ? 0
    : Math.min(100, Math.max(0, timestamp - lastVisualFrameTimestamp));
  lastVisualFrameTimestamp = timestamp;

  advanceSpriteAnimation(deltaMs);
  updateCameraTransition(timestamp);
  updateClimberVisuals(Date.now(), deltaMs);
  requestVisualFrame();
}

function getSummitViewBox(point) {
  const climberTop = Number(climberImage.getAttribute("y"));
  const climberHeight = Number(climberImage.getAttribute("height"));
  const jumpHeight = 18;
  const topPadding = 24;
  const bottomPadding = 16;
  const previewHeight = climberHeight + jumpHeight + topPadding + bottomPadding;
  const preferredWidth = Math.max(320, previewHeight * getSceneAspectRatio());
  const { width, height } = getCameraViewBoxDimensions(preferredWidth);
  const summitSurfaceY = point.y + climberTop + climberHeight;
  const sceneBounds = getFullSceneViewBox();

  return {
    x: Math.min(
      sceneBounds.width - width,
      Math.max(0, point.x - width / 2),
    ),
    y: summitSurfaceY + bottomPadding - height,
    width,
    height,
  };
}

function setSummitCameraViewBox(viewBox) {
  mountain.setAttribute(
    "viewBox",
    `${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`,
  );
}

function resizeScene() {
  updateBackgroundRanges();
  if (cameraTransition !== null) {
    return;
  }

  if (sprite.classList.contains("is-celebrating")) {
    setSummitCameraViewBox(getSummitViewBox(climbRoute[climbRoute.length - 1]));
    return;
  }

  if (cameraTrackingEnabled) {
    const elapsedTime = sessionLength - remainingTime;
    setCameraViewBox(getFollowingViewBox(
      getDistanceAtSessionTime(elapsedTime, sessionLength),
    ));
    return;
  }

  const currentViewBox = parseCameraViewBox();
  const { width, height } = getCameraViewBoxDimensions(currentViewBox.width);
  setCameraViewBox({
    x: currentViewBox.x + currentViewBox.width / 2 - width / 2,
    y: currentViewBox.y + currentViewBox.height / 2 - height / 2,
    width,
    height,
  });
}

function getQuadraticCurvePoints(start, control, end, steps = 4) {
  return Array.from({ length: steps }, (_, index) => {
    const progress = (index + 1) / steps;
    const inverse = 1 - progress;
    return {
      x: inverse ** 2 * start.x
        + 2 * inverse * progress * control.x
        + progress ** 2 * end.x,
      y: inverse ** 2 * start.y
        + 2 * inverse * progress * control.y
        + progress ** 2 * end.y,
    };
  });
}

function getPeakVariation(index, offset = 0) {
  const value = Math.sin((index + 1) * 12.9898 + offset * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function getExtendedBackgroundRangePath(
  endX,
  startY,
  peakMinY,
  peakMaxY,
  valleyMinY,
  valleyMaxY,
  seed,
) {
  let x = 800;
  let index = 0;
  let path = `M 800 ${startY}`;
  while (x < endX) {
    const width = 180 + getPeakVariation(index, seed) * 140;
    const summitX = Math.min(endX, x + width * (0.42 + getPeakVariation(index, seed + 1) * 0.18));
    const valleyX = Math.min(endX, x + width);
    const summitY = peakMinY + getPeakVariation(index, seed + 2) * (peakMaxY - peakMinY);
    const valleyY = valleyMinY + getPeakVariation(index, seed + 3) * (valleyMaxY - valleyMinY);
    path += ` L ${summitX} ${summitY} L ${valleyX} ${valleyY}`;
    x = valleyX;
    index += 1;
  }
  return `${path} L ${endX} 500 L 800 500 Z`;
}

function updateBackgroundRanges() {
  clearSvgChildren(generatedBackgroundRanges);
  const backgroundWidth = getFullSceneViewBox().width;
  if (backgroundWidth <= 800) {
    return;
  }

  generatedBackgroundRanges.append(
    createSvgElement("path", {
      class: "distant-range far-range",
      d: getExtendedBackgroundRangePath(
        backgroundWidth + 200,
        294,
        205,
        290,
        275,
        340,
        11,
      ),
    }),
    createSvgElement("path", {
      class: "distant-range near-range",
      d: getExtendedBackgroundRangePath(
        backgroundWidth + 200,
        389,
        285,
        350,
        355,
        415,
        17,
      ),
    }),
  );
}

function getRouteHeightAtX(x) {
  if (x <= climbRoute[0].x) {
    return climbRoute[0].y;
  }
  const lastPoint = climbRoute[climbRoute.length - 1];
  if (x >= lastPoint.x) {
    return lastPoint.y;
  }

  let low = 0;
  let high = climbRoute.length - 1;
  while (low + 1 < high) {
    const middle = Math.floor((low + high) / 2);
    if (climbRoute[middle].x < x) {
      low = middle;
    } else {
      high = middle;
    }
  }

  const left = climbRoute[low];
  const right = climbRoute[high];
  const progress = (x - left.x) / (right.x - left.x);
  return left.y + (right.y - left.y) * progress;
}

function createGeneratedPeakDetails(peakInfo, nextPoint, textureEndX) {
  const { start, valley, shoulder, peak, width, index } = peakInfo;
  const snowWidth = 38 + getPeakVariation(index, 1) * 18;
  const snowHeight = 30 + getPeakVariation(index, 2) * 12;
  const detailGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
  detailGroup.setAttribute("class", "generated-mountain-details");
  detailGroup.setAttribute("clip-path", "url(#generated-mountain-clip)");

  detailGroup.append(
    createSvgElement("path", {
      class: "cliff-face cliff-face-light",
      d: `M ${valley.x} ${valley.y} L ${shoulder.x} ${shoulder.y} L ${peak.x} ${peak.y} L ${peak.x - width * 0.12} ${peak.y + 112} L ${shoulder.x - width * 0.2} ${shoulder.y + 108} L ${valley.x + width * 0.1} 500 Z`,
    }),
    createSvgElement("path", {
      class: "cliff-face cliff-face-shadow",
      d: `M ${start.x} ${start.y} L ${valley.x} ${valley.y} L ${valley.x + width * 0.14} ${valley.y + 92} L ${start.x + width * 0.34} ${start.y + 142} Z`,
    }),
    createSvgElement("path", {
      class: "cliff-face cliff-face-mid",
      d: `M ${valley.x + width * 0.12} ${valley.y + 65} L ${shoulder.x - width * 0.1} ${shoulder.y + 62} L ${peak.x - width * 0.12} ${peak.y + 120} L ${peak.x - width * 0.34} ${peak.y + 218} L ${valley.x + width * 0.5} 500 Z`,
    }),
    createSvgElement("path", {
      class: "cliff-face cliff-face-dark",
      d: `M ${peak.x} ${peak.y} Q ${peak.x + width * 0.15} ${peak.y + 45} ${nextPoint.x} ${nextPoint.y} L ${nextPoint.x + width * 0.16} 500 L ${peak.x + width * 0.2} 500 Z`,
    }),
    createSvgElement("path", {
      class: "cliff-face cliff-face-highlight",
      d: `M ${shoulder.x - width * 0.1} ${shoulder.y + 50} Q ${peak.x - width * 0.2} ${peak.y + 62} ${peak.x} ${peak.y} L ${peak.x - width * 0.2} ${peak.y + 120} Z`,
    }),
  );

  detailGroup.append(createSvgElement("path", {
    class: "rock-grain generated-rock-grain",
    d: `M ${start.x} 80 H ${textureEndX} V 500 H ${start.x} Z`,
  }));

  let strataPath = "";
  let screePath = "";
  let screeHighlightPath = "";
  for (let detailIndex = 0; detailIndex < 7; detailIndex += 1) {
    const ratio = 0.08 + getPeakVariation(index, detailIndex + 6) * 0.82;
    const startX = start.x + (nextPoint.x - start.x) * ratio;
    const endX = Math.min(nextPoint.x - 8, startX + 28 + getPeakVariation(index, detailIndex + 15) * 58);
    const offset = 38 + getPeakVariation(index, detailIndex + 24) * 145;
    const startY = Math.min(485, getRouteHeightAtX(startX) + offset);
    const endY = Math.min(488, getRouteHeightAtX(endX) + offset + 8);
    strataPath += `M ${startX} ${startY} Q ${(startX + endX) / 2} ${startY + 5} ${endX} ${endY} `;

    const screeX = valley.x + (peak.x - valley.x) * (0.08 + getPeakVariation(index, detailIndex + 33) * 0.82);
    const screeY = Math.min(480, getRouteHeightAtX(screeX) + 42 + getPeakVariation(index, detailIndex + 42) * 95);
    const screeLength = 12 + getPeakVariation(index, detailIndex + 51) * 24;
    const screeRise = 9 + getPeakVariation(index, detailIndex + 60) * 18;
    screePath += `M ${screeX} ${screeY} l ${screeLength} ${-screeRise} m ${screeLength * 0.18} ${screeRise * 0.68} l ${screeLength * 0.72} ${-screeRise * 0.74} `;
    screeHighlightPath += `M ${screeX + 3} ${screeY - 5} l ${screeLength * 0.62} ${-screeRise * 0.72} `;
  }
  detailGroup.append(
    createSvgElement("path", { class: "mountain-strata", d: strataPath }),
    createSvgElement("path", { class: "mountain-scree", d: screePath }),
    createSvgElement("path", { class: "mountain-scree-highlight", d: screeHighlightPath }),
  );

  detailGroup.append(
    createSvgElement("path", {
      class: "snow-shadow",
      d: `M ${peak.x - snowWidth} ${peak.y + snowHeight * 0.72} C ${peak.x - snowWidth * 0.76} ${peak.y + snowHeight * 0.43} ${peak.x - snowWidth * 0.36} ${peak.y + snowHeight * 0.18} ${peak.x} ${peak.y} C ${peak.x + snowWidth * 0.36} ${peak.y + snowHeight * 0.1} ${peak.x + snowWidth * 0.72} ${peak.y + snowHeight * 0.54} ${peak.x + snowWidth} ${peak.y + snowHeight} L ${peak.x + snowWidth * 0.61} ${peak.y + snowHeight * 0.76} L ${peak.x + snowWidth * 0.25} ${peak.y + snowHeight * 0.88} L ${peak.x - snowWidth * 0.12} ${peak.y + snowHeight * 0.7} L ${peak.x - snowWidth * 0.48} ${peak.y + snowHeight * 0.83} Z`,
    }),
    createSvgElement("path", {
      class: "snow-cap",
      d: `M ${peak.x - snowWidth} ${peak.y + snowHeight * 0.58} C ${peak.x - snowWidth * 0.76} ${peak.y + snowHeight * 0.34} ${peak.x - snowWidth * 0.36} ${peak.y + snowHeight * 0.14} ${peak.x} ${peak.y} C ${peak.x + snowWidth * 0.36} ${peak.y + snowHeight * 0.08} ${peak.x + snowWidth * 0.72} ${peak.y + snowHeight * 0.42} ${peak.x + snowWidth} ${peak.y + snowHeight * 0.82} L ${peak.x + snowWidth * 0.61} ${peak.y + snowHeight * 0.64} L ${peak.x + snowWidth * 0.25} ${peak.y + snowHeight * 0.78} L ${peak.x - snowWidth * 0.12} ${peak.y + snowHeight * 0.59} L ${peak.x - snowWidth * 0.48} ${peak.y + snowHeight * 0.72} Z`,
    }),
    createSvgElement("path", {
      class: "snow-field",
      d: `M ${peak.x - snowWidth * 0.8} ${peak.y + snowHeight + 12} C ${peak.x - snowWidth * 0.78} ${peak.y + snowHeight * 0.9} ${peak.x - snowWidth * 0.64} ${peak.y + snowHeight * 0.76} ${peak.x - snowWidth * 0.48} ${peak.y + snowHeight * 0.72} L ${peak.x - snowWidth * 0.12} ${peak.y + snowHeight * 0.59} L ${peak.x + snowWidth * 0.25} ${peak.y + snowHeight * 0.78} L ${peak.x + snowWidth * 0.61} ${peak.y + snowHeight * 0.64} L ${peak.x + snowWidth * 0.92} ${peak.y + snowHeight + 16} C ${peak.x + snowWidth * 0.78} ${peak.y + snowHeight + 10} ${peak.x + snowWidth * 0.61} ${peak.y + snowHeight + 6} ${peak.x + snowWidth * 0.48} ${peak.y + snowHeight + 6} L ${peak.x + snowWidth * 0.12} ${peak.y + snowHeight + 20} Z`,
    }),
  );

  [0.08, 0.17, 0.27, 0.38, 0.49, 0.6, 0.7, 0.79, 0.88].forEach((ratio, treeIndex) => {
    const x = start.x + (peak.x - start.x) * ratio;
    const surfaceY = getRouteHeightAtX(x);
    if (surfaceY < 195 || surfaceY > 425) {
      return;
    }
    const treeBaseY = Math.min(480, surfaceY + 30);
    const scale = 0.3 + getPeakVariation(index, treeIndex + 70) * 0.15;
    detailGroup.append(createSvgElement("use", {
      href: "#pine-tree-shape",
      transform: `translate(${x} ${treeBaseY}) scale(${scale})`,
    }));
  });

  return detailGroup;
}

function getBaseMountainRidgePath() {
  const routePath = BASE_CLIMB_ROUTE
    .slice(0, -1)
    .map(({ x, y }) => `${x} ${y}`)
    .join(" L ");
  return `M 0 500 L ${routePath} C 676 145 686 119 695 105 C 698 101 699 100 700 100`;
}

function updateClimbRoute(
  lengthMs,
  intervalHours,
  intervalMinutes,
  intervalSeconds,
  shouldUseBreaks = true,
) {
  const intervalMs = (
    intervalHours * 3600
    + intervalMinutes * 60
    + intervalSeconds
  ) * 1000;
  const checkpointCount = shouldUseBreaks
    ? Math.max(0, Math.ceil(lengthMs / intervalMs) - 1)
    : 0;
  const terrainCheckpointCount = Math.max(0, Math.ceil(lengthMs / intervalMs) - 1);
  const extraPeakCount = Math.min(
    MAX_GENERATED_EXTRA_PEAKS,
    Math.max(0, terrainCheckpointCount - 2),
  );
  const generatedPeaks = [];
  climbRoute = BASE_CLIMB_ROUTE.slice();

  for (let index = 0; index < extraPeakCount; index += 1) {
    const previousPeak = climbRoute[climbRoute.length - 1];
    const width = 250 + getPeakVariation(index) * 100;
    const peak = {
      x: previousPeak.x + width,
      y: 52 + getPeakVariation(index, 1) * 78,
    };
    const valley = {
      x: previousPeak.x + width * (0.32 + getPeakVariation(index, 2) * 0.1),
      y: 270 + getPeakVariation(index, 3) * 90,
    };
    const shoulder = {
      x: previousPeak.x + width * (0.7 + getPeakVariation(index, 4) * 0.12),
      y: peak.y + 68 + getPeakVariation(index, 5) * 32,
    };
    const firstControl = {
      x: previousPeak.x + width * 0.15,
      y: previousPeak.y + (valley.y - previousPeak.y) * 0.72,
    };
    const secondControl = {
      x: valley.x + width * 0.16,
      y: valley.y + 34,
    };
    const thirdControl = {
      x: shoulder.x + width * 0.12,
      y: shoulder.y - 8,
    };
    climbRoute.push(
      ...getQuadraticCurvePoints(previousPeak, firstControl, valley),
      ...getQuadraticCurvePoints(valley, secondControl, shoulder),
      ...getQuadraticCurvePoints(shoulder, thirdControl, peak),
    );
    generatedPeaks.push({
      start: previousPeak,
      valley,
      shoulder,
      peak,
      width,
      index,
    });
  }

  climbRouteLength = getRouteLength();
  breakCheckpointTimes = Array.from(
    { length: checkpointCount },
    (_, index) => (index + 1) * intervalMs,
  );
  waterBreakDistances = breakCheckpointTimes.map((checkpointTime) =>
    getDistanceAtSessionTime(checkpointTime, lengthMs));

  clearSvgChildren(generatedTerrain);
  clearSvgChildren(checkpointMarkers);
  clearSvgChildren(summitMarker);
  updateBackgroundRanges();

  const baseSummit = BASE_CLIMB_ROUTE[BASE_CLIMB_ROUTE.length - 1];
  const extension = climbRoute.slice(BASE_CLIMB_ROUTE.length);
  if (extension.length > 0) {
    const ridgePoints = [baseSummit, ...extension];
    const lastPeak = ridgePoints[ridgePoints.length - 1];
    const peakWidth = generatedPeaks[generatedPeaks.length - 1].width;
    const tailShoulder = { x: lastPeak.x + peakWidth * 0.42, y: lastPeak.y + 105 };
    const tailSlope = { x: lastPeak.x + peakWidth * 0.82, y: 385 };
    const tailEnd = { x: lastPeak.x + Math.max(500, peakWidth * 1.7), y: 500 };
    const ridgePath = ridgePoints.map(({ x, y }) => `L ${x} ${y}`).join(" ");
    const tailPath = `Q ${lastPeak.x + peakWidth * 0.18} ${lastPeak.y + 54} ${tailShoulder.x} ${tailShoulder.y} Q ${lastPeak.x + peakWidth * 0.72} ${tailSlope.y - 25} ${tailSlope.x} ${tailSlope.y} L ${tailEnd.x} ${tailEnd.y}`;
    const terrainPath = `M ${baseSummit.x} ${baseSummit.y} ${ridgePath} ${tailPath} L ${baseSummit.x} 500 Z`;
    const baseRidgePath = getBaseMountainRidgePath();
    const extensionRidgePath = extension.map(({ x, y }) => `${x} ${y}`).join(" L ");
    mountainFill.setAttribute(
      "d",
      `${baseRidgePath} L ${baseSummit.x} 500 L 0 500 Z`,
    );
    mountainRockOutline.setAttribute("d", baseRidgePath);
    mountainClipPath.setAttribute(
      "d",
      `${baseRidgePath} L ${extensionRidgePath} ${tailPath} L 0 500 Z`,
    );
    generatedMountainClipPath.setAttribute("d", terrainPath);
    generatedTerrain.append(
      createSvgElement("path", {
        class: "generated-mountain-fill",
        d: terrainPath,
      }),
    );
    generatedPeaks.forEach((peakInfo, peakIndex) => {
      const nextPoint = generatedPeaks[peakIndex + 1]?.valley ?? tailShoulder;
      const textureEndX = peakIndex === generatedPeaks.length - 1
        ? tailEnd.x
        : peakInfo.peak.x;
      generatedTerrain.append(createGeneratedPeakDetails(peakInfo, nextPoint, textureEndX));
    });
    generatedTerrain.append(
      createSvgElement("path", {
        class: "generated-mountain-edge",
        d: `M ${ridgePoints.map(({ x, y }) => `${x} ${y}`).join(" L ")} ${tailPath}`,
      }),
    );
  } else {
    mountainFill.setAttribute("d", originalMountainArtwork.fill);
    mountainClipPath.setAttribute("d", originalMountainArtwork.clip);
    mountainRockOutline.setAttribute("d", originalMountainArtwork.outline);
    generatedMountainClipPath.setAttribute("d", "");
  }

  const checkpointFlags = breakCheckpointTimes.map((checkpointTime) => {
    const distance = getDistanceAtSessionTime(checkpointTime, lengthMs);
    return getPeakFlagPath(getRoutePointAtDistance(distance));
  });
  if (checkpointFlags.length > 0) {
    checkpointMarkers.append(createSvgElement("path", {
      class: "peak-flag",
      d: checkpointFlags.join(" "),
    }));
  }
  summitMarker.append(createSvgElement("path", {
    class: "peak-flag",
    d: getPeakFlagPath(climbRoute[climbRoute.length - 1]),
  }));
  setCameraViewBox(getFullSceneViewBox());
}

function refreshClimbPreview() {
  if (timerId !== null || waterBreakEndsAt !== null || savedSessionProgress !== null) {
    return;
  }

  const enteredLength = readTimeInputs(hoursInput, timeInput, secondsInput) * 1000;
  updateClimbRoute(
    enteredLength >= 1000 ? enteredLength : 1000,
    breakIntervalHours,
    breakIntervalMinutes,
    breakIntervalSeconds,
    breaksEnabled,
  );
  const startPoint = positionSprite(0);
  setCameraViewBox(getFocusedViewBox(startPoint));
}

function readTimeInputs(hoursField, minutesField, secondsField) {
  const hours = Number(hoursField.value);
  const minutes = Number(minutesField.value);
  const seconds = Number(secondsField.value);
  const totalSeconds = (
    Math.floor(Number.isFinite(hours) ? Math.min(MAX_TIME_HOURS, Math.max(0, hours)) : 0) * 3600
    + Math.floor(Number.isFinite(minutes) ? Math.min(59, Math.max(0, minutes)) : 0) * 60
    + Math.floor(Number.isFinite(seconds) ? Math.min(59, Math.max(0, seconds)) : 0)
  );
  return Math.min(MAX_TIME_SECONDS, totalSeconds);
}

function writeTimeInputs(hoursField, minutesField, secondsField, totalSeconds) {
  const normalizedSeconds = Math.min(MAX_TIME_SECONDS, Math.max(0, Math.floor(totalSeconds)));
  hoursField.value = String(Math.floor(normalizedSeconds / 3600));
  minutesField.value = String(Math.floor((normalizedSeconds % 3600) / 60));
  secondsField.value = String(normalizedSeconds % 60);
}

function formatTime(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function positionSprite(distance) {
  const point = getRoutePointAtDistance(distance);
  setSpritePosition(point);
  if (cameraTrackingEnabled) {
    setCameraViewBox(getFollowingViewBox(distance));
  }
  return point;
}

function setSpritePosition(point) {
  const transform = `translate(${point.x.toFixed(3)} ${point.y.toFixed(3)})`;
  if (sprite.getAttribute("transform") !== transform) {
    sprite.setAttribute("transform", transform);
  }
}

function updateTimer() {
  const formattedTime = formatTime(remainingTime);
  if (timerText.textContent !== formattedTime) {
    timerText.textContent = formattedTime;
  }
}

function loadSoundPreferences() {
  const savedVolumeText = localStorage.getItem(SOUND_VOLUME_KEY);
  if (savedVolumeText !== null) {
    const savedVolume = Number(savedVolumeText);
    if (Number.isFinite(savedVolume) && savedVolume >= 0 && savedVolume <= 1) {
      soundVolume = savedVolume;
    }
  }
  soundsMuted = localStorage.getItem(SOUNDS_MUTED_KEY) === "true";
  soundVolumeInput.value = String(soundVolume);
  soundsMutedInput.checked = soundsMuted;
  soundVolumeValue.textContent = `${Math.round(soundVolume * 100)}%`;
}

function saveSoundPreferences() {
  const inputVolume = Number(soundVolumeInput.value);
  soundVolume = Number.isFinite(inputVolume)
    ? Math.min(1, Math.max(0, inputVolume))
    : DEFAULT_SOUND_VOLUME;
  soundsMuted = soundsMutedInput.checked;
  soundVolumeValue.textContent = `${Math.round(soundVolume * 100)}%`;
  localStorage.setItem(SOUND_VOLUME_KEY, String(soundVolume));
  localStorage.setItem(SOUNDS_MUTED_KEY, String(soundsMuted));
  if (!soundsMuted && soundVolume > 0) {
    prepareChimeAudio();
  }
}

function prepareChimeAudio() {
  if (audioContext === null) {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (typeof AudioContextConstructor !== "function") {
      console.error("Web Audio is not supported; timer chimes are unavailable.");
      return;
    }
    audioContext = new AudioContextConstructor();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => {
      console.error("Could not resume timer chime audio.", error);
    });
  }
}

function playChime(type) {
  if (soundsMuted || soundVolume === 0 || audioContext === null) {
    return;
  }

  if (audioContext.state !== "running") {
    audioContext.resume()
      .then(() => playChime(type))
      .catch((error) => {
        console.error("Could not play timer chime audio.", error);
      });
    return;
  }

  const chime = type === "study"
    ? {
      waveform: "sine",
      notes: [523.25, 659.25, 783.99, 1046.5],
      spacing: 0.12,
      duration: 0.38,
    }
    : {
      waveform: "triangle",
      notes: [783.99, 659.25, 523.25],
      spacing: 0.16,
      duration: 0.42,
    };
  const startTime = audioContext.currentTime;

  chime.notes.forEach((frequency, index) => {
    const noteStart = startTime + index * chime.spacing;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = chime.waveform;
    oscillator.frequency.setValueAtTime(frequency, noteStart);
    gain.gain.setValueAtTime(0.0001, noteStart);
    gain.gain.linearRampToValueAtTime(soundVolume * 0.16, noteStart + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + chime.duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(noteStart);
    oscillator.stop(noteStart + chime.duration);
  });
}

function saveBreakDuration() {
  const chosenSeconds = Math.max(
    1,
    readTimeInputs(
      breakDurationHoursInput,
      breakDurationMinutesInput,
      breakDurationSecondsInput,
    ),
  );
  writeTimeInputs(
    breakDurationHoursInput,
    breakDurationMinutesInput,
    breakDurationSecondsInput,
    chosenSeconds,
  );
  waterBreakDurationMs = chosenSeconds * 1000;
  localStorage.setItem(BREAK_SECONDS_KEY, String(chosenSeconds));
  return chosenSeconds;
}

function saveStudyDuration() {
  const chosenSeconds = Math.max(
    1,
    readTimeInputs(hoursInput, timeInput, secondsInput),
  );
  writeTimeInputs(hoursInput, timeInput, secondsInput, chosenSeconds);
  sessionLength = chosenSeconds * 1000;
  remainingTime = sessionLength;
  localStorage.setItem(HOURS_KEY, String(Math.floor(chosenSeconds / 3600)));
  localStorage.setItem(TIME_KEY, String(Math.floor((chosenSeconds % 3600) / 60)));
  localStorage.setItem(SECONDS_KEY, String(chosenSeconds % 60));
  timerText.textContent = formatTime(sessionLength);
  refreshClimbPreview();
}

function saveBreakInterval() {
  const intervalTotalSeconds = Math.max(
    1,
    readTimeInputs(
      breakIntervalHoursInput,
      breakIntervalMinutesInput,
      breakIntervalSecondsInput,
    ),
  );
  breakIntervalHours = Math.floor(intervalTotalSeconds / 3600);
  breakIntervalMinutes = Math.floor((intervalTotalSeconds % 3600) / 60);
  breakIntervalSeconds = intervalTotalSeconds % 60;
  writeTimeInputs(
    breakIntervalHoursInput,
    breakIntervalMinutesInput,
    breakIntervalSecondsInput,
    intervalTotalSeconds,
  );
  localStorage.setItem(BREAK_INTERVAL_HOURS_KEY, String(breakIntervalHours));
  localStorage.setItem(BREAK_INTERVAL_KEY, String(breakIntervalMinutes));
  localStorage.setItem(BREAK_INTERVAL_SECONDS_KEY, String(breakIntervalSeconds));
  refreshClimbPreview();
  return intervalTotalSeconds;
}

function saveBreaksEnabled() {
  breaksEnabled = breaksEnabledInput.checked;
  localStorage.setItem(BREAKS_ENABLED_KEY, String(breaksEnabled));
  refreshClimbPreview();
  return breaksEnabled;
}

function setSessionControlsDisabled(disabled) {
  [
    hoursInput,
    timeInput,
    secondsInput,
    breakDurationHoursInput,
    breakDurationMinutesInput,
    breakDurationSecondsInput,
    breakIntervalHoursInput,
    breakIntervalMinutesInput,
    breakIntervalSecondsInput,
    breaksEnabledInput,
  ].forEach((input) => {
    input.disabled = disabled;
  });
}

function stopSession() {
  clearInterval(timerId);
  clearInterval(waterBreakCountdownId);
  clearTimeout(waterBreakTimeoutId);
  cancelCameraTransition();
  timerId = null;
  waterBreakCountdownId = null;
  waterBreakTimeoutId = null;
  waterBreakEndsAt = null;
  lastTickAt = null;
  isPreparingSession = false;
  cameraTrackingEnabled = false;
  sprite.classList.remove("is-resting");
  sprite.classList.remove("is-climbing");
  startButton.disabled = false;
  startButton.textContent = "Start climb";
  cancelClimbButton.hidden = true;
  timerHeading.textContent = "Study duration";
  setSessionControlsDisabled(false);
  setSkinSelectionLocked(false);
  endBreakButton.hidden = true;
  localStorage.removeItem(SESSION_PROGRESS_KEY);
  savedSessionProgress = null;
}

function finishClimb() {
  if (!studyCompletionChimePlayed) {
    studyCompletionChimePlayed = true;
    playChime("study");
  }
  saveStreakData();
  stopSession();
  const summitPoint = climbRoute[climbRoute.length - 1];
  const climberBottomOffset = Number(climberImage.getAttribute("y"))
    + Number(climberImage.getAttribute("height"));
  sprite.setAttribute(
    "transform",
    `translate(${summitPoint.x} ${summitPoint.y - climberBottomOffset})`,
  );
  setSummitCameraViewBox(getSummitViewBox(summitPoint));
  setSpriteAnimation("jump", false);
  sprite.classList.add("is-celebrating");
  fireworks.classList.add("show");
  climbStatus.textContent = "Summit reached!";
}

function cancelClimb() {
  stopSession();
  sprite.classList.remove("is-celebrating");
  fireworks.classList.remove("show");
  nextWaterBreakIndex = 0;
  remainingTime = sessionLength;
  updateTimer();
  setSpriteAnimation("idle");
  const startPoint = positionSprite(0);
  climbStatus.textContent = "Climb cancelled.";
  animateCameraTo(getFocusedViewBox(startPoint), 450);
}

function updateWaterBreakCountdown() {
  const secondsLeft = Math.max(0, Math.ceil((waterBreakEndsAt - Date.now()) / 1000));
  const formattedTime = formatTime(secondsLeft * 1000);
  if (timerText.textContent !== formattedTime) {
    timerText.textContent = formattedTime;
  }
}

function resumeClimb() {
  if (waterBreakEndsAt === null) {
    return;
  }

  const breakCompleted = Date.now() >= waterBreakEndsAt;
  clearInterval(waterBreakCountdownId);
  clearTimeout(waterBreakTimeoutId);
  waterBreakCountdownId = null;
  waterBreakTimeoutId = null;
  waterBreakEndsAt = null;
  timerHeading.textContent = "Study duration";
  endBreakButton.hidden = true;
  updateTimer();
  sprite.classList.remove("is-resting");
  sprite.classList.add("is-climbing");
  setSpriteAnimation("run");
  climbStatus.textContent = "";
  lastTickAt = Date.now();
  timerId = setInterval(tick, 250);
  if (breakCompleted) {
    playChime("break");
  }
}

function startWaterBreak() {
  clearInterval(timerId);
  timerId = null;
  lastTickAt = null;
  saveStreakData();
  waterBreakEndsAt = Date.now() + waterBreakDurationMs;
  nextWaterBreakIndex += 1;
  saveSessionProgress();
  sprite.classList.remove("is-climbing");
  sprite.classList.add("is-resting");
  setSpriteAnimation("drink");
  timerHeading.textContent = "Water break";
  endBreakButton.hidden = false;
  updateWaterBreakCountdown();
  waterBreakCountdownId = setInterval(updateWaterBreakCountdown, 250);
  waterBreakTimeoutId = setTimeout(resumeClimb, waterBreakDurationMs);
}

function tick() {
  if (waterBreakEndsAt !== null) {
    return;
  }

  const now = Date.now();
  const elapsedBeforeTick = sessionLength - remainingTime;
  const nextCheckpointTime = breakCheckpointTimes[nextWaterBreakIndex];
  const timeToCheckpoint = nextCheckpointTime === undefined
    ? remainingTime
    : Math.max(0, nextCheckpointTime - elapsedBeforeTick);
  const elapsedStudyMs = Math.min(
    remainingTime,
    Math.max(0, now - lastTickAt),
    timeToCheckpoint,
  );
  const studySegmentStart = lastTickAt;
  remainingTime = Math.max(0, remainingTime - elapsedStudyMs);
  lastTickAt = now;
  if (elapsedStudyMs > 0) {
    recordStudyDuration(studySegmentStart, elapsedStudyMs);
  }
  if (now - lastSessionSaveAt >= 5000) {
    saveSessionProgress();
  }
  refreshStreakForNewDay(now);
  updateTimer();

  if (remainingTime <= 0) {
    positionSprite(climbRouteLength);
    finishClimb();
    return;
  }

  const elapsedSessionMs = sessionLength - remainingTime;

  if (nextCheckpointTime !== undefined && elapsedSessionMs >= nextCheckpointTime) {
    positionSprite(waterBreakDistances[nextWaterBreakIndex]);
    startWaterBreak();
    return;
  }
}

function startSession() {
  if (timerId !== null || waterBreakEndsAt !== null || isPreparingSession) {
    return;
  }

  studyCompletionChimePlayed = false;
  if (!soundsMuted && soundVolume > 0) {
    prepareChimeAudio();
  }

  let startDistance = 0;
  if (savedSessionProgress !== null) {
    const progressToResume = savedSessionProgress;
    sessionLength = savedSessionProgress.sessionLength;
    remainingTime = savedSessionProgress.remainingTime;
    breaksEnabled = progressToResume.breaksEnabled ?? breaksEnabled;
    breaksEnabledInput.checked = breaksEnabled;
    if (Number.isInteger(progressToResume.breakIntervalMinutes)) {
      const intervalTotalSeconds = Number.isInteger(progressToResume.breakIntervalHours)
        ? progressToResume.breakIntervalHours * 3600
          + progressToResume.breakIntervalMinutes * 60
          + (progressToResume.breakIntervalSeconds ?? DEFAULT_BREAK_INTERVAL_SECONDS)
        : progressToResume.breakIntervalMinutes * 60
          + (progressToResume.breakIntervalSeconds ?? DEFAULT_BREAK_INTERVAL_SECONDS);
      breakIntervalHours = Math.floor(intervalTotalSeconds / 3600);
      breakIntervalMinutes = Math.floor((intervalTotalSeconds % 3600) / 60);
      breakIntervalSeconds = intervalTotalSeconds % 60;
      writeTimeInputs(
        breakIntervalHoursInput,
        breakIntervalMinutesInput,
        breakIntervalSecondsInput,
        intervalTotalSeconds,
      );
      breakIntervalMinutesInput.value = String(breakIntervalMinutes);
      breakIntervalSecondsInput.value = String(breakIntervalSeconds);
      nextWaterBreakIndex = progressToResume.nextWaterBreakIndex;
    } else {
      saveBreakInterval();
      nextWaterBreakIndex = breaksEnabled
        ? Math.floor((sessionLength - remainingTime) / getBreakIntervalMilliseconds())
        : 0;
    }
    updateClimbRoute(
      sessionLength,
      breakIntervalHours,
      breakIntervalMinutes,
      breakIntervalSeconds,
      breaksEnabled,
    );
    startDistance = getDistanceAtSessionTime(
      sessionLength - remainingTime,
      sessionLength,
    );
  } else {
    const totalSeconds = Math.max(
      1,
      readTimeInputs(hoursInput, timeInput, secondsInput),
    );
    writeTimeInputs(hoursInput, timeInput, secondsInput, totalSeconds);
    const totalMilliseconds = totalSeconds * 1000;
    saveBreakDuration();
    saveBreakInterval();
    saveBreaksEnabled();
    sessionLength = totalMilliseconds;
    remainingTime = sessionLength;
    nextWaterBreakIndex = 0;
    localStorage.setItem(HOURS_KEY, String(Math.floor(totalSeconds / 3600)));
    localStorage.setItem(TIME_KEY, String(Math.floor((totalSeconds % 3600) / 60)));
    localStorage.setItem(SECONDS_KEY, String(totalSeconds % 60));
    updateClimbRoute(
      sessionLength,
      breakIntervalHours,
      breakIntervalMinutes,
      breakIntervalSeconds,
      breaksEnabled,
    );
  }

  isPreparingSession = true;
  cameraTrackingEnabled = false;
  const startPoint = positionSprite(startDistance);
  setCameraViewBox(getFocusedViewBox(startPoint));
  sprite.classList.remove("is-celebrating");
  sprite.classList.remove("is-resting");
  fireworks.classList.remove("show");
  startButton.disabled = true;
  startButton.textContent = "Revealing the mountains...";
  cancelClimbButton.hidden = false;
  setSessionControlsDisabled(true);
  setSkinSelectionLocked(true);
  climbStatus.textContent = "Getting ready...";

  animateCameraTo(getFullSceneViewBox(), 1500, () => {
    if (!isPreparingSession) {
      return;
    }

    isPreparingSession = false;
    setSpriteAnimation("run");
    sprite.classList.add("is-climbing");
    climbStatus.textContent = "";
    startButton.textContent = "Climbing...";
    lastTickAt = Date.now();
    lastSessionSaveAt = Date.now();
    updateTimer();
    timerId = setInterval(tick, 250);
    saveSessionProgress();
    const followViewBox = getFollowingViewBox(startDistance);
    animateCameraTo(followViewBox, 800, () => {
      if (timerId !== null || waterBreakEndsAt !== null) {
        cameraTrackingEnabled = true;
        const progress = sessionLength - remainingTime;
        positionSprite(getDistanceAtSessionTime(progress, sessionLength));
      }
    });
    tick();
  });
}

startButton.addEventListener("click", startSession);
cancelClimbButton.addEventListener("click", cancelClimb);
endBreakButton.addEventListener("click", resumeClimb);
breakDurationHoursInput.addEventListener("change", saveBreakDuration);
breakDurationMinutesInput.addEventListener("change", saveBreakDuration);
breakDurationSecondsInput.addEventListener("change", saveBreakDuration);
breakIntervalHoursInput.addEventListener("change", saveBreakInterval);
breakIntervalMinutesInput.addEventListener("change", saveBreakInterval);
breakIntervalSecondsInput.addEventListener("change", saveBreakInterval);
breaksEnabledInput.addEventListener("change", saveBreaksEnabled);
soundVolumeInput.addEventListener("input", saveSoundPreferences);
soundsMutedInput.addEventListener("change", saveSoundPreferences);

skinButtons.forEach((button) => {
  button.addEventListener("click", () => selectSkin(button.dataset.skin));
});

mountainSkinButtons.forEach((button) => {
  button.addEventListener("click", () => selectMountainSkin(button.dataset.mountainSkin));
});

function handleStudyTimeInput() {
  const durationSeconds = readTimeInputs(hoursInput, timeInput, secondsInput);
  timerText.textContent = formatTime(durationSeconds * 1000);
  refreshClimbPreview();
}

[hoursInput, timeInput, secondsInput].forEach((input) => {
  input.addEventListener("input", handleStudyTimeInput);
  input.addEventListener("change", saveStudyDuration);
});

function setSaveStatus(message, isError = false) {
  saveStatus.textContent = message;
  saveStatus.classList.toggle("is-error", isError);
}

function createSaveFileData() {
  const progress = getCurrentSessionProgress();
  const studySeconds = Math.max(
    1,
    readTimeInputs(hoursInput, timeInput, secondsInput),
  );
  const breakSeconds = Math.max(
    1,
    readTimeInputs(
      breakDurationHoursInput,
      breakDurationMinutesInput,
      breakDurationSecondsInput,
    ),
  );
  const intervalSeconds = Math.max(
    1,
    readTimeInputs(
      breakIntervalHoursInput,
      breakIntervalMinutesInput,
      breakIntervalSecondsInput,
    ),
  );
  return {
    format: SAVE_FORMAT,
    version: SAVE_VERSION,
    exportedAt: new Date().toISOString(),
    studyStatistics: {
      studyDays: streakData.studyDays,
      dailyStudyMs: streakData.dailyStudyMs,
    },
    streaks: {
      freezeDays: streakData.freezeDays,
      longestStreak: streakData.longestStreak,
      streakFreezes: streakData.streakFreezes,
      freezeProgress: streakData.freezeProgress,
    },
    unlockedSkins: Object.keys(SKINS),
    selectedSkin: selectedSkinId,
    selectedMountainSkin: selectedMountainSkinId,
    climbingProgress: progress,
    preferences: {
      hours: Math.floor(studySeconds / 3600),
      minutes: Math.floor((studySeconds % 3600) / 60),
      seconds: studySeconds % 60,
      breakDurationHours: Math.floor(breakSeconds / 3600),
      breakDurationMinutes: Math.floor((breakSeconds % 3600) / 60),
      breakDurationSeconds: breakSeconds % 60,
      breakSeconds,
      breakIntervalHours: Math.floor(intervalSeconds / 3600),
      breakIntervalMinutes: Math.floor((intervalSeconds % 3600) / 60),
      breakIntervalSeconds: intervalSeconds % 60,
      breaksEnabled: breaksEnabledInput.checked,
    },
  };
}

function exportProgress() {
  try {
    const file = new Blob([JSON.stringify(createSaveFileData(), null, 2)], {
      type: "application/json",
    });
    const downloadUrl = URL.createObjectURL(file);
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = "mountain-climb-progress.json";
    downloadLink.click();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
    setSaveStatus("Progress exported as a JSON save file.");
  } catch (error) {
    console.error("Could not export progress.", error);
    setSaveStatus("Could not export progress. Please try again.", true);
  }
}

function isValidImportedSave(saveData) {
  if (saveData === null || typeof saveData !== "object"
      || saveData.format !== SAVE_FORMAT || saveData.version !== SAVE_VERSION) {
    return false;
  }

  const studyStatistics = saveData.studyStatistics;
  const streaks = saveData.streaks;
  const unlockedSkins = saveData.unlockedSkins;
  const preferences = saveData.preferences;
  const hasStudyHourComponents = preferences !== null
    && typeof preferences === "object"
    && preferences.hours !== undefined;
  const studySeconds = hasStudyHourComponents
    ? preferences.hours * 3600 + preferences.minutes * 60 + preferences.seconds
    : preferences?.minutes * 60 + preferences?.seconds;
  const hasBreakDurationComponents = preferences !== null
    && typeof preferences === "object"
    && preferences.breakDurationHours !== undefined;
  const breakDurationSeconds = hasBreakDurationComponents
    ? preferences.breakDurationHours * 3600
      + preferences.breakDurationMinutes * 60
      + preferences.breakDurationSeconds
    : preferences?.breakSeconds;
  const hasBreakIntervalHourComponent = preferences !== null
    && typeof preferences === "object"
    && preferences.breakIntervalHours !== undefined;
  const breakIntervalTotalSeconds = hasBreakIntervalHourComponent
    ? preferences.breakIntervalHours * 3600
      + preferences.breakIntervalMinutes * 60
      + preferences.breakIntervalSeconds
    : (preferences?.breakIntervalMinutes ?? DEFAULT_BREAK_INTERVAL_MINUTES) * 60
      + (preferences?.breakIntervalSeconds ?? DEFAULT_BREAK_INTERVAL_SECONDS);
  const validStudyStatistics = studyStatistics !== null
    && typeof studyStatistics === "object" && !Array.isArray(studyStatistics);
  const validStreaks = streaks !== null
    && typeof streaks === "object" && !Array.isArray(streaks);
  const streakDataToRestore = validStudyStatistics && validStreaks
    ? { ...studyStatistics, ...streaks }
    : null;
  const validSkins = Array.isArray(unlockedSkins)
    && unlockedSkins.length === Object.keys(SKINS).length
    && new Set(unlockedSkins).size === unlockedSkins.length
    && unlockedSkins.every((skinId) => Object.prototype.hasOwnProperty.call(SKINS, skinId));
  const validPreferences = preferences !== null
    && typeof preferences === "object" && !Array.isArray(preferences)
    && Number.isInteger(preferences.minutes)
    && (hasStudyHourComponents
      ? Number.isInteger(preferences.hours)
        && preferences.hours >= 0 && preferences.hours <= MAX_TIME_HOURS
        && preferences.minutes >= 0 && preferences.minutes < 60
        && Number.isInteger(preferences.seconds)
        && preferences.seconds >= 0 && preferences.seconds < 60
        && studySeconds <= MAX_TIME_SECONDS
      : preferences.minutes >= 0 && preferences.minutes <= 180
        && Number.isInteger(preferences.seconds)
        && preferences.seconds >= 0 && preferences.seconds < 60)
    && Number.isInteger(preferences.breakSeconds)
    && preferences.breakSeconds >= 1 && preferences.breakSeconds <= MAX_BREAK_SECONDS
    && (!hasBreakDurationComponents
      || (Number.isInteger(preferences.breakDurationHours)
        && preferences.breakDurationHours >= 0
        && preferences.breakDurationHours <= MAX_TIME_HOURS
        && Number.isInteger(preferences.breakDurationMinutes)
        && preferences.breakDurationMinutes >= 0
        && preferences.breakDurationMinutes < 60
        && Number.isInteger(preferences.breakDurationSeconds)
        && preferences.breakDurationSeconds >= 0
        && preferences.breakDurationSeconds < 60
        && breakDurationSeconds >= 1
        && breakDurationSeconds <= MAX_BREAK_SECONDS))
    && (!hasBreakDurationComponents || breakDurationSeconds === preferences.breakSeconds)
    && (preferences.breakIntervalHours === undefined
      || (Number.isInteger(preferences.breakIntervalHours)
        && preferences.breakIntervalHours >= 0
        && preferences.breakIntervalHours <= MAX_TIME_HOURS
        && Number.isInteger(preferences.breakIntervalMinutes)
        && preferences.breakIntervalMinutes >= 0
        && preferences.breakIntervalMinutes < 60
        && Number.isInteger(preferences.breakIntervalSeconds)
        && preferences.breakIntervalSeconds >= 0
        && preferences.breakIntervalSeconds < 60))
    && (preferences.breakIntervalMinutes === undefined
      || (Number.isInteger(preferences.breakIntervalMinutes)
        && preferences.breakIntervalMinutes >= 0
        && preferences.breakIntervalMinutes <= (
          hasBreakIntervalHourComponent ? 59 : MAX_BREAK_INTERVAL_MINUTES
        )))
    && (preferences.breakIntervalSeconds === undefined
      || (
        Number.isInteger(preferences.breakIntervalSeconds)
        && preferences.breakIntervalSeconds >= 0
        && preferences.breakIntervalSeconds < 60
      ))
    && breakIntervalTotalSeconds >= 1
    && breakIntervalTotalSeconds <= MAX_BREAK_INTERVAL_SECONDS
    && (preferences.breaksEnabled === undefined
      || typeof preferences.breaksEnabled === "boolean");

  return isValidStreakData(streakDataToRestore)
    && validSkins
    && unlockedSkins.includes(saveData.selectedSkin)
    && (saveData.selectedMountainSkin === undefined
      || Object.prototype.hasOwnProperty.call(MOUNTAIN_SKINS, saveData.selectedMountainSkin))
    && validPreferences
    && (saveData.climbingProgress === null
      || isValidSessionProgress(saveData.climbingProgress));
}

function importProgressFile(file) {
  file.text()
    .then((text) => {
      const saveData = JSON.parse(text);
      if (!isValidImportedSave(saveData)) {
        throw new Error("The save file has an unsupported or invalid format.");
      }

      if (!window.confirm("Import this save and replace the progress on this device?")) {
        return;
      }

      const importedStudySeconds = Math.min(
        MAX_TIME_SECONDS,
        saveData.preferences.hours === undefined
          ? saveData.preferences.minutes * 60 + saveData.preferences.seconds
          : saveData.preferences.hours * 3600
            + saveData.preferences.minutes * 60 + saveData.preferences.seconds,
      );
      const importedBreakSeconds = saveData.preferences.breakDurationHours === undefined
        ? saveData.preferences.breakSeconds
        : saveData.preferences.breakDurationHours * 3600
          + saveData.preferences.breakDurationMinutes * 60
          + saveData.preferences.breakDurationSeconds;
      const importedIntervalSeconds = saveData.preferences.breakIntervalHours === undefined
        ? (saveData.preferences.breakIntervalMinutes ?? DEFAULT_BREAK_INTERVAL_MINUTES) * 60
          + (saveData.preferences.breakIntervalSeconds ?? DEFAULT_BREAK_INTERVAL_SECONDS)
        : saveData.preferences.breakIntervalHours * 3600
          + saveData.preferences.breakIntervalMinutes * 60
          + saveData.preferences.breakIntervalSeconds;
      const updates = new Map([
        [STREAK_KEY, JSON.stringify({
          ...saveData.studyStatistics,
          ...saveData.streaks,
        })],
        [SKIN_KEY, saveData.selectedSkin],
        [MOUNTAIN_SKIN_KEY, saveData.selectedMountainSkin ?? "glacier"],
        [HOURS_KEY, String(Math.floor(importedStudySeconds / 3600))],
        [TIME_KEY, String(Math.floor((importedStudySeconds % 3600) / 60))],
        [SECONDS_KEY, String(importedStudySeconds % 60)],
        [BREAK_SECONDS_KEY, String(importedBreakSeconds)],
        [BREAK_INTERVAL_HOURS_KEY, String(Math.floor(importedIntervalSeconds / 3600))],
        [BREAK_INTERVAL_KEY, String(Math.floor((importedIntervalSeconds % 3600) / 60))],
        [BREAK_INTERVAL_SECONDS_KEY, String(importedIntervalSeconds % 60)],
        [BREAKS_ENABLED_KEY, String(saveData.preferences.breaksEnabled ?? true)],
        [SESSION_PROGRESS_KEY, saveData.climbingProgress === null
          ? null
          : JSON.stringify(saveData.climbingProgress)],
      ]);
      const previousValues = new Map(
        Array.from(updates.keys(), (key) => [key, localStorage.getItem(key)]),
      );
      try {
        updates.forEach((value, key) => {
          if (value === null) {
            localStorage.removeItem(key);
          } else {
            localStorage.setItem(key, value);
          }
        });
      } catch (error) {
        try {
          previousValues.forEach((value, key) => {
            if (value === null) {
              localStorage.removeItem(key);
            } else {
              localStorage.setItem(key, value);
            }
          });
        } catch (rollbackError) {
          console.error("Could not restore saved progress after a failed import.", rollbackError);
        }
        throw error;
      }
      window.location.reload();
    })
    .catch((error) => {
      console.error("Could not import progress.", error);
      setSaveStatus("Could not import that file. Choose a valid Mountain Climb save.", true);
    })
    .finally(() => {
      importProgressInput.value = "";
    });
}

exportProgressButton.addEventListener("click", exportProgress);
importProgressButton.addEventListener("click", () => importProgressInput.click());
importProgressInput.addEventListener("change", () => {
  const file = importProgressInput.files[0];
  if (file !== undefined) {
    importProgressFile(file);
  }
});

const savedHoursText = localStorage.getItem(HOURS_KEY);
const savedMinutesText = localStorage.getItem(TIME_KEY);
const savedSecondsText = localStorage.getItem(SECONDS_KEY);
const savedHours = Number(savedHoursText);
const savedMinutes = Number(savedMinutesText);
const savedSeconds = Number(savedSecondsText);
if (savedHoursText !== null
    && Number.isInteger(savedHours) && savedHours >= 0 && savedHours <= MAX_TIME_HOURS
    && Number.isInteger(savedMinutes) && savedMinutes >= 0 && savedMinutes < 60
    && Number.isInteger(savedSeconds) && savedSeconds >= 0 && savedSeconds < 60) {
  writeTimeInputs(hoursInput, timeInput, secondsInput, (
    savedHours * 3600 + savedMinutes * 60 + savedSeconds
  ));
} else if (savedMinutesText !== null
    && Number.isFinite(savedMinutes) && savedMinutes >= 0 && savedMinutes <= 180) {
  const legacyTotalSeconds = Math.min(
    MAX_TIME_SECONDS,
    Math.floor(savedMinutes) * 60
      + (Number.isInteger(savedSeconds) && savedSeconds >= 0 && savedSeconds < 60
        ? savedSeconds
        : 0),
  );
  writeTimeInputs(hoursInput, timeInput, secondsInput, legacyTotalSeconds);
  localStorage.setItem(HOURS_KEY, String(Math.floor(legacyTotalSeconds / 3600)));
  localStorage.setItem(TIME_KEY, String(Math.floor((legacyTotalSeconds % 3600) / 60)));
  localStorage.setItem(SECONDS_KEY, String(legacyTotalSeconds % 60));
}
sessionLength = Math.max(
  1000,
  readTimeInputs(hoursInput, timeInput, secondsInput) * 1000,
);
remainingTime = sessionLength;
timerText.textContent = formatTime(sessionLength);

const savedSkin = localStorage.getItem(SKIN_KEY);
selectSkin(Object.prototype.hasOwnProperty.call(SKINS, savedSkin) ? savedSkin : "trailblazer", false);

const savedMountainSkin = localStorage.getItem(MOUNTAIN_SKIN_KEY);
selectMountainSkin(
  Object.prototype.hasOwnProperty.call(MOUNTAIN_SKINS, savedMountainSkin)
    ? savedMountainSkin
    : "glacier",
  false,
);

const savedBreakSecondsText = localStorage.getItem(BREAK_SECONDS_KEY);
const savedBreakSeconds = Number(savedBreakSecondsText);
if (savedBreakSecondsText !== null && Number.isFinite(savedBreakSeconds)
    && savedBreakSeconds >= 1 && savedBreakSeconds <= MAX_BREAK_SECONDS) {
  writeTimeInputs(
    breakDurationHoursInput,
    breakDurationMinutesInput,
    breakDurationSecondsInput,
    Math.floor(savedBreakSeconds),
  );
  waterBreakDurationMs = Math.floor(savedBreakSeconds) * 1000;
}

const savedBreakIntervalHoursText = localStorage.getItem(BREAK_INTERVAL_HOURS_KEY);
const savedBreakIntervalHours = Number(savedBreakIntervalHoursText);
const savedBreakIntervalText = localStorage.getItem(BREAK_INTERVAL_KEY);
const savedBreakInterval = Number(savedBreakIntervalText);
const savedBreakIntervalSecondsText = localStorage.getItem(BREAK_INTERVAL_SECONDS_KEY);
const savedBreakIntervalSeconds = Number(savedBreakIntervalSecondsText);
const hasValidSavedBreakIntervalHours = savedBreakIntervalHoursText !== null
  && Number.isInteger(savedBreakIntervalHours)
  && savedBreakIntervalHours >= 0
  && savedBreakIntervalHours <= MAX_TIME_HOURS;
const validSavedBreakIntervalMinutes = savedBreakIntervalText !== null
  && Number.isInteger(savedBreakInterval)
  && savedBreakInterval >= 0
  && savedBreakInterval <= MAX_BREAK_INTERVAL_MINUTES;
const validSavedBreakIntervalSeconds = savedBreakIntervalSecondsText !== null
  && Number.isInteger(savedBreakIntervalSeconds)
  && savedBreakIntervalSeconds >= 0
  && savedBreakIntervalSeconds < 60;
const validSavedBreakIntervalHours = hasValidSavedBreakIntervalHours
  && validSavedBreakIntervalMinutes
  && savedBreakInterval < 60
  && validSavedBreakIntervalSeconds;
if (validSavedBreakIntervalHours || validSavedBreakIntervalMinutes || validSavedBreakIntervalSeconds) {
  const savedIntervalTotalSeconds = validSavedBreakIntervalHours
    ? savedBreakIntervalHours * 3600 + savedBreakInterval * 60 + savedBreakIntervalSeconds
    : (validSavedBreakIntervalMinutes ? savedBreakInterval : DEFAULT_BREAK_INTERVAL_MINUTES) * 60
      + (validSavedBreakIntervalSeconds ? savedBreakIntervalSeconds : 0);
  const normalizedIntervalSeconds = Math.max(
    1,
    Math.min(MAX_BREAK_INTERVAL_SECONDS, savedIntervalTotalSeconds),
  );
  breakIntervalHours = Math.floor(normalizedIntervalSeconds / 3600);
  breakIntervalMinutes = Math.floor((normalizedIntervalSeconds % 3600) / 60);
  breakIntervalSeconds = normalizedIntervalSeconds % 60;
}
writeTimeInputs(
  breakIntervalHoursInput,
  breakIntervalMinutesInput,
  breakIntervalSecondsInput,
  breakIntervalHours * 3600 + breakIntervalMinutes * 60 + breakIntervalSeconds,
);
localStorage.setItem(BREAK_INTERVAL_HOURS_KEY, String(breakIntervalHours));
localStorage.setItem(BREAK_INTERVAL_KEY, String(breakIntervalMinutes));
localStorage.setItem(BREAK_INTERVAL_SECONDS_KEY, String(breakIntervalSeconds));

const savedBreaksEnabledText = localStorage.getItem(BREAKS_ENABLED_KEY);
if (savedBreaksEnabledText === "false") {
  breaksEnabled = false;
}
breaksEnabledInput.checked = breaksEnabled;
loadSoundPreferences();

if (savedSessionProgress !== null) {
  sessionLength = savedSessionProgress.sessionLength;
  remainingTime = savedSessionProgress.remainingTime;
  if (Number.isInteger(savedSessionProgress.breakIntervalMinutes)) {
    const intervalTotalSeconds = Number.isInteger(savedSessionProgress.breakIntervalHours)
      ? savedSessionProgress.breakIntervalHours * 3600
        + savedSessionProgress.breakIntervalMinutes * 60
        + (savedSessionProgress.breakIntervalSeconds ?? DEFAULT_BREAK_INTERVAL_SECONDS)
      : savedSessionProgress.breakIntervalMinutes * 60
        + (savedSessionProgress.breakIntervalSeconds ?? DEFAULT_BREAK_INTERVAL_SECONDS);
    breakIntervalHours = Math.floor(intervalTotalSeconds / 3600);
    breakIntervalMinutes = Math.floor((intervalTotalSeconds % 3600) / 60);
    breakIntervalSeconds = intervalTotalSeconds % 60;
    breaksEnabled = savedSessionProgress.breaksEnabled ?? breaksEnabled;
    writeTimeInputs(
      breakIntervalHoursInput,
      breakIntervalMinutesInput,
      breakIntervalSecondsInput,
      intervalTotalSeconds,
    );
    breaksEnabledInput.checked = breaksEnabled;
    nextWaterBreakIndex = savedSessionProgress.nextWaterBreakIndex;
  }
  updateClimbRoute(
    sessionLength,
    breakIntervalHours,
    breakIntervalMinutes,
    breakIntervalSeconds,
    breaksEnabled,
  );
  if (savedSessionProgress.breakIntervalMinutes === undefined) {
    nextWaterBreakIndex = breaksEnabled
      ? Math.floor((sessionLength - remainingTime) / getBreakIntervalMilliseconds())
      : 0;
  }
  const sessionTotalSeconds = Math.floor(sessionLength / 1000);
  writeTimeInputs(hoursInput, timeInput, secondsInput, sessionTotalSeconds);
  updateTimer();
  const position = positionSprite(getDistanceAtSessionTime(
    sessionLength - remainingTime,
    sessionLength,
  ));
  setCameraViewBox(getFocusedViewBox(position));
  startButton.textContent = "Resume climb";
  climbStatus.textContent = "Climb saved. Press Resume climb to continue.";
  cancelClimbButton.hidden = false;
  setSessionControlsDisabled(true);
  setSkinSelectionLocked(true);
} else {
  updateClimbRoute(
    sessionLength,
    breakIntervalHours,
    breakIntervalMinutes,
    breakIntervalSeconds,
    breaksEnabled,
  );
  const startPoint = positionSprite(0);
  setCameraViewBox(getFocusedViewBox(startPoint));
}

lastStreakDisplayDate = getLocalDateKey(new Date());
protectYesterdayWithFreeze(lastStreakDisplayDate);
renderStreak();
window.addEventListener("resize", resizeScene);
