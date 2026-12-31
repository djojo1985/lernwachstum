# Lernwachstum

Stundenziele, sichtbares Wachstum und digitales Exit-Ticket für den Unterricht (Klasse 5–13).

**App öffnen:** https://djojo1985.github.io/lernwachstum/

## So läuft eine Stunde

1. **Planen** (Lehrer-iPad): Thema, Lerngruppe, Stufe, Bildwelt, 1–6 Ziele mit Erfolgskriterium, Aufgaben und Belegfrage. Eine Planung aus Claude (JSON aus der Promptkartei) lässt sich unter „Planung übernehmen“ einfügen.
2. **Ankommen:** „Stunde starten“ zeigt einen QR-Code. SuS scannen, wählen ein Pseudonym, kreuzen ihr Ziel und ihre Vorhersage an (und optional die Strategie aus der letzten Stunde).
3. **Arbeiten:** Jede erledigte Aufgabe lässt die eigene Figur wachsen. Umschaltbar im Pult:
   - **SuS melden:** wächst sofort, die Lehrkraft prüft per „Stichprobe ziehen“.
   - **Ich bestätige:** Meldungen warten, bis die Lehrkraft sie bestätigt.
4. **Exit-Ticket:** Lehrkraft öffnet die Abgabe. SuS belegen ihr Ziel, schätzen das Ergebnis am Kriterium ein, sehen Vorhersage und Ergebnis im Vergleich und wählen eine Strategie für die nächste Stunde. „Ende“ schließt die Abgabe.
5. **Auswertung:** Verteilung je Ziel, Vorhersage und Ergebnis, Strategien, alle Antworten mit Schnellrückmeldung (stark / erreicht / dranbleiben), CSV-Export und kopierbare Zusammenfassung.

Weitere Funktionen: Timer mit Voreinstellungen, Pseudonyme am Board ein- oder ausblenden, SuS ohne Gerät manuell hinzufügen, Demo-Klasse zum Ausprobieren, eigenes Hintergrundbild pro Welt.

## Bildwelten

| Welt | Stufe | Wachstum |
|---|---|---|
| Wachstum | 5–7 | Samen werden zu Blumen und Bäumen |
| Ritter | 5–7 | Knappen bekommen Stück für Stück ihre Ausrüstung |
| Gipfel | 5–10 | eigene Route zum Gipfel |
| Weltraum | 5–10 | Rakete wird gebaut und hebt ab |
| Korallenriff | 5–7 | Korallen wachsen, Fische ziehen ein |
| Skyline | 8–13 | Stockwerk für Stockwerk |
| Mischpult | 8–13 | Spuren werden eingepegelt |
| Sternbild | 8–13 | Sterne verbinden sich |
| Graffiti | 8–13 | aus der Skizze wird ein Piece |

Jedes Kind bekommt eine eigene Variante (Pflanzenart, Wappen, Raketenform, Bauweise, Farben), damit Vielfalt sichtbar wird und keine Rangliste entsteht.

## Datenschutz

- Keine Klarnamen, nur Pseudonyme.
- Die SuS-Geräte verbinden sich per WebRTC direkt mit dem Lehrer-iPad. Für den Verbindungsaufbau wird der öffentliche PeerJS-Vermittlungsserver genutzt (er sieht nur Verbindungsdaten, keine Inhalte).
- Damit sich die Geräte finden, fragen Lehrer-iPad und SuS-Geräte außerdem STUN-Server von Google (`stun.l.google.com`, `stun1.l.google.com`) nach ihrer öffentlichen Internetadresse. Google sieht dabei die IP-Adresse, aber keine Pseudonyme und keine Eingaben.
- Schriften und Bilder liegen in der App selbst und werden nicht von fremden Servern geladen.
- Alle Eingaben liegen im Browser des Lehrer-iPads (localStorage) und werden mit „Stunde beenden und alle Daten löschen“ entfernt.
- Auf dem SuS-Gerät bleiben nur das Pseudonym und eine Zufallskennung gespeichert, damit es sich nach einer Unterbrechung wieder verbindet. „Stunde beenden“ löscht beides auf allen Geräten, die gerade verbunden sind. War ein Gerät offline, räumt die App den Eintrag beim nächsten Öffnen auf, sobald er älter als 12 Stunden ist.

## Hinweise

- Lehrer-iPad und SuS-Geräte brauchen Internet. Am besten vorher einmal im Schul-WLAN testen.
- Lehrer-iPad während der Stunde nicht sperren, sonst reißt die Verbindung ab (SuS verbinden sich danach automatisch neu).
- Testmodus ohne Netzwerk in einem Browser: `?local=1` an die Adresse hängen, Lehrer- und SuS-Ansicht in zwei Tabs.
