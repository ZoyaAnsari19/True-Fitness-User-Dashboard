"use client";
/* eslint-disable @next/next/no-img-element -- external demo avatars & Unsplash URLs */

import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

function animateCount(el: HTMLElement, target: number, suffix: string, duration = 1200) {
  const start = performance.now();
  const from = 0;
  const frame = (now: number) => {
    const p = Math.min(1, (now - start) / duration);
    const v = Math.round(from + (target - from) * easeOutCubic(p));
    el.textContent = `${v}${suffix}`;
    if (p < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function setupProgressRings(root: HTMLElement) {
  root.querySelectorAll<SVGCircleElement>(".ring-fg[data-pct]").forEach((circle) => {
    const pct = Number(circle.dataset.pct ?? "0");
    const r = Number(circle.getAttribute("r") ?? "68");
    const c = 2 * Math.PI * r;
    circle.style.strokeDasharray = String(c);
    circle.style.strokeDashoffset = String(c * (1 - pct / 100));
  });
}

function setupCharts(root: HTMLElement) {
  const charts: Chart[] = [];
  const weekly = root.querySelector<HTMLCanvasElement>("#weeklyChart");
  if (weekly) {
    charts.push(
      new Chart(weekly, {
        type: "line",
        data: {
          labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
          datasets: [
            {
              label: "Burned",
              data: [420, 510, 390, 600, 580, 720, 640],
              tension: 0.35,
              borderColor: "#22d3ee",
              backgroundColor: "rgba(34,211,238,0.12)",
              fill: true,
            },
            {
              label: "Target",
              data: [550, 550, 550, 550, 550, 550, 550],
              tension: 0.2,
              borderColor: "#39ff14",
              borderDash: [6, 6],
              fill: false,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(148,163,184,0.08)" } },
            y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(148,163,184,0.08)" } },
          },
        },
      }),
    );
  }

  const month = root.querySelector<HTMLCanvasElement>("#monthChart");
  if (month) {
    charts.push(
      new Chart(month, {
        type: "bar",
        data: {
          labels: ["W1", "W2", "W3", "W4"],
          datasets: [
            {
              label: "kcal",
              data: [11800, 12450, 13200, 12880],
              backgroundColor: ["rgba(34,211,238,0.55)", "rgba(57,255,20,0.45)", "rgba(168,85,247,0.5)", "rgba(34,211,238,0.55)"],
              borderRadius: 8,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: "#94a3b8" }, grid: { display: false } },
            y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(148,163,184,0.08)" } },
          },
        },
      }),
    );
  }

  const category = root.querySelector<HTMLCanvasElement>("#categoryChart");
  if (category) {
    charts.push(
      new Chart(category, {
        type: "doughnut",
        data: {
          labels: ["Strength", "Cardio", "HIIT", "Mobility"],
          datasets: [
            {
              data: [38, 28, 22, 12],
              backgroundColor: ["#22d3ee", "#f97316", "#a855f7", "#39ff14"],
              borderWidth: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom", labels: { color: "#cbd5e1", padding: 14 } } },
        },
      }),
    );
  }

  return () => charts.forEach((ch) => ch.destroy());
}

function buildCalendar(root: HTMLElement) {
  const el = root.querySelector("#calendar");
  if (!el) return;
  const year = 2026;
  const month = 4;
  const first = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const frag = document.createDocumentFragment();
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  names.forEach((n) => {
    const h = document.createElement("div");
    h.className = "cal-head";
    h.textContent = n;
    frag.appendChild(h);
  });
  for (let i = 0; i < first; i++) {
    const pad = document.createElement("div");
    pad.className = "cal-day cal-empty";
    frag.appendChild(pad);
  }
  const pattern: Array<"present" | "absent" | "off"> = ["present", "present", "absent", "present", "present", "off", "present"];
  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cal-day";
    const state = pattern[(d - 1) % pattern.length];
    cell.classList.add(`cal-${state}`);
    cell.textContent = String(d);
    frag.appendChild(cell);
  }
  el.replaceChildren(frag);
}

function showSection(root: HTMLElement, id: string) {
  root.querySelectorAll(".page-section").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `section-${id}`);
  });
  root.querySelectorAll(".nav-item").forEach((nav) => {
    nav.classList.toggle("active", nav.getAttribute("data-section") === id);
  });
}

function closeSidebar(root: HTMLElement) {
  root.querySelector(".sidebar")?.classList.remove("open");
  root.querySelector("#sidebarBackdrop")?.classList.remove("open");
}

export function MemberDashboard() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;

      const go = t.closest("[data-go]") as HTMLElement | null;
      if (go && root.contains(go)) {
        const id = go.getAttribute("data-go");
        if (id) {
          e.preventDefault();
          showSection(root, id);
          closeSidebar(root);
        }
        return;
      }

      const nav = t.closest("[data-section]") as HTMLElement | null;
      if (nav && root.contains(nav)) {
        const id = nav.getAttribute("data-section");
        if (!id || id === "logout") return;
        e.preventDefault();
        showSection(root, id);
        closeSidebar(root);
      }
    };

    root.querySelector("#sidebarToggle")?.addEventListener("click", () => {
      root.querySelector(".sidebar")?.classList.toggle("open");
      root.querySelector("#sidebarBackdrop")?.classList.toggle("open");
    });
    root.querySelector("#sidebarClose")?.addEventListener("click", () => closeSidebar(root));
    root.querySelector("#sidebarBackdrop")?.addEventListener("click", () => closeSidebar(root));

    root.addEventListener("click", onClick);

    root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      const raw = el.dataset.count;
      if (!raw) return;
      const target = Number(raw.replace(/,/g, ""));
      if (Number.isNaN(target)) return;
      const suffix = el.dataset.suffix ?? "";
      animateCount(el, target, suffix);
    });

    setupProgressRings(root);
    const destroyCharts = setupCharts(root);
    buildCalendar(root);

    let filled = 7;
    const bottles = root.querySelector("#waterBottles");
    const addWater = root.querySelector("#addWater");
    const onAddWater = () => {
      if (!bottles || filled >= 10) return;
      filled += 1;
      const b = bottles.querySelector(`.bottle:nth-child(${filled})`);
      b?.classList.add("filled");
    };
    addWater?.addEventListener("click", onAddWater);

    const toast = root.querySelector("#toast");
    const toastMsg = root.querySelector("#toastMsg");
    const showToast = (msg: string) => {
      if (toastMsg) toastMsg.textContent = msg;
      toast?.classList.add("show");
      window.setTimeout(() => toast?.classList.remove("show"), 2200);
    };

    const onSave = () => showToast("Profile saved");
    root.querySelector("#saveProfile")?.addEventListener("click", onSave);

    return () => {
      root.removeEventListener("click", onClick);
      addWater?.removeEventListener("click", onAddWater);
      root.querySelector("#saveProfile")?.removeEventListener("click", onSave);
      destroyCharts();
    };
  }, []);

  return (
    <div ref={rootRef} className="member-dashboard-root">
          <div id="app-root">
            {/* Animated Background Orbs */}
            <div className="bg-orbs" aria-hidden="true">
              <span className="orb orb-1"></span>
              <span className="orb orb-2"></span>
              <span className="orb orb-3"></span>
              <div className="grid-overlay"></div>
            </div>

            {/* Mobile sidebar backdrop */}
            <div className="sidebar-backdrop" id="sidebarBackdrop"></div>

            {/* ============ SIDEBAR ============ */}
            <aside className="sidebar" id="sidebar">
              <div className="sidebar-header">
                <a href="#" className="brand" data-section="dashboard">
                  <div className="brand-mark">
                    <i className="fa-solid fa-bolt"></i>
                  </div>
                  <div className="brand-text">
                    <span className="brand-name">TRUE<span>FITNESS</span></span>
                    <span className="brand-tag">Member Portal</span>
                  </div>
                </a>
                <button className="sidebar-close" id="sidebarClose" aria-label="Close sidebar">
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <nav className="sidebar-nav">
                <span className="nav-label">Main</span>
                <a href="#" className="nav-item active" data-section="dashboard">
                  <i className="fa-solid fa-gauge-high"></i><span>Dashboard</span>
                  <span className="nav-glow"></span>
                </a>
                <a href="#" className="nav-item" data-section="attendance">
                  <i className="fa-solid fa-calendar-check"></i><span>Daily Attendance</span>
                  <span className="nav-glow"></span>
                </a>
                <a href="#" className="nav-item" data-section="diet">
                  <i className="fa-solid fa-utensils"></i><span>Diet Plan</span>
                  <span className="nav-glow"></span>
                </a>
                <a href="#" className="nav-item" data-section="training">
                  <i className="fa-solid fa-dumbbell"></i><span>Exercise Training</span>
                  <span className="nav-glow"></span>
                </a>
                <a href="#" className="nav-item" data-section="coaching">
                  <i className="fa-solid fa-user-tie"></i><span>Personal Coaching</span>
                  <span className="nav-glow"></span>
                </a>
                <a href="#" className="nav-item" data-section="tracking">
                  <i className="fa-solid fa-chart-line"></i><span>Workout Tracking</span>
                  <span className="nav-glow"></span>
                </a>

                <span className="nav-label">Account</span>
                <a href="#" className="nav-item" data-section="membership">
                  <i className="fa-solid fa-id-card"></i><span>Membership</span>
                  <span className="nav-glow"></span>
                </a>
                <a href="#" className="nav-item" data-section="achievements">
                  <i className="fa-solid fa-trophy"></i><span>Achievements</span>
                  <span className="nav-glow"></span>
                </a>
                <a href="#" className="nav-item" data-section="profile">
                  <i className="fa-solid fa-gear"></i><span>Profile Settings</span>
                  <span className="nav-glow"></span>
                </a>
                <a href="#" className="nav-item nav-logout" data-section="logout">
                  <i className="fa-solid fa-arrow-right-from-bracket"></i><span>Logout</span>
                  <span className="nav-glow"></span>
                </a>
              </nav>

              <div className="sidebar-footer">
                <div className="upgrade-card">
                  <div className="upgrade-icon"><i className="fa-solid fa-crown"></i></div>
                  <h4>Go Premium</h4>
                  <p>Unlock personal coach, custom diet & elite training.</p>
                  <button className="btn-neon" data-go="membership">
                    <span>Upgrade</span><i className="fa-solid fa-arrow-right"></i>
                  </button>
                </div>
              </div>
            </aside>

            {/* ============ MAIN ============ */}
            <main className="main-area">
              {/* TOP NAVBAR */}
              <header className="topbar">
                <button className="icon-btn sidebar-toggle" id="sidebarToggle" aria-label="Open menu">
                  <i className="fa-solid fa-bars"></i>
                </button>

                <div className="topbar-welcome">
                  <h1>Welcome Back, <span className="grad-text">Alex</span></h1>
                  <p>
                    {"Let's crush today's goal — you're "}
                    <span className="accent-green">87%</span> there.
                  </p>
                </div>

                <div className="topbar-search">
                  <i className="fa-solid fa-magnifying-glass"></i>
                  <input type="text" placeholder="Search workouts, meals, coaches…" />
                  <span className="kbd">⌘K</span>
                </div>

                <div className="topbar-actions">
                  <span className="badge-membership">
                    <i className="fa-solid fa-crown"></i> PREMIUM
                  </span>
                  <button className="icon-btn" aria-label="Notifications">
                    <i className="fa-regular fa-bell"></i>
                    <span className="dot"></span>
                  </button>
                  <button className="icon-btn" aria-label="Messages">
                    <i className="fa-regular fa-comment"></i>
                  </button>
                  <div className="user-chip">
                    <div className="avatar">
                      <img src="https://i.pravatar.cc/100?img=15" alt="User avatar" />
                      <span className="status-online"></span>
                    </div>
                    <div className="user-info">
                      <span className="user-name">Alex Carter</span>
                      <span className="user-role">Premium Member</span>
                    </div>
                  </div>
                </div>
              </header>

              {/* ============ DASHBOARD CONTENT ============ */}
              <div className="content">

                {/* ========== SECTION: DASHBOARD ========== */}
                <section className="page-section active" id="section-dashboard">
                  <div className="section-head">
                    <div>
                      <span className="eyebrow"><i className="fa-solid fa-bolt"></i> Overview</span>
                      <h2>Your Fitness Snapshot</h2>
                      <p className="muted">Real-time progress across workouts, calories and goals.</p>
                    </div>
                    <div className="head-actions">
                      <button className="chip"><i className="fa-solid fa-calendar"></i> Today</button>
                      <button className="chip chip-active">This Week</button>
                      <button className="chip">This Month</button>
                    </div>
                  </div>

                  {/* Stat Cards */}
                  <div className="stats-grid">
                    <div className="stat-card grad-border">
                      <div className="stat-head">
                        <div className="stat-icon ic-blue"><i className="fa-solid fa-fire-flame-curved"></i></div>
                        <span className="trend up"><i className="fa-solid fa-arrow-up"></i> 12%</span>
                      </div>
                      <div className="stat-value" data-count="148">0</div>
                      <div className="stat-label">Total Workout Sessions</div>
                      <div className="stat-bar"><span style={{ width: '78%' }}></span></div>
                    </div>

                    <div className="stat-card grad-border">
                      <div className="stat-head">
                        <div className="stat-icon ic-orange"><i className="fa-solid fa-fire"></i></div>
                        <span className="trend up"><i className="fa-solid fa-arrow-up"></i> 8%</span>
                      </div>
                      <div className="stat-value" data-count="12480">0</div>
                      <div className="stat-label">Calories Burned (kcal)</div>
                      <div className="stat-bar"><span style={{ width: '65%' }}></span></div>
                    </div>

                    <div className="stat-card grad-border">
                      <div className="stat-head">
                        <div className="stat-icon ic-green"><i className="fa-solid fa-calendar-check"></i></div>
                        <span className="trend up"><i className="fa-solid fa-arrow-up"></i> 4%</span>
                      </div>
                      <div className="stat-value" data-count="92" data-suffix="%">0</div>
                      <div className="stat-label">Attendance Percentage</div>
                      <div className="stat-bar"><span style={{ width: '92%' }}></span></div>
                    </div>

                    <div className="stat-card grad-border">
                      <div className="stat-head">
                        <div className="stat-icon ic-purple"><i className="fa-solid fa-crown"></i></div>
                        <span className="pill pill-green">ACTIVE</span>
                      </div>
                      <div className="stat-value text-lg">Premium Plan</div>
                      <div className="stat-label">Valid till Dec 31, 2026</div>
                      <div className="stat-bar"><span style={{ width: '60%' }}></span></div>
                    </div>

                    <div className="stat-card grad-border">
                      <div className="stat-head">
                        <div className="stat-icon ic-cyan"><i className="fa-solid fa-bullseye"></i></div>
                        <span className="trend up"><i className="fa-solid fa-arrow-up"></i> 15%</span>
                      </div>
                      <div className="stat-value" data-count="87" data-suffix="%">0</div>
                      <div className="stat-label">Fitness Goal Progress</div>
                      <div className="stat-bar"><span style={{ width: '87%' }}></span></div>
                    </div>
                  </div>

                  {/* Charts + Quick Actions Row */}
                  <div className="dash-grid-2">
                    <div className="glass-card chart-card">
                      <div className="card-head">
                        <div>
                          <h3>Weekly Activity</h3>
                          <p className="muted">Calories burned vs target</p>
                        </div>
                        <div className="legend">
                          <span><i className="dot-blue"></i> Burned</span>
                          <span><i className="dot-green"></i> Target</span>
                        </div>
                      </div>
                      <div className="chart-wrap"><canvas id="weeklyChart"></canvas></div>
                    </div>

                    <div className="glass-card quick-actions-card">
                      <div className="card-head">
                        <div>
                          <h3>Quick Actions</h3>
                          <p className="muted">One-tap shortcuts</p>
                        </div>
                      </div>
                      <div className="qa-grid">
                        <button className="qa-btn">
                          <span className="qa-ic ic-green"><i className="fa-solid fa-fingerprint"></i></span>
                          <span className="qa-label">Mark Attendance</span>
                        </button>
                        <button className="qa-btn" data-go="training">
                          <span className="qa-ic ic-blue"><i className="fa-solid fa-play"></i></span>
                          <span className="qa-label">Start Workout</span>
                        </button>
                        <button className="qa-btn" data-go="diet">
                          <span className="qa-ic ic-orange"><i className="fa-solid fa-utensils"></i></span>
                          <span className="qa-label">View Diet Plan</span>
                        </button>
                        <button className="qa-btn" data-go="coaching">
                          <span className="qa-ic ic-purple"><i className="fa-solid fa-headset"></i></span>
                          <span className="qa-label">Contact Trainer</span>
                        </button>
                        <button className="qa-btn" data-go="membership">
                          <span className="qa-ic ic-cyan"><i className="fa-solid fa-crown"></i></span>
                          <span className="qa-label">Upgrade Plan</span>
                        </button>
                        <button className="qa-btn" data-go="tracking">
                          <span className="qa-ic ic-pink"><i className="fa-solid fa-chart-simple"></i></span>
                          <span className="qa-label">View Progress</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Today's Workout + Goal Ring */}
                  <div className="dash-grid-2">
                    <div className="glass-card">
                      <div className="card-head">
                        <div>
                          <h3>{"Today's Workout Plan"}</h3>
                          <p className="muted">Upper body — strength focus</p>
                        </div>
                        <button className="btn-ghost"><i className="fa-solid fa-ellipsis"></i></button>
                      </div>
                      <ul className="workout-list">
                        <li>
                          <span className="wl-ic ic-blue"><i className="fa-solid fa-dumbbell"></i></span>
                          <div className="wl-info"><strong>Bench Press</strong><span>4 sets × 10 reps</span></div>
                          <span className="wl-meta">12 min</span>
                          <span className="wl-check done"><i className="fa-solid fa-check"></i></span>
                        </li>
                        <li>
                          <span className="wl-ic ic-green"><i className="fa-solid fa-weight-hanging"></i></span>
                          <div className="wl-info"><strong>Overhead Press</strong><span>3 sets × 12 reps</span></div>
                          <span className="wl-meta">10 min</span>
                          <span className="wl-check done"><i className="fa-solid fa-check"></i></span>
                        </li>
                        <li>
                          <span className="wl-ic ic-orange"><i className="fa-solid fa-hand-fist"></i></span>
                          <div className="wl-info"><strong>Pull-ups</strong><span>4 sets × 8 reps</span></div>
                          <span className="wl-meta">8 min</span>
                          <span className="wl-check"><i className="fa-regular fa-circle"></i></span>
                        </li>
                        <li>
                          <span className="wl-ic ic-purple"><i className="fa-solid fa-person-running"></i></span>
                          <div className="wl-info"><strong>HIIT Cardio</strong><span>15 min interval</span></div>
                          <span className="wl-meta">15 min</span>
                          <span className="wl-check"><i className="fa-regular fa-circle"></i></span>
                        </li>
                      </ul>
                    </div>

                    <div className="glass-card ring-card">
                      <div className="card-head">
                        <div>
                          <h3>Goal Progress</h3>
                          <p className="muted">Lose 8 kg by August</p>
                        </div>
                      </div>
                      <div className="ring-wrap">
                        <svg className="progress-ring" viewBox="0 0 160 160">
                          <defs>
                            <linearGradient id="ringGradGoal" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#22d3ee" />
                              <stop offset="100%" stopColor="#39ff14" />
                            </linearGradient>
                          </defs>
                          <circle className="ring-bg" cx="80" cy="80" r="68" />
                          <circle className="ring-fg" cx="80" cy="80" r="68" data-pct="87" stroke="url(#ringGradGoal)" />
                        </svg>
                        <div className="ring-center">
                          <span className="ring-pct" data-count="87" data-suffix="%">0</span>
                          <span className="ring-label">On Track</span>
                        </div>
                      </div>
                      <div className="ring-stats">
                        <div><strong>5.2kg</strong><span>Lost</span></div>
                        <div><strong>2.8kg</strong><span>To Go</span></div>
                        <div><strong>78</strong><span>Days Left</span></div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* ========== SECTION: ATTENDANCE ========== */}
                <section className="page-section" id="section-attendance">
                  <div className="section-head">
                    <div>
                      <span className="eyebrow"><i className="fa-solid fa-calendar-check"></i> Attendance</span>
                      <h2>Daily Attendance</h2>
                      <p className="muted">Check-in records & monthly streak overview.</p>
                    </div>
                    <button className="btn-neon"><i className="fa-solid fa-fingerprint"></i> Check In Now</button>
                  </div>

                  <div className="dash-grid-3">
                    <div className="glass-card ring-card">
                      <div className="card-head"><h3>This Month</h3></div>
                      <div className="ring-wrap">
                        <svg className="progress-ring" viewBox="0 0 160 160">
                          <defs>
                            <linearGradient id="ringGradAttendance" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#22d3ee" />
                              <stop offset="100%" stopColor="#39ff14" />
                            </linearGradient>
                          </defs>
                          <circle className="ring-bg" cx="80" cy="80" r="68" />
                          <circle className="ring-fg" cx="80" cy="80" r="68" data-pct="92" stroke="url(#ringGradAttendance)" />
                        </svg>
                        <div className="ring-center">
                          <span className="ring-pct" data-count="92" data-suffix="%">0</span>
                          <span className="ring-label">Attendance</span>
                        </div>
                      </div>
                      <div className="ring-stats">
                        <div><strong>23</strong><span>Present</span></div>
                        <div><strong>2</strong><span>Absent</span></div>
                        <div><strong>18</strong><span>Streak</span></div>
                      </div>
                    </div>

                    <div className="glass-card span-2">
                      <div className="card-head">
                        <div><h3>Attendance Calendar</h3><p className="muted">May 2026</p></div>
                        <div className="legend">
                          <span><i className="dot-green"></i> Present</span>
                          <span><i className="dot-red"></i> Absent</span>
                          <span><i className="dot-gray"></i> Off</span>
                        </div>
                      </div>
                      <div className="calendar" id="calendar"></div>
                    </div>
                  </div>

                  <div className="glass-card">
                    <div className="card-head"><h3>Recent Check-ins</h3></div>
                    <div className="table-wrap">
                      <table className="data-table">
                        <thead>
                          <tr><th>Date</th><th>Check-in</th><th>Check-out</th><th>Duration</th><th>Status</th></tr>
                        </thead>
                        <tbody>
                          <tr><td>May 15, 2026</td><td>06:42 AM</td><td>08:10 AM</td><td>1h 28m</td><td><span className="pill pill-green">Present</span></td></tr>
                          <tr><td>May 14, 2026</td><td>07:05 AM</td><td>08:30 AM</td><td>1h 25m</td><td><span className="pill pill-green">Present</span></td></tr>
                          <tr><td>May 13, 2026</td><td>—</td><td>—</td><td>—</td><td><span className="pill pill-red">Absent</span></td></tr>
                          <tr><td>May 12, 2026</td><td>06:30 AM</td><td>08:00 AM</td><td>1h 30m</td><td><span className="pill pill-green">Present</span></td></tr>
                          <tr><td>May 11, 2026</td><td>07:15 AM</td><td>09:00 AM</td><td>1h 45m</td><td><span className="pill pill-green">Present</span></td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>

                {/* ========== SECTION: DIET ========== */}
                <section className="page-section" id="section-diet">
                  <div className="section-head">
                    <div>
                      <span className="eyebrow"><i className="fa-solid fa-utensils"></i> Nutrition</span>
                      <h2>{"Today's Diet Plan"}</h2>
                      <p className="muted">Macro-balanced meals curated by your nutritionist.</p>
                    </div>
                    <div className="head-actions">
                      <button className="chip chip-active">Today</button>
                      <button className="chip">Week</button>
                    </div>
                  </div>

                  <div className="diet-grid">
                    <div className="glass-card meal-card">
                      <div className="meal-top">
                        <span className="meal-ic ic-orange"><i className="fa-solid fa-mug-hot"></i></span>
                        <div><h3>Breakfast</h3><p className="muted">7:30 AM</p></div>
                        <span className="kcal">420 kcal</span>
                      </div>
                      <ul className="meal-list">
                        <li>Oatmeal with berries</li>
                        <li>2 boiled eggs</li>
                        <li>Almond butter toast</li>
                        <li>Green tea</li>
                      </ul>
                      <div className="macros">
                        <div><span>Protein</span><strong>28g</strong></div>
                        <div><span>Carbs</span><strong>52g</strong></div>
                        <div><span>Fat</span><strong>14g</strong></div>
                      </div>
                    </div>

                    <div className="glass-card meal-card">
                      <div className="meal-top">
                        <span className="meal-ic ic-green"><i className="fa-solid fa-bowl-food"></i></span>
                        <div><h3>Lunch</h3><p className="muted">1:00 PM</p></div>
                        <span className="kcal">620 kcal</span>
                      </div>
                      <ul className="meal-list">
                        <li>Grilled chicken breast</li>
                        <li>Quinoa & avocado</li>
                        <li>Steamed broccoli</li>
                        <li>Sparkling water</li>
                      </ul>
                      <div className="macros">
                        <div><span>Protein</span><strong>48g</strong></div>
                        <div><span>Carbs</span><strong>60g</strong></div>
                        <div><span>Fat</span><strong>18g</strong></div>
                      </div>
                    </div>

                    <div className="glass-card meal-card">
                      <div className="meal-top">
                        <span className="meal-ic ic-purple"><i className="fa-solid fa-fish"></i></span>
                        <div><h3>Dinner</h3><p className="muted">7:30 PM</p></div>
                        <span className="kcal">540 kcal</span>
                      </div>
                      <ul className="meal-list">
                        <li>Baked salmon</li>
                        <li>Sweet potato mash</li>
                        <li>Garden salad</li>
                        <li>Herbal tea</li>
                      </ul>
                      <div className="macros">
                        <div><span>Protein</span><strong>42g</strong></div>
                        <div><span>Carbs</span><strong>38g</strong></div>
                        <div><span>Fat</span><strong>22g</strong></div>
                      </div>
                    </div>

                    <div className="glass-card meal-card">
                      <div className="meal-top">
                        <span className="meal-ic ic-cyan"><i className="fa-solid fa-apple-whole"></i></span>
                        <div><h3>Snacks</h3><p className="muted">11 AM · 4 PM</p></div>
                        <span className="kcal">260 kcal</span>
                      </div>
                      <ul className="meal-list">
                        <li>Greek yogurt + honey</li>
                        <li>Handful of almonds</li>
                        <li>Apple slices</li>
                        <li>Protein shake</li>
                      </ul>
                      <div className="macros">
                        <div><span>Protein</span><strong>22g</strong></div>
                        <div><span>Carbs</span><strong>26g</strong></div>
                        <div><span>Fat</span><strong>10g</strong></div>
                      </div>
                    </div>
                  </div>

                  <div className="dash-grid-2">
                    <div className="glass-card water-card">
                      <div className="card-head">
                        <div><h3>Water Intake</h3><p className="muted">Daily goal: 3.0 L</p></div>
                        <span className="kcal">2.1 / 3.0 L</span>
                      </div>
                      <div className="water-bottles" id="waterBottles">
                        <span className="bottle filled"><i className="fa-solid fa-droplet"></i></span>
                        <span className="bottle filled"><i className="fa-solid fa-droplet"></i></span>
                        <span className="bottle filled"><i className="fa-solid fa-droplet"></i></span>
                        <span className="bottle filled"><i className="fa-solid fa-droplet"></i></span>
                        <span className="bottle filled"><i className="fa-solid fa-droplet"></i></span>
                        <span className="bottle filled"><i className="fa-solid fa-droplet"></i></span>
                        <span className="bottle filled"><i className="fa-solid fa-droplet"></i></span>
                        <span className="bottle"><i className="fa-solid fa-droplet"></i></span>
                        <span className="bottle"><i className="fa-solid fa-droplet"></i></span>
                        <span className="bottle"><i className="fa-solid fa-droplet"></i></span>
                      </div>
                      <button className="btn-neon btn-sm" id="addWater"><i className="fa-solid fa-plus"></i> Add 250ml</button>
                    </div>

                    <div className="glass-card">
                      <div className="card-head">
                        <div><h3>Daily Macro Summary</h3><p className="muted">Target vs Consumed</p></div>
                      </div>
                      <div className="macro-bars">
                        <div className="macro-row">
                          <div className="macro-info"><strong>Protein</strong><span>140 / 160 g</span></div>
                          <div className="stat-bar"><span className="grad-blue" style={{ width: '87%' }}></span></div>
                        </div>
                        <div className="macro-row">
                          <div className="macro-info"><strong>Carbohydrates</strong><span>176 / 220 g</span></div>
                          <div className="stat-bar"><span className="grad-green" style={{ width: '80%' }}></span></div>
                        </div>
                        <div className="macro-row">
                          <div className="macro-info"><strong>Fats</strong><span>64 / 80 g</span></div>
                          <div className="stat-bar"><span className="grad-orange" style={{ width: '80%' }}></span></div>
                        </div>
                        <div className="macro-row">
                          <div className="macro-info"><strong>Total Calories</strong><span>1,840 / 2,200 kcal</span></div>
                          <div className="stat-bar"><span className="grad-purple" style={{ width: '84%' }}></span></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* ========== SECTION: TRAINING ========== */}
                <section className="page-section" id="section-training">
                  <div className="section-head">
                    <div>
                      <span className="eyebrow"><i className="fa-solid fa-dumbbell"></i> Training</span>
                      <h2>Exercise Training</h2>
                      <p className="muted">Workout routines & recommendations from your coach.</p>
                    </div>
                    <div className="head-actions">
                      <button className="chip chip-active">All</button>
                      <button className="chip">Strength</button>
                      <button className="chip">Cardio</button>
                      <button className="chip">HIIT</button>
                      <button className="chip">Mobility</button>
                    </div>
                  </div>

                  <div className="exercise-grid">
                    {[
                      {ic:'fa-dumbbell', cat:'Strength', name:'Chest & Triceps', time:'45 min', level:'Intermediate', pct:62, color:'ic-blue'},
                      {ic:'fa-person-running', cat:'Cardio', name:'HIIT Sprint Burn', time:'25 min', level:'Advanced', pct:80, color:'ic-orange'},
                      {ic:'fa-hand-fist', cat:'Strength', name:'Back & Biceps', time:'50 min', level:'Intermediate', pct:45, color:'ic-green'},
                      {ic:'fa-person-walking', cat:'Mobility', name:'Yoga & Stretch', time:'30 min', level:'Beginner', pct:90, color:'ic-purple'},
                      {ic:'fa-weight-hanging', cat:'Strength', name:'Leg Day Power', time:'55 min', level:'Advanced', pct:55, color:'ic-cyan'},
                      {ic:'fa-heart-pulse', cat:'Cardio', name:'Endurance Run', time:'40 min', level:'Intermediate', pct:70, color:'ic-pink'},
                    ].map((ex) => (
                      <div key={ex.name} className="glass-card ex-card">
                        <div className="ex-top">
                          <span className={`ex-ic ${ex.color}`}><i className={`fa-solid ${ex.ic}`}></i></span>
                          <span className="pill pill-soft">{ex.cat}</span>
                        </div>
                        <h3 className="ex-name">{ex.name}</h3>
                        <div className="ex-meta">
                          <span><i className="fa-regular fa-clock"></i> {ex.time}</span>
                          <span><i className="fa-solid fa-gauge"></i> {ex.level}</span>
                        </div>
                        <div className="stat-bar"><span className="grad-blue" style={{ width: `${ex.pct}%` }}></span></div>
                        <div className="ex-foot">
                          <span className="muted">{ex.pct}% completed</span>
                          <button className="btn-neon btn-sm"><i className="fa-solid fa-play"></i> Start</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* ========== SECTION: COACHING ========== */}
                <section className="page-section" id="section-coaching">
                  <div className="section-head">
                    <div>
                      <span className="eyebrow"><i className="fa-solid fa-user-tie"></i> Coaching</span>
                      <h2>Personal Coaching</h2>
                      <p className="muted">Your dedicated trainer and upcoming sessions.</p>
                    </div>
                  </div>

                  <div className="dash-grid-2">
                    <div className="glass-card coach-card">
                      <div className="coach-banner"></div>
                      <div className="coach-body">
                        <div className="coach-avatar">
                          <img src="https://i.pravatar.cc/200?img=12" alt="Coach" />
                          <span className="status-online"></span>
                        </div>
                        <h3>Marcus Reid</h3>
                        <p className="muted">Certified Strength & Conditioning Coach</p>
                        <div className="coach-tags">
                          <span className="pill pill-soft">Strength</span>
                          <span className="pill pill-soft">Hypertrophy</span>
                          <span className="pill pill-soft">Nutrition</span>
                        </div>
                        <div className="coach-stats">
                          <div><strong>8+ yrs</strong><span>Experience</span></div>
                          <div><strong>240+</strong><span>Clients</span></div>
                          <div><strong>4.9★</strong><span>Rating</span></div>
                        </div>
                        <div className="coach-actions">
                          <button className="btn-neon"><i className="fa-solid fa-comment"></i> Message</button>
                          <button className="btn-ghost btn-bordered"><i className="fa-solid fa-video"></i> Video Call</button>
                        </div>
                      </div>
                    </div>

                    <div className="glass-card">
                      <div className="card-head">
                        <div><h3>Upcoming Sessions</h3><p className="muted">Next 7 days</p></div>
                        <button className="btn-ghost"><i className="fa-solid fa-calendar-plus"></i></button>
                      </div>
                      <ul className="session-list">
                        <li>
                          <div className="sess-date"><strong>16</strong><span>MAY</span></div>
                          <div className="sess-info"><strong>Upper Body Strength</strong><span>07:00 AM · 60 min</span></div>
                          <span className="pill pill-green">Confirmed</span>
                        </li>
                        <li>
                          <div className="sess-date"><strong>18</strong><span>MAY</span></div>
                          <div className="sess-info"><strong>HIIT & Mobility</strong><span>06:30 AM · 45 min</span></div>
                          <span className="pill pill-green">Confirmed</span>
                        </li>
                        <li>
                          <div className="sess-date"><strong>20</strong><span>MAY</span></div>
                          <div className="sess-info"><strong>Leg Day Power</strong><span>07:00 AM · 60 min</span></div>
                          <span className="pill pill-blue">Pending</span>
                        </li>
                        <li>
                          <div className="sess-date"><strong>22</strong><span>MAY</span></div>
                          <div className="sess-info"><strong>Nutrition Review</strong><span>05:00 PM · 30 min</span></div>
                          <span className="pill pill-soft">Online</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="glass-card">
                    <div className="card-head"><div><h3>Messages from Coach</h3></div></div>
                    <div className="msg-list">
                      <div className="msg">
                        <img src="https://i.pravatar.cc/100?img=12" alt="Coach" />
                        <div>
                          <div className="msg-head"><strong>Marcus Reid</strong><span className="muted">2h ago</span></div>
                          <p>Great session today, Alex! Increase bench press to 75kg next time. Hydrate well.</p>
                        </div>
                      </div>
                      <div className="msg">
                        <img src="https://i.pravatar.cc/100?img=12" alt="Coach" />
                        <div>
                          <div className="msg-head"><strong>Marcus Reid</strong><span className="muted">Yesterday</span></div>
                          <p>Updated your meal plan — added more lean protein for recovery days.</p>
                        </div>
                      </div>
                    </div>
                    <div className="msg-input">
                      <input type="text" placeholder="Write a message to your coach…" />
                      <button className="btn-neon"><i className="fa-solid fa-paper-plane"></i></button>
                    </div>
                  </div>
                </section>

                {/* ========== SECTION: TRACKING ========== */}
                <section className="page-section" id="section-tracking">
                  <div className="section-head">
                    <div>
                      <span className="eyebrow"><i className="fa-solid fa-chart-line"></i> Tracking</span>
                      <h2>Workout Tracking</h2>
                      <p className="muted">Real-time analytics of your training journey.</p>
                    </div>
                  </div>

                  <div className="stats-grid">
                    <div className="stat-card grad-border">
                      <div className="stat-head">
                        <div className="stat-icon ic-blue"><i className="fa-solid fa-stopwatch"></i></div>
                      </div>
                      <div className="stat-value" data-count="62">0</div>
                      <div className="stat-label">Avg Minutes / Session</div>
                    </div>
                    <div className="stat-card grad-border">
                      <div className="stat-head">
                        <div className="stat-icon ic-orange"><i className="fa-solid fa-fire"></i></div>
                      </div>
                      <div className="stat-value" data-count="486">0</div>
                      <div className="stat-label">Calories / Session</div>
                    </div>
                    <div className="stat-card grad-border">
                      <div className="stat-head">
                        <div className="stat-icon ic-green"><i className="fa-solid fa-circle-check"></i></div>
                      </div>
                      <div className="stat-value" data-count="94" data-suffix="%">0</div>
                      <div className="stat-label">Completion Rate</div>
                    </div>
                    <div className="stat-card grad-border">
                      <div className="stat-head">
                        <div className="stat-icon ic-purple"><i className="fa-solid fa-heart-pulse"></i></div>
                      </div>
                      <div className="stat-value" data-count="142">0</div>
                      <div className="stat-label">Avg Heart Rate</div>
                    </div>
                  </div>

                  <div className="dash-grid-2">
                    <div className="glass-card chart-card">
                      <div className="card-head">
                        <div><h3>Monthly Progress</h3><p className="muted">Calories burned trend</p></div>
                      </div>
                      <div className="chart-wrap"><canvas id="monthChart"></canvas></div>
                    </div>
                    <div className="glass-card chart-card">
                      <div className="card-head">
                        <div><h3>Workout Distribution</h3><p className="muted">By category</p></div>
                      </div>
                      <div className="chart-wrap"><canvas id="categoryChart"></canvas></div>
                    </div>
                  </div>

                  <div className="glass-card">
                    <div className="card-head"><div><h3>Body Metrics</h3><p className="muted">Last 6 months</p></div></div>
                    <div className="metrics-grid">
                      <div className="metric">
                        <span className="metric-ic ic-blue"><i className="fa-solid fa-weight-scale"></i></span>
                        <div><strong>74.8 kg</strong><span className="muted">Weight</span></div>
                        <span className="trend down"><i className="fa-solid fa-arrow-down"></i> 5.2kg</span>
                      </div>
                      <div className="metric">
                        <span className="metric-ic ic-green"><i className="fa-solid fa-percent"></i></span>
                        <div><strong>16.4%</strong><span className="muted">Body Fat</span></div>
                        <span className="trend down"><i className="fa-solid fa-arrow-down"></i> 3.1%</span>
                      </div>
                      <div className="metric">
                        <span className="metric-ic ic-orange"><i className="fa-solid fa-ruler"></i></span>
                        <div><strong>96 cm</strong><span className="muted">Chest</span></div>
                        <span className="trend up"><i className="fa-solid fa-arrow-up"></i> 4cm</span>
                      </div>
                      <div className="metric">
                        <span className="metric-ic ic-purple"><i className="fa-solid fa-dumbbell"></i></span>
                        <div><strong>38 cm</strong><span className="muted">Biceps</span></div>
                        <span className="trend up"><i className="fa-solid fa-arrow-up"></i> 2cm</span>
                      </div>
                    </div>
                  </div>
                </section>

                {/* ========== SECTION: MEMBERSHIP ========== */}
                <section className="page-section" id="section-membership">
                  <div className="section-head">
                    <div>
                      <span className="eyebrow"><i className="fa-solid fa-id-card"></i> Membership</span>
                      <h2>Your Membership</h2>
                      <p className="muted">Plan details, validity & upgrade options.</p>
                    </div>
                  </div>

                  <div className="glass-card current-plan">
                    <div className="cp-left">
                      <span className="pill pill-green">ACTIVE</span>
                      <h3>Premium Plan</h3>
                      <p className="muted">Full access to all gym facilities, classes & coaching.</p>
                      <div className="cp-stats">
                        <div><strong>Dec 31, 2026</strong><span>Renewal Date</span></div>
                        <div><strong>231 days</strong><span>Remaining</span></div>
                        <div><strong>$79/mo</strong><span>Billing</span></div>
                      </div>
                    </div>
                    <div className="cp-right">
                      <div className="cp-card">
                        <div className="cp-card-top">
                          <span><i className="fa-solid fa-crown"></i> TRUE FITNESS</span>
                          <span className="muted">PREMIUM</span>
                        </div>
                        <div className="cp-card-num">**** **** **** 7842</div>
                        <div className="cp-card-bot">
                          <div><span className="muted">Member</span><strong>ALEX CARTER</strong></div>
                          <div><span className="muted">Valid Thru</span><strong>12/26</strong></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="plans-grid">
                    <div className="glass-card plan-card">
                      <h3>Basic</h3>
                      <p className="muted">For starters</p>
                      <div className="plan-price"><span>$</span>29<small>/mo</small></div>
                      <ul className="plan-list">
                        <li><i className="fa-solid fa-check"></i> Gym floor access</li>
                        <li><i className="fa-solid fa-check"></i> Locker room</li>
                        <li><i className="fa-solid fa-check"></i> 2 group classes / week</li>
                        <li className="off"><i className="fa-solid fa-xmark"></i> Personal coach</li>
                        <li className="off"><i className="fa-solid fa-xmark"></i> Diet plan</li>
                      </ul>
                      <button className="btn-ghost btn-bordered btn-block">Choose Basic</button>
                    </div>

                    <div className="glass-card plan-card popular">
                      <span className="popular-tag">MOST POPULAR</span>
                      <h3>Pro</h3>
                      <p className="muted">Best balance</p>
                      <div className="plan-price"><span>$</span>49<small>/mo</small></div>
                      <ul className="plan-list">
                        <li><i className="fa-solid fa-check"></i> Everything in Basic</li>
                        <li><i className="fa-solid fa-check"></i> Unlimited classes</li>
                        <li><i className="fa-solid fa-check"></i> Diet plan</li>
                        <li><i className="fa-solid fa-check"></i> 2 PT sessions / mo</li>
                        <li className="off"><i className="fa-solid fa-xmark"></i> 24/7 access</li>
                      </ul>
                      <button className="btn-neon btn-block">Choose Pro</button>
                    </div>

                    <div className="glass-card plan-card active-plan">
                      <span className="popular-tag tag-active">YOUR PLAN</span>
                      <h3>Premium</h3>
                      <p className="muted">Elite experience</p>
                      <div className="plan-price"><span>$</span>79<small>/mo</small></div>
                      <ul className="plan-list">
                        <li><i className="fa-solid fa-check"></i> Everything in Pro</li>
                        <li><i className="fa-solid fa-check"></i> Personal coach</li>
                        <li><i className="fa-solid fa-check"></i> Custom nutrition</li>
                        <li><i className="fa-solid fa-check"></i> 24/7 gym access</li>
                        <li><i className="fa-solid fa-check"></i> Spa & sauna</li>
                      </ul>
                      <button className="btn-ghost btn-bordered btn-block">Current Plan</button>
                    </div>
                  </div>
                </section>

                {/* ========== SECTION: ACHIEVEMENTS ========== */}
                <section className="page-section" id="section-achievements">
                  <div className="section-head">
                    <div>
                      <span className="eyebrow"><i className="fa-solid fa-trophy"></i> Achievements</span>
                      <h2>Your Milestones</h2>
                      <p className="muted">Badges, transformations & proud moments.</p>
                    </div>
                  </div>

                  <div className="stats-grid">
                    <div className="stat-card grad-border">
                      <div className="stat-head"><div className="stat-icon ic-orange"><i className="fa-solid fa-medal"></i></div></div>
                      <div className="stat-value" data-count="24">0</div>
                      <div className="stat-label">Badges Earned</div>
                    </div>
                    <div className="stat-card grad-border">
                      <div className="stat-head"><div className="stat-icon ic-green"><i className="fa-solid fa-fire"></i></div></div>
                      <div className="stat-value" data-count="56">0</div>
                      <div className="stat-label">Day Streak</div>
                    </div>
                    <div className="stat-card grad-border">
                      <div className="stat-head"><div className="stat-icon ic-blue"><i className="fa-solid fa-trophy"></i></div></div>
                      <div className="stat-value" data-count="12">0</div>
                      <div className="stat-label">Milestones</div>
                    </div>
                    <div className="stat-card grad-border">
                      <div className="stat-head"><div className="stat-icon ic-purple"><i className="fa-solid fa-ranking-star"></i></div></div>
                      <div className="stat-value" data-count="7">0</div>
                      <div className="stat-label">Community Rank</div>
                    </div>
                  </div>

                  <div className="glass-card">
                    <div className="card-head"><div><h3>Earned Badges</h3></div></div>
                    <div className="badges-grid">
                      {[
                        {ic:'fa-fire', name:'30 Day Streak', color:'ic-orange'},
                        {ic:'fa-bolt', name:'Power Lifter', color:'ic-blue'},
                        {ic:'fa-person-running', name:'5K Runner', color:'ic-green'},
                        {ic:'fa-dumbbell', name:'Iron Will', color:'ic-purple'},
                        {ic:'fa-heart-pulse', name:'Cardio Pro', color:'ic-pink'},
                        {ic:'fa-medal', name:'Early Bird', color:'ic-cyan'},
                        {ic:'fa-crown', name:'Elite Member', color:'ic-orange'},
                        {ic:'fa-mountain', name:'Peak Climber', color:'ic-green'},
                      ].map((b) => (
                        <div key={b.name} className="badge-card">
                          <span className={`badge-ic ${b.color}`}><i className={`fa-solid ${b.ic}`}></i></span>
                          <strong>{b.name}</strong>
                          <span className="muted">Earned</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-card">
                    <div className="card-head"><div><h3>Transformation Gallery</h3><p className="muted">Your fitness journey</p></div></div>
                    <div className="gallery-grid">
                      <div className="gallery-item"><img src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80" alt="Workout" /><span className="gallery-label">Month 1</span></div>
                      <div className="gallery-item"><img src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=600&q=80" alt="Workout" /><span className="gallery-label">Month 3</span></div>
                      <div className="gallery-item"><img src="https://images.unsplash.com/photo-1534258936925-c58bed479fcb?w=600&q=80" alt="Workout" /><span className="gallery-label">Month 6</span></div>
                      <div className="gallery-item"><img src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80" alt="Workout" /><span className="gallery-label">Cardio PR</span></div>
                      <div className="gallery-item"><img src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600&q=80" alt="Workout" /><span className="gallery-label">Strength PR</span></div>
                      <div className="gallery-item"><img src="https://images.unsplash.com/photo-1605296867304-46d5465a13f1?w=600&q=80" alt="Workout" /><span className="gallery-label">Marathon</span></div>
                    </div>
                  </div>
                </section>

                {/* ========== SECTION: PROFILE ========== */}
                <section className="page-section" id="section-profile">
                  <div className="section-head">
                    <div>
                      <span className="eyebrow"><i className="fa-solid fa-gear"></i> Profile</span>
                      <h2>Profile Settings</h2>
                      <p className="muted">Manage your account and preferences.</p>
                    </div>
                  </div>

                  <div className="dash-grid-profile">
                    <div className="glass-card profile-card">
                      <div className="profile-avatar">
                        <img src="https://i.pravatar.cc/240?img=15" alt="User" />
                        <button className="avatar-edit"><i className="fa-solid fa-camera"></i></button>
                      </div>
                      <h3>Alex Carter</h3>
                      <p className="muted">Premium Member · Joined Jan 2024</p>
                      <div className="profile-stats">
                        <div><strong>148</strong><span>Workouts</span></div>
                        <div><strong>56</strong><span>Day Streak</span></div>
                        <div><strong>24</strong><span>Badges</span></div>
                      </div>
                      <button className="btn-ghost btn-bordered btn-block"><i className="fa-solid fa-arrow-up-from-bracket"></i> Share Profile</button>
                    </div>

                    <div className="glass-card">
                      <div className="card-head"><div><h3>Personal Information</h3><p className="muted">Update your details</p></div></div>
                      <div className="form-grid">
                        <div className="field">
                          <label>Full Name</label>
                          <div className="input-wrap"><i className="fa-solid fa-user"></i><input type="text" defaultValue="Alex Carter" /></div>
                        </div>
                        <div className="field">
                          <label>Email Address</label>
                          <div className="input-wrap"><i className="fa-solid fa-envelope"></i><input type="email" defaultValue="alex.carter@truefitness.com" /></div>
                        </div>
                        <div className="field">
                          <label>Phone Number</label>
                          <div className="input-wrap"><i className="fa-solid fa-phone"></i><input type="tel" defaultValue="+1 (555) 248-1024" /></div>
                        </div>
                        <div className="field">
                          <label>Date of Birth</label>
                          <div className="input-wrap"><i className="fa-solid fa-cake-candles"></i><input type="text" defaultValue="June 14, 1994" /></div>
                        </div>
                        <div className="field">
                          <label>Fitness Goal</label>
                          <div className="input-wrap"><i className="fa-solid fa-bullseye"></i>
                            <select defaultValue="Build Muscle">
                              <option>Lose Weight</option>
                              <option>Build Muscle</option>
                              <option>Improve Endurance</option>
                              <option>Maintain Fitness</option>
                            </select>
                          </div>
                        </div>
                        <div className="field">
                          <label>Membership</label>
                          <div className="input-wrap"><i className="fa-solid fa-crown"></i><input type="text" defaultValue="Premium Plan — valid till Dec 31, 2026" readOnly /></div>
                        </div>
                        <div className="field">
                          <label>Height</label>
                          <div className="input-wrap"><i className="fa-solid fa-ruler-vertical"></i><input type="text" defaultValue="182 cm" /></div>
                        </div>
                        <div className="field">
                          <label>Weight</label>
                          <div className="input-wrap"><i className="fa-solid fa-weight-scale"></i><input type="text" defaultValue="74.8 kg" /></div>
                        </div>
                      </div>
                      <div className="form-actions">
                        <button className="btn-ghost btn-bordered">Cancel</button>
                        <button className="btn-neon" id="saveProfile"><i className="fa-solid fa-floppy-disk"></i> Save Changes</button>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Footer */}
                <footer className="dash-footer">
                  <span>© 2026 True Fitness. All rights reserved.</span>
                  <span>Crafted for champions <i className="fa-solid fa-bolt accent-blue"></i></span>
                </footer>
              </div>
            </main>

            {/* Toast */}
            <div className="toast" id="toast"><i className="fa-solid fa-circle-check"></i><span id="toastMsg">Saved</span></div>
          </div>

    </div>
  );
}
