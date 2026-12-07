# PDF-Bibliothek

Eine kleine statische Website für GitHub Pages. Besucher geben einen Zugangscode ein und können anschließend PDFs aus `pdfs/` ansehen. Über **Druckkarte erstellen** lassen sich A4-Druckbögen mit 10 größeren oder 20 kleineren Kärtchen erstellen. Die Vorderseiten haben einen QR-Code, die Rückseiten URL und Zugangscode.

## Einrichten

1. In `config.js` `accessCode` durch den gewünschten Zugangscode ersetzen. Optional auch `title` anpassen.
2. PDF-Dateien in den Ordner `pdfs/` legen. Unterordner werden ebenfalls durchsucht.
3. Das Projekt in ein GitHub-Repository pushen. Unter **Settings → Pages** als Quelle **GitHub Actions** auswählen. Der Workflow erstellt automatisch die Dokumentliste und veröffentlicht die Website nach jedem Push auf `main`.
4. Die veröffentlichte GitHub-Pages-URL öffnen. Die URL wird auf der Druckkarten-Seite vorausgefüllt; dort können URL und Code bei Bedarf geändert werden.

Der Druckbogen umfasst zwei A4-Seiten: zuerst die QR-Vorderseiten, dann die Rückseiten mit Webadresse und Zugangscode. Im Druckdialog doppelseitigen Druck, Hochformat und „an langer Kante wenden“ auswählen. Die Rückseiten sind für diese Wendung gespiegelt angeordnet; bei unbekanntem Drucker zuerst einen Testdruck machen.

## Wichtiger Hinweis zum Zugangscode

GitHub Pages liefert öffentliche, statische Dateien aus. Die Codeabfrage in dieser Website ist nur eine einfache Zugangsschranke und kein echter Zugriffsschutz: Der Code und die PDF-Dateien können von Besuchern mit technischem Wissen aus dem veröffentlichten Inhalt ausgelesen beziehungsweise direkt abgerufen werden. Für vertrauliche PDFs ist ein geschützter Dienst mit serverseitiger Anmeldung erforderlich; veröffentliche diese Dateien nicht in einem öffentlichen Repository.

Der QR-Code wird lokal im Browser erzeugt; für die Druckkarte ist keine externe QR-Code-Website nötig. Die URL darf maximal 106 UTF-8-Bytes lang sein.
