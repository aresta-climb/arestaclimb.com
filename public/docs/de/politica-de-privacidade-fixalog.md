# Datenschutzerklärung - Fixalog

> **Rechtlicher Hinweis:** Diese Übersetzung dient ausschließlich zu Referenzzwecken. Die offizielle und rechtsverbindliche Fassung ist das Original in brasilianischem Portugiesisch (pt-BR).

Die Anwendung **Fixalog** wurde vom Aresta-Climb-Ökosystem als technisches Werkzeug für Sicherheit, Dokumentation und Prüfung von Sicherungspunkten in Kletterrouten entwickelt.

Diese Richtlinie beschreibt klar und transparent, welche Berechtigungen verwendet werden, wie Ihre lokalen Daten und Ihr einheitliches öffentliches Profil verarbeitet werden und wie Ihre Informationen geschützt sind.

---

## 1. Prinzip der Lokalen Speicherung und Datensouveränität (Offline-First)

Fixalog ist vorrangig für die **Offline-Nutzung** konzipiert:
- Prüfungsentwürfe, im Gelände aufgenommene Medien und Ihr privater kryptografischer Signaturschlüssel bleiben lokal auf Ihrem Gerät gespeichert (einschließlich des sicheren Speichers Ihres Betriebssystems).
- Fotos, Videos oder GPS-Koordinaten aus Entwürfen werden niemals ohne Ihren ausdrücklichen Befehl zum Synchronisieren, Veröffentlichen oder Exportieren übertragen.

---

## 2. Passwortloses Konto, Einheitliches Aresta-Profil und Cloud-Berichte

Um technische Berichte mit Identitätsbestätigung digital zu signieren und auf `fixalog.app` zu synchronisieren:

- **Passwortlose Anmeldung mit kryptografischer Bindung:** Die Anmeldung erfolgt ausschließlich über **Google** oder **Apple** (ohne Passwörter) und verknüpft die auf Ihrem Gerät erzeugte digitale Signatur mit Ihrer authentifizierten Identität, um die Echtheit der Berichte sicherzustellen.
- **Einheitliches Öffentliches Profil:** Ihr Profil wird zwischen **Fixalog**, **Aresta Climb** und dem **Aresta Climb Editor** geteilt und enthält nur die Angaben, die Sie beim Erstellen oder Bearbeiten Ihres Kontos bestätigen:
  - **Öffentliche Kennung:** Ein automatisch erzeugter Zufallscode, der Ihre öffentlichen Beiträge kennzeichnet, ohne interne Kontodaten offenzulegen.
  - **Anzeigename:** Name oder Spitzname, der in Ihren signierten technischen Berichten und anderen Aresta-Werkzeugen angezeigt wird (für andere Nutzer sichtbar).
  - **Verein oder Verband (optional):** Ein Kletterverband oder Verein, den Sie freiwillig angeben können.
  - **Profilbild (optional):** Wenn Sie ein Foto hochladen (oder das von Ihrem Google- oder Apple-Konto vorgeschlagene Bild bestätigen), wird es für die Anzeige im Ökosystem optimiert und mit Maßnahmen gegen die Indexierung durch Suchmaschinen versehen. Sie können Ihr Foto jederzeit entfernen und zum Standard-Avatar von Aresta zurückkehren, wodurch das Bild von unseren Servern gelöscht wird.
  - **Bevorzugte Sprache:** Die in der App gewählte Sprache wird in Ihrem Profil gespeichert, damit Kontobenachrichtigungen (etwa die Bestätigungs-E-Mail nach abgeschlossener Kontolöschung) in Ihrer Sprache gesendet werden.
- **Veröffentlichung und Sicherung von Berichten (EPUB / PDF):** Wenn Sie einen technischen Bericht veröffentlichen oder synchronisieren, werden das signierte Paket und die zugehörigen Integritätsprüfdaten auf unseren Cloud-Servern für technische Einsichtnahme und öffentliche Echtheitsprüfung gespeichert und durch eine kontinuierliche verschlüsselte Sicherheitskopie vor technischen Ausfällen geschützt.

---

## 3. Angeforderte Geräteberechtigungen

Für die technische Routenprüfung fordert Fixalog folgende Betriebssystemberechtigungen an:

### A. Kamera und Fotogalerie
- **Zweck:** Aufnahme detaillierter Fotos und Videos der fixen Sicherungspunkte sowie optionale Auswahl Ihres Profilbilds.
- **Verwendung:** Prüfungsmedien werden lokal in der Berichtssitzung gespeichert und in signierte Berichtspakete eingebettet. Die Kamera wird niemals ohne Ihre Aktion im Hintergrund aktiviert.

### B. Genauer Standort (GPS)
- **Zweck:** Erfassung der geografischen Koordinaten im genauen Moment der Beweisaufnahme.
- **Verwendung:** Stellt sicher, dass der technische Bericht den genauen Ort des Eingriffs am Fels belegt. GPS wird nur während der aktiven Erfassung verwendet.

---

## 4. Kryptografie und Verwahrung des Privaten Schlüssels

Von Fixalog erstellte technische Berichte nutzen lokale kryptografische Schlüssel zur digitalen Signatur. Ihr privater Schlüssel bleibt ausschließlich im sicheren Speicher Ihres Smartphones geschützt und wird **niemals** an externe Server gesendet.

---

## 5. Diagnosedaten und Fehlerüberwachung (Crashlytics und Sentry)

Zur Gewährleistung der Anwendungsstabilität und der Berichterstellung (EPUB 3 und PDF) erfasst Fixalog anonyme technische Absturzberichte über **Firebase Crashlytics** und **Sentry**, ohne jemals Entwurfsfotos von Sicherungspunkten, unveröffentlichte Koordinaten oder private Schlüssel einzubeziehen.

---

## 6. Drittanbieterdienste

Die Anwendung nutzt folgende Anbieter für Infrastruktur, Authentifizierung und Fehlerdiagnose:

- [Apple](https://www.apple.com/legal/privacy/)
- [Cloudflare](https://www.cloudflare.com/privacypolicy/)
- [Google Drive](https://policies.google.com/privacy) (Speicherung verschlüsselter Sicherheitskopien zum Schutz vor technischen Ausfällen)
- [Google Play Services](https://policies.google.com/privacy)
- [Google Analytics for Firebase](https://firebase.google.com/policies/analytics)
- [Firebase Crashlytics](https://firebase.google.com/support/privacy)
- [Firebase Remote Config](https://firebase.google.com/support/privacy)
- [Firebase App Check](https://firebase.google.com/support/privacy)
- [Sentry](https://sentry.io/privacy/)
- [GitHub](https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement)
- [Supabase](https://supabase.com/privacy)
- [Resend](https://resend.com/legal/privacy-policy) (einmaliger Versand transaktionaler Konto-E-Mails, etwa zur Bestätigung der abgeschlossenen Löschung)

---

## 7. Ihre Rechte und Datenlöschung (DSGVO / LGPD)

Gemäß DSGVO und LGPD können Sie jederzeit:
- Ihren Anzeigenamen, Verein/Verband, Ihre bevorzugte Sprache und Ihr Profilbild direkt in der App bearbeiten (oder zum Standard-Avatar zurückkehren, wodurch Ihr eigenes Foto von unseren Servern gelöscht wird);
- Sich abmelden und dabei lokal auf dem Gerät gespeicherte Berichte behalten;
- Die Löschung Ihres gemeinsamen Kontos im Aresta-Ökosystem über die App **Aresta Climb** (oder per E-Mail an **contato@arestaclimb.com**) mit einer widerrufbaren Übergangsfrist von **7 Tagen** beantragen: Wenn Sie sich während dieser Frist erneut bei Fixalog anmelden, bleibt der angemeldete Zugriff auf einem eigenen Bildschirm gesperrt, auf dem Sie die Stornierung der Löschung bestätigen oder sich abmelden können, ohne lokale Berichte auf Ihrem Gerät zu verlieren. Nach Ablauf der 7 Tage ohne Stornierung werden Ihr Zugangskonto, Ihr Profil, Ihre bevorzugte Sprache und Ihr Profilbild dauerhaft entfernt, und es wird eine einmalige Bestätigungs-E-Mail in der gewählten Sprache versendet, ohne Ihre Adresse anschließend zu speichern; ältere verschlüsselte Sicherheitskopien dieser Kontodaten werden am Ende des maximalen Zyklus von **30 Tagen** automatisch gelöscht;
- Veröffentlichte technische Berichte erhalten eine kontinuierliche verschlüsselte Sicherheitskopie und werden, falls sie aus dem Dienst entfernt werden, innerhalb von bis zu **30 Tagen** endgültig aus den Sicherheitskopien gelöscht — oder unverzüglich bei gesetzlicher Pflicht oder schwerwiegender Moderation entfernt;
- Lokale Berichtsentwürfe löschen sowie Kamera- und Standortberechtigungen in den Android- oder iOS-Einstellungen widerrufen.

---

## 8. Kontakt und Inkrafttreten

Bei Fragen oder Anliegen besuchen Sie [arestaclimb.com](https://arestaclimb.com) oder kontaktieren Sie **contato@arestaclimb.com**.

Diese Richtlinie tritt am 28. Dezember 2026 in Kraft.
