# CAMO//FORGE

**PROD. BY KAIZO**

Ein browserbasiertes Sammelspiel: Kisten öffnen, Figuren sammeln, doppelte Figuren fusionieren und im Level aufsteigen.

## Enthalten

- 7 Kistentypen mit unterschiedlichen Preisen, Freischaltleveln und Drop-Raten
- 23 Figuren in 7 Seltenheitsstufen
- Sammelalbum mit Ansichten für alle, besessene und fehlende Figuren
- Fusion: 3 gleiche Figuren derselben Sternstufe werden zu 1 Figur der nächsthöheren Stufe
- Getrennte Bestände für ★1 bis ★5, damit Fusionen korrekt verrechnet werden
- XP, Level, tägliche Belohnung und einmaliger Startbonus
- Automatischer Spielstand im Browser (`localStorage`)
- Responsive Darstellung für Smartphone und Desktop

## Dateistruktur

```text
/
├── CNAME                 # bestehende Domain-Datei camoforge.de beibehalten
├── index.html
├── style.css
├── game.js
├── sw.js                 # entfernt den alten Service Worker
├── README.md
└── assets/figures/       # 8 vorhandene Figurenbilder
```

15 der 23 Figuren verwenden derzeit gestaltete Text-Platzhalter. Die passenden Bilddateien können später ergänzt werden.

## Veröffentlichung auf GitHub Pages

1. Die Dateien und den Ordner `assets/figures/` in das Stammverzeichnis des bestehenden Repositorys hochladen.
2. `index.html`, `style.css`, `game.js`, `README.md` und `sw.js` ersetzen bzw. neu hinzufügen.
3. Die vorhandene Datei `CNAME` **nicht löschen**; sie verbindet die Domain `camoforge.de`.
4. Die alten `Mw4/`- und `Warzone/`-Dateien sowie `README.txt` werden für diese Spielversion nicht benötigt und können entfernt werden, sofern sie noch im Repository liegen.
5. Nach der Veröffentlichung die Seite einmal neu laden. Die neue Seite meldet den alten Service Worker ab und entfernt dessen alte Cache-Einträge.

## Spielstand und Datenschutz

Es gibt aktuell kein Konto und keinen Server. Der Spielstand wird nur lokal im jeweiligen Browser gespeichert. Er wird daher nicht automatisch zwischen Geräten übertragen und kann beim Löschen der Browserdaten verloren gehen.

Zum Zurücksetzen im Spiel: **Profil → Spielstand zurücksetzen**.

---

CAMO//FORGE · PROD. BY KAIZO
