# ✈️ Sealed

**A trip planner that plans the whole trip and won't tell you where you're going until you're at the airport.**

You give it a budget, your dates, where you're flying from and a mood. It picks the city, prices the flights, the bed, the food and the things you'll do, and hands you a boarding pass with `???` where the airport code should be. The destination opens on its own when you're at the airport, or on whatever date you chose.

One page. No framework, no build step, no backend, no API key.

---

## ⚡ Quick Start

```bash
git clone https://github.com/muhammed-a-coder/Sealed.git
cd Sealed
python3 -m http.server 8080
```

Open **http://localhost:8080**. Double-clicking `index.html` also works.

```bash
npm test
```

Runs the planner tests with Node's own test runner. Node 18 or newer, nothing to install.

---

## 🧭 What It Does

1. **Asks for four things**: a total budget, two dates, the airport you're leaving from, and a mood (warm, sea, city, food, green, cold). It never asks where you want to go.
2. **Picks the city** from a built-in dataset of fourteen, scoring each one on mood match, whether the month is a good one there, and how well it uses your budget. The same inputs always pick the same city, so a refresh doesn't move you to another country.
3. **Prices the whole trip**: return flight for everyone, a bed per night, food and local transport per person per day, eight percent for experiences, and what's left over.
4. **Seals it**: the plan is stored in your browser, the boarding pass shows your airport and `???`, and the sealed screen is built from a projection that does not contain the city, the country, the airport code or a single thing to do.
5. **Counts down** to the reveal you chose: at the airport (06:00 on departure day, three hours before an assumed 09:00 flight), a date and time you pick, or immediately.
6. **Opens once**: city, country, a climate line, a day-by-day itinerary, the one dish to eat, one local tip, and where the money went.
7. **Works on a phone**, keeps the trip across refreshes, and can hand the sealed trip to your phone as a link you copy and open there.

---

## 🧠 Why it hides the destination

The reel's idea contradicts itself: "based on your destination" and "won't tell you where you're going" cannot both be true, because a destination you typed is a destination you know.

So this takes the reading that makes a product. You never name a place. You give constraints, the app does the choosing, and the answer stays sealed behind a moment you set. The surprise is real, and the planning still happens up front.

---

## 🛠️ Built With

- **Vanilla HTML, CSS and JavaScript** (it has to run on GitHub Pages and open by double-clicking a file, so a build step would only get in the way)
- **`src/data.js`, a hand-written dataset of 14 cities and 12 departure airports** (no API key to lose, no rate limit, no bill, and it works with the wifi off)
- **Haversine distance and a flat rate per kilometre for flights** (a real fare needs a paid flight API; a straight-line estimate is the honest thing this can do offline, and the README says so)
- **`localStorage` with base64url encoding for the sealed plan** (no account, no server, and the answer isn't sitting in plain text for a curious friend to read)
- **`node --test` for the planner** (the logic is pure functions, so it can be tested without a browser or a dependency)

---

## 📝 Notes

- Every price is an estimate from the dataset, not a quote. They are 2026 mid-range figures for one person, in USD.
- Flights assume a 09:00 departure and cost from straight-line distance, with a 90 USD return floor per person. Real fares differ, sometimes by a lot, and nothing here books anything.
- The reveal is honest about the clock and nothing else: it reads your device's time, so changing the clock opens the envelope early. Fixing that needs a server.
- The sealed plan is base64, not encryption. It keeps the answer out of a casual glance, not out of someone determined.
- The demo reveal button exists so the app can be shown to someone in ten seconds. Delete that button and the seal is real.
- Currency conversion uses fixed offline rates, good enough to read a budget in your own money and not good enough to settle an invoice.
- No analytics, no tracking, no network requests after the page loads.
- Thirty nights is the most it will plan.
- The dataset is the whole product. Add a city to `src/data.js` and the planner will start using it.

---

## 📄 License

MIT License with Attribution. Reuse is fine, but you must give visible credit to [muhammed-a-coder](https://github.com/muhammed-a-coder). See [LICENSE](LICENSE).

---

**Author:** [Muhammed Azzouz Ali](https://github.com/muhammed-a-coder)
