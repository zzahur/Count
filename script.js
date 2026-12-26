(() => {
  const RING_COLORS = {
    green: "#16a34a",
    amber: "#d97706",
    red: "#dc2626",
    unknown: "#9ca3af"
  };

  const RING_BADGES = {
    green: "ON TRACK",
    amber: "WATCH",
    red: "DELAYED",
    unknown: "OFFLINE"
  };

  const els = {
    ringProgress: document.getElementById("ring-progress"),
    ringBadge: document.getElementById("ring-badge"),
    title: document.getElementById("countdown-title"),
    updatedAt: document.getElementById("updated-at"),
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes")
  };

  const tileEls = {
    days: document.querySelector('.tile[data-unit="days"]'),
    hours: document.querySelector('.tile[data-unit="hours"]'),
    minutes: document.querySelector('.tile[data-unit="minutes"]')
  };

  const CIRCUMFERENCE = 2 * Math.PI * 50;
  let lastValues = { days: null, hours: null, minutes: null };
  let intervalId = null;

  function pulseTile(unit) {
    const tile = tileEls[unit];
    if (!tile) return;
    tile.classList.remove("is-ticking");
    void tile.offsetWidth;
    tile.classList.add("is-ticking");
    setTimeout(() => tile.classList.remove("is-ticking"), 260);
  }

  function applyRingState(ringKey) {
    const key = RING_COLORS[ringKey] ? ringKey : "unknown";
    const color = RING_COLORS[key];
    document.documentElement.style.setProperty("--ring-color", color);
    if (els.ringProgress) {
      els.ringProgress.setAttribute("stroke", color);
    }
    if (els.ringBadge) {
      els.ringBadge.textContent = RING_BADGES[key];
    }
  }

  function updateClock(targetDate) {
    const now = new Date();
    const diffMs = Math.max(0, targetDate.getTime() - now.getTime());
    const totalMinutes = Math.floor(diffMs / 60000);
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;

    const formatted = {
      days: String(days).padStart(4, "0"),
      hours: String(hours).padStart(2, "0"),
      minutes: String(minutes).padStart(2, "0")
    };

    if (els.days && els.days.textContent !== formatted.days) {
      els.days.textContent = formatted.days;
      if (lastValues.days !== null) pulseTile("days");
    }
    if (els.hours && els.hours.textContent !== formatted.hours) {
      els.hours.textContent = formatted.hours;
      if (lastValues.hours !== null) pulseTile("hours");
    }
    if (els.minutes && els.minutes.textContent !== formatted.minutes) {
      els.minutes.textContent = formatted.minutes;
      if (lastValues.minutes !== null) pulseTile("minutes");
    }

    lastValues = formatted;

    // Subtle ring progress based on fractional day remaining
    if (els.ringProgress) {
      const dayFraction = (diffMs % 86400000) / 86400000;
      const offset = CIRCUMFERENCE * dayFraction;
      els.ringProgress.setAttribute("stroke-dashoffset", offset.toFixed(2));
    }
  }

  async function init() {
    try {
      const res = await fetch(`./status.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch status.json");
      const data = await res.json();

      applyRingState(data.ring);
      if (els.title && data.label) els.title.textContent = data.label;
      if (els.updatedAt && data.updatedAt) {
        els.updatedAt.textContent = `Updated ${data.updatedAt}`;
      }

      const targetDate = new Date(data.targetDate);
      if (Number.isNaN(targetDate.getTime())) {
        if (els.title) els.title.textContent = "Invalid Target Date";
        return;
      }

      updateClock(targetDate);
      if (intervalId) clearInterval(intervalId);
      intervalId = setInterval(() => updateClock(targetDate), 1000);
    } catch {
      applyRingState("unknown");
      if (els.title) els.title.textContent = "Status Unavailable";
    }
  }

  init();
})();
