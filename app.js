// ---- DEFAULT ROUTINE ----
const DEFAULT_ROUTINE = [
  {
    id: 'lunes', label: 'Lunes', title: 'Push', subtitle: 'Pecho · Hombros · Tríceps',
    exercises: [
      { id: 'e1', name: 'Flexiones declinadas', series: 4, target: 20 },
      { id: 'e2', name: 'Fondos', series: 4, target: 30 },
      { id: 'e3', name: 'Pseudo planche push-ups', series: 4, target: 7 },
      { id: 'e4', name: 'Pike push-ups', series: 3, target: 10 },
      { id: 'e5', name: 'Flexiones isométricas', series: 2, target: 25 },
    ]
  },
  {
    id: 'martes', label: 'Martes', title: 'Pull', subtitle: 'Espalda · Bíceps',
    exercises: [
      { id: 'e6', name: 'Dominadas estrictas', series: 4, target: 9 },
      { id: 'e7', name: 'Dominadas lentas', series: 3, target: 6 },
      { id: 'e8', name: 'Chin-ups', series: 3, target: 8 },
      { id: 'e9', name: 'Australian rows', series: 3, target: 13 },
      { id: 'e10', name: 'Hold arriba', series: 3, target: 15 },
    ]
  },
  {
    id: 'jueves', label: 'Jueves', title: 'Piernas + Core', subtitle: 'Piernas · Abdomen',
    exercises: [
      { id: 'e11', name: 'Sentadilla a una pierna asistida', series: 4, target: 7 },
      { id: 'e12', name: 'Bulgarian split squat', series: 4, target: 10 },
      { id: 'e13', name: 'Jump squats', series: 3, target: 10 },
      { id: 'e14', name: 'Pantorrillas', series: 4, target: 20 },
      { id: 'e15', name: 'Plank', series: 4, target: 52 },
      { id: 'e16', name: 'Elevaciones de piernas', series: 4, target: 12 },
      { id: 'e17', name: 'Hollow hold', series: 3, target: 30 },
    ]
  },
  {
    id: 'viernes', label: 'Viernes', title: 'Full Body', subtitle: 'Cuerpo completo · Fuerza explosiva',
    exercises: [
      { id: 'e18', name: 'Dominadas explosivas', series: 5, target: 5 },
      { id: 'e19', name: 'Fondos', series: 4, target: 10 },
      { id: 'e20', name: 'Flexiones explosivas', series: 3, target: 10 },
      { id: 'e21', name: 'Sentadilla + salto', series: 3, target: 12 },
      { id: 'e22', name: 'Core continuo', series: 1, target: 10 },
    ]
  }
];

// ---- STATE ----
let currentView = 'today';
let currentDayId = getTodayDayId();
let routine = loadRoutine();
let sessions = loadSessions();

// ---- STORAGE ----
function loadRoutine() {
  try {
    const r = localStorage.getItem('wt_routine');
    return r ? JSON.parse(r) : JSON.parse(JSON.stringify(DEFAULT_ROUTINE));
  } catch { return JSON.parse(JSON.stringify(DEFAULT_ROUTINE)); }
}

function saveRoutine() {
  localStorage.setItem('wt_routine', JSON.stringify(routine));
}

function loadSessions() {
  try {
    const s = localStorage.getItem('wt_sessions');
    return s ? JSON.parse(s) : {};
  } catch { return {}; }
}

function saveSessions() {
  localStorage.setItem('wt_sessions', JSON.stringify(sessions));
}

// ---- HELPERS ----
function getTodayDayId() {
  const map = { 1: 'lunes', 2: 'martes', 4: 'jueves', 5: 'viernes' };
  const d = new Date().getDay();
  return map[d] || 'lunes';
}

function getWeekKey(date = new Date()) {
  const d = new Date(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.toISOString().split('T')[0];
}

function getSessionKey(dayId, date = new Date()) {
  return `${getWeekKey(date)}_${dayId}`;
}

function getSession(dayId, date) {
  return sessions[getSessionKey(dayId, date)] || {};
}

function setSession(dayId, data, date = new Date()) {
  sessions[getSessionKey(dayId, date)] = data;
  saveSessions();
}

function isDayDone(dayId, date) {
  const day = routine.find(d => d.id === dayId);
  if (!day) return false;
  const sess = getSession(dayId, date);
  return day.exercises.every(ex => {
    const reps = sess[ex.id] || [];
    return reps.length === ex.series && reps.every(r => parseInt(r) >= ex.target);
  });
}

function getExStatus(ex, reps) {
  if (!reps || reps.filter(r => r !== '' && r !== undefined).length < ex.series) return 'pending';
  return reps.every(r => parseInt(r) >= ex.target) ? 'ok' : 'fail';
}

function getWeekLabel(date = new Date()) {
  const start = new Date(date);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const fmt = d => d.toLocaleDateString('es-DO', { day: 'numeric', month: 'short' });
  return `${fmt(start)} – ${fmt(end)}`;
}

function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ---- RENDER ROUTER ----
function render() {
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.view === currentView);
  });
  const main = document.getElementById('main-content');
  if (currentView === 'today') renderToday(main);
  else if (currentView === 'history') renderHistory(main);
  else if (currentView === 'progress') renderProgress(main);
  else if (currentView === 'settings') renderSettings(main);
}

// ---- TODAY VIEW ----
function renderToday(main) {
  const today = new Date();
  const weekLabel = getWeekLabel();
  const completedDays = routine.filter(d => isDayDone(d.id)).length;
  const totalDays = routine.length;

  let html = `
    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;">
      <div style="font-size:12px; color:var(--text3);">${weekLabel}</div>
      <div style="font-size:12px; color:var(--purple); font-weight:500;">${completedDays}/${totalDays} días esta semana</div>
    </div>
    <div class="summary-bar">
      <div class="stat-card"><div class="stat-num">${completedDays}</div><div class="stat-lbl">Días completados</div></div>
      <div class="stat-card"><div class="stat-num">${getWeekStreak()}</div><div class="stat-lbl">Semanas seguidas</div></div>
      <div class="stat-card"><div class="stat-num">${getTotalSessions()}</div><div class="stat-lbl">Sesiones totales</div></div>
    </div>
    <div class="day-selector" id="day-selector">
  `;

  routine.forEach(d => {
    const done = isDayDone(d.id);
    const active = d.id === currentDayId;
    html += `<button class="day-chip${active ? ' active' : ''}${done && !active ? ' done' : ''}" data-day="${d.id}">${d.label}</button>`;
  });

  html += `</div><div id="day-exercises"></div>`;
  main.innerHTML = html;

  document.querySelectorAll('.day-chip').forEach(btn => {
    btn.onclick = () => { currentDayId = btn.dataset.day; renderToday(main); };
  });

  renderDayExercises(currentDayId, document.getElementById('day-exercises'));
}

function renderDayExercises(dayId, container) {
  const day = routine.find(d => d.id === dayId);
  if (!day) return;
  const sess = Object.assign({}, getSession(dayId));

  // Check upgrades from last week
  const upgrades = getUpgradesForDay(day);

  let html = `<div class="card">
    <div class="card-title">${day.title}</div>
    <div class="card-sub">${day.subtitle}</div>`;

  if (upgrades.length > 0) {
    html += `<div class="upgrade-banner">Puedes subir las reps en: ${upgrades.join(', ')}</div>`;
  }

  day.exercises.forEach(ex => {
    const reps = sess[ex.id] || Array(ex.series).fill('');
    const status = getExStatus(ex, reps);
    const badgeText = status === 'ok' ? 'Completado' : status === 'fail' ? 'Incompleto' : 'Pendiente';
    const badgeClass = `badge badge-${status}`;

    html += `<div class="exercise">
      <div class="ex-header">
        <div>
          <div class="ex-name">${ex.name}</div>
          <div class="ex-meta">${ex.series} series × meta ${ex.target} reps</div>
        </div>
        <span class="${badgeClass}" id="badge-${ex.id}">${badgeText}</span>
      </div>
      <div class="series-grid" id="grid-${ex.id}">`;

    for (let i = 0; i < ex.series; i++) {
      const val = reps[i] || '';
      const metClass = val !== '' ? (parseInt(val) >= ex.target ? ' met' : ' missed') : '';
      html += `<div class="serie-wrap">
        <input type="number" min="0" class="serie-input${metClass}" id="inp-${ex.id}-${i}" value="${val}" placeholder="${ex.target}">
        <div class="serie-label">S${i + 1}</div>
      </div>`;
    }

    html += `</div></div>`;
  });

  html += `<button class="btn" id="save-btn">Guardar sesión</button></div>`;
  container.innerHTML = html;

  // Attach input listeners
  day.exercises.forEach(ex => {
    for (let i = 0; i < ex.series; i++) {
      const inp = document.getElementById(`inp-${ex.id}-${i}`);
      inp.addEventListener('input', () => {
        const reps = [];
        for (let j = 0; j < ex.series; j++) {
          reps.push(document.getElementById(`inp-${ex.id}-${j}`).value);
        }
        // Update class
        const val = parseInt(inp.value);
        inp.className = 'serie-input' + (inp.value !== '' ? (val >= ex.target ? ' met' : ' missed') : '');
        // Update badge
        const status = getExStatus(ex, reps);
        const badge = document.getElementById(`badge-${ex.id}`);
        badge.className = `badge badge-${status}`;
        badge.textContent = status === 'ok' ? 'Completado' : status === 'fail' ? 'Incompleto' : 'Pendiente';
        // Update session in memory
        if (!sess[ex.id]) sess[ex.id] = Array(ex.series).fill('');
        sess[ex.id][i] = inp.value;
      });
    }
  });

  document.getElementById('save-btn').onclick = () => {
    // Collect all values
    day.exercises.forEach(ex => {
      sess[ex.id] = [];
      for (let i = 0; i < ex.series; i++) {
        sess[ex.id].push(document.getElementById(`inp-${ex.id}-${i}`).value);
      }
    });
    setSession(dayId, sess);
    showToast('Sesión guardada');
    renderToday(document.getElementById('main-content'));
  };
}

function getUpgradesForDay(day) {
  const lastWeek = new Date();
  lastWeek.setDate(lastWeek.getDate() - 7);
  const sess = getSession(day.id, lastWeek);
  const upgrades = [];
  day.exercises.forEach(ex => {
    const reps = sess[ex.id] || [];
    if (reps.length === ex.series && reps.every(r => parseInt(r) >= ex.target)) {
      upgrades.push(ex.name);
    }
  });
  return upgrades;
}

function getWeekStreak() {
  let streak = 0;
  const today = new Date();
  for (let w = 0; w < 52; w++) {
    const date = new Date(today);
    date.setDate(date.getDate() - w * 7);
    const anyDone = routine.some(d => isDayDone(d.id, date));
    if (anyDone) streak++;
    else if (w > 0) break;
  }
  return streak;
}

function getTotalSessions() {
  return Object.keys(sessions).length;
}

// ---- HISTORY VIEW ----
function renderHistory(main) {
  const weeks = getWeeksWithData();
  let html = `<div style="font-size:16px; font-weight:600; color:var(--text); margin-bottom:14px;">Historial</div>`;

  if (weeks.length === 0) {
    html += `<div class="empty-state">No hay sesiones registradas aún.<br>Empieza entrenando hoy.</div>`;
    main.innerHTML = html;
    return;
  }

  weeks.forEach(wk => {
    html += `<div class="week-header">${getWeekLabel(new Date(wk.date))}</div><div class="card">`;
    wk.days.forEach(({ dayId, pct, date }) => {
      const day = routine.find(d => d.id === dayId);
      if (!day) return;
      const dateStr = new Date(date).toLocaleDateString('es-DO', { weekday: 'short', day: 'numeric', month: 'short' });
      html += `<div class="history-item">
        <div class="history-date">${dateStr}</div>
        <div class="history-day">${day.title}</div>
        <div class="progress-bar-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
        <div class="history-pct">${pct}%</div>
      </div>`;
    });
    html += `</div>`;
  });

  main.innerHTML = html;
}

function getWeeksWithData() {
  const weekMap = {};
  Object.keys(sessions).forEach(key => {
    const [wk, dayId] = key.split('_');
    if (!weekMap[wk]) weekMap[wk] = [];
    const day = routine.find(d => d.id === dayId);
    if (!day) return;
    const sess = sessions[key];
    const total = day.exercises.length;
    const completed = day.exercises.filter(ex => {
      const reps = sess[ex.id] || [];
      return reps.length === ex.series && reps.every(r => parseInt(r) >= ex.target);
    }).length;
    const pct = Math.round((completed / total) * 100);
    weekMap[wk].push({ dayId, pct, date: wk });
  });

  return Object.keys(weekMap)
    .sort((a, b) => b.localeCompare(a))
    .map(wk => ({ date: wk, days: weekMap[wk] }));
}

// ---- PROGRESS VIEW ----
function renderProgress(main) {
  let html = `<div style="font-size:16px; font-weight:600; color:var(--text); margin-bottom:14px;">Progreso por ejercicio</div>`;

  const allExercises = routine.flatMap(d => d.exercises.map(ex => ({ ...ex, dayTitle: d.title })));

  if (Object.keys(sessions).length === 0) {
    html += `<div class="empty-state">Aún no hay datos suficientes.<br>Registra algunas sesiones primero.</div>`;
    main.innerHTML = html;
    return;
  }

  // Build chart data per exercise
  allExercises.forEach(ex => {
    const history = getExerciseHistory(ex);
    if (history.length < 2) return;

    const maxVal = Math.max(...history.map(h => h.avg), ex.target) + 3;
    const w = 320, h = 120, pad = 30;
    const pts = history.map((h, i) => {
      const x = pad + (i / (history.length - 1)) * (w - pad * 2);
      const y = h + pad + ((maxVal - h.avg) / maxVal) * (h - pad * 2);
      return { x, y, avg: h.avg, label: h.label };
    });

    const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const targetY = (pad + ((maxVal - ex.target) / maxVal) * (h - pad * 2)).toFixed(1);

    html += `<div class="card" style="margin-bottom:12px;">
      <div class="card-title">${ex.name}</div>
      <div class="card-sub">${ex.dayTitle} · Meta actual: ${ex.target} reps</div>
      <div style="overflow-x:auto;">
        <svg viewBox="0 0 ${w} ${h}" style="width:100%; min-width:260px; height:${h}px;">
          <line x1="${pad}" y1="${targetY}" x2="${w - pad}" y2="${targetY}" stroke="#7F77DD" stroke-width="1" stroke-dasharray="4,3" opacity="0.5"/>
          <path d="${pathD}" fill="none" stroke="#7F77DD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          ${pts.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#7F77DD"/>`).join('')}
          ${pts.map(p => `<text x="${p.x.toFixed(1)}" y="${(p.y - 8).toFixed(1)}" text-anchor="middle" font-size="10" fill="#7F77DD">${p.avg}</text>`).join('')}
          ${pts.map((p, i) => i % Math.ceil(pts.length / 4) === 0 ? `<text x="${p.x.toFixed(1)}" y="${h - 4}" text-anchor="middle" font-size="9" fill="#888">${p.label}</text>` : '').join('')}
          <text x="${w - pad + 4}" y="${parseFloat(targetY) + 4}" font-size="9" fill="#7F77DD" opacity="0.7">meta</text>
        </svg>
      </div>
    </div>`;
  });

  if (!html.includes('<svg')) {
    html += `<div class="empty-state">Necesitas al menos 2 semanas de datos<br>para ver gráficas de progreso.</div>`;
  }

  main.innerHTML = html;
}

function getExerciseHistory(ex) {
  const history = [];
  Object.keys(sessions).sort().forEach(key => {
    const parts = key.split('_');
    const dayId = parts[1];
    const day = routine.find(d => d.id === dayId);
    if (!day) return;
    const exInDay = day.exercises.find(e => e.id === ex.id);
    if (!exInDay) return;
    const sess = sessions[key];
    const reps = sess[ex.id] || [];
    if (reps.filter(r => r !== '').length === 0) return;
    const avg = Math.round(reps.filter(r => r !== '').reduce((a, b) => a + parseInt(b), 0) / reps.filter(r => r !== '').length);
    const wkDate = new Date(parts[0]);
    history.push({ avg, label: wkDate.toLocaleDateString('es-DO', { day: 'numeric', month: 'short' }) });
  });
  return history;
}

// ---- SETTINGS VIEW ----
function renderSettings(main) {
  let html = `<div style="font-size:16px; font-weight:600; color:var(--text); margin-bottom:4px;">Mi rutina</div>
    <div style="font-size:13px; color:var(--text3); margin-bottom:14px;">Edita series y metas por ejercicio</div>`;

  routine.forEach((day, di) => {
    html += `<div class="card">
      <div class="card-title">${day.label} — ${day.title}</div>
      <div style="display:flex; gap:8px; margin-bottom:4px; padding-bottom:6px; border-bottom: 0.5px solid var(--border);">
        <div style="flex:1; font-size:11px; color:var(--text3);">Ejercicio</div>
        <div style="width:52px; text-align:center;" class="settings-label">Series</div>
        <div style="width:52px; text-align:center;" class="settings-label">Meta reps</div>
      </div>`;

    day.exercises.forEach((ex, ei) => {
      html += `<div class="settings-exercise">
        <div class="ex-name" style="font-size:13px;">${ex.name}</div>
        <input type="number" class="settings-input" id="s-series-${di}-${ei}" value="${ex.series}" min="1" max="10">
        <input type="number" class="settings-input" id="s-target-${di}-${ei}" value="${ex.target}" min="1" max="200">
      </div>`;
    });

    html += `</div>`;
  });

  html += `<button class="btn" id="save-settings-btn">Guardar cambios</button>
    <button class="btn btn-danger btn-sm" id="reset-btn" style="margin-top:8px; width:100%;">Restablecer rutina original</button>`;

  main.innerHTML = html;

  document.getElementById('save-settings-btn').onclick = () => {
    routine.forEach((day, di) => {
      day.exercises.forEach((ex, ei) => {
        const s = parseInt(document.getElementById(`s-series-${di}-${ei}`).value);
        const t = parseInt(document.getElementById(`s-target-${di}-${ei}`).value);
        if (s > 0) ex.series = s;
        if (t > 0) ex.target = t;
      });
    });
    saveRoutine();
    showToast('Rutina actualizada');
  };

  document.getElementById('reset-btn').onclick = () => {
    if (confirm('¿Restablecer la rutina original? Tus metas personalizadas se perderán.')) {
      routine = JSON.parse(JSON.stringify(DEFAULT_ROUTINE));
      saveRoutine();
      renderSettings(main);
      showToast('Rutina restablecida');
    }
  };
}

// ---- NAV ----
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.onclick = () => { currentView = btn.dataset.view; render(); };
});

// ---- INIT ----
render();

// ---- SERVICE WORKER ----
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
