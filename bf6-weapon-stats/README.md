# Battlefield 6 Weapon Stats Chart

An interactive web-based tool for viewing, comparing, and analyzing weapon statistics in Battlefield 6.

## Features

- **Weapon Stats Table**: View all weapons with sortable columns and filters
- **Weapon Comparison**: Compare any two weapons side-by-side with radar charts and TTK comparison
- **Attachment Builder**: Build weapon loadouts using the Pick 100 point system
- **Visual Charts**: Interactive charts showing damage vs RPM, TTK by range, velocity by category, and more
- **CSV Export**: Export all weapon data or specific comparisons to spreadsheet format

## Getting Started

### Running Locally

1. Start a local web server in the project directory:

   ```bash
   # Using Python 3
   python3 -m http.server 8000

   # Using Node.js (if http-server is installed)
   npx http-server

   # Using PHP
   php -S localhost:8000
   ```

2. Open your browser and navigate to `http://localhost:8000`

### File Structure

```
bf6-weapon-stats/
├── index.html              # Main HTML file
├── css/
│   └── styles.css          # All styles
├── js/
│   ├── app.js              # Main application logic
│   ├── data-loader.js      # Data loading and utilities
│   ├── weapon-table.js     # Weapon table rendering
│   ├── comparison.js       # Weapon comparison feature
│   ├── attachment-builder.js # Attachment builder feature
│   ├── charts.js           # Chart visualizations
│   └── export.js           # CSV/JSON export functionality
├── data/
│   ├── weapons.json        # Weapon statistics data
│   └── attachments.json    # Attachment data and modifiers
└── README.md
```

## Updating Weapon Data

### Manual Updates

When weapon stats are updated in the game, modify the JSON files in the `data/` folder:

#### weapons.json

Each weapon has the following structure:

```json
{
  "id": "weapon_id",
  "name": "Weapon Name",
  "category": "Assault Rifle",
  "unlockLevel": 1,
  "stats": {
    "damage": {
      "base": 30,
      "minDamage": 22,
      "headshotMultiplier": 1.34,
      "dropoffStart": 10,
      "dropoffEnd": 50
    },
    "bulletsToKill": {
      "0m": 3,
      "20m": 4,
      "35m": 5,
      "75m": 5
    },
    "timeToKill": {
      "0m": 167,
      "20m": 250,
      "35m": 333,
      "75m": 400
    },
    "rateOfFire": 720,
    "magazineSize": 30,
    "reloadTime": {
      "tactical": 2.1,
      "empty": 2.8
    },
    "bulletVelocity": 650,
    "adsTime": "TBD",
    "recoilDirection": "vertical",
    "accuracy": {
      "burst": 0.85,
      "closeQuarters": 0.92,
      "longRange": 0.75
    },
    "mobility": 50,
    "control": 55,
    "precision": 60
  },
  "attachments": {
    "unlocks": [
      {"level": 1, "slot": "optic", "name": "Iron Sights", "pointCost": 0},
      {"level": 5, "slot": "underbarrel", "name": "Vertical Grip", "pointCost": 35}
    ]
  }
}
```

#### attachments.json

Attachments are organized by slot:

```json
{
  "muzzle": [
    {
      "id": "compensator",
      "name": "Compensator",
      "pointCost": 20,
      "description": "Reduces horizontal recoil",
      "statModifiers": {
        "control": 8,
        "horizontalRecoil": -15
      }
    }
  ]
}
```

### Data Sources

The weapon data in this project was compiled from:

- [Sym.gg](https://sym.gg/legacy/index.html?game=bf6&page=charts) - Primary weapon data source
- [GitHub bf6_guns](https://github.com/bdeland/bf6_guns) - Community-compiled TTK data
- [Battlefinity.gg](https://battlefinity.gg/weapon-stats/battlefield) - TTK comparator
- [BattlefieldMeta.gg](https://battlefieldmeta.gg/) - Meta tier rankings

### TBD Values

Values marked as "TBD" indicate data that hasn't been collected yet. To update:

1. Find the actual value from in-game testing or data sources
2. Replace `"TBD"` with the actual numeric value
3. Update the `lastUpdated` field in metadata

## Future Data Connector Options

For automated updates, consider these approaches:

1. **GitHub Raw Files**: Fetch from community repositories like bf6_guns
2. **Web Scraping**: Parse sym.gg or similar sites (requires handling dynamic content)
3. **Official API**: If EA/DICE releases an official stats API
4. **Community APIs**: Check tracker.gg or similar services for API access

## Categories

- Assault Rifles (8 weapons)
- Carbines (8 weapons)
- SMGs (8 weapons)
- LMGs (8 weapons)
- DMRs (4 weapons)
- Sniper Rifles (3 weapons)
- Shotguns (3 weapons)
- Pistols (4 weapons)

## Pick 100 Attachment System

Battlefield 6 uses a point-based attachment system:

- Each weapon has 100 points to allocate
- Attachments cost varying points (0-45 pts)
- Only one attachment per slot
- Some weapons have restricted slots based on category

## Browser Support

Tested on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

This project is for personal/educational use. Battlefield 6 and all related assets are property of Electronic Arts / DICE.
