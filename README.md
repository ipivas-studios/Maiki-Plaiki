# Maiki Plaiki

3D-Action-Adventure im Browser: Maiki studiert Physik, spielt Hearthstone und muss zurück in seine Emo-Zeit, um wach zu bleiben. Seine Waffe ist eine Bong.

**Jetzt spielen:** https://ipivas-studios.github.io/Maiki-Plaiki/

## Starten

Das Spiel braucht einen kleinen Webserver, ein Doppelklick auf `index.html` reicht nicht:

```
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen. three.js kommt aus dem Internet. Die Physik der Schleuder rechnet planck.js (MIT-Lizenz, `planck-LICENSE.txt`).

## Aufbau

- `index.html` und `*.js`: das Spiel. `level.js` enthält die Kapitel, `kulisse.js` die Umgebung, `spiel.js` den Ablauf
- `bilder/`, `modelle/`, `stimmen/`: Texturen, 3D-Modelle und KI-Stimmen

Die Engine stammt aus [Die Dino-Kassette VI](https://github.com/ipivas-studios/Dino-VI).
Dies ist ein Spaß-Projekt und hat mit den genannten Spielen und Firmen nichts zu tun.

Mit `#test` am Ende der Adresse gibt es im Titel den Knopf „Abschnitte testen“ (`test.js`).
