---
name: neues-tool-bauen
description: Baut ein eigenständiges Unterrichts-Tool (Spiel, Timer, Quiz, Übung) als Unterordner mit einer einzigen index.html. Nimm sie, wenn ein neues Tool für den Unterricht entstehen oder ein vorhandenes in hausaufgaben/ oder pixel/ größer umgebaut werden soll.
---

# Neues Tool bauen

## Schritte
1. **Auftrag klären:** Jahrgang, Thema, Ziel, Dauer, Gerät (Handy, iPad, Beamer) und ob jedes Kind ein Gerät hat. Fehlt etwas Wichtiges, frag einmal gesammelt.
2. **Vorhandenes ansehen:** Prüf, ob `hausaufgaben/`, `pixel/` oder die Haupt-App das schon können oder als Vorlage taugen.
3. **Branch anlegen:** Vom aktuellen `main`, nie direkt auf `main` arbeiten.
4. **Bauen:** Ordner `<name>/` (klein, mit Bindestrichen) mit einer `index.html`. CSS und JavaScript stehen in der Datei. Keine externen Skripte, Schriften, Bilder oder Töne.
5. **Speichern:** Nur wenn nötig, in `localStorage` mit eigenem Präfix. Lesen immer mit Fallback, falls der Inhalt fehlt oder kaputt ist. Keine Namen abfragen.
6. **Bedienung:** Tippflächen mindestens 44 px, Beamertext mindestens 28 px, kein Hover nötig. Ton erst nach einem Tipp.
7. **Lokal testen:** Im Hauptordner `python3 -m http.server 8000` starten, `http://localhost:8000/<name>/` öffnen und jeden Schritt wirklich durchspielen, auch Fehler und Neuladen mittendrin.
8. **Ansehen:** Screenshots in 390×844, 1180×820 und 1920×1080 selbst prüfen.
9. **Abschließen:** Prüfpunkte durchgehen, README ergänzen, `STAND.md` und `WAS-FUNKTIONIERT.md` aktualisieren, Entwurf eines Pull Requests öffnen.

## Was ein gutes Ergebnis ausmacht
- Eine Klasse versteht ohne Erklärung, was der erste Tipp ist.
- Das Tool übt das genannte Ziel und belohnt nicht nur schnelles Tippen.
- Es läuft nach dem Laden ohne Internet weiter und übersteht ein Neuladen.
- Die Haupt-App bleibt unverändert.

## Drei Prüfpunkte vor der Fertigmeldung
1. **Läuft es?** Einmal komplett durchgespielt, keine Fehler in der Konsole, alle drei Größen angesehen.
2. **Ist es sicher?** Keine Anfrage an fremde Server, keine Namen, eigenes Speicher-Präfix.
3. **Ist es ehrlich gemeldet?** Gesagt, was nicht prüfbar war (echtes iPad, Ton, Schul-WLAN) und was ich vor Ort testen muss.
