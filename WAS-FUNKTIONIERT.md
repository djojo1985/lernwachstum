# Was funktioniert

Nur anhängen, nie löschen. Je Zeile: Datum, was funktioniert oder schiefging, warum.

- 31.12.2026: Testen ohne Netzwerk klappt mit `?local=1`, weil Lehrer- und SuS-Tab dann über den Browser (BroadcastChannel) statt über PeerJS reden. Beide Tabs müssen im selben Browser und über dieselbe Adresse laufen.
- 31.12.2026: `?lehrer` erzwingt die Lehreransicht. Ohne den Zusatz zeigt ein schmales Display das Beitrittsformular, solange dort keine Stunde gespeichert ist.
- 31.12.2026: Laut Commit vom 13.12.2026 gab es ein Nachrichten-Pingpong mit einer älteren Version. Lehre: Geräte haben die Seite oft noch alt geöffnet, neue Nachrichten müssen damit zurechtkommen.
- 31.12.2026: Laut Commit vom 13.12.2026 darf das Lehrer-Board den Verbindungsaufbau nie aufgeben, weil sonst die ganze Klasse ohne Verbindung bleibt.
- 31.12.2026: Tools als eigener Unterordner mit einer einzigen `index.html` haben sich bewährt, weil sie die Haupt-App nicht gefährden.
- 31.12.2026: Schriften lokal einzubinden klappt über die npm-Pakete von `@fontsource` ohne Build. Neben `latin` auch `latin-ext` mitnehmen, sonst fallen Zeichen wie ş, ğ oder ł in Pseudonymen auf eine andere Schrift zurück.
- 31.12.2026: Das `id="wfont"` am Schriften-Link in `index.html` bleibt vorerst stehen, weil eine noch zwischengespeicherte alte `app.js` darauf zugreift und sonst abstürzt.
- 31.12.2026: Aussagen zum Datenschutz immer am Code prüfen (`ICE`, `LS.set`, externe Adressen), weil das README sonst unbemerkt von der App abweicht.
- 31.12.2026: Nach der letzten Nachricht an die SuS-Geräte erst nach kurzer Pause trennen (`stopHost`), weil ein sofortiges Trennen Nachrichten verschlucken kann.
- 31.12.2026: Echtes WebRTC lässt sich ohne Internet testen: npm-Paket `peer` als lokaler Vermittlungsserver und `window.Peer` im Test darauf umlenken. Der Testmodus `?local=1` prüft diesen Weg nicht.
- 31.12.2026: Den Wartestand von Pull Requests nicht in `STAND.md` schreiben, weil die Zeile mit der Übernahme sofort veraltet.
