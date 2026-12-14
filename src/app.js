/* Sealed: the screen. Reads the form, asks the planner, keeps the trip in
   localStorage, and refuses to show the destination before its time. */

(function () {
  "use strict";

  const DATA = window.SEALED_DATA;
  const P = window.SealedPlanner;
  const KEY = "sealed.plan.v1";
  const $ = (id) => document.getElementById(id);

  const el = {
    planView: $("plan-view"),
    sealedView: $("sealed-view"),
    revealedView: $("revealed-view"),
    form: $("plan-form"),
    budget: $("budget"),
    currency: $("currency"),
    start: $("start"),
    end: $("end"),
    origin: $("origin"),
    travelers: $("travelers"),
    vibe: $("vibe"),
    revealMode: $("reveal-mode"),
    revealAt: $("reveal-at"),
    revealHint: $("reveal-hint"),
    revealAtField: $("reveal-at-field"),
    error: $("form-error"),
    pass: $("pass"),
    gate: $("gate"),
    moodNote: $("mood-note"),
    gateLabel: $("gate-label"),
    countdown: $("countdown"),
    gateNote: $("gate-note"),
    openBtn: $("open-btn"),
    demoBtn: $("demo-btn"),
    teasers: $("teasers"),
    sealedLedger: $("sealed-ledger"),
    shareBtn: $("share-btn"),
    resetBtn: $("reset-btn"),
    againBtn: $("again-btn"),
    heroCity: $("hero-city"),
    heroCode: $("hero-code"),
    heroCountryName: $("hero-country-name"),
    heroClimate: $("hero-climate"),
    heroDish: $("hero-dish"),
    heroTip: $("hero-tip"),
    days: $("days"),
    revealedLedger: $("revealed-ledger")
  };

  let current = null;

  /* ---------- small helpers ---------- */

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function isoLocal(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  function money(usd, currency) {
    const rate = DATA.rates[currency] || 1;
    const value = Math.round(usd * rate);
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: currency,
        maximumFractionDigits: 0
      }).format(value);
    } catch (err) {
      return value + " " + currency;
    }
  }

  function shortDate(iso) {
    const d = new Date(iso.length > 10 ? iso : iso + "T00:00:00");
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    return d.getDate() + " " + months[d.getMonth()];
  }

  function fullDate(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (err) {
      return iso;
    }
  }

  function formatRemaining(ms) {
    if (ms <= 0) return "OPEN";
    const total = Math.floor(ms / 1000);
    const d = Math.floor(total / 86400);
    const h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return (d > 0 ? d + "d " : "") + pad(h) + ":" + pad(m) + ":" + pad(s);
  }

  /* Base64url. This hides the destination from a glance at localStorage. It is
     not encryption, and the README says so. */
  function encode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decode(str) {
    const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function save(plan) {
    try {
      localStorage.setItem(KEY, encode(plan));
    } catch (err) {
      /* private mode, or storage full. The trip still works for this visit. */
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? decode(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function clearSaved() {
    try {
      localStorage.removeItem(KEY);
    } catch (err) {
      /* nothing to do */
    }
  }

  /* ---------- views ---------- */

  function show(which) {
    el.planView.hidden = which !== "plan";
    el.sealedView.hidden = which !== "sealed";
    el.revealedView.hidden = which !== "revealed";
    window.scrollTo(0, 0);
  }

  function showError(message) {
    el.error.textContent = message;
    el.error.hidden = !message;
  }

  function ledgerRows(totals, currency) {
    return [
      { label: "Flights, return", value: money(totals.flight, currency) },
      { label: "Beds, " + (current ? current.nights : "") + " nights", value: money(totals.bed, currency) },
      { label: "Food and local transport", value: money(totals.food, currency) },
      { label: "Experiences", value: money(totals.experiences, currency) },
      { label: "Total", value: money(totals.total, currency), total: true },
      { label: "Held back", value: money(totals.held, currency) }
    ]
      .map(
        (r) =>
          '<div class="ledger-row' +
          (r.total ? " total" : "") +
          '"><span>' +
          r.label +
          "</span><span>" +
          r.value +
          "</span></div>"
      )
      .join("");
  }

  function renderSealed(plan) {
    const view = P.sealedView(plan);
    const currency = plan.input.currency;

    el.pass.innerHTML =
      '<div class="pass-top"><span>Sealed Air</span><span>Boarding pass</span></div>' +
      '<div class="route">' +
      '<span class="code">' + view.origin.code + "</span>" +
      '<span class="track"></span>' +
      '<span class="code hidden-code">???</span>' +
      "</div>" +
      '<div class="pass-meta">' +
      "<div><span>Departs</span><strong>" + shortDate(view.start) + "</strong></div>" +
      "<div><span>Returns</span><strong>" + shortDate(view.end) + "</strong></div>" +
      "<div><span>Party</span><strong>" + view.travelers + "</strong></div>" +
      "</div>" +
      '<div class="barcode"></div>';

    el.moodNote.hidden = !view.moodIgnored;
    el.moodNote.textContent = view.moodIgnored
      ? "Nothing in the dataset fit that mood inside this budget, so it chose on season and budget instead. The destination is still sealed."
      : "";

    el.teasers.innerHTML = view.teasers.map((t) => "<li>" + t + "</li>").join("");
    el.sealedLedger.innerHTML = ledgerRows(view.totals, currency);

    el.shareBtn.textContent = "Copy the sealed link";
    show("sealed");
    tick();
  }

  function renderRevealed(plan) {
    const d = plan.destination;
    const currency = plan.input.currency;

    el.heroCity.textContent = d.city;
    el.heroCode.textContent = d.code;
    el.heroCountryName.textContent = d.country;
    el.heroClimate.textContent = d.climate;
    el.heroDish.textContent = d.dish;
    el.heroTip.textContent = d.tip;

    el.days.innerHTML = plan.itinerary
      .map(
        (day) =>
          '<li><div class="day-label">' +
          day.label +
          '</div><div class="day-title">' +
          day.title +
          "</div><ul>" +
          day.items.map((i) => "<li>" + i + "</li>").join("") +
          "</ul></li>"
      )
      .join("");

    el.revealedLedger.innerHTML = ledgerRows(plan.totals, currency);
    show("revealed");
  }

  function tick() {
    if (!current || !current.ok) return;
    const unlocked = P.isUnlocked(current);
    const remaining = new Date(current.revealAt).getTime() - Date.now();

    el.gate.classList.toggle("open", unlocked);
    el.gateLabel.textContent = unlocked ? "Cleared to open" : "Sealed until";
    el.countdown.textContent = unlocked ? "OPEN" : formatRemaining(remaining);
    el.gateNote.textContent = unlocked
      ? "It's time. Everything you're about to read was decided weeks ago."
      : "Opens " +
        fullDate(current.revealAt) +
        (current.input.revealMode === "airport" ? ", three hours before your flight." : ".");
    el.openBtn.disabled = !unlocked;
  }

  /* ---------- form ---------- */

  function fillOrigins() {
    el.origin.innerHTML = DATA.origins
      .map((o) => '<option value="' + o.code + '">' + o.city + " (" + o.code + ")</option>")
      .join("");
    el.origin.value = "CAI";
  }

  function setDefaults() {
    const today = new Date();
    const leave = new Date(today.getTime() + 14 * 86400000);
    const back = new Date(today.getTime() + 18 * 86400000);
    el.start.min = isoLocal(today);
    el.end.min = isoLocal(today);
    el.start.value = isoLocal(leave);
    el.end.value = isoLocal(back);
    el.revealAt.value = isoLocal(leave) + "T06:00";
  }

  function readForm() {
    return {
      budget: Number(el.budget.value),
      currency: el.currency.value,
      travelers: Number(el.travelers.value),
      origin: DATA.origins.filter((o) => o.code === el.origin.value)[0],
      start: el.start.value,
      end: el.end.value,
      vibe: el.vibe.value,
      revealMode: el.revealMode.value,
      revealAt: el.revealAt.value
    };
  }

  el.form.addEventListener("submit", function (event) {
    event.preventDefault();
    const input = readForm();
    const result = P.plan(DATA.destinations, input);

    if (!result.ok) {
      showError(result.errors.join(" "));
      return;
    }

    showError("");
    current = result;
    save(current);
    renderSealed(current);
  });

  function syncRevealMode() {
    const mode = el.revealMode.value;
    el.revealAtField.hidden = mode !== "date";
    el.revealHint.textContent =
      mode === "airport"
        ? "Opens at 06:00 on departure day, three hours before an assumed 09:00 flight."
        : mode === "date"
        ? "Opens on the date and time you pick."
        : "Opens immediately. Good for showing someone, bad for the surprise.";
  }

  el.revealMode.addEventListener("change", syncRevealMode);

  el.start.addEventListener("change", function () {
    const start = el.start.value;
    el.end.min = start;
    if (!el.end.value || el.end.value <= start) {
      const next = new Date(start + "T00:00:00");
      next.setDate(next.getDate() + 4);
      el.end.value = isoLocal(next);
    }
    if (el.revealMode.value === "airport" || !el.revealAt.value) {
      el.revealAt.value = start + "T06:00";
    }
  });

  /* ---------- gate ---------- */

  function reveal() {
    current.revealed = true;
    save(current);
    renderRevealed(current);
  }

  el.openBtn.addEventListener("click", function () {
    if (P.isUnlocked(current)) reveal();
  });

  el.demoBtn.addEventListener("click", function () {
    const ok = window.confirm(
      "Demo reveal. On a real trip this stays locked until the moment you set. Open it now?"
    );
    if (ok) reveal();
  });

  el.resetBtn.addEventListener("click", function () {
    if (!window.confirm("Throw this trip away and start again?")) return;
    clearSaved();
    current = null;
    history.replaceState(null, "", location.pathname);
    showError("");
    show("plan");
  });

  el.againBtn.addEventListener("click", function () {
    clearSaved();
    current = null;
    history.replaceState(null, "", location.pathname);
    showError("");
    show("plan");
  });

  el.shareBtn.addEventListener("click", function () {
    if (!current) return;
    const url = location.origin + location.pathname + "#p=" + encode(current);
    const done = function () {
      el.shareBtn.textContent = "Copied. Send it to your phone.";
      setTimeout(function () {
        el.shareBtn.textContent = "Copy the sealed link";
      }, 2600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () {
        window.prompt("Copy this link:", url);
      });
    } else {
      window.prompt("Copy this link:", url);
    }
  });

  /* ---------- boot ---------- */

  function fromHash() {
    const match = location.hash.match(/^#p=(.+)$/);
    if (!match) return null;
    try {
      const plan = decode(match[1]);
      return plan && plan.ok ? plan : null;
    } catch (err) {
      return null;
    }
  }

  function boot() {
    fillOrigins();
    setDefaults();
    syncRevealMode();

    const plan = fromHash() || load();
    if (plan && plan.ok) {
      current = plan;
      if (plan.revealed) {
        renderRevealed(plan);
      } else {
        save(plan);
        renderSealed(plan);
      }
    } else {
      show("plan");
    }

    window.setInterval(tick, 1000);
  }

  boot();
})();
