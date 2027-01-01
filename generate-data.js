const fs = require("fs");
const path = require("path");
const recipeMetadata = require("./recipe-metadata");

const root = path.join(__dirname, "Foto");
const imageExtensions = new Set([".jpg", ".jpeg", ".png", ".avif", ".webp", ".heic", ".JPG", ".JPEG", ".PNG", ".WEBP", ".HEIC"]);
const previousCatalogPath = path.join(__dirname, "recipes.json");
const previousCatalog = fs.existsSync(previousCatalogPath)
  ? JSON.parse(fs.readFileSync(previousCatalogPath, "utf8"))
  : { recipes: [] };
const previousRecipes = new Map(previousCatalog.recipes.map(recipe => [recipe.id, recipe]));

const wixSelection = {
  "Aziatisch": [
    "Rendang.jpeg", "Sate Ayam.jpeg", "Kip Cashew.jpg", "Sajoer Boon.jpg",
    "zoete Champ.jpeg", "Kip zoetzuur.jpg", "Zoetzuur.jpg", "Gado GDao.jpg", "nasi1.JPG"
  ],
  "Italiaans": [
    "Canneloni.jpg", "Vogole.WEBP", "Ravioli beef.AVIF", "Ravioli vegg.JPG"
  ],
  "Comfort": [
    "Plaattaart pulled chicken.jpeg", "Saucijs wellington.jpg", "Gyoza.png",
    "Plaattaart kip.png", "flammkuchen ui bacon.jpg", "Shoarma Kip.JPG",
    "Tonijnsalade wasabi.jpg", "Flamkuchen  zalm ui .png", "Taquitos en Guacamole.jpg"
  ],
  "Salade": [
    "Linzen granaat.jpg.webp", "Gegrilde kip ananas salade.png", "Salade Burrata.jpg",
    "Mango kip salade.png", "Salade kip.png", "Pasta Salade Tonijn.png",
    "Salade sinaasappel.jpg", "Salade peer manchego.jpg", "Jamie Broccoli.jpg"
  ],
  "Vegetarisch": [
    "Wrap Courgette rasp.png", "Bimi.jpeg", "Paprika burrate.png",
    "Kaas fondue.JPG", "Quiche van wraps.png"
  ],
  "Voorgerechten": [
    "Watermeloen bolletje burrata-14-26-22.jpg", "Gazpacho.jpg", "Gaspacchio.png"
  ],
  "Vlees": [
    "Ossobuco.png", "Varkenswang_tortilla.jpg", "Gevulde Paprika oven.jpg",
    "Tortilla taart.png", "Kippen Vleugels.jpg", "Pulled Beef Taco.png",
    "Kip Massale.jpg", "Chili con carna.jpg", "Tagliata di manza.jpg",
    "Parelhoen en Biet.jpg", "Wrap kip srirache de juiste.jpg",
    "Zuurvlees.jpg", "Gevulde Bavette.png", "Piri-Piri-Sla.JPG",
    "Jip Citroen Rudolph -.jpg"
  ],
  "Vis": [
    "zalm-gember-balsamicosaus-500.jpg", "Dorade zoutkort.jpg", "Boerenkool taart.HEIC",
    "traybake vis.jpg", "Tonijn tartaar avocado.png", "Tong Geroosterde Peper Boter.jpg",
    "zalm maple sirup.png", "zalm Kappertjes.png"
  ],
  "Bijgerechten": [
    "Gevulde puntPaprika.jpg", "Chimichurri.png"
  ],
  "Hollandsche Pot": [
    "zuurkoolstamppot-rookworst.jpg", "Andijviestamppot-gehaktbal-.jpg"
  ],
  "Kerst": [
    "Champignons Escargot.jpg", "hazerug-frank-fol.jpg", "Oignons-Monegasqueplus.jpg"
  ],
  "Nagerechten": [
    "ijstaart .jpg", "Crumble rood fruit.jpg", "Gegrilde-annanas-van-de-BBQ.jpg",
    "schuimomelet.jpg", "Lemoncurd - yoghurt.png", "IMG_6264.HEIC",
    "kaiserscharn.jpg", "rose sorbetijs framboos.png", "Tarte Tatin 1.jpg",
    "Aardbei Bladerdeeg.JPG", "Tiramisu - Framboos.JPG"
  ],
  "Koek & Taart": [
    "Gevulde Speculaas.jpg", "Amaretti.png", "pasteisde nata.png",
    "Knieprtjes de juiste.jpg", "Capri Walnoten taart.jpg",
    "Carrot Cake.jpg", "amandelkoekjes.jpg"
  ]
};

const wixAsianAssets = {
  "Rendang.jpeg": {
    title: "Rendang",
    url: "https://static.wixstatic.com/media/ed6a0b_1723b9b46a454d78b76f45fc98dbd3c2~mv2.jpeg/v1/fill/w_1200,h_900,al_c,lg_1,q_85,enc_avif,quality_auto/Rendang.jpeg"
  },
  "Sate Ayam.jpeg": {
    title: "Saté Ayam",
    url: "https://static.wixstatic.com/media/ed6a0b_5c36e08167844ab89de57cb81e189e62~mv2.jpeg/v1/fill/w_1200,h_900,al_c,lg_1,q_85,enc_avif,quality_auto/Sate%20Ayam.jpeg"
  },
  "Kip Cashew.jpg": {
    title: "Kip Cashew",
    url: "https://static.wixstatic.com/media/ed6a0b_6c09b86843334d6480dd41090dba455f~mv2.jpg/v1/fill/w_1200,h_900,al_c,lg_1,q_85,enc_avif,quality_auto/Kip%20Cashew.jpg"
  },
  "Sajoer Boon.jpg": {
    title: "Sajoer Boontjes",
    url: "https://static.wixstatic.com/media/ed6a0b_4735a7f863e04dc0a67b9886c52a9eec~mv2.jpg/v1/crop/x_0,y_87,w_798,h_598/fill/w_1200,h_900,al_c,lg_1,q_85,enc_avif,quality_auto/Sajoer%20Boon_edited.jpg"
  },
  "zoete Champ.jpeg": {
    title: "Zoete Champignons",
    url: "https://static.wixstatic.com/media/ed6a0b_d10c4f658a5244afa2b1ac64aef692e7~mv2.jpg/v1/fill/w_1200,h_900,al_c,lg_1,q_85,enc_avif,quality_auto/zoete%20Champ_edited.jpg"
  },
  "Kip zoetzuur.jpg": {
    title: "Kip Zoetzure Saus",
    url: "https://static.wixstatic.com/media/ed6a0b_72c5f72fc5524643997bb47601ce3bf6~mv2.jpg/v1/fill/w_1200,h_900,al_c,lg_1,q_85,enc_avif,quality_auto/Kip%20zoetzuur_edited.jpg"
  },
  "Zoetzuur.jpg": {
    title: "Zoetzuur"
  },
  "Gado GDao.jpg": {
    title: "Gado Gado",
    url: "https://static.wixstatic.com/media/ed6a0b_94e1fbd152f74e7cb2753cac255bc6f0~mv2.jpg/v1/fill/w_1200,h_900,al_c,lg_1,q_85,enc_avif,quality_auto/Gado%20GDao.jpg"
  },
  "nasi1.JPG": {
    title: "Nasi",
    url: "https://static.wixstatic.com/media/ed6a0b_81ffc6ec008e483e9ac47e58a42778bf~mv2.jpg/v1/fill/w_1200,h_900,al_c,lg_1,q_85,enc_avif,quality_auto/IMG_1372_edited.jpg"
  }
};

const customRecipeData = {
  "Taquitos en Guacamole.jpg": {
    title: "Taquitos met Guacamole",
    ingredientGroups: [
      {
        title: "Taquitos (4 personen)",
        ingredients: [
          "500 g rundergehakt",
          "1 ui",
          "2 tenen knoflook",
          "300 g mais (uit blik)",
          "2 paprika's",
          "1 blikje tomatenpuree",
          "4 hele jalapeño's uit pot",
          "1 el komijn",
          "1 el gerookt paprikapoeder",
          "8 medium tortilla's",
          "Zure room"
        ]
      },
      {
        title: "Guacamole",
        ingredients: [
          "2 avocado's",
          "1/2 ui",
          "1 teen knoflook",
          "1 tomaat",
          "1 limoen"
        ]
      },
      {
        title: "Salsa",
        ingredients: [
          "4 tomaten",
          "1 witte ui",
          "1 hand koriander",
          "Groene peper",
          "1 limoen"
        ]
      }
    ],
    stepGroups: [
      {
        title: "Taquitos",
        steps: [
          "Snijd de paprika's, jalapeño's en ui in kleine blokjes. Snijd de knoflook heel fijn.",
          "Bak het gehakt aan.",
          "Voeg de tomatenpuree toe.",
          "Voeg de paprika, jalapeño en ui toe.",
          "Voeg de komijn en het gerookte paprikapoeder toe.",
          "Voeg als laatste de mais toe.",
          "Laat het mengsel even sudderen.",
          "Bestrijk een tortilla met een beetje zure room en vul deze met het gehaktmengsel.",
          "Bak de taquito's rustig in een klein beetje olie tot ze knapperig zijn."
        ]
      },
      {
        title: "Guacamole",
        steps: [
          "Prak de avocado met het limoensap en de knoflook.",
          "Voeg de ui en tomaat toe.",
          "Breng op smaak met zout en peper."
        ]
      },
      {
        title: "Salsa",
        steps: [
          "Hak de tomaten, ui, koriander en groene peper fijn en meng door elkaar.",
          "Voeg limoensap toe."
        ]
      }
    ]
  },
  "hazerug-frank-fol.jpg": {
    title: "Hazenrug met cranberry-roomsaus",
    wixUrl: "https://static.wixstatic.com/media/ed6a0b_9e46ee1a628643bbad3881c19eb13a27~mv2.jpg/v1/crop/x_0,y_25,w_315,h_233/fill/w_1200,h_900,al_c,lg_1,q_90,enc_avif,quality_auto/hazerug-frank-fol_edited.jpg",
    ingredients: [
      "4 hazenrugfilets",
      "Peper en zout",
      "Koek-/speculaaskruiden",
      "75 g boter of margarine",
      "1/2 dl bouillon (van tablet)",
      "1/2 potje cranberrycompote",
      "1 bekertje crème fraîche"
    ],
    steps: [
      "Wrijf de hazenrugfilets in met peper, zout en koekkruiden.",
      "Verwarm de boter in een pan en bak de filets rondom bruin, ongeveer 8–9 minuten.",
      "Neem de filets uit de pan en leg ze op een verwarmde schaal (of in een oven op 50 °C).",
      "Voeg de bouillon en cranberrycompote aan de bakboter toe en breng al roerend aan de kook.",
      "Voeg de crème fraîche toe, breng opnieuw aan de kook en laat 2 minuten koken. Breng de saus op smaak met peper en zout. Voeg eventueel een scheut rode wijn toe."
    ]
  },
  "zalm-gember-balsamicosaus-500.jpg": {
    title: "Zalm Gember Balsamico"
  },
  "Watermeloen bolletje burrata-14-26-22.jpg": {
    title: "Watermeloen Bolletje Burrata"
  },
  "Tarte Tatin 1.jpg": {
    title: "Tarte Tatin"
  },
  "Gaspacchio.png": {
    title: "Gazpacho Snelle Variant",
    ingredients: [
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
    ],
    steps: [
      "Snijd de tomaten en rode ui in grove stukken en doe ze in een blender.",
      "Bewaar een kwart van de komkommer. Snijd de rest in stukken en voeg toe aan de blender.",
      "Voeg olijfolie, knoflook, rodewijnazijn en rode peper toe.",
      "Voeg de geroosterde paprika en het brood toe en mix opnieuw goed door.",
      "Breng de gazpacho op smaak met peper en zout.",
      "Is de gazpacho te dik? Voeg water toe. Is hij te dun? Voeg brood toe.",
      "Schenk de gazpacho in glaasjes en zet minimaal 1 uur in de koelkast.",
      "Snijd de overgebleven komkommer in kleine blokjes. Garneer de glaasjes met komkommer, croutons en basilicum."
    ]
  },
  "Gazpacho.jpg": {
    title: "Gazpacho watermeloen & tomaat",
    ingredients: [
      "2 trostomaten",
      "1/2 komkommer",
      "1 kg watermeloen",
      "1 limoen",
      "15 g verse basilicum",
      "2 eetlepels extra vierge olijfolie",
      "6 ijsblokjes",
      "Versgemalen peper en zout (naar smaak)"
    ],
    steps: [
      "Snijd de tomaten en de halve komkommer in grove stukken.",
      "Schil de watermeloen en snijd deze in grove stukken.",
      "Pers de limoen uit. Haal de blaadjes van de basilicumtakjes en houd er een paar apart.",
      "Doe de watermeloen, tomaten, limoensap, basilicum, olijfolie en ijsblokjes in de blender. Mix tot een gladde soep.",
      "Breng op smaak met versgemalen peper en zout. Garneer met de achtergehouden basilicum."
    ]
  }
};

function titleFromFilename(filename) {
  return path.basename(filename, path.extname(filename))
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, letter => letter.toUpperCase())
    .replace(/\b(?:Jpg|Png|Avif|Webp|Heic)\b/gi, "")
    .trim();
}

function categoryName(name) {
  if (name === "VIs") return "Vis";
  if (name === "zz - rest") return "Overig";
  if (name === "Toet en koek") return "Toet & koek";
  return name;
}

const recipes = [];

for (const [category, filenames] of Object.entries(wixSelection)) {
  for (const filename of filenames) {
    const sourceDir = category === "Koek & Taart" || category === "Nagerechten"
      ? "Toet en koek"
      : category === "Vis"
        ? "VIs"
        : category === "Voorgerechten"
          ? "Italiaans"
          : category;
    const categoryPath = path.join(root, sourceDir);
    if (!fs.existsSync(categoryPath)) continue;

    let matchingFile = fs.existsSync(categoryPath)
      ? fs.readdirSync(categoryPath).find(file => file.toLowerCase() === filename.toLowerCase())
      : null;
    if (!matchingFile) {
      for (const dirent of fs.readdirSync(root, { withFileTypes: true })) {
        if (!dirent.isDirectory()) continue;
        const candidateDir = path.join(root, dirent.name);
        matchingFile = fs.readdirSync(candidateDir).find(file =>
          file.toLowerCase() === filename.toLowerCase()
        );
        if (matchingFile) {
          matchingFile = path.join(candidateDir, matchingFile);
          break;
        }
      }
    }
    if (!matchingFile) {
      console.warn(`Missing Wix recipe photo: ${filename}`);
      continue;
    }
    const sourceFilename = path.basename(matchingFile);
    const absoluteMatch = matchingFile.startsWith("/")
      ? matchingFile
      : path.join(categoryPath, matchingFile);
    let original = absoluteMatch.replace(__dirname + "/", "");
    const sourcePath = path.relative(__dirname, absoluteMatch).split(path.sep).join("/");
    if (/\.heic$/i.test(absoluteMatch) || /\.avif$/i.test(absoluteMatch)) {
      const converted = path.join("assets", "converted", path.basename(absoluteMatch, path.extname(absoluteMatch)) + ".jpg");
      if (fs.existsSync(converted)) original = converted;
    }
    recipes.push({
      id: `${category}-${matchingFile}`.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase(),
      title: recipeMetadata[sourceFilename]?.title || customRecipeData[sourceFilename]?.title || wixAsianAssets[sourceFilename]?.title || titleFromFilename(matchingFile),
      category,
      image: recipeMetadata[sourceFilename]?.image || original,
      source: sourcePath,
      wixUrl: wixAsianAssets[sourceFilename]?.url,
      ...customRecipeData[sourceFilename]
    });
  }
}

for (const recipe of recipes) {
  const previous = previousRecipes.get(recipe.id);
  if (!previous) continue;
  for (const key of ["pdfPage", "ingredients", "steps", "description"]) {
    if (recipe[key] === undefined && previous[key] !== undefined) {
      recipe[key] = previous[key];
    }
  }
}

recipes.sort((a, b) => a.category.localeCompare(b.category, "nl") || a.title.localeCompare(b.title, "nl"));

const categories = [...new Set(recipes.map(recipe => recipe.category))];
fs.writeFileSync("recipes.json", JSON.stringify({ categories, recipes }, null, 2));
console.log(`Generated ${recipes.length} recipes in ${categories.length} categories.`);
