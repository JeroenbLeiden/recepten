const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "Foto");
const imageExtensions = new Set([".jpg", ".jpeg", ".png", ".avif", ".webp", ".heic", ".JPG", ".JPEG", ".PNG", ".WEBP", ".HEIC"]);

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
    "Tonijnsalade wasabi.jpg", "Flamkuchen  zalm ui .png"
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
    "Zuurvlees.jpg", "Gevulde Bavette.png", "Piri-Piri-Sla.JPG"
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
    "kaiserscharn.jpg", "rose sorbetijs framboos.png", "Tarte Tatin 1.jpg"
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
    const absoluteMatch = matchingFile.startsWith("/")
      ? matchingFile
      : path.join(categoryPath, matchingFile);
    let original = absoluteMatch.replace(__dirname + "/", "");
    if (/\.heic$/i.test(absoluteMatch) || /\.avif$/i.test(absoluteMatch)) {
      const converted = path.join("assets", "converted", path.basename(absoluteMatch, path.extname(absoluteMatch)) + ".jpg");
      if (fs.existsSync(converted)) original = converted;
    }
    recipes.push({
      id: `${category}-${matchingFile}`.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase(),
      title: wixAsianAssets[matchingFile]?.title || titleFromFilename(matchingFile),
      category,
      image: original,
      source: matchingFile,
      wixUrl: wixAsianAssets[matchingFile]?.url
    });
  }
}

recipes.sort((a, b) => a.category.localeCompare(b.category, "nl") || a.title.localeCompare(b.title, "nl"));

const categories = [...new Set(recipes.map(recipe => recipe.category))];
fs.writeFileSync("recipes.json", JSON.stringify({ categories, recipes }, null, 2));
console.log(`Generated ${recipes.length} recipes in ${categories.length} categories.`);
