import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const SUBJECTS = {
  Maths: { label: "Combined Mathematics", short: "Maths", className: "subject-maths" },
  Physics: { label: "Physics", short: "Physics", className: "subject-physics" },
  ICT: { label: "ICT", short: "ICT", className: "subject-ict" }
};

const seedTasks = {
"2026-12-03":[["Maths","15-question diagnostic covering algebra, equations and basic functions; mark it and identify weak areas"],["Physics","Revise Force and Newton's Laws; write the three laws in my own words; solve 8 basic questions"]],
"2026-12-04":[["Maths","15 simplifying, expanding and factorising questions; correct mistakes"],["Physics","10 Newton's Laws application questions"],["ICT","Revise one completed chapter and answer 15 MCQs"]],
"2026-12-05":[["Maths","15 linear and quadratic equation questions; 5 challenging questions"],["Physics","Draw 8 free-body diagrams"]],
"2026-12-06":[["Maths","45-minute algebra test and corrections"],["Physics","Short Force and Newton's Laws test"]],
"2026-12-07":[["Maths","Correct algebra test mistakes and redo incorrect questions"],["Physics","Mixed Newton's Laws numerical problems"]],
"2026-12-08":[["Maths","20 questions on indices, surds and logarithms"],["Physics","Revise friction and solve 8 basic questions"],["ICT","Revise a second completed chapter"]],
"2026-12-09":[["Maths","15 timed mixed algebra questions"],["Physics","Mixed friction and Newton's Laws questions"],["ICT","20 MCQs"]],
"2026-12-10":[["Maths","Function notation, domain and range; 12 questions"],["Physics","Review Newton's Laws"]],
"2026-12-11":[["Maths","15 function evaluation questions"],["Physics","Friction problems and unit checking"],["ICT","Revise one completed chapter"]],
"2026-12-12":[["Maths","Composite functions - 10 basic and 5 challenging questions"],["Physics","8 force diagrams"]],
"2026-12-13":[["Maths","Timed functions test"],["Physics","Mechanics test covering topics already taught"]],
"2026-12-14":[["Maths","Correct functions test"],["Physics","Mixed numerical problems"]],
"2026-12-15":[["Maths","12 inverse function questions"],["Physics","Equilibrium only if taught; otherwise Newton's Laws revision"],["ICT","Chapter revision and 15 MCQs"]],
"2026-12-16":[["Maths","Mixed functions exercise"],["Physics","Equilibrium if taught; otherwise Newton's Laws"],["ICT","20 MCQs"]],
"2026-12-17":[["Maths","Trigonometric ratios, standard angles and basic identities"],["Physics","Newton's Laws and friction revision"]],
"2026-12-18":[["Maths","Simplifying and proving basic trigonometric identities"],["Physics","Force and friction problems"],["ICT","Short-answer questions"]],
"2026-12-19":[["Maths","12 basic trigonometric equation questions"],["Physics","Mechanics numerical practice"]],
"2026-12-20":[["Maths","Timed trigonometry test"],["Physics","Short mechanics test"]],
"2026-12-21":[["Maths","Correct trigonometry test"],["Physics","Correct mechanics test"]],
"2026-12-22":[["Maths","Mixed trigonometry exercise"],["Physics","Work and energy only if taught; otherwise force and friction"],["ICT","20 MCQs"]],
"2026-12-23":[["Maths","Challenging trigonometry questions"],["Physics","Work and energy if taught; otherwise force problems"],["ICT","Structured questions"]],
"2026-12-24":[["Maths","Algebra and functions revision"],["Physics","Newton's Laws and definitions"]],
"2026-12-25":[["Maths","Mixed algebra and functions test (optional rest-day adjustment)"],["Physics","Short mixed mechanics set"],["ICT","Completed chapter revision"]],
"2026-12-26":[["Maths","Correct test and update mistake notebook"],["Physics","Formulas, definitions and force diagrams"]],
"2026-12-27":[["Maths","Weekly mixed test covering algebra, functions and trigonometry"],["Physics","Weekly mechanics test"]],
"2026-12-28":[["Maths","Analyse test and redo incorrect questions"],["Physics","Correct weekly test"]],
"2026-12-29":[["Maths","Mixed algebra, functions and trigonometry"],["Physics","Mechanics practice"],["ICT","Chapter revision"]],
"2026-12-30":[["Maths","Difficult questions from mistake notebook"],["Physics","Mechanics numerical problems"],["ICT","20 MCQs and corrections"]],
"2026-12-31":[["Maths","Timed mixed assessment and comparison with December diagnostic"],["Physics","Review strongest and weakest mechanics topics"],["ICT","Prepare chapter summaries"]]
};

const timetable = {
  Monday:[
    ["08:00 - 09:30","Combined Mathematics - deep study","study"],
    ["09:30 - 10:00","Break","break"],["10:00 - 11:30","Physics","study"],
    ["11:30 - 12:30","Lunch and rest","meal"],["12:30 - 13:30","Combined Mathematics - practice","study"],
    ["13:30 - 14:30","Rest and tuition preparation","rest"],["15:00 - 17:30","Online tuition","tuition"],
    ["17:30 - 19:00","Rest and dinner","meal"],["19:00 - 22:00","Online tuition","tuition"]
  ],
  Tuesday:[["08:00 - 10:00","Combined Mathematics","study"],["10:00 - 10:30","Break","break"],["10:30 - 12:00","Combined Mathematics - questions","study"],["12:00 - 13:00","Lunch","meal"],["13:00 - 14:30","Physics","study"],["14:30 - 15:00","Break","break"],["15:00 - 16:30","Combined Mathematics - practice","study"],["16:30 - 17:30","Rest","rest"],["17:30 - 18:30","ICT","study"],["18:30 - 19:30","Dinner","meal"],["19:30 - 20:30","Review and corrections","study"]],
  Wednesday:[["08:00 - 09:30","Combined Mathematics","study"],["09:30 - 10:00","Break","break"],["10:00 - 11:30","Physics","study"],["11:30 - 12:30","Lunch","meal"],["12:30 - 13:30","ICT","study"],["13:30 - 15:00","Combined Mathematics","study"],["15:00 - 16:00","Rest and preparation","rest"],["16:00 - 17:00","Travel","travel"],["17:00 - 19:30","Physical tuition","tuition"]],
  Thursday:[["08:00 - 10:00","Combined Mathematics","study"],["10:00 - 10:30","Break","break"],["10:30 - 12:00","Physics","study"],["12:00 - 13:00","Lunch","meal"],["13:00 - 14:00","Preparation and travel","travel"],["14:30 - 18:30","Physical tuition","tuition"],["18:30 - 19:30","Travel and rest","travel"],["19:30 - 20:15","Review tuition notes","study"]],
  Friday:[["08:00 - 10:00","Combined Mathematics","study"],["10:00 - 10:30","Break","break"],["10:30 - 12:00","Physics","study"],["12:00 - 13:00","Lunch","meal"],["13:00 - 14:00","Maths paper preparation","study"],["14:00 - 15:00","Travel and preparation","travel"],["15:00 - 17:00","Physical Maths paper class","tuition"],["17:00 - 18:00","Travel and rest","travel"],["18:00 - 19:00","Correct Maths paper mistakes","study"],["19:00 - 20:00","Dinner","meal"],["20:00 - 20:45","ICT","study"]],
  Saturday:[["08:00 - 09:30","Combined Mathematics","study"],["09:30 - 10:00","Break","break"],["10:00 - 11:00","Physics","study"],["11:00 - 12:00","Lunch and preparation","meal"],["12:00 - 13:00","Travel","travel"],["13:00 - 17:30","Physical tuition","tuition"],["17:30 - 19:00","Travel and rest","travel"],["19:00 - 19:45","Review tuition notes","study"]],
  Sunday:[["08:00 - 09:30","Combined Mathematics weekly test","study"],["09:30 - 10:00","Break","break"],["10:00 - 11:00","Physics weekly revision","study"],["11:00 - 12:00","Lunch and preparation","meal"],["12:00 - 13:00","Travel","travel"],["13:00 - 17:30","Physical tuition","tuition"],["17:30 - 19:00","Travel and rest","travel"],["19:00 - 19:45","Weekly review","study"]]
};

const $ = (selector) => document.querySelector(selector);
const view = $("#view");
const today = new Date();
const initialDate = today.getFullYear() === 2026 && today.getMonth() === 11
  ? dateKey(today)
  : "2026-12-03";

const state = {
  user: null,
  currentView: "dashboard",
  selectedDate: initialDate,
  calendarMonth: new Date(2026, 11, 1),
  customTasks: [],
  progress: {},
  testResults: [],
  mistakes: [],
  notes: {},
  activeTimer: null,
  settings: {
    subjectPriorities: { Maths: 1, Physics: 2, ICT: 3 },
    timetable,
    preferences: { focusBreaks: true }
  },
  unsubscribers: []
};

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2,"0");
  const d = String(date.getDate()).padStart(2,"0");
  return `${y}-${m}-${d}`;
}
function parseDate(key) { const [y,m,d] = key.split("-").map(Number); return new Date(y,m-1,d); }
function formatDate(key, options={weekday:"long", day:"numeric", month:"short"}) {
  return parseDate(key).toLocaleDateString("en-LK", options);
}

function loadLocal() {
  try {
    const saved = JSON.parse(localStorage.getItem("al-study-os") || "{}");
    if (saved.customTasks) state.customTasks = saved.customTasks;
    if (saved.progress) state.progress = saved.progress;
    if (saved.testResults) state.testResults = saved.testResults;
    if (saved.mistakes) state.mistakes = saved.mistakes;
    if (saved.notes) state.notes = saved.notes;
    if (saved.activeTimer) state.activeTimer = saved.activeTimer;
    if (saved.settings) state.settings = { ...state.settings, ...saved.settings };
  } catch (_) {
    toast("Could not restore local data.");
  }
}
function saveLocal() {
  localStorage.setItem("al-study-os", JSON.stringify({
    customTasks: state.customTasks,
    progress: state.progress,
    testResults: state.testResults,
    mistakes: state.mistakes,
    notes: state.notes,
    activeTimer: state.activeTimer,
    settings: state.settings
  }));
}

function setSaveState(text, status="") {
  const el = $("#saveState");
  el.className = `save-state ${status}`;
  el.innerHTML = `<span></span>${text}`;
}
function toast(message) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  $("#toastRegion").appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function timerRemainingMs() {
  if (!state.activeTimer) return 0;
  return state.activeTimer.paused
    ? Math.max(0, state.activeTimer.remainingMs || 0)
    : Math.max(0, state.activeTimer.endAt - Date.now());
}

function formatTimerTime(milliseconds) {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours
    ? `${hours}:${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`
    : `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
}

function renderTimerBadge() {
  const badge = $("#activeTimer");
  if (!badge) return;
  const session = state.activeTimer;
  badge.hidden = !session;
  if (!session) return;
  const subject = SUBJECTS[session.subject]?.short || session.subject;
  $("#timerTask").textContent = `${subject} · ${session.title}`;
  $("#timerRemaining").textContent = formatTimerTime(timerRemainingMs());
  $("#timerToggle").textContent = session.paused ? "▶" : "Ⅱ";
  $("#timerToggle").title = session.paused ? "Resume timer" : "Pause timer";
  $("#timerToggle").setAttribute("aria-label", session.paused ? "Resume timer" : "Pause timer");
  badge.classList.toggle("paused", Boolean(session.paused));
}

async function persistActiveTimer() {
  saveLocal();
  renderTimerBadge();
  if (!state.user) {
    setSaveState("Saved locally","saved");
    return;
  }
  try {
    await setDoc(doc(db,"users",state.user.uid,"settings","activeTimer"), {
      session: state.activeTimer,
      updatedAt: serverTimestamp()
    });
    setSaveState("Cloud saved","saved");
  } catch (error) {
    setSaveState("Save failed","failed");
    toast(`Could not sync focus timer: ${error.message}`);
  }
}

async function startFocusSession(task, durationMinutes) {
  if (state.activeTimer) {
    toast("End or pause the current focus session before starting another.");
    return;
  }
  const now = Date.now();
  state.activeTimer = {
    taskId: task.id,
    title: task.title,
    subject: task.subject,
    date: task.date,
    durationMinutes,
    allocationRange: task.allocationRange,
    allocationActivity: task.allocationActivity,
    startedAt: now,
    endAt: now + durationMinutes * 60 * 1000,
    remainingMs: durationMinutes * 60 * 1000,
    paused: false,
    userId: state.user?.uid || null
  };
  await persistActiveTimer();
  closeModal();
  render();
}

async function pauseFocusSession() {
  if (!state.activeTimer || state.activeTimer.paused) return;
  state.activeTimer.remainingMs = timerRemainingMs();
  state.activeTimer.paused = true;
  await persistActiveTimer();
  render();
}

async function resumeFocusSession() {
  if (!state.activeTimer || !state.activeTimer.paused) return;
  state.activeTimer.endAt = Date.now() + state.activeTimer.remainingMs;
  state.activeTimer.paused = false;
  await persistActiveTimer();
  render();
}

async function endFocusSession(completed = false) {
  if (!state.activeTimer) return;
  const title = state.activeTimer.title;
  state.activeTimer = null;
  await persistActiveTimer();
  render();
  if (completed) toast(`Focus session finished: ${title}. Mark the task complete when you are done.`);
}

async function saveDailyProgress(date) {
  setSaveState("Saving...", "");
  const data = { date, completedTaskIds: state.progress[date]?.completedTaskIds || [], updatedAt: serverTimestamp() };
  if (state.user) {
    try {
      await setDoc(doc(db, "users", state.user.uid, "dailyProgress", date), data);
      setSaveState("Cloud saved", "saved");
    } catch (error) {
      setSaveState("Save failed", "failed");
      toast(`Could not save progress: ${error.message}`);
    }
  } else {
    saveLocal();
    setSaveState("Saved locally", "saved");
  }
}

function seededTasks(date) {
  return (seedTasks[date] || []).map(([subject,title], index) => ({
    id: `seed-${date}-${index}`,
    title, subject, date, completed: false, custom: false
  }));
}
function tasksForDate(date) {
  const customs = state.customTasks.filter(task => task.date === date);
  return [...seededTasks(date), ...customs];
}
function isTaskCompleted(date, taskId) {
  return state.progress[date]?.completedTaskIds?.includes(taskId) || false;
}
function allTasks() {
  const tasks = [];
  for (let d=3; d<=31; d++) {
    const date = `2026-12-${String(d).padStart(2,"0")}`;
    tasks.push(...tasksForDate(date));
  }
  return tasks;
}
function overallProgress() {
  const tasks = allTasks();
  const completed = tasks.filter(task => isTaskCompleted(task.date, task.id)).length;
  return { completed, total: tasks.length, percent: tasks.length ? Math.round(completed/tasks.length*100) : 0 };
}
function subjectProgress(subject) {
  const tasks = allTasks().filter(task => task.subject === subject);
  const completed = tasks.filter(task => isTaskCompleted(task.date, task.id)).length;
  return { completed, total: tasks.length, percent: tasks.length ? Math.round(completed/tasks.length*100) : 0 };
}

async function toggleTask(task) {
  const date = task.date;
  const ids = new Set(state.progress[date]?.completedTaskIds || []);
  ids.has(task.id) ? ids.delete(task.id) : ids.add(task.id);
  state.progress[date] = { date, completedTaskIds: [...ids] };
  saveLocal();
  await saveDailyProgress(date);
  render();
}

function escapeHtml(value="") {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[char]));
}

function renderNav() {
  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle("active", button.dataset.view === state.currentView);
  });
  const names = { dashboard:"Command Centre", calendar:"Calendar", tasks:"Daily tasks", timetable:"Weekly timetable", tests:"Test tracker", mistakes:"Mistake notebook", notes:"Notes", settings:"Settings" };
  $("#headerTitle").textContent = names[state.currentView];
  $("#todayLabel").textContent = today.toLocaleDateString("en-LK", { weekday:"long", month:"long", day:"numeric", year:"numeric" });
  renderTimerBadge();
}

function render() {
  renderNav();
  const renderers = { dashboard:renderDashboard, calendar:renderCalendar, tasks:renderTasks, timetable:renderTimetable, tests:renderTests, mistakes:renderMistakes, notes:renderNotes, settings:renderSettings };
  renderers[state.currentView]?.();
}

function renderDashboard() {
  const overall = overallProgress();
  const date = state.selectedDate;
  const tasks = tasksForDate(date);
  const completedToday = tasks.filter(task => isTaskCompleted(date, task.id)).length;
  const nextTuition = getUpcomingTuition();
  view.innerHTML = `
    <div class="view-header">
      <div><h1>Good day, Scholar</h1><p>Target: G.C.E. A/L 2028 &nbsp;•&nbsp; Z-score command centre</p></div>
      <button class="primary-button" data-action="open-task">+ Add task</button>
    </div>
    <div class="grid grid-4">
      <div class="card"><div class="card-label">Overall progress</div><div class="metric"><strong>${overall.percent}%</strong><small>${overall.completed}/${overall.total}</small></div><div class="progress-track"><div class="progress-fill" style="width:${overall.percent}%"></div></div></div>
      <div class="card"><div class="card-label">Tasks completed</div><div class="metric"><strong>${overall.completed}</strong><small>all time</small></div></div>
      <div class="card"><div class="card-label">Today's plan</div><div class="metric"><strong>${completedToday}/${tasks.length}</strong><small>${tasks.length ? Math.round(completedToday/tasks.length*100) : 0}%</small></div></div>
      <div class="card"><div class="card-label">December focus</div><div class="metric"><strong>CM</strong><small>Priority 1</small></div></div>
    </div>
    <div class="grid grid-3" style="margin-top:16px">
      <div class="panel span-2">
        <div class="panel-head"><h2>Today's study plan</h2><button class="text-button" data-view-link="tasks">Open tasks →</button></div>
        ${tasks.length ? `<div class="task-list">${tasks.map(taskRow).join("")}</div>` : `<div class="empty">No study tasks for this date.</div>`}
      </div>
      <div class="panel">
        <div class="panel-head"><h2>Subject progress</h2><span>December</span></div>
        ${["Maths","Physics","ICT"].map(subjectProgressRow).join("")}
      </div>
      <div class="panel span-2">
        <div class="panel-head"><h2>Daily study summary</h2><span>${formatDate(date)}</span></div>
        <div class="subject-row" style="grid-template-columns:100px 1fr 60px"><b>Maths</b><span>${subjectProgress("Maths").completed} tasks completed</span><span>${subjectProgress("Maths").percent}%</span></div>
        <div class="subject-row" style="grid-template-columns:100px 1fr 60px"><b>Physics</b><span>${subjectProgress("Physics").completed} tasks completed</span><span>${subjectProgress("Physics").percent}%</span></div>
        <div class="subject-row" style="grid-template-columns:100px 1fr 60px"><b>ICT</b><span>${subjectProgress("ICT").completed} tasks completed</span><span>${subjectProgress("ICT").percent}%</span></div>
      </div>
      <div class="panel">
        <div class="panel-head"><h2>Upcoming tuition</h2></div>
        ${nextTuition.map(item => `<div class="schedule-block tuition"><strong>${item[0]}</strong><span>${item[1]}</span><span>${item[2]}</span></div>`).join("")}
      </div>
    </div>`;
}

function subjectProgressRow(subject) {
  const p = subjectProgress(subject);
  const meta = SUBJECTS[subject];
  return `<div class="subject-row"><span><i class="subject-dot ${meta.className}"></i>${meta.short}</span><div class="progress-track"><div class="progress-fill" style="width:${p.percent}%"></div></div><b>${p.percent}%</b></div>`;
}
function taskRow(task) {
  const completed = isTaskCompleted(task.date, task.id);
  const isFocused = state.activeTimer?.taskId === task.id && state.activeTimer?.date === task.date;
  const allocations = getAllocatedStudyBlocks(task);
  const timerButton = isFocused
    ? state.activeTimer.paused
      ? `<button class="mini-button resume-task" data-timer-resume title="Resume focus session">▶</button>`
      : `<button class="mini-button start-task" disabled title="This task is in focus">●</button>`
    : `<button class="mini-button start-task" data-start-task data-task-id="${escapeHtml(task.id)}" data-task-date="${escapeHtml(task.date)}" data-task-subject="${escapeHtml(task.subject)}" data-task-title="${escapeHtml(task.title)}" title="${state.activeTimer?"Another focus session is active":allocations.length?"Start using timetable allocation":"No study block is allocated for this subject"}" ${state.activeTimer||!allocations.length?"disabled":""}>▶</button>`;
  return `<div class="task-row ${completed?"completed":""}">
    <input class="task-check" type="checkbox" ${completed?"checked":""} data-task-toggle="${task.id}" data-task-date="${task.date}" aria-label="Complete ${escapeHtml(task.title)}">
    <div><div class="task-title">${escapeHtml(task.title)}</div><span class="tag tag-${task.subject}" style="margin-top:7px">${SUBJECTS[task.subject]?.short || task.subject}</span></div>
    <div class="task-actions">${timerButton}${task.custom ? `<button class="mini-button" data-edit-task="${task.id}" title="Edit">✎</button><button class="mini-button" data-delete-task="${task.id}" title="Delete">×</button>` : ""}</div>
  </div>`;
}
function getUpcomingTuition() {
  const dayIndex = today.getDay();
  const names = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const fixed = [
    ["Monday","3:00 PM - 5:30 PM","Online tuition"],["Monday","7:00 PM - 10:00 PM","Online tuition"],
    ["Wednesday","5:00 PM - 7:30 PM","Physical tuition"],["Thursday","2:30 PM - 6:30 PM","Physical tuition"],
    ["Friday","3:00 PM - 5:00 PM","Physical Maths paper class"],["Saturday","1:00 PM - 5:30 PM","Physical tuition"],
    ["Sunday","1:00 PM - 5:30 PM","Physical tuition"]
  ];
  const order = [1,2,3,4,5,6,0];
  return fixed.slice().sort((a,b)=>order.indexOf(order[names.indexOf(a[0])])-order.indexOf(order[names.indexOf(b[0])]))
    .filter(item => order.indexOf(order[names.indexOf(item[0])]) >= order.indexOf(dayIndex))
    .slice(0,3);
}

function renderCalendar() {
  const month = state.calendarMonth;
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1);
  const startOffset = first.getDay();
  const daysInMonth = new Date(year, monthIndex+1,0).getDate();
  let cells = "";
  for (let i=0;i<startOffset;i++) cells += `<div></div>`;
  for (let d=1;d<=daysInMonth;d++) {
    const key = dateKey(new Date(year,monthIndex,d));
    const tasks = tasksForDate(key);
    const completed = tasks.filter(task => isTaskCompleted(key,task.id)).length;
    const dots = ["Maths","Physics","ICT"].filter(s => tasks.some(t=>t.subject===s)).map(s=>`<i class="${SUBJECTS[s].className}"></i>`).join("");
    cells += `<button class="calendar-day ${key===state.selectedDate?"selected":""} ${key===dateKey(today)?"today":""}" data-date="${key}">
      <span class="day-number">${d}</span><span class="day-dots">${dots}</span>${tasks.length?`<span class="day-count">${completed}/${tasks.length}</span>`:""}
    </button>`;
  }
  const selectedTasks = tasksForDate(state.selectedDate);
  view.innerHTML = `
    <div class="view-header"><div><h1>Study calendar</h1><p>${month.toLocaleDateString("en-LK",{month:"long",year:"numeric"})}</p></div><button class="primary-button" data-action="open-task">+ Add task</button></div>
    <div class="calendar-layout">
      <div class="panel">
        <div class="panel-head"><h2>${month.toLocaleDateString("en-LK",{month:"long",year:"numeric"})}</h2><div><button class="mini-button" data-calendar-prev>‹</button><button class="mini-button" data-calendar-next>›</button></div></div>
        <div class="calendar-grid">${["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=>`<div class="weekday">${d}</div>`).join("")}${cells}</div>
      </div>
      <div class="panel"><div class="panel-head"><h2>${formatDate(state.selectedDate,{weekday:"long",day:"numeric",month:"short"})}</h2><span>${selectedTasks.length} tasks</span></div>
        ${selectedTasks.length?`<div class="task-list">${selectedTasks.map(taskRow).join("")}</div>`:`<div class="empty">No tasks scheduled.</div>`}
      </div>
    </div>`;
}

function renderTasks() {
  const tasks = tasksForDate(state.selectedDate);
  const note = state.notes[state.selectedDate]?.content || state.notes[state.selectedDate] || "";
  view.innerHTML = `
    <div class="view-header"><div><h1>Daily task manager</h1><p>${formatDate(state.selectedDate,{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</p></div><button class="primary-button" data-action="open-task">+ Add task</button></div>
    <div class="grid grid-2">
      <div class="panel"><div class="panel-head"><h2>Study tasks</h2><span>${tasks.filter(t=>isTaskCompleted(state.selectedDate,t.id)).length}/${tasks.length} complete</span></div>
        ${tasks.length?`<div class="task-list">${tasks.map(taskRow).join("")}</div>`:`<div class="empty">No tasks for this date.</div>`}
      </div>
      <div class="panel"><div class="panel-head"><h2>Daily note</h2><span id="noteStatus">Ready</span></div>
        <textarea class="notes-area" id="dailyNote" placeholder="Record progress, reflections and tomorrow's priorities...">${escapeHtml(note)}</textarea>
      </div>
    </div>`;
  const noteArea = $("#dailyNote");
  let timeout;
  noteArea?.addEventListener("input", () => {
    $("#noteStatus").textContent = "Saving...";
    clearTimeout(timeout);
    timeout = setTimeout(() => saveDailyNote(state.selectedDate,noteArea.value),500);
  });
}

async function saveDailyNote(date, content) {
  state.notes[date] = { content, updatedAt: new Date().toISOString() };
  saveLocal();
  if (state.user) {
    setSaveState("Saving...", "");
    try {
      await setDoc(doc(db,"users",state.user.uid,"dailyNotes",date), { date, content, updatedAt:serverTimestamp() });
      setSaveState("Cloud saved","saved"); if ($("#noteStatus")) $("#noteStatus").textContent="Saved";
    } catch(error) { setSaveState("Save failed","failed"); if ($("#noteStatus")) $("#noteStatus").textContent="Failed"; toast(error.message); }
  } else {
    setSaveState("Saved locally","saved"); if ($("#noteStatus")) $("#noteStatus").textContent="Saved";
  }
}

function renderTimetable() {
  const schedule = state.settings.timetable || timetable;
  view.innerHTML = `
    <div class="view-header"><div><h1>Weekly timetable</h1><p>December holiday schedule • fixed tuition blocks are clearly marked</p></div><button class="secondary-button" data-action="edit-timetable">Edit timetable</button></div>
    <div class="timetable-grid">${Object.entries(schedule).map(([day,blocks])=>`
      <div class="day-column"><div class="day-column-head">${day}</div>${blocks.map(block=>`<div class="schedule-block ${block[2]}"><strong>${block[0]}</strong><span>${block[1]}</span></div>`).join("")}</div>`).join("")}</div>`;
}

function renderTests() {
  const results = [...state.testResults].sort((a,b)=>String(b.testDate).localeCompare(String(a.testDate)));
  view.innerHTML = `
    <div class="view-header"><div><h1>Test tracker</h1><p>Marks, percentages and progress over time</p></div><button class="primary-button" data-action="add-test">+ Add result</button></div>
    <div class="grid grid-2">
      <div class="panel"><div class="panel-head"><h2>Recent results</h2><span>${results.length} tests</span></div><div class="table-wrap">
        ${results.length?`<table><thead><tr><th>Test</th><th>Subject</th><th>Date</th><th>Score</th><th></th></tr></thead><tbody>${results.map(testRow).join("")}</tbody></table>`:`<div class="empty">No test results recorded.</div>`}
      </div></div>
      <div class="panel"><div class="panel-head"><h2>Performance</h2><span>Highest score</span></div>${renderTestSummary(results)}</div>
    </div>`;
}
function testRow(test) {
  return `<tr><td>${escapeHtml(test.testName)}</td><td><span class="tag tag-${test.subject}">${test.subject}</span></td><td>${test.testDate}</td><td><span class="score">${test.percentage}%</span><br><small>${test.marksObtained}/${test.totalMarks}</small></td><td><button class="mini-button" data-delete-test="${test.id}" title="Delete">×</button></td></tr>`;
}
function renderTestSummary(results) {
  if (!results.length) return `<div class="empty">Add a test to build your performance chart.</div>`;
  return ["Maths","Physics","ICT"].map(subject=>{
    const items=results.filter(r=>r.subject===subject);
    const avg=items.length?Math.round(items.reduce((n,r)=>n+r.percentage,0)/items.length):0;
    return `<div class="subject-row"><span><i class="subject-dot ${SUBJECTS[subject].className}"></i>${subject}</span><div class="progress-track"><div class="progress-fill" style="width:${avg}%"></div></div><b>${avg}%</b></div>`;
  }).join("");
}

function renderMistakes() {
  view.innerHTML = `
    <div class="view-header"><div><h1>Mistake notebook</h1><p>Capture errors and turn them into revision gains</p></div><button class="primary-button" data-action="add-mistake">+ Add mistake</button></div>
    <div class="grid grid-2">${state.mistakes.length?state.mistakes.map(mistakeCard).join(""):`<div class="panel span-2"><div class="empty">No mistakes recorded.</div></div>`}</div>`;
}
function mistakeCard(mistake) {
  return `<div class="mistake-card ${mistake.resolved?"resolved":""}">
    <span class="tag tag-${mistake.subject}">${mistake.subject}</span>
    <h3>${escapeHtml(mistake.topic)}</h3>
    <p><b>Question:</b> ${escapeHtml(mistake.question)}</p>
    ${mistake.incorrectAnswer?`<p><b>Incorrect:</b> ${escapeHtml(mistake.incorrectAnswer)}</p>`:""}
    <p><b>Correct method:</b> ${escapeHtml(mistake.correctMethod)}</p>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"><span class="${mistake.resolved?"status-resolved":"status-open"}">${mistake.resolved?"Resolved":"Needs review"}</span><div><button class="mini-button" data-resolve-mistake="${mistake.id}" title="Toggle resolved">${mistake.resolved?"↶":"✓"}</button><button class="mini-button" data-delete-mistake="${mistake.id}" title="Delete">×</button></div></div>
  </div>`;
}

function renderNotes() {
  const keys=["Daily","Maths","Physics","ICT"];
  const active = state.activeNoteTab || "Daily";
  const noteKey = active === "Daily" ? state.selectedDate : active;
  const content = state.notes[noteKey]?.content || state.notes[noteKey] || "";
  view.innerHTML = `
    <div class="view-header"><div><h1>Study notes</h1><p>Subject knowledge and daily reflections</p></div></div>
    <div class="panel">
      <div class="note-tabs">${keys.map(key=>`<button class="note-tab ${key===active?"active":""}" data-note-tab="${key}">${key}</button>`).join("")}</div>
      <textarea class="notes-area" id="subjectNote" placeholder="Write your ${active === "Daily"?"daily study":"subject"} notes...">${escapeHtml(content)}</textarea>
      <div style="display:flex;justify-content:flex-end;margin-top:10px"><span id="subjectNoteStatus" class="save-state"></span></div>
    </div>`;
  let timeout;
  $("#subjectNote").addEventListener("input",event=>{
    $("#subjectNoteStatus").textContent="Saving...";
    clearTimeout(timeout);
    timeout=setTimeout(()=>saveSubjectNote(noteKey,event.target.value),500);
  });
}
async function saveSubjectNote(key,content) {
  state.notes[key]={content,updatedAt:new Date().toISOString()};
  saveLocal();
  if (state.user) {
    try {
      await setDoc(doc(db,"users",state.user.uid,"dailyNotes",key),{date:key,content,updatedAt:serverTimestamp()});
      $("#subjectNoteStatus").textContent="Saved";
    } catch(error) { $("#subjectNoteStatus").textContent="Failed"; toast(error.message); }
  } else $("#subjectNoteStatus").textContent="Saved locally";
}

function renderSettings() {
  const user=state.user;
  view.innerHTML = `
    <div class="view-header"><div><h1>Settings</h1><p>Account, priorities and data</p></div></div>
    <div class="grid grid-2">
      <div class="panel"><div class="panel-head"><h2>Google account</h2></div>
        ${user?`<div class="settings-profile">${user.photoURL?`<img src="${escapeHtml(user.photoURL)}" alt="">`:""}<div><strong>${escapeHtml(user.displayName||"A/L Student")}</strong><span>${escapeHtml(user.email)}</span></div></div><button class="secondary-button" data-action="signout" style="margin-top:16px">Sign out</button>`:`<p style="color:var(--muted);font-size:12px">Sign in to synchronise your planner across devices.</p><button class="primary-button" data-action="signin">Sign in with Google</button>`}
      </div>
      <div class="panel"><div class="panel-head"><h2>Subject priorities</h2></div>
        ${["Maths","Physics","ICT"].map((subject,i)=>`<div class="subject-row"><span>${subject}</span><input type="range" min="1" max="3" value="${state.settings.subjectPriorities?.[subject]||i+1}" data-priority="${subject}"><b>${state.settings.subjectPriorities?.[subject]||i+1}</b></div>`).join("")}
      </div>
      <div class="panel"><div class="panel-head"><h2>Study preferences</h2></div>
        <label style="display:flex;gap:8px;color:var(--muted);font-size:12px"><input type="checkbox" ${state.settings.preferences?.focusBreaks?"checked":""} data-preference="focusBreaks"> Include breaks in timetable</label>
      </div>
      <div class="panel"><div class="panel-head"><h2>Data</h2></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="secondary-button" data-action="export">Export study data</button><button class="secondary-button" data-action="edit-timetable">Edit timetable</button></div>
      </div>
    </div>`;
  document.querySelectorAll("[data-priority]").forEach(input=>{
    input.addEventListener("input",async()=>{
      const subject=input.dataset.priority;
      state.settings.subjectPriorities[subject]=Number(input.value);
      input.nextElementSibling.textContent=input.value;
      saveLocal();
      if (state.user) await saveSettings();
    });
  });
  document.querySelector("[data-preference]")?.addEventListener("change",async event=>{
    state.settings.preferences.focusBreaks=event.target.checked;
    saveLocal();
    if (state.user) await saveSettings();
  });
}
async function saveSettings() {
  setSaveState("Saving...","");
  try {
    await setDoc(doc(db,"users",state.user.uid,"settings","main"),{subjectPriorities:state.settings.subjectPriorities,timetable:state.settings.timetable,preferences:state.settings.preferences,updatedAt:serverTimestamp()},{merge:true});
    setSaveState("Cloud saved","saved");
  } catch(error) { setSaveState("Save failed","failed"); toast(error.message); }
}

function openModal(content) {
  $("#modal").innerHTML=content;
  $("#modalBackdrop").hidden=false;
}
function closeModal() { $("#modalBackdrop").hidden=true; $("#modal").innerHTML=""; }

function taskModal(task=null) {
  const date=task?.date || state.selectedDate;
  openModal(`
    <div class="panel-head"><h2>${task?"Edit task":"Add custom task"}</h2><button class="mini-button" data-close-modal>×</button></div>
    <form id="taskForm"><div class="form-grid">
      <div class="field full"><label>Task</label><input name="title" required value="${escapeHtml(task?.title||"")}"></div>
      <div class="field"><label>Subject</label><select name="subject">${["Maths","Physics","ICT"].map(s=>`<option ${task?.subject===s?"selected":""}>${s}</option>`).join("")}</select></div>
      <div class="field"><label>Date</label><input name="date" type="date" min="2026-12-01" max="2026-12-31" value="${date}" required></div>
    </div><div class="modal-actions"><button type="button" class="secondary-button" data-close-modal>Cancel</button><button class="primary-button">${task?"Save changes":"Add task"}</button></div></form>`);
  $("#taskForm").onsubmit=async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(event.currentTarget));
    if (task) Object.assign(task,data);
    else {
      task={id:`custom-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,title:data.title,subject:data.subject,date:data.date,completed:false,custom:true,createdAt:new Date().toISOString()};
      state.customTasks.push(task);
    }
    saveLocal();
    if (state.user) {
      setSaveState("Saving...","");
      try { await setDoc(doc(db,"users",state.user.uid,"customTasks",task.id),{...task,createdAt:serverTimestamp()},{merge:true}); setSaveState("Cloud saved","saved"); }
      catch(error) { setSaveState("Save failed","failed"); toast(error.message); }
    }
    state.selectedDate=data.date;
    closeModal(); render();
  };
}

function scheduleTimeMinutes(value) {
  const match=String(value).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return null;
  let hour=Number(match[1]);
  const minute=Number(match[2]);
  const meridiem=match[3]?.toUpperCase();
  if (minute>59 || hour>23 || (!meridiem && hour>23)) return null;
  if (meridiem) {
    if (hour<1 || hour>12) return null;
    hour=hour%12+(meridiem==="PM"?12:0);
  }
  return hour*60+minute;
}

function getAllocatedStudyBlocks(task) {
  const weekday=parseDate(task.date).toLocaleDateString("en-US",{weekday:"long"});
  const schedule=state.settings.timetable || timetable;
  const activities=schedule[weekday] || [];
  const subjectPattern={Maths:/combined mathematics|maths/i,Physics:/physics/i,ICT:/ict/i}[task.subject];
  if (!subjectPattern) return [];
  return activities.map((block,index)=>{
    const [range,activity,category]=block;
    if (category!=="study" || !subjectPattern.test(activity)) return null;
    const times=String(range).split(/\s*-\s*/);
    if (times.length!==2) return null;
    const start=scheduleTimeMinutes(times[0]);
    const end=scheduleTimeMinutes(times[1]);
    if (start===null || end===null) return null;
    const durationMinutes=(end>start?end:end+24*60)-start;
    return durationMinutes>0?{index,range,activity,durationMinutes}:null;
  }).filter(Boolean);
}

function durationLabel(minutes) {
  const hours=Math.floor(minutes/60);
  const remainder=minutes%60;
  if (!hours) return `${minutes} min`;
  return remainder?`${hours} hr ${remainder} min`:`${hours} hr`;
}

function startTaskModal(task) {
  if (state.activeTimer) {
    toast("End the current focus session before starting another task.");
    return;
  }
  const allocations=getAllocatedStudyBlocks(task);
  if (!allocations.length) {
    toast("There is no independent-study block for this subject on that day. Edit the timetable to add one.");
    return;
  }
  const now=new Date();
  const currentMinutes=now.getHours()*60+now.getMinutes();
  let selectedIndex=0;
  if (task.date===dateKey(now)) {
    const currentBlock=allocations.findIndex(block=>{
      const [startTime,endTime]=block.range.split(/\s*-\s*/);
      const start=scheduleTimeMinutes(startTime);
      const end=scheduleTimeMinutes(endTime);
      return currentMinutes>=start && currentMinutes<end;
    });
    const upcomingBlock=allocations.findIndex(block=>scheduleTimeMinutes(block.range.split(/\s*-\s*/)[0])>currentMinutes);
    if (currentBlock>=0) selectedIndex=currentBlock;
    else if (upcomingBlock>=0) selectedIndex=upcomingBlock;
  }
  openModal(`
    <div class="panel-head"><h2>Start focus session</h2><button class="mini-button" data-close-modal>×</button></div>
    <p style="font-size:12px;line-height:1.55">${escapeHtml(task.title)}</p>
    <p style="color:var(--muted);font-size:11px">Session length comes from this subject's allocated timetable block. It cannot be changed here. The countdown keeps running when you leave this page.</p>
    <form id="focusForm">
      <div class="field"><label>Allocated study block</label><select name="allocation">${allocations.map((block,index)=>`<option value="${index}" ${index===selectedIndex?"selected":""}>${escapeHtml(block.range)} · ${escapeHtml(block.activity)} · ${durationLabel(block.durationMinutes)}</option>`).join("")}</select></div>
      <div class="modal-actions"><button type="button" class="secondary-button" data-close-modal>Cancel</button><button class="primary-button">Start task</button></div>
    </form>`);
  $("#focusForm").onsubmit=async event=>{
    event.preventDefault();
    const selected=allocations[Number(new FormData(event.currentTarget).get("allocation"))];
    if (!selected) return toast("Select an available timetable block.");
    await startFocusSession({...task,allocationRange:selected.range,allocationActivity:selected.activity},selected.durationMinutes);
  };
}

function testModal() {
  openModal(`<div class="panel-head"><h2>Add test result</h2><button class="mini-button" data-close-modal>×</button></div>
    <form id="testForm"><div class="form-grid">
      <div class="field"><label>Subject</label><select name="subject">${["Maths","Physics","ICT"].map(s=>`<option>${s}</option>`).join("")}</select></div>
      <div class="field"><label>Date</label><input name="testDate" type="date" value="${state.selectedDate}" required></div>
      <div class="field full"><label>Test name</label><input name="testName" required placeholder="e.g. Algebra weekly test"></div>
      <div class="field"><label>Marks obtained</label><input name="marksObtained" type="number" min="0" step="0.01" required></div>
      <div class="field"><label>Total marks</label><input name="totalMarks" type="number" min="1" step="0.01" required></div>
    </div><div class="modal-actions"><button type="button" class="secondary-button" data-close-modal>Cancel</button><button class="primary-button">Save result</button></div></form>`);
  $("#testForm").onsubmit=async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(event.currentTarget));
    const obtained=Number(data.marksObtained), total=Number(data.totalMarks);
    if (obtained<0||total<=0||obtained>total) return toast("Enter a valid score.");
    const test={id:`test-${Date.now()}`,subject:data.subject,testName:data.testName,testDate:data.testDate,marksObtained:obtained,totalMarks:total,percentage:Math.round(obtained/total*100),createdAt:new Date().toISOString()};
    state.testResults.push(test); saveLocal();
    if (state.user) { try { await setDoc(doc(db,"users",state.user.uid,"testResults",test.id),{...test,createdAt:serverTimestamp()}); setSaveState("Cloud saved","saved"); } catch(error){toast(error.message);} }
    closeModal(); render();
  };
}
function mistakeModal() {
  openModal(`<div class="panel-head"><h2>Add mistake</h2><button class="mini-button" data-close-modal>×</button></div>
    <form id="mistakeForm"><div class="form-grid">
      <div class="field"><label>Subject</label><select name="subject">${["Maths","Physics","ICT"].map(s=>`<option>${s}</option>`).join("")}</select></div>
      <div class="field"><label>Topic</label><input name="topic" required></div>
      <div class="field full"><label>Question</label><textarea name="question" required></textarea></div>
      <div class="field full"><label>Incorrect answer</label><textarea name="incorrectAnswer"></textarea></div>
      <div class="field full"><label>Correct method</label><textarea name="correctMethod" required></textarea></div>
    </div><div class="modal-actions"><button type="button" class="secondary-button" data-close-modal>Cancel</button><button class="primary-button">Save mistake</button></div></form>`);
  $("#mistakeForm").onsubmit=async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(event.currentTarget));
    const mistake={id:`mistake-${Date.now()}`,...data,resolved:false,createdAt:new Date().toISOString()};
    state.mistakes.unshift(mistake); saveLocal();
    if (state.user) { try { await setDoc(doc(db,"users",state.user.uid,"mistakes",mistake.id),{...mistake,createdAt:serverTimestamp()}); setSaveState("Cloud saved","saved"); } catch(error){toast(error.message);} }
    closeModal(); render();
  };
}

function timetableModal() {
  openModal(`<div class="panel-head"><h2>Edit weekly timetable</h2><button class="mini-button" data-close-modal>×</button></div>
    <form id="timetableForm">
      <div class="field full">
        <label>Timetable JSON</label>
        <textarea name="timetable" required style="min-height:330px"></textarea>
      </div>
      <p style="color:var(--muted);font-size:11px;line-height:1.5">Keep fixed tuition blocks unless you intentionally need to change them. Use [time, activity, category] rows and categories: study, tuition, break, meal, rest or travel.</p>
      <div class="modal-actions"><button type="button" class="secondary-button" data-close-modal>Cancel</button><button class="primary-button">Save timetable</button></div>
    </form>`);
  $("#timetableForm [name='timetable']").value=JSON.stringify(state.settings.timetable || timetable,null,2);
  $("#timetableForm").onsubmit=async event=>{
    event.preventDefault();
    try {
      const next=JSON.parse(new FormData(event.currentTarget).get("timetable"));
      if (!next.Monday || !next.Sunday) throw new Error("The timetable must include Monday through Sunday.");
      state.settings.timetable=next;
      saveLocal();
      if (state.user) await saveSettings();
      closeModal();
      render();
      toast("Timetable saved.");
    } catch(error) {
      toast(`Invalid timetable: ${error.message}`);
    }
  };
}

async function deleteCustomTask(id) {
  const task=state.customTasks.find(t=>t.id===id);
  if (!task) return;
  state.customTasks=state.customTasks.filter(t=>t.id!==id); saveLocal();
  if (state.user) { try { await deleteDoc(doc(db,"users",state.user.uid,"customTasks",id)); } catch(error){toast(error.message);} }
  render();
}
async function deleteRecord(collectionName,id,field) {
  state[field]=state[field].filter(item=>item.id!==id); saveLocal();
  if (state.user) { try { await deleteDoc(doc(db,"users",state.user.uid,collectionName,id)); } catch(error){toast(error.message);} }
  render();
}

async function toggleMistake(id) {
  const mistake=state.mistakes.find(m=>m.id===id);
  if (!mistake) return;
  mistake.resolved=!mistake.resolved; saveLocal();
  if (state.user) { try { await setDoc(doc(db,"users",state.user.uid,"mistakes",id),mistake,{merge:true}); } catch(error){toast(error.message);} }
  render();
}

async function signIn() {
  try {
    await setPersistence(auth,browserLocalPersistence);
    await signInWithPopup(auth,new GoogleAuthProvider());
  } catch(error) {
    toast(`Google sign-in failed: ${error.message}`);
  }
}
async function signOutUser() {
  try { await signOut(auth); toast("Signed out. Your saved data remains in your account."); }
  catch(error){toast(error.message);}
}

function exportData() {
  const payload={project:"A/L STUDY OS",exportedAt:new Date().toISOString(),progress:state.progress,customTasks:state.customTasks,testResults:state.testResults,mistakes:state.mistakes,notes:state.notes,settings:state.settings};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url; link.download=`al-study-os-${dateKey(today)}.json`; link.click(); URL.revokeObjectURL(url);
}

function setupFirestoreListeners() {
  state.unsubscribers.forEach(unsubscribe=>unsubscribe());
  state.unsubscribers=[];
  if (!state.user) return;
  const uid=state.user.uid;
  const listen=(name,callback) => state.unsubscribers.push(onSnapshot(collection(db,"users",uid,name),snapshot=>{
    const items=[]; snapshot.forEach(docSnap=>items.push({id:docSnap.id,...docSnap.data()})); callback(items);
  },error=>{setSaveState("Sync failed","failed");toast(`Sync error: ${error.message}`);}));
  listen("customTasks",items=>{state.customTasks=items;saveLocal();render();});
  listen("testResults",items=>{state.testResults=items;saveLocal();render();});
  listen("mistakes",items=>{state.mistakes=items;saveLocal();render();});
  state.unsubscribers.push(onSnapshot(collection(db,"users",uid,"dailyProgress"),snapshot=>{
    snapshot.forEach(docSnap=>state.progress[docSnap.id]={date:docSnap.id,completedTaskIds:docSnap.data().completedTaskIds||[]});
    saveLocal();render();
  },error=>toast(`Progress sync error: ${error.message}`)));
  state.unsubscribers.push(onSnapshot(collection(db,"users",uid,"dailyNotes"),snapshot=>{
    snapshot.forEach(docSnap=>state.notes[docSnap.id]={content:docSnap.data().content||"",updatedAt:docSnap.data().updatedAt});
    saveLocal();render();
  },error=>toast(`Notes sync error: ${error.message}`)));
  state.unsubscribers.push(onSnapshot(doc(db,"users",uid,"settings","main"),snapshot=>{
    if (snapshot.exists()) { state.settings={...state.settings,...snapshot.data()};saveLocal();render(); }
  },error=>toast(`Settings sync error: ${error.message}`)));
  state.unsubscribers.push(onSnapshot(doc(db,"users",uid,"settings","activeTimer"),snapshot=>{
    if (snapshot.exists()) {
      state.activeTimer=snapshot.data().session || null;
    } else if (state.activeTimer && (!state.activeTimer.userId || state.activeTimer.userId===uid)) {
      state.activeTimer.userId=uid;
      persistActiveTimer();
      return;
    }
    saveLocal();
    render();
  },error=>{setSaveState("Sync failed","failed");toast(`Focus timer sync error: ${error.message}`);}));
}

document.addEventListener("click",async event=>{
  const nav=event.target.closest("[data-view]");
  if (nav) { state.currentView=nav.dataset.view; $("#sidebar").classList.remove("open"); render(); }
  const viewLink=event.target.closest("[data-view-link]");
  if (viewLink) { state.currentView=viewLink.dataset.viewLink; render(); }
  const taskToggle=event.target.closest("[data-task-toggle]");
  if (taskToggle) {
    const task={id:taskToggle.dataset.taskToggle,date:taskToggle.dataset.taskDate};
    await toggleTask(task);
  }
  if (event.target.closest("[data-action='open-task']")) taskModal();
  if (event.target.closest("[data-action='add-test']")) testModal();
  if (event.target.closest("[data-action='add-mistake']")) mistakeModal();
  if (event.target.closest("[data-action='signin']")) await signIn();
  if (event.target.closest("[data-action='signout']")) await signOutUser();
  if (event.target.closest("[data-action='export']")) exportData();
  if (event.target.closest("[data-action='edit-timetable']")) timetableModal();
  if (event.target.closest("[data-close-modal]")) closeModal();
  const startTask=event.target.closest("[data-start-task]");
  if (startTask) startTaskModal({
    id:startTask.dataset.taskId,
    date:startTask.dataset.taskDate,
    subject:startTask.dataset.taskSubject,
    title:startTask.dataset.taskTitle
  });
  if (event.target.closest("[data-timer-resume]")) await resumeFocusSession();

  const dateButton=event.target.closest("[data-date]");
  if (dateButton) { state.selectedDate=dateButton.dataset.date; render(); }
  if (event.target.closest("[data-calendar-prev]")) { state.calendarMonth=new Date(state.calendarMonth.getFullYear(),state.calendarMonth.getMonth()-1,1); render(); }
  if (event.target.closest("[data-calendar-next]")) { state.calendarMonth=new Date(state.calendarMonth.getFullYear(),state.calendarMonth.getMonth()+1,1); render(); }

  const editTask=event.target.closest("[data-edit-task]");
  if (editTask) taskModal(state.customTasks.find(t=>t.id===editTask.dataset.editTask));
  const deleteTask=event.target.closest("[data-delete-task]");
  if (deleteTask) await deleteCustomTask(deleteTask.dataset.deleteTask);
  const deleteTest=event.target.closest("[data-delete-test]");
  if (deleteTest) await deleteRecord("testResults",deleteTest.dataset.deleteTest,"testResults");
  const deleteMistake=event.target.closest("[data-delete-mistake]");
  if (deleteMistake) await deleteRecord("mistakes",deleteMistake.dataset.deleteMistake,"mistakes");
  const resolveMistake=event.target.closest("[data-resolve-mistake]");
  if (resolveMistake) await toggleMistake(resolveMistake.dataset.resolveMistake);
  const noteTab=event.target.closest("[data-note-tab]");
  if (noteTab) { state.activeNoteTab=noteTab.dataset.noteTab; render(); }
});

$("#menuButton").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#modalBackdrop").addEventListener("click",event=>{if(event.target===event.currentTarget)closeModal();});
$("#profileButton").addEventListener("click",()=>{state.currentView="settings";render();});
$("#timerToggle").addEventListener("click",async()=> {
  if (state.activeTimer?.paused) await resumeFocusSession();
  else await pauseFocusSession();
});
$("#timerStop").addEventListener("click",()=>endFocusSession());

loadLocal();
setPersistence(auth,browserLocalPersistence).catch(()=>{});
onAuthStateChanged(auth,user=>{
  if (user && state.activeTimer?.userId && state.activeTimer.userId!==user.uid) {
    state.activeTimer=null;
    saveLocal();
  }
  state.user=user;
  const profile=$("#profileButton");
  profile.textContent=user?(user.displayName?.[0]||"A").toUpperCase(): "A";
  if (user) {
    setSaveState("Connecting...", "");
    setupFirestoreListeners();
  } else setSaveState("Local mode","");
  render();
});

setInterval(()=>{
  if (!state.activeTimer || state.activeTimer.paused) return;
  if (timerRemainingMs() <= 0) endFocusSession(true);
  else renderTimerBadge();
},1000);
