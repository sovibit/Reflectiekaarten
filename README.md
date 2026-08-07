# Sovib Reflectiekaarten — app

Eenvoudige, statische web-app (geen build-stap, geen server nodig) om de
Sovib-reflectiekaarten te gebruiken als gesprekstool. Werkt direct in de
browser, ook offline na de eerste keer laden.

## Structuur

```
index.html        de app (3 schermen: doelgroepen → categorieën → kaarten)
style.css         opmaak in de Sovib-huisstijl
app.js            alle logica: navigatie, swipe, loop, random-knop
data/cards.json   alle kaarten (tekst + categorie + volgnummer)
assets/logo-bol.png
```

## Kaarten aanpassen of aanvullen

Alles staat in `data/cards.json`. Eén kaart ziet er zo uit:

```json
{
  "deck": "VVT",
  "num": 12,
  "category": "MONITOREN",
  "question": "Ik weet welke expertise collega's hebben.",
  "sub": "Bespreek een voorbeeld."
}
```

- **Kaart toevoegen**: nieuw object toevoegen aan de lijst met een uniek
  `num` binnen die combinatie van `deck` + `category`.
- **Kaart aanpassen/vervangen**: `question` en/of `sub` wijzigen.
- **Nieuwe categorie**: gewoon een nieuwe `category`-waarde gebruiken; die
  verschijnt automatisch in het categorie-scherm. Ken je er graag een eigen
  kleur aan toe? Voeg de naam toe aan `CAT_COLOR` (en evt.
  `DECK_ORDER_HINT`) boven in `app.js`.
- **Nieuwe doelgroep/deck**: gewoon een nieuwe `deck`-waarde gebruiken; die
  verschijnt automatisch op het startscherm.

Er is geen build-stap: na het opslaan van `cards.json` direct de pagina
verversen om het resultaat te zien.

## Lokaal bekijken

Browsers blokkeren `fetch()` op bestanden die rechtstreeks vanaf schijf
worden geopend (`file://...`), dus start een simpel lokaal servertje in deze
map en open die URL:

```bash
# met Python (meestal al aanwezig):
python3 -m http.server 8000

# of met Node:
npx serve .
```

Ga dan naar `http://localhost:8000`.

## Hosten via GitHub Pages

1. Maak een nieuwe repository op GitHub (bijv. `reflectiekaarten`).
2. Zet deze map in die repository en push:
   ```bash
   cd reflectiekaarten-app
   git init
   git add .
   git commit -m "Eerste versie reflectiekaarten-app"
   git branch -M main
   git remote add origin https://github.com/<jouw-gebruikersnaam>/<repo-naam>.git
   git push -u origin main
   ```
3. Ga in de repository naar **Settings → Pages**.
4. Kies bij **Source**: `Deploy from a branch`, branch `main`, map `/ (root)`.
5. Na een minuut is de app live op:
   `https://<jouw-gebruikersnaam>.github.io/<repo-naam>/`

Omdat het een volledig statische site is (geen backend, geen database),
werkt GitHub Pages hier zonder extra configuratie.

### Met Claude Code

Je kunt Claude Code in VS Code ook vragen om stap 2 t/m 4 voor je uit te
voeren (git init/commit/push, en eventueel Pages inschakelen via de GitHub
CLI `gh`, als die geïnstalleerd en ingelogd is). Geef het gewoon de map en
vraag om "deze app naar een nieuwe GitHub-repo te pushen en GitHub Pages
in te schakelen".

## Bediening

- **Swipe naar links** (of pijltje-links slepen) → volgende kaart.
- **Swipe naar rechts** → vorige kaart.
- Na de laatste kaart begint de rotatie automatisch weer bij de eerste
  (en omgekeerd) — geen tussenschermen of meldingen.
- **Shuffle-knop**: springt naar een willekeurige andere kaart binnen dezelfde
  categorie.
- **←-knop**: terug naar het vorige scherm (categorieën → doelgroepen).
