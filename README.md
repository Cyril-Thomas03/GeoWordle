<p align="center">
  <img src="https://github.com/Cyril-Thomas03/GeoWordle/blob/develop/geo-wordle/src/images/geowordleBanner.png">
</p>

# GeoWordle

[![All Contributors](https://img.shields.io/badge/all_contributors-3-orange.svg)](#-contribution)
[![CodeFactor](https://www.codefactor.io/repository/github/ppy/osu/badge)](https://www.codefactor.io/repository/github/ppy/osu)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](https://opensource.org/licenses/MIT)

A daily geography puzzle that mixes GeoGuessr and Wordle. You're dropped somewhere in the world in Google Street View. Pin your guess on the map. If you're not within 200 km, you get a compass hint pointing toward the answer, plus the distance. You have six guesses.

<p align="center">
  <img src="https://github.com/Cyril-Thomas03/GeoWordle/blob/develop/geo-wordle/src/images/featuresCollage.png" width="800">
</p>

## Features

- **Daily puzzle**: everyone gets the same location each day (seeded by date), and a new one drops at midnight.
- **Practice mode**: unlimited random rounds.
- **Directional hints**: every miss shows an arrow (N, NE, E, …), the distance and a "temperature" (Scorching → Freezing). The map shades a wedge from each miss toward the answer. Arrows follow the map, so a straight line on the map from your pin points at the answer, and they wrap across the date line.
- **Bonus clues**: the continent unlocks after 3 misses and the country after 5.
- **Wordle-style board, stats and sharing**: streaks, win %, guess distribution and a spoiler-free emoji summary for your clipboard.
- **Hard mode** (direction only) and **km / mi** units.
- Progress is saved in `localStorage`, so a refresh never loses your game.
- Locations come from 200+ regions with official Street View coverage across every continent. User-uploaded photospheres and indoor panoramas are filtered out.

## Getting Started

You need [Node.js](https://nodejs.org/en/download/) 20+ and a Google Maps API key with the **Maps JavaScript API** enabled ([get one here](https://developers.google.com/maps/documentation/javascript/get-api-key#get-the-api-key)). Enabling the **Geocoding API** as well turns on the country clue and the place name on the results screen. Without it the game still works.

```bash
# Clone the project
git clone https://github.com/Cyril-Thomas03/GeoWordle
cd GeoWordle/geo-wordle

# Install dependencies
npm install

# Add your API key
cp .env.example .env.local   # then paste your key into .env.local

# Run the dev server
npm start
```

Open http://localhost:3000 in your browser.

| Command         | What it does                       |
| --------------- | ---------------------------------- |
| `npm start`     | Start the Vite dev server          |
| `npm run build` | Production build into `dist/`      |
| `npm test`      | Run the unit tests (Vitest)        |

Because the key ships to the browser, restrict it to your site's domain (HTTP referrer restriction) in the Google Cloud console.

## Project layout

```
geo-wordle/src
├── App.jsx                # shell: header, modals, settings & stats
├── components/
│   ├── Game.jsx           # one round: Street View + map + hint board
│   ├── StreetView.jsx     # panorama (no address / road labels)
│   ├── GuessMap.jsx       # guess map, hint wedges, answer reveal
│   ├── HintCard.jsx       # latest hint + unlockable clues
│   ├── GuessGrid.jsx      # Wordle-style guess rows
│   └── …Modal.jsx         # help, stats, settings, results
├── hooks/useGame.js       # round state, persistence, location search
└── lib/
    ├── geo.js             # distance, map bearing, wedge geometry, tiers
    ├── regions.js         # Street View coverage regions
    ├── googleMaps.js      # API loader, location finder, reverse geocode
    ├── daily.js           # puzzle numbering + seeded RNG
    ├── storage.js         # localStorage + stats
    └── share.js           # emoji share text
```

## 👏 Contribution

<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="33.33%"><a href="https://github.com/Cyril-Thomas03"><img src="https://avatars.githubusercontent.com/u/56742762?v=4?s=100" width="100px;" alt="Cyril Thomas"/><br /><sub><b>Cyril Thomas</b></sub></a><br /><a href="https://github.com/Cyril-Thomas03/GeoWordle/commits?author=Cyril-Thomas03" title="?">😳🍆</a></td>
      <td align="center" valign="top" width="33.33%"><a href="https://github.com/jasonau3"><img src="https://avatars.githubusercontent.com/u/98290381?v=4?s=100" width="100px;" alt="Jason Au"/><br /><sub><b>Jason Au</b></sub></a><br /><a href="https://github.com/Cyril-Thomas03/GeoWordle/commits?author=jasonau3" title="Code">💻</a> <a href="#design-jasonau3" title="Design">🎨</a> </td>
      <td align="center" valign="top" width="33.33%"><a href="https://github.com/SamsonHa2"><img src="https://avatars.githubusercontent.com/u/56209528?v=4?s=100" width="100px;" alt="Samson Ha"/><br /><sub><b>Samson Ha</b></sub></a><br /><a href="https://github.com/Cyril-Thomas03/GeoWordle/commits?author=SamsonHa2" title="Code">💻</a></td>
    </tr>
  </tbody>
</table>
