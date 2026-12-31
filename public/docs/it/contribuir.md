# Come Contribuire ad Aresta Climb

**Aresta Climb** è un ecosistema open source costruito da e per arrampicatori. Il nostro obiettivo è preservare la memoria delle montagne, valorizzare il lavoro di apritori, chiodatori e associazioni locali e garantire che guide affidabili arrivino alla base della via **100% offline**.

Puoi contribuire in tre modi complementari — **anche senza scrivere una sola riga di codice**.

---

## 1. Mappare Falesie, Settori e Correggere Vie (Senza Programmare)

Se frequenti la roccia, hai aperto o chiodato vie oppure hai notato un grado, una protezione o un accesso non aggiornato:

- **Tramite Aresta Editor (Desktop):** scarica gratuitamente [Aresta Editor per Windows, macOS o Linux](/editor), disegna tracciati vettoriali sulle foto, aggiorna le informazioni tecniche e fai clic su invia — l'applicazione crea automaticamente per te la proposta di revisione.
- **Tramite l'App Mobile:** tocca il pulsante di feedback direttamente nella schermata della via o del settore per segnalare correzioni o avvisi di sicurezza sul campo.
- **Autonomia per Autori e Apritori:** se sei l'autore di una guida o un apritore locale, consulta la [Guida per Autori in `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/AUTORES.md) per approvare o revisionare direttamente le proposte nei tuoi settori.

---

## 2. Suggerire Idee e Proporre Nuove Funzionalità (PMA)

Per evitare lavoro inutile e garantire che ogni evoluzione dell'ecosistema sia pensata insieme prima di scrivere codice, adottiamo le **Proposte di Miglioramento di Aresta (PMA)**.

### Passo A — Idea ancora aperta? Inizia su GitHub Discussions
Hai un'esigenza reale sul campo o un'idea iniziale che vuoi ancora far maturare con la community?
- Apri una discussione libera su **[GitHub Discussions di Aresta Climb](https://github.com/orgs/aresta-climb/discussions)** (categoria **Ideias**). Non è necessario conoscere codice né architettura.

### Passo B — Proporre un miglioramento strutturato (`PMA-NNNN`)
Ogni nuova funzionalità o modifica ai contratti condivisi nasce come documento nella directory **[`pmas/` del repository `aresta_api`](https://github.com/aresta-climb/aresta_api/tree/main/pmas)**, seguendo il modello **[`PMA-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/PMA-modelo.md)** suddiviso in **due livelli** (accompagnato dall'**Allegato Tecnico obbligatorio** in `pmas/anexos/PMA-NNNN-anexo-tecnico.md` per le proposte tecniche complete):

1. **Livello 1 — Visione di Prodotto ed Esperienza (Lettura e scrittura universali):**
   Spiega in linguaggio semplice la sintesi dell'idea, il problema risolto, come funziona nella pratica (incluso il comportamento senza connessione internet) e ciò che rimane **fuori ambito**.
   > **Chiunque può aprire una PMA compilando solo il Livello 1!** È sufficiente aggiungere `- **Status**: Rascunho` nell'intestazione e fermarsi esattamente alla linea di taglio del documento (omettendo il Livello 2 e l'Allegato Tecnico) — i manutentori aiutano a progettare la parte tecnica durante la revisione della Pull Request.
2. **Livello 2 — Ingegneria in Linguaggio Chiaro + Allegato Tecnico Obbligatorio:**
   Racconta in modo leggero e narrativo come funziona la soluzione dietro le quinte (citando tecnologie e decisioni, senza un elenco pesante di nomi di file o rotte), documenta alternative scartate e rischi e si chiude con la mappa dei repository e dei contratti — mentre i dettagli tecnici di basso livello (campi `.proto`, SQL/RLS, rotte, file e strategia di test) restano concentrati nell'Allegato Tecnico obbligatorio (`pmas/anexos/PMA-NNNN-anexo-tecnico.md`, seguendo **[`PMA-anexo-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/anexos/PMA-anexo-modelo.md)**).
   > **Nessun campo `Status` ridondante:** finché la PMA è in una Pull Request aperta, rappresenta una bozza in revisione; non appena viene integrata nel branch `main` di `aresta_api`, è ufficialmente approvata. Includiamo `- **Status**:` solo in casi eccezionali (`Rascunho` solo fino al Livello 1, `Rejeitada` quando abbandoniamo la proposta oppure `Substituída por PMA-NNNN`).

**Come numerare la tua PMA senza conflitti:**
- Mentre scrivi la bozza nel tuo branch, nomina i file `pmas/PMA-0000-nome-curto.md` e `pmas/anexos/PMA-0000-anexo-tecnico.md`.
- Quando apri la Pull Request in `aresta-climb/aresta_api`, usa le 4 cifre del numero della tua stessa PR (ad esempio, se GitHub crea la PR `#72`, rinomina in `PMA-0072-nome-curto.md` e `anexos/PMA-0072-anexo-tecnico.md`).
- **Usi agenti IA (Antigravity, Claude Code, Cursor)?** I nostri repository includono già le skill pronte all'uso: esegui `/explorar-pma` per esplorare l'idea trasversalmente in tutti i repository, `/grill-me` per mettere alla prova i casi limite, `/propor-pma` per generare e aprire la Pull Request in `aresta_api` e `/implementar-pma` dopo l'approvazione su `main`.

---

## 3. Contribuire con Codice, Bugfix e Ingegneria

Il nostro codice sorgente è distribuito con licenza **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)** e i metadati strutturati delle guide e dei dati comunitari con licenza **[Open Database License 1.0 (ODbL 1.0)](https://opendatacommons.org/licenses/odbl/1-0/)**.

### Quando serve una PMA prima di programmare?

| Natura del Contributo | Flusso Richiesto |
|---|---|
| **Nuova funzionalità, nuovo flusso visivo o modifica di contratto** | **1.** PMA approvata in `aresta_api/pmas/` → **2.** Specifica locale in `openspec/` del repository → **3.** Codice con TDD + Pull Request |
| **Bugfix, crash su Sentry, ottimizzazione delle prestazioni o refactoring interno** | **Via rapida diretta:** TDD + Pull Request selezionando *Dispensa PMA* nella descrizione (l'uso di OpenSpec tecnico è facoltativo) |

### Standard Tecnici Non Negoziabili (`AGENTS.md`)

Prima di aprire una Pull Request di codice in qualsiasi repository (`aresta_app`, `aresta_db`, `aresta_backend`, `aresta_api`, `fixalog` o `arestaclimb.com`), leggi il file `AGENTS.md` nella radice del progetto:

1. **Tutto in Portoghese Brasiliano:** documentazione, commenti, nomi di classi, funzioni, variabili e messaggi di commit.
2. **TDD (*Red-Green-Refactor*) e Copertura 100% 1:1:** scrivi prima il test che fallisce rispetto all'implementazione; ogni file di produzione ha il corrispondente file di test speculare che verifica comportamenti pubblici reali (senza mock per codice interno).
3. **Zero Dati Simulati in Produzione:** è vietato inserire segnaposto inventati o stime fabbricate nel codice di produzione; mostra gli stati reali di indisponibilità quando non esiste una misurazione.
4. **Tutto tramite Pull Request + Firma DCO (`-s`) + Intestazione SPDX:** non effettuiamo push diretti sul branch `main`. Firma tutti i commit con `git commit -s -m "..."` (Developer Certificate of Origin v1.1) e mantieni l'intestazione SPDX `MPL-2.0` nei file di codice.

---

## Dati Aperti e Licenze

L'ecosistema Aresta Climb separa espressamente le licenze del codice, i dati comunitari aperti e i livelli meteorologici di terze parti (consulta il documento pubblico ufficiale su **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)** e il **[Riepilogo di Licenze e Diritti d'Autore in `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md)**):

- **Codice sorgente:** distribuito con licenza **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)**.
- **Metadati strutturati delle guide (`aresta_db`) e Dati Comunitari Dinamici (`dinamico.arestaclimb.com`):** distribuiti con licenza **[Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/)**.
  - **Dove consumare i dati comunitari aperti per falesia/cima:** i voti di grado, i commenti beta e gli avvisi di sicurezza attivi di ciascun sito vengono pubblicati periodicamente in formato binario compatto (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb`) e in **mirror leggibile 1:1 in YAML** (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.yaml`).
  - **Attribuzione richiesta:** *"Contiene dati comunitari di Aresta Climb (arestaclimb.com), resi disponibili sotto licenza ODbL 1.0."*
  - **Nota sulla privacy:** i pacchetti comunitari riflettono lo stato pubblico vigente e non vengono esportati nella cronologia Git di `aresta_db`; i contributi di account con eliminazione dell'account programmata o completata vengono rimossi nelle ripubblicazioni periodiche.
- **Dati Meteorologici e Indice Dinamico Globale (`v1/picos/{pico_id}/previsao.*` e `v1/indice.*`):** **non** sono coperti da ODbL 1.0. Seguono integralmente le licenze e le attribuzioni delle fonti meteorologiche originali (**ECMWF/Open-Meteo**, **MET Norway CC BY 4.0**, **CEMADEN**, **INMET**, **RainViewer**, **NASA FIRMS/INPE** e **Google DeepMind PARDIG**), come dettagliato in **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)**.

---

## Repository Principali su GitHub

- **[`aresta-climb/aresta_api`](https://github.com/aresta-climb/aresta_api):** Contratti canonici (`proto`, `sql`, `openapi`), raccolta di **PMA (`pmas/`)** e **GitHub Discussions**.
- **[`aresta-climb/aresta_app`](https://github.com/aresta-climb/aresta_app):** Applicazione mobile Android e iOS in Flutter (offline-first).
- **[`aresta-climb/aresta_db`](https://github.com/aresta-climb/aresta_db):** Base aperta di guide, compilatore di pacchetti e **Aresta Editor** (Python / Qt).
- **[`aresta-climb/aresta_backend`](https://github.com/aresta-climb/aresta_backend):** Cloudflare Workers edge e Supabase Edge Functions.
- **[`aresta-climb/fixalog`](https://github.com/aresta-climb/fixalog):** Applicazione di audit tecnico e perizie su protezioni fisse.
- **[`aresta-climb/arestaclimb.com`](https://github.com/aresta-climb/arestaclimb.com):** Portale istituzionale e documentazione legale pubblica.
