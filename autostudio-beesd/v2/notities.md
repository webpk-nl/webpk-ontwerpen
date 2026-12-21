# Auto Studio Beesd — notities voor de bouwer

## Pagina's
- Home (`index.html`) en de detailpagina van de Audi A6 Avant 55 TFSI e (`audi-a6-avant.html`, voorlopig goedgekeurd op 21-12-2026). De A6 staat op plek 1 bij Net binnen in Beesd en linkt naar die detailpagina; de andere auto's linken nog nergens heen.
- Collectie, Diensten, Over ons, Zoekopdracht en Contact volgen. Links daarnaartoe staan nog op `#`.

## Gekozen varianten
- Eén accentkleur, `#796B86` (prijzen, sterren, hover van tekstlinks). Geen tweede accentkleur.
- Header: logo in het midden, links WhatsApp en bellen, rechts "Collectie" en een hamburger. Het menu is schermvullend glas, zonder foto.
- Over ons: parallax op de achtergrondfoto. Scroll-effecten: "Modern".
- Mobiel breekpunt: 760px. Onder 760px verdwijnen de USP-balk en de desktop-pijlen, en verschijnt onderaan een vaste actiebalk (Bekijk collectie, bellen, WhatsApp). Die schuift pas omhoog als je voorbij "Net binnen in Beesd" bent gescrold.

## Versie 2 (20-12-2026)
- Auto-kaart: badge Marge / Incl. btw als glazen label op de foto; titel en prijs naast elkaar; bouwjaar, kilometers en brandstof als drie kolommen.
- Nieuw blok "Onze autostudio" na Over ons. De foto steekt 392px omhoog over de grens tussen zwart en wit: dit is het herkenbare beeldmiddel van Beesd en komt terug op andere pagina's. De tekst links blijft sticky (top 140px) terwijl de foto langs scrolt. Op mobiel geen overlap en geen sticky.
- Reviews: groot cijfer 5,0 met sterren links, één quote rechts met pijlen. De kop "Wat klanten zeggen" is alleen voor schermlezers.

## Beweging
- Hero: video zoomt in 1,8 s van 108% naar 100%, kop komt in 0,9 s omhoog.
- Header is vast; transparant op de hero, wit met donkere inhoud na 60px scrollen. Op mobiel schuift hij weg bij omlaag scrollen en komt terug bij omhoog.
- Bij scrollen: koppen onthullen met een masker (clip-path) van onder naar boven, foto's met een inset-masker, tekst komt scherp in beeld (blur 8px naar 0). Eenmalig per element.
- Over ons: foto beweegt mee (translateY ±8%), tekst komt in beeld met opacity en 40px omhoog.
- CTA-foto: lichte parallax binnen het kader.
- Auto-kaarten: foto zoomt 3% en er gaat een lichtglans overheen bij hover.
- Alles staat uit bij `prefers-reduced-motion`; de video pauzeert dan.

## Inhoud
- Auto's (titels, uitvoeringen, prijzen, km, foto's) komen van het huidige aanbod van de dealer. Op de echte site komt dit uit de voorraadkoppeling.
- Reviews zijn echte Google-reviews (17-12-2026, 5,0 uit 77), letterlijk overgenomen. Op de echte site uit een Google-koppeling.
- Adres, telefoon en WhatsApp zijn echt. Nog open: e-mailadres (de e-mailknop wijst naar `#`), openingstijden, eigen foto's en video, social-links.

## Detailpagina (21-12-2026)
- Alle foto's op de pagina (hoofdfoto, velgdetail en de vier collagefoto's) openen één lightbox met 15 foto's, bij de foto waarop je klikt. Bladeren met de pijlknoppen, de thumbnails of de pijltjestoetsen; Escape sluit.
- Tabs Uitrusting, Afleverpakketten en Specificaties. "Meer opties" klapt de overige optiegroepen uit.
- Proefrit aanvragen opent WhatsApp met een vooraf ingevuld bericht over deze auto.
- Mobiele actiebalk verschijnt zodra de hoofdfoto voorbij is.
- Specs, opties, pakketten en beschrijving komen uit de advertentie op autostudiobeesd.nl. Op de echte site uit de voorraadkoppeling.

## Accentkleur-kiezer (alleen preview)
- Rechts in het midden staat een ronde knop met een vrije kleurkiezer (vlak, tintbalk en hexcode). Die verandert `--accent` live op Home en de detailpagina en onthoudt de keuze in de browser. Hoort niet bij het ontwerp: niet nabouwen. De accentkleur staat in de CSS als `var(--accent)`, standaard `#796B86`.
