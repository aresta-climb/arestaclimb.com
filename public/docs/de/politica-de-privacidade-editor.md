# Datenschutzerklärung — Aresta Climb Editor

**Letzte Aktualisierung:** 24. Dezember 2026

> Diese Übersetzung dient ausschließlich zu Referenzzwecken. Die offizielle und rechtsverbindliche Fassung ist das Original in brasilianischem Portugiesisch (pt-BR).

Der **Aresta Climb Editor** ist eine Open-Source-Anwendung für die Erstellung,
Bearbeitung und gemeinschaftliche Pflege von Klettertopos und geografischen
Daten. Ihre Privatsphäre und Transparenz bei der Verarbeitung Ihrer Daten haben
für uns oberste Priorität.

Diese Richtlinie beschreibt klar und verständlich, wie Ihre Daten bei der
Nutzung des Editors erhoben, verwendet, gespeichert und geschützt werden.

---

## 1. Erhobene Informationen, Einheitliches Öffentliches Profil und Zweck

Der Aresta Climb Editor erhebt ausschließlich die Daten, die zwingend
erforderlich sind, um die passwortlose Anmeldung von Mitwirkenden, die
Synchronisierung des einheitlichen öffentlichen Profils im Aresta-Ökosystem,
die Zuordnung der Urheberschaft sowie den stillen Versand technischer
Absturzberichte (_crash reporting_) zu ermöglichen.

### a) Passwortloser Zugang und Einheitliches Öffentliches Profil

Wenn Sie sich bei Ihrem Konto anmelden (über einen temporären Zahlencode per
E-Mail oder über Ihr **GitHub**-Konto) und Topo-Beiträge einreichen,
verarbeitet das System folgende Daten:

- **E-Mail-Adresse:** Wird für die passwortlose Anmeldung und zur Zuordnung
  Ihrer Urheberschaft bei Beiträgen verwendet, die an das öffentliche
  Topo-Repository übermittelt werden.
- **Öffentliche Kennung:** Ein automatisch erzeugter Zufallscode zur
  Identifizierung Ihrer öffentlichen Beiträge, ohne interne Kontodaten
  offenzulegen.
- **Anzeigename:** Ein frei gewählter Name oder Spitzname, den Sie beim
  Vervollständigen oder Bearbeiten Ihres Profils festlegen; er wird zwischen dem
  **Aresta Climb Editor**, der App **Aresta Climb** und **Fixalog** geteilt und
  ist bei Ihren Beiträgen für andere Nutzer sichtbar.
- **Verein oder Verband (optional):** Ein Kletterverband, Zugangsträger oder
  Kletterverein, den Sie optional in Ihrem Profil angeben können.
- **Profilbild (optional):** Wenn Sie ein Bild hochladen (oder das Bild aus
  Ihrem GitHub-Konto bestätigen), wird es für die Anzeige neben Ihren
  öffentlichen Beiträgen im Ökosystem skaliert und optimiert, mit Maßnahmen zur
  Verhinderung einer Indexierung durch Suchmaschinen. Sie können Ihr Foto
  jederzeit entfernen und zum Standard-Avatar von Aresta zurückkehren, wodurch
  das hochgeladene Bild von unseren Servern gelöscht wird.
- **Bevorzugte Sprache:** Die von Ihnen in den Apps des Ökosystems gewählte
  Sprache wird in Ihrem Profil gespeichert, damit Kontomitteilungen (wie die
  E-Mail zur Bestätigung einer abgeschlossenen Kontolöschung) in Ihrer Sprache
  versendet werden.

**Zweck der Verarbeitung:**

1. **Authentifizierung und Einheitliches Profil:** Sicheren Zugang zu den
   Einreichungs- und Fernvorschaudiensten ermöglichen und dabei dasselbe
   öffentliche Profil im gesamten Aresta-Ökosystem beibehalten.
2. **Zuordnung von Urheberschaft und Historie:** Änderungen an Topos, die an
   das öffentliche Projekt-Repository übermittelt werden (unter der offenen
   Lizenz ODbL 1.0), korrekt dem jeweiligen Urheber zuordnen.
3. **Sicherheit und Zugriffskontrolle:** Sicherstellen, dass ausschließlich Sie
   Ihre eigenen offenen Vorschläge und Ihre Profildaten aktualisieren können.

### b) Sitzung und Lokale Zugangsdaten

- **Lokale Sichere Speicherung:** Temporäre Sitzungsdaten werden verschlüsselt
  im sicheren Schlüsselbund bzw. Tresor Ihres Betriebssystems (Windows, macOS
  oder Linux) gespeichert.
- Die Anwendung fragt niemals Passwörter ab und speichert keine Passwörter.

---

## 2. Weitergabe und Drittanbieterdienste

Aresta Climb **verkauft, vermietet und teilt** Ihre personenbezogenen Daten
**nicht** mit Dritten zu Werbe- oder kommerziellen Zwecken.

Die einzigen Verbindungen der Anwendung erfolgen zu zwingend erforderlichen
Infrastrukturdiensten:

- **Cloud-Infrastruktur und Dateiverteilung:** Wir nutzen
  Cloud-Infrastrukturdienste, um Topos zu verteilen, Profilbilder zu speichern
  sowie Echtzeit-Vorschauen und die sichere Übermittlung von Beiträgen zu
  vermitteln. Sie können die Datenschutzerklärungen der eingesetzten Anbieter
  einsehen:
  [Cloudflare](https://www.cloudflare.com/privacypolicy/) und
  [Supabase](https://supabase.com/privacy).
- **GitHub:** Wird für das Hosting des öffentlichen Daten-Repositories und die
  Dokumentation gemeinschaftlicher Topo-Beiträge genutzt. Siehe die
  [GitHub-Datenschutzerklärung](https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement).
- **Stabilitätsüberwachung:** Wird für den automatischen Empfang und die
  Bündelung von Berichten zu unbehandelten Fehlern und kritischen Ausnahmen
  genutzt. Siehe die
  [Datenschutzerklärung von Sentry](https://sentry.io/privacy/).
- **Transaktionale Kontomitteilungen:** Wird ausschließlich für den einmaligen
  Versand kontobezogener E-Mails genutzt, wie die Bestätigung der endgültigen
  Kontolöschung. Siehe die
  [Datenschutzerklärung von Resend](https://resend.com/legal/privacy-policy).
- **Lokale Kommunikation (WLAN-Netzwerk):** Die Anwendung ermöglicht eine
  direkte Synchronisierung mit der mobilen App Aresta Climb in Ihrem privaten
  lokalen Netzwerk, ohne Datenverkehr über externe Server.

---

## 3. Stille Telemetrie, Fehlerdiagnose und Universelle Bereinigung

Um die kontinuierliche Stabilität des Aresta Climb Editors zu gewährleisten,
verfügt die Anwendung über eine automatische Fehlertelemetrie über Sentry:

1. **Automatische Absturzberichte (_Crash Reports_):** Tritt eine unerwartete
   Ausnahme oder ein anormales Beenden der Anwendung auf, wird ein technischer
   Diagnosebericht erstellt und an die Entwickler übermittelt.
2. **Universelle Bereinigung Lokaler Pfade:** Alle Berichte durchlaufen vor dem
   Versand einen strengen Bereinigungsfilter: Jeder absolute Dateipfad des
   Betriebssystems, der persönliche Ordner oder Benutzernamen enthält, wird
   automatisch unkenntlich gemacht und durch generische Variablen ersetzt (wie
   `%appdata%`, `%localappdata%`, `%userprofile%` oder `%temp%`).
3. **Befehlsprotokoll und Anonymisierung von Medien:** Alle Fotos, Karten und
   Binärdateien, die im Diagnoseverlauf enthalten sind, werden vorab in
   einfarbige Bilder derselben Abmessungen ohne den tatsächlichen visuellen
   Inhalt des Nutzers umgewandelt, sodass Entwurfsfotos vollständig geschützt
   bleiben.
4. **Kein Kommerzielles Tracking:** Der Editor enthält **keine** Werbetracker,
   erstellt keine Verhaltensprofile und monetarisiert keinerlei
   Nutzerinformationen.

---

## 4. Gerätekommunikation und Echtzeit-Vorschau

Der Editor bietet die Möglichkeit, die mobile App Aresta Climb auf Ihrem
Smartphone für eine interaktive Vorschau und _Live Reload_ der bearbeiteten
Topos zu verbinden:

- **Lokales Netzwerk (WLAN):** Direkte Punkt-zu-Punkt-Verbindung zwischen Ihrem
  Computer und dem Smartphone ohne Umweg über das Internet.
- **Cloud (Relay `previa.arestaclimb.com`):**
  - Verfügbar für angemeldete Nutzer im Aresta Editor.
  - Die Topo-Dateien werden im flüchtigen Datenstrom (flüchtiges
    In-Memory-_Streaming_) direkt zwischen Computer und verbundenem Smartphone
    übertragen, ohne Speicherung der Inhalte auf den Cloud-Servern.
  - Technische Sitzungsprotokolle (Benutzerkennung, öffentliche
    Verbindungs-IP, angegebene lokale IP sowie Start- und Endzeiten) werden
    ausschließlich für Infrastruktursicherheit, Diagnose und Verkehrsprüfung in
    der Datenbank gespeichert und **nach 90 Tagen automatisch gelöscht**.

---

## 5. Aufbewahrung, Profilbearbeitung und Datenlöschung (LGPD)

- Sie können jederzeit Ihren Anzeigenamen, Ihren Verein oder Verband, Ihre
  bevorzugte Sprache und Ihr Profilbild bearbeiten (einschließlich der Rückkehr
  zum Standard-Avatar von Aresta, wodurch Ihr individuelles Foto von unseren
  Servern entfernt wird) sowie Ihr Konto abmelden, um Ihre lokale Sitzung
  sofort zu löschen und dabei Ihre lokalen Bearbeitungsdateien auf dem Computer
  zu erhalten.
- Sie können die Löschung Ihres gemeinsamen Aresta-Kontos direkt über die App
  **Aresta Climb** oder per E-Mail an **contato@arestaclimb.com** beantragen,
  mit einer widerrufbaren Schonfrist von **7 Tagen**: Wenn Sie sich während
  dieser Frist erneut im Editor anmelden, wird der angemeldete Zugang auf einem
  speziellen Bildschirm angehalten, auf dem Sie die Stornierung der Löschung
  bestätigen oder sich abmelden können, ohne lokale Dateien auf dem Computer zu
  verlieren. Nach Ablauf der 7 Tage ohne Widerruf löschen wir endgültig Ihre
  Zugangsdaten und Profildaten (Anzeigename, Verein, bevorzugte Sprache und
  Profilbild) und senden eine einmalige Bestätigungs-E-Mail in der gewählten
  Sprache, ohne Ihre Adresse danach weiter zu speichern.
- Von der Kontolöschung ausgenommen bleiben lediglich bereits auf GitHub
  registrierte öffentliche Beiträge — insbesondere Topo-Pull-Requests im
  offenen Projektbestand unter der Lizenz **ODbL 1.0**, Quellcode-Beiträge
  unter der Lizenz **MPL 2.0** sowie **öffentliche Feedback-Issues**.

---

## 6. Open Source und Transparenz

Da es sich um ein Open-Source-Projekt handelt, können die gesamte Funktionsweise
der Anwendung, die Netzwerklogik und die Authentifizierungsprotokolle öffentlich
im offiziellen GitHub-Repository des Projekts überprüft werden.

---

## 7. Kontakt

Wenn Sie Fragen zu dieser Datenschutzerklärung haben oder Ihre Rechte nach der
LGPD ausüben möchten, kontaktieren Sie uns unter **contato@arestaclimb.com**.
