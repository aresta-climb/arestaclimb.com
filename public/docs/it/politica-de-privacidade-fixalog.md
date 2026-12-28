# Informativa sulla Privacy - Fixalog

> **Avviso Legale:** Questa traduzione è fornita esclusivamente a scopo di riferimento. La versione ufficiale e giuridicamente vincolante è l'originale in portoghese brasiliano (pt-BR).

L'applicazione **Fixalog** è stata sviluppata dall'ecosistema Aresta Climb come strumento tecnico dedicato alla sicurezza, alla documentazione e all'audit delle protezioni fisse sulle vie di arrampicata.

Questa informativa descrive in modo chiaro e trasparente quali permessi vengono utilizzati, come sono trattati i tuoi dati locali e il tuo profilo pubblico unificato e come vengono protette le informazioni.

---

## 1. Principio di Archiviazione Locale e Sovranità dei Dati (Offline-First)

Fixalog è progettato per funzionare prioritariamente **offline**:
- Le bozze di ispezione, i file multimediali acquisiti sul campo e la tua chiave crittografica privata di firma rimangono salvati localmente sul dispositivo (incluso l'archivio protetto del sistema operativo).
- Nessuna fotografia, video o coordinata geografica di vie in bozza viene trasmessa senza un tuo comando esplicito di sincronizzazione, pubblicazione o esportazione del rapporto.

---

## 2. Account Senza Password, Profilo Unificato Aresta e Rapporti nel Cloud

Per firmare digitalmente rapporti tecnici con verifica dell'identità e sincronizzare i rapporti su `fixalog.app`:

- **Accesso Senza Password con Vincolo Crittografico:** L'accesso avviene esclusivamente tramite **Google** o **Apple** (senza password), collegando la firma digitale generata sul dispositivo alla tua identità autenticata per garantire l'autenticità dei rapporti.
- **Profilo Pubblico Unificato:** Il tuo profilo è condiviso tra **Fixalog**, **Aresta Climb** e **Aresta Climb Editor** e contiene solo le informazioni confermate da te al momento della creazione o modifica dell'account:
  - **Identificatore Pubblico:** Codice casuale generato automaticamente per identificare i tuoi contributi pubblici senza esporre i dati interni del tuo account.
  - **Nome Visualizzato:** Nome o soprannome mostrato nei tuoi rapporti tecnici firmati e negli altri strumenti dell'ecosistema Aresta (visibile ad altri utenti).
  - **Club o Associazione (facoltativo):** Federazione, associazione di arrampicata o club da te indicato facoltativamente.
  - **Foto Profilo (facoltativa):** Quando caricata (o confermata dal tuo account Google o Apple), l'immagine viene ridimensionata e ottimizzata per la visualizzazione nell'ecosistema, con misure atte a impedirne l'indicizzazione da parte dei motori di ricerca. Puoi rimuovere la tua foto e tornare all'avatar predefinito di Aresta in qualsiasi momento, eliminando l'immagine caricata dai nostri server.
  - **Lingua Preferita:** La lingua scelta nell'applicazione viene salvata nel profilo affinché le comunicazioni relative all'account (come l'e-mail di conferma a eliminazione completata) vengano inviate nella tua lingua.
- **Pubblicazione e Backup dei Rapporti (EPUB / PDF):** Quando pubblichi o sincronizzi un rapporto tecnico, il pacchetto firmato e i relativi dati di verifica dell'integrità vengono archiviati sui nostri server cloud per la consultazione tecnica e la verifica pubblica di autenticità, mantenendo una copia di sicurezza crittografata continua a protezione da guasti tecnici.

---

## 3. Permessi del Dispositivo Richiesti

Per consentire l'audit tecnico delle vie, Fixalog richiede i seguenti permessi del sistema operativo:

### A. Fotocamera e Galleria Fotografica
- **Finalità:** Acquisizione di fotografie e video dettagliati delle protezioni fisse (fittoni, piastrine, soste, tipo di acciaio e stato di corrosione), oltre alla scelta facoltativa della foto profilo.
- **Utilizzo:** I contenuti multimediali dell'ispezione vengono salvati localmente nella sessione del rapporto e incorporati nei pacchetti tecnici firmati. La fotocamera non viene mai attivata in background senza una tua azione.

### B. Posizione Precisa (GPS)
- **Finalità:** Registrazione delle coordinate geografiche (latitudine, longitudine e altitudine approssimativa) nel momento esatto in cui viene documentata l'evidenza della protezione.
- **Utilizzo:** Garantisce che il rapporto tecnico attesti la posizione esatta dell'intervento in parete. Il GPS viene attivato esclusivamente durante la registrazione attiva delle evidenze.

---

## 4. Crittografia e Custodia della Chiave Privata

I rapporti tecnici generati da Fixalog utilizzano chiavi crittografiche locali per la firma digitale. La chiave privata rimane protetta esclusivamente nell'archivio sicuro del tuo telefono e non viene **mai** inviata ad alcun server esterno.

---

## 5. Dati Diagnostici e Monitoraggio degli Errori (Crashlytics e Sentry)

Per garantire la stabilità continua dell'applicazione, dell'elaborazione multimediale e della generazione dei rapporti tecnici (EPUB 3 e PDF), Fixalog raccoglie segnalazioni tecniche anonime di crash ed eccezioni non gestite tramite **Firebase Crashlytics** e **Sentry**.

- **Dati inclusi nella diagnostica:** Tracce dello stack degli errori (_stack traces_), sequenze contestuali di eventi tecnici (_breadcrumbs_), modello del dispositivo, versione del sistema operativo e versione dell'applicazione.
- **Coda Offline:** Se si verifica un errore in montagna in assenza di connettività, il rapporto tecnico viene trattenuto localmente e inviato al ripristino della connessione.
- **Protezione dei Dati Locali:** Nessuna foto di protezione in bozza, coordinata privata non pubblicata o chiave crittografica privata del manutentore viene inclusa nelle segnalazioni di errore inviate a Crashlytics o Sentry.

---

## 6. Servizi di Terze Parti

L'applicazione utilizza i seguenti fornitori di infrastruttura, autenticazione e diagnostica:

- [Apple](https://www.apple.com/legal/privacy/)
- [Cloudflare](https://www.cloudflare.com/privacypolicy/)
- [Google Drive](https://policies.google.com/privacy) (archiviazione di copie di sicurezza crittografate a protezione da guasti tecnici)
- [Google Play Services](https://policies.google.com/privacy)
- [Google Analytics for Firebase](https://firebase.google.com/policies/analytics)
- [Firebase Crashlytics](https://firebase.google.com/support/privacy)
- [Firebase Remote Config](https://firebase.google.com/support/privacy)
- [Firebase App Check](https://firebase.google.com/support/privacy)
- [Sentry](https://sentry.io/privacy/)
- [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)
- [Supabase](https://supabase.com/privacy)
- [Resend](https://resend.com/legal/privacy-policy) (invio occasionale di e-mail transazionali dell'account, come la conferma dell'eliminazione completata)

---

## 7. I Tuoi Diritti ed Eliminazione dei Dati (GDPR / LGPD)

In conformità con il GDPR e la LGPD, puoi in qualsiasi momento:
- Modificare il nome visualizzato, il club o l'associazione, la lingua preferita e la foto profilo (oppure tornare all'avatar predefinito rimuovendo la foto personalizzata dai nostri server) direttamente nell'applicazione;
- Disconnettere la tua sessione preservando i rapporti salvati localmente sul dispositivo;
- Richiedere l'eliminazione del tuo account condiviso dell'ecosistema Aresta tramite l'app **Aresta Climb** (o scrivendo a **contato@arestaclimb.com**), con un periodo di grazia reversibile di **7 giorni**: accedendo nuovamente a Fixalog durante tale periodo, l'accesso autenticato rimane sospeso su una schermata dedicata in cui puoi confermare l'annullamento dell'eliminazione o disconnetterti senza perdere i rapporti locali sul dispositivo. Trascorsi 7 giorni senza annullamento, il tuo account, il profilo, la lingua preferita e la foto profilo vengono rimossi definitivamente e viene inviata un'unica e-mail di conferma nella lingua scelta, senza conservare l'indirizzo dopo l'invio; eventuali copie di sicurezza crittografate precedenti di tali dati di account vengono eliminate automaticamente al termine del ciclo massimo di **30 giorni**;
- I rapporti tecnici pubblicati mantengono una copia di sicurezza crittografata continua e, qualora vengano rimossi dal servizio, vengono eliminati definitivamente dalle copie di sicurezza entro **30 giorni** — oppure rimossi immediatamente nei casi richiesti da obbligo di legge o moderazione grave;
- Eliminare le bozze locali di rapporti e revocare i permessi di Fotocamera e Posizione nelle impostazioni di Android o iOS.

---

## 8. Contatti e Decorrenza

Per domande o richieste relative a questa informativa, visita [arestaclimb.com](https://arestaclimb.com) o scrivi all'indirizzo e-mail ufficiale **contato@arestaclimb.com**.

Questa informativa entra in vigore a partire dal 28 dicembre 2026.
