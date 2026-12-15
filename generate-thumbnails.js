const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const catalog = JSON.parse(fs.readFileSync("recipes.json", "utf8"));
const thumbnailDir = path.join(__dirname, "assets", "thumbnails");
fs.mkdirSync(thumbnailDir, { recursive: true });

for (const recipe of catalog.recipes) {
  const source = path.join(__dirname, recipe.image);
  if (!fs.existsSync(source)) {
    console.warn(`Missing source image: ${recipe.image}`);
    continue;
  }

  const output = path.join(thumbnailDir, `${recipe.id}.jpg`);
  execFileSync("sips", [
    "-z", "900", "1200",
    "-s", "format", "jpeg",
    "-s", "formatOptions", "82",
    source,
    "--out", output
  ], { stdio: "ignore" });

  recipe.image = path.relative(__dirname, output);
}

fs.writeFileSync("recipes.json", JSON.stringify(catalog, null, 2));
console.log(`Generated ${catalog.recipes.length} uniform thumbnails.`);
