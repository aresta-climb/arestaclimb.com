# Aresta Climb Editor Privacy Policy

**Last updated:** December 24, 2026

> This translation is provided for reference purposes only. The official and legally binding version is the Brazilian Portuguese (pt-BR) original.

The **Aresta Climb Editor** is an open-source application dedicated to creating,
editing, and collaboratively contributing climbing topos and geographic data.
Your privacy and transparency in how your information is handled are priorities
for us.

This policy clearly describes how your data is collected, used, stored, and
protected while using the Editor.

---

## 1. Information Collected, Unified Public Profile, and Purpose

The Aresta Climb Editor collects only the data strictly necessary to enable
passwordless contributor authentication, synchronization of the unified public
profile across the Aresta ecosystem, authorship attribution, and silent
technical crash reporting (_crash reporting_).

### a) Passwordless Sign-In and Unified Public Profile

When you sign in to your account (using a temporary numeric code sent by email
or via your **GitHub** account) and submit topo contributions, the system
processes the following data:

- **Email Address:** Used for passwordless sign-in and to record your
  authorship on contributions submitted to the public topo repository.
- **Public Identifier:** A randomly generated code created automatically to
  identify your public contributions without exposing internal details of your
  account.
- **Display Name:** A name or nickname freely chosen by you when completing or
  editing your profile, shared across the **Aresta Climb Editor**, the **Aresta
  Climb** app, and **Fixalog**, and visible to other users on your
  contributions.
- **Club or Association (optional):** A climbing federation, access
  organization, or club optionally provided in your profile.
- **Profile Photo (optional):** When uploaded by you (or confirmed from your
  GitHub account), the image is resized and optimized for display alongside
  your public contributions across the ecosystem, with measures to prevent
  indexing by search engines. You can remove your photo and revert to the
  default Aresta avatar at any time, permanently deleting the uploaded image
  from our servers.
- **Preferred Language:** The language you choose in the ecosystem apps is
  saved in your profile so that account communications (such as the email
  confirming completed account deletion) are sent in your language.

**Purpose of processing:**

1. **Authentication and Unified Profile:** Enable secure access to submission
   and remote preview services while maintaining the same public profile across
   the entire Aresta ecosystem.
2. **Authorship Attribution and History:** Properly credit changes made to
   topos submitted to the project's public repository (under the open ODbL 1.0
   license).
3. **Security and Access Control:** Ensure that only you can update your own
   open suggestions and your profile details.

### b) Session and Local Credentials

- **Secure Local Storage:** Temporary session credentials are stored in
  encrypted form in your operating system's own secure credential store
  (Windows, macOS, or Linux).
- The application never requests or stores passwords.

---

## 2. Sharing and Third-Party Services

Aresta Climb **does not sell, rent, or share** your personal data with third
parties for advertising or commercial purposes.

The only communications performed by the application occur with strictly
necessary infrastructure services:

- **Cloud Infrastructure and File Distribution:** We use cloud infrastructure
  services to distribute topos, store profile photos, and relay real-time
  previews and secure contribution submissions. You may review the privacy
  policies of the providers used:
  [Cloudflare](https://www.cloudflare.com/privacypolicy/) and
  [Supabase](https://supabase.com/privacy).
- **GitHub:** Used to host the public data repository and record community topo
  contributions. See the
  [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
- **Stability Monitoring:** Used for the automatic reception and aggregation of
  unhandled error reports and critical exceptions. See the
  [Sentry Privacy Policy](https://sentry.io/privacy/).
- **Transactional Account Communications:** Used exclusively for one-off
  account emails, such as confirming permanent completion of account deletion.
  See the
  [Resend Privacy Policy](https://resend.com/legal/privacy-policy).
- **Local Communication (Wi-Fi Network):** The application allows direct
  synchronization with the Aresta Climb mobile app over your private local
  network, without traffic passing through external servers.

---

## 3. Silent Telemetry, Crash Diagnostics, and Universal Sanitization

To ensure the continuous stability of the Aresta Climb Editor, the application
includes automatic crash telemetry integrated with Sentry:

1. **Automatic Crash Reports:** When an unexpected exception or abnormal
   shutdown occurs in the application, a technical diagnostic report is
   compiled and transmitted to the developers.
2. **Universal Sanitization of Local Paths:** All reports pass through a strict
   sanitization filter before being sent: any absolute operating system file
   path containing personal folders or usernames is automatically obfuscated
   and replaced with generic variables (such as `%appdata%`, `%localappdata%`,
   `%userprofile%`, or `%temp%`).
3. **Command Journal and Media Anonymization:** All photos, maps, and binary
   files included in the crash diagnostic history are first converted into
   solid-color images of the same dimensions, without the user's actual visual
   content, ensuring full protection of draft photos.
4. **No Commercial Tracking:** The Editor does **not** include advertising
   trackers, does not build behavioral profiles, and does not monetize any user
   information.

---

## 4. Device Communication and Real-Time Preview

The Editor includes a feature to connect the Aresta Climb mobile app on your
phone for interactive preview and _Live Reload_ of topos being edited:

- **Local Network (Wi-Fi):** Direct peer-to-peer communication between your
  computer and phone without going through the internet.
- **Cloud (Relay `previa.arestaclimb.com`):**
  - Available to authenticated users of the Aresta Editor.
  - Topo files travel in an ephemeral in-memory stream directly between your
    computer and connected phone, with no content persisted on cloud servers.
  - Technical session records (user identifier, public connection IP, reported
    local IP, and start/end timestamps) are stored in the database exclusively
    for infrastructure security, diagnostics, and traffic auditing, and are
    **automatically deleted after 90 days**.

---

## 5. Retention, Profile Editing, and Data Deletion (LGPD)

- You can edit your display name, club or association, preferred language, and
  profile photo at any time (including reverting to the default Aresta avatar,
  which removes your custom photo from our servers), as well as sign out of
  your account to immediately erase your local session while preserving your
  local editing files on your computer.
- You can request deletion of your shared Aresta account directly through the
  **Aresta Climb** app or by emailing **contato@arestaclimb.com**, subject to a
  reversible **7-day** grace period: if you sign back in to your account in the
  Editor during this period, authenticated access is held on a dedicated screen
  where you can confirm cancellation of the deletion or sign out without losing
  your local files on your computer. After the 7 days pass without cancellation,
  we permanently delete your access credentials and profile details (name,
  club, preferred language, and profile photo), and send a single confirmation
  email in your chosen language without retaining your email address afterward.
- Only public collaborations already recorded on GitHub remain outside account
  deletion — specifically topo Pull Requests integrated into the project's open
  public archive under the **ODbL 1.0** license, source-code contributions
  under the **MPL 2.0** license, and **public feedback issues**.

---

## 6. Open Source and Transparency

Because this is an open-source project, the entire operation of the
application, its networking logic, and its authentication protocols can be
publicly audited in the project's official GitHub repository.

---

## 7. Contact

If you have questions about this Privacy Policy or wish to exercise your rights
under the LGPD, please contact us at **contato@arestaclimb.com**.
