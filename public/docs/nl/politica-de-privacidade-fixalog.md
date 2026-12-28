# Privacybeleid - Fixalog

> **Juridische Kennisgeving:** Deze vertaling wordt uitsluitend ter referentie verstrekt. De officiële en juridisch bindende versie is het origineel in Braziliaans Portugees (pt-BR).

De app **Fixalog** is ontwikkeld door het Aresta Climb-ecosysteem als een technisch hulpmiddel gericht op veiligheid, documentatie en auditing van vaste zekeringen op klimroutes.

Dit beleid beschrijft helder en transparant welke toestemmingen worden gebruikt, hoe jouw lokale gegevens en gedeelde openbare profiel worden verwerkt en hoe je informatie wordt beschermd.

---

## 1. Principe van Lokale Opslag en Gegevenssoevereiniteit (Offline-First)

Fixalog is ontworpen om primair **offline** te werken:
- Inspectieconcepten, in het veld gemaakte media en je privé-ondertekeningssleutel blijven lokaal op je apparaat opgeslagen (inclusief de beveiligde opslag van het besturingssysteem).
- Foto's, video's of geografische coördinaten van conceptinspecties worden nooit verzonden zonder jouw expliciete opdracht om een rapport te synchroniseren, te publiceren of te exporteren.

---

## 2. Wachtwoordloos Account, Gedeeld Aresta-Profiel en Cloudrapporten

Om technische rapporten digitaal met identiteitsbevestiging te ondertekenen en rapporten te synchroniseren op `fixalog.app`:

- **Wachtwoordloos Inloggen met Cryptografische Koppeling:** Inloggen verloopt uitsluitend via **Google** of **Apple** (zonder wachtwoorden), waarbij de op je apparaat gegenereerde digitale handtekening wordt gekoppeld aan je geverifieerde identiteit om de echtheid van rapporten te waarborgen.
- **Gedeeld Openbaar Profiel:** Je profiel wordt gedeeld tussen **Fixalog**, **Aresta Climb** en **Aresta Climb Editor** en bevat alleen de gegevens die jij bevestigt bij het aanmaken of bewerken van je account:
  - **Openbare Identificatiecode:** Willekeurig en automatisch gegenereerde code om je openbare bijdragen te herkennen zonder interne accountgegevens prijs te geven.
  - **Weergavenaam:** Naam of bijnaam die wordt getoond op je ondertekende technische rapporten en in andere hulpmiddelen van het Aresta-ecosysteem (zichtbaar voor andere gebruikers).
  - **Club of Vereniging (optioneel):** Klimbond, vereniging of club die je optioneel opgeeft.
  - **Profielfoto (optioneel):** Wanneer geüpload (of bevestigd vanuit je Google- of Apple-account) wordt de afbeelding geschaald en geoptimaliseerd voor weergave in het ecosysteem, met maatregelen om indexering door zoekmachines te voorkomen. Je kunt je foto op elk moment verwijderen en terugkeren naar de standaard Aresta-avatar, waarbij de geüploade afbeelding van onze servers wordt gewist.
  - **Voorkeurstaal:** De taal die je in de app kiest, wordt opgeslagen in je profiel zodat accountberichten (zoals de bevestigingsmail na voltooide accountverwijdering) in jouw taal worden verzonden.
- **Publicatie en Back-up van Rapporten (EPUB / PDF):** Wanneer je een technisch rapport publiceert of synchroniseert, worden het ondertekende pakket en de bijbehorende integriteitsgegevens opgeslagen op onze cloudservers voor technische raadpleging en openbare echtheidscontrole, met een continue versleutelde back-up ter bescherming tegen technische storingen.

---

## 3. Gevraagde Apparaattoestemmingen

Om technische route-audits mogelijk te maken, vraagt Fixalog de volgende toestemmingen van het besturingssysteem:

### A. Camera en Fotobibliotheek
- **Doel:** Vastleggen van gedetailleerde foto's en video's van vaste zekeringen (boorhaken, plaatjes, standplaatsen, staalsoort en corrosieslijtage), evenals het optioneel kiezen van je profielfoto.
- **Gebruik:** Inspectiemedia worden lokaal opgeslagen in de rapportsessie en ingebed in ondertekende technische pakketten. De camera wordt nooit op de achtergrond gebruikt zonder jouw actie.

### B. Nauwkeurige Locatie (GPS)
- **Doel:** Vastleggen van geografische coördinaten (breedtegraad, lengtegraad en geschatte hoogte) op het exacte moment waarop ankerbewijs wordt geregistreerd.
- **Gebruik:** Waarborgt dat het technische rapport de exacte locatie van de ingreep op de wand aantoont. GPS wordt alleen geactiveerd tijdens het actief vastleggen van bewijsmateriaal.

---

## 4. Cryptografie en Beheer van de Privésleutel

Door Fixalog gegenereerde technische rapporten gebruiken lokale cryptografische sleutels voor digitale ondertekening. De privésleutel blijft uitsluitend beschermd in de beveiligde opslag van je telefoon en wordt **nooit** naar een externe server verzonden.

---

## 5. Diagnostische Gegevens en Foutbewaking (Crashlytics en Sentry)

Om de continue stabiliteit van de app, de mediaverwerking en het samenstellen van technische rapporten (EPUB 3 en PDF) te waarborgen, verzamelt Fixalog anonieme technische crashrapporten en onverwerkte foutmeldingen via **Firebase Crashlytics** en **Sentry**.

- **Opgenomen diagnostische gegevens:** Foutmeldingssporen (_stack traces_), contextuele sporen van technische gebeurtenissen (_breadcrumbs_), apparaatmodel, versie van het besturingssysteem en app-versie.
- **Offline Wachtrij:** Als er in de bergen een fout optreedt zonder verbinding, wordt het technische rapport lokaal bewaard en verzonden zodra de verbinding is hersteld.
- **Bescherming van Lokale Gegevens:** Er worden nooit foto's van conceptinspecties, niet-gepubliceerde privécoördinaten of privésleutels van de beheerder opgenomen in foutrapporten die naar Crashlytics of Sentry worden verzonden.

---

## 6. Diensten van Derden

De app maakt gebruik van de volgende aanbieders voor infrastructuur, authenticatie en diagnostiek:

- [Apple](https://www.apple.com/legal/privacy/)
- [Cloudflare](https://www.cloudflare.com/privacypolicy/)
- [Google Drive](https://policies.google.com/privacy) (opslag van versleutelde back-ups ter bescherming tegen technische storingen)
- [Google Play Services](https://policies.google.com/privacy)
- [Google Analytics for Firebase](https://firebase.google.com/policies/analytics)
- [Firebase Crashlytics](https://firebase.google.com/support/privacy)
- [Firebase Remote Config](https://firebase.google.com/support/privacy)
- [Firebase App Check](https://firebase.google.com/support/privacy)
- [Sentry](https://sentry.io/privacy/)
- [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)
- [Supabase](https://supabase.com/privacy)
- [Resend](https://resend.com/legal/privacy-policy) (eenmalige transactionele account-e-mails, zoals de bevestiging van voltooide verwijdering)

---

## 7. Jouw Rechten en Gegevensverwijdering (AVG / LGPD)

In overeenstemming met de AVG en de LGPD kun je op elk moment:
- Je weergavenaam, club of vereniging, voorkeurstaal en profielfoto rechtstreeks in de app bewerken (of terugkeren naar de standaardavatar en je aangepaste foto van onze servers verwijderen);
- Uitloggen met behoud van de lokaal op je apparaat opgeslagen rapporten;
- Verwijdering van je gedeelde Aresta-ecosysteemaccount aanvragen via de app **Aresta Climb** (of via **contato@arestaclimb.com**), met een omkeerbare bedenktijd van **7 dagen**: als je binnen deze periode opnieuw inlogt bij Fixalog, blijft de geverifieerde toegang op een speciaal scherm vastgehouden waarop je de verwijdering kunt annuleren of kunt uitloggen zonder lokale rapporten op je apparaat te verliezen. Na 7 dagen zonder annulering worden je toegangsaccount, profiel, voorkeurstaal en profielfoto definitief verwijderd en wordt een eenmalige bevestigingsmail in de gekozen taal verzonden zonder het e-mailadres daarna te bewaren; eventuele eerdere versleutelde back-ups van deze accountgegevens worden automatisch gewist aan het einde van de maximale cyclus van **30 dagen**;
- Gepubliceerde technische rapporten behouden een continue versleutelde back-up en worden, indien ze uit de dienst worden verwijderd, binnen uiterlijk **30 dagen** definitief uit de back-ups gewist — of onmiddellijk verwijderd bij een wettelijke verplichting of ernstige moderatie;
- Lokale conceptrapporten verwijderen en camera- en locatietoestemmingen intrekken via de instellingen van Android of iOS.

---

## 8. Contact en Inwerkingtreding

Voor vragen of verzoeken over dit beleid kun je [arestaclimb.com](https://arestaclimb.com) bezoeken of contact opnemen via het officiële e-mailadres **contato@arestaclimb.com**.

Dit beleid treedt in werking op 28 december 2026.
