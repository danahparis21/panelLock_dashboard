/**
 * PaneLock - Barangay Solar Streetlight Panel Theft Deterrent
 * Dashboard engine: 3D site view, tamper alerts and maintenance-log matching
 * Scope (per Project Proposal): locked steel housing, SW-420 tamper/vibration sensor,
 * SIM800L SMS alert to the barangay maintenance office, and the maintenance-log procedure.
 */

// ==========================================
// 1. DATA STATE: 10 SOLAR STREETLIGHTS
// ==========================================
// status: 'ok' (secure) | 'alert' (unlogged access, SMS sent) | 'maint' (logged maintenance work)
const POLES = [
  { id: 1, code: "POLE-01", name: "Barangay Hall Gate Outpost", loc: "Km 103 + 200, Front of Cogunan Barangay Hall & Outpost", status: "ok", triggered: false },
  { id: 2, code: "POLE-02", name: "Rural Health Center", loc: "Km 103 + 320, Beside Barangay Health Station & Birthing Clinic", status: "maint", triggered: true },
  { id: 3, code: "POLE-03", name: "Purok 1 Junction", loc: "Km 103 + 440, Purok 1 Tricycle Terminal & Store Junction", status: "ok", triggered: false },
  { id: 4, code: "POLE-04", name: "Elementary School Curve", loc: "Km 103 + 580, Front of Cogunan Elementary School Fence", status: "ok", triggered: false },
  { id: 5, code: "POLE-05", name: "Daycare & Community Chapel", loc: "Km 103 + 700, Cogunan Chapel & Barangay Daycare Center", status: "ok", triggered: false },
  { id: 6, code: "POLE-06", name: "Irrigation Canal Bridge", loc: "Km 103 + 820, Cogunan River Irrigation Footbridge", status: "ok", triggered: false },
  { id: 7, code: "POLE-07", name: "Sitio Ilaya Crossroads", loc: "Km 103 + 950, Feeder Road entering Agricultural Sitio Ilaya", status: "ok", triggered: false },
  { id: 8, code: "POLE-08", name: "Covered Basketball Court", loc: "Km 104 + 080, Cogunan Multi-Purpose Covered Court", status: "ok", triggered: false },
  { id: 9, code: "POLE-09", name: "Sitio Ibaba Mango Grove", loc: "Km 104 + 200, Dark Road Stretch near Mango Plantation", status: "ok", triggered: false },
  { id: 10, code: "POLE-10", name: "Municipal Boundary Arch", loc: "Km 104 + 350, Nasugbu-Cogunan Barangay Boundary Arch", status: "ok", triggered: false }
];

// Maintenance log entries (pre-registered work)
let MAINTENANCE_ORDERS = [
  {
    id: "WO-2026-081",
    poleId: 2,
    poleCode: "POLE-02",
    technician: "Jared Jeffrey Abellera",
    task: "Solar Panel Cleaning",
    validUntil: "Today, 22:00 PHT",
    active: true,
    loggedAt: "18:30 PHT"
  }
];

// Alert queue: type 'alert' = unlogged access (SMS sent), 'logged' = access matched a log entry (no alarm)
let ALERT_QUEUE = [
  {
    id: "ALT-1001",
    poleId: 2,
    poleCode: "POLE-02",
    type: "logged",
    title: "Housing Access Matched Log",
    desc: "Sensor tripped while panel cleaning was logged. No alarm sent.",
    timestamp: "18:35 PHT",
    isAuthorized: true,
    smsSent: "No SMS (logged work)",
    status: "Logged"
  }
];

// Live activity feed (newest first)
let ACTIVITY_STREAM = [
  {
    id: 1,
    dotColor: "purple",
    title: "Unit 02: Sensor Trip Matched Log",
    desc: "Housing access matched the active log entry. No alarm sent.",
    time: "18:35 PHT"
  },
  {
    id: 2,
    dotColor: "purple",
    title: "Unit 02: Logged Work in Progress",
    desc: "Jared Jeffrey Abellera started solar panel cleaning.",
    time: "18:30 PHT"
  }
];

// App State
let selectedPoleId = 1;
let currentTab = "overview";
let sessionUser = {
  name: "Maintenance Staff",
  role: "Barangay Maintenance Office"
};

const $ = (id) => document.getElementById(id);
const hasActiveLog = (poleId) => MAINTENANCE_ORDERS.some(o => o.poleId === poleId && o.active);
const pillClassFor = (status) => status === 'alert' ? 'priority' : status;
const nowPHT = () => {
  const n = new Date();
  return `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')} PHT`;
};

// ==========================================
// 2. ACCESS (DEMO ENTRY)
// ==========================================
function handleLoginSubmit(e) {
  e.preventDefault();
  doLogin("Maintenance Staff", "Barangay Maintenance Office");
}

function toggleLoginPasscode(btn) {
  const input = $("loginPasscode");
  const icon = btn.querySelector("i");
  if (!input) return;
  if (input.type === "password") {
    input.type = "text";
    icon.className = "ph-bold ph-eye-slash";
  } else {
    input.type = "password";
    icon.className = "ph-bold ph-eye";
  }
}

function doLogin(name, roleTitle) {
  sessionUser.name = name;
  sessionUser.role = roleTitle;

  const uName = $("navUserName");
  if (uName) uName.textContent = name;
  const uRole = $("navUserRole");
  if (uRole) uRole.textContent = roleTitle;

  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const av1 = $("avatarInitials");
  const av2 = $("headerAvatarCircle");
  if (av1) av1.textContent = initials || "MS";
  if (av2) av2.textContent = initials || "MS";

  const overlay = $("loginOverlay");
  if (overlay) {
    overlay.classList.add("hidden");
    overlay.style.display = "none";
  }
  const shell = $("appShell");
  if (shell) shell.style.display = "flex";

  showToast("Welcome! Logged into the Cogunan PaneLock dashboard.", "success");

  initThreeJsScene();
  renderAll();
}

function logoutSession() {
  const overlay = $("loginOverlay");
  if (overlay) {
    overlay.classList.remove("hidden");
    overlay.style.display = "flex";
  }
  showToast("Logged out of PaneLock portal", "info");
}

// ==========================================
// 3. RENDERING & UI SYNC
// ==========================================
function renderAll() {
  renderFloatingCard();
  renderFleetPerformance();
  renderTelemetryWaveform();
  renderActivityStream();
  renderAlertTable();
  renderMaintenanceTable();
  renderLogCard();
  populateDropdowns();
  updateCriticalBanner();
}

// Floating unit card over the 3D viewport + the status cards below it
function renderFloatingCard() {
  const p = POLES.find(x => x.id === selectedPoleId) || POLES[0];
  if (!p) return;

  const floatPoleId = $("floatPoleId");
  if (floatPoleId) floatPoleId.textContent = `Unit ${String(p.id).padStart(2, '0')}`;

  const floatPoleLoc = $("floatPoleLoc");
  if (floatPoleLoc) floatPoleLoc.textContent = p.name;

  // Housing
  const floatCageStatus = $("floatCageStatus");
  if (floatCageStatus) {
    if (p.status === 'alert') {
      floatCageStatus.style.color = "var(--status-priority)";
      floatCageStatus.textContent = "Accessed (No Log)";
    } else if (p.status === 'maint') {
      floatCageStatus.style.color = "var(--brand-primary)";
      floatCageStatus.textContent = "Logged Access";
    } else {
      floatCageStatus.style.color = "var(--status-ok)";
      floatCageStatus.textContent = "Locked";
    }
  }

  // SW-420 sensor state
  const floatVib = $("floatVibration");
  if (floatVib) floatVib.textContent = p.triggered ? "Triggered" : "Idle";

  // SMS module (an SMS is sent only for unlogged access)
  const floatGsm = $("floatGsm");
  if (floatGsm) floatGsm.textContent = p.status === 'alert' ? "SMS Sent" : "Ready";

  // Maintenance log
  const floatLog = $("floatScrews");
  if (floatLog) {
    floatLog.textContent = hasActiveLog(p.id) ? "Active Entry" : (p.status === 'alert' ? "No Matching Entry" : "No Active Entry");
  }

  const restoreText = $("restoreUnitText");
  if (restoreText) restoreText.textContent = `Show Unit ${String(p.id).padStart(2, '0')} Details`;

  const pill = $("floatStatusPill");
  if (pill) {
    pill.className = `status-pill ${pillClassFor(p.status)}`;
    if (p.status === 'ok') pill.textContent = "● SECURE";
    else if (p.status === 'alert') pill.textContent = "● TAMPER ALERT";
    else if (p.status === 'maint') pill.textContent = "● WORK IN PROGRESS";
  }

  // Status card: Locked Steel Housing
  const hVal = $("teleHousingVal");
  const hSub = $("teleHousingSub");
  const hFill = $("teleHousingFill");
  if (hVal) {
    if (p.status === 'alert') {
      hVal.innerHTML = `Accessed <span class="tele-val-unit">No Log Entry</span>`;
      if (hSub) hSub.textContent = "Unlogged access detected";
      if (hFill) { hFill.style.width = "0%"; hFill.style.background = "var(--status-priority)"; }
    } else if (p.status === 'maint') {
      hVal.innerHTML = `Opened <span class="tele-val-unit">Logged Work</span>`;
      if (hSub) hSub.textContent = "Access matches the maintenance log";
      if (hFill) { hFill.style.width = "100%"; hFill.style.background = "var(--status-maint)"; }
    } else {
      hVal.innerHTML = `Locked <span class="tele-val-unit">Steel Housing</span>`;
      if (hSub) hSub.textContent = "Hasp & padlock secured";
      if (hFill) { hFill.style.width = "100%"; hFill.style.background = "var(--brand-primary)"; }
    }
  }

  // Status card: SW-420 sensor
  const teleVibVal = $("teleVibVal");
  if (teleVibVal) teleVibVal.innerHTML = `${p.triggered ? "Triggered" : "Idle"} <span class="tele-val-unit">SW-420</span>`;
  const teleVibBadge = $("teleVibBadge");
  if (teleVibBadge) {
    if (p.status === 'alert') {
      teleVibBadge.className = "tele-badge";
      teleVibBadge.style.background = "var(--status-priority-soft)";
      teleVibBadge.style.color = "var(--status-priority)";
      teleVibBadge.textContent = "● TAMPER DETECTED";
    } else if (p.triggered) {
      teleVibBadge.className = "tele-badge";
      teleVibBadge.style.background = "var(--status-maint-soft)";
      teleVibBadge.style.color = "var(--status-maint)";
      teleVibBadge.textContent = "● LOGGED ACCESS";
    } else {
      teleVibBadge.className = "tele-badge optimal";
      teleVibBadge.style.background = "";
      teleVibBadge.style.color = "";
      teleVibBadge.textContent = "● Normal";
    }
  }
}

// Toggle or hide/show floating unit 3D card
function toggleFloatingUnitCard(forceState) {
  const card = $("floatingUnitCard");
  const restoreBtn = $("btnFloatingUnitRestore");
  const icon = $("toggleCardIcon");
  if (!card) return;

  const shouldShow = (typeof forceState === "boolean")
    ? forceState
    : card.classList.contains("collapsed");

  if (shouldShow) {
    card.classList.remove("collapsed");
    if (restoreBtn) restoreBtn.classList.add("hidden");
    if (icon) icon.className = "ph-bold ph-eye";
  } else {
    card.classList.add("collapsed");
    if (restoreBtn) restoreBtn.classList.remove("hidden");
    if (icon) icon.className = "ph-bold ph-eye-slash";
  }
}

// Fleet Performance stacked bar & legend
function renderFleetPerformance() {
  const total = POLES.length;
  const okCnt = POLES.filter(p => p.status === 'ok').length;
  const alertCnt = POLES.filter(p => p.status === 'alert').length;
  const maintCnt = POLES.filter(p => p.status === 'maint').length;

  $("kpiBigTotal").textContent = total;
  $("cntOk").textContent = okCnt;
  $("cntPriority").textContent = alertCnt;
  $("cntMaint").textContent = maintCnt;

  $("segOk").style.width = `${(okCnt / total) * 100}%`;
  $("segPriority").style.width = `${(alertCnt / total) * 100}%`;
  $("segMaint").style.width = `${(maintCnt / total) * 100}%`;

  const badge = $("railAlertCount");
  const topBadge = $("topAlertDot");
  const mobileBadge = $("mobileBadgeAlerts");

  if (alertCnt > 0) {
    if (badge) { badge.textContent = alertCnt; badge.classList.remove("hidden"); }
    if (topBadge) { topBadge.textContent = alertCnt; topBadge.classList.remove("hidden"); }
    if (mobileBadge) { mobileBadge.textContent = alertCnt; mobileBadge.style.display = ""; }
  } else {
    if (badge) badge.classList.add("hidden");
    if (topBadge) topBadge.classList.add("hidden");
    if (mobileBadge) mobileBadge.style.display = "none";
  }
}

// Sensor activity bars (SW-420 gives a trip signal only, so this shows idle vs. triggered)
function renderTelemetryWaveform() {
  const p = POLES.find(x => x.id === selectedPoleId) || POLES[0];
  const svg = $("teleVibSvg");
  if (!svg) return;
  svg.innerHTML = "";

  const barCount = 28;
  const baseAmp = p.triggered ? 14 : 3;
  const color = p.status === 'alert' ? '#ef4444' : '#3b82f6';

  let rects = "";
  for (let i = 0; i < barCount; i++) {
    const x = (i / barCount) * 100;
    const h = Math.max(3, Math.min(36, Math.sin(i * 0.7) * baseAmp + (Math.random() * baseAmp)));
    const y = 20 - (h / 2);
    rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="2.4" height="${h.toFixed(1)}" rx="1.2" fill="${color}" opacity="0.85"/>`;
  }
  svg.innerHTML = rects;
}

// Maintenance-log status card
function renderLogCard() {
  const active = MAINTENANCE_ORDERS.filter(o => o.active).length;
  const val = $("teleLogVal");
  if (val) val.innerHTML = `${active} Active <span class="tele-val-unit">Log Entries</span>`;
}

// Live activity stream
function renderActivityStream() {
  const list = $("activityStreamList");
  if (!list) return;
  list.innerHTML = "";

  ACTIVITY_STREAM.slice(0, 5).forEach(item => {
    const div = document.createElement("div");
    div.className = "activity-item";
    div.innerHTML = `
      <div class="activity-dot ${item.dotColor}"></div>
      <div class="activity-text">
        <strong>${item.title}</strong>
        <p>${item.desc}</p>
        <span>${item.time}</span>
      </div>
    `;
    list.appendChild(div);
  });
}

// Alerts & Incident Center Table
function renderAlertTable() {
  const tbody = $("alertTableBody");
  tbody.innerHTML = "";

  if (ALERT_QUEUE.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center; padding: 3rem 1rem; color:var(--ink-muted);">
          <i class="ph-bold ph-shield-check" style="font-size:2rem; color:var(--status-normal);"></i>
          <p style="margin-top:0.4rem; font-weight:600;">No alerts. All 10 PaneLock housings secure.</p>
        </td>
      </tr>
    `;
    return;
  }

  ALERT_QUEUE.forEach(alert => {
    const tr = document.createElement("tr");

    const typePill = alert.type === 'alert'
      ? `<span class="status-pill priority">TAMPER ALERT</span>`
      : `<span class="status-pill maint">LOGGED ACCESS</span>`;

    const pole = POLES.find(p => p.id === alert.poleId);
    const loc = pole ? pole.name : "Barangay Cogunan Road";

    const authPill = alert.isAuthorized
      ? `<span class="status-pill ok"><i class="ph-bold ph-check"></i> Authorized (Logged)</span>`
      : `<span class="status-pill priority"><i class="ph-bold ph-warning"></i> UNLOGGED ACCESS</span>`;

    let actionBtn = "";
    if (alert.status === 'Resolved') {
      actionBtn = `
        <div style="display:inline-flex; align-items:center; gap:0.45rem;">
          <span class="status-pill ok" style="padding:0.25rem 0.65rem;"><i class="ph-bold ph-check-circle"></i> Resolved & Armed</span>
          <button class="btn btn-sm btn-outline" onclick="removeAlertRecord('${alert.id}')" title="Dismiss record" style="padding:0.25rem 0.5rem;">
            <i class="ph-bold ph-trash"></i>
          </button>
        </div>
      `;
    } else if (alert.isAuthorized) {
      actionBtn = `
        <div style="display:inline-flex; align-items:center; gap:0.45rem;">
          <span class="status-pill ok" style="padding:0.25rem 0.65rem;"><i class="ph-bold ph-check-circle"></i> Logged: No Action</span>
          <button class="btn btn-sm btn-outline" onclick="removeAlertRecord('${alert.id}')" title="Dismiss record" style="padding:0.25rem 0.5rem;">
            <i class="ph-bold ph-trash"></i>
          </button>
        </div>
      `;
    } else {
      actionBtn = `
        <div style="display:inline-flex; align-items:center; gap:0.4rem; flex-wrap:wrap;">
          <button class="btn btn-sm btn-success" onclick="resolveIncident('${alert.id}')" title="Mark housing checked and re-arm pole to secure">
            <i class="ph-bold ph-check-circle"></i> Mark Fixed
          </button>
        </div>
      `;
    }

    tr.innerHTML = `
      <td>${typePill}</td>
      <td><strong>${alert.poleCode}</strong></td>
      <td style="font-size:0.75rem; color:var(--ink-secondary); max-width:180px;">${loc}</td>
      <td>
        <strong>${alert.title}</strong>
        <p style="font-size:0.72rem; color:var(--ink-muted);">${alert.desc}</p>
      </td>
      <td style="font-family:var(--font-mono); font-size:0.75rem;">${alert.timestamp}</td>
      <td>${authPill}</td>
      <td style="font-size:0.75rem; color:var(--brand-primary);"><i class="ph-bold ph-chat-circle-dots"></i> ${alert.smsSent}</td>
      <td>${actionBtn}</td>
    `;

    tbody.appendChild(tr);
  });
}

// Maintenance Log Book Table
function renderMaintenanceTable() {
  const tbody = $("maintenanceTableBody");
  tbody.innerHTML = "";

  if (MAINTENANCE_ORDERS.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding: 2.5rem 1rem; color:var(--ink-muted);">
          No active or past maintenance work logged yet.
        </td>
      </tr>
    `;
    return;
  }

  MAINTENANCE_ORDERS.forEach(order => {
    const tr = document.createElement("tr");

    const statusPill = order.active
      ? `<span class="status-pill maint"><i class="ph-bold ph-circle-notch"></i> Active</span>`
      : `<span class="status-pill ok"><i class="ph-bold ph-check"></i> Completed</span>`;

    const action = order.active
      ? `<button class="btn btn-sm btn-outline" onclick="completeWorkOrder('${order.id}')"><i class="ph-bold ph-lock-key"></i> Lock & Complete</button>`
      : `<span style="font-size:0.75rem; color:var(--ink-dim);">Archived</span>`;

    tr.innerHTML = `
      <td style="font-family:var(--font-mono); font-weight:700;">${order.id}</td>
      <td><strong>${order.poleCode}</strong></td>
      <td>${order.technician}</td>
      <td>${order.task}</td>
      <td style="font-size:0.75rem;">${order.validUntil}</td>
      <td>${statusPill}</td>
      <td>${action}</td>
    `;

    tbody.appendChild(tr);
  });
}

// Dropdown population
function populateDropdowns() {
  const simSel = $("simTargetPoleSelect");
  const maintSel = $("maintPoleSelect");

  simSel.innerHTML = "";
  maintSel.innerHTML = "";

  POLES.forEach(p => {
    const opt1 = document.createElement("option");
    opt1.value = p.id;
    opt1.textContent = `${p.code} - ${p.name}`;
    simSel.appendChild(opt1);

    const opt2 = document.createElement("option");
    opt2.value = p.id;
    opt2.textContent = `${p.code} - ${p.name}`;
    maintSel.appendChild(opt2);
  });

  simSel.value = selectedPoleId;
}

// ==========================================
// 4. DEMO SIMULATOR (stands in for the field hardware)
// ==========================================
function toggleSimDrawer() {
  $("simDrawer").classList.toggle("open");
}

function onSimPoleChange(val) {
  selectPole(parseInt(val, 10));
}

function fireSimTrip() {
  const poleId = parseInt($("simTargetPoleSelect").value, 10);
  executeSimTrigger(poleId);
}

function fireSimReset() {
  const poleId = parseInt($("simTargetPoleSelect").value, 10);
  resetPoleAction(poleId);
}

// Proposal rule: a sensor trip with an active maintenance-log entry is authorized work (no alarm);
// a trip with no log entry is treated as theft and an SMS goes to the barangay maintenance office.
function executeSimTrigger(poleId) {
  const p = POLES.find(x => x.id === poleId);
  if (!p) return;

  const timeStr = nowPHT();
  const logged = hasActiveLog(poleId);

  p.triggered = true;
  p.status = logged ? 'maint' : 'alert';

  const alertItem = logged
    ? {
      id: `ALT-${Date.now().toString().slice(-4)}`,
      poleId: p.id,
      poleCode: p.code,
      type: "logged",
      title: "Housing Access Matched Log",
      desc: "Sensor tripped during logged maintenance work. No alarm sent.",
      timestamp: timeStr,
      isAuthorized: true,
      smsSent: "No SMS (logged work)",
      status: "Logged"
    }
    : {
      id: `ALT-${Date.now().toString().slice(-4)}`,
      poleId: p.id,
      poleCode: p.code,
      type: "alert",
      title: `Unlogged Housing Access at ${p.code}`,
      desc: "SW-420 sensor tripped with no maintenance-log entry. Possible panel theft.",
      timestamp: timeStr,
      isAuthorized: false,
      smsSent: "SMS sent to Maintenance Office",
      status: "Needs Check"
    };

  ALERT_QUEUE.unshift(alertItem);

  ACTIVITY_STREAM.unshift({
    id: Date.now(),
    dotColor: logged ? 'purple' : 'red',
    title: `${p.code}: ${alertItem.title}`,
    desc: alertItem.desc,
    time: timeStr
  });

  selectPole(poleId);
  renderAll();

  if (logged) {
    showToast(`Sensor trip on ${p.code} matches an active maintenance log. No alarm sent.`, "info");
  } else {
    showToast(`TAMPER ALERT on ${p.code}! SMS sent to the Barangay Maintenance Office.`, "error");
  }
}

function resetPoleAction(poleId) {
  const p = POLES.find(x => x.id === poleId);
  if (!p) return;

  p.triggered = false;
  p.status = hasActiveLog(poleId) ? 'maint' : 'ok';

  ALERT_QUEUE.forEach(a => {
    if (a.poleId === poleId && a.type === 'alert') a.status = "Resolved";
  });

  showToast(p.status === 'ok' ? `${p.code} re-armed to Secure status.` : `${p.code} sensor reset. Maintenance log still active.`, "success");
  renderAll();
}

function showCriticalBanner(code, msg) {
  const banner = $("criticalBanner");
  $("bannerTitle").textContent = `TAMPER ALERT: UNLOGGED ACCESS AT ${code}`;
  $("bannerDesc").textContent = msg;
  banner.classList.remove("hidden");
}

function hideCriticalBanner() {
  $("criticalBanner").classList.add("hidden");
}

function updateCriticalBanner() {
  const urgent = ALERT_QUEUE.find(a => a.type === 'alert' && a.status !== 'Resolved');
  if (urgent) {
    showCriticalBanner(urgent.poleCode, "SMS sent to the Barangay Maintenance Office. Please check the housing.");
  } else {
    hideCriticalBanner();
  }
}

function resolveCurrentCriticalAlert() {
  const urgent = ALERT_QUEUE.find(a => a.type === 'alert' && a.status !== 'Resolved');
  if (urgent) resolveIncident(urgent.id);
}

// ==========================================
// 5. MAINTENANCE LOG
// ==========================================
function openNewLogModal() {
  $("maintPoleSelect").value = selectedPoleId;
  $("maintModal").classList.remove("hidden");
}

function closeMaintModal() {
  $("maintModal").classList.add("hidden");
}

function submitNewMaintenance(e) {
  e.preventDefault();
  const poleId = parseInt($("maintPoleSelect").value, 10);
  const tech = $("maintTechInput").value;
  const task = $("maintTaskSelect").value;
  const hours = $("maintDurationSelect").value;

  const pole = POLES.find(p => p.id === poleId);

  const newOrder = {
    id: `WO-2026-${Math.floor(Math.random() * 800) + 100}`,
    poleId: poleId,
    poleCode: pole ? pole.code : `POLE-${poleId}`,
    technician: tech,
    task: task,
    validUntil: `Next ${hours} Hours`,
    active: true,
    loggedAt: "Just now"
  };

  MAINTENANCE_ORDERS.unshift(newOrder);

  if (pole && pole.status === 'ok') {
    pole.status = 'maint';
  }

  closeMaintModal();
  showToast(`Maintenance logged for ${pole.code}. Access during this window will not trigger an alarm.`, "success");
  renderAll();
}

function completeWorkOrder(orderId) {
  const order = MAINTENANCE_ORDERS.find(o => o.id === orderId);
  if (order) {
    order.active = false;
    const p = POLES.find(x => x.id === order.poleId);
    if (p && p.status === 'maint' && !hasActiveLog(p.id)) {
      p.status = 'ok';
      p.triggered = false;
    }
    showToast(`Work order ${orderId} closed. Pole re-armed.`, "info");
    renderAll();
  }
}

// ==========================================
// 6. ALERT HANDLING
// ==========================================
function resolveIncident(alertId) {
  const alert = ALERT_QUEUE.find(a => a.id === alertId);
  if (alert) {
    alert.status = "Resolved";
    const p = POLES.find(x => x.id === alert.poleId);
    if (p) resetPoleAction(p.id);
  }
}

function removeAlertRecord(alertId) {
  ALERT_QUEUE = ALERT_QUEUE.filter(a => a.id !== alertId);
  renderAll();
}

function clearResolvedIncidents() {
  ALERT_QUEUE = ALERT_QUEUE.filter(a => a.status !== 'Resolved');
  showToast("Resolved alert records cleared from active view.", "info");
  renderAll();
}

// ==========================================
// 7. TAB NAVIGATION SYSTEM
// ==========================================
function switchMainTab(tabKey) {
  currentTab = tabKey;

  // Sidebar Rail active state
  document.querySelectorAll(".rail-btn").forEach(b => b.classList.remove("active"));
  const activeRailBtn = document.getElementById(`tabBtn-${tabKey}`);
  if (activeRailBtn) activeRailBtn.classList.add("active");

  // Center Clean Header Tabs active state
  document.querySelectorAll(".clean-tab").forEach(b => b.classList.remove("active"));
  const activeHeadTab = document.getElementById(`headTab-${tabKey}`);
  if (activeHeadTab) activeHeadTab.classList.add("active");

  // Pane active state
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
  const targetPane = document.getElementById(`pane-${tabKey}`);
  if (targetPane) targetPane.classList.add("active");

  // Sync mobile top strip & bottom nav
  setMobileNav(tabKey);

  window.dispatchEvent(new Event("resize"));
}

// Selection of pole
function selectPole(id) {
  selectedPoleId = id;
  toggleFloatingUnitCard(true);
  renderFloatingCard();
  renderTelemetryWaveform();
  if (scene3dController) {
    scene3dController.focus(id);
  }
}

// ==========================================
// 8. THREE.JS 3D STREET & SITE SCENE
// ==========================================
let scene3dController = null;

function initThreeJsScene() {
  if (scene3dController) return;

  const el = document.getElementById("view3d");
  if (!el) return;

  const W = () => el.clientWidth || 800;
  const H = () => el.clientHeight || 480;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4f6fb);
  scene.fog = new THREE.Fog(0xf4f6fb, 60, 160);

  const camera = new THREE.PerspectiveCamera(40, W() / H(), 0.1, 350);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(W(), H());
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  el.appendChild(renderer.domElement);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcfd5e3, 0.95);
  scene.add(hemiLight);

  const dirSun = new THREE.DirectionalLight(0xffffff, 0.65);
  dirSun.position.set(30, 50, 25);
  scene.add(dirSun);

  const M = (color) => new THREE.MeshLambertMaterial({ color });

  // Ground plane
  const groundGeo = new THREE.PlaneGeometry(280, 100);
  const ground = new THREE.Mesh(groundGeo, M(0xe4e9f2));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Asphalt road
  const roadGeo = new THREE.BoxGeometry(150, 0.1, 9);
  const road = new THREE.Mesh(roadGeo, M(0xcfd5e3));
  road.position.set(0, 0.05, 0);
  scene.add(road);

  // Road dashed lines
  for (let x = -70; x < 70; x += 8) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(4, 0.12, 0.35), M(0xffffff));
    dash.position.set(x, 0.1, 0);
    scene.add(dash);
  }

  // Isometric Houses & Trees along road (with authentic Sari-Sari Store at the end of the street!)
  let storeLightBulb = null;
  for (let i = 0; i < 14; i++) {
    const x = -64 + i * 10;
    const z = (i % 2 ? -1 : 1) * (14 + (i * 7 % 6));

    if (i === 13) {
      // --- FILIPINO SARI-SARI STORE AT THE END OF THE STREET ---
      const storeGroup = new THREE.Group();
      storeGroup.position.set(x, 0, z);
      scene.add(storeGroup);

      // Store building structure (vibrant turquoise wood storefront)
      const storeBody = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.8, 5.0), M(0x0d9488));
      storeBody.position.y = 1.9;
      storeGroup.add(storeBody);

      // Corrugated galvanized metal tin roof
      const storeRoof = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.2, 5.5), M(0xb45309));
      storeRoof.position.set(0, 3.9, 0);
      storeRoof.rotation.x = 0.12;
      storeGroup.add(storeRoof);

      // Front Service Counter Opening (cutout look with dark interior)
      const counterOpening = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.8, 0.2), M(0x134e4a));
      counterOpening.position.set(0, 2.0, 2.52);
      storeGroup.add(counterOpening);

      // Wooden counter ledge shelf
      const counterLedge = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.15, 0.8), M(0x78350f));
      counterLedge.position.set(0, 1.15, 2.85);
      storeGroup.add(counterLedge);

      // Protective security iron wire grille / rebar bars
      for (let b = -1.6; b <= 1.6; b += 0.4) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.7), M(0x94a3b8));
        bar.position.set(b, 2.05, 2.58);
        storeGroup.add(bar);
      }

      // Red & Yellow Striped Awning / Tarp over the front counter
      const awning = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.1, 1.6), M(0xdc2626));
      awning.position.set(0, 3.1, 3.1);
      awning.rotation.x = 0.35;
      storeGroup.add(awning);

      // Coca-Cola & Royal soft drink crates stacked outside
      const crate1 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.6, 0.8), M(0xb91c1c));
      crate1.position.set(2.4, 0.3, 2.8);
      storeGroup.add(crate1);

      const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.75), M(0xf59e0b));
      crate2.position.set(2.4, 0.85, 2.8);
      storeGroup.add(crate2);

      // Wooden tambayan bench (bangko) in front of the store
      const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.5), M(0x92400e));
      benchSeat.position.set(-1.6, 0.45, 3.4);
      storeGroup.add(benchSeat);

      const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45), M(0x78350f));
      leg1.position.set(-2.4, 0.22, 3.4);
      storeGroup.add(leg1);
      const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45), M(0x78350f));
      leg2.position.set(-0.8, 0.22, 3.4);
      storeGroup.add(leg2);

      // Store Signboard Canvas: "ALING NENA'S SARI-SARI STORE • LOAD NA DITO"
      const signCanvas = document.createElement("canvas");
      signCanvas.width = 256;
      signCanvas.height = 64;
      const sCtx = signCanvas.getContext("2d");
      sCtx.fillStyle = "#ffffff";
      sCtx.fillRect(0, 0, 256, 64);
      sCtx.fillStyle = "#dc2626";
      sCtx.fillRect(4, 4, 248, 56);
      sCtx.fillStyle = "#fef08a";
      sCtx.font = "bold 20px sans-serif";
      sCtx.textAlign = "center";
      sCtx.fillText("SARI-SARI STORE", 128, 28);
      sCtx.fillStyle = "#ffffff";
      sCtx.font = "bold 13px sans-serif";
      sCtx.fillText("E-LOAD • COLD DRINKS", 128, 48);

      const signTex = new THREE.CanvasTexture(signCanvas);
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.8, 0.08),
        new THREE.MeshBasicMaterial({ map: signTex })
      );
      signBoard.position.set(0, 3.65, 2.7);
      storeGroup.add(signBoard);

      // Store Porch Light Bulb (illuminates at night)
      storeLightBulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffedd5 })
      );
      storeLightBulb.position.set(0, 2.75, 2.8);
      storeGroup.add(storeLightBulb);

    } else {
      // Standard Village Houses
      const house = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.6, 4.2), M(i % 3 ? 0xffffff : 0xdfe4f5));
      house.position.set(x, 1.8, z);
      scene.add(house);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(4, 1.8, 4), M(0x818cf8));
      roof.position.set(x, 4.4, z);
      roof.rotation.y = Math.PI / 4;
      scene.add(roof);

      // Tree
      const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 1.8), M(0x78716c));
      treeTrunk.position.set(x + 4.5, 0.9, z + 2);
      scene.add(treeTrunk);

      const treeFoliage = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4), M(0x86efac));
      treeFoliage.position.set(x + 4.5, 2.5, z + 2);
      scene.add(treeFoliage);
    }
  }

  // 10 PaneLock Streetlight Poles
  const poleMeshes = [];
  POLES.forEach((p, idx) => {
    const x = -54 + idx * 12;
    const z = (idx % 2 ? -1 : 1) * 5.4;
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    scene.add(group);

    // Pole mast
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.6), M(0x64748b));
    mast.position.y = 2.8;
    group.add(mast);

    // Bracket arm & LED fixture housing
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.25, 0.5), M(0x64748b));
    arm.position.set(0.5, 4.8, 0);
    group.add(arm);

    // Downward LED Lamp Lens (glows at night)
    const lampLens = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.08, 0.35),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    lampLens.position.set(0.5, 4.65, 0);
    group.add(lampLens);

    // Volumetric Downward Light Beam Cone (semi-transparent, visible in evening)
    // Cone apex points up at the LED lamp lens (y=4.6), expanding outward and downward to the road (y=0)
    const beamGeo = new THREE.ConeGeometry(2.4, 4.6, 24, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff3a8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const lightBeam = new THREE.Mesh(beamGeo, beamMat);
    lightBeam.position.set(0.5, 2.3, 0);
    // Note: No rotation.x = Math.PI so apex naturally points UP to lamp fixture and base spreads DOWN onto street
    group.add(lightBeam);

    // Ground Light Illumination Pool
    const poolGeo = new THREE.CircleGeometry(2.6, 32);
    const poolMat = new THREE.MeshBasicMaterial({
      color: 0xffe885,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    const groundPool = new THREE.Mesh(poolGeo, poolMat);
    groundPool.rotation.x = -Math.PI / 2;
    groundPool.position.set(0.5, 0.12, 0);
    group.add(groundPool);

    // Solar Panel (tilted 15 degrees)
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 1.15), M(0x1e293b));
    panel.position.set(0, 5.8, 0);
    panel.rotation.z = 0.26;
    group.add(panel);

    // PaneLock Welded Mesh Cage (Wireframe box)
    const cage = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 0.95, 1.55),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6, wireframe: true })
    );
    cage.position.set(0, 5.8, 0);
    cage.rotation.z = 0.26;
    group.add(cage);

    // Halo Ground Ring for Selected & Alerts
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.2, 1.6, 32),
      new THREE.MeshBasicMaterial({ color: 0x4f46e5, side: THREE.DoubleSide, transparent: true, opacity: 0 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.15;
    group.add(ring);

    // Canvas Sprite Label for Pole ID
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(32, 32, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(p.id), 32, 42);

    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas) }));
    sprite.position.y = 7.7;
    sprite.scale.set(1.8, 1.8, 1);
    group.add(sprite);

    group.traverse(obj => { obj.userData.poleId = p.id; });
    poleMeshes.push({ group, cage, ring, pole: p, lightBeam, groundPool, lampLens });
  });

  // Camera Orbit & Pan State
  let angle = 0.9;
  let pitch = 0.55;
  let dist = 48;
  let targetX = 0;
  let curX = 0;
  let dragStart = null;
  let movedPixels = 0;

  const dom = renderer.domElement;

  dom.onpointerdown = (e) => {
    dragStart = [e.clientX, e.clientY];
    movedPixels = 0;
    dom.setPointerCapture(e.pointerId);
  };

  dom.onpointermove = (e) => {
    if (!dragStart) return;
    const dx = e.clientX - dragStart[0];
    const dy = e.clientY - dragStart[1];
    movedPixels += Math.abs(dx) + Math.abs(dy);

    angle -= dx * 0.006;
    pitch = Math.max(0.15, Math.min(1.25, pitch + dy * 0.004));
    dragStart = [e.clientX, e.clientY];
  };

  dom.onpointerup = (e) => {
    dragStart = null;
    if (movedPixels < 6) {
      // Raycasting click
      const rect = dom.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, camera);

      const intersects = raycaster.intersectObjects(poleMeshes.map(x => x.group), true);
      if (intersects.length > 0) {
        const hitId = intersects[0].object.userData.poleId;
        if (hitId) selectPole(hitId);
      }
    }
  };

  dom.onwheel = (e) => {
    e.preventDefault();
    dist = Math.max(14, Math.min(80, dist + e.deltaY * 0.04));
  };

  window.addEventListener("resize", () => {
    camera.aspect = W() / H();
    camera.updateProjectionMatrix();
    renderer.setSize(W(), H());
  });

  // Render Loop
  let timeVal = 0;
  function animate() {
    requestAnimationFrame(animate);
    timeVal += 0.05;
    curX += (targetX - curX) * 0.08;

    camera.position.set(
      curX + Math.sin(angle) * Math.cos(pitch) * dist,
      Math.sin(pitch) * dist,
      Math.cos(angle) * Math.cos(pitch) * dist
    );
    camera.lookAt(curX, 3.2, 0);

    // Update pole cage colors & halos
    poleMeshes.forEach(item => {
      const p = item.pole;
      let colorHex = 0x3b82f6; // ok
      if (p.status === 'alert') colorHex = 0xef4444;
      if (p.status === 'maint') colorHex = 0x8b5cf6;

      item.cage.material.color.setHex(colorHex);

      const isSelected = p.id === selectedPoleId;
      const isBreached = p.status === 'alert';

      item.ring.material.opacity = isSelected || isBreached ? 0.9 : 0;
      if (isBreached) {
        item.ring.material.color.setHex(0xef4444);
        item.ring.scale.setScalar(1 + 0.15 * Math.sin(timeVal * 3));
      } else {
        item.ring.material.color.setHex(0x4f46e5);
        item.ring.scale.setScalar(1);
      }
    });

    renderer.render(scene, camera);
  }
  animate();

  scene3dController = {
    focus(id) {
      targetX = -54 + (id - 1) * 12;
      dist = Math.min(dist, 34);
    },
    reset() {
      angle = 0.9;
      pitch = 0.55;
      dist = 48;
      targetX = -54 + (selectedPoleId - 1) * 12;
    },
    zoom(delta) {
      dist = Math.max(14, Math.min(80, dist + delta));
    },
    rotate() {
      angle += 0.4;
    },
    setTime(mode) {
      if (mode === 'day') {
        scene.background.setHex(0xf4f6fb);
        scene.fog.color.setHex(0xf4f6fb);
        hemiLight.color.setHex(0xffffff);
        hemiLight.groundColor.setHex(0xcfd5e3);
        hemiLight.intensity = 0.95;
        dirSun.color.setHex(0xffffff);
        dirSun.intensity = 0.75;
        dirSun.position.set(30, 50, 25);
        if (storeLightBulb) storeLightBulb.material.color.setHex(0x64748b);
        poleMeshes.forEach(m => {
          m.lightBeam.material.opacity = 0;
          m.groundPool.material.opacity = 0;
          m.lampLens.material.color.setHex(0xe2e8f0);
        });
      } else if (mode === 'afternoon') {
        scene.background.setHex(0xfed7aa);
        scene.fog.color.setHex(0xfdba74);
        hemiLight.color.setHex(0xfef08a);
        hemiLight.groundColor.setHex(0xfdba74);
        hemiLight.intensity = 0.8;
        dirSun.color.setHex(0xf97316);
        dirSun.intensity = 0.85;
        dirSun.position.set(50, 22, 16);
        if (storeLightBulb) storeLightBulb.material.color.setHex(0xfde047);
        poleMeshes.forEach(m => {
          m.lightBeam.material.opacity = 0.08;
          m.groundPool.material.opacity = 0.12;
          m.lampLens.material.color.setHex(0xfde047);
        });
      } else if (mode === 'evening') {
        scene.background.setHex(0x0f172a);
        scene.fog.color.setHex(0x0f172a);
        hemiLight.color.setHex(0x38bdf8);
        hemiLight.groundColor.setHex(0x020617);
        hemiLight.intensity = 0.4;
        dirSun.color.setHex(0x60a5fa);
        dirSun.intensity = 0.28;
        dirSun.position.set(10, 30, -20);
        if (storeLightBulb) storeLightBulb.material.color.setHex(0xffedd5);
        poleMeshes.forEach(m => {
          m.lightBeam.material.opacity = 0.42;
          m.groundPool.material.opacity = 0.52;
          m.lampLens.material.color.setHex(0xfff3a8);
        });
      }
    }
  };
}

// 3D Controls wrappers
function resetCamera3D() { if (scene3dController) scene3dController.reset(); }
function zoom3D(delta) { if (scene3dController) scene3dController.zoom(delta); }
function rotate3D() { if (scene3dController) scene3dController.rotate(); }

// ==========================================
// TIME OF DAY & DARK MODE
// ==========================================
let currentTimeMode = "day";
let autoCycleTimer = null;

function setTimeOfDay(mode) {
  currentTimeMode = mode;

  // Active button styling
  document.querySelectorAll(".btn-time").forEach(b => {
    if (!b.classList.contains("btn-cycle")) b.classList.remove("active");
  });
  const activeBtn = document.getElementById(`btnTime-${mode}`);
  if (activeBtn) activeBtn.classList.add("active");

  // 3D scene lighting & colors
  if (scene3dController) {
    scene3dController.setTime(mode);
  }

  // UI Dark Mode Toggle (Evening turns on Dark Mode UI)
  const isDark = (mode === 'evening');
  document.body.classList.toggle("theme-dark", isDark);

  // Toast feedback
  const descriptions = {
    day: "Daytime: Solar Noon. Streetlights charging, UI in Light Mode.",
    afternoon: "Afternoon: Golden hour sunset sky with warm low-angle sun.",
    evening: "Evening: Blue hour dusk sky. Solar streetlights turned ON with Dark Mode UI!"
  };
  if (descriptions[mode]) {
    showToast(descriptions[mode], mode === 'evening' ? 'info' : 'success');
  }
}

function toggleTimeAutoCycle() {
  const cycleBtn = document.getElementById("btnTimeCycle");
  const cycleIcon = document.getElementById("cycleIcon");

  if (autoCycleTimer) {
    clearInterval(autoCycleTimer);
    autoCycleTimer = null;
    if (cycleBtn) cycleBtn.classList.remove("cycling");
    if (cycleIcon) cycleIcon.className = "ph-bold ph-play";
    showToast("Time auto-cycle paused.", "info");
  } else {
    const sequence = ["day", "afternoon", "evening"];
    if (cycleBtn) cycleBtn.classList.add("cycling");
    if (cycleIcon) cycleIcon.className = "ph-bold ph-pause";
    showToast("Time auto-cycle started! Transitioning every 5 seconds...", "success");

    autoCycleTimer = setInterval(() => {
      const nextIdx = (sequence.indexOf(currentTimeMode) + 1) % sequence.length;
      setTimeOfDay(sequence[nextIdx]);
    }, 5500);
  }
}

// ==========================================
// 10. TOAST NOTIFICATIONS
// ==========================================
function showToast(message, type = 'info') {
  const shelf = document.getElementById("toastShelf");
  if (!shelf) return;

  const toast = document.createElement("div");
  toast.className = `toast-msg toast-${type}`;

  let icon = "ph-bold ph-info";
  if (type === 'success') icon = "ph-bold ph-check-circle";
  if (type === 'warn') icon = "ph-bold ph-warning";
  if (type === 'error') icon = "ph-bold ph-warning-octagon";

  toast.innerHTML = `
    <i class="${icon}" style="font-size:1.25rem;"></i>
    <span>${message}</span>
  `;

  shelf.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(40px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 250);
  }, 4000);
}

// ==========================================
// 11. INITIALIZATION ON DOM READY
// ==========================================
window.addEventListener("DOMContentLoaded", () => {
  populateDropdowns();
  renderAll();
  initLoginPole3d();
});

// ==========================================
// 11B. LOGIN 3D PANELOCK POLE SHOWCASE
// ==========================================
function initLoginPole3d() {
  const container = document.getElementById("loginPole3d");
  if (!container || typeof THREE === "undefined") return;
  if (container.dataset.initialized === "true") return;
  container.dataset.initialized = "true";

  const W = () => container.clientWidth || 340;
  const H = () => container.clientHeight || 540;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, W() / H(), 0.1, 100);
  camera.position.set(4.15, 2.8, 5.1);
  camera.lookAt(0.18, 1.8, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(W(), H());
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Lighting
  const hemi = new THREE.HemisphereLight(0xffffff, 0x6366f1, 1.2);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
  keyLight.position.set(5, 8, 5);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x818cf8, 1.5, 16);
  rimLight.position.set(-4, 4, -3);
  scene.add(rimLight);

  // Root assembly group
  const poleGroup = new THREE.Group();
  poleGroup.position.y = 0;
  scene.add(poleGroup);

  // Floor ring
  const ringGeo = new THREE.RingGeometry(1.1, 1.25, 48);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide
  });
  const floorRing = new THREE.Mesh(ringGeo, ringMat);
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.02;
  poleGroup.add(floorRing);

  // Concrete base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.38, 0.35, 16),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75, metalness: 0.2 })
  );
  base.position.y = 0.175;
  poleGroup.add(base);

  // Main galvanized pole (y = 0.35 to 3.45)
  const mastMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.75 });
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 3.1, 16), mastMat);
  mast.position.y = 1.9;
  poleGroup.add(mast);

  // Mounting collar on mast where arm attaches
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.8 })
  );
  collar.position.set(0, 2.65, 0);
  poleGroup.add(collar);

  // Luminaire arm mathematically connecting collar (0, 2.65, 0) to lampHead (0.82, 2.95, 0)
  const armDx = 0.82;
  const armDy = 0.30;
  const armLen = Math.hypot(armDx, armDy);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, armLen, 12), mastMat);
  arm.position.set(armDx / 2, 2.65 + armDy / 2, 0);
  arm.rotation.z = -Math.atan2(armDx, armDy);
  poleGroup.add(arm);

  // LED Head (attached directly at end of arm)
  const lampHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.11, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.8 })
  );
  lampHead.position.set(0.95, 2.97, 0);
  poleGroup.add(lampHead);

  const ledLens = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.03, 0.22),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  ledLens.position.set(0.95, 2.91, 0);
  poleGroup.add(ledLens);

  // Subtle light cone directly beneath LED lens
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.92, 2.85, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  cone.position.set(0.95, 1.48, 0);
  poleGroup.add(cone);

  // SW-420 & SIM800L Control Enclosure on pole
  const ctrlBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.38, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 })
  );
  ctrlBox.position.set(-0.14, 2.25, 0);
  poleGroup.add(ctrlBox);

  // Pulsing Telemetry LED on control box
  const statusLedMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
  const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), statusLedMat);
  statusLed.position.set(-0.295, 2.32, 0.05);
  poleGroup.add(statusLed);

  // Top bracket connecting mast to solar panel
  const topBracket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.09, 0.18, 12),
    mastMat
  );
  topBracket.position.set(0, 3.46, 0);
  poleGroup.add(topBracket);

  // Solar Panel + PaneLock Steel Mesh Cage Group
  const panelGroup = new THREE.Group();
  panelGroup.position.set(0, 3.55, 0);
  panelGroup.rotation.z = -0.32;
  poleGroup.add(panelGroup);

  // Solar Panel
  const panelFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.06, 0.95),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.85 })
  );
  panelGroup.add(panelFrame);

  const solarCells = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.07, 0.86),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.2, metalness: 0.6 })
  );
  panelGroup.add(solarCells);

  // PaneLock Protective Steel Mesh Cage
  const cageGeo = new THREE.BoxGeometry(1.62, 0.24, 1.12);
  const cageEdges = new THREE.EdgesGeometry(cageGeo);
  const cageWire = new THREE.LineSegments(
    cageEdges,
    new THREE.LineBasicMaterial({ color: 0x4f46e5, transparent: true, opacity: 0.95 })
  );
  panelGroup.add(cageWire);

  // Cross mesh bars on cage top for extra detail
  const barMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, metalness: 0.8, roughness: 0.25 });
  [-0.5, 0, 0.5].forEach(xPos => {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.12, 8), barMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(xPos, 0.12, 0);
    panelGroup.add(bar);
  });

  // Drag to rotate interaction
  let isDragging = false;
  let prevX = 0;
  let targetRotY = -0.5;
  let currentRotY = -0.5;

  container.addEventListener("pointerdown", (e) => {
    isDragging = true;
    prevX = e.clientX;
  });
  window.addEventListener("pointerup", () => { isDragging = false; });
  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    prevX = e.clientX;
    targetRotY += dx * 0.012;
  });

  // Resize support
  window.addEventListener("resize", () => {
    const overlay = document.getElementById("loginOverlay");
    if (overlay && overlay.classList.contains("hidden")) return;
    camera.aspect = W() / H();
    camera.updateProjectionMatrix();
    renderer.setSize(W(), H());
  });

  // Animation loop (pauses when login overlay is hidden)
  let t = 0;
  function animateLoginPole() {
    requestAnimationFrame(animateLoginPole);
    const overlay = document.getElementById("loginOverlay");
    if (overlay && overlay.classList.contains("hidden")) return;

    t += 0.03;
    if (!isDragging) targetRotY += 0.0055;
    currentRotY += (targetRotY - currentRotY) * 0.1;
    poleGroup.rotation.y = currentRotY;

    // Pulse status LED
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    statusLedMat.color.setRGB(0.06, 0.65 + pulse * 0.3, 0.45 + pulse * 0.2);

    renderer.render(scene, camera);
  }
  animateLoginPole();
}

// ==========================================
// 12. MOBILE BOTTOM NAV HELPER
// ==========================================
function setMobileNav(tabKey) {
  document.querySelectorAll('.mobile-nav-btn').forEach(b => b.classList.remove('active'));
  const bottomBtn = document.getElementById(`mobileNav-${tabKey}`);
  if (bottomBtn) bottomBtn.classList.add('active');

  // Scroll to top for a clean tab switch on mobile
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Sync mobile alert badge whenever the sidebar badge updates
(function patchMobileBadge() {
  const mobileBadge = document.getElementById('mobileBadgeAlerts');
  const railBadge = document.getElementById('railAlertCount');
  if (!railBadge) {
    if (document.readyState !== 'complete') {
      window.addEventListener('load', patchMobileBadge);
    }
    return;
  }
  const observer = new MutationObserver(() => {
    const hidden = railBadge.classList.contains('hidden');
    const count = railBadge.textContent;
    if (mobileBadge) {
      if (hidden || count === '0') {
        mobileBadge.style.display = 'none';
      } else {
        mobileBadge.textContent = count;
        mobileBadge.style.display = 'inline-flex';
      }
    }
  });
  observer.observe(railBadge, { attributes: true, characterData: true, childList: true, subtree: true });
})();