/* ============================================================
   Ether · Four-Quadrant Checklist
   Vanilla JS, no build step, localStorage persistence.
   ============================================================ */

(() => {
  "use strict";

  const STORAGE_KEY = "ether.checklist.v1";

  /* ---------- Domain ---------- */

  // Effort levels drive the colour code.
  const EFFORT = {
    intense:   { key: "intense",   label: "Intense",     note: "deep, uninterrupted focus", color: "#7c5cff", weight: 4 },
    hard:      { key: "hard",      label: "Hard work",   note: "sustained effort",          color: "#ff5d73", weight: 3 },
    attention: { key: "attention", label: "Attention",   note: "needs care, not stamina",   color: "#f7b731", weight: 2 },
    light:     { key: "light",     label: "Light",       note: "fragmented time is fine",   color: "#34c9a0", weight: 1 },
  };
  const EFFORT_ORDER = ["intense", "hard", "attention", "light"];

  // The four quadrants of the Eisenhower matrix.
  const QUADRANTS = [
    {
      key: "do",
      urgent: true, important: true,
      title: "Do first",
      subtitle: "Urgent · Important",
      empty: "Nothing on fire. Breathe.",
    },
    {
      key: "schedule",
      urgent: false, important: true,
      title: "Schedule",
      subtitle: "Not urgent · Important",
      empty: "The long game lives here.",
    },
    {
      key: "delegate",
      urgent: true, important: false,
      title: "Delegate",
      subtitle: "Urgent · Not important",
      empty: "Can someone else hold this?",
    },
    {
      key: "drop",
      urgent: false, important: false,
      title: "Let go",
      subtitle: "Not urgent · Not important",
      empty: "Space for what matters.",
    },
  ];

  const quadrantFor = (urgent, important) =>
    QUADRANTS.find((q) => q.urgent === urgent && q.important === important).key;

  /* ---------- Sample data ---------- */

  // A believable "day in the life" spread across every quadrant and
  // every effort level, so the matrix can be seen doing its job.
  const SAMPLE_TASKS = [
    // Do first — urgent & important
    { text: "Ship the hotfix for the checkout timeout bug",        urgent: true,  important: true,  effort: "intense"   },
    { text: "Reply to the client asking for today's status",       urgent: true,  important: true,  effort: "light"     },
    { text: "Prepare the numbers for the 2pm board call",          urgent: true,  important: true,  effort: "hard"      },
    { text: "Sign the revised contract before the offer lapses",   urgent: true,  important: true,  effort: "attention" },

    // Schedule — important, not urgent
    { text: "Draft the Q3 platform roadmap",                       urgent: false, important: true,  effort: "intense"   },
    { text: "Rewrite the onboarding docs",                         urgent: false, important: true,  effort: "hard"      },
    { text: "Book the team offsite venue",                         urgent: false, important: true,  effort: "light"     },
    { text: "Review the security questionnaire policy",            urgent: false, important: true,  effort: "attention" },

    // Delegate — urgent, not important
    { text: "Approve this week's expense reports",                 urgent: true,  important: false, effort: "attention" },
    { text: "Forward the vendor security form to legal",           urgent: true,  important: false, effort: "light"     },
    { text: "Chase the missing invoice from the design agency",    urgent: true,  important: false, effort: "light"     },

    // Let go — neither
    { text: "Reorganise the shared drive folders",                 urgent: false, important: false, effort: "attention" },
    { text: "Catch up on the release-notes thread",                urgent: false, important: false, effort: "light"     },
    { text: "Try the new analytics tool everyone mentioned",       urgent: false, important: false, effort: "light"     },
  ];

  const sampleTasks = () =>
    SAMPLE_TASKS.map((t, i) => ({
      id: "sample-" + i,
      text: t.text,
      urgent: t.urgent,
      important: t.important,
      effort: t.effort,
      done: i === 2 || i === 6, // a couple already ticked off
      createdAt: 1000 + i,
    }));

  /* ---------- State ---------- */

  let tasks = [];
  let draft = { urgent: false, important: false, effort: "light" };

  const uid = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return false; // never used before
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) tasks = parsed.filter(isValidTask);
      return true;
    } catch (err) {
      console.warn("Could not read saved tasks:", err);
      return false;
    }
  }

  const isValidTask = (t) =>
    t && typeof t.text === "string" && EFFORT[t.effort] !== undefined;

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.warn("Could not save tasks:", err);
    }
  }

  /* ---------- DOM refs ---------- */

  const el = {
    today: document.getElementById("today"),
    input: document.getElementById("taskInput"),
    addBtn: document.getElementById("addBtn"),
    effortPicker: document.getElementById("effortPicker"),
    matrix: document.getElementById("matrix"),
    legend: document.getElementById("legend"),
    ring: document.getElementById("ring"),
    pct: document.getElementById("progressPct"),
    progressLabel: document.getElementById("progressLabel"),
    loadSample: document.getElementById("loadSample"),
    clearDone: document.getElementById("clearDone"),
    resetAll: document.getElementById("resetAll"),
    toast: document.getElementById("toast"),
    dropHint: document.getElementById("dropHint"),
  };

  const RING_LENGTH = 2 * Math.PI * 18;

  /* ---------- Rendering ---------- */

  const escapeHtml = (str) =>
    str.replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );

  function renderEffortPicker() {
    el.effortPicker.innerHTML = EFFORT_ORDER.map((key) => {
      const e = EFFORT[key];
      return `<button type="button" class="effort-chip${draft.effort === key ? " on" : ""}"
        data-effort="${key}" style="--c:${e.color}" title="${e.note}"
        aria-pressed="${draft.effort === key}">
        <span class="dot"></span>${e.label}
      </button>`;
    }).join("");
  }

  function renderLegend() {
    el.legend.innerHTML = EFFORT_ORDER.map((key) => {
      const e = EFFORT[key];
      return `<span class="legend-item" style="--c:${e.color}">
        <span class="swatch"></span>${e.label} <em>— ${e.note}</em>
      </span>`;
    }).join("");
  }

  function sortTasks(a, b) {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const wa = EFFORT[a.effort].weight;
    const wb = EFFORT[b.effort].weight;
    if (wa !== wb) return wb - wa;              // heavier effort surfaces first
    return (a.createdAt || 0) - (b.createdAt || 0);
  }

  function taskMarkup(task) {
    const e = EFFORT[task.effort];
    return `<li class="task${task.done ? " done" : ""}" data-id="${task.id}"
      draggable="true" style="--c:${e.color}">
      <button class="check" type="button" aria-label="${task.done ? "Mark as not done" : "Mark as done"}" aria-pressed="${task.done}">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5"/></svg>
      </button>
      <div class="task-body">
        <span class="task-text">${escapeHtml(task.text)}</span>
        <span class="task-meta">
          <span class="tag"><span class="dot"></span>${e.label}</span>
        </span>
      </div>
      <button class="delete" type="button" aria-label="Delete task">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>
      </button>
    </li>`;
  }

  function renderMatrix() {
    el.matrix.innerHTML = QUADRANTS.map((q) => {
      const items = tasks.filter((t) => t.urgent === q.urgent && t.important === q.important);
      const open = items.filter((t) => !t.done).length;
      const body = items.length
        ? `<ul class="task-list">${items.slice().sort(sortTasks).map(taskMarkup).join("")}</ul>`
        : `<div class="empty">${q.empty}</div>`;

      return `<section class="quadrant" data-key="${q.key}"
          data-urgent="${q.urgent}" data-important="${q.important}"
          aria-label="${q.title}">
        <header class="quadrant-head">
          <div class="quadrant-title">
            <h2>${q.title}</h2>
            <p>${q.subtitle}</p>
          </div>
          <span class="count" title="${open} open of ${items.length}">${open}</span>
        </header>
        ${body}
      </section>`;
    }).join("");
  }

  function renderProgress() {
    const total = tasks.length;
    const done = tasks.filter((t) => t.done).length;
    const ratio = total ? done / total : 0;

    el.ring.style.strokeDasharray = String(RING_LENGTH);
    el.ring.style.strokeDashoffset = String(RING_LENGTH * (1 - ratio));
    el.ring.style.stroke = ratio === 1 ? EFFORT.light.color : EFFORT.intense.color;
    el.pct.textContent = `${Math.round(ratio * 100)}%`;
    el.progressLabel.textContent = total === 0
      ? "nothing yet"
      : done === total
        ? "all clear"
        : `${done} of ${total} done`;
  }

  function render() {
    renderMatrix();
    renderProgress();
  }

  /* ---------- Actions ---------- */

  function addTask() {
    const text = el.input.value.trim();
    if (!text) {
      el.input.focus();
      return;
    }
    tasks.push({
      id: uid(),
      text,
      urgent: draft.urgent,
      important: draft.important,
      effort: draft.effort,
      done: false,
      createdAt: Date.now(),
    });
    el.input.value = "";
    el.input.focus();
    save();
    render();
    const q = QUADRANTS.find((x) => x.key === quadrantFor(draft.urgent, draft.important));
    toast(`Added to “${q.title}”`);
  }

  function toggleDone(id) {
    const t = tasks.find((x) => x.id === id);
    if (!t) return;
    t.done = !t.done;
    save();
    render();
  }

  function removeTask(id) {
    const t = tasks.find((x) => x.id === id);
    tasks = tasks.filter((x) => x.id !== id);
    save();
    render();
    if (t) toast("Task removed");
  }

  function moveTask(id, urgent, important) {
    const t = tasks.find((x) => x.id === id);
    if (!t) return;
    if (t.urgent === urgent && t.important === important) return;
    t.urgent = urgent;
    t.important = important;
    save();
    render();
    const q = QUADRANTS.find((x) => x.urgent === urgent && x.important === important);
    toast(`Moved to “${q.title}”`);
  }

  /* ---------- Toast ---------- */

  let toastTimer = null;
  function toast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), 1900);
  }

  /* ---------- Events ---------- */

  // Composer toggles (urgency / importance)
  document.querySelectorAll(".toggle").forEach((group) => {
    group.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button");
      if (!btn) return;
      group.querySelectorAll("button").forEach((b) => b.classList.remove("on"));
      btn.classList.add("on");
      draft[group.dataset.group] = btn.dataset.value === "true";
    });
  });

  // Effort picker
  el.effortPicker.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".effort-chip");
    if (!btn) return;
    draft.effort = btn.dataset.effort;
    renderEffortPicker();
  });

  el.addBtn.addEventListener("click", addTask);
  el.input.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") addTask();
  });

  // Matrix delegation: check, delete
  el.matrix.addEventListener("click", (ev) => {
    const card = ev.target.closest(".task");
    if (!card) return;
    const id = card.dataset.id;
    if (ev.target.closest(".check")) toggleDone(id);
    else if (ev.target.closest(".delete")) removeTask(id);
  });

  // Drag & drop between quadrants
  let draggingId = null;

  el.matrix.addEventListener("dragstart", (ev) => {
    const card = ev.target.closest(".task");
    if (!card) return;
    draggingId = card.dataset.id;
    card.classList.add("dragging");
    ev.dataTransfer.effectAllowed = "move";
    ev.dataTransfer.setData("text/plain", draggingId);
  });

  el.matrix.addEventListener("dragend", (ev) => {
    const card = ev.target.closest(".task");
    if (card) card.classList.remove("dragging");
    draggingId = null;
    el.matrix.querySelectorAll(".drag-over").forEach((n) => n.classList.remove("drag-over"));
  });

  el.matrix.addEventListener("dragover", (ev) => {
    const zone = ev.target.closest(".quadrant");
    if (!zone || !draggingId) return;
    ev.preventDefault();
    ev.dataTransfer.dropEffect = "move";
    el.matrix.querySelectorAll(".drag-over").forEach((n) => {
      if (n !== zone) n.classList.remove("drag-over");
    });
    zone.classList.add("drag-over");
  });

  el.matrix.addEventListener("dragleave", (ev) => {
    const zone = ev.target.closest(".quadrant");
    if (zone && !zone.contains(ev.relatedTarget)) zone.classList.remove("drag-over");
  });

  el.matrix.addEventListener("drop", (ev) => {
    const zone = ev.target.closest(".quadrant");
    if (!zone) return;
    ev.preventDefault();
    const id = draggingId || ev.dataTransfer.getData("text/plain");
    zone.classList.remove("drag-over");
    moveTask(id, zone.dataset.urgent === "true", zone.dataset.important === "true");
  });

  // Footer actions
  el.loadSample.addEventListener("click", () => {
    if (tasks.length && !confirm("Replace your current list with the sample tasks?")) return;
    tasks = sampleTasks();
    save();
    render();
    toast(`Loaded ${tasks.length} sample tasks`);
  });

  el.clearDone.addEventListener("click", () => {
    const before = tasks.length;
    tasks = tasks.filter((t) => !t.done);
    const removed = before - tasks.length;
    if (!removed) return toast("Nothing completed yet");
    save();
    render();
    toast(`Cleared ${removed} completed task${removed === 1 ? "" : "s"}`);
  });

  el.resetAll.addEventListener("click", () => {
    if (!tasks.length) return toast("Already empty");
    if (!confirm("Remove every task and start fresh?")) return;
    tasks = [];
    save();
    render();
    toast("Fresh start");
  });

  /* ---------- Init ---------- */

  function init() {
    el.today.textContent = new Date().toLocaleDateString(undefined, {
      weekday: "long", month: "long", day: "numeric",
    });

    renderEffortPicker();
    renderLegend();

    // First visit (or a wiped store): start from the sample list so the
    // matrix isn't a blank page. Anything you've saved is left untouched.
    const hadSaved = load();
    let seeded = false;
    if (!hadSaved) {
      tasks = sampleTasks();
      seeded = true;
      save();
    }

    render();

    if (seeded) {
      setTimeout(() => toast("Loaded sample tasks — reset the day to clear them"), 700);
    }

    // Gentle nudge about drag & drop, then fade it away.
    setTimeout(() => el.dropHint.classList.add("show"), 1400);
    setTimeout(() => el.dropHint.classList.remove("show"), 8000);
  }

  init();
})();
