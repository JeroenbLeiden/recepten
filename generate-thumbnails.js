const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const catalog = JSON.parse(fs.readFileSync("recipes.json", "utf8"));
const thumbnailDir = path.join(__dirname, "assets", "thumbnails");
fs.mkdirSync(thumbnailDir, { recursive: true });

for (const recipe of catalog.recipes) {
  let source = path.join(__dirname, recipe.image);
  if (recipe.wixUrl) {
    source = `/tmp/${recipe.id}-wix.jpg`;
    execFileSync("curl", ["-L", "-sSf", recipe.wixUrl, "-o", source], { stdio: "ignore" });
  }
  if (!fs.existsSync(source)) {
    console.warn(`Missing source image: ${recipe.image}`);
    continue;
  }

  const output = path.join(thumbnailDir, `${recipe.id}.jpg`);
  const converted = `/tmp/${recipe.id}-source.jpg`;
  execFileSync("sips", [
    "-s", "format", "jpeg",
    "-s", "formatOptions", "90",
    source,
    "--out", converted
  ], { stdio: "ignore" });
  const properties = execFileSync("sips", [
    "-g", "pixelWidth",
    "-g", "pixelHeight",
    converted
  ], { encoding: "utf8" });
  const width = Number(properties.match(/pixelWidth:\s*(\d+)/)?.[1]);
  const height = Number(properties.match(/pixelHeight:\s*(\d+)/)?.[1]);

  let cropWidth;
  let cropHeight;
  if (width / height > 4 / 3) {
    cropHeight = height;
    cropWidth = Math.round(height * 4 / 3);
  } else {
    cropWidth = width;
    cropHeight = Math.round(width * 3 / 4);
  }

  execFileSync("sips", [
    "-c", String(cropHeight), String(cropWidth),
    converted,
    "--out", output
  ], { stdio: "ignore" });
  execFileSync("sips", [
    "-Z", "1200",
    "-s", "format", "jpeg",
    "-s", "formatOptions", "82",
    output,
    "--out", output
  ], { stdio: "ignore" });

  const finalProperties = execFileSync("sips", [
    "-g", "pixelWidth",
    "-g", "pixelHeight",
    output
  ], { encoding: "utf8" });
  const finalWidth = Number(finalProperties.match(/pixelWidth:\s*(\d+)/)?.[1]);
  const finalHeight = Number(finalProperties.match(/pixelHeight:\s*(\d+)/)?.[1]);
  if (finalWidth !== 1200 || finalHeight !== 900) {
    if (finalHeight < 900 && finalWidth === 1200) {
      execFileSync("sips", [
        "-p", "900", "1200",
        "-s", "format", "jpeg",
        output,
        "--out", output
      ], { stdio: "ignore" });
    } else if (finalHeight > 900 && finalWidth === 1200) {
      execFileSync("sips", [
        "-c", "900", "1200",
        "-s", "format", "jpeg",
        output,
        "--out", output
      ], { stdio: "ignore" });
    }
  }

  recipe.image = path.relative(__dirname, output);
}

fs.writeFileSync("recipes.json", JSON.stringify(catalog, null, 2));
console.log(`Generated ${catalog.recipes.length} uniform thumbnails.`);
