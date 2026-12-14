/* Run with `npm test` (Node 18+, no installs). These cover the two things that
   would actually ruin the app: a trip that costs more than the budget, and a
   sealed screen that leaks the destination. */

const test = require("node:test");
const assert = require("node:assert/strict");

const DATA = require("../src/data.js");
const P = require("../src/planner.js");

const cairo = DATA.origins.filter((o) => o.code === "CAI")[0];

function input(overrides) {
  return Object.assign(
    {
      budget: 900,
      currency: "USD",
      travelers: 1,
      origin: cairo,
      start: "2027-04-10",
      end: "2027-04-14",
      vibe: "city",
      revealMode: "airport",
      revealAt: ""
    },
    overrides || {}
  );
}

test("plans a trip that fits the budget", () => {
  const plan = P.plan(DATA.destinations, input());
  assert.equal(plan.ok, true);
  assert.ok(plan.destination.city);
  assert.ok(plan.totals.total <= 900, "total " + plan.totals.total + " over budget");
  assert.equal(plan.totals.held, 900 - plan.totals.total);
});

test("same inputs give the same trip", () => {
  const a = P.plan(DATA.destinations, input());
  const b = P.plan(DATA.destinations, input());
  assert.equal(a.destination.code, b.destination.code);
  assert.deepEqual(a.itinerary, b.itinerary);
});

test("never picks a trip it cannot afford", () => {
  const budgets = [300, 500, 900, 1600, 3000];
  const vibes = P.VIBES;
  const starts = ["2027-01-08", "2027-04-10", "2027-07-03", "2027-10-16"];
  const travelers = [1, 2, 4];

  budgets.forEach((budget) => {
    vibes.forEach((vibe) => {
      starts.forEach((start) => {
        travelers.forEach((n) => {
          const end = new Date(start + "T00:00:00");
          end.setDate(end.getDate() + 4);
          const plan = P.plan(
            DATA.destinations,
            input({ budget: budget, vibe: vibe, start: start, end: end.toISOString().slice(0, 10), travelers: n })
          );
          if (plan.ok) {
            assert.ok(
              plan.totals.total <= budget,
              "over budget: " + plan.totals.total + " > " + budget
            );
          } else {
            assert.equal(plan.code, "budget");
            assert.ok(plan.cheapest > budget);
          }
        });
      });
    });
  });
});

test("a budget too small says so instead of picking something anyway", () => {
  const plan = P.plan(DATA.destinations, input({ budget: 120 }));
  assert.equal(plan.ok, false);
  assert.equal(plan.code, "budget");
  assert.match(plan.errors[0], /cheapest trip/i);
});

test("the sealed view names no destination", () => {
  const plan = P.plan(DATA.destinations, input());
  const view = P.sealedView(plan);
  const text = JSON.stringify(view);
  const d = plan.destination;

  assert.equal(text.includes(d.city), false, "leaked the city");
  assert.equal(text.includes(d.country), false, "leaked the country");
  assert.equal(text.includes(d.code), false, "leaked the airport code");
  assert.equal(text.includes("destination"), false, "has a destination key");

  const full = DATA.destinations.filter((x) => x.code === d.code)[0];
  full.things.forEach((thing) => {
    assert.equal(text.includes(thing), false, "leaked an activity");
  });
});

test("the airport reveal lands at 06:00 on departure day", () => {
  const plan = P.plan(DATA.destinations, input());
  const at = new Date(plan.revealAt);
  assert.equal(at.getFullYear(), 2027);
  assert.equal(at.getMonth(), 3);
  assert.equal(at.getDate(), 10);
  assert.equal(at.getHours(), 6);
});

test("a reveal on a chosen date is honoured", () => {
  const plan = P.plan(DATA.destinations, input({ revealMode: "date", revealAt: "2027-03-01T18:30" }));
  const at = new Date(plan.revealAt);
  assert.equal(at.getMonth(), 2);
  assert.equal(at.getDate(), 1);
  assert.equal(at.getHours(), 18);
  assert.equal(at.getMinutes(), 30);
});

test("the gate stays shut before its time and opens after", () => {
  const plan = P.plan(DATA.destinations, input());
  const justBefore = new Date(new Date(plan.revealAt).getTime() - 60000);
  assert.equal(P.isUnlocked(plan, justBefore), false);
  assert.equal(P.isUnlocked(plan, new Date(plan.revealAt)), true);
});

test("nights are counted, and the itinerary runs one day past them", () => {
  const plan = P.plan(DATA.destinations, input());
  assert.equal(plan.nights, 4);
  assert.equal(plan.itinerary.length, 5);
  assert.equal(P.nightsBetween("2027-04-10", "2027-04-14"), 4);
});

test("a trip needs at least one night", () => {
  const plan = P.plan(DATA.destinations, input({ end: "2027-04-10" }));
  assert.equal(plan.ok, false);
  assert.equal(plan.code, "input");
});

test("a four-night trip never repeats an afternoon", () => {
  const plan = P.plan(DATA.destinations, input());
  assert.equal(plan.ok, true);
  const items = plan.itinerary.reduce((all, day) => all.concat(day.items), []);
  const repeats = items.filter((item, i) => items.indexOf(item) !== i);
  assert.deepEqual(repeats, [], "repeated: " + repeats.join(" / "));
});

test("a long trip still fills every day", () => {
  const plan = P.plan(DATA.destinations, input({ budget: 4000, end: "2027-04-24" }));
  assert.equal(plan.ok, true);
  assert.equal(plan.itinerary.length, 15);
  plan.itinerary.forEach((day) => {
    assert.ok(day.label && day.title && day.items.length >= 1, "empty day: " + day.label);
  });
});

test("farther cities cost more to reach", () => {
  const lisbon = DATA.destinations.filter((d) => d.code === "LIS")[0];
  const tbilisi = DATA.destinations.filter((d) => d.code === "TBS")[0];
  assert.ok(P.flightPerPerson(cairo, lisbon) > P.flightPerPerson(cairo, tbilisi));
});

test("the dataset is sane", () => {
  DATA.destinations.forEach((d) => {
    assert.ok(d.code && d.city && d.country, "missing identity");
    assert.ok(Number.isFinite(d.lat) && Number.isFinite(d.lon), d.code + " has no coordinates");
    assert.ok(d.hotelNight > 0 && d.dailyPerPerson > 0, d.code + " has no prices");
    assert.ok(d.things.length >= 4, d.code + " needs at least four things to do");
    assert.ok(d.months.length >= 3, d.code + " needs some good months");
    d.vibes.forEach((v) => assert.ok(P.VIBES.includes(v), d.code + " has unknown vibe " + v));
  });
});

test("a mood you can afford is honoured", () => {
  const plan = P.plan(DATA.destinations, input({ vibe: "sea", budget: 1600, end: "2027-04-15" }));
  assert.equal(plan.ok, true);
  const d = DATA.destinations.filter((x) => x.code === plan.destination.code)[0];
  assert.ok(d.vibes.includes("sea"), "picked " + d.city + " for a sea trip");
  assert.equal(plan.moodIgnored, false);
});

test("when no city with that mood fits, it says so instead of pretending", () => {
  const plan = P.plan(
    DATA.destinations,
    input({ vibe: "cold", budget: 600, start: "2027-04-10", end: "2027-04-14" })
  );
  assert.equal(plan.ok, true, "a cheaper trip should still exist");
  const d = DATA.destinations.filter((x) => x.code === plan.destination.code)[0];
  assert.equal(d.vibes.includes("cold"), false);
  assert.equal(plan.moodIgnored, true);
  assert.equal(P.sealedView(plan).moodIgnored, true);
});
