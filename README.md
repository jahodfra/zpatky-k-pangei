# Zpátky k Pangei

Výuková simulace deskové tektoniky. Na glóbu posouváš kontinenty ze současné polohy zpět v čase, až před 200 miliony let složíš Pangeu. Když například odtáhneš Indii od Asie, zmizí Himálaj.

**Spustit: https://jahodfra.github.io/zpatky-k-pangei/**

Stránka funguje i bez serveru: stačí stáhnout repozitář a otevřít `index.html`.

## Soubory

- `page.html`: obsah a styl stránky, `build.sh` z něj sestaví `index.html`
- `app.js`: simulace, zadání kroků a texty
- `data.js`: obrysy, rotace a hranice desek
- `tools/`: skripty, kterými vznikl `data.js`

## Zdroje a přesnost

Pohyby desek a obrysy vycházejí z modelu [Merdith et al. 2021](https://zenodo.org/records/12525525) (GPlates / EarthByte, CC BY 4.0). Data jsou zjednodušená a upravená: tibetské bloky drží u Eurasie a úlomky kolem Rudého moře jsou přiřazené k Africe nebo Arábii. Výšky pohoří a rozmístění zkamenělin jsou orientační.

`d3.js` obsahuje knihovny d3-array a d3-geo (Mike Bostock, licence ISC).
