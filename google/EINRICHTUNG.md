# Anmeldeformulare einrichten

Einmalig, etwa fünf Minuten. Bitte mit dem Google-Konto anmelden, dem die Tabelle „Inhalte“ gehört (dartivo.events). Diesem Konto gehören danach auch die Formulare und die Anmeldungen.

## Skript einfügen

1. Tabelle „Inhalte“ öffnen, dann „Erweiterungen“ → „Apps Script“.
2. Im Editor alles löschen, was dort steht, und den kompletten Inhalt von [Code.gs](Code.gs) einfügen.
3. Speichern (Diskettensymbol) und den Tab mit dem Editor schließen.
4. Die Tabelle neu laden. Nach ein paar Sekunden erscheint oben das Menü „Webseite“.

## Zugriff erlauben

1. „Webseite“ → „Einmalig einrichten“ wählen.
2. Google fragt nach der Berechtigung. Das eigene Konto auswählen.
3. Die Warnung „Google hat diese App nicht überprüft“ ist normal, denn das Skript ist selbst geschrieben. „Erweitert“ → „Zu … wechseln“ → „Zulassen“.
4. Startet danach nichts, noch einmal „Einmalig einrichten“ wählen.

Jetzt gibt es in Google Drive den Ordner „Dartivo Anmeldungen (privat)“ mit der Tabelle „Anmeldungen (privat)“ und dem „Musterformular Anmeldung“. Der Ordner liegt absichtlich nicht in „Dartivo Neu“, damit die Webseite keinen Zugriff auf persönliche Daten hat. Bitte nicht dorthin verschieben.

## Formular für ein Event anlegen

1. Im Tab „Events“ in die Zeile des Events klicken.
2. „Webseite“ → „Anmeldeformular erstellen“ wählen.

Der Link steht danach in der Spalte „Link zur Anmeldung“, und der Status wechselt von „geplant“ auf „anmeldung offen“.

## Anmeldungen verwalten

- Jede Anmeldung steht in „Anmeldungen (privat)“ im Tab des Events. In der Spalte „Status“ lässt sie sich auf bezahlt, Warteliste oder abgesagt stellen.
- „angemeldet“ und „bezahlt“ belegen einen Platz. Sind alle Plätze vergeben, kommen neue Anmeldungen auf die Warteliste und das Event wird „ausgebucht“.
- Sagt jemand ab, rückt niemand von selbst nach. Dafür bei der nächsten Person auf der Warteliste den Status auf „angemeldet“ stellen.
- Die Zahlungsdaten verschickt das Skript nicht, das bleibt Handarbeit.

## Fragen ändern

Im „Musterformular Anmeldung“ lassen sich Fragen ändern und ergänzen. Das gilt für alle Formulare, die danach entstehen. Nur die Fragen „Spielklasse“ (Hobby, Liga) und „Damenwertung“ (Ja, Nein) müssen so heißen, weil das Skript sie zählt.
