/* Sealed: the planner. Pure functions, no DOM, no network, so the same code
   runs in the browser and under `npm test`.

   The one rule that matters: everything that names the destination lives on
   the plan object, and the sealed screen is built from `sealedView()` only. */

(function (global) {
  "use strict";

  const MAX_NIGHTS = 30;
  const VIBES = ["warm", "sea", "city", "food", "green", "cold"];

  /* Three hours before an assumed 09:00 departure. Stated in the README. */
  const AIRPORT_HOUR = 6;

  /* Day headings for the middle of the trip, so it doesn't read as a loop. */
  const DAY_TITLES = [
    "A slow morning, a long afternoon",
    "The long walk",
    "One more, properly",
    "Nothing planned, on purpose"
  ];

  /* Used when a city runs out of its own suggestions on a long trip. */
  const GENERIC_THINGS = [
    "Free afternoon, no plan at all",
    "Find the oldest cafe you can and sit in it",
    "Walk until you're lost, then find a bakery",
    "Market morning, cook nothing",
    "One museum, whichever is nearest",
    "Nothing scheduled. That is the plan."
  ];

  function haversineKm(a, b) {
    const rad = (d) => (d * Math.PI) / 180;
    const R = 6371;
    const dLat = rad(b.lat - a.lat);
    const dLon = rad(b.lon - a.lon);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  /* FNV-1a, mapped to 0..1. Gives the same trip for the same inputs, so a
     refresh doesn't quietly move you to another country. */
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967295;
  }

  function nightsBetween(start, end) {
    return Math.round(
      (Date.parse(end + "T00:00:00") - Date.parse(start + "T00:00:00")) / 86400000
    );
  }

  function flightPerPerson(origin, dest) {
    const km = haversineKm(origin, dest);
    return Math.max(90, Math.round((95 + km * 0.072) / 5) * 5);
  }

  function costFor(dest, origin, nights, travelers) {
    const rooms = Math.ceil(travelers / 2);
    const flight = flightPerPerson(origin, dest) * travelers;
    const bed = dest.hotelNight * rooms * nights;
    const food = dest.dailyPerPerson * travelers * nights;
    const experiences = Math.round((bed + food) * 0.08);
    return {
      flight: flight,
      bed: bed,
      food: food,
      experiences: experiences,
      total: flight + bed + food + experiences,
      km: Math.round(haversineKm(origin, dest))
    };
  }

  function validate(input) {
    const errors = [];
    const budget = Number(input.budget);
    if (!Number.isFinite(budget) || budget < 100) {
      errors.push("Give it a budget of at least 100.");
    }
    if (!input.start || !input.end) {
      errors.push("Pick both dates.");
    } else {
      const nights = nightsBetween(input.start, input.end);
      if (!Number.isFinite(nights) || nights < 1) {
        errors.push("The trip needs at least one night.");
      } else if (nights > MAX_NIGHTS) {
        errors.push(MAX_NIGHTS + " nights is the most this will plan.");
      }
    }
    if (!input.origin || !Number.isFinite(input.origin.lat)) {
      errors.push("Pick where you're flying from.");
    }
    if (VIBES.indexOf(input.vibe) === -1) {
      errors.push("Pick a mood.");
    }
    if (input.revealMode === "date" && !input.revealAt) {
      errors.push("Pick when to open the envelope.");
    }
    return errors;
  }

  function revealTime(input) {
    if (input.revealMode === "now") return new Date().toISOString();
    if (input.revealMode === "date") return new Date(input.revealAt).toISOString();
    const hour = AIRPORT_HOUR < 10 ? "0" + AIRPORT_HOUR : String(AIRPORT_HOUR);
    return new Date(input.start + "T" + hour + ":00:00").toISOString();
  }

  function buildItinerary(dest, nights, seed) {
    const pool = dest.things.concat(GENERIC_THINGS);
    let cursor = Math.floor(hashSeed(seed) * dest.things.length);
    const next = () => pool[cursor++ % pool.length];

    const days = [
      {
        label: "Day 1",
        title: "Land in " + dest.code + " and slow down",
        items: [
          "Drop the bags, walk the nearest busy street",
          "Eat near where you're sleeping, nothing ambitious"
        ]
      }
    ];
    for (let i = 2; i <= nights; i++) {
      days.push({
        label: "Day " + i,
        title:
          i === 2
            ? "Out into " + dest.city
            : DAY_TITLES[(i - 3) % DAY_TITLES.length],
        items: [next(), next()]
      });
    }
    days.push({
      label: "Day " + (nights + 1),
      title: "Last morning",
      items: [next(), "Fly home from " + dest.code]
    });
    return days;
  }

  function buildTeasers(nights, travelers) {
    return [
      nights + (nights === 1 ? " night" : " nights") + " in one city, no transfers after you land",
      "A bed that fits the budget, close enough to walk to things",
      "One long meal a day, and a local dish you'll be told about",
      travelers > 1
        ? "Two things a day for each of you, none of them chosen by you"
        : "Two things a day you didn't choose yourself",
      "Enough held back for airport coffee and one good dinner"
    ];
  }

  function plan(destinations, input) {
    const errors = validate(input);
    if (errors.length) return { ok: false, code: "input", errors: errors };

    const nights = nightsBetween(input.start, input.end);
    const travelers = Math.max(1, Math.min(6, Math.round(Number(input.travelers) || 1)));
    const budget = Number(input.budget);
    const month = Number(input.start.slice(5, 7));

    const priced = destinations.map((d) => ({
      dest: d,
      cost: costFor(d, input.origin, nights, travelers)
    }));

    const affordable = priced.filter((p) => p.cost.total <= budget);
    if (!affordable.length) {
      const cheapest = priced.reduce((a, b) => (a.cost.total <= b.cost.total ? a : b));
      return {
        ok: false,
        code: "budget",
        errors: [
          "Nothing in the dataset fits that for " +
            nights +
            " night" + (nights === 1 ? "" : "s") +
            ". The cheapest trip for these dates needs about " +
            cheapest.cost.total +
            " USD."
        ],
        cheapest: cheapest.cost.total
      };
    }

    /* The mood is a promise, so it filters first. Only when nothing with that
       mood fits the budget does it fall back, and it says so on screen. */
    const matching = affordable.filter((p) => p.dest.vibes.indexOf(input.vibe) !== -1);
    const pool = matching.length ? matching : affordable;
    const moodIgnored = matching.length === 0;

    const seed = [input.start, input.end, budget, input.vibe, travelers].join("|");

    let best = null;
    pool.forEach((p) => {
      const vibe = p.dest.vibes.indexOf(input.vibe) === -1 ? 0 : 1;
      const season = p.dest.months.indexOf(month) === -1 ? 0 : 1;
      const usesBudget = p.cost.total / budget;
      const jitter = hashSeed(seed + "|" + p.dest.code);
      const score = vibe * 3 + season * 2 + usesBudget * 2 + jitter * 0.9;
      if (!best || score > best.score) best = { dest: p.dest, cost: p.cost, score: score };
    });

    const totals = Object.assign({}, best.cost, { held: budget - best.cost.total });
    const revealAt = revealTime(input);

    return {
      ok: true,
      version: 1,
      revealed: false,
      moodIgnored: moodIgnored,
      seed: seed,
      nights: nights,
      travelers: travelers,
      input: {
        budget: budget,
        currency: input.currency || "USD",
        vibe: input.vibe,
        start: input.start,
        end: input.end,
        revealMode: input.revealMode || "airport",
        origin: { code: input.origin.code, city: input.origin.city }
      },
      destination: {
        code: best.dest.code,
        city: best.dest.city,
        country: best.dest.country,
        climate: best.dest.climate,
        dish: best.dest.dish,
        tip: best.dest.tip
      },
      itinerary: buildItinerary(best.dest, nights, seed),
      totals: totals,
      teasers: buildTeasers(nights, travelers),
      revealAt: revealAt
    };
  }

  /* The only shape the sealed screen is allowed to see. If a destination field
     ever shows up here, the app leaks the answer. */
  function sealedView(fullPlan) {
    return {
      nights: fullPlan.nights,
      travelers: fullPlan.travelers,
      start: fullPlan.input.start,
      end: fullPlan.input.end,
      origin: fullPlan.input.origin,
      revealMode: fullPlan.input.revealMode,
      revealAt: fullPlan.revealAt,
      moodIgnored: fullPlan.moodIgnored === true,
      totals: {
        flight: fullPlan.totals.flight,
        bed: fullPlan.totals.bed,
        food: fullPlan.totals.food,
        experiences: fullPlan.totals.experiences,
        total: fullPlan.totals.total,
        held: fullPlan.totals.held
      },
      teasers: fullPlan.teasers
    };
  }

  function isUnlocked(fullPlan, now) {
    return (now || new Date()).getTime() >= new Date(fullPlan.revealAt).getTime();
  }

  const api = {
    plan: plan,
    sealedView: sealedView,
    isUnlocked: isUnlocked,
    nightsBetween: nightsBetween,
    costFor: costFor,
    haversineKm: haversineKm,
    flightPerPerson: flightPerPerson,
    hashSeed: hashSeed,
    VIBES: VIBES,
    MAX_NIGHTS: MAX_NIGHTS
  };

  global.SealedPlanner = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
