const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "Foto");
const imageExtensions = new Set([".jpg", ".jpeg", ".png", ".avif", ".webp", ".heic", ".JPG", ".JPEG", ".PNG", ".WEBP", ".HEIC"]);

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

for (const category of fs.readdirSync(root, { withFileTypes: true })) {
  if (!category.isDirectory()) continue;
  const categoryPath = path.join(root, category.name);
  for (const file of fs.readdirSync(categoryPath, { withFileTypes: true })) {
    if (!file.isFile()) continue;
    if (!imageExtensions.has(path.extname(file.name))) continue;
    if (file.name.startsWith(".")) continue;

    let original = path.join(categoryPath, file.name).replace(__dirname + "/", "");
    if (/\.heic$/i.test(file.name) || /\.avif$/i.test(file.name)) {
      const converted = path.join("assets", "converted", path.basename(file.name, path.extname(file.name)) + ".jpg");
      if (fs.existsSync(converted)) original = converted;
    }
    recipes.push({
      id: `${category.name}-${file.name}`.replace(/[^a-z0-Z0-9]/g, "-").toLowerCase(),
      title: titleFromFilename(file.name),
      category: categoryName(category.name),
      image: original,
      source: file.name
    });
  }
}

recipes.sort((a, b) => a.category.localeCompare(b.category, "nl") || a.title.localeCompare(b.title, "nl"));

const categories = [...new Set(recipes.map(recipe => recipe.category))];
fs.writeFileSync("recipes.json", JSON.stringify({ categories, recipes }, null, 2));
console.log(`Generated ${recipes.length} recipes in ${categories.length} categories.`);
