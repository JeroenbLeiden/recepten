const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const recipeMetadata = require("./recipe-metadata");

const catalogPath = path.join(__dirname, "recipes.json");
const documentUrl = "https://docs.google.com/document/d/1wvn_eNOH8-jtJzVVwNIx4iF8Ye9nlZLXXlkCtkgCgqw/export?format=txt";
const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const documentText = execFileSync("curl", ["-fsSL", documentUrl], {
  encoding: "utf8",
  maxBuffer: 5 * 1024 * 1024
});
const lines = documentText.replace(/\r/g, "").split("\n");

function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200b\ufeff]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function findRecipeStart(documentTitle, source) {
  const expected = normalize(documentTitle);
  const candidates = [];

  for (let index = 0; index < lines.length; index++) {
    const candidate = normalize(lines[index]);
    if (candidate !== expected && !candidate.startsWith(`${expected} `)) continue;

    let nearestSection = Infinity;
    for (let offset = 1; offset <= 35 && index + offset < lines.length; offset++) {
      if (/^(ingrediënten|ingredienten|bereiding|boemboe)\b/i.test(lines[index + offset].trim())) {
        nearestSection = offset;
        break;
      }
    }
    const previousNonempty = lines.slice(0, index).reverse().find(line => line.trim());
    const followsSeparator = Boolean(previousNonempty && /^_{5,}$/.test(previousNonempty.trim()));
    if (!Number.isFinite(nearestSection)) {
      if (recipeMetadata[source]?.allowUnmarkedHeading && followsSeparator) {
        candidates.push({ index, score: 1 });
      }
      continue;
    }

    const startsBoemboe = lines.slice(index + 1, index + 5).some(line => /^boemboe\b/i.test(line.trim()));
    const score = 40 - nearestSection + (followsSeparator ? 12 : 0) + (startsBoemboe ? 25 : 0);
    candidates.push({ index, score });
  }

  if (source === "Rendang.jpeg") {
    const boemboeStart = candidates.find(candidate =>
      lines.slice(candidate.index + 1, candidate.index + 5).some(line => /^boemboe\b/i.test(line.trim()))
    );
    if (boemboeStart) return boemboeStart.index;
  }

  candidates.sort((a, b) => b.score - a.score || b.index - a.index);
  return candidates[0]?.index ?? -1;
}

function isIngredientHeader(line) {
  const text = line.trim();
  return (/^ingrediënten\b|^ingredienten\b/i.test(text))
    && !/\b(mengen|mengt|rusten|afkoelen|laten|bakken|roeren)\b/i.test(text);
}

function isPreparationHeader(line) {
  const text = line.trim();
  return /^(?:bereiding|bereiden)\b|^(?:deeg|amandelspijs)\s+bereiden\b|^oven schaal gereed maken\b|^kip braden\b/i.test(text)
    || /\b(?:voorbereiden|bereiden|maken|opbouwen|bouwen)\s*[\\/]?$/.test(text.toLowerCase());
}

function numberedStep(line) {
  return line.match(/^\d+\s*(?:[-–]\s+|\.\s+)(.+)$/)
    || line.match(/^\d+\s+(?=(?:kook|breng|snijd|snij|verhit|doe|voeg|meng|bereid|leg|neem)\b)(.+)$/i);
}

function isPreparationSentence(line) {
  return /^(snijd|snij|bak|voeg|kook|bereid|rijg|verhit|meng|doe|haal|schil|pers|breng|laat|serveer|bestrijk|verwarm|klop|giet|hak|roer|leg|neem|spoel|marineer|schenk|schep|mix|verdeel|rooster|schil|pel|blancheer|stamp|snipper|hussel|zet|draai|verwijder|besprenkel|garneer|de truc is)\b/i.test(line);
}

function cleanLine(line) {
  return line
    .replace(/[\u200b\ufeff]/g, "")
    .replace(/^[\t•·-]+\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanStep(text) {
  return text
    .replace(/^Ingrediënten voor het deeg door elkaar mengen tot een deeg\./i, "Meng de ingrediënten voor het deeg tot een deeg.")
    .replace(/\bIngepakt minstens 30 minuten laten rusten/i, "Verpak het en laat minstens 30 minuten rusten")
    .replace(/kruidengoed/gi, "kruiden")
    .trim();
}

function parseIngredients(block, metadata) {
  const hasIngredientHeader = block.some(isIngredientHeader);
  let collecting = metadata.includeBeforeIngredients || !hasIngredientHeader;
  const ignoredLabels = new Set([
    normalize(metadata.documentTitle),
    normalize(metadata.title),
    "boemboe",
    "rendang",
    "deeg",
    "amandelspijs"
  ]);
  const ingredients = [];

  for (const rawLine of block) {
    const line = cleanLine(rawLine);
    if (!line || /^_{5,}$/.test(line)) continue;
    if (metadata.ingredientStopBefore?.test(line)) break;
    if (metadata.methodStartBefore?.test(line)) break;
    if (/^benodigdheden\b/i.test(line)) break;
    if (isPreparationHeader(line)) break;
    if (isIngredientHeader(line)) {
      collecting = true;
      continue;
    }
    if (/^recept nog niet helder\b/i.test(line)) continue;
    if (numberedStep(line) || isPreparationSentence(line)) break;
    if (!collecting || ignoredLabels.has(normalize(line))) continue;
    ingredients.push(line);
  }

  return [...new Set(ingredients)];
}

function parseSteps(block, metadata) {
  const steps = [];
  let preparing = false;
  let numberedSection = false;
  let currentStep = "";

  const flush = () => {
    if (currentStep) steps.push(cleanStep(currentStep));
    currentStep = "";
  };

  for (const rawLine of block) {
    const line = cleanLine(rawLine);
    if (!line || /^_{5,}$/.test(line)) continue;
    if (metadata.preparationStopBefore?.test(line)) {
      flush();
      break;
    }

    if (isPreparationHeader(line)) {
      if (metadata.preparationStopBefore?.test(line)) break;
      flush();
      preparing = true;
      numberedSection = false;
      continue;
    }
    if (/^benodigdheden\b/i.test(line)) {
      flush();
      numberedSection = false;
      continue;
    }
    if (isIngredientHeader(line)) continue;

    if (/^(opmaken|oven|bereiden traybake)\b/i.test(line)) {
      flush();
      numberedSection = false;
      continue;
    }
    if (/^(opties|op de bbq klaar maken|andere fruitsoorten|serveren)$/i.test(line)) {
      flush();
      numberedSection = false;
      continue;
    }
    if (/^tip(?:\s+\d+)?\b/i.test(line)) {
      flush();
      steps.push(line);
      numberedSection = false;
      continue;
    }

    const numbered = numberedStep(line);
    if (!preparing && metadata.methodStartBefore?.test(line)) preparing = true;
    if (!preparing && numbered && (numbered[1].length > 24 || isPreparationSentence(numbered[1]))) {
      preparing = true;
    }
    if (!preparing && isPreparationSentence(line)) preparing = true;
    if (!preparing) continue;

    if (numbered) {
      flush();
      currentStep = cleanStep(numbered[1]);
      numberedSection = true;
    } else if (numberedSection && currentStep) {
      currentStep = cleanStep(`${currentStep} ${line}`);
    } else {
      steps.push(cleanStep(line));
    }
  }

  flush();
  return steps;
}

const starts = new Map();
const missingStarts = [];
for (const recipe of catalog.recipes) {
  const source = path.basename(recipe.source);
  const metadata = recipeMetadata[source];
  if (!metadata?.documentTitle) continue;

  const index = findRecipeStart(metadata.documentTitle, source);
  if (index >= 0) starts.set(source, index);
  else missingStarts.push(recipe.title);
}

const sortedStarts = [...starts.entries()].sort((a, b) => a[1] - b[1]);
let updated = 0;
const missingSections = [];
const emptyIngredients = [];

for (const recipe of catalog.recipes) {
  const source = path.basename(recipe.source);
  const metadata = recipeMetadata[source];
  if (!metadata) continue;
  if (metadata.title) recipe.title = metadata.title;
  if (!metadata.documentTitle) {
    recipe.ingredients = (recipe.ingredients || []).filter(line => !numberedStep(cleanLine(line)));
    continue;
  }

  const start = starts.get(source);
  if (start === undefined) {
    if (source === "Oignons-Monegasqueplus.jpg") {
      recipe.ingredients = [];
      recipe.steps = [];
      delete recipe.ingredientGroups;
      delete recipe.stepGroups;
      delete recipe.details;
      updated++;
      continue;
    }
    missingSections.push(recipe.title);
    continue;
  }

  const nextStart = sortedStarts.find(([, index]) => index > start)?.[1] ?? lines.length;
  const nextSeparator = lines.findIndex((line, index) => index > start && /^_{5,}$/.test(line.trim()));
  const end = Math.min(nextStart, nextSeparator < 0 ? lines.length : nextSeparator);
  let block = lines.slice(start + 1, end);
  if (metadata.descriptionStart) {
    const descriptionStart = block.findIndex(line => metadata.descriptionStart.test(cleanLine(line)));
    if (descriptionStart >= 0) {
      const description = block
        .slice(descriptionStart)
        .map(cleanLine)
        .filter(Boolean)
        .join(" ");
      recipe.description = /[.!?]$/.test(description) ? description : `${description}.`;
    } else {
      delete recipe.description;
    }
  }
  const contentEnd = block.findIndex(line => metadata.contentStopBefore?.test(cleanLine(line)));
  if (contentEnd >= 0) block = block.slice(0, contentEnd);

  recipe.ingredients = parseIngredients(block, metadata);
  recipe.ingredients.push(...(metadata.extraIngredients || []));
  recipe.steps = metadata.stepOverrides || parseSteps(block, metadata);
  delete recipe.ingredientGroups;
  delete recipe.stepGroups;
  delete recipe.details;
  updated++;
  if (!recipe.ingredients.length) emptyIngredients.push(recipe.title);
}

fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2));
console.log(`Updated ${updated} recipes from the shared document.`);
if (missingStarts.length) console.warn(`No heading found in the document: ${missingStarts.join(", ")}`);
if (missingSections.length) console.warn(`No document section found: ${missingSections.join(", ")}`);
if (emptyIngredients.length) console.warn(`No ingredients found: ${emptyIngredients.join(", ")}`);
