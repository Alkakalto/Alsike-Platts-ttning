# Alsike Plattsättning

Statisk webbplats med en PHP-baserad kontaktfunktion för webbhotellet. HTML/CSS/JavaScript fungerar som GitHub Pages-preview. PHP körs först på ett webbhotell med PHP-stöd.

## 1. Testa lokalt som statisk preview

Öppna `index.html` direkt i webbläsaren eller kör en valfri lokal statisk filserver från repots rot. Kontaktformuläret validerar fälten och öppnar ett förifyllt e-postutkast. Det skickar inte formuläret till en server i statisk preview.

## 2. GitHub Pages som förhandsvisning

Publicera webbplatsens statiska filer via projektets GitHub Pages-inställningar när ägaren själv väljer att göra det. HTML, CSS och JavaScript visas där. GitHub Pages kör inte PHP; kontaktformuläret visar därför e-postutkastsläget. PHP-filerna ligger kvar i repot för senare uppladdning. Inga ändringar av Pages-inställningar eller publicering görs här.

## 3. Redigera innehåll och kontaktuppgifter

Redigera kontaktuppgifter, BKR-länk, endpoint-adresser, `showProjects` och projektlistan i `assets/js/site-data.js`. Sidornas rubriker och längre texter redigeras direkt i respektive HTML-fil.

## 4. Uppgifter att stämma av med kunden

- Bekräfta kontaktuppgifter och att telefon/e-post ska visas som angivet.
- Be om tre till fem riktiga projektbilder, exempel på filnamn: `project-01.jpg`, `project-02.jpg`, `project-03.jpg`.
- Bekräfta skriftligt att bilderna får publiceras och be om titel, ort, typ av arbete och en kort beskrivning för varje bild.
- Om inga bilder finns: be om en titel, ort, typ av arbete och kort beskrivning per projekt. Korten fungerar även utan bild.
- Kontrollera att bilder inte visar personer eller privata detaljer utan godkännande.
- Bekräfta webbplatsens produktionsdomän innan sitemap eller domänberoende metadata skapas.
- Be webbhotellet/kunden om avsändaradress som är tillåten på domänen och bekräfta att PHP `mail()` fungerar.

Bildinstruktioner finns även i `assets/images/README.md`. Företagslogotypen visas i sidhuvudet. Startsidan använder en illustrativ bild av ett generiskt plattsättningsmoment, inte ett kundprojekt.

## 5. Aktivera projektgalleriet

Fyll i poster i `projects` i `assets/js/site-data.js` och ändra därefter `showProjects` från `false` till `true`. En projektpost kan innehålla titel, ort, arbetstyp och beskrivning även om bild saknas; då visas en grafisk platshållare. Om en godkänd bild finns lägger du den under `assets/images/projects/` och anger både `image` och en beskrivande `imageAlt`. Galleri-bilder får `loading="lazy"` automatiskt. Se `assets/images/README.md` för exempel.

## 6. Testa PHP lokalt

Installera PHP och skapa en lokal, ej committad `api/config.php` genom att kopiera `api/config.example.php` och fylla i lokala testvärden. Från repots rot kör `php -S 127.0.0.1:8000`. Besök `http://127.0.0.1:8000/kontakt.html`. På localhost kontrollerar sidan om PHP-endpointen finns: med PHP används serverformuläret, utan PHP används e-postutkastsläget. PHP:s inbyggda server skickar inte nödvändigtvis e-post; ett verkligt e-posttest behöver en miljö med fungerande `mail()`.

## 7. Ladda upp till Miss Hosting

När innehållet är bekräftat laddas webbplatsens filer upp till rätt webbplatskatalog, vanligtvis `public_html`. Ta med HTML-filer, `assets/` och `api/`. Ladda upp PHP-filerna endast till ett webbhotell med PHP-stöd. GitHub Pages-konfiguration eller DNS ändras inte som del av uppladdningen.

## 8. Skapa `api/config.php` på webbhotellet

Kopiera `api/config.example.php` till `api/config.php` på webbhotellet och ange mottagaradress (`to_email`), godkänd avsändaradress på domänen (`from_email`), avsändarnamn (`from_name`) och produktionsadress (`site_url`). Lägg inte riktiga värden i repot. `.gitignore` utesluter `api/config.php`, och `.htaccess` blockerar direktåtkomst till konfigurationsfiler.

## 9. Testa formuläret efter driftsättning

Skicka ett test med en riktig e-postadress och kontrollera att meddelandet kommer fram, att Reply-To går till testadressen och att fel visas om e-postleveransen inte fungerar. Kontrollera även att sidan använder HTTPS och att PHP-sessioner fungerar.

## 10. Domän och e-post

**Varning:** ändra inte DNS eller namnservrar utan att säkerställa att domänens e-postposter fortsätter fungera. Bekräfta MX- och relevanta SPF/DKIM-poster med den som ansvarar för e-posten innan en DNS-ändring.
