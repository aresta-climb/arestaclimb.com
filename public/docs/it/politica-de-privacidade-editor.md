# Informativa sulla Privacy di Aresta Climb Editor

**Ultimo aggiornamento:** 24 dicembre 2026

> Questa traduzione è fornita esclusivamente a scopo di riferimento. La versione ufficiale e giuridicamente vincolante è l'originale in portoghese brasiliano (pt-BR).

**Aresta Climb Editor** è un'applicazione open source dedicata alla creazione,
modifica e contribuzione collaborativa di guide di arrampicata e dati
geografici. La tua privacy e la trasparenza nel trattamento delle tue
informazioni sono priorità per noi.

Questa informativa descrive in modo chiaro come i tuoi dati vengono raccolti,
utilizzati, archiviati e protetti durante l'utilizzo dell'Editor.

---

## 1. Informazioni Raccolte, Profilo Pubblico Unificato e Finalità

Aresta Climb Editor raccoglie solo i dati strettamente necessari per consentire
l'autenticazione senza password del collaboratore, la sincronizzazione del
profilo pubblico unificato nell'ecosistema Aresta, l'attribuzione della
paternità dei contributi e l'invio silenzioso di report tecnici di errore
(_crash reporting_).

### a) Accesso Senza Password e Profilo Pubblico Unificato

Quando accedi al tuo account (tramite codice numerico temporaneo inviato via
e-mail oppure tramite il tuo account **GitHub**) e invii contributi alle guide,
il sistema tratta i seguenti dati:

- **Indirizzo e-mail:** Utilizzato per l'accesso senza password e per registrare
  la tua paternità nei contributi inviati al repository pubblico delle guide.
- **Identificatore Pubblico:** Un codice casuale generato automaticamente per
  identificare i tuoi contributi pubblici senza esporre i dati interni del tuo
  account.
- **Nome Visualizzato:** Nome o soprannome libero definito da te al momento del
  completamento o della modifica del profilo, condiviso tra **Aresta Climb
  Editor**, l'app **Aresta Climb** e **Fixalog** e visibile ad altri utenti
  nelle tue collaborazioni.
- **Club o Associazione (facoltativo):** Federazione, associazione di accesso o
  club di arrampicata indicato facoltativamente nel tuo profilo.
- **Foto Profilo (facoltativa):** Quando viene caricata da te (o confermata dal
  tuo account GitHub), l'immagine viene ridimensionata e ottimizzata per la
  visualizzazione accanto ai tuoi contributi pubblici nell'ecosistema, con
  misure volte a impedirne l'indicizzazione da parte dei motori di ricerca. Puoi
  rimuovere la tua foto e tornare all'avatar predefinito di Aresta in qualsiasi
  momento, eliminando l'immagine caricata dai nostri server.
- **Lingua Preferita:** La lingua scelta da te nelle applicazioni dell'ecosistema
  viene salvata nel tuo profilo affinché le comunicazioni relative all'account
  (come l'e-mail di conferma dell'eliminazione completata) siano inviate nella
  tua lingua.

**Finalità del trattamento:**

1. **Autenticazione e Profilo Unificato:** Consentire un accesso sicuro ai
   servizi di invio e anteprima remota mantenendo lo stesso profilo pubblico in
   tutto l'ecosistema Aresta.
2. **Attribuzione di Paternità e Cronologia:** Attribuire correttamente i
   crediti delle modifiche effettuate alle guide inviate al repository pubblico
   del progetto (sotto la licenza aperta ODbL 1.0).
3. **Sicurezza e Controllo degli Accessi:** Garantire che solo tu possa
   aggiornare le tue proposte aperte e i dati del tuo profilo.

### b) Sessione e Credenziali Locali

- **Archiviazione Sicura Locale:** Le credenziali temporanee di sessione vengono
  archiviate in forma cifrata nel portachiavi sicuro del sistema operativo
  (Windows, macOS o Linux).
- L'applicazione non richiede né memorizza mai password.

---

## 2. Condivisione e Servizi di Terze Parti

Aresta Climb **non vende, non affitta e non condivide** i tuoi dati personali
con terze parti a fini pubblicitari o commerciali.

Le uniche comunicazioni effettuate dall'applicazione avvengono con servizi di
infrastruttura strettamente necessari:

- **Infrastruttura Cloud e Distribuzione di File:** Utilizziamo servizi di
  infrastruttura cloud per distribuire guide, archiviare foto profilo e
  intermediare anteprime in tempo reale e l'invio sicuro di contributi. Puoi
  consultare le informative sulla privacy dei fornitori utilizzati:
  [Cloudflare](https://www.cloudflare.com/privacypolicy/) e
  [Supabase](https://supabase.com/privacy).
- **GitHub:** Utilizzato per ospitare il repository pubblico dei dati e
  registrare i contributi comunitari alle guide. Consulta l'[Informativa sulla
  Privacy di GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
- **Monitoraggio della Stabilità:** Utilizzato per la ricezione e aggregazione
  automatica di report di errori non gestiti ed eccezioni critiche. Consulta
  l'[Informativa sulla Privacy di Sentry](https://sentry.io/privacy/).
- **Comunicazioni Transazionali dell'Account:** Utilizzato esclusivamente per
  l'invio puntuale di e-mail relative all'account, come la conferma della
  conclusione definitiva dell'eliminazione. Consulta l'[Informativa sulla
  Privacy di Resend](https://resend.com/legal/privacy-policy).
- **Comunicazione Locale (Rete Wi-Fi):** L'applicazione consente la
  sincronizzazione diretta con l'app mobile Aresta Climb sulla tua rete locale
  privata, senza transito attraverso server esterni.

---

## 3. Telemetria Silenziosa, Diagnostica degli Errori e Sanitizzazione Universale

Per garantire la stabilità continua di Aresta Climb Editor, l'applicazione
dispone di telemetria automatica degli errori integrata con Sentry:

1. **Report Automatici di Errore (_Crash Reports_):** Quando si verifica
   un'eccezione imprevista o una chiusura anomala dell'applicazione, viene
   compilato e trasmesso agli sviluppatori un report tecnico di diagnostica.
2. **Sanitizzazione Universale dei Percorsi Locali:** Tutti i report passano
   attraverso un filtro di igienizzazione rigoroso prima dell'invio: qualsiasi
   percorso assoluto del sistema operativo contenente cartelle personali o nomi
   utente viene automaticamente offuscato e sostituito con variabili generiche
   (come `%appdata%`, `%localappdata%`, `%userprofile%` o `%temp%`).
3. **Diario dei Comandi e Anonimizzazione dei Media:** Tutte le foto, le mappe e
   i file binari inclusi nella cronologia di diagnostica degli errori vengono
   preventivamente convertiti in immagini a tinta unita delle stesse dimensioni,
   senza il contenuto visivo reale dell'utente, garantendo la protezione
   integrale delle foto in bozza.
4. **Nessun Tracciamento Commerciale:** L'Editor **non** include tracker
   pubblicitari, non costruisce profili comportamentali e non monetizza alcuna
   informazione dell'utente.

---

## 4. Comunicazione con i Dispositivi e Anteprima in Tempo Reale

L'Editor offre la possibilità di collegare l'app mobile Aresta Climb sul tuo
smartphone per l'anteprima interattiva e il _Live Reload_ delle guide in fase di
modifica:

- **Rete Locale (Wi-Fi):** Comunicazione diretta punto-punto tra il tuo computer
  e lo smartphone senza passare da internet.
- **Cloud (Ripetitore `previa.arestaclimb.com`):**
  - Disponibile per gli utenti autenticati in Aresta Editor.
  - I file della guida transitano in flusso (_streaming_ effimero in memoria)
    direttamente tra il computer e lo smartphone collegato, senza persistenza
    dei contenuti sui server cloud.
  - I registri tecnici della sessione (identificatore dell'utente, IP pubblico
    di connessione, IP locale comunicato e orari di inizio/fine) vengono
    conservati nel database esclusivamente per la sicurezza dell'infrastruttura,
    la diagnostica e l'audit del traffico e vengono **eliminati automaticamente
    dopo 90 giorni**.

---

## 5. Conservazione, Modifica del Profilo ed Eliminazione dei Dati (LGPD)

- Puoi modificare in qualsiasi momento il tuo nome visualizzato, club o
  associazione, lingua preferita e foto profilo (incluso tornare all'avatar
  predefinito di Aresta, rimuovendo la foto personalizzata dai nostri server),
  nonché disconnettere il tuo account per eliminare immediatamente la sessione
  locale preservando i tuoi file di modifica locali sul computer.
- Puoi richiedere l'eliminazione del tuo account condiviso Aresta direttamente
  tramite l'app **Aresta Climb** o scrivendo a **contato@arestaclimb.com**,
  seguendo un periodo di grazia reversibile di **7 giorni**: accedendo
  nuovamente all'account nell'Editor durante tale periodo, l'accesso autenticato
  rimane sospeso in una schermata dedicata in cui puoi confermare l'annullamento
  dell'eliminazione oppure uscire dall'account senza perdere i file locali sul
  computer. Trascorsi i 7 giorni senza annullamento, eliminiamo in modo
  definitivo le tue credenziali di accesso e i dati del profilo (nome, club,
  lingua preferita e foto profilo) e inviamo una sola e-mail di conferma nella
  lingua scelta, senza conservare l'indirizzo dopo l'invio.
- Rimangono esclusi dall'eliminazione dell'account solo i contributi pubblici
  già registrati su GitHub — nello specifico le Pull Request di guide integrate
  nell'archivio pubblico aperto del progetto sotto la licenza **ODbL 1.0**, i
  contributi di codice sorgente sotto la licenza **MPL 2.0** e le **segnalazioni
  pubbliche di feedback**.

---

## 6. Open Source e Trasparenza

Trattandosi di un progetto open source, l'intero funzionamento
dell'applicazione, la logica di rete e i protocolli di autenticazione possono
essere verificati pubblicamente nel repository ufficiale del progetto su GitHub.

---

## 7. Contatti

Se hai domande sulla presente Informativa sulla Privacy o desideri esercitare i
tuoi diritti previsti dalla LGPD, contattaci all'indirizzo
**contato@arestaclimb.com**.
