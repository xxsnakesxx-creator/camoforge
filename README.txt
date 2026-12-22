BEYOND ORBIT  |  Spieltest 0.1
==============================

Start auf GitHub Pages
ZIP zuerst vollständig entpacken. index.html, style.css, engine.js,
game.js und den gesamten Ordner assets zusammen in den veröffentlichten
Ordner hochladen. Für einen Test neben einem bestehenden Spiel kannst du
z. B. einen Unterordner orbit verwenden und danach /orbit/ aufrufen.
Eine vorhandene CNAME-Datei und die Einstellungen deiner Domain beibehalten.
Die ZIP enthält bewusst keine Domain-Konfiguration und ändert deine Website
nicht von allein. Du brauchst keine Datenbank, keinen Build und keine API-Keys.

Am Computer kannst du auch index.html direkt im Browser öffnen.
Auf dem Handy bitte die veröffentlichte Webseite verwenden, nicht die
Dateivorschau. Alle Spielgrafiken sind mitgeliefert.

Schnell ausprobieren
Über das Zahnrad oben rechts → Testkolonie öffnen erhältst du sofort eine
ausgebaute Fabrik mit laufendem Verkauf. Die Demo hat einen eigenen Spielstand.
Dort kannst du über das Zahnrad auch zur normalen Kolonie zurückkehren.
Direktaufruf nach dem Hochladen: index.html?demo=1

Vom ersten Bohrer bis zur Außenmine
1. Tippe auf den Boden oder den Boost. Leuchtende Adern geben Credits.
2. „Alle verkaufen“ verkauft das gesamte Erz und alle ganzen Barren, auch
   Reserven. Unter Handel kannst du stattdessen einzelne Waren verkaufen.
3. Baue Solaranlage, Förderband und Schmelzwerk. Die Plusfelder oder die
   Liste „Bauplätze“ öffnen das jeweilige Menü.
4. Tippe auf fertige Anlagen für Komponenten. Das Schmelzwerk verarbeitet
   5 Erz zu 1 Barren. Pausiere es, wenn du mehr Erz zurückhalten möchtest.
5. Baue das Labor für Forschungspunkte. Erforsche den Handelscomputer
   und lege in Handel automatische Verkäufe und Reserven fest.
6. Bei Strommangel die Solarzellen verbessern. Tippe oben auf die MW-Anzeige
   für die Übersicht. Unter Mehr findest du deine Produktionsanalyse.
7. Erforsche Raumfahrt, baue den Raumhafen und starte eine Sonde. Ein
   Kolonieschiff errichtet anschließend eine Außenmine. Ziel sind 3 Minen.

Speichern
Automatisch alle paar Sekunden und bei Aktionen im Browser. Offline zunächst
maximal 1 Stunde, durch Forschung bis 72 Stunden. Bei vollen Lagern stoppt
die jeweilige Produktion. Ein bereits laufender Bau- oder Forschungsauftrag
kann auch nach dem Limit fertig werden.
Nur einen Tab pro Spielstand verwenden. Vor Browser- oder Gerätewechsel den
Stand über das Zahnrad als JSON exportieren und später importieren. Das
Löschen von Websitedaten entfernt auch die lokale Sicherung.

Umfang
Die Testversion hat beschleunigte Zeiten und eine isometrische 2D-Spielwelt.
Marktpreise wechseln im Minutentakt. Seltene Funde werden direkt vergütet.
Die Außenminen liefern Erz ins Hauptlager und sind keine separaten Karten.
Die vollständige Wirtschaft, Komponentenfabrik, weitere Galaxien, Manager,
Bank, Prestige und die übrigen Langzeitsysteme sind für spätere Versionen
geplant. Es gibt keine Konten oder Echtgeldkäufe.
