(() => {
  const COLORS = {
    green: "#16a34a",
    amber: "#d97706",
    red: "#dc2626",
    unknown: "#9ca3af"
  };

  const LABELS = {
    green: "On Track",
    amber: "Watch",
    red: "Delayed",
    unknown: "Offline"
  };

  const ringArc = document.getElementById("ring-arc");
  const ringStatus = document.getElementById("ring-status");
  const ringLabel = document.getElementById("ring-label");
  const countdownEl = document.getElementById("countdown");
  const targetDateEl = document.getElementById("target-date");
  const updatedEl = document.getElementById("updated");

  let timerId = null;

  function renderCountdown(targetDate) {
    const now = new Date();
    const diffMs = Math.max(0, targetDate.getTime() - now.getTime());
    const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const years = Math.floor(totalDays / 365.25);
    const remDays = Math.floor(totalDays - years * 365.25);

    countdownEl.textContent = `${totalDays.toLocaleString()} days`;
    targetDateEl.textContent = `~${years} yrs, ${remDays} days remaining`;
  }

  async function loadStatus() {
    try {
      const res = await fetch(`./status.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load status.json");
      const data = await res.json();

      const key = COLORS[data.ring] ? data.ring : "unknown";
      ringArc.setAttribute("stroke", COLORS[key]);
      ringStatus.textContent = LABELS[key];
      ringLabel.textContent = data.label || "Target Countdown";

      if (data.updatedAt) {
        updatedEl.textContent = `Updated: ${data.updatedAt}`;
      } else {
        updatedEl.textContent = "";
      }

      const target = new Date(data.targetDate);
      if (Number.isNaN(target.getTime())) {
        countdownEl.textContent = "Invalid date";
        targetDateEl.textContent = "";
        return;
      }

      if (timerId) clearInterval(timerId);
      renderCountdown(target);
      timerId = setInterval(() => renderCountdown(target), 60000);
    } catch (err) {
      ringArc.setAttribute("stroke", COLORS.unknown);
      ringStatus.textContent = LABELS.unknown;
      countdownEl.textContent = "Status unavailable";
      targetDateEl.textContent = "";
    }
  }

  loadStatus();
})();
