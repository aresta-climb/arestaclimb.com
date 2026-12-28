# How to Contribute to Aresta Climb

**Aresta Climb** is an open-source ecosystem built by and for climbers. Our goal is to preserve the memory of the mountains, value the work of route developers and local associations, and ensure that reliable climbing topos reach the base of the route **100% offline**.

You can contribute in three complementary ways — **even without writing a single line of code**.

---

## 1. Map Crags, Sectors, and Fix Routes (No Coding Required)

If you climb outdoors, have bolted or established routes, or noticed an outdated grade, protection detail, or approach:

- **Using Aresta Editor (Desktop):** Download the free [Aresta Editor for Windows, macOS, or Linux](/editor), draw vector route lines over photos, adjust technical details, and click submit — the app automatically creates the review suggestion for you.
- **Using the Mobile App:** Tap the feedback button right on the route or sector screen to report corrections or safety alerts from the field.
- **Autonomy for Authors and Route Developers:** If you are the author of a topo or a local route developer, check out the [Author Guide in `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/AUTORES.md) to directly approve or review suggestions in your sectors.

---

## 2. Suggest Ideas and Propose New Features (PMAs)

To avoid rework and ensure every evolution of the ecosystem is thought through together before coding begins, we use **Aresta Improvement Proposals (PMAs)**.

### Step A — Still an open idea? Start on GitHub Discussions
Have a real pain point in the field or an early idea you want to mature with the community?
- Open a free-form topic in **[Aresta Climb GitHub Discussions](https://github.com/orgs/aresta-climb/discussions)** (category **Ideias**). No coding or architecture knowledge is required.

### Step B — Propose a structured improvement (`PMA-NNNN`)
Every new feature or change to shared contracts starts as a document in the **[`pmas/` directory of the `aresta_api` repository](https://github.com/aresta-climb/aresta_api/tree/main/pmas)**, following the **[`PMA-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/PMA-modelo.md)** template divided into **two layers** (accompanied by the mandatory **Technical Annex** at `pmas/anexos/PMA-NNNN-anexo-tecnico.md` for complete technical proposals):

1. **Layer 1 — Product Vision and Experience (Universal reading and writing):**
   Explains in plain language the summary of the idea, the problem solved, how it works in practice (including offline behavior), and what stays **out of scope**.
   > **Anyone can open a PMA by filling out only Layer 1!** Just add `- **Status**: Rascunho` (Draft) to the header and stop right at the document cutoff line (skipping Layer 2 and the Technical Annex) — maintainers help design the technical section during Pull Request review.
2. **Layer 2 — Plain-Language Engineering + Mandatory Technical Annex:**
   Describes in a light, narrative style how the solution works under the hood (mentioning technologies and decisions without a soup of file paths or routes), records discarded alternatives and risks, and concludes with the map of repositories and contracts — while low-level technical details (`.proto` fields, SQL/RLS, routes, files, and testing strategy) are concentrated in the mandatory Technical Annex (`pmas/anexos/PMA-NNNN-anexo-tecnico.md`, following **[`PMA-anexo-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/anexos/PMA-anexo-modelo.md)**).
   > **No redundant `Status` field:** while a PMA is in an open Pull Request it is a draft under review; once merged into the `main` branch of `aresta_api`, it is officially approved. We only include `- **Status**:` for exceptions (`Rascunho` for Layer-1-only drafts, `Rejeitada` when a proposal is dropped, or `Substituída por PMA-NNNN` when superseded).

**How to number your PMA without conflicts:**
- While writing the draft on your branch, name the files `pmas/PMA-0000-nome-curto.md` and `pmas/anexos/PMA-0000-anexo-tecnico.md`.
- When opening the Pull Request in `aresta-climb/aresta_api`, use the 4 digits of your PR number itself (for example, if GitHub creates PR `#72`, rename them to `PMA-0072-nome-curto.md` and `anexos/PMA-0072-anexo-tecnico.md`).
- **Using AI agents (Antigravity, Claude Code, Cursor)?** Our repositories already ship ready-to-use skills: run `/explorar-pma` to explore an idea across all repositories, `/grill-me` to stress-test edge cases, `/propor-pma` to generate and open the Pull Request in `aresta_api`, and `/implementar-pma` after approval on `main`.

---

## 3. Contribute Code, Bugfixes, and Engineering

Our source code is distributed under the **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)** and structured topo metadata and community data under the **[Open Database License 1.0 (ODbL 1.0)](https://opendatacommons.org/licenses/odbl/1-0/)**.

### When do I need a PMA before coding?

| Type of Contribution | Required Workflow |
|---|---|
| **New feature, new UI flow, or contract change** | **1.** Approved PMA in `aresta_api/pmas/` → **2.** Local specification in the repository's `openspec/` → **3.** Code with TDD + Pull Request |
| **Bugfix, Sentry crash, performance optimization, or internal refactoring** | **Direct fast track:** TDD + Pull Request checking *Dispensa PMA* in the description (technical OpenSpec is optional) |

### Non-Negotiable Engineering Standards (`AGENTS.md`)

Before opening a code Pull Request in any repository (`aresta_app`, `aresta_db`, `aresta_backend`, `aresta_api`, `fixalog`, or `arestaclimb.com`), read the `AGENTS.md` file at the root of the project:

1. **Everything in Brazilian Portuguese:** documentation, comments, class, function, and variable names, and commit messages.
2. **TDD (*Red-Green-Refactor*) and 100% 1:1 Coverage:** write the failing test before the implementation; every production file has its mirrored test file exercising real public behaviors (no mocks for internal code).
3. **Zero Mock Data in Production:** invented placeholders or fabricated estimates are strictly prohibited in production code; display real unavailability states when no measurement exists.
4. **Everything via Pull Request + DCO Sign-off (`-s`) + SPDX Header:** we do not push directly to the `main` branch. Sign all commits with `git commit -s -m "..."` (Developer Certificate of Origin v1.1) and keep the `MPL-2.0` SPDX header in code files.

---

## Open Data and Licensing

The Aresta Climb ecosystem explicitly separates licenses for source code, open community data, and third-party weather layers (see the official public notice at **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)** and the **[License and Copyright Summary in `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md)**):

- **Source code:** licensed under **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)**.
- **Structured topo metadata (`aresta_db`) and Dynamic Community Data (`dinamico.arestaclimb.com`):** licensed under **[Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/)**.
  - **Where to consume open community data per crag:** grade votes, beta comments, and active safety alerts for each crag are published periodically in compact binary format (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb`) and as a **1:1 human-readable YAML mirror** (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.yaml`).
  - **Required attribution:** *"Contains community data from Aresta Climb (arestaclimb.com), made available under the ODbL 1.0 license."*
  - **Privacy note:** community packages reflect the current public state and are not exported into the `aresta_db` Git history; contributions from accounts with scheduled or completed account deletion are removed in periodic republications.
- **Weather Data and Global Dynamic Index (`v1/picos/{pico_id}/previsao.*` and `v1/indice.*`):** are **not** covered by ODbL 1.0. They fully follow the licenses and attribution requirements of the original weather data sources (**ECMWF/Open-Meteo**, **MET Norway CC BY 4.0**, **CEMADEN**, **INMET**, **RainViewer**, **NASA FIRMS/INPE**, and **Google DeepMind PARDIG**), as detailed at **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)**.

---

## Main GitHub Repositories

- **[`aresta-climb/aresta_api`](https://github.com/aresta-climb/aresta_api):** Canonical contracts (`proto`, `sql`, `openapi`), **PMA hub (`pmas/`)**, and **GitHub Discussions**.
- **[`aresta-climb/aresta_app`](https://github.com/aresta-climb/aresta_app):** Android and iOS mobile app in Flutter (offline-first).
- **[`aresta-climb/aresta_db`](https://github.com/aresta-climb/aresta_db):** Open topo database, package compiler, and **Aresta Editor** (Python / Qt).
- **[`aresta-climb/aresta_backend`](https://github.com/aresta-climb/aresta_backend):** Cloudflare Edge Workers and Supabase Edge Functions.
- **[`aresta-climb/fixalog`](https://github.com/aresta-climb/fixalog):** Technical auditing and inspection report app for fixed anchors.
- **[`aresta-climb/arestaclimb.com`](https://github.com/aresta-climb/arestaclimb.com):** Institutional portal and public legal documentation.
