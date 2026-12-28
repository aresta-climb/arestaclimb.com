# Hoe Bij te Dragen aan Aresta Climb

**Aresta Climb** is een open-source ecosysteem gebouwd door en voor klimmers. Ons doel is de geschiedenis van de bergen te bewaren, het werk van route-openers, behaakers en lokale verenigingen te waarderen en ervoor te zorgen dat betrouwbare topo's **100% offline** aan de voet van de route beschikbaar zijn.

Je kunt op drie aanvullende manieren bijdragen — **zelfs zonder één enkele regel code te schrijven**.

---

## 1. Klimgebieden en Sectoren in Kaart Brengen en Routes Corrigeren (Zonder te Programmeren)

Als je regelmatig op de rots klimt, routes hebt geopend of een verouderde waardering, behaking of toegangsroute hebt opgemerkt:

- **Via Aresta Editor (Desktop):** download gratis [Aresta Editor voor Windows, macOS of Linux](/editor), teken vectorlijnen over foto's, werk technische gegevens bij en klik op verzenden — de applicatie maakt automatisch een revisievoorstel voor je aan.
- **Via de Mobiele App:** tik rechtstreeks op het scherm van de route of sector op de feedbackknop om correcties of veiligheidswaarschuwingen uit het veld te melden.
- **Autonomie voor Auteurs en Route-openers:** ben je auteur van een topo of lokale route-opener, bekijk dan de [Handleiding voor Auteurs in `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/AUTORES.md) om voorstellen in jouw sectoren rechtstreeks te beoordelen of goed te keuren.

---

## 2. Ideeën Delen en Nieuwe Functionaliteiten Voorstellen (PMA's)

Om dubbel werk te voorkomen en ervoor te zorgen dat elke uitbreiding van het ecosysteem gezamenlijk wordt doordacht voordat er wordt geprogrammeerd, werken we met **Aresta Verbetervoorstellen (PMA's)**.

### Stap A — Nog een open idee? Begin in GitHub Discussions
Heb je een concreet knelpunt in het veld of een eerste idee dat je verder wilt uitwerken met de community?
- Open een vrij onderwerp in **[GitHub Discussions van Aresta Climb](https://github.com/orgs/aresta-climb/discussions)** (categorie **Ideias**). Kennis van code of architectuur is niet nodig.

### Stap B — Een gestructureerd verbetervoorstel indienen (`PMA-NNNN`)
Elke nieuwe functionaliteit of wijziging in gedeelde contracten begint als een document in de map **[`pmas/` van de repository `aresta_api`](https://github.com/aresta-climb/aresta_api/tree/main/pmas)**, volgens het sjabloon **[`PMA-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/PMA-modelo.md)** verdeeld in **twee lagen** (aangevuld met de **verplichte Technische Bijlage** in `pmas/anexos/PMA-NNNN-anexo-tecnico.md` voor volledige technische voorstellen):

1. **Laag 1 — Productvisie en Gebruikerservaring (Universeel leesbaar en schrijfbaar):**
   Legt in duidelijke taal de samenvatting van het idee uit, welk probleem wordt opgelost, hoe het in de praktijk werkt (inclusief gedrag zonder internet) en wat **buiten de scope** valt.
   > **Iedereen kan een PMA openen door alleen Laag 1 in te vullen!** Voeg eenvoudig `- **Status**: Rascunho` toe in de kop en stop precies bij de scheidingslijn van het document (zonder Laag 2 en de Technische Bijlage) — de beheerders helpen bij het uitwerken van het technische ontwerp tijdens de review van de Pull Request.
2. **Laag 2 — Techniek in Heldere Taal + Verplichte Technische Bijlage:**
   Beschrijft op een lichte, verhalende manier hoe de oplossing onder de motorkap werkt (met vermelding van technologieën en keuzes, zonder een wirwar van bestandsnamen of routes), legt afgewezen alternatieven en risico's vast en sluit af met de kaart van repositories en contracten — terwijl de laag-niveau technische details (`.proto`-velden, SQL/RLS, routes, bestanden en teststrategie) gebundeld blijven in de verplichte Technische Bijlage (`pmas/anexos/PMA-NNNN-anexo-tecnico.md`, volgens **[`PMA-anexo-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/anexos/PMA-anexo-modelo.md)**).
   > **Geen overbodig `Status`-veld:** zolang de PMA in een open Pull Request staat, is het een concept in review; zodra deze wordt samengevoegd met de `main`-branch van `aresta_api`, is het voorstel officieel goedgekeurd. We nemen `- **Status**:` alleen op bij uitzonderingen (`Rascunho` uitsluitend tot Laag 1, `Rejeitada` wanneer we van het voorstel afzien of `Substituída por PMA-NNNN`).

**Hoe je je PMA zonder conflicten nummert:**
- Terwijl je het concept in je branch schrijft, noem je de bestanden `pmas/PMA-0000-nome-curto.md` en `pmas/anexos/PMA-0000-anexo-tecnico.md`.
- Zodra je de Pull Request opent in `aresta-climb/aresta_api`, gebruik je de 4 cijfers van het nummer van je eigen PR (als GitHub bijvoorbeeld PR `#72` aanmaakt, hernoem je de bestanden naar `PMA-0072-nome-curto.md` en `anexos/PMA-0072-anexo-tecnico.md`).
- **Gebruik je AI-agents (Antigravity, Claude Code, Cursor)?** Onze repositories bevatten al kant-en-klare skills: gebruik `/explorar-pma` om het idee over alle repositories heen te verkennen, `/grill-me` om randgevallen te testen, `/propor-pma` om de Pull Request in `aresta_api` te genereren en te openen en `/implementar-pma` na goedkeuring op `main`.

---

## 3. Bijdragen met Code, Bugfixes en Engineering

Onze broncode wordt gedistribueerd onder de **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)** en de gestructureerde metadata van topo's en communitygegevens onder de **[Open Database License 1.0 (ODbL 1.0)](https://opendatacommons.org/licenses/odbl/1-0/)**.

### Wanneer heb ik een PMA nodig voordat ik ga programmeren?

| Aard van de Bijdrage | Vereiste Workflow |
|---|---|
| **Nieuwe functionaliteit, nieuwe visuele flow of contractwijziging** | **1.** Goedgekeurde PMA in `aresta_api/pmas/` → **2.** Lokale specificatie in `openspec/` van de repository → **3.** Code met TDD + Pull Request |
| **Bugfix, Sentry-crash, prestatieoptimalisatie of interne refactoring** | **Directe snelle route:** TDD + Pull Request met *Dispensa PMA* aangevinkt in de beschrijving (technische OpenSpec is optioneel) |

### Niet-onderhandelbare Technische Standaarden (`AGENTS.md`)

Lees voordat je een code-Pull Request opent in een van onze repositories (`aresta_app`, `aresta_db`, `aresta_backend`, `aresta_api`, `fixalog` of `arestaclimb.com`) het bestand `AGENTS.md` in de hoofdmap van het project:

1. **Alles in Braziliaans Portugees:** documentatie, commentaar, namen van klassen, functies, variabelen en commitberichten.
2. **TDD (*Red-Green-Refactor*) en 100% 1:1-dekking:** schrijf eerst de falende test vóór de implementatie; elk productiebestand heeft een gespiegeld testbestand dat echt publiek gedrag toetst (zonder mocks voor interne code).
3. **Geen Gesimuleerde Gegevens in Productie:** het is verboden verzonnen placeholders of verzonnen schattingen in productiecode op te nemen; toon werkelijke statussen van onbeschikbaarheid wanneer er geen meting is.
4. **Alles via Pull Request + DCO-ondertekening (`-s`) + SPDX-header:** we pushen niet rechtstreeks naar de `main`-branch. Onderteken alle commits met `git commit -s -m "..."` (Developer Certificate of Origin v1.1) en behoud de SPDX-header `MPL-2.0` in codebestanden.

---

## Open Data en Licenties

Het Aresta Climb-ecosysteem scheidt uitdrukkelijk de licenties voor broncode, open communitygegevens en meteorologische lagen van derden (zie het officiële openbare document op **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)** en het **[Overzicht van Licenties en Auteursrechten in `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md)**):

- **Broncode:** gelicentieerd onder **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)**.
- **Gestructureerde topo-metadata (`aresta_db`) en Dynamische Communitygegevens (`dinamico.arestaclimb.com`):** gelicentieerd onder **[Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/)**.
  - **Waar open communitygegevens per klimgebied op te halen zijn:** graadstemmen, bèta-opmerkingen en actieve veiligheidswaarschuwingen van elk gebied worden periodiek gepubliceerd in compact binair formaat (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb`) en als **1:1 leesbare YAML-spiegel** (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.yaml`).
  - **Vereiste bronvermelding:** *"Bevat communitygegevens van Aresta Climb (arestaclimb.com), beschikbaar gesteld onder licentie ODbL 1.0."*
  - **Privacynotitie:** de communitypakketten weerspiegelen de actuele openbare staat en worden niet geëxporteerd naar de Git-geschiedenis van `aresta_db`; bijdragen van accounts met een geplande of voltooide accountverwijdering worden bij periodieke herpublicaties verwijderd.
- **Meteorologische Gegevens en Wereldwijde Dynamische Index (`v1/picos/{pico_id}/previsao.*` en `v1/indice.*`):** vallen **niet** onder ODbL 1.0. Zij volgen volledig de licenties en bronvermeldingen van de oorspronkelijke meteorologische bronnen (**ECMWF/Open-Meteo**, **MET Norway CC BY 4.0**, **CEMADEN**, **INMET**, **RainViewer**, **NASA FIRMS/INPE** en **Google DeepMind PARDIG**), zoals uiteengezet in **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)**.

---

## Belangrijkste Repositories op GitHub

- **[`aresta-climb/aresta_api`](https://github.com/aresta-climb/aresta_api):** Canonieke contracten (`proto`, `sql`, `openapi`), overzicht van **PMA's (`pmas/`)** en **GitHub Discussions**.
- **[`aresta-climb/aresta_app`](https://github.com/aresta-climb/aresta_app):** Mobiele Android- en iOS-app in Flutter (offline-first).
- **[`aresta-climb/aresta_db`](https://github.com/aresta-climb/aresta_db):** Open database met topo's, pakketcompiler en **Aresta Editor** (Python / Qt).
- **[`aresta-climb/aresta_backend`](https://github.com/aresta-climb/aresta_backend):** Cloudflare Workers op de edge en Supabase Edge Functions.
- **[`aresta-climb/fixalog`](https://github.com/aresta-climb/fixalog):** Applicatie voor technische audits en deskundigenrapporten van vaste zekeringen.
- **[`aresta-climb/arestaclimb.com`](https://github.com/aresta-climb/arestaclimb.com):** Institutioneel portaal en openbare juridische documentatie.
