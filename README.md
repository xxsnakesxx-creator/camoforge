# CAMO//FORGE

**PROD. BY KAIZO**

Ein Sammel- und Upgrade-Browsergame. Öffne Kisten, sammle Figuren unterschiedlicher Seltenheit, fusioniere sie und steige im Level auf.

## Features

- 7 Kisten mit eigenen Preisen und Drop-Raten (Grau → Rot)
- 23 einzigartige Figuren in 7 Seltenheitsstufen
- Sammlung mit Album-Ansicht (besessen / fehlend)
- Fusion-System: 3 gleiche Figuren → höhere Sternstufe
- Level-System mit XP und Kisten-Freischaltungen
- Automatischer Speicherstand (localStorage)
- Responsive Design für Desktop und iPhone
- Kein Backend, keine Registrierung, kein Echtgeld

## Startguthaben

500 Credits

## Kisten-Preise

| Kiste     | Preis    | Freischaltung |
|-----------|----------|---------------|
| Grau      | 100      | Level 1       |
| Grün      | 250      | Level 1       |
| Blau      | 600      | Level 3       |
| Lila      | 1.400    | Level 5       |
| Gold      | 3.500    | Level 8       |
| Rainbow   | 9.000    | Level 12      |
| Rot       | 20.000   | Level 15      |

## Installation / GitHub Pages

1. Dieses Repository als neues Repo auf GitHub anlegen oder die Dateien hochladen.
2. Unter **Settings → Pages** die Branch `main` (oder `master`) und den Root-Ordner auswählen.
3. Nach dem Deploy ist das Spiel unter `https://<username>.github.io/<repo>/` erreichbar.
4. Optional: Eigene Domain `camoforge.de` in den Pages-Einstellungen hinterlegen.

Lokal testen:

```bash
# Einfach index.html im Browser öffnen
# oder mit einem lokalen Server:
npx serve .
```

## Dateistruktur

```
camoforge/
├── index.html
├── style.css
├── game.js
├── README.md
└── assets/
    └── figures/
        ├── rookie_trooper.jpg
        ├── slime_grunt.jpg
        ├── scrap_bot.jpg
        ├── star_scout.jpg
        ├── veteran_soldier.jpg
        ├── cyber_drone.jpg
        ├── elite_trooper.jpg
        └── void_mage.jpg
```

Weitere Figuren nutzen Platzhalter-Grafiken (Initialen). Diese können später durch eigene KI-Bilder ersetzt werden.

## Spielstand

Der Spielstand wird automatisch im Browser (localStorage) gespeichert.  
Zum Zurücksetzen: Profil → „Spielstand zurücksetzen“.

## Weiterentwicklung

Geplante Erweiterungen:

- Mehr Figuren und hochwertige Bilder
- Animierte Kisten-Öffnung mit Partikeln
- Tages-Challenges / Missions
- Leaderboard (optional mit leichtem Backend)
- Sound-Effekte

---

CAMO//FORGE · PROD. BY KAIZO
