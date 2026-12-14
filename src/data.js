/* Sealed: the whole dataset. Money is USD per person unless the field says
   otherwise. Figures are rough mid-range estimates for 2026, not quotes.
   Add a city by copying a block; the planner picks from whatever is here. */

(function (global) {
  const destinations = [
    {
      code: "LIS", city: "Lisbon", country: "Portugal", lat: 38.72, lon: -9.14,
      vibes: ["sea", "city", "food"], months: [3, 4, 5, 6, 9, 10],
      hotelNight: 78, dailyPerPerson: 52,
      climate: "Mild days, cool evenings, a wind that smells of the river.",
      dish: "A pastel de nata still warm, with a bica, standing at the counter.",
      tip: "Buy a Viva Viagem card at the airport metro and top it up once.",
      things: [
        "Tram 28 up to Graca, then walk all the way back down",
        "Belem in the morning, monastery first, queue second",
        "LX Factory on a Sunday, before the brunch crowd",
        "Sunset at Miradouro da Senhora do Monte",
        "Garlic prawns at a marble counter, standing"
      ]
    },
    {
      code: "KRK", city: "Krakow", country: "Poland", lat: 50.06, lon: 19.94,
      vibes: ["city", "food"], months: [4, 5, 6, 7, 8, 9],
      hotelNight: 52, dailyPerPerson: 34,
      climate: "Cold mornings, warm by noon, dark early in winter.",
      dish: "Pierogi from a milk bar, not from a restaurant.",
      tip: "Milk bars are the cheap ones and the good ones. No English menu is a good sign.",
      things: [
        "Wawel Hill before the queues form",
        "Kazimierz after dark, one bar at a time",
        "The milk bar lunch, pointing at what looks right",
        "Walk the Planty ring at dusk",
        "Schindler's factory, booked a day ahead"
      ]
    },
    {
      code: "TBS", city: "Tbilisi", country: "Georgia", lat: 41.69, lon: 44.80,
      vibes: ["food", "city", "green"], months: [4, 5, 6, 9, 10],
      hotelNight: 44, dailyPerPerson: 28,
      climate: "Warm days, cold nights, mountains close enough to touch.",
      dish: "Khinkali, held by the top knot, juice first, no fork.",
      tip: "The cable car up to Narikala costs less than a coffee.",
      things: [
        "Sulfur baths in Abanotubani, the cheap private room",
        "The funicular to Mtatsminda for the whole city",
        "Dry bridge flea market on a Sunday",
        "A marshrutka to Mtskheta and back",
        "Wine from a qvevri in the old town"
      ]
    },
    {
      code: "RAK", city: "Marrakesh", country: "Morocco", lat: 31.63, lon: -8.01,
      vibes: ["warm", "food", "city"], months: [2, 3, 4, 5, 10, 11],
      hotelNight: 50, dailyPerPerson: 32,
      climate: "Dry heat in the day, cold the moment the sun drops.",
      dish: "Lamb tagine with preserved lemon, bread, no cutlery.",
      tip: "Hire a guide for one hour on day one. After that you won't need him.",
      things: [
        "Jemaa el-Fnaa at sunset, not at noon",
        "Bahia Palace early, before the coaches",
        "A hammam, the neighbourhood one, not the spa",
        "The tanneries from a rooftop, not from a shop",
        "Mint tea on a riad roof until it goes cold"
      ]
    },
    {
      code: "LJU", city: "Ljubljana", country: "Slovenia", lat: 46.06, lon: 14.51,
      vibes: ["green", "food", "city"], months: [4, 5, 6, 9, 10],
      hotelNight: 62, dailyPerPerson: 40,
      climate: "Green, cool, and wetter than the photos suggest.",
      dish: "Kranjska sausage with mustard and a rye roll.",
      tip: "The centre is car-free. Walk it, and take the river boat once.",
      things: [
        "Castle hill on foot, funicular back down",
        "Riverside market on a Saturday morning",
        "A day trip to Lake Bled by bus",
        "Metelkova after dark",
        "Coffee on the Ljubljanica, slowly"
      ]
    },
    {
      code: "NAP", city: "Naples", country: "Italy", lat: 40.85, lon: 14.27,
      vibes: ["food", "sea", "city"], months: [4, 5, 6, 9, 10],
      hotelNight: 68, dailyPerPerson: 44,
      climate: "Hot, loud, and brighter than the photos.",
      dish: "Pizza margherita from the place with the queue, eaten standing.",
      tip: "The Circumvesuviana train to Pompeii costs a few euros. Ignore the touts inside the station.",
      things: [
        "Spaccanapoli on foot, no map",
        "Pompeii on the first train out",
        "The ferry to Procida for a day",
        "Cappella Sansevero, slot booked",
        "Espresso at the counter, one euro, standing"
      ]
    },
    {
      code: "SVQ", city: "Seville", country: "Spain", lat: 37.39, lon: -5.98,
      vibes: ["warm", "food", "city"], months: [3, 4, 5, 10, 11],
      hotelNight: 58, dailyPerPerson: 38,
      climate: "Dry heat, and shade is a currency.",
      dish: "Espinacas con garbanzos, with bread to mop it up.",
      tip: "Everything closes from 2 to 5. Plan the afternoon around it.",
      things: [
        "Alcazar first thing, tickets bought online",
        "Tapas crawl in Triana",
        "The cathedral roof walk",
        "Plaza de Espana at golden hour",
        "A flamenco bar with no stage"
      ]
    },
    {
      code: "BGO", city: "Bergen", country: "Norway", lat: 60.39, lon: 5.32,
      vibes: ["cold", "green", "sea"], months: [5, 6, 7, 8],
      hotelNight: 110, dailyPerPerson: 72,
      climate: "Cool, wet, and light until very late.",
      dish: "Fish soup, with brown cheese bread on the side.",
      tip: "Skip the Bergen Card unless you'll do three museums. The walks are free.",
      things: [
        "Floyen on foot up, funicular down",
        "The fish market, then away from it",
        "A fjord ferry, the slow one",
        "Bryggen at 7am with nobody there",
        "Raincoat, always, even in July"
      ]
    },
    {
      code: "TLL", city: "Tallinn", country: "Estonia", lat: 59.44, lon: 24.75,
      vibes: ["cold", "city", "food"], months: [5, 6, 7, 8],
      hotelNight: 54, dailyPerPerson: 36,
      climate: "Long light evenings, cold mornings even in summer.",
      dish: "Black bread, herring, and something with dill on it.",
      tip: "The old town is small. The interesting food is in Kalamaja.",
      things: [
        "Telliskivi creative city",
        "The Seaplane Harbour museum",
        "Walk the city wall towers",
        "The ferry to Helsinki, if a day is spare",
        "A slow breakfast in a Kalamaja kohvik"
      ]
    },
    {
      code: "MLA", city: "Valletta", country: "Malta", lat: 35.90, lon: 14.51,
      vibes: ["sea", "warm", "food"], months: [4, 5, 6, 9, 10],
      hotelNight: 66, dailyPerPerson: 42,
      climate: "Sun, salt, and a wind that never stops.",
      dish: "Pastizzi from a hole in the wall. Two of them. Hot.",
      tip: "Buses go everywhere slowly. The ferries are faster and better.",
      things: [
        "The ferry to Sliema for the skyline",
        "Mdina at dusk",
        "Swim at St Peter's Pool",
        "The co-cathedral, for the floor alone",
        "Marsaxlokk fish market on a Sunday"
      ]
    },
    {
      code: "GYD", city: "Baku", country: "Azerbaijan", lat: 40.41, lon: 49.87,
      vibes: ["city", "food", "warm"], months: [4, 5, 6, 9, 10],
      hotelNight: 46, dailyPerPerson: 30,
      climate: "Windy, warm, and drier than the Caspian looks.",
      dish: "Plov with saffron and chestnut, from a canteen.",
      tip: "The metro is a museum. Ride it once just to look up.",
      things: [
        "The old city walls at night",
        "Heydar Aliyev Centre, inside too",
        "The funicular to Highland Park",
        "Qobustan petroglyphs, half a day",
        "Tea with jam, in a garden"
      ]
    },
    {
      code: "BKK", city: "Bangkok", country: "Thailand", lat: 13.76, lon: 100.50,
      vibes: ["warm", "food", "city"], months: [11, 12, 1, 2],
      hotelNight: 38, dailyPerPerson: 26,
      climate: "Hot, wet, and air-conditioned in between.",
      dish: "Boat noodles, small bowls, at least four of them.",
      tip: "The skytrain beats a taxi every time between 4 and 8pm.",
      things: [
        "The river boat, all the way up",
        "Wat Pho early, before the heat",
        "Chatuchak on a Saturday",
        "Eat on Soi 38 after dark",
        "Ayutthaya by train for the day"
      ]
    },
    {
      code: "MEX", city: "Mexico City", country: "Mexico", lat: 19.43, lon: -99.13,
      vibes: ["city", "food"], months: [11, 12, 1, 2, 3],
      hotelNight: 55, dailyPerPerson: 35,
      climate: "Cool mornings, hot afternoons, rain in the evening.",
      dish: "Tacos al pastor, cut from the spinning thing, with pineapple.",
      tip: "The metro is cheap and fast. Keep your bag in front.",
      things: [
        "Centro Historico on a Sunday",
        "Coyoacan and the Frida house, booked ahead",
        "Xochimilco on a weekday",
        "Mercado de Medellin for lunch",
        "The anthropology museum, half a day minimum"
      ]
    },
    {
      code: "KEF", city: "Reykjavik", country: "Iceland", lat: 63.99, lon: -22.62,
      vibes: ["cold", "green"], months: [6, 7, 8],
      hotelNight: 125, dailyPerPerson: 78,
      climate: "Cold, windy, and bright at midnight.",
      dish: "A hot dog from the stand by the harbour, with everything.",
      tip: "Rent a car for two days instead of joining a tour bus.",
      things: [
        "The Golden Circle, self-driven",
        "A geothermal pool, the local one",
        "The south coast as far as Vik",
        "Whale watching from the old harbour",
        "Walk to the lighthouse at Grotta"
      ]
    }
  ];

  const origins = [
    { code: "CAI", city: "Cairo", lat: 30.11, lon: 31.24 },
    { code: "IST", city: "Istanbul", lat: 41.28, lon: 28.75 },
    { code: "DXB", city: "Dubai", lat: 25.25, lon: 55.36 },
    { code: "LHR", city: "London", lat: 51.47, lon: -0.45 },
    { code: "CDG", city: "Paris", lat: 49.01, lon: 2.55 },
    { code: "MAD", city: "Madrid", lat: 40.47, lon: -3.56 },
    { code: "JFK", city: "New York", lat: 40.64, lon: -73.78 },
    { code: "BOM", city: "Mumbai", lat: 19.09, lon: 72.87 },
    { code: "SIN", city: "Singapore", lat: 1.36, lon: 103.99 },
    { code: "NBO", city: "Nairobi", lat: -1.32, lon: 36.93 },
    { code: "GRU", city: "Sao Paulo", lat: -23.43, lon: -46.47 },
    { code: "SYD", city: "Sydney", lat: -33.94, lon: 151.18 }
  ];

  /* Fixed offline rates, rounded. Good enough to read a budget in your own
     currency; nowhere near good enough to settle an invoice. */
  const rates = { USD: 1, EUR: 0.92, GBP: 0.79, EGP: 48.6 };

  const data = { destinations, origins, rates };

  global.SEALED_DATA = data;
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof globalThis !== "undefined" ? globalThis : this);
