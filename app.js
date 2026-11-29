/**
 * PaneLock™ - Barangay Solar Streetlight Tamper Deterrent & Telemetry System
 * JavaScript Engine: 3D Twin, Telemetry Simulation, Alert Triage & Maintenance Matching
 * Designed by Team Hot Wheels for Barangay Cogunan, Nasugbu, Batangas
 */

// ==========================================
// 1. DATA STATE: 10 SOLAR STREETLIGHTS
// ==========================================
const POLES = [
  {
    id: 1,
    code: "POLE-01",
    name: "Barangay Hall Gate Outpost",
    loc: "Km 103 + 200, Front of Cogunan Barangay Hall & Outpost",
    status: "ok", // 'ok' | 'l1' | 'l2' | 'priority' | 'maint'
    batteryV: 12.9,
    batteryPct: 96,
    vibration: 0.02,
    gsmDbm: -68,
    screws: "All 12 Pin-in-Torx Secured",
    lastPing: "Just now",
    lampHours: 10.0,
    checkDaysAgo: 12
  },
  {
    id: 2,
    code: "POLE-02",
    name: "Rural Health Center",
    loc: "Km 103 + 320, Beside Barangay Health Station & Birthing Clinic",
    status: "maint",
    batteryV: 12.7,
    batteryPct: 91,
    vibration: 0.12,
    gsmDbm: -72,
    screws: "Access Panel Open (Permitted Work)",
    lastPing: "1 min ago",
    lampHours: 9.8,
    checkDaysAgo: 40
  },
  {
    id: 3,
    code: "POLE-03",
    name: "Purok 1 Junction",
    loc: "Km 103 + 440, Purok 1 Tricycle Terminal & Store Junction",
    status: "ok",
    batteryV: 12.8,
    batteryPct: 94,
    vibration: 0.01,
    gsmDbm: -70,
    screws: "All 12 Pin-in-Torx Secured",
    lastPing: "2 mins ago",
    lampHours: 9.9,
    checkDaysAgo: 75
  },
  {
    id: 4,
    code: "POLE-04",
    name: "Elementary School Curve",
    loc: "Km 103 + 580, Front of Cogunan Elementary School Fence",
    status: "ok",
    batteryV: 12.6,
    batteryPct: 88,
    vibration: 0.03,
    gsmDbm: -75,
    screws: "All 12 Pin-in-Torx Secured",
    lastPing: "Just now",
    lampHours: 10.0,
    checkDaysAgo: 20
  },
  {
    id: 5,
    code: "POLE-05",
    name: "Daycare & Community Chapel",
    loc: "Km 103 + 700, Cogunan Chapel & Barangay Daycare Center",
    status: "ok",
    batteryV: 13.0,
    batteryPct: 98,
    vibration: 0.01,
    gsmDbm: -65,
    screws: "All 12 Pin-in-Torx Secured",
    lastPing: "3 mins ago",
    lampHours: 9.6,
    checkDaysAgo: 95
  },
  {
    id: 6,
    code: "POLE-06",
    name: "Irrigation Canal Bridge",
    loc: "Km 103 + 820, Cogunan River Irrigation Footbridge",
    status: "ok",
    batteryV: 12.7,
    batteryPct: 92,
    vibration: 0.04,
    gsmDbm: -78,
    screws: "All 12 Pin-in-Torx Secured",
    lastPing: "Just now",
    lampHours: 9.9,
    checkDaysAgo: 33
  },
  {
    id: 7,
    code: "POLE-07",
    name: "Sitio Ilaya Crossroads",
    loc: "Km 103 + 950, Feeder Road entering Agricultural Sitio Ilaya",
    status: "ok",
    batteryV: 12.8,
    batteryPct: 93,
    vibration: 0.02,
    gsmDbm: -74,
    screws: "All 12 Pin-in-Torx Secured",
    lastPing: "4 mins ago",
    lampHours: 8.7,
    checkDaysAgo: 58
  },
  {
    id: 8,
    code: "POLE-08",
    name: "Covered Basketball Court",
    loc: "Km 104 + 080, Cogunan Multi-Purpose Covered Court",
    status: "ok",
    batteryV: 12.9,
    batteryPct: 95,
    vibration: 0.02,
    gsmDbm: -69,
    screws: "All 12 Pin-in-Torx Secured",
    lastPing: "Just now",
    lampHours: 10.0,
    checkDaysAgo: 8
  },
  {
    id: 9,
    code: "POLE-09",
    name: "Sitio Ibaba Mango Grove",
    loc: "Km 104 + 200, Dark Road Stretch near Mango Plantation",
    status: "ok",
    batteryV: 12.6,
    batteryPct: 89,
    vibration: 0.02,
    gsmDbm: -82,
    screws: "All 12 Pin-in-Torx Secured",
    lastPing: "1 min ago",
    lampHours: 9.8,
    checkDaysAgo: 66
  },
  {
    id: 10,
    code: "POLE-10",
    name: "Municipal Boundary Arch",
    loc: "Km 104 + 350, Nasugbu-Cogunan Barangay Boundary Arch",
    status: "ok",
    batteryV: 12.8,
    batteryPct: 94,
    vibration: 0.01,
    gsmDbm: -71,
    screws: "All 12 Pin-in-Torx Secured",
    lastPing: "Just now",
    lampHours: 9.9,
    checkDaysAgo: 101
  }
];

// Active Pre-Registered Maintenance Work Orders
let MAINTENANCE_ORDERS = [
  {
    id: "WO-2026-081",
    poleId: 2,
    poleCode: "POLE-02",
    technician: "Engr. Jared Jeffrey Abellera",
    task: "Quarterly Solar Panel Cleaning & Dust Wipe",
    bitId: "Bit #1 (Jared Abellera)",
    validUntil: "Today, 22:00 PHT",
    active: true,
    loggedAt: "18:30 PHT"
  }
];

// Incident & Tamper Alert Queue
let ALERT_QUEUE = [
  {
    id: "ALT-1001",
    poleId: 2,
    poleCode: "POLE-02",
    level: 1,
    title: "Quarterly Maintenance Sensor Trip",
    desc: "Cage access panel opened for panel wiping.",
    timestamp: "18:35 PHT",
    isAuthorized: true,
    smsSent: "SMS to Maintenance Office (+63 917 555 1234)",
    status: "Resolved (Logged Work)"
  }
];

// Live Activity Feed Items (Inspired by Inspo 1)
let ACTIVITY_STREAM = [
  {
    id: 1,
    dotColor: "purple",
    title: "Unit 02: Authorized Work in Progress",
    desc: "Engr. Jared Abellera started solar panel dust wiping.",
    time: "18:30 PHT"
  },
  {
    id: 2,
    dotColor: "blue",
    title: "SIM800L 24hr Daily Status SMS",
    desc: "All 10 streetlights transmitted daily healthy status ping.",
    time: "18:00 PHT"
  },
  {
    id: 3,
    dotColor: "blue",
    title: "Dusk Sensor Transition",
    desc: "Charge controllers switched LED fixtures to dusk standby.",
    time: "17:45 PHT"
  }
];

// App State
let selectedPoleId = 1;
let soundEnabled = true;
let audioCtx = null;
let currentTab = "overview";
let sessionUser = {
  name: "Tanod Duty Officer",
  role: "Barangay Police & Security"
};

// ==========================================
// 2. AUDIO SIREN SYNTHESIZER (WEB AUDIO API)
// ==========================================
function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
}

function playToneAlert(level) {
  if (!soundEnabled) return;
  try {
    initAudio();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (level === 1) {
      // Gentle double chirp for Level 1
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.15);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (level === 2) {
      // Rapid warning beep
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.setValueAtTime(850, now + 0.15);
      osc.frequency.setValueAtTime(650, now + 0.3);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (level === 3) {
      // Urgent police siren for Priority Infiltration / Theft
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(900, now);
      osc.frequency.linearRampToValueAtTime(450, now + 0.35);
      osc.frequency.linearRampToValueAtTime(900, now + 0.7);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.75);
      osc.start(now);
      osc.stop(now + 0.75);
    }
  } catch (e) {
    console.warn("Audio alert failed:", e);
  }
}

function toggleAudioSiren() {
  soundEnabled = !soundEnabled;
  const icon = document.getElementById("soundIcon");
  if (soundEnabled) {
    icon.className = "ph-bold ph-speaker-high";
    showToast("Alert siren audio activated", "success");
    playToneAlert(1);
  } else {
    icon.className = "ph-bold ph-speaker-slash";
    showToast("Alert siren audio muted", "warn");
  }
}

// ==========================================
// 3. AUTHENTICATION & LOGIN LOGIC
// ==========================================
function handleLoginSubmit(e) {
  e.preventDefault();
  const roleSelect = document.getElementById("loginRole").value;
  let roleTitle = "Barangay Security Desk";
  if (roleSelect.includes("Jared")) roleTitle = "Maintenance Lead";
  if (roleSelect.includes("Captain")) roleTitle = "Executive LGU Office";

  doLogin(roleSelect, roleTitle);
}

function quickSelectRole(name, roleTitle) {
  doLogin(name, roleTitle);
}

function toggleLoginPasscode(btn) {
  const input = document.getElementById("loginPasscode");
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

  const uName = document.getElementById("navUserName");
  if (uName) uName.textContent = name;
  const uRole = document.getElementById("navUserRole");
  if (uRole) uRole.textContent = roleTitle;

  // Set avatar initials
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const av1 = document.getElementById("avatarInitials");
  const av2 = document.getElementById("headerAvatarCircle");
  if (av1) av1.textContent = initials || "TO";
  if (av2) av2.textContent = initials || "TO";

  // Hide login overlay, show app shell
  const overlay = document.getElementById("loginOverlay");
  if (overlay) {
    overlay.classList.add("hidden");
    overlay.style.display = "none";
  }
  const shell = document.getElementById("appShell");
  if (shell) shell.style.display = "flex";

  initAudio();
  showToast(`Welcome, ${name}! Logged into Cogunan Solar Console.`, "success");

  // Initialize UI & 3D scene
  initThreeJsScene();
  renderAll();
}

function logoutSession() {
  const overlay = document.getElementById("loginOverlay");
  if (overlay) {
    overlay.classList.remove("hidden");
    overlay.style.display = "flex";
  }
  showToast("Logged out of PaneLock portal", "info");
}

// ==========================================
// 4. RENDERING & UI SYNC
// ==========================================
function renderAll() {
  renderFloatingCard();
  renderFleetPerformance();
  renderTelemetryWaveform();
  renderActivityStream();
  renderFleetGrid();
  renderAlertTable();
  renderMaintenanceTable();
  populateDropdowns();
  updateCriticalBanner();
}

// Updates floating glassmorphic card over the 3D viewport
function renderFloatingCard() {
  const p = POLES.find(x => x.id === selectedPoleId) || POLES[0];
  if (!p) return;

  const floatPoleId = document.getElementById("floatPoleId");
  if (floatPoleId) floatPoleId.textContent = `Unit ${String(p.id).padStart(2, '0')}`;

  const floatPoleLoc = document.getElementById("floatPoleLoc");
  if (floatPoleLoc) floatPoleLoc.textContent = p.name;

  const floatBattery = document.getElementById("floatBattery");
  if (floatBattery) floatBattery.textContent = `${p.batteryV}V (${p.batteryPct}%)`;

  const floatCageStatus = document.getElementById("floatCageStatus");
  if (floatCageStatus) {
    if (p.status === 'priority') {
      floatCageStatus.style.color = "var(--status-priority)";
      floatCageStatus.textContent = "BREACHED / CUT";
    } else if (p.status === 'l2') {
      floatCageStatus.style.color = "var(--status-level-2)";
      floatCageStatus.textContent = "TAMPER MOVEMENT";
    } else if (p.status === 'maint') {
      floatCageStatus.style.color = "var(--brand-primary)";
      floatCageStatus.textContent = "Permitted Service";
    } else {
      floatCageStatus.style.color = "var(--status-ok)";
      floatCageStatus.textContent = "Tamper-Proof Locked";
    }
  }

  const floatVib = document.getElementById("floatVibration");
  if (floatVib) floatVib.textContent = `${p.vibration.toFixed(2)} g`;

  const floatGsm = document.getElementById("floatGsm");
  if (floatGsm) floatGsm.textContent = `${p.gsmDbm} dBm`;

  const floatScrews = document.getElementById("floatScrews");
  if (floatScrews) floatScrews.textContent = p.status === 'priority' ? 'BREACHED / REMOVED' : p.status === 'l2' ? '8/12 Torx Tampered' : '12/12 Torx Locked';

  const restoreText = document.getElementById("restoreUnitText");
  if (restoreText) restoreText.textContent = `Show Unit ${String(p.id).padStart(2, '0')} Details`;

  const pill = document.getElementById("floatStatusPill");
  if (pill) {
    pill.className = `status-pill ${p.status}`;
    if (p.status === 'ok') pill.textContent = "● SECURE";
    else if (p.status === 'l1') pill.textContent = "▲ VIBRATION (L1)";
    else if (p.status === 'l2') pill.textContent = "▲ CAGE BREACH (L2)";
    else if (p.status === 'priority') pill.textContent = "● PRIORITY: THEFT";
    else if (p.status === 'maint') pill.textContent = "● WORK IN PROGRESS";
  }

  // Update telemetry Card 3: Cage Fasteners & Mesh Status
  const teleFastVal = document.getElementById("teleFastenersVal");
  const teleFastFill = document.getElementById("teleFastenersFill");
  if (teleFastVal) {
    if (p.status === 'priority') {
      teleFastVal.innerHTML = `0 / 12 <span class="tele-val-unit">Compromised</span>`;
      if (teleFastFill) {
        teleFastFill.style.width = "0%";
        teleFastFill.style.background = "var(--status-priority)";
      }
    } else if (p.status === 'l2') {
      teleFastVal.innerHTML = `8 / 12 <span class="tele-val-unit">Tampered</span>`;
      if (teleFastFill) {
        teleFastFill.style.width = "65%";
        teleFastFill.style.background = "var(--status-level-2)";
      }
    } else {
      teleFastVal.innerHTML = `12 / 12 <span class="tele-val-unit">Torx Locked</span>`;
      if (teleFastFill) {
        teleFastFill.style.width = "100%";
        teleFastFill.style.background = "var(--brand-primary)";
      }
    }
  }

  // Update telemetry Card 1: SW-420 Vibration
  const teleVibVal = document.getElementById("teleVibVal");
  if (teleVibVal) teleVibVal.innerHTML = `${p.vibration.toFixed(2)} <span class="tele-val-unit">g</span>`;
  const teleVibBadge = document.getElementById("teleVibBadge");
  if (teleVibBadge) {
    if (p.vibration > 0.5) {
      teleVibBadge.className = "tele-badge";
      teleVibBadge.style.background = "var(--status-priority-soft)";
      teleVibBadge.style.color = "var(--status-priority)";
      teleVibBadge.textContent = "● CRITICAL VIBRATION";
    } else if (p.vibration > 0.08) {
      teleVibBadge.className = "tele-badge";
      teleVibBadge.style.background = "var(--status-level-1-soft)";
      teleVibBadge.style.color = "var(--status-level-1)";
      teleVibBadge.textContent = "● VIBRATION ACTIVE";
    } else {
      teleVibBadge.className = "tele-badge optimal";
      teleVibBadge.style.background = "";
      teleVibBadge.style.color = "";
      teleVibBadge.textContent = "● Calm / Normal";
    }
  }

  // Gracefully guard deprecated simulated battery telemetry if still queried
  const teleBatVal = document.getElementById("teleBatteryVal");
  if (teleBatVal) teleBatVal.innerHTML = `${p.batteryV} <span class="tele-val-unit">V / LiFePO4</span>`;
  const teleBatSub = document.getElementById("teleBatterySub");
  if (teleBatSub) teleBatSub.textContent = `${p.batteryPct}% Capacity • 32 Hrs Remaining`;
  const teleBatFill = document.getElementById("teleBatteryFill");
  if (teleBatFill) teleBatFill.style.width = `${p.batteryPct}%`;
}

// Toggle or hide/show floating unit 3D card
function toggleFloatingUnitCard(forceState) {
  const card = document.getElementById("floatingUnitCard");
  const restoreBtn = document.getElementById("btnFloatingUnitRestore");
  const icon = document.getElementById("toggleCardIcon");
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

// Updates Fleet Performance stacked bar & legend (Inspired by Inspo 1)
function renderFleetPerformance() {
  const total = POLES.length;
  const okCnt = POLES.filter(p => p.status === 'ok').length;
  const l1Cnt = POLES.filter(p => p.status === 'l1').length;
  const l2Cnt = POLES.filter(p => p.status === 'l2').length;
  const priorityCnt = POLES.filter(p => p.status === 'priority').length;
  const maintCnt = POLES.filter(p => p.status === 'maint').length;

  document.getElementById("kpiBigTotal").textContent = total;
  document.getElementById("cntOk").textContent = okCnt;
  document.getElementById("cntL1").textContent = l1Cnt;
  document.getElementById("cntPriority").textContent = l2Cnt + priorityCnt;
  document.getElementById("cntMaint").textContent = maintCnt;

  document.getElementById("segOk").style.width = `${(okCnt / total) * 100}%`;
  document.getElementById("segL1").style.width = `${(l1Cnt / total) * 100}%`;
  document.getElementById("segL2").style.width = `${(l2Cnt / total) * 100}%`;
  document.getElementById("segPriority").style.width = `${(priorityCnt / total) * 100}%`;
  document.getElementById("segMaint").style.width = `${(maintCnt / total) * 100}%`;

  // Rail badge count & top header tab badge
  const activeBreaches = l1Cnt + l2Cnt + priorityCnt;
  const badge = document.getElementById("railAlertCount");
  const topBadge = document.getElementById("topAlertDot");

  if (activeBreaches > 0) {
    if (badge) { badge.textContent = activeBreaches; badge.classList.remove("hidden"); }
    if (topBadge) { topBadge.textContent = activeBreaches; topBadge.classList.remove("hidden"); }
  } else {
    if (badge) badge.classList.add("hidden");
    if (topBadge) topBadge.classList.add("hidden");
  }
}

// Generates dynamic SVG oscillator waveform for Card 4
function renderTelemetryWaveform() {
  const p = POLES.find(x => x.id === selectedPoleId) || POLES[0];
  const svg = document.getElementById("teleVibSvg");
  svg.innerHTML = "";

  const barCount = 28;
  const baseAmp = p.vibration > 0.4 ? 18 : p.vibration > 0.08 ? 10 : 3;
  const color = p.status === 'priority' ? '#ef4444' : p.status === 'l2' ? '#f97316' : p.status === 'l1' ? '#f59e0b' : '#3b82f6';

  let rects = "";
  for (let i = 0; i < barCount; i++) {
    const x = (i / barCount) * 100;
    const h = Math.max(3, Math.min(36, Math.sin(i * 0.7) * baseAmp + (Math.random() * baseAmp)));
    const y = 20 - (h / 2);
    rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="2.4" height="${h.toFixed(1)}" rx="1.2" fill="${color}" opacity="0.85"/>`;
  }
  svg.innerHTML = rects;
}

// Renders the live activity stream on the right
function renderActivityStream() {
  const list = document.getElementById("activityStreamList");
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

// Fleet Grid Tab
function renderFleetGrid(filter = 'all') {
  const container = document.getElementById("fleetGridContainer");
  if (!container) return;
  container.innerHTML = "";

  const filtered = POLES.filter(p => {
    if (filter === 'alert') return p.status === 'l1' || p.status === 'l2' || p.status === 'priority';
    if (filter === 'maint') return p.status === 'maint';
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align:center; padding: 4rem 1rem; color:var(--ink-muted);">
        <i class="ph-bold ph-check-circle" style="font-size:2.5rem; color:var(--status-normal);"></i>
        <p style="margin-top:0.5rem; font-weight:600;">No streetlight poles matching this filter.</p>
      </div>
    `;
    return;
  }

  filtered.forEach(p => {
    const card = document.createElement("div");
    let borderClass = "";
    if (p.status === 'l1' || p.status === 'l2') borderClass = "border-warn";
    if (p.status === 'priority') borderClass = "border-breach";

    card.className = `pole-card-refined ${borderClass}`;
    card.onclick = (e) => {
      if (e.target.closest("button")) return;
      selectPole(p.id);
      switchMainTab('overview');
    };

    let pillClass = p.status;
    let pillText = "● SECURE";
    let trackFillColor = "var(--status-normal)";
    let trackWidth = "100%";

    if (p.status === 'l1') {
      pillText = "▲ LEVEL 1: VIBRATION";
      trackFillColor = "var(--status-level-1)";
      trackWidth = "70%";
    } else if (p.status === 'l2') {
      pillText = "▲ LEVEL 2: BREACH";
      trackFillColor = "var(--status-level-2)";
      trackWidth = "40%";
    } else if (p.status === 'priority') {
      pillText = "● PRIORITY: THEFT";
      trackFillColor = "var(--status-priority)";
      trackWidth = "10%";
    } else if (p.status === 'maint') {
      pillText = "● IN MAINTENANCE";
      trackFillColor = "var(--status-maint)";
      trackWidth = "100%";
    }

    card.innerHTML = `
      <div>
        <div class="card-top-row">
          <div class="pole-title-group">
            <i class="ph-bold ph-sun-dim"></i>
            <h4>${p.code}</h4>
          </div>
          <span class="status-pill ${pillClass}">${pillText}</span>
        </div>

        <div class="pole-road-loc">
          <i class="ph ph-map-pin"></i>
          <span>${p.loc}</span>
        </div>

        <div class="cage-integrity-bar">
          <div class="cage-bar-labels">
            <span>Cage Physical Integrity:</span>
            <strong>${p.screws}</strong>
          </div>
          <div class="track-outer">
            <div class="track-inner" style="width:${trackWidth}; background:${trackFillColor};"></div>
          </div>
        </div>

        <div class="card-metrics-grid">
          <div class="metric-cell">
            <span>SW-420 Sensor</span>
            <strong>${p.vibration.toFixed(2)} g</strong>
          </div>
          <div class="metric-cell">
            <span>SIM800L Signal</span>
            <strong>${p.gsmDbm} dBm</strong>
          </div>
          <div class="metric-cell">
            <span>Solar Battery</span>
            <strong>${p.batteryV}V (${p.batteryPct}%)</strong>
          </div>
          <div class="metric-cell">
            <span>Quarterly Check</span>
            <strong>${p.checkDaysAgo} Days Ago</strong>
          </div>
        </div>
      </div>

      <div class="card-footer-actions">
        <span class="card-ping-time"><i class="ph ph-clock"></i> ${p.lastPing}</span>
        <div class="card-sim-btns">
          <button class="btn-card-sim" title="Simulate Level 1 (Vibration)" onclick="triggerPoleSimAction(${p.id}, 1)">
            <i class="ph-bold ph-wave-sine"></i>
          </button>
          <button class="btn-card-sim" title="Simulate Level 2 (Breach)" onclick="triggerPoleSimAction(${p.id}, 2)">
            <i class="ph-bold ph-warning"></i>
          </button>
          <button class="btn-card-sim" title="Simulate Priority Alert" onclick="triggerPoleSimAction(${p.id}, 3)">
            <i class="ph-bold ph-warning-octagon"></i>
          </button>
          <button class="btn-card-sim" title="Reset to Secure" onclick="resetPoleAction(${p.id})">
            <i class="ph-bold ph-arrows-clockwise"></i>
          </button>
        </div>
      </div>
    `;

    container.appendChild(card);
  });
}

function filterFleetGrid(filter, btn) {
  document.querySelectorAll(".filter-tab-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderFleetGrid(filter);
}

// Alerts & Incident Center Table
function renderAlertTable() {
  const tbody = document.getElementById("alertTableBody");
  tbody.innerHTML = "";

  if (ALERT_QUEUE.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center; padding: 3rem 1rem; color:var(--ink-muted);">
          <i class="ph-bold ph-shield-check" style="font-size:2rem; color:var(--status-normal);"></i>
          <p style="margin-top:0.4rem; font-weight:600;">No active breaches. All 10 PaneLock cages secure.</p>
        </td>
      </tr>
    `;
    return;
  }

  ALERT_QUEUE.forEach(alert => {
    const tr = document.createElement("tr");

    let sevPill = `<span class="status-pill l1">LEVEL 1</span>`;
    if (alert.level === 2) sevPill = `<span class="status-pill l2">LEVEL 2</span>`;
    if (alert.level === 3) sevPill = `<span class="status-pill priority">PRIORITY</span>`;

    const pole = POLES.find(p => p.id === alert.poleId);
    const loc = pole ? pole.name : "Barangay Cogunan Road";

    const authPill = alert.isAuthorized
      ? `<span class="status-pill ok"><i class="ph-bold ph-check"></i> Authorized (Logged)</span>`
      : `<span class="status-pill priority"><i class="ph-bold ph-warning"></i> UNREGISTERED TAMPER</span>`;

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
    } else {
      actionBtn = `
        <div style="display:inline-flex; align-items:center; gap:0.4rem; flex-wrap:wrap;">
          ${!alert.isAuthorized ? `
            <button class="btn btn-sm btn-danger" onclick="openDispatchModalForAlert('${alert.id}')" title="Dispatch Tanod Mobile Patrol">
              <i class="ph-bold ph-police-car"></i> Dispatch
            </button>
          ` : ''}
          <button class="btn btn-sm btn-success" onclick="resolveIncident('${alert.id}')" title="Mark physical cage checked, fixed, and re-arm pole to secure">
            <i class="ph-bold ph-check-circle"></i> Mark Fixed
          </button>
        </div>
      `;
    }

    tr.innerHTML = `
      <td>${sevPill}</td>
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
  const tbody = document.getElementById("maintenanceTableBody");
  tbody.innerHTML = "";

  if (MAINTENANCE_ORDERS.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center; padding: 2.5rem 1rem; color:var(--ink-muted);">
          No active or past maintenance work logged yet.
        </td>
      </tr>
    `;
    return;
  }

  MAINTENANCE_ORDERS.forEach(order => {
    const tr = document.createElement("tr");

    const statusPill = order.active
      ? `<span class="status-pill maint"><i class="ph-bold ph-circle-notch"></i> Active Window</span>`
      : `<span class="status-pill ok"><i class="ph-bold ph-check"></i> Completed</span>`;

    const action = order.active
      ? `<button class="btn btn-sm btn-outline" onclick="completeWorkOrder('${order.id}')"><i class="ph-bold ph-lock-key"></i> Lock & Complete</button>`
      : `<span style="font-size:0.75rem; color:var(--ink-dim);">Archived</span>`;

    tr.innerHTML = `
      <td style="font-family:var(--font-mono); font-weight:700;">${order.id}</td>
      <td><strong>${order.poleCode}</strong></td>
      <td>${order.technician}</td>
      <td>${order.task}</td>
      <td style="font-size:0.75rem; color:var(--ink-secondary);">${order.bitId}</td>
      <td style="font-size:0.75rem;">${order.validUntil}</td>
      <td>${statusPill}</td>
      <td>${action}</td>
    `;

    tbody.appendChild(tr);
  });
}

// Dropdown population
function populateDropdowns() {
  const simSel = document.getElementById("simTargetPoleSelect");
  const maintSel = document.getElementById("maintPoleSelect");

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
// 5. SIMULATION & FIELD HARDWARE ACTIONS
// ==========================================
function toggleSimDrawer() {
  document.getElementById("simDrawer").classList.toggle("open");
}

function onSimPoleChange(val) {
  selectPole(parseInt(val, 10));
}

function fireSimAlert(level) {
  const poleId = parseInt(document.getElementById("simTargetPoleSelect").value, 10);
  executeSimTrigger(poleId, level);
}

function triggerPoleSimAction(poleId, level) {
  executeSimTrigger(poleId, level);
}

function executeSimTrigger(poleId, level) {
  const p = POLES.find(x => x.id === poleId);
  if (!p) return;

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} PHT`;

  // Proposal rule: Check if active maintenance log exists for this pole
  const hasAuthLog = MAINTENANCE_ORDERS.some(o => o.poleId === poleId && o.active);

  let title = "";
  let desc = "";

  if (level === 1) {
    p.status = hasAuthLog ? 'maint' : 'l1';
    p.vibration = 0.16;
    title = `Level 1 Vibration at ${p.code}`;
    desc = `SW-420 sensor registered 0.16g. Incidental contact, wind gust, or light cage bump.`;
  } else if (level === 2) {
    p.status = hasAuthLog ? 'maint' : 'l2';
    p.vibration = 0.58;
    p.screws = hasAuthLog ? "Access Panel Opened (Permitted)" : "Torx Security Screws Being Tampered!";
    title = `Level 2: Sustained Cage Movement at ${p.code}`;
    desc = `Continuous movement detected on steel mesh frame. Suspected theft attempt in progress.`;
  } else if (level === 3) {
    p.status = 'priority';
    p.vibration = 1.35;
    p.batteryV = 0.0;
    p.batteryPct = 0;
    p.screws = "FORCED ENTRY / PANEL REMOVED";
    title = `PRIORITY: SOLAR PANEL INFILTRATED AT ${p.code}!`;
    desc = `Cage breached! Solar panel disconnected or power cut. Suspected theft in progress!`;
  }

  // Play audio alarm
  playToneAlert(level);

  // Add alert to queue
  const alertItem = {
    id: `ALT-${Date.now().toString().slice(-4)}`,
    poleId: p.id,
    poleCode: p.code,
    level: level,
    title: title,
    desc: desc,
    timestamp: timeStr,
    isAuthorized: hasAuthLog,
    smsSent: `SMS to Tanod Desk (+63 917 555 1234)`,
    status: hasAuthLog ? "Authorized Work (Safe)" : "Requires Tanod Dispatch"
  };

  ALERT_QUEUE.unshift(alertItem);

  // Add to Activity Stream
  ACTIVITY_STREAM.unshift({
    id: Date.now(),
    dotColor: hasAuthLog ? 'purple' : level === 3 ? 'red' : 'amber',
    title: `${p.code}: ${title}`,
    desc: desc,
    time: timeStr
  });

  selectPole(poleId);
  renderAll();

  if (hasAuthLog) {
    showToast(`Notice: Alert on ${p.code} matches active maintenance permit. False alarm suppressed.`, "info");
  } else {
    showToast(`ALERT LEVEL ${level} on ${p.code}! Automated SMS transmitted.`, "error");
    if (level >= 2) {
      showCriticalBanner(p.code, level, desc);
    }
  }
}

function resetPoleAction(poleId) {
  const p = POLES.find(x => x.id === poleId);
  if (!p) return;

  p.status = 'ok';
  p.vibration = 0.02;
  p.screws = "All 12 Pin-in-Torx Secured";
  p.batteryV = 12.8;
  p.batteryPct = 94;
  p.lastPing = "Just now";

  ALERT_QUEUE.forEach(a => {
    if (a.poleId === poleId) a.status = "Resolved";
  });

  hideCriticalBanner();
  showToast(`${p.code} re-armed to Secure status.`, "success");
  renderAll();
}

function fireSimHeartbeat() {
  POLES.forEach(p => {
    p.lastPing = "Just now (SMS Verified)";
  });
  showToast("SIM800L Daily 24hr Heartbeat received from all 10 streetlights! 100% online.", "success");
  renderAll();
}

function showCriticalBanner(code, level, msg) {
  const banner = document.getElementById("criticalBanner");
  document.getElementById("bannerTitle").textContent = `ALERT LEVEL ${level}: ACTIVE BREACH AT ${code}`;
  document.getElementById("bannerDesc").textContent = msg;
  banner.classList.remove("hidden");
}

function hideCriticalBanner() {
  document.getElementById("criticalBanner").classList.add("hidden");
}

function updateCriticalBanner() {
  const urgent = ALERT_QUEUE.find(a => !a.isAuthorized && a.status !== 'Resolved' && a.level >= 2);
  if (urgent) {
    showCriticalBanner(urgent.poleCode, urgent.level, urgent.desc);
  } else {
    hideCriticalBanner();
  }
}

// ==========================================
// 6. MAINTENANCE & WORK ORDERS
// ==========================================
function openNewLogModal() {
  document.getElementById("maintPoleSelect").value = selectedPoleId;
  document.getElementById("maintModal").classList.remove("hidden");
}

function closeMaintModal() {
  document.getElementById("maintModal").classList.add("hidden");
}

function submitNewMaintenance(e) {
  e.preventDefault();
  const poleId = parseInt(document.getElementById("maintPoleSelect").value, 10);
  const tech = document.getElementById("maintTechInput").value;
  const task = document.getElementById("maintTaskSelect").value;
  const bit = document.getElementById("maintBitSelect").value;
  const hours = document.getElementById("maintDurationSelect").value;

  const pole = POLES.find(p => p.id === poleId);

  const newOrder = {
    id: `WO-2026-${Math.floor(Math.random() * 800) + 100}`,
    poleId: poleId,
    poleCode: pole ? pole.code : `POLE-${poleId}`,
    technician: tech,
    task: task,
    bitId: bit,
    validUntil: `Next ${hours} Hours`,
    active: true,
    loggedAt: "Just now"
  };

  MAINTENANCE_ORDERS.unshift(newOrder);

  if (pole && pole.status === 'ok') {
    pole.status = 'maint';
    pole.screws = "Permitted Maintenance Window";
  }

  closeMaintModal();
  showToast(`Work order registered for ${pole.code}. Driver bit: ${bit}.`, "success");
  renderAll();
}

function completeWorkOrder(orderId) {
  const order = MAINTENANCE_ORDERS.find(o => o.id === orderId);
  if (order) {
    order.active = false;
    const p = POLES.find(x => x.id === order.poleId);
    if (p && p.status === 'maint') {
      p.status = 'ok';
      p.screws = "All 12 Pin-in-Torx Secured";
    }
    showToast(`Work order ${orderId} closed. Pole re-armed.`, "info");
    renderAll();
  }
}

// ==========================================
// 7. TANOD DISPATCH & TRIAGE
// ==========================================
let dispatchTargetAlertId = null;

function openDispatchModal() {
  const urgent = ALERT_QUEUE.find(a => !a.isAuthorized && a.status !== 'Resolved');
  openDispatchModalForAlert(urgent ? urgent.id : null);
}

function openDispatchModalForAlert(alertId) {
  dispatchTargetAlertId = alertId;
  const alert = ALERT_QUEUE.find(a => a.id === alertId);
  const poleId = alert ? alert.poleId : selectedPoleId;
  const pole = POLES.find(p => p.id === poleId);

  document.getElementById("dispatchModalTarget").textContent = `Target: ${pole ? pole.code : 'POLE-04'}`;
  document.getElementById("dispatchModalLocation").textContent = pole ? pole.loc : "Cogunan Rural Road Segment";

  document.getElementById("dispatchModal").classList.remove("hidden");
}

function closeDispatchModal() {
  document.getElementById("dispatchModal").classList.add("hidden");
}

function confirmTanodDispatch() {
  const unit = document.getElementById("dispatchUnitSelect").value;
  const alert = ALERT_QUEUE.find(a => a.id === dispatchTargetAlertId);

  if (alert) {
    alert.status = `Dispatched (${unit})`;
    alert.smsSent = `DISPATCHED: ${unit} on route`;
  }

  closeDispatchModal();
  hideCriticalBanner();
  showToast(`URGENT: ${unit} dispatched! Radio & SMS broadcast sent.`, "error");
  renderAll();
}

function resolveIncident(alertId) {
  const alert = ALERT_QUEUE.find(a => a.id === alertId);
  if (alert) {
    alert.status = "Resolved";
    const p = POLES.find(x => x.id === alert.poleId);
    if (p) resetPoleAction(p.id);
  }
}

function clearResolvedIncidents() {
  ALERT_QUEUE = ALERT_QUEUE.filter(a => a.status !== 'Resolved' && !a.status.includes('Resolved'));
  showToast("Resolved incident records cleared from active view.", "info");
  renderAll();
}

// ==========================================
// 8. TAB NAVIGATION SYSTEM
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
// 9. THREE.JS 3D STREET & TWIN SCENE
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
      if (p.status === 'l1') colorHex = 0xf59e0b;
      if (p.status === 'l2') colorHex = 0xf97316;
      if (p.status === 'priority') colorHex = 0xef4444;
      if (p.status === 'maint') colorHex = 0x8b5cf6;

      item.cage.material.color.setHex(colorHex);

      const isSelected = p.id === selectedPoleId;
      const isBreached = p.status === 'priority' || p.status === 'l2';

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
// TIME OF DAY & DARK MODE SIMULATOR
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

  // Weather pill in header
  const weatherWidget = document.querySelector(".weather-widget-clean");
  if (weatherWidget) {
    if (mode === 'day') {
      weatherWidget.innerHTML = `<i class="ph-bold ph-sun" style="color:#f59e0b;"></i><span>29°C</span>`;
      weatherWidget.title = "Day: 12:00 PM • Solar Noon (Panels Peak Charging • Light UI)";
    } else if (mode === 'afternoon') {
      weatherWidget.innerHTML = `<i class="ph-bold ph-sun-horizon" style="color:#f97316;"></i><span>27°C</span>`;
      weatherWidget.title = "Afternoon: 5:00 PM • Golden Hour (Sunset Transition)";
    } else if (mode === 'evening') {
      weatherWidget.innerHTML = `<i class="ph-bold ph-cloud-moon" style="color:#818cf8;"></i><span>24°C</span>`;
      weatherWidget.title = "Evening: 6:30 PM • Dusk (Streetlight LEDs ON • Dark Mode UI)";
    }
  }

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
  const railBadge   = document.getElementById('railAlertCount');
  if (!railBadge) {
    if (document.readyState !== 'complete') {
      window.addEventListener('load', patchMobileBadge);
    }
    return;
  }
  const observer = new MutationObserver(() => {
    const hidden = railBadge.classList.contains('hidden');
    const count  = railBadge.textContent;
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
