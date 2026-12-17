const fs = require("fs");
const { execFileSync } = require("child_process");

const catalog = JSON.parse(fs.readFileSync("recipes.json", "utf8"));
const pdfPath = "/Users/GTJ/Downloads/Recepten Go & Jeroen.pdf";
const script = "/tmp/recipe-pages.py";

fs.writeFileSync(script, `from pypdf import PdfReader
import json, sys
reader = PdfReader(sys.argv[1])
pages = [(i + 1, page.extract_text() or "") for i, page in enumerate(reader.pages)]
print(json.dumps(pages))
`);

const pages = JSON.parse(execFileSync("python3", [script, pdfPath], {
  encoding: "utf8",
  maxBuffer: 20 * 1024 * 1024
}));
const pageMap = new Map(pages);

function clean(text) {
  return text
    .replace(/Terug\s+naar\s+Inhoudsopgave/gi, " ")
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function ingredientRows(text) {
  const ingredientIndex = text.search(/Ingredi[eë]nten/i);
  const preparationIndex = text.search(/Bereid(?:ing|en)\b|Boemboe\b/i);
  if (ingredientIndex < 0) return [];

  let segment = text.slice(ingredientIndex);
  if (preparationIndex >= 0 && preparationIndex > ingredientIndex) {
    segment = text.slice(ingredientIndex, preparationIndex);
  }

  segment = clean(segment)
    .replace(/^Ingredi[eë]nten\s*/i, "")
    .replace(/\bIngredi[eë]nten\b/gi, "");

  const quantityStart = /(?<!\w)(?:(?:\d+(?:[,.]\d+)?(?:\/\d+)?(?:-\d+)?)\s*(?:(?:gr|gram|g|ml|dl|dcl|l|tl|el|theelepel|theelepels|eetlepel|eetlepels|ui|uien|st\.?|stuk(?:ken)?|eieren?|tientje|teentjes?|tenen|tak(?:ken)?|bla(?:ad)?jes|blikken?|pakken?|zakken?|eetlepels?)\b)?|(?:halve|hal|handje|snufje|snuf|zakje|pakje|potje|beetje|kroepoek|bottle|rol)\b)/gi;

  const starts = [];
  let match;
  while ((match = quantityStart.exec(segment)) !== null) starts.push(match.index);

  const rows = [];
  for (let i = 0; i < starts.length; i++) {
    let row = segment.slice(starts[i], starts[i + 1] || segment.length).trim();
    row = row.replace(/^[-–]\s*/, "").replace(/\s{2,}/g, " ").replace(/[;]+$/, "").trim();
    if (row.length > 2 && row.length < 220) rows.push(row);
  }

  if (rows.length === 0) {
    const fallbackPrep = text.search(/Bereid(?:ing|en)\b|Boemboe\b|Marineren\b|Braden\b|Kippedijen\b/i);
    const fallbackSegment = fallbackPrep > 0 ? text.slice(0, fallbackPrep) : text;
    const fallbackStarts = [];
    quantityStart.lastIndex = 0;
    let fallbackMatch;
    while ((fallbackMatch = quantityStart.exec(fallbackSegment)) !== null) {
      fallbackStarts.push(fallbackMatch.index);
    }
    for (let i = 0; i < fallbackStarts.length; i++) {
      let row = fallbackSegment.slice(fallbackStarts[i], fallbackStarts[i + 1] || fallbackSegment.length).trim();
      row = row.replace(/^[-–]\s*/, "").replace(/\s{2,}/g, " ").replace(/[;]+$/, "").trim();
      if (row.length > 2 && row.length < 220) rows.push(row);
    }
  }

  return [...new Set(rows)];
}

function numberedSteps(text) {
  const preparationIndex = text.search(/Bereid(?:ing|en)\b|Kippedijen\b|Boemboe\b|Marineren\b|Braden\b/i);
  let segment = clean(preparationIndex >= 0 ? text.slice(preparationIndex) : text)
    .replace(/^Bereid(?:ing|en)\b(?:\s+(?:de|het|een|zoetzure|kip|rijst|saus))?/i, "")
    .replace(/^[^A-Za-zÀ-ÿ]+/, "");

  const marker = /(?:^|\s)(\d+)\s*(?:[-–]|[.])\s+/g;
  const positions = [];
  let match;
  while ((match = marker.exec(segment)) !== null) positions.push({ index: match.index, number: match[1] });

  if (positions.length >= 2) {
    const steps = [];
    for (let i = 0; i < positions.length; i++) {
      let step = segment.slice(
        positions[i].index,
        positions[i + 1]?.index || segment.length
      ).replace(/^\s*\d+\s*[-–.]?\s*/, "").trim();
      if (step.length > 3) steps.push(step);
    }
    return steps;
  }

  return segment
    .split(/(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ])/)
    .map(step => step.replace(/^[^A-Za-zÀ-ÿ]+/, "").replace(/\s+/g, " ").trim())
    .filter(step => step.length > 12 && !/^\d+[,.]?$/.test(step))
    .slice(0, 12);
}

for (const recipe of catalog.recipes) {
  if (!recipe.pdfPage) continue;

  let text = pageMap.get(recipe.pdfPage) || "";
  if ([9, 61].includes(recipe.pdfPage)) {
    text += " " + (pageMap.get(recipe.pdfPage + 1) || "");
  }

  recipe.ingredients = ingredientRows(clean(text));
  recipe.steps = numberedSteps(clean(text));
  recipe.details = undefined;
  recipe.pdfPage = recipe.pdfPage;
}

const manualIngredients = {
  "Hazenrug met cranberry-roomsaus": [
    "4 hazenrugfilets",
    "Peper en zout",
    "Koek-/speculaaskruiden",
    "75 g boter of margarine",
    "1/2 dl bouillon (van tablet)",
    "1/2 potje cranberrycompote",
    "1 bekertje crème fraîche"
  ],
  "Sajoer Boontjes": [
    "1 ui",
    "Stukje gember",
    "1 teen knoflook",
    "2 eetlepels ketjap",
    "1 theelepel Laos",
    "400 gram sperziebonen",
    "1 theelepel sambal",
    "1 theelepel suiker",
    "1/2 bouillonblok",
    "200 ml kokosmelk"
  ],
  "Saté Ayam": [
    "700 gram kipdijfilet",
    "1 ui",
    "2 tenen knoflook",
    "1 theelepel ketoembar",
    "1 theelepel djahé",
    "1 theelepel laospoeder",
    "1 theelepel djintan",
    "1 theelepel gula djawa",
    "2 theelepels sambal oelek",
    "4 eetlepels ketjap manis",
    "Sap van 1/2 citroen"
  ],
  "Zoete Champignons": [
    "1 kg champignons",
    "1 ui",
    "2 tenen knoflook",
    "1 eetlepel sambal oelek",
    "5 g trassi",
    "2 stukken laoswortel",
    "2 Indonesische laurierbladeren",
    "15 g Javaanse suiker",
    "50 ml ketjap asin",
    "100 g suiker",
    "100 ml warm water"
  ],
  "Zoetzuur": [
    "1 ui",
    "1 komkommer",
    "250 ml water",
    "250 ml azijn",
    "6 eetlepels suiker",
    "2 steranijs"
  ],
  "Shoarma Kip": [
    "4 kipfilets",
    "Shoarma kruiden",
    "500 gram yoghurt",
    "Mayonaise",
    "Dille",
    "Peterselie",
    "Citroen",
    "Knoflook"
  ],
  "Oignons Monegasqueplus": [
    "1 potje 125 gram rozijnen",
    "1 potje uitjes",
    "3/4 flesje hete tomatenketchup",
    "2 laurierblaadjes",
    "3 kruidnagels",
    "1 glas sherry",
    "2 eetlepels suiker",
    "2 eetlepels azijn"
  ]
};

for (const recipe of catalog.recipes) {
  if (manualIngredients[recipe.title]) {
    recipe.ingredients = manualIngredients[recipe.title];
  }
  if (recipe.title === "Hazenrug met cranberry-roomsaus") {
    recipe.steps = [
      "Wrijf de hazenrugfilets in met peper, zout en koekkruiden.",
      "Verwarm de boter in een pan en bak de filets rondom bruin, ongeveer 8–9 minuten.",
      "Neem de filets uit de pan en leg ze op een verwarmde schaal (of in een oven op 50 °C).",
      "Voeg de bouillon en cranberrycompote aan de bakboter toe en breng al roerend aan de kook.",
      "Voeg de crème fraîche toe, breng opnieuw aan de kook en laat 2 minuten koken. Breng de saus op smaak met peper en zout. Voeg eventueel een scheut rode wijn toe."
    ];
  }
  if (recipe.title === "Sajoer Boontjes") {
    recipe.steps = [
      "Kook de sperziebonen ongeveer 10 minuten gaar en giet ze daarna af.",
      "Hak de ui en knoflook fijn. Fruit ze met een beetje zonnebloemolie.",
      "Voeg de ketjap, Laos, sambal en suiker toe. Meng alles goed.",
      "Voeg de kokosmelk toe en laat de saus zachtjes koken.",
      "Voeg de sperziebonen toe en laat ze nog ongeveer 5 minuten meekoken."
    ];
  }
  if (recipe.title === "Shoarma Kip") {
    recipe.pdfPage = 26;
    const shoarmaText = pageMap.get(26) || "";
    recipe.steps = numberedSteps(clean(shoarmaText));
  }
  if (recipe.title === "Gazpacho Snelle Variant") {
    recipe.ingredients = [
      "75 ml olijfolie",
      "2 tenen knoflook",
      "500 g tomaten (van goede kwaliteit)",
      "3 eetlepels rodewijnazijn",
      "1 rode ui",
      "1 komkommer",
      "Peper en zout",
      "1 sneetje brood",
      "1 geroosterde paprika (uit pot)",
      "1/2 rode peper (naar smaak)",
      "Croutons",
      "Verse basilicum voor garnering"
    ];
    recipe.steps = [
      "Snijd de tomaten en rode ui in grove stukken en doe ze in een blender.",
      "Bewaar een kwart van de komkommer. Snijd de rest in stukken en voeg toe aan de blender.",
      "Voeg olijfolie, knoflook, rodewijnazijn en rode peper toe.",
      "Voeg de geroosterde paprika en het brood toe en mix opnieuw goed door.",
      "Breng de gazpacho op smaak met peper en zout.",
      "Is de gazpacho te dik? Voeg water toe. Is hij te dun? Voeg brood toe.",
      "Schenk de gazpacho in glaasjes en zet minimaal 1 uur in de koelkast.",
      "Snijd de overgebleven komkommer in kleine blokjes. Garneer de glaasjes met komkommer, croutons en basilicum."
    ];
  }
  if (recipe.title === "Gazpacho watermeloen & tomaat") {
    recipe.ingredients = [
      "2 trostomaten",
      "1/2 komkommer",
      "1 kg watermeloen",
      "1 limoen",
      "15 g verse basilicum",
      "2 eetlepels extra vierge olijfolie",
      "6 ijsblokjes",
      "Versgemalen peper en zout (naar smaak)"
    ];
    recipe.steps = [
      "Snijd de tomaten en de halve komkommer in grove stukken.",
      "Schil de watermeloen en snijd deze in grove stukken.",
      "Pers de limoen uit. Haal de blaadjes van de basilicumtakjes en houd er een paar apart.",
      "Doe de watermeloen, tomaten, limoensap, basilicum, olijfolie en ijsblokjes in de blender. Mix tot een gladde soep.",
      "Breng op smaak met versgemalen peper en zout. Garneer met de achtergehouden basilicum."
    ];
  }
}

fs.writeFileSync("recipes.json", JSON.stringify(catalog, null, 2));

const missingIngredients = catalog.recipes.filter(recipe => !recipe.ingredients?.length).length;
const missingSteps = catalog.recipes.filter(recipe => !recipe.steps?.length).length;
console.log(`Formatted ingredients and steps for ${catalog.recipes.length} recipes.`);
console.log(`Missing ingredients: ${missingIngredients}; missing steps: ${missingSteps}.`);
