const fs = require("fs");
const { execFileSync } = require("child_process");

const catalog = JSON.parse(fs.readFileSync("recipes.json", "utf8"));
const pdfPath = "/Users/GTJ/Downloads/Recepten Go & Jeroen.pdf";
const extractor = "/tmp/extract-recipe-pages.py";

fs.writeFileSync(extractor, `from pypdf import PdfReader
import json, re, sys
reader = PdfReader(sys.argv[1])
pages = [(i + 1, re.sub(r"\\s+", " ", page.extract_text() or "").strip()) for i, page in enumerate(reader.pages)]
print(json.dumps(pages))
`);

const raw = execFileSync("python3", [extractor, pdfPath], { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
const pages = JSON.parse(raw);
const contentsPages = new Set([1, 2, 14, 18, 27, 36, 37, 41, 47, 64, 73, 75, 77, 80, 92]);

const aliases = {
  "Gado Gado": ["Gado-Gado", "Gado Gado"],
  "Saté Ayam": ["Saté Ayam", "Sate Ayam"],
  "Limoncello Mousse": ["Limoncello mousse", "Limoncello Mousse"],
  "Tarte Tatin (Oven & BBQ)": ["Tarte Tatin"],
  "Wasabi Cracker Tonijn Salade": ["Wasabi cracker met tonijn salade", "Wasabi Cracker"],
  "Maaltijd Salade Paprika & Kip": ["Maaltijdsalade met paprika", "Maaltijd salade"],
  "Mango Gerookte Kip": ["Salade mango gerookte kip", "Mango gerookte kip"],
  "Zalm, Sinaasappel & Spinazie": ["Zalmfilet, Sinaasappel", "Zalm Sinaasappel"],
  "Burrata, Ham & Watermeloen": ["Watermeloen bolletjes", "Burrata"],
  "Ossobucco": ["Ossobuco"],
  "Pulled Beef Taco": ["Pulled beef Taco"],
  "Wrap Kip Sriracha": ["Wrap met kip en Sriracha", "Wrap Kip"],
  "Limburgs Zuurvlees": ["Zuurvlees"],
  "Hazenrug": ["Hazenrug met cranberry"],
  "Champignons à l'Escargot": ["Champignons a l Escargot", "Champignons a l’Escargot"],
  "Amaretto Ijstaart": ["Amaretto IJstaart"],
  "Schuim Omelet met Vruchten": ["Schuimomelet met vruchten"],
  "Crumb e Rood Fruit": ["Crumble met Rood Fruit"],
  "Rose Sorbet ijs Framboos": ["Rose Sorbet Ijs"],
  "Gevulde Speculaas": ["Gevulde Speculaas"],
  "Amaretto Amandel Koekjes": ["Amandel Koekjes"],
  "Pasteis del Nata": ["Pasteis de Nata", "Pasteis del Nata"],
  "Amandel Koekjes": ["Amandel Koekjes"],
  "Capri Chocolade Walnoten T.": ["Caprese - Chocolade", "Caprese Chocolade"],
  "Kip Piri  - Priri met Koolsla": ["Kip Piri - Piri", "Piri Piri"],
  "Kip Zoetzure Saus": ["Kip met Zoetzure Saus", "Zoetzure Saus"],
  "Flamkuchen Zalm Ui": ["Flammkuchen Zalm", "Zalm rode Ui", "Zalm ui"],
  "Flammkuchen Ui Bacon": ["Flammkuchen Bacon", "Flammkuchen"],
  "Plaattaart Kip": ["spinazie en gerookte kip"],
  "Saucijs Wellington": ["Saucijzen broodje", "Wellington"],
  "Tonijnsalade Wasabi": ["Wasabi cracker"],
  "Andijviestamppot Gehaktbal": ["Andijvie Stamppot"],
  "Zuurkoolstamppot Rookworst": ["Zuurkool Stamppot"],
  "Canneloni": ["Cannelloni"],
  "Ravioli Beef": ["Ravioli Rucola Balsamico Beef"],
  "Ravioli Vegg": ["Ravioli Rucola Balsamico Veggi"],
  "Vogole": ["Spaghetti Vongole"],
  "Hazerug Frank Fol": ["Hazenrug met cranberry"],
  "Oignons Monegasqueplus": ["Modegask", "Monegask"],
  "Amandelkoekjes": ["Amandel Koekjes"],
  "Capri Walnoten Taart": ["Caprese", "Chocolade Walnotentaart"],
  "Knieprtjes De Juiste": ["Kniepertjes"],
  "Pasteisde Nata": ["Pasteis de Nata"],
  "Crumble Rood Fruit": ["Crumble met Rood Fruit"],
  "Gegrilde Annanas Van De BBQ": ["Gegrilde Ananas"],
  "IMG 6264": ["Lemon Curd", "Branding Toet"],
  "Kaiserscharn": ["Kaiserschmarrn"],
  "Lemoncurd Yoghurt": ["Limoncello mousse"],
  "Rose Sorbetijs Framboos": ["Rose Sorbet Ijs"],
  "Tarte Tatin 1": ["Tarte Tatin"],
  "Gegrilde Kip Ananas Salade": ["Salade Kip Mango Rode Peper", "Kip Mango"],
  "Jamie Broccoli": ["Broccoli Salade"],
  "Linzen Granaat.": ["Linzen Salade met Granaatappel"],
  "Mango Kip Salade": ["Salade mango gerookte kip", "Mango gerookte kip"],
  "Pasta Salade Tonijn": ["Pasta salade met Tonijn"],
  "Salade Peer Manchego": ["Krulsla Peer Manchego"],
  "Salade Sinaasappel": ["Zalmfilet, Sinaasappel"],
  "Kaas Fondue": ["Kaasfondue"],
  "Paprika Burrate": ["Burrata met Gegrilde Paprika"],
  "Wrap Courgette Rasp": ["Wrap van Courgette Rasp"],
  "Boerenkool Taart": ["Boerenkool Zalm taart"],
  "Dorade Zoutkort": ["Dorade in Zoutkorst"],
  "Tong Geroosterde Peper Boter": ["Zeetong Geroosterde"],
  "Traybake Vis": ["Traybake Dorade", "Traybake - Dorade"],
  "Zalm Gember Balsamicosaus 500": ["Zalm met Gember"],
  "Zalm Kappertjes": ["Zalmtartaar"],
  "Zalm Maple Sirup": ["Zalm uit de oven"],
  "Chili Con Carna": ["Chili Con Carne"],
  "Gevulde Paprika Oven": ["Gevulde Paprika met Papardelle"],
  "Kip Massale": ["Kip Tikka Masala"],
  "Parelhoen En Biet": ["Parelhoen met Biet"],
  "Piri Piri Sla": ["Kip Piri - Piri"],
  "Tagliata Di Manza": ["Tagliata di Manzo"],
  "Varkenswang Tortilla": ["Wrap met Varkenswangetjes"],
  "Wrap Kip Srirache De Juiste": ["Wrap met kip en Sriracha"],
  "Gaspacchio": ["Gazpacho Snelle Variant"],
  "Watermeloen Bolletje Burrata 14 26 22": ["Watermeloen bolletjes", "Burrata Ham"]
};

function normalize(value) {
  return value.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

for (const recipe of catalog.recipes) {
  const searchNames = [recipe.title, ...(aliases[recipe.title] || [])];
  let match = null;

  for (const name of searchNames) {
    const needle = normalize(name);
    if (!needle) continue;
    match = pages.find(([number, text]) =>
      !contentsPages.has(number) && normalize(text).includes(needle)
    );
    if (match) break;
  }

  if (!match) continue;

  const startIndex = pages.findIndex(([number]) => number === match[0]);
  let details = match[1];
  const nextPage = pages[startIndex + 1];
  if (nextPage && [9, 61].includes(match[0])) {
    details = `${details}\n\n${nextPage[1]}`;
  }

  details = details
    .replace(/Terug naar Inhoudsopgave/gi, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([.])/g, "$1")
    .trim();
  recipe.details = details;
  recipe.pdfPage = match[0];
}

fs.writeFileSync("recipes.json", JSON.stringify(catalog, null, 2));
const withDetails = catalog.recipes.filter(recipe => recipe.details).length;
console.log(`Added PDF details to ${withDetails} of ${catalog.recipes.length} recipes.`);
