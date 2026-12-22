MonsterDrop – Version 0.2
Die ZIP vollständig entpacken. Am Computer index.html im Browser öffnen.
Für Safari auf dem iPhone den gesamten Inhalt mit unveränderter Ordnerstruktur
auf einen statischen Webserver laden. Die Dateien-App zeigt nur eine Vorschau.
Zum Test im eigenen WLAN am Computer im entpackten Ordner ausführen:
python3 -m http.server 8000
Am Handy im gleichen WLAN http://IP-DES-COMPUTERS:8000 öffnen.
Nur im eigenen vertrauenswürdigen Netzwerk nutzen. Beenden mit Strg+C.

Truhe antippen für 5 Münzen. Mit den Pfeilen Truhe wählen.
Truhe öffnen zieht ein Monster. Im Inventar Duplikate verkaufen.
Alle Münzen sind reine Spielwährung. Es gibt keine Echtgeldkäufe.
Der Spielstand liegt lokal im Browser (localStorage, monsterdrop-v1).
Beim Wechsel von Browser, Adresse oder Gerät wird er nicht übertragen.
Bei lokalen Dateien kann die Speicherung je nach Browser eingeschränkt sein.

index.html – Aufbau
style.css – Gestaltung und Animationen
spiel.js – Spielregeln, Preise, Gewinnchancen, Speicherung
assets/0.webp bis 2.webp – Truhen
assets/3.webp bis 8.webp – Monster
 assets/wald.webp – Hintergrund der Truhen
Keine externen Bibliotheken oder Build-Schritte erforderlich.

Update von Version 0.1
Alle Dateien einschließlich assets im bisherigen Webverzeichnis ersetzen.
Bei gleicher Adresse (Protokoll, Host und Port) im selben Browser bleibt der
Spielstand erhalten, sofern die Websitedaten nicht gelöscht wurden.
