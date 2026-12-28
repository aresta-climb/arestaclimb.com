# Wie Sie zu Aresta Climb beitragen können

**Aresta Climb** ist ein Open-Source-Ökosystem, das von und für Kletterer entwickelt wird. Unser Ziel ist es, das Gedächtnis der Berge zu bewahren, die Arbeit von Erstbegehern und lokalen Vereinen wertzuschätzen und dafür zu sorgen, dass verlässliche Topos **100 % offline** am Wandfuß verfügbar sind.

Sie können auf drei sich ergänzende Arten mitwirken — **auch ohne eine einzige Zeile Code zu schreiben**.

---

## 1. Klettergebiete und Sektoren kartieren sowie Routen korrigieren (Ohne Programmieren)

Wenn Sie draußen am Fels klettern, Routen erschlossen haben oder einen veralteten Schwierigkeitsgrad, eine geänderte Absicherung oder einen geänderten Zustieg bemerkt haben:

- **Über den Aresta Editor (Desktop):** Laden Sie kostenlos den [Aresta Editor für Windows, macOS oder Linux](/editor) herunter, zeichnen Sie Vektorlinien auf Fotos, passen Sie technische Angaben an und klicken Sie auf Senden — die Anwendung erstellt den Änderungsvorschlag automatisch für Sie.
- **Über die Mobile App:** Tippen Sie direkt auf dem Bildschirm der Route oder des Sektors auf die Feedback-Schaltfläche, um Korrekturen oder Sicherheitswarnungen vor Ort zu melden.
- **Autonomie für Autoren und Erstbegeher:** Wenn Sie Autor eines Topos oder lokaler Erstbegeher sind, lesen Sie den [Leitfaden für Autoren in `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/AUTORES.md), um Vorschläge für Ihre Sektoren direkt zu prüfen oder freizugeben.

---

## 2. Ideen vorschlagen und neue Funktionen einbringen (PMAs)

Um Doppelarbeit zu vermeiden und sicherzustellen, dass jede Weiterentwicklung des Ökosystems gemeinsam durchdacht wird, bevor Code geschrieben wird, nutzen wir die **Aresta-Verbesserungsvorschläge (PMAs)**.

### Schritt A — Idee noch offen? Starten Sie in GitHub Discussions
Haben Sie ein konkretes Problem am Fels oder eine erste Idee, die Sie noch mit der Community weiterentwickeln möchten?
- Eröffnen Sie ein freies Thema in **[GitHub Discussions von Aresta Climb](https://github.com/orgs/aresta-climb/discussions)** (Kategorie **Ideias**). Programmier- oder Architekturkenntnisse sind nicht erforderlich.

### Schritt B — Eine strukturierte Verbesserung vorschlagen (`PMA-NNNN`)
Jede neue Funktion oder Änderung an gemeinsamen Verträgen entsteht als Dokument im Verzeichnis **[`pmas/` des Repositories `aresta_api`](https://github.com/aresta-climb/aresta_api/tree/main/pmas)** nach der Vorlage **[`PMA-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/PMA-modelo.md)** in **zwei Ebenen** (ergänzt um den **verpflichtenden Technischen Anhang** unter `pmas/anexos/PMA-NNNN-anexo-tecnico.md` für vollständige technische Vorschläge):

1. **Ebene 1 — Produktvision und Nutzungserlebnis (Universell les- und schreibbar):**
   Erklärt in einfacher Sprache die Zusammenfassung der Idee, das gelöste Problem, den praktischen Ablauf (einschließlich des Verhaltens ohne Internet) sowie das, was **außerhalb des Umfangs** liegt.
   > **Jeder kann eine PMA eröffnen, indem er nur Ebene 1 ausfüllt!** Fügen Sie im Kopfbereich einfach `- **Status**: Rascunho` hinzu und hören Sie genau an der Trennlinie des Dokuments auf (ohne Ebene 2 und ohne Technischen Anhang) — die Betreuer helfen während der Prüfung des Pull Requests beim Ausarbeiten des technischen Teils.
2. **Ebene 2 — Engineering in klarer Sprache + Verpflichtender Technischer Anhang:**
   Beschreibt leicht verständlich und erzählerisch, wie die Lösung unter der Haube funktioniert (mit Technologien und Entscheidungen, ohne unübersichtliche Dateipfade oder Routenlisten), dokumentiert verworfene Alternativen sowie Risiken und schließt mit der Übersicht der Repositories und Verträge ab — während die technischen Low-Level-Details (`.proto`-Felder, SQL/RLS, Routen, Dateien und Teststrategie) im verpflichtenden Technischen Anhang gebündelt werden (`pmas/anexos/PMA-NNNN-anexo-tecnico.md`, nach **[`PMA-anexo-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/anexos/PMA-anexo-modelo.md)**).
   > **Kein redundantes `Status`-Feld:** Solange sich die PMA in einem offenen Pull Request befindet, ist sie ein Entwurf in Prüfung; sobald sie in den Branch `main` von `aresta_api` integriert wurde, gilt sie offiziell als genehmigt. `- **Status**:` wird nur für Ausnahmen verwendet (`Rascunho` nur bis Ebene 1, `Rejeitada` bei Aufgabe des Vorschlags oder `Substituída por PMA-NNNN`).

**So nummerieren Sie Ihre PMA konfliktfrei:**
- Benennen Sie die Dateien während der Ausarbeitung auf Ihrem Branch als `pmas/PMA-0000-nome-curto.md` und `pmas/anexos/PMA-0000-anexo-tecnico.md`.
- Verwenden Sie beim Öffnen des Pull Requests in `aresta-climb/aresta_api` die 4 Ziffern der PR-Nummer (wenn GitHub beispielsweise PR `#72` erstellt, benennen Sie die Dateien in `PMA-0072-nome-curto.md` und `anexos/PMA-0072-anexo-tecnico.md` um).
- **Nutzen Sie KI-Agenten (Antigravity, Claude Code, Cursor)?** Unsere Repositories enthalten bereits fertige Skills: Führen Sie `/explorar-pma` aus, um die Idee über alle Repositories hinweg zu untersuchen, `/grill-me`, um Randfälle zu prüfen, `/propor-pma`, um den Pull Request in `aresta_api` zu erstellen und zu öffnen, und `/implementar-pma` nach der Freigabe auf `main`.

---

## 3. Mit Code, Bugfixes und Engineering beitragen

Unser Quellcode steht unter der Lizenz **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)** und die strukturierten Topo-Metadaten sowie Community-Daten unter der **[Open Database License 1.0 (ODbL 1.0)](https://opendatacommons.org/licenses/odbl/1-0/)**.

### Wann benötige ich vor dem Programmieren eine PMA?

| Art des Beitrags | Erforderlicher Ablauf |
|---|---|
| **Neue Funktion, neuer visueller Ablauf oder Vertragsänderung** | **1.** Genehmigte PMA in `aresta_api/pmas/` → **2.** Lokale Spezifikation in `openspec/` des Repositories → **3.** Code mit TDD + Pull Request |
| **Bugfix, Sentry-Absturz, Performance-Optimierung oder internes Refactoring** | **Direkter Schnellweg:** TDD + Pull Request mit Markierung *Dispensa PMA* in der Beschreibung (technisches OpenSpec ist optional) |

### Nicht verhandelbare technische Standards (`AGENTS.md`)

Lesen Sie vor dem Öffnen eines Code-Pull-Requests in einem beliebigen Repository (`aresta_app`, `aresta_db`, `aresta_backend`, `aresta_api`, `fixalog` oder `arestaclimb.com`) die Datei `AGENTS.md` im Stammverzeichnis des Projekts:

1. **Alles auf brasilianischem Portugiesisch:** Dokumentation, Kommentare, Klassen-, Funktions- und Variablennamen sowie Commit-Nachrichten.
2. **TDD (*Red-Green-Refactor*) und 100 % Testabdeckung im 1:1-Spiegel:** Schreiben Sie zuerst den fehlschlagenden Test vor der Implementierung; jede Produktionsdatei besitzt eine gespiegelte Testdatei, die reales öffentliches Verhalten prüft (ohne Mocks für internen Code).
3. **Keine simulierten Daten in der Produktion:** Erfundene Platzhalter oder geschätzte Beispieldaten sind im Produktionscode verboten; zeigen Sie stattdessen reale Zustände der Nichtverfügbarkeit an, wenn keine Messung vorliegt.
4. **Alles per Pull Request + DCO-Signatur (`-s`) + SPDX-Header:** Es erfolgen keine direkten Pushes auf `main`. Signieren Sie alle Commits mit `git commit -s -m "..."` (Developer Certificate of Origin v1.1) und behalten Sie den SPDX-Header `MPL-2.0` in allen Codedateien bei.

---

## Offene Daten und Lizenzierung

Das Aresta-Climb-Ökosystem trennt ausdrücklich die Lizenzen für Quellcode, offene Community-Daten und meteorologische Datenebenen Dritter (siehe das offizielle öffentliche Dokument unter **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)** sowie die **[Übersicht zu Lizenzen und Urheberrechten in `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md)**):

- **Quellcode:** lizenziert unter **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)**.
- **Strukturierte Topo-Metadaten (`aresta_db`) und Dynamische Community-Daten (`dinamico.arestaclimb.com`):** lizenziert unter **[Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/)**.
  - **Wo offene Community-Daten pro Gebiet bezogen werden können:** Bewertungen, Beta-Kommentare und aktive Sicherheitswarnungen jedes Gebiets werden regelmäßig im kompakten Binärformat (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb`) sowie als **lesbarer 1:1-Spiegel im YAML-Format** (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.yaml`) veröffentlicht.
  - **Erforderliche Namensnennung:** *"Enthält Community-Daten von Aresta Climb (arestaclimb.com), bereitgestellt unter der Lizenz ODbL 1.0."*
  - **Datenschutzhinweis:** Die Community-Pakete spiegeln den aktuellen öffentlichen Stand wider und werden nicht in die Git-Historie von `aresta_db` exportiert; Beiträge von Konten mit geplanter oder abgeschlossener Kontolöschung werden bei den regelmäßigen Neuveröffentlichungen entfernt.
- **Wetterdaten und Globaler Dynamischer Index (`v1/picos/{pico_id}/previsao.*` und `v1/indice.*`):** werden **nicht** von ODbL 1.0 abgedeckt. Sie unterliegen vollständig den Lizenzen und Quellenangaben der ursprünglichen Wetterdatenanbieter (**ECMWF/Open-Meteo**, **MET Norway CC BY 4.0**, **CEMADEN**, **INMET**, **RainViewer**, **NASA FIRMS/INPE** und **Google DeepMind PARDIG**), wie unter **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)** beschrieben.

---

## Haupt-Repositories auf GitHub

- **[`aresta-climb/aresta_api`](https://github.com/aresta-climb/aresta_api):** Kanonische Verträge (`proto`, `sql`, `openapi`), Zentrale der **PMAs (`pmas/`)** und **GitHub Discussions**.
- **[`aresta-climb/aresta_app`](https://github.com/aresta-climb/aresta_app):** Mobile App für Android und iOS in Flutter (offline-first).
- **[`aresta-climb/aresta_db`](https://github.com/aresta-climb/aresta_db):** Offene Topo-Datenbank, Paket-Compiler und **Aresta Editor** (Python / Qt).
- **[`aresta-climb/aresta_backend`](https://github.com/aresta-climb/aresta_backend):** Cloudflare Edge Workers und Supabase Edge Functions.
- **[`aresta-climb/fixalog`](https://github.com/aresta-climb/fixalog):** Anwendung für technische Audits und Gutachten zu festen Sicherungspunkten.
- **[`aresta-climb/arestaclimb.com`](https://github.com/aresta-climb/arestaclimb.com):** Institutionelles Portal und öffentliche rechtliche Dokumentation.
