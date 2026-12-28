# Privacybeleid van Aresta Climb Editor

**Laatst bijgewerkt:** 24 december 2026

> Deze vertaling wordt uitsluitend ter referentie verstrekt. De officiële en juridisch bindende versie is het origineel in Braziliaans Portugees (pt-BR).

**Aresta Climb Editor** is een open-source applicatie gericht op het maken,
bewerken en gezamenlijk bijdragen aan klimtopo's en geografische gegevens. Jouw
privacy en transparantie bij de verwerking van je gegevens hebben voor ons hoge
prioriteit.

Dit beleid beschrijft op een heldere manier hoe je gegevens worden verzameld,
gebruikt, opgeslagen en beschermd tijdens het gebruik van de Editor.

---

## 1. Verzamelde Informatie, Geünificeerd Openbaar Profiel en Doel

Aresta Climb Editor verzamelt uitsluitend de gegevens die strikt noodzakelijk
zijn om wachtwoordloze authenticatie van bijdragers mogelijk te maken, het
geünificeerde openbare profiel binnen het Aresta-ecosysteem te synchroniseren,
auteurschap toe te kennen en stilletjes technische foutrapporten (_crash
reporting_) te verzenden.

### a) Inloggen Zonder Wachtwoord en Geünificeerd Openbaar Profiel

Wanneer je inlogt op je account (via een tijdelijke cijfercode per e-mail of via
je **GitHub**-account) en topo-bijdragen indient, verwerkt het systeem de
volgende gegevens:

- **E-mailadres:** Gebruikt om zonder wachtwoord in te loggen en om jouw
  auteurschap vast te leggen bij bijdragen aan de openbare topo-repository.
- **Openbare Identificatie:** Een automatisch gegenereerde willekeurige code om
  je openbare bijdragen te identificeren zonder interne gegevens van je account
  prijs te geven.
- **Weergavenaam:** Een vrij door jou gekozen naam of bijnaam bij het voltooien
  of bewerken van je profiel, gedeeld tussen **Aresta Climb Editor**, de app
  **Aresta Climb** en **Fixalog** en zichtbaar voor andere gebruikers bij jouw
  bijdragen.
- **Club of Vereniging (optioneel):** Klimbond, toegangsvereniging of klimclub
  die je optioneel in je profiel vermeldt.
- **Profielfoto (optioneel):** Wanneer deze door jou wordt geüpload (of
  bevestigd vanuit je GitHub-account), wordt de afbeelding verkleind en
  geoptimaliseerd voor weergave bij je openbare bijdragen in het ecosysteem, met
  maatregelen om indexering door zoekmachines te voorkomen. Je kunt je foto op
  elk moment verwijderen en terugkeren naar de standaard Aresta-avatar, waarbij de
  geüploade afbeelding van onze servers wordt gewist.
- **Voorkeurstaal:** De taal die je in de apps van het ecosysteem kiest, wordt
  opgeslagen in je profiel zodat accountberichten (zoals de bevestigingsmail van
  voltooide accountverwijdering) in jouw taal worden verzonden.

**Doel van de verwerking:**

1. **Authenticatie en Geünificeerd Profiel:** Veilige toegang bieden tot de
   diensten voor indiening en voorvertoning op afstand met behoud van hetzelfde
   openbare profiel in het hele Aresta-ecosysteem.
2. **Toekenning van Auteurschap en Geschiedenis:** De juiste naamsvermelding
   toekennen voor wijzigingen in topo's die naar de openbare projectrepository
   worden gestuurd (onder de open licentie ODbL 1.0).
3. **Beveiliging en Toegangscontrole:** Waarborgen dat alleen jij je eigen
   openstaande voorstellen en profielgegevens kunt bijwerken.

### b) Sessie en Lokale Inloggegevens

- **Veilige Lokale Opslag:** Tijdelijke sessiegegevens worden versleuteld
  opgeslagen in de beveiligde kluis van je eigen besturingssysteem (Windows,
  macOS of Linux).
- De applicatie vraagt nooit om wachtwoorden en slaat geen wachtwoorden op.

---

## 2. Delen en Diensten van Derden

Aresta Climb **verkoopt, verhuurt en deelt** jouw persoonlijke gegevens **niet**
met derden voor advertentie- of commerciële doeleinden.

De enige communicatie die door de applicatie plaatsvindt, verloopt met strikt
noodzakelijke infrastructuurdiensten:

- **Cloudinfrastructuur en Bestandsdistributie:** Wij gebruiken
  cloudinfrastructuurdiensten om topo's te verspreiden, profielfoto's op te
  slaan en realtime voorvertoningen en het veilig indienen van bijdragen mogelijk
  te maken. Je kunt het privacybeleid van de gebruikte aanbieders raadplegen:
  [Cloudflare](https://www.cloudflare.com/privacypolicy/) en
  [Supabase](https://supabase.com/privacy).
- **GitHub:** Gebruikt voor het hosten van de openbare gegevensrepository en het
  vastleggen van communitybijdragen aan topo's. Raadpleeg de
  [Privacyverklaring van GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
- **Stabiliteitsbewaking:** Gebruikt voor het automatisch ontvangen en
  samenvoegen van rapporten over onverwerkte fouten en kritieke uitzonderingen.
  Raadpleeg het [Privacybeleid van Sentry](https://sentry.io/privacy/).
- **Transactionele Accountberichten:** Uitsluitend gebruikt voor het eenmalig
  verzenden van accountmails, zoals de bevestiging van de definitieve
  verwijdering. Raadpleeg het
  [Privacybeleid van Resend](https://resend.com/legal/privacy-policy).
- **Lokale Communicatie (Wi-Fi-netwerk):** De applicatie maakt rechtstreekse
  synchronisatie mogelijk met de mobiele app Aresta Climb binnen je eigen lokale
  privénetwerk, zonder verkeer via externe servers.

---

## 3. Stille Telemetrie, Foutdiagnostiek en Universele Opschoning

Om de voortdurende stabiliteit van Aresta Climb Editor te garanderen, beschikt
de applicatie over automatische fouttelemetrie geïntegreerd met Sentry:

1. **Automatische Foutrapporten (_Crash Reports_):** Wanneer er een onverwachte
   uitzondering of abnormale afsluiting van de applicatie optreedt, wordt een
   technisch diagnoserapport samengesteld en naar de ontwikkelaars verzonden.
2. **Universele Opschoning van Lokale Paden:** Alle rapporten doorlopen vóór
   verzending een strikt opschoningsfilter: elk absoluut bestandspad van het
   besturingssysteem dat persoonlijke mappen of gebruikersnamen bevat, wordt
   automatisch gemaskeerd en vervangen door generieke variabelen (zoals
   `%appdata%`, `%localappdata%`, `%userprofile%` of `%temp%`).
3. **Opdrachtenlogboek en Anonimisering van Media:** Alle foto's, kaarten en
   binaire bestanden die zijn opgenomen in de foutdiagnosegeschiedenis worden
   vooraf omgezet in effen afbeeldingen van dezelfde afmetingen, zonder de
   werkelijke visuele inhoud van de gebruiker, wat volledige bescherming van
   conceptfoto's garandeert.
4. **Geen Commerciële Tracking:** De Editor bevat **geen** advertentietrackers,
   stelt geen gedragsprofielen op en verzilvert geen enkele gebruikersinformatie.

---

## 4. Communicatie met Apparaten en Realtime Voorvertoning

De Editor biedt de mogelijkheid om de mobiele Aresta Climb-app op je telefoon te
koppelen voor interactieve voorvertoning en _Live Reload_ van topo's die je
bewerkt:

- **Lokaal Netwerk (Wi-Fi):** Rechtstreekse peer-to-peer communicatie tussen je
  computer en telefoon zonder tussenkomst van het internet.
- **Cloud (Relay `previa.arestaclimb.com`):**
  - Beschikbaar voor ingelogde gebruikers in Aresta Editor.
  - De topobestanden worden via tijdelijke _streaming_ in het geheugen direct
    tussen de computer en de gekoppelde telefoon doorgegeven, zonder blijvende
    opslag van inhoud op de cloudservers.
  - Technische sessielogs (gebruikersidentificatie, openbaar IP-adres van de
    verbinding, opgegeven lokaal IP-adres en begin-/eindtijden) worden
    uitsluitend bewaard in de database voor infrastructuurbeveiliging,
    diagnostiek en verkeersaudit en worden **na 90 dagen automatisch
    verwijderd**.

---

## 5. Bewaring, Profielbewerking en Gegevensverwijdering (LGPD)

- Je kunt op elk moment je weergavenaam, club of vereniging, voorkeurstaal en
  profielfoto aanpassen (inclusief terugkeren naar de standaard Aresta-avatar,
  waarmee je persoonlijke foto van onze servers wordt gewist), en ook je account
  afmelden om je lokale sessie onmiddellijk te wissen met behoud van je lokale
  bewerkingsbestanden op de computer.
- Je kunt de verwijdering van je gedeelde Aresta-account rechtstreeks aanvragen
  via de app **Aresta Climb** of per e-mail via **contato@arestaclimb.com**, met
  een omkeerbare bedenktijd van **7 dagen**: als je tijdens deze periode opnieuw
  inlogt in de Editor, wordt de ingelogde toegang tegengehouden op een speciaal
  scherm waarop je de annulering van de verwijdering kunt bevestigen of kunt
  uitloggen zonder je lokale bestanden op de computer te verliezen. Na 7 dagen
  zonder annulering verwijderen wij definitief je inloggegevens en
  profielgegevens (naam, club, voorkeurstaal en profielfoto) en sturen wij één
  bevestigingsmail in de gekozen taal, zonder het e-mailadres na verzending te
  bewaren.
- Uitsluitend openbare bijdragen die al op GitHub zijn vastgelegd blijven buiten
  de accountverwijdering — in het bijzonder Pull Requests van topo's die zijn
  opgenomen in het openbare archief van het project onder licentie **ODbL 1.0**,
  broncodebijdragen onder licentie **MPL 2.0** en **openbare feedback-issues**.

---

## 6. Open Source en Transparantie

Omdat dit een open-sourceproject is, kunnen de volledige werking van de
applicatie, de netwerklogica en de authenticatieprotocollen openbaar worden
gecontroleerd in de officiële projectrepository op GitHub.

---

## 7. Contact

Als je vragen hebt over dit Privacybeleid of jouw rechten onder de LGPD wilt
uitoefenen, neem dan contact met ons op via **contato@arestaclimb.com**.
