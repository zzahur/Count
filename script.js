(() => {
  const RINGS = ["green", "amber", "red"];
  const $ = id => document.getElementById(id);

  // Used until status.json loads, or if it can't be read.
  let target = new Date("2041-06-07T13:00:00-07:00");

  function timeLeft(now) {
    if (now >= target) return { years: 0, days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
    // Count whole calendar years first, so leap days never throw off the day count.
    const plusYears = n => { const d = new Date(now); d.setFullYear(d.getFullYear() + n); return d; };
    let years = target.getFullYear() - now.getFullYear();
    if (plusYears(years) > target) years--;
    const rest = Math.floor((target - plusYears(years)) / 1000);
    return {
      years,
      days: Math.floor(rest / 86400),
      hours: Math.floor(rest / 3600) % 24,
      minutes: Math.floor(rest / 60) % 60,
      seconds: rest % 60
    };
  }

  function render(now) {
    const t = timeLeft(now);
    for (const unit of ["years", "days", "hours", "minutes", "seconds"]) $(unit).textContent = t[unit];

    const spoken = `${t.years} years, ${t.days} days, ${t.hours} hours and ${t.minutes} minutes left`;
    if ($("spoken").textContent !== spoken) $("spoken").textContent = spoken;

    $("note").textContent = t.done ? "Time's up! Mr. Z is retired." : "";

    // The angle keeps growing through the day so the hand never spins backward at 12.
    const s = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    $("second").style.transform = `rotate(${s * 6 - 180}deg)`;   // the logo draws it pointing down
  }

  function showDate() {
    $("date").textContent = target.toLocaleString("en-US", {
      timeZone: "America/Los_Angeles", weekday: "long", month: "long",
      day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit"
    });
  }

  async function loadStatus() {
    try {
      const res = await fetch(`./status.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`status.json returned ${res.status}`);
      const data = await res.json();

      $("ring").setAttribute("class", RINGS.includes(data.ring) ? data.ring : "");
      if (data.label) $("title").textContent = data.label;

      const date = new Date(data.targetDate);
      if (Number.isNaN(date.getTime())) throw new Error("targetDate is not a valid date");
      target = date;
      showDate();
      render(new Date());
    } catch (err) {
      console.warn("Could not read status.json; using the built-in date.", err);
    }
  }

  function tick() {
    render(new Date());
    setTimeout(tick, 1000 - Date.now() % 1000);   // stay locked to the real second
  }

  // Tells Canvas how tall this section is, so there is no inner scroll bar.
  let asked = 0;
  function fit() {
    const height = Math.ceil($("wrap").getBoundingClientRect().height);
    if (parent === window || !height || height === asked) return;
    asked = height;
    parent.postMessage(JSON.stringify({ subject: "lti.frameResize", height }), "*");
  }
  new ResizeObserver(fit).observe($("wrap"));
  addEventListener("load", () => { asked = 0; fit(); });

  showDate();
  tick();
  loadStatus();
})();
