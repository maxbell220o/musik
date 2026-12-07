# PDF-Bibliothek

Eine kleine statische Website für GitHub Pages. Besucher geben einen Zugangscode ein und können anschließend PDFs aus `pdfs/` ansehen. Der Seitentitel ist „Liedtexte für Musik“. Über **Druckkarte erstellen** lassen sich A4-Druckbögen mit 10 größeren oder 20 kleineren Kärtchen erstellen. Die Vorderseiten haben einen QR-Code, die Rückseiten URL und Zugangscode.

## Einrichten

1. Titel, GitHub-Pages-Adresse und der achtstellige Zahlencode stehen in `config.js`. Bei einer Änderung des Repository-Namens oder der Pages-Adresse muss auch `siteUrl` aktualisiert werden.
2. PDF-Dateien in den Ordner `pdfs/` legen. Unterordner werden ebenfalls durchsucht.
3. Das Projekt in ein GitHub-Repository pushen. Unter **Settings → Pages** als Quelle **GitHub Actions** auswählen. Der Workflow erstellt automatisch die Dokumentliste und veröffentlicht die Website nach jedem Push auf `main`.
4. Nach erfolgreichem Workflow die veröffentlichte Seite unter `https://maxbell220o.github.io/musik/` öffnen. URL und Zugangscode sind auf der Druckkarten-Seite vorausgefüllt.

Der Druckbogen umfasst zwei A4-Seiten: zuerst die QR-Vorderseiten, dann die Rückseiten mit Webadresse und Zugangscode. Im Druckdialog doppelseitigen Druck, Hochformat und „an langer Kante wenden“ auswählen. Die Rückseiten sind für diese Wendung gespiegelt angeordnet; bei unbekanntem Drucker zuerst einen Testdruck machen.

## Wichtiger Hinweis zum Zugangscode

GitHub Pages liefert öffentliche, statische Dateien aus. Die Codeabfrage in dieser Website ist nur eine einfache Zugangsschranke und kein echter Zugriffsschutz: Der Code und die PDF-Dateien können von Besuchern mit technischem Wissen aus dem veröffentlichten Inhalt ausgelesen beziehungsweise direkt abgerufen werden. Der Zugangscode ist als Weitergabe-Code gedacht, nicht als Schutz vertraulicher Inhalte. Für echten Zugriffsschutz ist ein geschützter Dienst mit serverseitiger Anmeldung erforderlich. Veröffentliche nur Liedtexte/PDFs, für die du die nötigen Rechte besitzt.

Der QR-Code wird lokal im Browser erzeugt; für die Druckkarte ist keine externe QR-Code-Website nötig. Die URL darf maximal 106 UTF-8-Bytes lang sein.
