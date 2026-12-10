# Projektbilder

`logo-alsike.jpg` är företagets bifogade logotyp. `hero-plattsattning.jpg` är en illustrativ bild av ett generiskt plattsättningsmoment för startsidan, inte ett kundprojekt eller en referensbild. `material-collage.jpg` är ett extra illustrativt kollage av material och verktyg och visas inte på startsidan.

Lägg endast in riktiga projektbilder som kunden har godkänt för publicering. Använd gärna optimerade JPG-bilder med beskrivande alt-text via projektets titel.

Föreslagna filnamn:

- `projects/project-01.jpg`
- `projects/project-02.jpg`
- `projects/project-03.jpg`

När riktiga projekt är bekräftade kan en post läggas in i `assets/js/site-data.js` med titel, ort, typ och en kort beskrivning. `image` är valfri. Utan bild visas en grafisk platshållare. Om en bild läggs till ska `imageAlt` beskriva vad bilden faktiskt visar. Aktivera galleriet genom att ändra `showProjects` till `true`.

Exempel utan bild:

```js
{ title: "Kakel i entré", location: "Knivsta", type: "Kakel", description: "Kort saklig beskrivning." }
```

Exempel med bild:

```js
{ image: "assets/images/projects/project-01.jpg", imageAlt: "Ljus kakelvägg med jämna fogar", title: "Kakel i entré", location: "Knivsta", type: "Kakel", description: "Kort saklig beskrivning." }
```
