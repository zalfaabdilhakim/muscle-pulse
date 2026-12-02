// MusclePulse — Tahap 3: kardio (menit, jarak, intensitas, pace/kecepatan), papan status, dan cadangan JSON v1/v2.
// Penyimpanan (localStorage): userProfile, workoutLogs (kekuatan & isometrik), cardioLogs (kardio).
'use strict';

const STORAGE_KEYS = {
  profile: 'userProfile',
  workoutLogs: 'workoutLogs',
  cardioLogs: 'cardioLogs'
};

const BACKUP_SCHEMA_VERSION = 2;
const SUPPORTED_BACKUP_VERSIONS = [1, 2];

const MUSCLE_GROUPS = [
  'Chest',
  'Upper Back & Lats',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Forearms',
  'Core & Abs',
  'Quadriceps',
  'Hamstrings & Glutes',
  'Calves'
];

const CATEGORY_LABELS = {
  weighted: 'Beban Eksternal',
  bodyweight: 'Beban Tubuh',
  isometric: 'Isometrik',
  cardio: 'Kardio'
};

const INTENSITY_LEVELS = ['Ringan', 'Sedang', 'Berat'];
const DEFAULT_INTENSITY = 'Sedang';
const WEEKLY_CARDIO_TARGET_MIN = 150;
const CARDIO_WINDOW_DAYS = 7;
const CARDIO_BADGE_HOURS = 48;

const MAX_BODY_WEIGHT_KG = 500;
const DEFAULT_BODYWEIGHT_RATIO = 0.7;
const SECONDARY_SET_WEIGHT = 0.5;
const HOUR_MS = 60 * 60 * 1000;
const WINDOW_MULTIPLIER = { 7: 1, 14: 2, 30: 4 };
const WEEKLY_LOW_SETS = 6;
const WEEKLY_HIGH_SETS = 15;

const RECOVERY_STATUS = {
  red: { label: 'Baru Dilatih', className: 'status-red' },
  yellow: { label: 'Masa Pemulihan', className: 'status-yellow' },
  green: { label: 'Siap Dilatih', className: 'status-green' }
};

const VOLUME_STATUS = {
  lagging: { label: 'Kurang Latih', textClass: 'status-lagging-text', barClass: 'progress-lagging' },
  optimal: { label: 'Optimal', textClass: 'status-optimal-text', barClass: 'progress-optimal' },
  over: { label: 'Risiko Overtraining', textClass: 'status-over-text', barClass: 'progress-over' }
};

const state = {
  profile: null,
  workoutLogs: [],
  cardioLogs: [],
  windowDays: 7,
  selectedExerciseId: ''
};

let profileEditing = false;
let editingId = null;
const expandedExerciseIds = new Set();

// ── DOM ──
const profileBadge = document.getElementById('profile-badge');
const profileBadgeText = document.getElementById('profile-badge-text');
const profileEditButton = document.getElementById('profile-edit');
const profileCard = document.getElementById('profile-card');
const profileNotice = document.getElementById('profile-notice');
const profileForm = document.getElementById('profile-form');
const bodyWeightInput = document.getElementById('body-weight');
const profileError = document.getElementById('profile-error');
const profileCancel = document.getElementById('profile-cancel');

const tabButtons = [...document.querySelectorAll('[role="tab"]')];
const panels = {
  log: document.getElementById('panel-log'),
  recovery: document.getElementById('panel-recovery'),
  dict: document.getElementById('panel-dict')
};

const sumVolume = document.getElementById('sum-volume');
const sumCardio = document.getElementById('sum-cardio');
const sumIso = document.getElementById('sum-iso');

const logForm = document.getElementById('log-form');
const exerciseTrigger = document.getElementById('exercise-trigger');
const exerciseModal = document.getElementById('exercise-modal');
const modalBox = document.getElementById('modal-box');
const modalClose = document.getElementById('modal-close');
const modalSearch = document.getElementById('modal-search');
const modalChips = [...document.querySelectorAll('.chip')];
const modalList = document.getElementById('modal-list');
const modalEmpty = document.getElementById('modal-empty');
const fieldSets = document.getElementById('field-sets');
const logSets = document.getElementById('log-sets');
const fieldReps = document.getElementById('field-reps');
const logReps = document.getElementById('log-reps');
const fieldLoad = document.getElementById('field-load');
const logLoad = document.getElementById('log-load');
const logLoadLabel = document.getElementById('log-load-label');
const logPerHandHint = document.getElementById('log-perhand-hint');
const fieldDuration = document.getElementById('field-duration');
const logDuration = document.getElementById('log-duration');
const fieldMinutes = document.getElementById('field-minutes');
const logMinutes = document.getElementById('log-minutes');
const fieldDistance = document.getElementById('field-distance');
const logDistance = document.getElementById('log-distance');
const fieldIntensity = document.getElementById('field-intensity');
const logIntensity = document.getElementById('log-intensity');
const logReminder = document.getElementById('log-reminder');
const logPreview = document.getElementById('log-preview');
const logError = document.getElementById('log-error');
const logSaved = document.getElementById('log-saved');
const sessionList = document.getElementById('session-list');
const sessionEmpty = document.getElementById('session-empty');

const exportButton = document.getElementById('export-btn');
const importInput = document.getElementById('import-input');
const backupMessage = document.getElementById('backup-message');
const backupError = document.getElementById('backup-error');

const cardioLabel = document.getElementById('cardio-label');
const cardioBar = document.getElementById('cardio-bar');
const cardioMeta = document.getElementById('cardio-meta');
const segButtons = [...document.querySelectorAll('.seg-btn')];
const recommendList = document.getElementById('recommend-list');
const recommendEmpty = document.getElementById('recommend-empty');
const boardHint = document.getElementById('board-hint');
const boardList = document.getElementById('board-list');

const searchInput = document.getElementById('search');
const muscleSelect = document.getElementById('filter-muscle');
const categorySelect = document.getElementById('filter-category');
const resultCount = document.getElementById('result-count');
const exerciseList = document.getElementById('exercise-list');

// ── Utilitas ──
function readStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
}

function saveStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    return false;
  }
}

function showMessage(el, text) {
  el.textContent = text;
  el.hidden = false;
}

function hideMessage(el) {
  el.textContent = '';
  el.hidden = true;
}

function formatNumber(value) {
  return Number(value).toLocaleString('id-ID', { maximumFractionDigits: 1 });
}

function roundTo2(value) {
  return Math.round(value * 100) / 100;
}

function isPositiveInt(value) {
  return Number.isInteger(value) && value > 0;
}

function parseInteger(raw) {
  const text = String(raw ?? '').trim();
  if (!/^\d+$/.test(text)) return null;
  const n = Number(text);
  return n > 0 ? n : null;
}

function parseNumber(raw) {
  const text = String(raw ?? '').trim();
  if (text === '') return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function getExercise(id) {
  return EXERCISES_DATA.find((ex) => ex.id === id) || null;
}

// Mode input: 'weighted' (reps + beban), 'bodyweight' (reps + beban tambahan),
// 'timed' (isometrik: set + durasi per set detik), 'cardio' (menit, jarak opsional, intensitas).
function getInputMode(category) {
  if (category === 'isometric') return 'timed';
  if (category === 'cardio') return 'cardio';
  if (category === 'bodyweight') return 'bodyweight';
  return 'weighted';
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function formatDateTime(ts) {
  return new Date(ts).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function formatElapsed(diffMs) {
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  return `${Math.floor(hours / 24)} hari lalu`;
}

// ── Kardio: normalisasi data lama & format pace/kecepatan ──
// Entri kardio versi lama hanya punya sets × durasi detik. Dikonversi ke menit tanpa jarak.
function normalizeCardioEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;

  if (typeof entry.durationMin === 'number') {
    return {
      ...entry,
      distanceKm: entry.distanceKm ?? null,
      intensity: INTENSITY_LEVELS.includes(entry.intensity) ? entry.intensity : DEFAULT_INTENSITY
    };
  }

  let legacySeconds = null;
  if (Number.isFinite(entry.totalSeconds)) {
    legacySeconds = entry.totalSeconds;
  } else if (Number.isFinite(entry.sets) && Number.isFinite(entry.durationSec)) {
    legacySeconds = entry.sets * entry.durationSec;
  }
  if (legacySeconds === null) return entry;

  return {
    ...entry,
    durationMin: roundTo2(legacySeconds / 60),
    distanceKm: null,
    intensity: DEFAULT_INTENSITY,
    totalSeconds: legacySeconds
  };
}

function formatPace(durationMin, distanceKm) {
  const secPerKm = (durationMin * 60) / distanceKm;
  let minutes = Math.floor(secPerKm / 60);
  let seconds = Math.round(secPerKm % 60);
  if (seconds === 60) {
    minutes += 1;
    seconds = 0;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')} /km`;
}

function formatSpeed(durationMin, distanceKm) {
  return `${formatNumber(distanceKm / (durationMin / 60))} km/jam`;
}

// Teks ringkas kardio: "30 mnt • 5 km • Pace 6:00 /km • Intensitas Sedang".
function describeCardio(entry) {
  const exercise = getExercise(entry.exerciseId);
  const parts = [`${formatNumber(entry.durationMin)} mnt`];

  if (entry.distanceKm) {
    parts.push(`${formatNumber(entry.distanceKm)} km`);
    const usePace = exercise && exercise.distanceMode === 'pace';
    parts.push(usePace
      ? `Pace ${formatPace(entry.durationMin, entry.distanceKm)}`
      : `Kecepatan ${formatSpeed(entry.durationMin, entry.distanceKm)}`);
  }

  parts.push(`Intensitas ${entry.intensity}`);
  return parts.join(' • ');
}

// ── Profil ──
function isValidBodyWeight(value) {
  return Number.isFinite(value) && value > 0 && value <= MAX_BODY_WEIGHT_KG;
}

function loadProfile() {
  const profile = readStored(STORAGE_KEYS.profile, null);
  return profile && isValidBodyWeight(profile.bodyWeightKg) ? profile : null;
}

function validateBodyWeight(raw) {
  const value = parseNumber(raw);
  if (value === null) return 'Berat badan tidak boleh kosong.';
  if (value <= 0) return 'Berat badan harus berupa angka positif.';
  if (value > MAX_BODY_WEIGHT_KG) return `Berat badan tidak boleh lebih dari ${MAX_BODY_WEIGHT_KG} kg.`;
  return null;
}

function renderProfile() {
  const hasProfile = Boolean(state.profile);
  profileBadgeText.textContent = hasProfile ? `Berat: ${formatNumber(state.profile.bodyWeightKg)} kg` : '';
  profileBadge.hidden = !hasProfile;
  profileCard.hidden = hasProfile && !profileEditing;
  profileNotice.hidden = hasProfile;
  profileCancel.hidden = !(hasProfile && profileEditing);
}

function handleProfileSubmit(event) {
  event.preventDefault();
  const error = validateBodyWeight(bodyWeightInput.value);
  if (error) {
    showMessage(profileError, error);
    return;
  }

  const profile = { bodyWeightKg: Number(bodyWeightInput.value) };
  if (!saveStored(STORAGE_KEYS.profile, profile)) {
    showMessage(profileError, 'Gagal menyimpan ke penyimpanan lokal peramban.');
    return;
  }

  state.profile = profile;
  profileEditing = false;
  hideMessage(profileError);
  renderAll();
}

function startProfileEdit() {
  profileEditing = true;
  bodyWeightInput.value = state.profile.bodyWeightKg;
  hideMessage(profileError);
  renderAll();
  bodyWeightInput.focus();
}

function cancelProfileEdit() {
  profileEditing = false;
  hideMessage(profileError);
  renderAll();
}

// ── Validasi & perhitungan ──

// Memvalidasi nilai mentah dari form (input baru maupun edit). Tidak menulis ke DOM.
function readValues(exercise, raw) {
  const mode = getInputMode(exercise.category);

  if (mode === 'cardio') {
    const durationMin = parseNumber(raw.minutes);
    if (durationMin === null || durationMin <= 0) return { error: 'Durasi harus berupa angka menit yang lebih dari 0.' };

    let distanceKm = null;
    if (String(raw.distance ?? '').trim() !== '') {
      distanceKm = parseNumber(raw.distance);
      if (distanceKm === null || distanceKm <= 0) return { error: 'Jarak harus lebih dari 0 km, atau dikosongkan.' };
    }

    if (!INTENSITY_LEVELS.includes(raw.intensity)) return { error: 'Pilih intensitas: Ringan, Sedang, atau Berat.' };
    return { values: { sets: 1, durationMin, distanceKm, intensity: raw.intensity } };
  }

  const sets = parseInteger(raw.sets);
  if (!sets) return { error: 'Jumlah set harus bilangan bulat minimal 1.' };

  if (mode === 'timed') {
    const durationSec = parseInteger(raw.duration);
    if (!durationSec) return { error: 'Durasi per set harus bilangan bulat dalam detik, minimal 1.' };
    return { values: { sets, durationSec } };
  }

  const reps = parseInteger(raw.reps);
  if (!reps) return { error: 'Repetisi harus bilangan bulat minimal 1.' };

  if (mode === 'weighted') {
    const loadKg = parseNumber(raw.load);
    if (loadKg === null || loadKg <= 0) {
      return { error: exercise.perHand ? 'Beban per tangan harus lebih dari 0 kg.' : 'Beban harus lebih dari 0 kg.' };
    }
    return { values: { sets, reps, loadKg } };
  }

  if (!state.profile) return { error: 'Isi berat badan di bagian Profil terlebih dahulu.' };
  let extraKg = 0;
  if (String(raw.load ?? '').trim() !== '') {
    extraKg = parseNumber(raw.load);
    if (extraKg === null || extraKg < 0) return { error: 'Beban tambahan tidak boleh negatif.' };
  }
  return { values: { sets, reps, extraKg } };
}

function readLogForm() {
  const exercise = getExercise(state.selectedExerciseId);
  if (!exercise) return { error: 'Pilih gerakan terlebih dahulu.' };

  const result = readValues(exercise, {
    sets: logSets.value,
    reps: logReps.value,
    load: logLoad.value,
    duration: logDuration.value,
    minutes: logMinutes.value,
    distance: logDistance.value,
    intensity: logIntensity.value
  });
  return result.error ? result : { exercise, values: result.values };
}

// Membangun entri. Dumbbell (perHand): loadKg disimpan per tangan, beban efektif = loadKg × 2.
function buildEntry(exercise, values, meta = {}) {
  const mode = getInputMode(exercise.category);
  const perHand = exercise.perHand === true;
  const base = {
    id: meta.id ?? createId(),
    timestamp: meta.timestamp ?? Date.now(),
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    category: exercise.category,
    primaryMuscle: exercise.primaryMuscle,
    secondaryMuscles: [...exercise.secondaryMuscles],
    sets: values.sets,
    perHand
  };

  if (mode === 'cardio') {
    return {
      ...base,
      sets: 1,
      perHand: false,
      reps: null,
      loadKg: null,
      extraKg: null,
      bodyWeightKg: null,
      effectiveLoadKg: null,
      durationSec: null,
      durationMin: values.durationMin,
      distanceKm: values.distanceKm,
      intensity: values.intensity,
      totalSeconds: Math.round(values.durationMin * 60),
      volumeKg: 0
    };
  }

  if (mode === 'timed') {
    return {
      ...base,
      reps: null,
      loadKg: null,
      extraKg: null,
      bodyWeightKg: null,
      effectiveLoadKg: null,
      durationSec: values.durationSec,
      totalSeconds: values.sets * values.durationSec,
      volumeKg: 0
    };
  }

  if (mode === 'weighted') {
    const effectiveLoadKg = roundTo2(values.loadKg * (perHand ? 2 : 1));
    return {
      ...base,
      reps: values.reps,
      loadKg: values.loadKg,
      extraKg: null,
      bodyWeightKg: null,
      effectiveLoadKg,
      durationSec: null,
      totalSeconds: null,
      volumeKg: roundTo2(values.sets * values.reps * effectiveLoadKg)
    };
  }

  // Beban tubuh: beban efektif = berat badan × rasio gerakan + beban tambahan.
  const ratio = exercise.bodyweightFactor ?? DEFAULT_BODYWEIGHT_RATIO;
  const effectiveLoadKg = roundTo2(state.profile.bodyWeightKg * ratio + values.extraKg);
  return {
    ...base,
    reps: values.reps,
    loadKg: null,
    extraKg: values.extraKg,
    bodyWeightKg: state.profile.bodyWeightKg,
    effectiveLoadKg,
    durationSec: null,
    totalSeconds: null,
    volumeKg: roundTo2(values.sets * values.reps * effectiveLoadKg)
  };
}

function describeEntry(entry) {
  const mode = getInputMode(entry.category);
  if (mode === 'cardio') return describeCardio(entry);
  if (mode === 'timed') {
    return `${entry.sets} set × ${entry.durationSec} detik = ${formatNumber(entry.totalSeconds)} detik`;
  }
  if (mode === 'bodyweight') {
    return `${entry.sets} set × ${entry.reps} rep × ${formatNumber(entry.effectiveLoadKg)} kg efektif = ${formatNumber(entry.volumeKg)} kg`;
  }
  if (entry.perHand) {
    return `${entry.sets} set × ${entry.reps} rep × ${formatNumber(entry.loadKg)} kg per tangan × 2 = ${formatNumber(entry.volumeKg)} kg`;
  }
  return `${entry.sets} set × ${entry.reps} rep × ${formatNumber(entry.loadKg)} kg = ${formatNumber(entry.volumeKg)} kg`;
}

// ── Form pencatatan ──
function updateLogFields() {
  const exercise = getExercise(state.selectedExerciseId);
  const mode = exercise ? getInputMode(exercise.category) : 'weighted';
  const perHand = Boolean(exercise && exercise.perHand);
  const isCardio = mode === 'cardio';
  const isTimed = mode === 'timed';
  const isStrength = !isCardio && !isTimed;

  fieldSets.hidden = isCardio;
  fieldReps.hidden = !isStrength;
  fieldLoad.hidden = !isStrength;
  fieldDuration.hidden = !isTimed;
  fieldMinutes.hidden = !isCardio;
  fieldDistance.hidden = !isCardio;
  fieldIntensity.hidden = !isCardio;
  logPerHandHint.hidden = !(isStrength && perHand);

  if (mode === 'bodyweight') {
    logLoadLabel.textContent = 'Beban tambahan (kg, opsional)';
  } else if (perHand) {
    logLoadLabel.textContent = 'Beban per tangan (kg)';
  } else {
    logLoadLabel.textContent = 'Beban (kg)';
  }

  logReminder.hidden = !(mode === 'bodyweight' && !state.profile);
}

function updatePreview() {
  const result = readLogForm();
  if (result.error) {
    logPreview.textContent = '';
    return;
  }
  const entry = buildEntry(result.exercise, result.values);
  if (getInputMode(entry.category) === 'cardio') {
    logPreview.textContent = describeCardio(entry);
  } else if (entry.totalSeconds !== null && getInputMode(entry.category) === 'timed') {
    logPreview.textContent = `Total waktu: ${formatNumber(entry.totalSeconds)} detik`;
  } else {
    logPreview.textContent = `Estimasi volume: ${formatNumber(entry.volumeKg)} kg`;
  }
}

function handleLogSubmit(event) {
  event.preventDefault();
  hideMessage(logError);
  hideMessage(logSaved);

  const result = readLogForm();
  if (result.error) {
    showMessage(logError, result.error);
    return;
  }

  const entry = buildEntry(result.exercise, result.values);
  const isCardio = entry.category === 'cardio';
  const list = isCardio ? state.cardioLogs : state.workoutLogs;
  const key = isCardio ? STORAGE_KEYS.cardioLogs : STORAGE_KEYS.workoutLogs;

  list.push(entry);
  if (!saveStored(key, list)) {
    list.pop();
    showMessage(logError, 'Gagal menyimpan ke penyimpanan lokal peramban.');
    return;
  }

  showMessage(logSaved, `Tersimpan: ${entry.exerciseName}`);
  logSets.value = '';
  renderAll();
}

// ── Sesi hari ini: tampilan, edit, hapus ──
function getTodayEntries() {
  const start = startOfToday();
  return [...state.workoutLogs, ...state.cardioLogs]
    .filter((entry) => entry.timestamp >= start)
    .sort((a, b) => b.timestamp - a.timestamp);
}

function renderSummary() {
  const start = startOfToday();
  const todayWorkout = state.workoutLogs.filter((entry) => entry.timestamp >= start);
  const todayCardio = state.cardioLogs.filter((entry) => entry.timestamp >= start);

  const volume = todayWorkout.reduce((sum, entry) => sum + (entry.volumeKg || 0), 0);
  const cardioMinutes = todayCardio.reduce((sum, entry) => sum + (entry.durationMin || 0), 0);
  const isoSeconds = todayWorkout.reduce((sum, entry) => sum + (entry.totalSeconds || 0), 0);

  sumVolume.textContent = formatNumber(volume);
  sumCardio.textContent = formatNumber(cardioMinutes);
  sumIso.textContent = formatNumber(isoSeconds);
}

function renderSessionList() {
  const todays = getTodayEntries();
  sessionList.replaceChildren();
  sessionEmpty.hidden = todays.length > 0;

  todays.forEach((entry) => {
    const row = entry.id === editingId ? buildEditRow(entry) : buildSessionRow(entry);
    if (row) sessionList.append(row);
  });
}

function buildSessionRow(entry) {
  const li = document.createElement('li');
  li.className = 'session-item';

  const main = document.createElement('div');
  main.className = 'session-main';

  const name = document.createElement('span');
  name.className = 'item-name';
  name.textContent = entry.exerciseName;

  const meta = document.createElement('span');
  meta.className = 'item-meta';
  meta.textContent = `${formatTime(entry.timestamp)} · ${describeEntry(entry)}`;

  const actions = document.createElement('div');
  actions.className = 'session-actions';

  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'btn btn-text';
  edit.textContent = 'Edit';
  edit.setAttribute('aria-label', `Edit ${entry.exerciseName} pukul ${formatTime(entry.timestamp)}`);
  edit.addEventListener('click', () => startEdit(entry.id));

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'btn btn-text btn-danger';
  remove.textContent = 'Hapus';
  remove.setAttribute('aria-label', `Hapus ${entry.exerciseName} pukul ${formatTime(entry.timestamp)}`);
  remove.addEventListener('click', () => deleteEntry(entry.id));

  main.append(name, meta);
  actions.append(edit, remove);
  li.append(main, actions);
  return li;
}

function createField({ label, id, value, inputMode = 'numeric', step = '1', min = '1', hint = null }) {
  const wrap = document.createElement('div');
  const lab = document.createElement('label');
  lab.htmlFor = id;
  lab.textContent = label;

  const input = document.createElement('input');
  input.type = 'number';
  input.id = id;
  input.inputMode = inputMode;
  input.step = step;
  input.min = min;
  input.value = value ?? '';

  wrap.append(lab, input);
  if (hint) {
    const p = document.createElement('p');
    p.className = 'field-hint';
    p.textContent = hint;
    wrap.append(p);
  }
  return { wrap, input };
}

function createIntensitySelect(value) {
  const wrap = document.createElement('div');
  const lab = document.createElement('label');
  lab.htmlFor = 'edit-intensity';
  lab.textContent = 'Intensitas';

  const select = document.createElement('select');
  select.id = 'edit-intensity';
  INTENSITY_LEVELS.forEach((level) => {
    const option = document.createElement('option');
    option.value = level;
    option.textContent = level;
    option.selected = level === value;
    select.append(option);
  });

  wrap.append(lab, select);
  return { wrap, select };
}

function buildEditRow(entry) {
  const exercise = getExercise(entry.exerciseId);
  if (!exercise) return buildSessionRow(entry);

  const mode = getInputMode(exercise.category);
  const li = document.createElement('li');
  const form = document.createElement('form');
  form.className = 'session-edit';
  form.noValidate = true;

  const title = document.createElement('span');
  title.className = 'item-name';
  title.textContent = `Edit: ${entry.exerciseName}`;

  const grid = document.createElement('div');
  grid.className = 'edit-grid';

  const fields = {};

  if (mode === 'cardio') {
    const minutesField = createField({
      label: 'Durasi (menit)',
      id: 'edit-minutes',
      value: entry.durationMin,
      inputMode: 'decimal',
      step: '0.5',
      min: '0.5'
    });
    const distanceField = createField({
      label: 'Jarak (km, opsional)',
      id: 'edit-distance',
      value: entry.distanceKm ?? '',
      inputMode: 'decimal',
      step: '0.01',
      min: '0.01'
    });
    const intensity = createIntensitySelect(entry.intensity);
    fields.minutes = minutesField.input;
    fields.distance = distanceField.input;
    fields.intensity = intensity.select;
    grid.append(minutesField.wrap, distanceField.wrap, intensity.wrap);
  } else {
    const setsField = createField({ label: 'Set', id: 'edit-sets', value: entry.sets });
    fields.sets = setsField.input;
    grid.append(setsField.wrap);

    if (mode === 'timed') {
      const durationField = createField({ label: 'Durasi per set (detik)', id: 'edit-duration', value: entry.durationSec });
      fields.duration = durationField.input;
      grid.append(durationField.wrap);
    } else {
      const repsField = createField({ label: 'Repetisi', id: 'edit-reps', value: entry.reps });
      fields.reps = repsField.input;
      grid.append(repsField.wrap);

      if (mode === 'bodyweight') {
        const loadField = createField({
          label: 'Beban tambahan (kg, opsional)',
          id: 'edit-load',
          value: entry.extraKg ?? '',
          inputMode: 'decimal',
          step: '0.5',
          min: '0'
        });
        fields.load = loadField.input;
        grid.append(loadField.wrap);
      } else {
        const loadField = createField({
          label: exercise.perHand ? 'Beban per tangan (kg)' : 'Beban (kg)',
          id: 'edit-load',
          value: entry.loadKg,
          inputMode: 'decimal',
          step: '0.5',
          min: '0',
          hint: exercise.perHand ? 'Masukkan beban per tangan (otomatis dikali 2)' : null
        });
        fields.load = loadField.input;
        grid.append(loadField.wrap);
      }
    }
  }

  const error = document.createElement('p');
  error.className = 'error';
  error.setAttribute('role', 'alert');
  error.hidden = true;

  const actions = document.createElement('div');
  actions.className = 'edit-actions';

  const save = document.createElement('button');
  save.type = 'submit';
  save.className = 'btn btn-primary';
  save.textContent = 'Simpan Perubahan';

  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'btn btn-small';
  cancel.textContent = 'Batal';
  cancel.addEventListener('click', cancelEdit);

  actions.append(save, cancel);
  form.append(title, grid, error, actions);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    hideMessage(error);
    const result = readValues(exercise, {
      sets: fields.sets ? fields.sets.value : '',
      reps: fields.reps ? fields.reps.value : '',
      load: fields.load ? fields.load.value : '',
      duration: fields.duration ? fields.duration.value : '',
      minutes: fields.minutes ? fields.minutes.value : '',
      distance: fields.distance ? fields.distance.value : '',
      intensity: fields.intensity ? fields.intensity.value : ''
    });
    if (result.error) {
      showMessage(error, result.error);
      return;
    }
    saveEdit(entry, exercise, result.values);
  });

  li.append(form);
  return li;
}

function startEdit(id) {
  editingId = id;
  hideMessage(logError);
  hideMessage(logSaved);
  renderAll();
  const first = sessionList.querySelector('input, select');
  if (first) first.focus();
}

function cancelEdit() {
  editingId = null;
  renderAll();
}

function saveEdit(entry, exercise, values) {
  const isCardio = entry.category === 'cardio';
  const list = isCardio ? state.cardioLogs : state.workoutLogs;
  const key = isCardio ? STORAGE_KEYS.cardioLogs : STORAGE_KEYS.workoutLogs;
  const index = list.findIndex((item) => item.id === entry.id);
  if (index === -1) {
    editingId = null;
    renderAll();
    return;
  }

  const previous = list[index];
  list[index] = buildEntry(exercise, values, { id: entry.id, timestamp: entry.timestamp });
  if (!saveStored(key, list)) {
    list[index] = previous;
    showMessage(logError, 'Gagal menyimpan perubahan ke penyimpanan lokal peramban.');
    return;
  }

  editingId = null;
  showMessage(logSaved, `Perubahan disimpan: ${exercise.name}`);
  renderAll();
}

function deleteEntry(id) {
  const stores = [
    [STORAGE_KEYS.workoutLogs, state.workoutLogs],
    [STORAGE_KEYS.cardioLogs, state.cardioLogs]
  ];

  for (const [key, list] of stores) {
    const index = list.findIndex((entry) => entry.id === id);
    if (index === -1) continue;

    const [removed] = list.splice(index, 1);
    if (!saveStored(key, list)) {
      list.splice(index, 0, removed);
      showMessage(logError, 'Gagal memperbarui penyimpanan lokal peramban.');
    }
    break;
  }

  if (editingId === id) editingId = null;
  renderAll();
}

// ── Set efektif, status volume, & pemulihan ──
// Hanya workoutLogs (kekuatan & isometrik) yang dihitung sebagai set efektif. Kardio tidak.
function getEffectiveSetsMap(days) {
  const cutoff = Date.now() - days * 24 * HOUR_MS;
  const map = Object.fromEntries(MUSCLE_GROUPS.map((m) => [m, 0]));

  state.workoutLogs.forEach((entry) => {
    if (entry.timestamp < cutoff) return;
    if (entry.primaryMuscle in map) map[entry.primaryMuscle] += entry.sets;
    entry.secondaryMuscles.forEach((muscle) => {
      if (muscle in map) map[muscle] += entry.sets * SECONDARY_SET_WEIGHT;
    });
  });

  return map;
}

function getVolumeStatus(sets, days) {
  const multiplier = WINDOW_MULTIPLIER[days];
  const low = WEEKLY_LOW_SETS * multiplier;
  const high = WEEKLY_HIGH_SETS * multiplier;
  if (sets < low) return 'lagging';
  if (sets > high) return 'over';
  return 'optimal';
}

function getLastTrainedMap(logs) {
  const map = {};
  logs.forEach((entry) => {
    [entry.primaryMuscle, ...entry.secondaryMuscles].forEach((muscle) => {
      if (map[muscle] === undefined || entry.timestamp > map[muscle]) {
        map[muscle] = entry.timestamp;
      }
    });
  });
  return map;
}

function getRecoveryStatus(lastTs, now) {
  if (lastTs === undefined || lastTs === null) return 'green';
  const diff = now - lastTs;
  if (diff < 24 * HOUR_MS) return 'red';
  if (diff < 48 * HOUR_MS) return 'yellow';
  return 'green';
}

// Target kardio mingguan (7 hari terakhir). Tidak memengaruhi set efektif maupun warna pemulihan.
function renderCardioCard() {
  const now = Date.now();
  const weekCutoff = now - CARDIO_WINDOW_DAYS * 24 * HOUR_MS;
  const weekMinutes = state.cardioLogs
    .filter((entry) => entry.timestamp >= weekCutoff)
    .reduce((sum, entry) => sum + (entry.durationMin || 0), 0);

  const pct = Math.min((weekMinutes / WEEKLY_CARDIO_TARGET_MIN) * 100, 100);
  const reached = weekMinutes >= WEEKLY_CARDIO_TARGET_MIN;

  cardioLabel.textContent = `${formatNumber(weekMinutes)} / ${WEEKLY_CARDIO_TARGET_MIN} menit kardio minggu ini${reached ? ' • Target tercapai' : ''}`;
  cardioBar.style.width = `${pct}%`;
  cardioBar.parentElement.setAttribute('aria-valuenow', String(Math.round(pct)));

  const recentCutoff = now - CARDIO_BADGE_HOURS * HOUR_MS;
  const recent = state.cardioLogs
    .filter((entry) => entry.timestamp >= recentCutoff)
    .sort((a, b) => b.timestamp - a.timestamp)[0];

  cardioMeta.hidden = !recent;
  if (recent) {
    cardioMeta.textContent = `Aktif Kardio · ${recent.exerciseName}, ${formatElapsed(now - recent.timestamp)}`;
  }
}

// Teks label volume di papan: "1,5 / 6 set • Kurang Latih" untuk kurang latih.
function formatVolumeLabel(sets, days, volumeKey) {
  const multiplier = WINDOW_MULTIPLIER[days];
  const low = WEEKLY_LOW_SETS * multiplier;
  const status = VOLUME_STATUS[volumeKey].label;
  if (volumeKey === 'lagging') return `${formatNumber(sets)} / ${low} set • ${status}`;
  return `${formatNumber(sets)} set • ${status}`;
}

function renderBoard() {
  const days = state.windowDays;
  const multiplier = WINDOW_MULTIPLIER[days];
  const low = WEEKLY_LOW_SETS * multiplier;
  const high = WEEKLY_HIGH_SETS * multiplier;
  const now = Date.now();
  const sets = getEffectiveSetsMap(days);
  const lastTrained = getLastTrainedMap(state.workoutLogs);

  boardHint.textContent = `Rentang ${days} hari. Kurang latih di bawah ${low} set efektif, optimal ${low}–${high}, overtraining di atas ${high}. Otot sekunder dihitung 0,5 set.`;

  boardList.replaceChildren();
  MUSCLE_GROUPS.forEach((muscle) => {
    const last = lastTrained[muscle];
    const readiness = RECOVERY_STATUS[getRecoveryStatus(last, now)];
    const volumeKey = getVolumeStatus(sets[muscle], days);
    const volume = VOLUME_STATUS[volumeKey];

    const li = document.createElement('li');
    li.className = 'recovery-item';

    // Status kesiapan: satu-satunya badge kapsul berwarna.
    const head = document.createElement('div');
    head.className = 'recovery-head';
    const name = document.createElement('span');
    name.className = 'item-name';
    name.textContent = muscle;
    const pill = document.createElement('span');
    pill.className = `status-pill ${readiness.className}`;
    pill.textContent = readiness.label;
    head.append(name, pill);

    // Status volume: progress bar tipis + label angka.
    const volumeBox = document.createElement('div');
    volumeBox.className = 'board-volume';

    const bar = document.createElement('div');
    bar.className = 'progress';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', `${muscle}: ${formatVolumeLabel(sets[muscle], days, volumeKey)}`);
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');

    const fill = document.createElement('div');
    fill.className = `progress-fill ${volume.barClass}`;
    const pct = volumeKey === 'lagging' ? Math.min((sets[muscle] / low) * 100, 100) : 100;
    fill.style.width = `${pct}%`;
    bar.setAttribute('aria-valuenow', String(Math.round(pct)));
    bar.append(fill);

    const volumeLabel = document.createElement('p');
    volumeLabel.className = `board-volume-label ${volume.textClass}`;
    volumeLabel.textContent = formatVolumeLabel(sets[muscle], days, volumeKey);

    volumeBox.append(bar, volumeLabel);

    const meta = document.createElement('p');
    meta.className = 'board-meta';
    meta.textContent = last === undefined
      ? 'Belum pernah dilatih'
      : `Terakhir ${formatElapsed(now - last)} (${formatDateTime(last)})`;

    li.append(head, volumeBox, meta);

    if (volumeKey === 'over') {
      const warn = document.createElement('p');
      warn.className = 'warn-text';
      warn.textContent = 'Volume tinggi: kurangi jumlah set otot ini.';
      li.append(warn);
    }

    boardList.append(li);
  });
}

// Rekomendasi: otot berstatus hijau DAN (kurang latih 7 hari ATAU set efektif terendah). Kardio tidak direkomendasikan.
function getRecommendations() {
  const now = Date.now();
  const sets7 = getEffectiveSetsMap(7);
  const lastTrained = getLastTrainedMap(state.workoutLogs);
  const minSets = Math.min(...MUSCLE_GROUPS.map((m) => sets7[m]));

  const candidates = MUSCLE_GROUPS
    .filter((m) => getRecoveryStatus(lastTrained[m], now) === 'green' && (sets7[m] < WEEKLY_LOW_SETS || sets7[m] === minSets))
    .sort((a, b) => sets7[a] - sets7[b] || MUSCLE_GROUPS.indexOf(a) - MUSCLE_GROUPS.indexOf(b));

  const picks = [];
  candidates.forEach((muscle) => {
    if (picks.length >= 3) return;
    const exercise = EXERCISES_DATA.find((ex) =>
      ex.primaryMuscle === muscle && ex.category !== 'cardio' && !picks.some((p) => p.exercise.id === ex.id)
    );
    if (exercise) picks.push({ exercise, muscle, sets: sets7[muscle] });
  });
  return picks;
}

function renderRecommendations() {
  const picks = getRecommendations();
  recommendList.replaceChildren();
  recommendEmpty.hidden = picks.length > 0;
  recommendEmpty.textContent = 'Tidak ada otot yang siap dilatih saat ini. Coba lagi setelah masa pemulihan berakhir.';

  picks.forEach(({ exercise, sets }) => {
    const li = document.createElement('li');
    li.className = 'rec-item';

    const main = document.createElement('div');
    main.className = 'rec-main';

    const name = document.createElement('span');
    name.className = 'item-name';
    name.textContent = `${exercise.name} · ${exercise.primaryMuscle}`;

    const reason = document.createElement('span');
    reason.className = 'item-meta';
    reason.textContent = sets === 0
      ? 'Otot sudah pulih dan belum terlatih dalam 7 hari terakhir.'
      : `Otot sudah pulih dan baru terlatih ${formatNumber(sets)} set efektif dalam 7 hari terakhir.`;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-small';
    button.textContent = 'Catat Gerakan';
    button.addEventListener('click', () => selectExerciseForLogging(exercise.id));

    main.append(name, reason);
    li.append(main, button);
    recommendList.append(li);
  });
}

function renderRecovery() {
  renderCardioCard();
  segButtons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.days) === state.windowDays));
  });
  renderRecommendations();
  renderBoard();
}

// ── Kamus latihan interaktif ──
function populateSelect(select, options) {
  options.forEach(({ value, label }) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    select.append(option);
  });
}

function getFilteredExercises() {
  const query = searchInput.value.trim().toLowerCase();
  const muscle = muscleSelect.value;
  const category = categorySelect.value;

  return EXERCISES_DATA.filter((ex) => {
    const matchName = ex.name.toLowerCase().includes(query);
    const matchMuscle = !muscle || ex.primaryMuscle === muscle || ex.secondaryMuscles.includes(muscle);
    const matchCategory = !category || ex.category === category;
    return matchName && matchMuscle && matchCategory;
  });
}

function renderDictionary() {
  const items = getFilteredExercises();
  exerciseList.replaceChildren();
  resultCount.textContent = `${items.length} gerakan ditemukan`;

  if (items.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'Tidak ada gerakan yang cocok dengan filter.';
    exerciseList.append(empty);
    return;
  }

  items.forEach((ex) => {
    const li = document.createElement('li');
    li.className = 'exercise-card';
    const detailId = `detail-${ex.id}`;
    const isOpen = expandedExerciseIds.has(ex.id);

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'exercise-toggle';
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-controls', detailId);

    const name = document.createElement('span');
    name.className = 'item-name';
    name.textContent = ex.name;

    const meta = document.createElement('span');
    meta.className = 'item-meta';
    meta.textContent = `${CATEGORY_LABELS[ex.category]} · ${ex.primaryMuscle}`;
    toggle.append(name, meta);

    const detail = document.createElement('div');
    detail.className = 'exercise-detail';
    detail.id = detailId;
    detail.hidden = !isOpen;

    const desc = document.createElement('p');
    desc.textContent = ex.description;

    const primary = document.createElement('p');
    primary.textContent = `Otot utama: ${ex.primaryMuscle}`;

    const secondary = document.createElement('p');
    secondary.textContent = `Otot sekunder: ${ex.secondaryMuscles.length ? ex.secondaryMuscles.join(', ') : '—'}`;

    detail.append(desc, primary, secondary);

    if (ex.perHand) {
      const perHand = document.createElement('p');
      perHand.textContent = 'Beban dimasukkan per tangan (dikali 2).';
      detail.append(perHand);
    }

    toggle.addEventListener('click', () => {
      const nowOpen = detail.hidden;
      detail.hidden = !nowOpen;
      toggle.setAttribute('aria-expanded', String(nowOpen));
      if (nowOpen) expandedExerciseIds.add(ex.id);
      else expandedExerciseIds.delete(ex.id);
    });

    const footer = document.createElement('div');
    footer.className = 'exercise-footer';

    const logButton = document.createElement('button');
    logButton.type = 'button';
    logButton.className = 'btn btn-small';
    logButton.textContent = 'Catat Gerakan';
    logButton.addEventListener('click', () => selectExerciseForLogging(ex.id));
    footer.append(logButton);

    li.append(toggle, detail, footer);
    exerciseList.append(li);
  });
}

function selectExerciseForLogging(id) {
  setSelectedExercise(id);
  editingId = null;
  hideMessage(logError);
  hideMessage(logSaved);
  showTab('log');
  renderAll();
  logSets.focus();
}

// ── Cadangan JSON (v1 & v2) ──
function buildBackup() {
  const workoutLogs = readStored(STORAGE_KEYS.workoutLogs, []);
  const cardioLogs = readStored(STORAGE_KEYS.cardioLogs, []);
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    app: 'MusclePulse',
    exportedAt: new Date().toISOString(),
    userProfile: readStored(STORAGE_KEYS.profile, null),
    workoutLogs: Array.isArray(workoutLogs) ? workoutLogs : [],
    cardioLogs: Array.isArray(cardioLogs) ? cardioLogs.map(normalizeCardioEntry) : []
  };
}

function handleExport() {
  hideMessage(backupError);
  const blob = new Blob([JSON.stringify(buildBackup(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `musclepulse-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showMessage(backupMessage, 'Berkas cadangan diunduh.');
}

function validateEntry(entry, isCardioStore) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return 'bukan objek';
  if (typeof entry.id !== 'string' || entry.id === '') return 'memiliki id tidak valid';
  if (!Number.isFinite(entry.timestamp)) return 'memiliki timestamp tidak valid';

  const exercise = getExercise(entry.exerciseId);
  if (!exercise) return 'memiliki exerciseId yang tidak dikenal';
  if (entry.category !== exercise.category) return 'kategori tidak sesuai dengan gerakan';
  if ((entry.category === 'cardio') !== isCardioStore) return 'disimpan di daftar yang salah';

  if (!MUSCLE_GROUPS.includes(entry.primaryMuscle)) return 'memiliki primaryMuscle tidak valid';
  if (!Array.isArray(entry.secondaryMuscles) || !entry.secondaryMuscles.every((m) => MUSCLE_GROUPS.includes(m))) {
    return 'memiliki secondaryMuscles tidak valid';
  }
  if (!isPositiveInt(entry.sets)) return 'memiliki jumlah set tidak valid';
  if (!Number.isFinite(entry.volumeKg) || entry.volumeKg < 0) return 'memiliki volumeKg tidak valid';
  if (entry.perHand !== undefined && typeof entry.perHand !== 'boolean') return 'memiliki perHand tidak valid';

  const mode = getInputMode(entry.category);

  if (mode === 'cardio') {
    if (!Number.isFinite(entry.durationMin) || entry.durationMin <= 0) return 'memiliki durasi (menit) tidak valid';
    if (entry.distanceKm !== null && (!Number.isFinite(entry.distanceKm) || entry.distanceKm <= 0)) {
      return 'memiliki jarak tidak valid';
    }
    if (!INTENSITY_LEVELS.includes(entry.intensity)) return 'memiliki intensitas tidak valid';
    if (!Number.isFinite(entry.totalSeconds) || entry.totalSeconds < 0) return 'memiliki totalSeconds tidak valid';
    return null;
  }

  if (mode === 'timed') {
    if (!isPositiveInt(entry.durationSec)) return 'memiliki durasi tidak valid';
    if (!Number.isFinite(entry.totalSeconds) || entry.totalSeconds < 0) return 'memiliki totalSeconds tidak valid';
    return null;
  }

  if (!isPositiveInt(entry.reps)) return 'memiliki repetisi tidak valid';
  if (!Number.isFinite(entry.effectiveLoadKg) || entry.effectiveLoadKg < 0) return 'memiliki beban efektif tidak valid';
  return null;
}

function validateBackup(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { error: 'isi berkas harus berupa objek JSON.' };
  if (!SUPPORTED_BACKUP_VERSIONS.includes(data.schemaVersion)) return { error: 'versi skema tidak dikenali.' };

  const profile = data.userProfile ?? null;
  if (profile !== null && (typeof profile !== 'object' || !isValidBodyWeight(profile.bodyWeightKg))) {
    return { error: 'userProfile.bodyWeightKg harus angka antara 0 dan 500.' };
  }
  if (!Array.isArray(data.workoutLogs)) return { error: 'workoutLogs harus berupa array.' };
  if (!Array.isArray(data.cardioLogs)) return { error: 'cardioLogs harus berupa array.' };

  // Entri kardio versi 1 dinormalisasi (menit, jarak null, intensitas default) sebelum divalidasi.
  const cardioLogs = data.cardioLogs.map(normalizeCardioEntry);

  const ids = new Set();
  const checks = [[data.workoutLogs, false, 'workoutLogs'], [cardioLogs, true, 'cardioLogs']];
  for (const [list, isCardio, name] of checks) {
    for (let i = 0; i < list.length; i += 1) {
      const problem = validateEntry(list[i], isCardio);
      if (problem) return { error: `${name}[${i}] ${problem}.` };
      if (ids.has(list[i].id)) return { error: `${name}[${i}] memiliki id ganda.` };
      ids.add(list[i].id);
    }
  }

  return {
    values: {
      profile: profile ? { bodyWeightKg: profile.bodyWeightKg } : null,
      workoutLogs: data.workoutLogs,
      cardioLogs
    }
  };
}

function writeAllData(profile, workoutLogs, cardioLogs) {
  let ok = true;
  if (profile) {
    ok = saveStored(STORAGE_KEYS.profile, profile);
  } else {
    try {
      localStorage.removeItem(STORAGE_KEYS.profile);
    } catch (err) {
      ok = false;
    }
  }
  return ok
    && saveStored(STORAGE_KEYS.workoutLogs, workoutLogs)
    && saveStored(STORAGE_KEYS.cardioLogs, cardioLogs);
}

async function handleImportChange(event) {
  const input = event.target;
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;

  hideMessage(backupMessage);
  hideMessage(backupError);

  let data;
  try {
    data = JSON.parse(await file.text());
  } catch (err) {
    showMessage(backupError, 'Berkas tidak dapat dibaca sebagai JSON.');
    return;
  }

  const result = validateBackup(data);
  if (result.error) {
    showMessage(backupError, `Format berkas tidak valid: ${result.error}`);
    return;
  }

  if (!window.confirm('Impor akan menggantikan seluruh data yang tersimpan di aplikasi ini. Lanjutkan?')) return;

  const previous = { profile: state.profile, workoutLogs: state.workoutLogs, cardioLogs: state.cardioLogs };
  const { profile, workoutLogs, cardioLogs } = result.values;

  if (!writeAllData(profile, workoutLogs, cardioLogs)) {
    writeAllData(previous.profile, previous.workoutLogs, previous.cardioLogs);
    showMessage(backupError, 'Gagal menulis data. Penyimpanan lokal mungkin penuh; data sebelumnya dipulihkan.');
    return;
  }

  state.profile = profile;
  state.workoutLogs = workoutLogs;
  state.cardioLogs = cardioLogs;
  profileEditing = !state.profile;
  editingId = null;
  showMessage(backupMessage, `Impor berhasil: ${workoutLogs.length + cardioLogs.length} catatan.`);
  renderAll();
}

// ── Pemilih gerakan (modal di tengah layar) ──
const modalState = { category: '', returnFocusEl: null };
let previousBodyOverflow = '';

// Menetapkan gerakan terpilih dan memperbarui tombol pemicu serta mode form.
function setSelectedExercise(id) {
  state.selectedExerciseId = id || '';
  renderTrigger();
  updateLogFields();
  updatePreview();
}

function renderTrigger() {
  const ex = getExercise(state.selectedExerciseId);
  exerciseTrigger.replaceChildren();

  if (!ex) {
    const placeholder = document.createElement('span');
    placeholder.className = 'trigger-placeholder';
    placeholder.textContent = 'Pilih gerakan latihan...';
    exerciseTrigger.append(placeholder);
    return;
  }

  const wrap = document.createElement('span');
  wrap.className = 'trigger-main';

  const name = document.createElement('span');
  name.className = 'trigger-name';
  name.textContent = ex.name;

  const badge = document.createElement('span');
  badge.className = 'cat-badge';
  badge.textContent = CATEGORY_LABELS[ex.category];

  wrap.append(name, badge);
  exerciseTrigger.append(wrap);
}

function isExerciseModalOpen() {
  return !exerciseModal.hidden;
}

function openExerciseModal() {
  modalState.returnFocusEl = exerciseTrigger;
  modalState.category = '';
  modalSearch.value = '';
  modalChips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.cat === '')));

  previousBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  exerciseModal.hidden = false;

  renderModalList();
  modalBox.focus();
  const selected = modalList.querySelector('[aria-current="true"]');
  if (selected) selected.scrollIntoView({ block: 'nearest' });
}

// Menutup modal tanpa mengubah pilihan. Fokus dikembalikan ke tombol pemicu bila diminta.
function closeExerciseModal(restoreFocus) {
  if (!isExerciseModalOpen()) return;
  exerciseModal.hidden = true;
  document.body.style.overflow = previousBodyOverflow;
  if (restoreFocus && modalState.returnFocusEl) modalState.returnFocusEl.focus();
}

function getModalExercises() {
  const query = modalSearch.value.trim().toLowerCase();
  return EXERCISES_DATA.filter((ex) => {
    if (modalState.category && ex.category !== modalState.category) return false;
    if (!query) return true;
    return [ex.name, ex.primaryMuscle, ...ex.secondaryMuscles]
      .some((text) => text.toLowerCase().includes(query));
  });
}

function describeModalHint(ex) {
  if (ex.perHand) return 'Beban per tangan ×2';
  const mode = getInputMode(ex.category);
  if (mode === 'timed') return 'Durasi detik';
  if (mode === 'cardio') return 'Menit & jarak';
  return null;
}

function buildModalItem(ex) {
  const li = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'modal-item';
  if (ex.id === state.selectedExerciseId) button.setAttribute('aria-current', 'true');

  const top = document.createElement('div');
  top.className = 'modal-item-top';

  const name = document.createElement('span');
  name.className = 'item-name';
  name.textContent = ex.name;
  top.append(name);

  const hint = describeModalHint(ex);
  if (hint) {
    const tag = document.createElement('span');
    tag.className = 'modal-tag';
    tag.textContent = hint;
    top.append(tag);
  }

  const muscle = document.createElement('span');
  muscle.className = 'modal-muscle';
  muscle.textContent = `Otot utama: ${ex.primaryMuscle}`;

  button.append(top, muscle);
  button.addEventListener('click', () => {
    setSelectedExercise(ex.id);
    closeExerciseModal(true);
  });

  li.append(button);
  return li;
}

function renderModalList() {
  const items = getModalExercises();
  modalList.replaceChildren();
  modalEmpty.hidden = items.length > 0;

  const categories = modalState.category ? [modalState.category] : Object.keys(CATEGORY_LABELS);
  categories.forEach((category) => {
    const group = items.filter((ex) => ex.category === category);
    if (group.length === 0) return;

    if (!modalState.category) {
      const heading = document.createElement('h3');
      heading.className = 'modal-group';
      heading.textContent = CATEGORY_LABELS[category];
      modalList.append(heading);
    }

    const ul = document.createElement('ul');
    ul.className = 'modal-list';
    group.forEach((ex) => ul.append(buildModalItem(ex)));
    modalList.append(ul);
  });
}

// Escape menutup modal; Tab dikurung di dalam modal selama terbuka.
function handleModalKeydown(event) {
  if (!isExerciseModalOpen()) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeExerciseModal(true);
    return;
  }

  if (event.key !== 'Tab') return;
  const focusables = [...modalBox.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])')]
    .filter((el) => !el.disabled && el.offsetParent !== null);
  if (focusables.length === 0) return;

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && (document.activeElement === first || document.activeElement === modalBox)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

// ── Navigasi tab ──
function showTab(name) {
  tabButtons.forEach((btn) => {
    const active = btn.dataset.tab === name;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
    btn.tabIndex = active ? 0 : -1;
  });

  Object.entries(panels).forEach(([key, panel]) => {
    panel.hidden = key !== name;
  });

  if (name === 'recovery') renderRecovery();
}

// ── Render utama ──
function renderAll() {
  renderProfile();
  renderTrigger();
  renderSummary();
  renderSessionList();
  updateLogFields();
  updatePreview();
  renderRecovery();
}

function init() {
  state.profile = loadProfile();
  const workoutLogs = readStored(STORAGE_KEYS.workoutLogs, []);
  const cardioLogs = readStored(STORAGE_KEYS.cardioLogs, []);
  state.workoutLogs = Array.isArray(workoutLogs) ? workoutLogs : [];
  state.cardioLogs = Array.isArray(cardioLogs) ? cardioLogs.map(normalizeCardioEntry) : [];
  profileEditing = !state.profile;

  populateSelect(muscleSelect, [
    { value: '', label: 'Semua grup otot' },
    ...MUSCLE_GROUPS.map((m) => ({ value: m, label: m }))
  ]);
  populateSelect(categorySelect, [
    { value: '', label: 'Semua kategori' },
    ...Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }))
  ]);

  profileForm.addEventListener('submit', handleProfileSubmit);
  profileEditButton.addEventListener('click', startProfileEdit);
  profileCancel.addEventListener('click', cancelProfileEdit);

  tabButtons.forEach((btn) => btn.addEventListener('click', () => showTab(btn.dataset.tab)));

  logForm.addEventListener('submit', handleLogSubmit);
  exerciseTrigger.addEventListener('click', openExerciseModal);
  modalClose.addEventListener('click', () => closeExerciseModal(true));
  exerciseModal.addEventListener('click', (event) => {
    if (event.target === exerciseModal) closeExerciseModal(true);
  });
  modalSearch.addEventListener('input', renderModalList);
  modalChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      modalState.category = chip.dataset.cat;
      modalChips.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
      renderModalList();
    });
  });
  document.addEventListener('keydown', handleModalKeydown);
  [logSets, logReps, logLoad, logDuration, logMinutes, logDistance].forEach((input) => {
    input.addEventListener('input', updatePreview);
  });
  logIntensity.addEventListener('change', updatePreview);

  exportButton.addEventListener('click', handleExport);
  importInput.addEventListener('change', handleImportChange);

  segButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.windowDays = Number(btn.dataset.days);
      renderRecovery();
    });
  });

  searchInput.addEventListener('input', renderDictionary);
  muscleSelect.addEventListener('change', renderDictionary);
  categorySelect.addEventListener('change', renderDictionary);

  showTab('log');
  renderDictionary();
  renderAll();
}

init();
