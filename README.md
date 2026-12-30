# Dieta v2 · Proposta per la massa

[Apri il menu](https://kr0bi.github.io/dieta-v2/) · [Lista della spesa](https://kr0bi.github.io/dieta-v2/#spesa)

Menu indicativo da circa 2.800 kcal al giorno. Nella scheda **Massa · stima** la differenza è calcolata rispetto a un mantenimento ipotetico di 2.700 kcal. Un surplus effettivo dipende dal dispendio individuale. Verifica gli apporti con il nutrizionista prima di cambiare il [piano originale](https://kr0bi.github.io/dieta/).

La proposta privilegia cereali, legumi, frutta di stagione e fonti di grassi insaturi. I riferimenti generali sono le [indicazioni dell’OMS](https://www.who.int/news-room/fact-sheets/detail/healthy-diet) e gli [intervalli EFSA per i macronutrienti](https://www.efsa.europa.eu/en/press/news/nda100326). L’obiettivo di un margine contenuto è coerente con i risultati di [Helms et al.](https://pubmed.ncbi.nlm.nih.gov/37914977/) sull’aumento di peso in chi si allena con i pesi.

## Utilizzo

Sito statico in italiano, con una pagina Astro e un componente interattivo Preact. Il browser calcola giorno e pasto nel fuso `Europe/Rome`. **Oggi** riporta al pasto più vicino. Le due frecce accanto a ogni alimento aprono il confronto delle porzioni. Scegliendo un’alternativa cambiano i valori del pasto e la lista della spesa. Per annullare la scelta, riapri il confronto e scegli **Ripristina**.

Il menu di partenza è pubblico. Le scelte e le spunte restano sul browser in uso per la settimana in corso, da lunedì a domenica. Sono indipendenti dalla versione precedente.

Il tema segue le impostazioni del dispositivo finché non scegli giorno o notte con il pulsante in alto. La preferenza resta salvata nel browser anche quando cambia la settimana.

## Dati e calcoli

- `src/data/plan.ts` contiene le porzioni della proposta. Le kcal e i macronutrienti giornalieri sono la somma delle porzioni visualizzate, dopo le sostituzioni stagionali e manuali. Il calcolo precede l’arrotondamento per la visualizzazione.
- `src/data/foods.ts` contiene reparti, gruppi di alternative e valori per 100 g di parte edibile. Le stime derivano dal catalogo di partenza, dalle [tabelle CREA](https://www.alimentinutrizione.it/tabelle-nutrizionali) e da valori indicativi per prodotti confezionati. Un uovo equivale a 60 g, un cucchiaino di olio a 4 g. Gli yogurt sono espressi in grammi.
- `src/domain/week.ts` definisce gli orari indicativi, calcola le date della settimana e raggruppa la spesa per reparto. L’olio è un’aggiunta giornaliera senza un orario specifico.
- `src/domain/season.ts` usa il [calendario della Regione Friuli Venezia Giulia, tabella 12](https://www.regione.fvg.it/rafvg/export/sites/default/RAFVG/salute-sociale/promozione-salute-prevenzione/allegati/PubblicazioneRISTORAZIONEScolastica_170x240Br.pdf#page=36). Ogni giorno usa il proprio mese. I frutti assenti dal calendario, incluse le banane, vengono sostituiti anche nella spesa.
- `src/domain/nutrition.ts` confronta porzioni dello stesso gruppo. Ammette fino al 5% di scarto energetico e, per ciascun macro, il maggiore tra il 25% e una tolleranza assoluta di 3 g per proteine e carboidrati o 2,5 g per grassi. L’ordinamento considera tutti e quattro gli scarti. `choices.ts` applica le scelte alla base stagionale, evitando di accumulare arrotondamenti.

Le equivalenze sono indicative. Il piano richiede di concordare le sostituzioni con il nutrizionista.

## Sviluppo

Usa Node.js 26 e npm. Il server di sviluppo serve la pagina al percorso `/dieta-v2/`.

```sh
npm ci
npm run dev
```

Per controllare dati, tipi, build e navigazione sui browser supportati da Playwright, esegui questi comandi.

```sh
npm run check
npm test
npm run build
npx playwright install --with-deps chromium webkit
npm run e2e
```

## Pubblicazione

Il branch `main` contiene i sorgenti. Dopo averli salvati e inviati con Git, `npm run deploy` esegue i controlli, genera `dist/` e pubblica il risultato sul branch `gh-pages`. GitHub Pages serve la radice di quel branch. Il percorso `/dieta-v2/` è impostato in `astro.config.mjs`.

Per ripetere i test sul sito pubblicato, esegui `SITE_URL=https://kr0bi.github.io/dieta-v2/ npm run e2e`.
