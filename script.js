(() => {
  const RING_COLORS = {
    green: "#5a9b68",
    amber: "#d97706",
    red: "#dc2626",
    unknown: "#9ca3af"
  };

  const els = {
    title: document.getElementById("title"),
    subtitle: document.getElementById("target-subtitle"),
    handPivot: document.getElementById("clock-hand-pivot"),
    years: document.getElementById("years"),
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds")
  };

  let timer = null;

  function applyRing(ring) {
    const color = RING_COLORS[ring] || RING_COLORS.unknown;
    document.documentElement.style.setProperty("--ring-color", color);
  }

  function render(target) {
    const now = new Date();
    const totalSec = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));

    const secPerYear = 365.25 * 86400;
    const years = Math.floor(totalSec / secPerYear);
    const remAfterYears = totalSec - Math.floor(years * secPerYear);

    const days = Math.floor(remAfterYears / 86400);
    const hours = Math.floor((remAfterYears % 86400) / 3600);
    const minutes = Math.floor((remAfterYears % 3600) / 60);
    const seconds = remAfterYears % 60;

    if (els.years) els.years.textContent = String(years);
    if (els.days) els.days.textContent = String(days);
    if (els.hours) els.hours.textContent = String(hours).padStart(2, "0");
    if (els.minutes) els.minutes.textContent = String(minutes).padStart(2, "0");
    if (els.seconds) els.seconds.textContent = String(seconds).padStart(2, "0");

    // Rotate ONLY the clock hand around the (100, 100) hub
    if (els.handPivot) {
      const deg = (now.getSeconds() + now.getMilliseconds() / 1000) * 6;
      els.handPivot.setAttribute("transform", `rotate(${deg.toFixed(2)} 100 100)`);
    }
  }

  async function init() {
    try {
      const res = await fetch(`./status.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("status.json missing");
      const data = await res.json();

      applyRing(data.ring);
      if (els.title && data.label) els.title.textContent = data.label;

      const target = new Date(data.targetDate);
      if (Number.isNaN(target.getTime())) return;

      if (els.subtitle) {
        els.subtitle.textContent = target.toLocaleString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit"
        });
      }

      render(target);
      if (timer) clearInterval(timer);
      timer = setInterval(() => render(target), 1000);
    } catch {
      applyRing("unknown");
    }
  }

  init();
})();
